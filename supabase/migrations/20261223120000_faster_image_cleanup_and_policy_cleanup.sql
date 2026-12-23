-- 1. The nightly image cleanup compared every image with the whole lesson history, one image at a time,
--    and hit the 8 second limit of the API. Now the image ids are collected from all texts once.
--    claim_lesson_image_cleanup still checks each image with lesson_image_is_referenced before deletion.
create or replace function public.begin_lesson_image_cleanup(token text, requested_dry_run boolean default true, protected_ids text[] default '{}'::text[])
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare config public.lesson_image_cleanup_settings; run uuid:=gen_random_uuid(); preview boolean; used_ids text[];
begin
    select * into config from public.lesson_image_cleanup_settings where singleton for update;
    if token is null or length(token)<>64 or sha256(convert_to(token,'UTF8'))<>sha256(convert_to(config.cron_token,'UTF8')) then raise exception 'unauthorized'; end if;
    if config.lease_until>clock_timestamp() then raise exception 'cleanup_busy'; end if;
    if protected_ids is null or cardinality(protected_ids)>10000 or exists(select 1 from unnest(protected_ids) value where value is null or value !~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$') then raise exception 'invalid_site_manifest'; end if;
    delete from public.lesson_image_cleanup_protected where reason='website-source' and image_id<>all(protected_ids);
    insert into public.lesson_image_cleanup_protected(image_id,reason) select distinct lower(value),'website-source' from unnest(protected_ids) value on conflict do nothing;
    preview := coalesce(requested_dry_run,true) or not config.enabled;
    update public.lesson_image_cleanup_settings set active_run=run,lease_until=clock_timestamp()+interval '10 minutes' where singleton;
    insert into public.lesson_image_cleanup_runs(id,dry_run) values(run,preview);
    -- The same places as in lesson_image_is_referenced.
    select coalesce(array_agg(distinct found.id),'{}') into used_ids from (
        select match[1] as id from (
            select lower(cover_url) as body from public.lesson_categories
            union all select lower(to_jsonb(t)::text) from public.teacher_lessons t
            union all select lower(snapshot::text) from public.lesson_versions
            union all select lower(answers::text) from public.student_lesson_progress
            union all select lower(to_jsonb(t)::text) from public.teacher_workspace_settings t
            union all select lower(to_jsonb(t)::text) from public.calendar_events t
            union all select lower(to_jsonb(t)::text) from public.homework_tasks t
            union all select lower(details::text) from public.school_audit_log
        ) texts cross join lateral regexp_matches(replace(texts.body,'%2d','-'),'([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})','g') match
        union all select lower(image_id) from public.lesson_image_cleanup_protected
        union all select lower(value) from public.lesson_image_cleanup_drafts, unnest(image_ids) value
    ) found;
    -- Reference rechecks reset the entire observation window, not just today's run.
    delete from public.lesson_image_cleanup_candidates c where c.state='pending' and (
        public.lesson_image_uuid(c.name)=any(used_ids) or not exists(select 1 from storage.objects o where o.id=c.object_id and o.bucket_id='lesson-images' and o.name=c.name));
    insert into public.lesson_image_cleanup_candidates(object_id,name)
    select o.id,o.name from storage.objects o where o.bucket_id='lesson-images'
        and o.created_at<clock_timestamp()-interval '30 days'
        and o.name ~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(png|jpe?g|webp|gif)$'
        and public.lesson_image_uuid(o.name)<>all(used_ids)
    order by o.created_at,o.id limit 1000 on conflict do nothing;
    return jsonb_build_object('run_id',run,'dry_run',preview,'pending_count',(select count(*) from public.lesson_image_cleanup_candidates where state='pending'),
        'objects',coalesce((select jsonb_agg(jsonb_build_object('id',c.object_id,'name',c.name)) from (
            select * from public.lesson_image_cleanup_candidates where state='deleting' or (state='pending' and first_seen_at<clock_timestamp()-interval '14 days')
            order by first_seen_at,object_id limit 50) c),'[]'::jsonb));
end $function$;

-- 2. Policies that repeat a wider policy of the same table. Access stays the same.
-- Covered by "Directors manage ...", "Teachers and admins manage ..." and "Lesson editors manage shared lessons".
drop policy if exists "Directors read school rows" on public.calendar_events;
drop policy if exists "Directors read school rows" on public.class_lesson_assignments;
drop policy if exists "Directors read school rows" on public.class_students;
drop policy if exists "Directors read school rows" on public.student_lesson_progress;
drop policy if exists "Directors read school classes" on public.teacher_classes;
drop policy if exists "Teachers and admins view calendar events" on public.calendar_events;
drop policy if exists "Teachers and admins view classes" on public.teacher_classes;
drop policy if exists "Directors view shared lesson library" on public.teacher_lessons;
-- Covered by "Director school write boundary", which applies to reading too.
drop policy if exists "Director school boundary" on public.calendar_events;
drop policy if exists "Director school boundary" on public.class_lesson_assignments;
drop policy if exists "Director school boundary" on public.class_students;
drop policy if exists "Director school boundary" on public.student_lesson_progress;
drop policy if exists "Director class boundary" on public.teacher_classes;
-- Nobody but the server can write to these two tables: there is no grant and no permissive policy.
drop policy if exists "Directors cannot insert" on public.teacher_lesson_editors;
drop policy if exists "Directors cannot update" on public.teacher_lesson_editors;
drop policy if exists "Directors cannot delete" on public.teacher_lesson_editors;
drop policy if exists "Directors cannot insert" on public.teacher_student_directory;
drop policy if exists "Directors cannot update" on public.teacher_student_directory;
drop policy if exists "Directors cannot delete" on public.teacher_student_directory;
