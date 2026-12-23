-- The old policy compared the recording path with class.name instead of the file name:
-- inside the subquery an unqualified "name" means teacher_classes.name. Teachers could not
-- open their students' recordings, and a class with a crafted name could open all of them.
alter policy "Students and assigned teachers read pronunciation recordings" on storage.objects
using (
    bucket_id = 'student-recordings'
    and (
        (storage.foldername(objects.name))[1] = (select auth.uid())::text
        or public.is_platform_admin()
        or (public.current_profile_role() = 'teacher' and exists (
            select 1
            from public.teacher_classes class
            join public.class_lesson_assignments assignment on assignment.class_id = class.id
            where class.teacher_id = (select auth.uid())
                and class.id::text = (storage.foldername(objects.name))[2]
                and assignment.lesson_id::text = (storage.foldername(objects.name))[3]
        ))
    )
);
