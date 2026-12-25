-- Run as postgres. All synthetic rows are rolled back.
begin;
set local statement_timeout = '30s';
do $$
declare
    editor uuid := gen_random_uuid(); no_rights uuid := gen_random_uuid(); lesson uuid := gen_random_uuid();
    plain uuid := gen_random_uuid(); homework uuid := gen_random_uuid(); task uuid := gen_random_uuid(); state jsonb;
begin
    insert into auth.users(id, raw_user_meta_data) select id, '{"first_name":"Regression"}'::jsonb from unnest(array[editor,no_rights]) id;
    update public.profiles set role='teacher' where id in (editor,no_rights);
    insert into public.teacher_lesson_editors(user_id) values (editor);
    insert into public.teacher_lessons(id,teacher_id,title,unit,activities) values (lesson,editor,'Regression','A1',jsonb_build_object(
        'sections',jsonb_build_array(jsonb_build_object('id','s','title','S','activities',jsonb_build_array(
            jsonb_build_object('id',plain,'type','text','content','Plain'),jsonb_build_object('id',task,'type','fill-blank','content','[a]')))),
        'homeworkSections',jsonb_build_array(jsonb_build_object('id','h','title','H','activities',jsonb_build_array(jsonb_build_object('id',homework,'type','text','content','Homework'))))));
    perform set_config('request.jwt.claim.sub',editor::text,true); set local role authenticated;
    state := public.set_note_visibility(lesson,plain,false);
    if state->>plain::text is distinct from 'false' then raise exception 'Plain text was not hidden'; end if;
    state := public.set_note_visibility(lesson,homework,false);
    if state->>homework::text is distinct from 'false' or state->>plain::text is distinct from 'false' then raise exception 'Homework text was not hidden'; end if;
    state := public.set_note_visibility(lesson,plain,true);
    if state->>plain::text is distinct from 'true' then raise exception 'Plain text was not shown again'; end if;
    begin perform public.set_note_visibility(lesson,task,false); raise exception 'BAD: a task was hidden'; exception when raise_exception then if sqlerrm like 'BAD:%' then raise; end if; end;
    reset role;
    perform set_config('request.jwt.claim.sub',no_rights::text,true); set local role authenticated;
    begin perform public.set_note_visibility(lesson,plain,false); raise exception 'Hidden without the right to edit lessons'; exception when insufficient_privilege then null; end;
    reset role;
end $$;
rollback;
