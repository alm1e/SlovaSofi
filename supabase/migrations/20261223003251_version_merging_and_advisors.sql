-- Frequent autosaves by one person share a version for ten minutes. A version is never overwritten when
-- another person edits, when tasks were removed, when the lesson changes owner, or around a restore.
create or replace function public.lesson_task_count(lesson_activities jsonb)
returns integer language sql immutable set search_path = ''
as $$
    select case when jsonb_typeof(lesson_activities) = 'array' then jsonb_array_length(lesson_activities)
        else jsonb_array_length(jsonb_path_query_array(lesson_activities, 'lax $.*[*].activities[*]')) end;
$$;
revoke all on function public.lesson_task_count(jsonb) from public, anon, authenticated;

create or replace function public.record_lesson_version()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
    actor uuid := auth.uid();
    actor_label text;
    latest public.lesson_versions;
    next_snapshot jsonb;
    operation text;
begin
    if tg_op = 'UPDATE' and new.title is not distinct from old.title and new.unit is not distinct from old.unit
       and new.activities is not distinct from old.activities and new.teacher_id is not distinct from old.teacher_id then
        return new;
    end if;
    actor_label := public.audit_actor_name();
    if tg_op <> 'DELETE' then
        next_snapshot := jsonb_build_object('title',new.title,'unit',new.unit,'activities',new.activities,'teacher_id',new.teacher_id);
        -- INSERT/UPDATE holds the parent lesson row lock, serializing version numbers.
        select * into latest from public.lesson_versions where lesson_id=new.id order by version_no desc limit 1;
        if tg_op = 'UPDATE' and latest.version_no > 1 and actor is not null and latest.actor_id = actor
           and latest.restored_from is null and latest.created_at > now() - interval '10 minutes'
           and new.teacher_id is not distinct from old.teacher_id
           and public.lesson_task_count(new.activities) >= public.lesson_task_count(old.activities)
           and coalesce(current_setting('slova.restoring_lesson', true), '') <> 'on' then
            update public.lesson_versions set snapshot=next_snapshot where id=latest.id;
            return new;
        end if;
        insert into public.lesson_versions(lesson_id,version_no,snapshot,actor_id,actor_name)
        values(new.id,coalesce(latest.version_no,0)+1,next_snapshot,actor,actor_label);
    end if;
    operation := case tg_op when 'INSERT' then 'lesson.created' when 'UPDATE' then 'lesson.updated' else 'lesson.deleted' end;
    insert into public.school_audit_log(actor_id,actor_name,action,entity_id,entity_label)
    values(actor,actor_label,operation,case when tg_op='DELETE' then old.id else new.id end,
        case when tg_op='DELETE' then old.title else new.title end);
    if tg_op='DELETE' then return old; end if;
    return new;
end
$$;

-- Restoring always adds its own version, so the state before it stays available.
create or replace function public.restore_lesson_version(target_version_id uuid, expected_updated_at timestamptz)
returns timestamptz language plpgsql security definer set search_path = ''
as $$
declare
    source public.lesson_versions;
    lesson public.teacher_lessons;
    result_revision timestamptz;
begin
    if auth.uid() is null or not public.can_edit_lessons() then raise exception 'restore_forbidden' using errcode='42501'; end if;
    select * into source from public.lesson_versions where id=target_version_id;
    if not found then raise exception 'version_not_found'; end if;
    select * into lesson from public.teacher_lessons where id=source.lesson_id for update;
    if not found then raise exception 'lesson_not_found'; end if;
    if expected_updated_at is null or lesson.updated_at is distinct from expected_updated_at then raise exception 'lesson_changed'; end if;
    if lesson.title=source.snapshot->>'title' and lesson.unit=source.snapshot->>'unit' and lesson.activities=source.snapshot->'activities' then raise exception 'version_already_current'; end if;
    perform set_config('slova.restoring_lesson','on',true);
    update public.teacher_lessons set title=source.snapshot->>'title',unit=source.snapshot->>'unit',activities=source.snapshot->'activities'
    where id=lesson.id returning updated_at into result_revision;
    perform set_config('slova.restoring_lesson','off',true);
    update public.lesson_versions set restored_from=source.id
    where lesson_id=lesson.id and version_no=(select max(version_no) from public.lesson_versions where lesson_id=lesson.id);
    insert into public.school_audit_log(actor_id,actor_name,action,entity_id,entity_label,details)
    select auth.uid(),public.audit_actor_name(),'lesson.restored',lesson.id::text,source.snapshot->>'title',jsonb_build_object('version_no',source.version_no)
    from public.profiles p where p.id=auth.uid();
    return result_revision;
end
$$;

-- Supabase advisors: fixed search_path, foreign keys without an index, auth.uid() evaluated once per query.
alter function public.calendar_event_repeat_dates_valid(date[], date) set search_path = '';
create index if not exists calendar_events_lesson_id_idx on public.calendar_events(lesson_id);
create index if not exists homework_submissions_student_class_idx on public.homework_submissions(student_id, class_id);
create index if not exists homework_submissions_task_class_idx on public.homework_submissions(task_id, class_id);
create index if not exists lesson_categories_created_by_idx on public.lesson_categories(created_by);
create index if not exists profiles_private_teacher_id_idx on public.profiles(private_teacher_id);
create index if not exists student_lesson_progress_class_lesson_idx on public.student_lesson_progress(class_id, lesson_id);
alter policy "Teachers assign homework" on public.homework_tasks
    with check (public.can_manage_homework(class_id) and created_by = (select auth.uid()));
alter policy "Users read authorized homework submissions" on public.homework_submissions
    using (public.can_manage_homework(class_id) or public.director_can_read_class(class_id)
        or ((select public.current_profile_role()) = 'student' and exists (
            select 1 from public.class_students s where s.id = homework_submissions.student_id and s.linked_user_id = (select auth.uid()))));
