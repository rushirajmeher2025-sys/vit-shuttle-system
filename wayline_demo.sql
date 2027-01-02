-- Fresh environments only. Apply after wayline_student_sync.sql.
-- Existing production has these RPCs already. Do not overwrite it.
begin;
create function public.wayline_merge(expected_id uuid, changes jsonb, baseline jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  current_state jsonb;
  k text;
  v jsonb;
  merged jsonb;
begin
  current_state := public.wayline_student_sync(expected_id,'{}');
  if changes='{}' then return current_state; end if;
  if changes is null or baseline is null or jsonb_typeof(baseline)<>'object'
     or octet_length(changes::text)>32768 or octet_length(baseline::text)>32768
  then raise exception 'Invalid changes'; end if;
  select preferences into current_state from public.wayline_student_state
    where student_id=expected_id for update;
  for k,v in select * from jsonb_each(changes) loop
    if k in ('saved','classes','history','simulations') then
      -- Keep local additions and concurrent changes. Do not resurrect deleted entries.
      select coalesce(jsonb_agg(x order by n),'[]'::jsonb) into merged from (
        select x,min(i) n from (
          select x,i from jsonb_array_elements(v) with ordinality a(x,i)
          where not coalesce(baseline->k,'[]') @> jsonb_build_array(x)
             or coalesce(current_state->k,'[]') @> jsonb_build_array(x)
          union all
          select x,i+10000 from jsonb_array_elements(current_state->k) with ordinality b(x,i)
          where not coalesce(baseline->k,'[]') @> jsonb_build_array(x)
        ) additions group by x order by n
        limit case k when 'history' then 8 when 'saved' then 9 when 'simulations' then 20 else 200 end
      ) ranked;
      changes := jsonb_set(changes,array[k],merged);
    end if;
  end loop;
  return public.wayline_student_sync(expected_id,changes);
end $$;
create table public.wayline_demo_passes (
  student_id uuid references auth.users(id) on delete cascade,
  bus integer check(bus in (101,102)),
  code uuid unique not null,
  expires timestamptz not null,
  used_at timestamptz,
  primary key(student_id,bus)
);
alter table public.wayline_demo_passes enable row level security;
revoke all on public.wayline_demo_passes from public,anon,authenticated;
create function public.wayline_demo_pass(vehicle integer,scan text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  caller uuid := auth.uid();
  ticket uuid := gen_random_uuid();
  expiry timestamptz := now()+interval '15 minutes';
begin
  if caller is null or vehicle is null or vehicle not in (101,102)
  then raise exception 'Invalid request'; end if;
  if scan is not null then
    if not exists(select 1 from auth.users where id=caller
      and raw_app_meta_data->>'role' in ('driver','admin')
      and (banned_until is null or banned_until<=now())
      and coalesce(raw_app_meta_data->>'shuttle_id',vehicle::text)=vehicle::text)
    then raise exception 'Staff required' using errcode='42501'; end if;
    update public.wayline_demo_passes set used_at=now()
      where bus=vehicle and 'DEMO-'||code::text=scan and expires>now() and used_at is null;
    return jsonb_build_object('matched',found);
  end if;
  perform public.wayline_student_sync(caller,'{}');
  insert into public.wayline_demo_passes(student_id,bus,code,expires)
    values(caller,vehicle,ticket,expiry)
    on conflict(student_id,bus) do update set code=excluded.code,expires=excluded.expires,used_at=null;
  return jsonb_build_object('code','DEMO-'||ticket::text,'expires',expiry);
end $$;
revoke all on function public.wayline_demo_pass(integer,text),public.wayline_merge(uuid,jsonb,jsonb) from public,anon;
grant execute on function public.wayline_demo_pass(integer,text),public.wayline_merge(uuid,jsonb,jsonb) to authenticated;
commit;
