-- Apply after 202612130002_preprod_crm_hardening.sql.
-- Expands strict ENIGMA 2.0 organiser terminal allowlist to the 5 @enigmaudcs.in
-- team accounts and auto-syncs verified auth.users logins into public.organisers.
begin;

create or replace function public.is_allowlisted_organiser_email(p_email text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select lower(trim(coalesce(p_email, ''))) in (
    'veman@enigmaudcs.in',
    'deeksha@enigmaudcs.in',
    'mayur@enigmaudcs.in',
    'priyanka@enigmaudcs.in',
    'aditya@enigmaudcs.in'
  );
$$;

revoke all on function public.is_allowlisted_organiser_email(text) from public, anon, authenticated;
grant execute on function public.is_allowlisted_organiser_email(text) to service_role;

create or replace function public.enforce_authorised_organiser_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  matched_email text;
begin
  select u.email
  into matched_email
  from auth.users u
  where u.id = new.user_id
    and u.email_confirmed_at is not null;

  if not public.is_allowlisted_organiser_email(matched_email) then
    raise exception 'UNAUTHORIZED_ORGANISER_EMAIL';
  end if;

  return new;
end;
$$;

revoke all on function public.enforce_authorised_organiser_email() from public, anon, authenticated;

-- Prune any previously added accounts outside the strict 5-email allowlist.
delete from public.organisers o
where not exists (
  select 1
  from auth.users u
  where u.id = o.user_id
    and u.email_confirmed_at is not null
    and public.is_allowlisted_organiser_email(u.email)
);

-- Provision verified accounts matching the 5 allowlisted emails if they already signed in
-- (for example Priyanka who verified after the earlier script ran).
insert into public.organisers(user_id)
select u.id
from auth.users u
where u.email_confirmed_at is not null
  and public.is_allowlisted_organiser_email(u.email)
on conflict (user_id) do nothing;

create or replace function public.is_authorised_organiser(p_actor uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organisers o
    join auth.users u on u.id = o.user_id
    where o.user_id = p_actor
      and u.email_confirmed_at is not null
      and public.is_allowlisted_organiser_email(u.email)
  );
$$;

revoke all on function public.is_authorised_organiser(uuid) from public, anon, authenticated;
grant execute on function public.is_authorised_organiser(uuid) to service_role;

-- Auto-sync future verified logins/sign-ups for the 5 allowlisted @enigmaudcs.in emails
-- (so Aditya or any newly verified allowlisted account gets access immediately without
-- requiring a manual re-run of setup-organisers.sql).
create or replace function public.sync_authorised_organiser_from_auth()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email_confirmed_at is not null and public.is_allowlisted_organiser_email(new.email) then
    insert into public.organisers(user_id)
    values (new.id)
    on conflict (user_id) do nothing;
  else
    delete from public.organisers
    where user_id = new.id;
  end if;
  return new;
end;
$$;

revoke all on function public.sync_authorised_organiser_from_auth() from public, anon, authenticated;

drop trigger if exists on_auth_user_organiser_sync on auth.users;
create trigger on_auth_user_organiser_sync
  after insert or update of email_confirmed_at, email on auth.users
  for each row execute function public.sync_authorised_organiser_from_auth();

commit;
