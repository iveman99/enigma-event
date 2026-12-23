-- ENIGMA 2.0 Go-Live Production Reset Script
-- Run ONCE in Supabase SQL Editor right before opening public registrations.
--
-- What this CLEARS:
--   1. All room check-ins (public.event_checkins)
--   2. All gate QR passes (public.festival_passes)
--   3. All organiser audit logs (public.registration_audit) and resets log ID sequence
--   4. All test registrations (public.event_registrations)
--   5. All auth rate-limit counters (public.auth_rate_limits)
--   6. All non-organiser test user accounts from auth.users (cascades to profiles, sessions, identities)
--   7. Resets test student profile fields (college, course, year, prn, id_card_path) on the 5 organiser accounts
--      while preserving their verified logins and public.organisers terminal access.
--
-- What this PRESERVES:
--   - All database tables, triggers, RPC functions, and RLS policies
--   - public.payment_settings (your Payee Name, UPI ID, uploaded QR path, and open events)
--   - The 5 @enigmaudcs.in organiser accounts (veman, deeksha, mayur, priyanka, aditya)
--
-- IMPORTANT: Delete test student upload folders (<user_id>/id and <user_id>/receipt) via
-- Supabase Dashboard -> Storage -> enigma-documents (keep your <user_id>/qr folder intact).
-- Hosted Supabase blocks raw SQL deletes on storage.objects.

begin;

delete from public.event_checkins;
delete from public.festival_passes;
truncate table public.registration_audit restart identity;
delete from public.event_registrations;
delete from public.auth_rate_limits;

-- Keep only the 5 authorised @enigmaudcs.in organiser logins; delete all test student accounts.
delete from auth.users
where lower(coalesce(email, '')) not in (
  'veman@enigmaudcs.in',
  'deeksha@enigmaudcs.in',
  'mayur@enigmaudcs.in',
  'priyanka@enigmaudcs.in',
  'aditya@enigmaudcs.in'
);

-- Clear any dummy student profile/ID data filled during testing on the 5 organiser accounts.
update public.profiles
set
  college = '',
  course = '',
  year = '',
  prn = '',
  id_card_path = ''
where id in (
  select id from auth.users
);

commit;

-- Verification summary:
select
  (select count(*) from auth.users) as remaining_users,
  (select count(*) from public.organisers) as authorised_organisers,
  (select count(*) from public.event_registrations) as registrations,
  (select count(*) from public.festival_passes) as passes,
  (select count(*) from public.event_checkins) as room_checkins,
  (select count(*) from public.registration_audit) as audit_rows;
