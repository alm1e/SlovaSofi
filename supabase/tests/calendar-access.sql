-- Run as postgres after the calendar migration. All synthetic rows are rolled back; no e-mails are sent.
begin;
set local statement_timeout = '30s';
do $$
declare
    editor uuid := gen_random_uuid(); other_teacher uuid := gen_random_uuid(); no_rights uuid := gen_random_uuid();
    student uuid := gen_random_uuid(); director uuid := gen_random_uuid(); administrator uuid := gen_random_uuid();
    class_a uuid := gen_random_uuid(); class_b uuid := gen_random_uuid(); class_c uuid := gen_random_uuid();
    event_b uuid := gen_random_uuid(); affected integer;
begin
    insert into auth.users(id, raw_user_meta_data) select id, '{"first_name":"Regression"}'::jsonb from unnest(array[editor,other_teacher,no_rights,student,director,administrator]) id;
    update public.profiles set role='teacher' where id in (editor,other_teacher,no_rights);
    update public.profiles set role='director' where id=director;
    update public.profiles set role='admin' where id=administrator;
    insert into public.teacher_lesson_editors(user_id) values (editor),(student);
    insert into public.teacher_classes(id,teacher_id,name,course,class_scope) values (class_a,editor,'A','A1','private'),(class_b,other_teacher,'B','A1','school'),(class_c,no_rights,'C','A1','school');
    insert into public.class_students(class_id,teacher_id,display_name,linked_user_id) values (class_a,editor,'Regression student',student);
    insert into public.calendar_events(id,teacher_id,class_id,title,starts_at) values (event_b,other_teacher,class_b,'B',now()),(gen_random_uuid(),no_rights,class_c,'C',now());

    perform set_config('request.jwt.claim.sub',editor::text,true); set local role authenticated;
    insert into public.calendar_events(teacher_id,class_id,title,starts_at) values (editor,class_a,'A',now());
    if (select count(*) from public.calendar_events where class_id in (class_a,class_b,class_c)) <> 1 then raise exception 'Teacher sees sessions of other teachers'; end if;
    begin insert into public.calendar_events(teacher_id,class_id,title,starts_at) values (editor,class_b,'X',now()); raise exception 'Teacher planned another class'; exception when insufficient_privilege then null; end;
    begin insert into public.calendar_events(teacher_id,class_id,title,starts_at) values (other_teacher,class_b,'X',now()); raise exception 'Teacher planned for another teacher'; exception when insufficient_privilege then null; end;
    delete from public.calendar_events where id=event_b; get diagnostics affected = row_count; if affected<>0 then raise exception 'Teacher deleted another session'; end if;
    reset role;

    perform set_config('request.jwt.claim.sub',no_rights::text,true); set local role authenticated;
    if (select count(*) from public.calendar_events where class_id in (class_a,class_b,class_c)) <> 1 then raise exception 'Teacher without edit rights cannot see own sessions'; end if;
    begin insert into public.calendar_events(teacher_id,class_id,title,starts_at) values (no_rights,class_c,'X',now()); raise exception 'Session added without edit rights'; exception when insufficient_privilege then null; end;
    delete from public.calendar_events where class_id=class_c; get diagnostics affected = row_count; if affected<>0 then raise exception 'Session deleted without edit rights'; end if;
    reset role;

    perform set_config('request.jwt.claim.sub',student::text,true); set local role authenticated;
    if (select count(*) from public.calendar_events where class_id in (class_a,class_b,class_c)) <> 1 then raise exception 'Student schedule'; end if;
    begin insert into public.calendar_events(teacher_id,class_id,title,starts_at) values (editor,class_a,'X',now()); raise exception 'Student added a session'; exception when insufficient_privilege then null; end;
    update public.calendar_events set title='X' where class_id=class_a; get diagnostics affected = row_count; if affected<>0 then raise exception 'Student changed a session'; end if;
    reset role;

    perform set_config('request.jwt.claim.sub',director::text,true); set local role authenticated;
    insert into public.calendar_events(teacher_id,class_id,title,starts_at) values (other_teacher,class_b,'Director',now());
    if exists (select 1 from public.calendar_events where class_id=class_a) then raise exception 'Director sees a private class'; end if;
    begin insert into public.calendar_events(teacher_id,class_id,title,starts_at) values (editor,class_b,'X',now()); raise exception 'Invitation could go to the wrong teacher'; exception when insufficient_privilege then null; end;
    reset role;

    perform set_config('request.jwt.claim.sub',administrator::text,true); set local role authenticated;
    insert into public.calendar_events(teacher_id,class_id,title,starts_at) values (editor,class_a,'Admin',now());
    begin update public.calendar_events set teacher_id=other_teacher where class_id=class_a; raise exception 'Session moved to the wrong teacher'; exception when insufficient_privilege then null; end;
    delete from public.calendar_events where id=event_b; get diagnostics affected = row_count; if affected<>1 then raise exception 'Administrator could not delete'; end if;
    reset role;
end $$;
rollback;
