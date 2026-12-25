-- Apply after 202612250002_prompt_play_199_and_event_qr.sql.
-- Enforces per-participant (leader, IGL, and teammates) limits across ALL active registrations:
--   1) At most 1 active entry per email per competition (prevents joining two teams in same event).
--   2) Prevents registering the same email in both overlapping afternoon events (Prompt & Play vs BGES).
--   3) Enforces max 3 active events per email whether registered as leader or teammate.
-- Uses sorted per-email advisory locks so concurrent team submissions never race past limits.
begin;

create index if not exists idx_event_registrations_active_status
  on public.event_registrations(event_id, status)
  where status in ('pending', 'approved');

create or replace function public.assert_participant_registration_limits(
  p_event text,
  p_emails text[],
  p_ignore_registration_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
  v_other_count integer;
begin
  -- Lock participant emails in deterministic sorted order to prevent race conditions or deadlocks.
  for v_email in
    select distinct lower(trim(e))
    from unnest(coalesce(p_emails, array[]::text[])) as e
    where trim(coalesce(e, '')) <> ''
    order by 1
  loop
    perform pg_advisory_xact_lock(hashtextextended('participant:' || v_email, 0));

    -- 1. Cannot already be in another active entry for the same event.
    if exists (
      select 1
      from public.event_registrations r
      where r.status in ('pending', 'approved')
        and r.event_id = p_event
        and (p_ignore_registration_id is null or r.id <> p_ignore_registration_id)
        and (
          lower(coalesce(r.participant->>'email', '')) = v_email
          or (r.event_id = 'fifa-addicts' and lower(coalesce(r.details->>'iglEmail', '')) = v_email)
          or exists (
            select 1
            from jsonb_array_elements(r.members) m
            where lower(coalesce(m->>'email', '')) = v_email
          )
        )
    ) then
      raise exception 'TEAMMATE_EVENT_CONFLICT:%', v_email;
    end if;

    -- 2. Cannot be registered in the overlapping afternoon track (Prompt & Play vs BGES).
    if p_event in ('compile-vibes', 'fifa-addicts') and exists (
      select 1
      from public.event_registrations r
      where r.status in ('pending', 'approved')
        and r.event_id = case when p_event = 'compile-vibes' then 'fifa-addicts' else 'compile-vibes' end
        and (p_ignore_registration_id is null or r.id <> p_ignore_registration_id)
        and (
          lower(coalesce(r.participant->>'email', '')) = v_email
          or (r.event_id = 'fifa-addicts' and lower(coalesce(r.details->>'iglEmail', '')) = v_email)
          or exists (
            select 1
            from jsonb_array_elements(r.members) m
            where lower(coalesce(m->>'email', '')) = v_email
          )
        )
    ) then
      raise exception 'TEAMMATE_OVERLAP:%', v_email;
    end if;

    -- 3. Cannot exceed 3 distinct active events total across leader + teammate memberships.
    select count(distinct r.event_id)
    into v_other_count
    from public.event_registrations r
    where r.status in ('pending', 'approved')
      and r.event_id <> p_event
      and (p_ignore_registration_id is null or r.id <> p_ignore_registration_id)
      and (
        lower(coalesce(r.participant->>'email', '')) = v_email
        or (r.event_id = 'fifa-addicts' and lower(coalesce(r.details->>'iglEmail', '')) = v_email)
        or exists (
          select 1
          from jsonb_array_elements(r.members) m
          where lower(coalesce(m->>'email', '')) = v_email
        )
      );

    if v_other_count >= 3 then
      raise exception 'TEAMMATE_MAX_EVENTS:%', v_email;
    end if;
  end loop;
end;
$$;

revoke all on function public.assert_participant_registration_limits(text, text[], uuid) from public, anon, authenticated;
grant execute on function public.assert_participant_registration_limits(text, text[], uuid) to service_role;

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
  existing_id uuid := null;
  result public.event_registrations;
  participant_email text;
  event_name text;
  team_size integer;
  active_other_count integer;
  clean_details jsonb := '{}'::jsonb;
  clean_igl_email text;
  member_item jsonb;
  all_emails text[];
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
  if found then
    existing_id := existing.id;
    if existing.status not in ('rejected', 'archived') then
      raise exception 'ALREADY_REGISTERED';
    end if;
  end if;

  -- Block overlapping afternoon tracks for submitting account.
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

  -- Enforce max 3 active events for submitting account.
  select count(*)
  into active_other_count
  from public.event_registrations r
  where r.user_id = p_actor
    and r.event_id <> p_event
    and r.status in ('pending', 'approved');

  if active_other_count >= 3 then
    raise exception 'MAX_EVENTS_REACHED';
  end if;

  -- Enforce same-event uniqueness, overlap guard, and 3-event cap across ALL participant emails in the entry.
  all_emails := array[lower(trim(participant_email))];
  if p_event = 'fifa-addicts' and clean_igl_email is not null then
    all_emails := array_append(all_emails, clean_igl_email);
  end if;
  all_emails := all_emails || coalesce(
    (
      select array_agg(lower(trim(m->>'email')))
      from jsonb_array_elements(p_members) m
      where trim(coalesce(m->>'email', '')) <> ''
    ),
    array[]::text[]
  );
  perform public.assert_participant_registration_limits(p_event, all_emails, existing_id);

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
    case when p_event in ('blind-dates', 'compile-vibes') then 199 else 149 end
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
    case when existing_id is null then 'submitted' else 'resubmitted' end,
    jsonb_build_object('receipt_path', p_receipt, 'transaction_reference', trim(p_reference))
  );

  return result;
end;
$$;

revoke all on function public.submit_event_registration(uuid, text, text, jsonb, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.submit_event_registration(uuid, text, text, jsonb, text, text, jsonb) to service_role;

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
  all_emails text[];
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

  if result.status in ('pending', 'approved') then
    all_emails := array[lower(trim(coalesce(result.participant->>'email', '')))];
    if result.event_id = 'fifa-addicts' then
      all_emails := array_append(all_emails, lower(trim(coalesce(next_details->>'iglEmail', ''))));
    end if;
    all_emails := all_emails || coalesce(
      (
        select array_agg(lower(trim(m->>'email')))
        from jsonb_array_elements(p_members) m
        where trim(coalesce(m->>'email', '')) <> ''
      ),
      array[]::text[]
    );
    perform public.assert_participant_registration_limits(result.event_id, all_emails, result.id);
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

commit;
