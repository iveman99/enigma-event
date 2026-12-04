-- Apply after 202610300002_festival_checkin.sql.
-- Updates competition titles, team size bounds (up to 4 members), and unified ₹149 entry fee.
begin;

-- Widen members array check constraint to permit up to 3 teammates (4 total participants).
do $$
declare c_name text;
begin
  select conname into c_name
  from pg_constraint
  where conrelid = 'public.event_registrations'::regclass
    and contype = 'c'
    and pg_get_constraintdef(oid) like '%members%';
  if c_name is not null then
    execute format('alter table public.event_registrations drop constraint %I', c_name);
  end if;
end $$;

alter table public.event_registrations
  add constraint event_registrations_members_check
  check (jsonb_typeof(members) = 'array' and jsonb_array_length(members) <= 3);

-- Sync existing registration rows to the updated official event titles.
update public.event_registrations
set event_title = case event_id
  when 'compile-vibes' then 'Prompt & Play'
  when 'blind-dates' then 'Enigtron'
  when 'decode-hunt' then 'The Last Key'
  when 'fifa-addicts' then 'Battlegrounds ENIGMA Series'
  else event_title
end
where event_id in ('compile-vibes', 'blind-dates', 'decode-hunt', 'fifa-addicts');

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
    or (p_event = 'blind-dates' and team_size < 2)
    or (team_size > 1 and length(trim(p_team)) < 2) then
    raise exception 'INVALID_TEAM';
  end if;

  if p_receipt !~ ('^' || p_actor::text || '/receipt/[a-f0-9-]{36}\.jpg$') then
    raise exception 'INVALID_RECEIPT';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_actor::text, 0));
  select * into existing from public.event_registrations where user_id = p_actor and event_id = p_event for update;
  if found and existing.status <> 'rejected' then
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

  insert into public.registration_audit (registration_id, actor_id, action, details)
  values (
    result.id,
    p_actor,
    case when existing.id is null then 'submitted' else 'resubmitted' end,
    jsonb_build_object('receipt_path', p_receipt, 'transaction_reference', upper(trim(p_reference)))
  );

  return result;
end;
$$;

commit;
