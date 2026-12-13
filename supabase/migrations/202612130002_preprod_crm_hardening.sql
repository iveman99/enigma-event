-- Apply after 202612130001_enigtron_team_1_to_3.sql.
-- Pre-production CRM & registration hardening:
-- 1. Allow archived registrations to re-register and free archived UTR/receipt uniqueness.
-- 2. Add atomic organiser teammate/team correction RPC with festival_passes sync.
-- 3. Add per-event room check-in tracking table & RPC.
begin;

alter table public.event_registrations
  drop constraint if exists event_registrations_transaction_reference_key;

alter table public.event_registrations
  drop constraint if exists event_registrations_receipt_path_key;

create unique index if not exists event_registrations_active_reference_key
  on public.event_registrations(transaction_reference)
  where status <> 'archived';

create unique index if not exists event_registrations_active_receipt_key
  on public.event_registrations(receipt_path)
  where status <> 'archived';

create or replace function public.submit_event_registration(
  p_actor uuid,
  p_event text,
  p_team text,
  p_members jsonb,
  p_receipt text,
  p_reference text
)
returns public.event_registrations
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.profiles;
  settings public.payment_settings;
  existing public.event_registrations;
  result public.event_registrations;
  participant_email text;
  event_name text;
  team_size integer;
begin
  select * into p from public.profiles where id = p_actor for share;
  select email into participant_email from auth.users where id = p_actor and email_confirmed_at is not null;
  if participant_email is null or p.first_name = '' or p.last_name = '' or p.phone = '' or p.college = '' or p.course = '' or p.id_card_path = '' then
    raise exception 'PROFILE_INCOMPLETE';
  end if;

  select * into settings from public.payment_settings where id = true for share;
  if not settings.enabled or not (p_event = any(settings.open_events)) then
    raise exception 'REGISTRATIONS_CLOSED';
  end if;

  if jsonb_typeof(p_members) <> 'array' then
    raise exception 'INVALID_TEAM';
  end if;

  team_size := jsonb_array_length(p_members) + 1;
  event_name := case p_event
    when 'compile-vibes' then 'Prompt & Play'
    when 'blind-dates' then 'Enigtron'
    when 'decode-hunt' then 'The Last Key'
    when 'fifa-addicts' then 'Battlegrounds ENIGMA Series'
    else null
  end;

  if event_name is null
    or team_size < 1
    or team_size > 4
    or (p_event in ('compile-vibes', 'blind-dates', 'decode-hunt') and team_size > 3)
    or (team_size > 1 and length(trim(p_team)) < 2) then
    raise exception 'INVALID_TEAM';
  end if;

  if p_receipt !~ ('^' || p_actor::text || '/receipt/[a-f0-9-]{36}\.jpg$') then
    raise exception 'INVALID_RECEIPT';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_actor::text, 0));
  select * into existing from public.event_registrations where user_id = p_actor and event_id = p_event for update;
  if found and existing.status not in ('rejected', 'archived') then
    raise exception 'ALREADY_REGISTERED';
  end if;

  insert into public.event_registrations (
    user_id, event_id, event_title, team_name, members, participant,
    id_card_path, receipt_path, transaction_reference, amount
  )
  values (
    p_actor,
    p_event,
    event_name,
    case when team_size > 1 then trim(p_team) else '' end,
    p_members,
    jsonb_build_object(
      'name', p.first_name || ' ' || p.last_name,
      'email', participant_email,
      'phone', p.phone,
      'college', p.college,
      'course', p.course
    ),
    p.id_card_path,
    p_receipt,
    upper(trim(p_reference)),
    149
  )
  on conflict (user_id, event_id) do update set
    event_title = excluded.event_title,
    team_name = excluded.team_name,
    members = excluded.members,
    participant = excluded.participant,
    id_card_path = excluded.id_card_path,
    receipt_path = excluded.receipt_path,
    transaction_reference = excluded.transaction_reference,
    amount = excluded.amount,
    status = 'pending',
    ticket_code = null,
    review_note = '',
    reviewed_by = null,
    reviewed_at = null,
    version = public.event_registrations.version + 1,
    updated_at = now()
  returning * into result;

  insert into public.registration_audit(registration_id, actor_id, action, details)
  values(
    result.id,
    p_actor,
    case when existing.id is null then 'submitted' else 'resubmitted' end,
    jsonb_build_object('receipt_path', p_receipt, 'transaction_reference', upper(trim(p_reference)))
  );

  return result;
end;
$$;

revoke all on function public.submit_event_registration(uuid, text, text, jsonb, text, text) from public, anon, authenticated;
grant execute on function public.submit_event_registration(uuid, text, text, jsonb, text, text) to service_role;

create or replace function public.update_registration_members(
  p_actor uuid,
  p_id uuid,
  p_version integer,
  p_team text,
  p_members jsonb,
  p_note text
)
returns public.event_registrations
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.event_registrations;
  team_size integer;
  person jsonb;
  person_email text;
  is_allowed boolean := false;
begin
  if to_regprocedure('public.is_authorised_organiser(uuid)') is not null then
    execute 'select public.is_authorised_organiser($1)' into is_allowed using p_actor;
  else
    select exists(select 1 from public.organisers o where o.user_id = p_actor) into is_allowed;
  end if;
  if not coalesce(is_allowed, false) then
    raise exception 'NOT_ORGANISER';
  end if;

  select * into result from public.event_registrations where id = p_id for update;
  if not found or result.version <> p_version or result.status = 'archived' then
    raise exception 'REVIEW_CONFLICT';
  end if;
  if result.user_id = p_actor then
    raise exception 'SELF_REVIEW';
  end if;

  if length(trim(p_note)) < 5 or length(p_note) > 1000 or length(trim(p_team)) > 80 then
    raise exception 'INVALID_MANAGEMENT';
  end if;
  if jsonb_typeof(p_members) <> 'array' then
    raise exception 'INVALID_MANAGEMENT';
  end if;

  team_size := jsonb_array_length(p_members) + 1;
  if team_size < 1
    or team_size > 4
    or (result.event_id in ('compile-vibes', 'blind-dates', 'decode-hunt') and team_size > 3)
    or (team_size > 1 and length(trim(p_team)) < 2) then
    raise exception 'INVALID_MANAGEMENT';
  end if;

  update public.event_registrations
  set team_name = case when team_size > 1 then trim(p_team) else '' end,
      members = p_members,
      updated_at = now(),
      version = version + 1
  where id = p_id
  returning * into result;

  if result.status = 'approved' then
    for person in select value from jsonb_array_elements(jsonb_build_array(result.participant) || result.members)
    loop
      person_email := lower(trim(person->>'email'));
      if person_email <> '' then
        insert into public.festival_passes(email, display_name, phone)
        values(person_email, left(coalesce(person->>'name', ''), 160), left(coalesce(person->>'phone', ''), 30))
        on conflict(email) do update set
          display_name = case when coalesce(person->>'name', '') <> '' then left(person->>'name', 160) else public.festival_passes.display_name end,
          phone = case when coalesce(person->>'phone', '') <> '' then left(person->>'phone', 30) else public.festival_passes.phone end,
          updated_at = now();
      end if;
    end loop;
  end if;

  insert into public.registration_audit(registration_id, actor_id, action, note, details)
  values(
    p_id,
    p_actor,
    'members_updated',
    trim(p_note),
    jsonb_build_object('team_name', result.team_name, 'member_count', jsonb_array_length(result.members))
  );

  return result;
end;
$$;

revoke all on function public.update_registration_members(uuid, uuid, integer, text, jsonb, text) from public, anon, authenticated;
grant execute on function public.update_registration_members(uuid, uuid, integer, text, jsonb, text) to service_role;

create table if not exists public.event_checkins (
  event_id text not null check (event_id in ('compile-vibes', 'blind-dates', 'decode-hunt', 'fifa-addicts')),
  email text not null check (email = lower(email) and length(email) <= 254),
  checked_in_at timestamptz not null default now(),
  checked_in_by uuid references auth.users(id),
  primary key (event_id, email)
);

alter table public.event_checkins enable row level security;
revoke all on public.event_checkins from public, anon, authenticated;
grant select, insert, update, delete on public.event_checkins to service_role;

create or replace function public.toggle_event_room_checkin(
  p_actor uuid,
  p_event_id text,
  p_email text,
  p_present boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_email text := lower(trim(coalesce(p_email, '')));
  is_allowed boolean := false;
begin
  if to_regprocedure('public.is_authorised_organiser(uuid)') is not null then
    execute 'select public.is_authorised_organiser($1)' into is_allowed using p_actor;
  else
    select exists(select 1 from public.organisers o where o.user_id = p_actor) into is_allowed;
  end if;
  if not coalesce(is_allowed, false) then
    raise exception 'NOT_ORGANISER';
  end if;
  if p_event_id not in ('compile-vibes', 'blind-dates', 'decode-hunt', 'fifa-addicts') or normalized_email = '' then
    raise exception 'INVALID_CHECKIN';
  end if;

  if p_present then
    insert into public.event_checkins(event_id, email, checked_in_by)
    values(p_event_id, normalized_email, p_actor)
    on conflict(event_id, email) do update set
      checked_in_at = now(),
      checked_in_by = p_actor;
    insert into public.registration_audit(actor_id, action, details)
    values(p_actor, 'event_room_checkin', jsonb_build_object('event_id', p_event_id, 'email', normalized_email));
  else
    delete from public.event_checkins
    where event_id = p_event_id and email = normalized_email;
    insert into public.registration_audit(actor_id, action, details)
    values(p_actor, 'event_room_checkin_reversed', jsonb_build_object('event_id', p_event_id, 'email', normalized_email));
  end if;
end;
$$;

revoke all on function public.toggle_event_room_checkin(uuid, text, text, boolean) from public, anon, authenticated;
grant execute on function public.toggle_event_room_checkin(uuid, text, text, boolean) to service_role;

commit;
