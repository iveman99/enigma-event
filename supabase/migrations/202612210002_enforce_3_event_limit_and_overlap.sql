-- Apply after 202612210001_enigtron_fee_199.sql.
-- Enforces maximum 3 active event registrations per user and prevents registering
-- for both overlapping afternoon events (Prompt & Play and BGES) at once.
begin;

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
  active_other_count integer;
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
    case p_event when 'blind-dates' then 199 else 149 end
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

commit;
