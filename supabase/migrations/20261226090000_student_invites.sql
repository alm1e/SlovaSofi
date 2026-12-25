-- Students are added from the "Students" page: by a one-time link or by e-mail, with or without a class.
-- A director sees school students only. Students of personal classes stay hidden even if nobody marked them as personal.
begin;
set local lock_timeout = '5s';

create table public.student_invites (
    id uuid primary key default gen_random_uuid(),
    -- Only a hash is stored: the link itself is shown once, to the person who created it.
    token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
    teacher_id uuid not null references auth.users(id) on delete cascade,
    display_name text not null check (length(btrim(display_name)) between 1 and 120),
    student_scope text not null check (student_scope in ('school', 'private')),
    class_id uuid references public.teacher_classes(id) on delete cascade,
    roster_id uuid unique references public.class_students(id) on delete cascade,
    -- Set when the link finishes an account that was invited by e-mail but never got a password.
    user_id uuid unique references auth.users(id) on delete cascade,
    created_at timestamptz not null default now(),
    expires_at timestamptz not null,
    used_at timestamptz,
    check ((class_id is null) = (roster_id is null))
);
create index student_invites_teacher_idx on public.student_invites(teacher_id);
create index student_invites_class_idx on public.student_invites(class_id);
alter table public.student_invites enable row level security;
revoke all on public.student_invites from public, anon, authenticated;
grant select, insert, update, delete on public.student_invites to service_role;

-- A student who is only in personal classes belongs to that teacher, whatever the mark in the profile says.
create function public.only_in_private_classes(target_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
    select coalesce(bool_and(c.class_scope = 'private'), false)
    from public.class_students s join public.teacher_classes c on c.id = s.class_id
    where s.linked_user_id = target_user;
$$;
revoke all on function public.only_in_private_classes(uuid) from public, anon, authenticated;

create or replace function public.can_read_student_scope(target_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
    select target_user is null or target_user = auth.uid() or public.is_platform_admin() or exists (
        select 1 from public.profiles p where p.id = target_user and (
            (p.student_scope = 'school' and (public.current_profile_role() is distinct from 'director'
                or p.role <> 'student' or not public.only_in_private_classes(p.id)))
            or (public.current_profile_role() = 'teacher' and p.private_teacher_id = auth.uid())));
$$;

drop function public.student_directory();
create function public.student_directory()
returns table(id uuid, display_name text, student_scope text, private_teacher_id uuid, email text, registered boolean, created_at timestamptz, last_sign_in_at timestamptz)
language sql stable security definer set search_path = '' as $$
    select p.id, btrim(concat_ws(' ', p.first_name, p.last_name)), p.student_scope, p.private_teacher_id,
        u.email::text, coalesce(u.encrypted_password, '') <> '', p.created_at, u.last_sign_in_at
    from public.profiles p join auth.users u on u.id = p.id
    where p.role = 'student' and public.can_read_student_scope(p.id) and (
        public.is_platform_admin() or (public.current_profile_role() = 'director' and p.student_scope = 'school') or
        (public.current_profile_role() = 'teacher' and (p.private_teacher_id = auth.uid()
            or exists (select 1 from public.teacher_student_directory d where d.student_user_id = p.id and d.teacher_id = auth.uid())
            or exists (select 1 from public.class_students s where s.linked_user_id = p.id and s.teacher_id = auth.uid()))));
$$;
revoke all on function public.student_directory() from public, anon;
grant execute on function public.student_directory() to authenticated;

create function public.pending_student_invites()
returns table(id uuid, display_name text, student_scope text, class_id uuid, roster_id uuid, user_id uuid, created_at timestamptz, expires_at timestamptz)
language sql stable security definer set search_path = '' as $$
    select i.id, i.display_name, coalesce(c.class_scope, i.student_scope), i.class_id, i.roster_id, i.user_id, i.created_at, i.expires_at
    from public.student_invites i left join public.teacher_classes c on c.id = i.class_id
    where i.used_at is null and (public.is_platform_admin()
        or (public.current_profile_role() = 'teacher' and coalesce(c.teacher_id, i.teacher_id) = auth.uid())
        or (public.current_profile_role() = 'director' and coalesce(c.class_scope, i.student_scope) = 'school'
            and public.can_read_student_scope(i.user_id)));
$$;
revoke all on function public.pending_student_invites() from public, anon;
grant execute on function public.pending_student_invites() to authenticated;

-- For the server functions only: does this e-mail or account exist, and does it already have a password?
create function public.student_account(target_email text default null, target_user uuid default null)
returns table(id uuid, email text, role text, registered boolean, confirmed boolean)
language sql stable security definer set search_path = '' as $$
    select u.id, u.email::text, p.role, coalesce(u.encrypted_password, '') <> '', u.email_confirmed_at is not null
    from auth.users u left join public.profiles p on p.id = u.id
    where u.id = target_user or (target_user is null and lower(u.email) = lower(target_email));
$$;
revoke all on function public.student_account(text, uuid) from public, anon, authenticated;
grant execute on function public.student_account(text, uuid) to service_role;
commit;
