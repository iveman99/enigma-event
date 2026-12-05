-- Strict 4-account ENIGMA 2.0 organiser provisioning script.
-- Each listed account must sign in and verify its email before running this script.
begin;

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

insert into public.organisers(user_id)
select id from auth.users
where email_confirmed_at is not null
  and lower(email) in (
    'veman@enigmaudcs.in',
    'deeksha@enigmaudcs.in',
    'mayur@enigmaudcs.in',
    'priyanka@enigmaudcs.in'
  )
on conflict(user_id) do nothing;

commit;

select u.email as authorised_organiser, o.created_at
from public.organisers o
join auth.users u on u.id = o.user_id
order by u.email;
