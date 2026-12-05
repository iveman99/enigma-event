-- Apply after 202612040001_update_events_and_fees.sql.
-- Defense-in-depth database lock restricting organiser terminal access strictly to the
-- four authorised ENIGMA 2.0 accounts (@enigmaudcs.in).
begin;

create or replace function public.enforce_authorised_organiser_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  matched_email text;
begin
  select lower(u.email)
  into matched_email
  from auth.users u
  where u.id = new.user_id
    and u.email_confirmed_at is not null;

  if matched_email is null or matched_email not in (
    'veman@enigmaudcs.in',
    'deeksha@enigmaudcs.in',
    'mayur@enigmaudcs.in',
    'priyanka@enigmaudcs.in'
  ) then
    raise exception 'UNAUTHORIZED_ORGANISER_EMAIL';
  end if;

  return new;
end;
$$;

revoke all on function public.enforce_authorised_organiser_email() from public, anon, authenticated;

drop trigger if exists organisers_email_allowlist_guard on public.organisers;
create trigger organisers_email_allowlist_guard
  before insert or update on public.organisers
  for each row execute function public.enforce_authorised_organiser_email();

-- Prune any previously added accounts outside the strict 4-email allowlist.
delete from public.organisers o
where not exists (
  select 1
  from auth.users u
  where u.id = o.user_id
    and u.email_confirmed_at is not null
    and lower(u.email) in (
      'veman@enigmaudcs.in',
      'deeksha@enigmaudcs.in',
      'mayur@enigmaudcs.in',
      'priyanka@enigmaudcs.in'
    )
);

-- Provision verified accounts matching the 4 allowlisted emails if they already signed in.
insert into public.organisers(user_id)
select u.id
from auth.users u
where u.email_confirmed_at is not null
  and lower(u.email) in (
    'veman@enigmaudcs.in',
    'deeksha@enigmaudcs.in',
    'mayur@enigmaudcs.in',
    'priyanka@enigmaudcs.in'
  )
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
      and lower(u.email) in (
        'veman@enigmaudcs.in',
        'deeksha@enigmaudcs.in',
        'mayur@enigmaudcs.in',
        'priyanka@enigmaudcs.in'
      )
  );
$$;

revoke all on function public.is_authorised_organiser(uuid) from public, anon, authenticated;
grant execute on function public.is_authorised_organiser(uuid) to service_role;

create or replace function public.review_event_registration(
  p_actor uuid,
  p_id uuid,
  p_version integer,
  p_decision text,
  p_note text
)
returns public.event_registrations
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.event_registrations;
begin
  if not public.is_authorised_organiser(p_actor) then
    raise exception 'NOT_ORGANISER';
  end if;
  if p_decision not in ('approved', 'rejected') or length(p_note) > 1000 or (p_decision = 'rejected' and length(trim(p_note)) < 5) then
    raise exception 'INVALID_REVIEW';
  end if;
  select * into result from public.event_registrations where id = p_id for update;
  if not found or result.status <> 'pending' or result.version <> p_version then
    raise exception 'REVIEW_CONFLICT';
  end if;
  if result.user_id = p_actor then
    raise exception 'SELF_REVIEW';
  end if;
  update public.event_registrations
  set status = p_decision,
      review_note = trim(p_note),
      reviewed_by = p_actor,
      reviewed_at = now(),
      updated_at = now(),
      version = version + 1,
      ticket_code = case when p_decision = 'approved' then 'ENG27-' || upper(replace(id::text, '-', '')) else null end
  where id = p_id
  returning * into result;
  insert into public.registration_audit(registration_id, actor_id, action, note)
  values(p_id, p_actor, p_decision, trim(p_note));
  return result;
end;
$$;

revoke all on function public.review_event_registration(uuid, uuid, integer, text, text) from public, anon, authenticated;
grant execute on function public.review_event_registration(uuid, uuid, integer, text, text) to service_role;

create or replace function public.save_payment_settings(
  p_actor uuid,
  p_enabled boolean,
  p_payee text,
  p_upi text,
  p_qr text,
  p_events text[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_authorised_organiser(p_actor) then
    raise exception 'NOT_ORGANISER';
  end if;
  update public.payment_settings
  set enabled = p_enabled,
      payee = p_payee,
      upi_id = p_upi,
      qr_path = p_qr,
      open_events = p_events,
      updated_at = now()
  where id = true;
  insert into public.registration_audit(actor_id, action, details)
  values(
    p_actor,
    'payment_settings_updated',
    jsonb_build_object('enabled', p_enabled, 'events', p_events, 'payee', p_payee, 'upi_id', p_upi, 'qr_path', p_qr)
  );
end;
$$;

revoke all on function public.save_payment_settings(uuid, boolean, text, text, text, text[]) from public, anon, authenticated;
grant execute on function public.save_payment_settings(uuid, boolean, text, text, text, text[]) to service_role;

create or replace function public.manage_event_registration(
  p_actor uuid,
  p_id uuid,
  p_version integer,
  p_action text,
  p_team text,
  p_note text
)
returns public.event_registrations
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.event_registrations;
begin
  if not public.is_authorised_organiser(p_actor) then
    raise exception 'NOT_ORGANISER';
  end if;
  select * into result from public.event_registrations where id = p_id for update;
  if not found or result.version <> p_version or result.status = 'archived' then
    raise exception 'REVIEW_CONFLICT';
  end if;
  if result.user_id = p_actor then
    raise exception 'SELF_REVIEW';
  end if;
  if p_action not in ('edit', 'archive') or length(trim(p_note)) < 5 or length(p_note) > 1000 or length(p_team) > 80 then
    raise exception 'INVALID_MANAGEMENT';
  end if;
  if p_action = 'edit' and ((jsonb_array_length(result.members) > 0 and length(trim(p_team)) < 2) or (jsonb_array_length(result.members) = 0 and length(trim(p_team)) > 0)) then
    raise exception 'INVALID_MANAGEMENT';
  end if;
  update public.event_registrations
  set team_name = case when p_action = 'edit' then trim(p_team) else team_name end,
      status = case when p_action = 'archive' then 'archived' else status end,
      ticket_code = case when p_action = 'archive' then null else ticket_code end,
      review_note = case when p_action = 'archive' then trim(p_note) else review_note end,
      updated_at = now(),
      version = version + 1
  where id = p_id
  returning * into result;
  insert into public.registration_audit(registration_id, actor_id, action, note)
  values(p_id, p_actor, p_action, trim(p_note));
  return result;
end;
$$;

revoke all on function public.manage_event_registration(uuid, uuid, integer, text, text, text) from public, anon, authenticated;
grant execute on function public.manage_event_registration(uuid, uuid, integer, text, text, text) to service_role;

create or replace function public.check_in_festival_pass(p_actor uuid, p_token uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  pass public.festival_passes;
  active_count integer;
begin
  if not public.is_authorised_organiser(p_actor) then
    raise exception 'NOT_ORGANISER';
  end if;
  select * into pass from public.festival_passes where token = p_token for update;
  if not found then
    raise exception 'PASS_NOT_FOUND';
  end if;
  select count(*) into active_count
  from public.event_registrations r
  where r.status = 'approved'
    and (
      lower(r.participant->>'email') = pass.email
      or exists (select 1 from jsonb_array_elements(r.members) m where lower(m->>'email') = pass.email)
    );
  if active_count = 0 then
    raise exception 'NO_ACTIVE_EVENTS';
  end if;
  if pass.checked_in_at is not null then
    return jsonb_build_object('result', 'already_checked_in', 'checkedInAt', pass.checked_in_at);
  end if;
  update public.festival_passes
  set checked_in_at = now(),
      checked_in_by = p_actor,
      updated_at = now()
  where email = pass.email
  returning * into pass;
  insert into public.registration_audit(actor_id, action, details)
  values(p_actor, 'attendee_checked_in', jsonb_build_object('email', pass.email));
  return jsonb_build_object('result', 'checked_in', 'checkedInAt', pass.checked_in_at);
end;
$$;

revoke all on function public.check_in_festival_pass(uuid, uuid) from public, anon, authenticated;
grant execute on function public.check_in_festival_pass(uuid, uuid) to service_role;

create or replace function public.reverse_festival_check_in(p_actor uuid, p_token uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  pass public.festival_passes;
begin
  if not public.is_authorised_organiser(p_actor) then
    raise exception 'NOT_ORGANISER';
  end if;
  if length(trim(p_reason)) < 5 or length(p_reason) > 500 then
    raise exception 'REASON_REQUIRED';
  end if;
  select * into pass from public.festival_passes where token = p_token for update;
  if not found or pass.checked_in_at is null then
    raise exception 'NOT_CHECKED_IN';
  end if;
  update public.festival_passes
  set checked_in_at = null,
      checked_in_by = null,
      updated_at = now()
  where email = pass.email;
  insert into public.registration_audit(actor_id, action, note, details)
  values(p_actor, 'attendee_check_in_reversed', trim(p_reason), jsonb_build_object('email', pass.email));
end;
$$;

revoke all on function public.reverse_festival_check_in(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.reverse_festival_check_in(uuid, uuid, text) to service_role;

commit;
