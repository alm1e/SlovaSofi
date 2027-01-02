-- 1. A review of one answer is saved by the database. Teachers have no right to rewrite a student's answers, so the
--    previous direct update from the browser changed nothing for them, and for an administrator it could overwrite
--    an answer the student was saving at the same moment.
create or replace function public.review_lesson_answer(target_class uuid, target_lesson uuid, target_student uuid, answer_key text, review_feedback text, review_correction text, review_score text)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare saved jsonb; comment_text text := left(btrim(coalesce(review_feedback,'')),2000);
begin
    if auth.uid() is null or not public.can_manage_homework(target_class) then raise exception 'review_forbidden' using errcode='42501'; end if;
    select answers into saved from public.student_lesson_progress
        where class_id=target_class and lesson_id=target_lesson and student_id=target_student for update;
    if jsonb_typeof(saved->answer_key) is distinct from 'object' then raise exception 'answer_not_found' using errcode='P0002'; end if;
    saved := jsonb_set(saved, array[answer_key], (saved->answer_key) || jsonb_build_object(
        'teacher_feedback', comment_text, 'feedback', comment_text,
        'teacher_correction', left(btrim(coalesce(review_correction,'')),2000),
        'teacher_score', left(btrim(coalesce(review_score,'')),50),
        'reviewed_at', clock_timestamp()));
    update public.student_lesson_progress set answers=saved, updated_at=clock_timestamp()
        where class_id=target_class and lesson_id=target_lesson and student_id=target_student;
    return saved;
end $$;
revoke all on function public.review_lesson_answer(uuid,uuid,uuid,text,text,text,text) from public, anon;
grant execute on function public.review_lesson_answer(uuid,uuid,uuid,text,text,text,text) to authenticated;

-- 2. A student of an archived class loses access here as well, not only in the student-lessons function.
create or replace function public.can_read_homework(target_class uuid) returns boolean
language sql stable security definer set search_path to '' as $$
    select public.can_manage_homework(target_class) or public.director_can_read_class(target_class)
        or (public.current_profile_role()='student' and exists(select 1 from public.class_students s join public.teacher_classes c on c.id=s.class_id
            where s.class_id=target_class and s.linked_user_id=auth.uid() and c.archived_at is null))
$$;

create or replace function public.start_homework(target_task_id uuid) returns void
language plpgsql security definer set search_path to '' as $$
declare target public.homework_tasks; member_id uuid;
begin
    if public.current_profile_role() is distinct from 'student' or auth.uid() is null then raise exception 'student_required' using errcode='42501'; end if;
    select * into target from public.homework_tasks where id=target_task_id;
    select s.id into member_id from public.class_students s join public.teacher_classes c on c.id=s.class_id
        where s.class_id=target.class_id and s.linked_user_id=auth.uid() and c.archived_at is null;
    if member_id is null then raise exception 'homework_forbidden' using errcode='42501'; end if;
    insert into public.homework_submissions(task_id,class_id,student_id,state) values(target.id,target.class_id,member_id,'in_progress') on conflict do nothing;
end $$;

create or replace function public.submit_homework(target_task_id uuid) returns void
language plpgsql security definer set search_path to '' as $$
declare target public.homework_tasks; member_id uuid; saved_answers jsonb; fingerprint text;
begin
    if public.current_profile_role() is distinct from 'student' or auth.uid() is null then raise exception 'student_required' using errcode='42501'; end if;
    select * into target from public.homework_tasks where id=target_task_id;
    select s.id into member_id from public.class_students s join public.teacher_classes c on c.id=s.class_id
        where s.class_id=target.class_id and s.linked_user_id=auth.uid() and c.archived_at is null;
    if member_id is null then raise exception 'homework_forbidden' using errcode='42501'; end if;
    select answers into saved_answers from public.student_lesson_progress where student_id=member_id and lesson_id=target.lesson_id and class_id=target.class_id for update;
    fingerprint := public.homework_response_fingerprint(target.lesson_id,saved_answers);
    perform 1 from public.homework_submissions where task_id=target_task_id and student_id=member_id
        and state in ('submitted','reviewed') and response_fingerprint is not distinct from fingerprint for update;
    if found then return; end if;
    insert into public.homework_submissions(task_id,class_id,student_id,state,submitted_at,response_fingerprint)
    values(target.id,target.class_id,member_id,'submitted',clock_timestamp(),fingerprint)
    on conflict(task_id,student_id) do update set state='submitted',submitted_at=excluded.submitted_at,response_fingerprint=excluded.response_fingerprint,reviewed_at=null,reviewed_by=null;
end $$;

alter policy "Assigned students upload own pronunciation recordings" on storage.objects with check (
    bucket_id='student-recordings' and (storage.foldername(name))[1]=(select auth.uid())::text and exists(
        select 1 from public.class_students student
        join public.class_lesson_assignments assignment on assignment.class_id=student.class_id
        join public.teacher_classes class on class.id=student.class_id and class.archived_at is null
        where student.linked_user_id=(select auth.uid())
            and assignment.class_id::text=(storage.foldername(objects.name))[2]
            and assignment.lesson_id::text=(storage.foldername(objects.name))[3]));
