-- Apply to the Wayline project only, after the base schema.
begin;
alter table public.shuttle_logs enable row level security;
alter table public.crowding_reports enable row level security;
drop policy if exists "Allow all access for shuttle_logs" on public.shuttle_logs;
drop policy if exists "Allow all access for crowding_reports" on public.crowding_reports;
revoke all on public.shuttle_logs, public.crowding_reports from anon, authenticated;
-- The backend can write these tables with its private service credential.
-- Restrict new email accounts and address changes. Existing users are untouched.
create or replace function public.wayline_check_campus_email()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.email is null or new.email !~* '^[^@[:space:]]+@(vitstudent|vit)[.]ac[.]in$' then
    raise exception 'A VIT email is required';
  end if;
  return new;
end;
$$;
revoke execute on function public.wayline_check_campus_email() from public, anon, authenticated;
drop trigger if exists wayline_campus_email on auth.users;
create trigger wayline_campus_email before insert or update of email on auth.users
for each row execute function public.wayline_check_campus_email();
commit;
