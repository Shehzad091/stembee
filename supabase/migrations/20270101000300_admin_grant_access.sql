-- Lets an admin unlock a course for a child who has not requested it, for
-- example after payment in person. Families still cannot create access rows.
create function public.admin_grant_course_access(p_student_id uuid, p_course_id uuid)
returns public.course_access
language plpgsql security definer set search_path = ''
as $$
declare
  v_row public.course_access;
begin
  if not private.is_admin() then
    raise exception 'Only an admin can unlock a course' using errcode = '42501';
  end if;
  insert into public.course_access (student_id, course_id, status, requested_by, decided_by, decided_at)
  values (p_student_id, p_course_id, 'active', (select auth.uid()), (select auth.uid()), now())
  on conflict (student_id, course_id) do update
    set status = 'active', decided_by = (select auth.uid()), decided_at = now()
  returning * into v_row;
  return v_row;
end;
$$;

grant execute on function public.admin_grant_course_access(uuid, uuid) to authenticated;
