begin;
create table public.wayline_student_state (
  student_id uuid primary key references auth.users(id) on delete cascade,
  preferences jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  check (octet_length(preferences::text) <= 32768)
);
alter table public.wayline_student_state enable row level security;
revoke all on public.wayline_student_state from public, anon, authenticated;

-- No direct table access. Derive ownership from the authenticated session.
create function public.wayline_student_sync(expected_id uuid, changes jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  owner_id uuid := auth.uid();
  result jsonb;
  field text;
  val jsonb;
  pattern text;
begin
  if owner_id is null or owner_id is distinct from expected_id or not exists (
    select 1 from auth.users u join auth.identities i on i.user_id=u.id
    where u.id=owner_id and u.email_confirmed_at is not null
      and lower(u.email) ~ '^[^@[:space:]]+@vitstudent[.]ac[.]in$'
      and i.provider='google' and lower(i.identity_data->>'email')=lower(u.email)
      and i.identity_data->>'email_verified'='true'
      and coalesce(u.raw_app_meta_data->>'role','student')='student'
  ) then raise exception 'Verified student required' using errcode='42501'; end if;
  if changes is null or jsonb_typeof(changes)<>'object' or octet_length(changes::text)>32768 then
    raise exception 'Invalid preferences';
  end if;
  for field,val in select * from jsonb_each(changes) loop
    if field='language' and val::text in ('0','1','2') then continue; end if;
    if field in ('pickup','alerts') and jsonb_typeof(val)='boolean' then continue; end if;
    pattern := case field
      when 'saved' then '^[0-8]$'
      when 'history' then '^[0-8]:[0-8]:(true|false)$'
      when 'classes' then '^[1-7]:([0-9]{1,3}|1[0-3][0-9]{2}|14[0-3][0-9]):[0-8]$'
      when 'simulations' then '^[0-9]{13}:[0-9]{1,6}$'
    end;
    if pattern is null or jsonb_typeof(val)<>'array' then raise exception 'Unknown field'; end if;
    if jsonb_array_length(val) > (case field when 'history' then 8 when 'saved' then 9 when 'simulations' then 20 else 200 end)
      or exists(select 1 from jsonb_array_elements(val) as items(v)
        where jsonb_typeof(v)<>'string' or (v #>> '{}') !~ pattern)
    then raise exception 'Invalid list'; end if;
  end loop;
  if changes='{}'::jsonb then
    select preferences into result from public.wayline_student_state where student_id=owner_id;
    if found then return result; end if;
  end if;
  insert into public.wayline_student_state as s(student_id,preferences) values(owner_id,changes)
    on conflict(student_id) do update set preferences=s.preferences || excluded.preferences,updated_at=now()
    returning preferences into result;
  return result;
end $$;
revoke all on function public.wayline_student_sync(uuid,jsonb) from public,anon;
grant execute on function public.wayline_student_sync(uuid,jsonb) to authenticated;
commit;
