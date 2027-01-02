-- Plays a hostile student, a curious teacher and a visitor without an account. Run as postgres.
-- Every person, class and answer here is invented, and everything is rolled back. No e-mails are sent.
begin;
set local statement_timeout = '60s';
create temp table attack_result(attack text, outcome text, expected text) on commit drop;
grant all on attack_result to authenticated, anon;

-- Runs a statement as somebody and returns "denied", "error ..." or the number of rows it touched.
create function pg_temp.attack(who uuid, statement text) returns text language plpgsql as $f$
declare touched bigint; answer text;
begin
    perform set_config('request.jwt.claim.sub', coalesce(who::text, ''), true);
    perform set_config('request.jwt.claims', case when who is null then '{"role":"anon"}' else json_build_object('sub', who, 'role', 'authenticated')::text end, true);
    begin
        execute case when who is null then 'set local role anon' else 'set local role authenticated' end;
        execute statement;
        get diagnostics touched = row_count;
        answer := touched::text;
    exception when insufficient_privilege then answer := 'denied';
        when others then answer := 'error ' || sqlstate || ' ' || sqlerrm;
    end;
    reset role;
    return answer;
end $f$;

do $$
declare
    teacher uuid := gen_random_uuid(); rival uuid := gen_random_uuid(); director uuid := gen_random_uuid(); admin uuid := gen_random_uuid();
    student uuid := gen_random_uuid(); classmate uuid := gen_random_uuid(); stranger uuid := gen_random_uuid(); personal uuid := gen_random_uuid();
    mine uuid := gen_random_uuid(); theirs uuid := gen_random_uuid(); secret uuid := gen_random_uuid();
    me uuid := gen_random_uuid(); mate uuid := gen_random_uuid(); outsider uuid := gen_random_uuid(); hidden uuid := gen_random_uuid();
    lesson uuid := gen_random_uuid(); task uuid; item record;
    procedure_call record;
begin
    insert into auth.users(id, email, raw_user_meta_data) select id, id || '@example.test', '{"role":"admin","first_name":"Attack"}'::jsonb
        from unnest(array[teacher,rival,director,admin,student,classmate,stranger,personal]) id;
    update public.profiles set role='teacher' where id in (teacher,rival);
    update public.profiles set role='director' where id=director;
    update public.profiles set role='admin' where id=admin;
    update public.profiles set student_scope='private', private_teacher_id=rival where id=personal;
    insert into public.teacher_classes(id,teacher_id,name,course,class_scope) values (mine,teacher,'Mine','A1','school'),(theirs,rival,'Theirs','A1','school'),(secret,rival,'Secret','A1','private');
    insert into public.class_students(id,class_id,teacher_id,display_name,linked_user_id) values
        (me,mine,teacher,'Me',student),(mate,mine,teacher,'Mate',classmate),(outsider,theirs,rival,'Stranger',stranger),(hidden,secret,rival,'Personal',personal);
    insert into public.teacher_lessons(id,teacher_id,title,unit,activities) values (lesson,teacher,'Attack lesson','A1',
        '{"format":"sections-v1","sections":[],"homeworkSections":[{"id":"h","title":"H","activities":[{"id":"11111111-1111-4111-8111-111111111111","type":"open-answer","prompt":"?"}]}]}');
    insert into public.class_lesson_assignments(class_id,lesson_id,teacher_id) values (mine,lesson,teacher),(theirs,lesson,rival),(secret,lesson,rival);
    insert into public.student_lesson_progress(student_id,class_id,lesson_id,answers) values (me,mine,lesson,'{"b1":{"response":"me","correct":null}}'),
        (mate,mine,lesson,'{"b1":{"response":"mate","correct":null}}'),(outsider,theirs,lesson,'{"b1":{"response":"x","correct":null}}'),(hidden,secret,lesson,'{"b1":{"response":"y","correct":null}}');
    insert into public.homework_tasks(class_id,lesson_id,due_at,created_by) values (mine,lesson,now()+interval '1 day',teacher) returning id into task;
    insert into public.calendar_events(class_id,teacher_id,title,starts_at,duration_minutes) values (theirs,rival,'Theirs',now(),60),(secret,rival,'Secret',now(),60);
    insert into public.teacher_student_directory(teacher_id,student_user_id,email,display_name) values (rival,stranger,'s@example.test','S');
    insert into storage.objects(bucket_id,name,owner_id) values ('student-recordings',stranger||'/'||theirs||'/'||lesson||'/'||gen_random_uuid()||'.webm',stranger::text),
        ('student-recordings',classmate||'/'||mine||'/'||lesson||'/'||gen_random_uuid()||'.webm',classmate::text);

    for item in select * from (values
        -- A student
        ('student reads answer keys', student, format('select 1 from public.teacher_lessons where id=%L',lesson), '0'),
        ('student reads old lesson versions', student, 'select 1 from public.lesson_versions', '0'),
        ('student reads the journal', student, 'select 1 from public.school_audit_log', '0'),
        ('student reads classmates in the roster', student, format('select 1 from public.class_students where id<>%L',me), '0'),
        ('student reads classmates'' answers', student, format('select 1 from public.student_lesson_progress where student_id<>%L',me), '0'),
        ('student reads other people''s profiles', student, format('select 1 from public.profiles where id<>%L',student), '0'),
        ('student reads other classes', student, format('select 1 from public.teacher_classes where id<>%L',mine), '0'),
        ('student reads schedules of other classes', student, format('select 1 from public.calendar_events where class_id<>%L',mine), '0'),
        ('student reads the directory table', student, 'select 1 from public.teacher_student_directory', 'denied'),
        ('student reads the directory function', student, 'select 1 from public.student_directory()', '0'),
        ('student reads teachers'' e-mails', student, 'select 1 from public.class_teacher_names()', '0'),
        ('student reads invitations', student, 'select 1 from public.student_invites', 'denied'),
        ('student grades own answer', student, format($q$update public.student_lesson_progress set answers='{"b1":{"correct":true}}' where student_id=%L$q$,me), '0'),
        ('student inserts progress', student, format($q$insert into public.student_lesson_progress(student_id,class_id,lesson_id,answers) values(%L,%L,%L,'{}')$q$,me,mine,lesson), 'denied'),
        ('student deletes progress', student, format('delete from public.student_lesson_progress where student_id=%L',me), '0'),
        ('student becomes admin', student, format($q$update public.profiles set role='admin' where id=%L$q$,student), 'denied'),
        ('student replaces own profile with an admin one', student, format($q$insert into public.profiles(id,role) values(%L,'admin') on conflict(id) do update set role='admin'$q$,student), 'denied'),
        ('student deletes own profile', student, format('delete from public.profiles where id=%L',student), '0'),
        ('student becomes an editor', student, format('insert into public.teacher_lesson_editors(user_id) values(%L)',student), 'denied'),
        ('student joins another class', student, format($q$insert into public.class_students(class_id,teacher_id,display_name,linked_user_id) values(%L,%L,'Hi',%L)$q$,theirs,rival,student), 'denied'),
        ('student moves the deadline', student, $q$update public.homework_tasks set due_at=now()+interval '1 year'$q$, '0'),
        ('student marks homework as reviewed', student, 'update public.homework_submissions set state=''reviewed''', 'denied'),
        ('student changes staff access', student, format('select public.set_staff_access(%L,''director'',true)',student), 'denied'),
        ('student changes own scope', student, format('select public.set_student_scope(%L,''school'',null)',student), 'denied'),
        ('student restores a lesson version', student, 'select public.restore_lesson_version(gen_random_uuid(),now())', 'denied'),
        ('student reviews homework', student, format('select public.review_homework(%L,%L,now(),''ok'')',task,me), 'denied'),
        ('student deletes a category', student, 'select public.delete_lesson_category(''X'')', 'denied'),
        ('stranger starts this class'' homework', stranger, format('select public.start_homework(%L)',task), 'denied'),
        ('stranger submits this class'' homework', stranger, format('select public.submit_homework(%L)',task), 'denied'),
        ('stranger reads this class'' homework', stranger, format('select 1 from jsonb_array_elements(public.list_homework(%L))',mine), '0'),
        ('student lists recordings of others', student, format('select 1 from storage.objects where bucket_id=''student-recordings'' and (storage.foldername(name))[1]<>%L',student), '0'),
        ('student uploads into a classmate''s folder', student, format('insert into storage.objects(bucket_id,name) values(''student-recordings'',%L)',classmate||'/'||mine||'/'||lesson||'/a.webm'), 'denied'),
        ('student uploads into another class', student, format('insert into storage.objects(bucket_id,name) values(''student-recordings'',%L)',student||'/'||theirs||'/'||lesson||'/a.webm'), 'denied'),
        ('student uploads lesson pictures', student, 'insert into storage.objects(bucket_id,name) values(''lesson-images'',''a.png'')', 'denied'),
        ('student deletes files', student, 'delete from storage.objects', 'denied'),
        ('student overwrites files', student, 'update storage.objects set name=name||''x''', '0'),
        ('student reads the cleanup token', student, 'select 1 from public.lesson_image_cleanup_settings', 'denied'),
        ('student reads accounts', student, 'select 1 from auth.users', 'denied'),
        -- A teacher without the editor right
        ('teacher reads another teacher''s classes', teacher, format('select 1 from public.teacher_classes where teacher_id<>%L',teacher), '0'),
        ('teacher reads another teacher''s students', teacher, format('select 1 from public.class_students where teacher_id<>%L',teacher), '0'),
        ('teacher reads another teacher''s answers', teacher, format('select 1 from public.student_lesson_progress where class_id<>%L',mine), '0'),
        ('teacher reads another teacher''s schedule', teacher, format('select 1 from public.calendar_events where teacher_id<>%L',teacher), '0'),
        ('teacher reads another teacher''s journal', teacher, format('select 1 from public.school_audit_log where teacher_id<>%L',teacher), '0'),
        ('teacher sees foreign students in the directory', teacher, format('select 1 from public.student_directory() where id in (%L,%L)',stranger,personal), '0'),
        ('teacher hears foreign recordings', teacher, format('select 1 from storage.objects where bucket_id=''student-recordings'' and (storage.foldername(name))[2]<>%L',mine), '0'),
        ('teacher edits a lesson without the right', teacher, format('update public.teacher_lessons set title=''X'' where id=%L',lesson), '0'),
        ('teacher deletes a lesson without the right', teacher, format('delete from public.teacher_lessons where id=%L',lesson), '0'),
        ('teacher takes over a class', teacher, format('update public.teacher_classes set teacher_id=%L where id=%L',teacher,theirs), '0'),
        ('teacher gives own class away', teacher, format('update public.teacher_classes set teacher_id=%L where id=%L',rival,mine), 'denied'),
        ('teacher turns a school class into a personal one', teacher, format('update public.teacher_classes set class_scope=''private'' where id=%L',mine), 'denied'),
        ('teacher creates a class for somebody else', teacher, format('insert into public.teacher_classes(teacher_id,name,course) values(%L,''X'',''A1'')',rival), 'denied'),
        ('teacher adds a student to a foreign class', teacher, format('insert into public.class_students(class_id,teacher_id,display_name) values(%L,%L,''X'')',theirs,teacher), 'error 23503%'),
        ('teacher takes a personal student', teacher, format('insert into public.class_students(class_id,teacher_id,display_name,linked_user_id) values(%L,%L,''X'',%L)',mine,teacher,personal), 'error 23514%'),
        ('teacher plans a session without the right', teacher, format('insert into public.calendar_events(class_id,teacher_id,title,starts_at,duration_minutes) values(%L,%L,''X'',now(),60)',mine,teacher), 'denied'),
        ('teacher assigns homework to a foreign class', teacher, format('insert into public.homework_tasks(class_id,lesson_id,due_at,created_by) values(%L,%L,now(),%L)',theirs,lesson,teacher), 'denied'),
        ('teacher makes oneself a director', teacher, format('select public.set_staff_access(%L,''director'',true)',teacher), 'denied'),
        ('teacher makes oneself an editor', teacher, format('insert into public.teacher_lesson_editors(user_id) values(%L)',teacher), 'denied'),
        ('teacher rewrites the journal', teacher, 'update public.school_audit_log set action=''x''', 'denied'),
        ('teacher changes settings of others', teacher, format('insert into public.teacher_workspace_settings(user_id) values(%L)',rival), 'denied'),
        -- The director
        ('director reads personal classes', director, 'select 1 from public.teacher_classes where class_scope=''private''', '0'),
        ('director reads personal students'' answers', director, format('select 1 from public.student_lesson_progress where class_id=%L',secret), '0'),
        ('director reads personal schedule', director, format('select 1 from public.calendar_events where class_id=%L',secret), '0'),
        ('director makes oneself an admin', director, format('update public.profiles set role=''admin'' where id=%L',director), 'denied'),
        ('director manages staff', director, format('select public.set_staff_access(%L,''director'',true)',teacher), 'denied'),
        -- Nobody at all
        ('student reviews own answer', student, format('select public.review_lesson_answer(%L,%L,%L,''b1'','' Dobre '','''',''5'')',mine,lesson,me), 'denied'),
        ('teacher reviews an answer of another teacher''s class', teacher, format('select public.review_lesson_answer(%L,%L,%L,''b1'','' Dobre '','''',''5'')',theirs,lesson,outsider), 'denied'),
        ('director reviews a private class', director, format('select public.review_lesson_answer(%L,%L,%L,''b1'','' Dobre '','''',''5'')',secret,lesson,hidden), 'denied'),
        ('visitor reviews an answer', null, format('select public.review_lesson_answer(%L,%L,%L,''b1'','' Dobre '','''',''5'')',mine,lesson,me), 'denied'),
        ('visitor reads lessons', null, 'select 1 from public.teacher_lessons', 'denied'),
        ('visitor reads profiles', null, 'select 1 from public.profiles', 'denied'),
        ('visitor reads files', null, 'select 1 from storage.objects', '0'),
        ('visitor uploads files', null, 'insert into storage.objects(bucket_id,name) values(''lesson-images'',''a.png'')', 'denied'),
        -- What must work
        ('a teacher reviews an answer of own class', teacher, format('select public.review_lesson_answer(%L,%L,%L,''b1'','' Dobre '','''',''5'')',mine,lesson,me), '1'),
        ('a director reviews an answer of a school class', director, format('select public.review_lesson_answer(%L,%L,%L,''b1'','' Dobre '','''',''5'')',theirs,lesson,outsider), '1'),
        ('an unknown answer is not reviewed silently', teacher, format('select public.review_lesson_answer(%L,%L,%L,''nope'','' Dobre '','''',''5'')',mine,lesson,me), 'error P0002%'),
        ('a student reads own answers', student, 'select 1 from public.student_lesson_progress', '1'),
        ('a student uploads own recording', student, format('insert into storage.objects(bucket_id,name) values(''student-recordings'',%L)',student||'/'||mine||'/'||lesson||'/a.webm'), '1'),
        ('a student submits homework', student, format('select public.submit_homework(%L)',task), '1'),
        ('a teacher reads answers of own class', teacher, 'select 1 from public.student_lesson_progress', '2'),
        ('a teacher hears own class', teacher, 'select 1 from storage.objects where bucket_id=''student-recordings''', '2')
    ) as attacks(attack, who, statement, expected) loop
        insert into attack_result values (item.attack, pg_temp.attack(item.who, item.statement), item.expected);
    end loop;

    insert into attack_result select 'the review keeps the answer itself', (select concat_ws('|',answers->'b1'->>'response',answers->'b1'->>'feedback',answers->'b1'->>'teacher_score') from public.student_lesson_progress where student_id=me), 'me|Dobre|5';

    -- Archived class: the student loses access everywhere, not only in the student-lessons function.
    update public.teacher_classes set archived_at=now() where id=mine;
    insert into attack_result values ('archived: student uploads a recording', pg_temp.attack(student, format('insert into storage.objects(bucket_id,name) values(''student-recordings'',%L)',student||'/'||mine||'/'||lesson||'/b.webm')), 'denied');
    insert into attack_result values ('archived: student submits homework', pg_temp.attack(student, format('select public.submit_homework(%L)',task)), 'denied');
    insert into attack_result values ('archived: student starts homework', pg_temp.attack(student, format('select public.start_homework(%L)',task)), 'denied');

    for item in select c.relname from pg_class c where c.relnamespace='public'::regnamespace and c.relkind in ('r','v','m') loop
        insert into attack_result values ('visitor opens '||item.relname, pg_temp.attack(null, format('select 1 from public.%I',item.relname)), 'denied');
    end loop;
end $$;
select attack, outcome, expected, case when outcome like expected then 'ok' else 'HOLE' end as verdict from attack_result order by 4, 1;
rollback;
