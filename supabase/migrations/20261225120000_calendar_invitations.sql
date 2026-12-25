-- One cancelled day of a repeating session, and whether the teacher gets it by e-mail.
alter table public.calendar_events
    add column if not exists excluded_dates date[] not null default '{}',
    add column if not exists invite_teacher boolean not null default false;
alter table public.calendar_events drop constraint if exists calendar_events_excluded_dates_check;
alter table public.calendar_events add constraint calendar_events_excluded_dates_check check (cardinality(excluded_dates) <= 366);

-- Teachers still see only their own sessions. Adding, changing and deleting now needs the right to edit lessons.
-- Directors keep the existing "Directors manage school rows" policy.
drop policy if exists "Teachers and admins manage calendar events" on public.calendar_events;
drop policy if exists "Teachers and admins view calendar events" on public.calendar_events;
create policy "Teachers and admins view calendar events" on public.calendar_events for select to authenticated
    using (public.is_platform_admin() or (public.current_profile_role() = 'teacher' and teacher_id = (select auth.uid())));
drop policy if exists "Lesson editors add calendar events" on public.calendar_events;
create policy "Lesson editors add calendar events" on public.calendar_events for insert to authenticated
    with check (public.is_platform_admin() or (public.current_profile_role() = 'teacher' and public.can_edit_lessons() and teacher_id = (select auth.uid())));
drop policy if exists "Lesson editors change calendar events" on public.calendar_events;
create policy "Lesson editors change calendar events" on public.calendar_events for update to authenticated
    using (public.is_platform_admin() or (public.current_profile_role() = 'teacher' and public.can_edit_lessons() and teacher_id = (select auth.uid())))
    with check (public.is_platform_admin() or (public.current_profile_role() = 'teacher' and public.can_edit_lessons() and teacher_id = (select auth.uid())));
drop policy if exists "Lesson editors delete calendar events" on public.calendar_events;
create policy "Lesson editors delete calendar events" on public.calendar_events for delete to authenticated
    using (public.is_platform_admin() or (public.current_profile_role() = 'teacher' and public.can_edit_lessons() and teacher_id = (select auth.uid())));

-- The invitation goes to the event's teacher, so nobody may put another person there.
drop policy if exists "Calendar events belong to the class teacher" on public.calendar_events;
create policy "Calendar events belong to the class teacher" on public.calendar_events as restrictive for insert to authenticated
    with check (exists (select 1 from public.teacher_classes c where c.id = calendar_events.class_id and c.teacher_id = calendar_events.teacher_id));
drop policy if exists "Changed calendar events belong to the class teacher" on public.calendar_events;
create policy "Changed calendar events belong to the class teacher" on public.calendar_events as restrictive for update to authenticated
    using (true)
    with check (exists (select 1 from public.teacher_classes c where c.id = calendar_events.class_id and c.teacher_id = calendar_events.teacher_id));
