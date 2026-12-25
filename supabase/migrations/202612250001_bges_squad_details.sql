-- Apply after 202612210002_enforce_3_event_limit_and_overlap.sql.
-- Adds BGES squad details (Team Name, IGL Name, IGL Contact, IGL Email, IGL Game ID,
-- optional Players 2-4 with Name + Email for pass issuance) and enforces strict 12-digit UPI UTRs.
begin;

alter table public.event_registrations
  add column if not exists details jsonb not null default '{}'::jsonb;

create or replace function public.ensure_festival_passes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  person jsonb;
  person_email text;
  igl_email text;
begin
  if new.status <> 'approved' then
    return new;
  end if;

  for person in select value from jsonb_array_elements(jsonb_build_array(new.participant) || new.members)
  loop
    person_email := lower(trim(coalesce(person->>'email', '')));
    if person_email <> '' then
      insert into public.festival_passes(email, display_name, phone)
      values(
        person_email,
        left(coalesce(person->>'name', ''), 160),
        left(coalesce(person->>'phone', ''), 30)
      )
      on conflict(email) do update set
        display_name = case when public.festival_passes.display_name = '' then excluded.display_name else public.festival_passes.display_name end,
        phone = case when public.festival_passes.phone = '' then excluded.phone else public.festival_passes.phone end,
        updated_at = now();
    end if;
  end loop;

  if new.event_id = 'fifa-addicts' then
    igl_email := lower(trim(coalesce(new.details->>'iglEmail', '')));
    if igl_email <> '' then
      insert into public.festival_passes(email, display_name, phone)
      values(
        igl_email,
        left(coalesce(new.details->>'iglName', ''), 160),
        left(coalesce(new.details->>'iglContact', ''), 30)
      )
      on conflict(email) do update set
        display_name = case when public.festival_passes.display_name = '' then excluded.display_name else public.festival_passes.display_name end,
        phone = case when public.festival_passes.phone = '' then excluded.phone else public.festival_passes.phone end,
        updated_at = now();
    end if;
  end if;

  return new;
end;
$$;

drop function if exists public.submit_event_registration(uuid, text, text, jsonb, text, text);
drop function if exists public.submit_event_registration(uuid, text, text, jsonb, text, text, jsonb);

create or replace function public.submit_event_registration(
  p_actor uuid,
  p_event text,
  p_team text,
  p_members jsonb,
  p_receipt text,
  p_reference text,
  p_details jsonb default '{}'::jsonb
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
  active_other_count integer;
  clean_details jsonb := '{}'::jsonb;
  clean_igl_email text;
  member_item jsonb;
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

  if trim(coalesce(p_reference, '')) !~ '^[0-9]{12}$' then
    raise exception 'INVALID_REFERENCE';
  end if;

  if jsonb_typeof(p_members) <> 'array' then
    raise exception 'INVALID_TEAM';
  end if;

  team_size := jsonb_array_length(p_members) + 1;
  event_name := case p_event
    when 'compile-vibes' then 'Prompt & Play'
    when 'blind-dates' then 'Enigtron'
    when 'decode-hunt' then 'The Last Key'
    when 'fifa-addicts' then 'Battleground ENIGMA Series'
    else null
  end;

  if event_name is null
    or team_size < 1
    or team_size > 4
    or (p_event in ('compile-vibes', 'blind-dates', 'decode-hunt') and team_size > 3)
    or ((team_size > 1 or p_event = 'fifa-addicts') and length(trim(p_team)) < 2) then
    raise exception 'INVALID_TEAM';
  end if;

  if p_event = 'fifa-addicts' then
    clean_igl_email := lower(trim(coalesce(p_details->>'iglEmail', participant_email)));
    if jsonb_typeof(coalesce(p_details, '{}'::jsonb)) <> 'object'
      or length(trim(coalesce(p_details->>'iglName', ''))) < 2
      or length(trim(coalesce(p_details->>'iglContact', ''))) < 6
      or clean_igl_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
      or length(trim(coalesce(p_details->>'iglGameId', ''))) < 2 then
      raise exception 'INVALID_BGES_DETAILS';
    end if;

    for member_item in select value from jsonb_array_elements(p_members)
    loop
      if length(trim(coalesce(member_item->>'name', ''))) < 2
        or lower(trim(coalesce(member_item->>'email', ''))) !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
        raise exception 'INVALID_BGES_DETAILS';
      end if;
    end loop;

    clean_details := jsonb_build_object(
      'iglName', left(trim(p_details->>'iglName'), 160),
      'iglContact', left(trim(p_details->>'iglContact'), 30),
      'iglEmail', left(clean_igl_email, 254),
      'iglGameId', left(trim(p_details->>'iglGameId'), 40)
    );
  end if;

  if p_receipt !~ ('^' || p_actor::text || '/receipt/[a-f0-9-]{36}\.jpg$') then
    raise exception 'INVALID_RECEIPT';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_actor::text, 0));
  select * into existing from public.event_registrations where user_id = p_actor and event_id = p_event for update;
  if found and existing.status not in ('rejected', 'archived') then
    raise exception 'ALREADY_REGISTERED';
  end if;

  -- Block overlapping afternoon tracks (Prompt & Play 01:15-04:15 PM vs BGES 02:15-04:00 PM)
  if p_event = 'compile-vibes' and exists (
    select 1 from public.event_registrations r
    where r.user_id = p_actor
      and r.event_id = 'fifa-addicts'
      and r.status in ('pending', 'approved')
  ) then
    raise exception 'EVENT_OVERLAP';
  end if;

  if p_event = 'fifa-addicts' and exists (
    select 1 from public.event_registrations r
    where r.user_id = p_actor
      and r.event_id = 'compile-vibes'
      and r.status in ('pending', 'approved')
  ) then
    raise exception 'EVENT_OVERLAP';
  end if;

  -- Enforce max 3 active events (pending or approved) per participant account.
  select count(*)
  into active_other_count
  from public.event_registrations r
  where r.user_id = p_actor
    and r.event_id <> p_event
    and r.status in ('pending', 'approved');

  if active_other_count >= 3 then
    raise exception 'MAX_EVENTS_REACHED';
  end if;

  insert into public.event_registrations (
    user_id, event_id, event_title, team_name, members, details, participant,
    id_card_path, receipt_path, transaction_reference, amount
  )
  values (
    p_actor,
    p_event,
    event_name,
    case when team_size > 1 or p_event = 'fifa-addicts' then trim(p_team) else '' end,
    p_members,
    clean_details,
    jsonb_build_object(
      'name', p.first_name || ' ' || p.last_name,
      'email', participant_email,
      'phone', p.phone,
      'college', p.college,
      'course', p.course
    ),
    p.id_card_path,
    p_receipt,
    trim(p_reference),
    case p_event when 'blind-dates' then 199 else 149 end
  )
  on conflict (user_id, event_id) do update set
    event_title = excluded.event_title,
    team_name = excluded.team_name,
    members = excluded.members,
    details = excluded.details,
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
    jsonb_build_object('receipt_path', p_receipt, 'transaction_reference', trim(p_reference))
  );

  return result;
end;
$$;

revoke all on function public.submit_event_registration(uuid, text, text, jsonb, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.submit_event_registration(uuid, text, text, jsonb, text, text, jsonb) to service_role;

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
  if p_action not in ('edit', 'archive') or length(trim(p_note)) < 5 or length(p_note) > 1000 or length(p_team) > 80 then
    raise exception 'INVALID_MANAGEMENT';
  end if;
  if p_action = 'edit' and (
    ((jsonb_array_length(result.members) > 0 or result.event_id = 'fifa-addicts') and length(trim(p_team)) < 2)
    or (jsonb_array_length(result.members) = 0 and result.event_id <> 'fifa-addicts' and length(trim(p_team)) > 0)
  ) then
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

drop function if exists public.update_registration_members(uuid, uuid, integer, text, jsonb, text);
drop function if exists public.update_registration_members(uuid, uuid, integer, text, jsonb, text, jsonb);

create or replace function public.update_registration_members(
  p_actor uuid,
  p_id uuid,
  p_version integer,
  p_team text,
  p_members jsonb,
  p_note text,
  p_details jsonb default null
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
  next_details jsonb;
  next_igl_email text;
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
    or ((team_size > 1 or result.event_id = 'fifa-addicts') and length(trim(p_team)) < 2) then
    raise exception 'INVALID_MANAGEMENT';
  end if;

  next_details := result.details;
  if result.event_id = 'fifa-addicts' and p_details is not null then
    next_igl_email := lower(trim(coalesce(p_details->>'iglEmail', result.participant->>'email', '')));
    if jsonb_typeof(p_details) <> 'object'
      or length(trim(coalesce(p_details->>'iglName', ''))) < 2
      or length(trim(coalesce(p_details->>'iglContact', ''))) < 6
      or next_igl_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
      or length(trim(coalesce(p_details->>'iglGameId', ''))) < 2 then
      raise exception 'INVALID_MANAGEMENT';
    end if;
    next_details := jsonb_build_object(
      'iglName', left(trim(p_details->>'iglName'), 160),
      'iglContact', left(trim(p_details->>'iglContact'), 30),
      'iglEmail', left(next_igl_email, 254),
      'iglGameId', left(trim(p_details->>'iglGameId'), 40)
    );
  end if;

  update public.event_registrations
  set team_name = case when team_size > 1 or result.event_id = 'fifa-addicts' then trim(p_team) else '' end,
      members = p_members,
      details = next_details,
      updated_at = now(),
      version = version + 1
  where id = p_id
  returning * into result;

  if result.status = 'approved' then
    for person in select value from jsonb_array_elements(jsonb_build_array(result.participant) || result.members)
    loop
      person_email := lower(trim(coalesce(person->>'email', '')));
      if person_email <> '' then
        insert into public.festival_passes(email, display_name, phone)
        values(person_email, left(coalesce(person->>'name', ''), 160), left(coalesce(person->>'phone', ''), 30))
        on conflict(email) do update set
          display_name = case when coalesce(person->>'name', '') <> '' then left(person->>'name', 160) else public.festival_passes.display_name end,
          phone = case when coalesce(person->>'phone', '') <> '' then left(person->>'phone', 30) else public.festival_passes.phone end,
          updated_at = now();
      end if;
    end loop;

    if result.event_id = 'fifa-addicts' then
      next_igl_email := lower(trim(coalesce(result.details->>'iglEmail', '')));
      if next_igl_email <> '' then
        insert into public.festival_passes(email, display_name, phone)
        values(next_igl_email, left(coalesce(result.details->>'iglName', ''), 160), left(coalesce(result.details->>'iglContact', ''), 30))
        on conflict(email) do update set
          display_name = case when coalesce(result.details->>'iglName', '') <> '' then left(result.details->>'iglName', 160) else public.festival_passes.display_name end,
          phone = case when coalesce(result.details->>'iglContact', '') <> '' then left(result.details->>'iglContact', 30) else public.festival_passes.phone end,
          updated_at = now();
      end if;
    end if;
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

revoke all on function public.update_registration_members(uuid, uuid, integer, text, jsonb, text, jsonb) from public, anon, authenticated;
grant execute on function public.update_registration_members(uuid, uuid, integer, text, jsonb, text, jsonb) to service_role;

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
  perform 1 from public.organisers where user_id = p_actor for share;
  if not found then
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
      or (r.event_id = 'fifa-addicts' and lower(coalesce(r.details->>'iglEmail', '')) = pass.email)
      or exists (
        select 1
        from jsonb_array_elements(r.members) m
        where lower(coalesce(m->>'email', '')) = pass.email
      )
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

commit;
