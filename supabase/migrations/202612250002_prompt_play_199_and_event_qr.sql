-- Apply after 202612250001_bges_squad_details.sql.
-- 1) Sets entry fee to ₹199 for Enigtron (blind-dates) and Prompt & Play (compile-vibes),
--    and ₹149 for BGES (fifa-addicts) and The Last Key (decode-hunt).
-- 2) Adds optional per-event QR path overrides (`event_qr_paths`) on `payment_settings`
--    while keeping the shared payee and UPI ID.
begin;

alter table public.payment_settings
  add column if not exists event_qr_paths jsonb not null default '{}'::jsonb;

drop function if exists public.save_payment_settings(uuid, boolean, text, text, text, text[]);
drop function if exists public.save_payment_settings(uuid, boolean, text, text, text, text[], jsonb);

create or replace function public.save_payment_settings(
  p_actor uuid,
  p_enabled boolean,
  p_payee text,
  p_upi text,
  p_qr text,
  p_events text[],
  p_event_qrs jsonb default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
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

  if p_event_qrs is not null and jsonb_typeof(p_event_qrs) <> 'object' then
    raise exception 'INVALID_PAYMENT_SETTINGS';
  end if;

  update public.payment_settings
  set enabled = p_enabled,
      payee = p_payee,
      upi_id = p_upi,
      qr_path = p_qr,
      event_qr_paths = coalesce(p_event_qrs, event_qr_paths),
      open_events = p_events,
      updated_at = now()
  where id = true;

  insert into public.registration_audit(actor_id, action, details)
  values(
    p_actor,
    'payment_settings_updated',
    jsonb_build_object(
      'enabled', p_enabled,
      'events', p_events,
      'payee', p_payee,
      'upi_id', p_upi,
      'qr_path', p_qr,
      'event_qr_paths', coalesce(p_event_qrs, '{}'::jsonb)
    )
  );
end;
$$;

revoke all on function public.save_payment_settings(uuid, boolean, text, text, text, text[], jsonb) from public, anon, authenticated;
grant execute on function public.save_payment_settings(uuid, boolean, text, text, text, text[], jsonb) to service_role;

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
    case when existing.id is null then 'submitted' else 'resubmitted' end,
    jsonb_build_object('receipt_path', p_receipt, 'transaction_reference', trim(p_reference))
  );

  return result;
end;
$$;

revoke all on function public.submit_event_registration(uuid, text, text, jsonb, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.submit_event_registration(uuid, text, text, jsonb, text, text, jsonb) to service_role;

commit;
