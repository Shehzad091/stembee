-- Phase 2: identity and roles.
-- profiles (one per account), user_roles (who may do what), and the helper
-- functions every later policy relies on.

-- ---------------------------------------------------------------------------
-- Default deny: new tables and functions in `public` get no privileges for
-- browser roles unless a migration grants them explicitly.
-- ---------------------------------------------------------------------------
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke execute on functions from public, anon, authenticated;

-- Helpers live in a schema the API does not expose, so they cannot be called
-- from the browser; policies call them.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;
alter default privileges for role postgres in schema private
  revoke execute on functions from public;

create type public.app_role as enum ('parent', 'student', 'instructor', 'admin');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  avatar_url text,
  profile_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  granted_by uuid references auth.users (id) on delete set null default auth.uid(),
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------
create function private.has_role(r public.app_role)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role = r
  );
$$;

create function private.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select private.has_role('admin');
$$;

grant execute on function private.has_role(public.app_role) to anon, authenticated, service_role;
grant execute on function private.is_admin() to anon, authenticated, service_role;

create function private.set_updated_at()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Sign-up: every new account gets a profile and the default role.
-- Covers email/password and Google sign-in alike.
-- ---------------------------------------------------------------------------
create function private.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  );

  insert into public.user_roles (user_id, role, granted_by)
  values (new.id, 'parent', null);

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Keep profiles.email equal to the login email.
create function private.sync_profile_email()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function private.sync_profile_email();

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- The last admin cannot be revoked. Deleting the account itself is still
-- allowed (the role row goes with it).
create function private.protect_last_admin()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if old.role = 'admin'
     and exists (select 1 from auth.users where id = old.user_id)
     and not exists (
       select 1 from public.user_roles
       where role = 'admin' and user_id <> old.user_id
     )
  then
    raise exception 'Cannot remove the last admin'
      using errcode = 'P0001';
  end if;
  return old;
end;
$$;

create trigger user_roles_protect_last_admin
  before delete on public.user_roles
  for each row execute function private.protect_last_admin();

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.profiles force row level security;
alter table public.user_roles enable row level security;
alter table public.user_roles force row level security;

-- profiles: read own (admin: all). No insert or delete from the browser.
-- Only the listed columns can be edited; id and email never.
grant select on public.profiles to authenticated;
grant update (full_name, phone, avatar_url, profile_completed_at) on public.profiles to authenticated;

create policy profiles_select on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

create policy profiles_update on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()))
  with check (id = (select auth.uid()) or (select private.is_admin()));

-- user_roles: read own (admin: all). Only an admin grants or revokes.
grant select, insert, delete on public.user_roles to authenticated;

create policy user_roles_select on public.user_roles
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

create policy user_roles_insert on public.user_roles
  for insert to authenticated
  with check ((select private.is_admin()));

create policy user_roles_delete on public.user_roles
  for delete to authenticated
  using ((select private.is_admin()));
