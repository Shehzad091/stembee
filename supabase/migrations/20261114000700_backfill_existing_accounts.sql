-- Accounts that signed up before this rebuild have no profile and no role,
-- because the sign-up trigger only runs for new accounts. Give each of them a
-- profile and the default parent role. Safe to run more than once.

create function private.backfill_profiles()
returns int
language plpgsql security definer set search_path = ''
as $$
declare
  v_created int;
begin
  insert into public.profiles (id, full_name, email, avatar_url)
  select
    u.id,
    coalesce(
      nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(u.raw_user_meta_data ->> 'name'), ''),
      split_part(coalesce(u.email, ''), '@', 1)
    ),
    coalesce(u.email, ''),
    coalesce(u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture')
  from auth.users u
  where not exists (select 1 from public.profiles p where p.id = u.id);
  get diagnostics v_created = row_count;

  -- Only accounts with no role at all get the default one.
  insert into public.user_roles (user_id, role, granted_by)
  select u.id, 'parent', null
  from auth.users u
  where not exists (select 1 from public.user_roles r where r.user_id = u.id);

  return v_created;
end;
$$;

select private.backfill_profiles();
