-- Run as postgres after the student-invites migration. All synthetic rows are rolled back; no e-mails are sent.
begin;
set local statement_timeout = '30s';
do $$
declare
    teacher uuid := gen_random_uuid(); other_teacher uuid := gen_random_uuid(); director uuid := gen_random_uuid(); administrator uuid := gen_random_uuid();
    in_school uuid := gen_random_uuid(); in_private uuid := gen_random_uuid(); marked uuid := gen_random_uuid(); no_class uuid := gen_random_uuid(); both_kinds uuid := gen_random_uuid();
    school uuid := gen_random_uuid(); private uuid := gen_random_uuid(); waiting uuid := gen_random_uuid(); seen integer;
begin
    insert into auth.users(id, email, raw_user_meta_data) select id, id::text || '@example.test', '{"first_name":"Regression"}'::jsonb
        from unnest(array[teacher,other_teacher,director,administrator,in_school,in_private,marked,no_class,both_kinds]) id;
    update public.profiles set role='teacher' where id in (teacher,other_teacher);
    update public.profiles set role='director' where id=director;
    update public.profiles set role='admin' where id=administrator;
    update public.profiles set student_scope='private', private_teacher_id=teacher where id=marked;
    insert into public.teacher_classes(id,teacher_id,name,course,class_scope) values (school,teacher,'S','A1','school'),(private,teacher,'P','A1','private');
    insert into public.class_students(class_id,teacher_id,display_name,linked_user_id) values
        (school,teacher,'School',in_school),(private,teacher,'Private',in_private),(school,teacher,'Both',both_kinds),(private,teacher,'Both',both_kinds);
    insert into public.class_students(id,class_id,teacher_id,display_name) values (waiting,private,teacher,'Waiting');
    insert into public.teacher_student_directory(teacher_id,student_user_id,email,display_name) values (teacher,no_class,'n@example.test','No class');
    insert into public.student_invites(token_hash,teacher_id,display_name,student_scope,class_id,roster_id,expires_at) values
        (repeat('a',64),teacher,'School link','school',null,null,now()+interval '1 day'),
        (repeat('b',64),teacher,'Private link','private',null,null,now()+interval '1 day'),
        (repeat('c',64),teacher,'Private class link','private',private,waiting,now()+interval '1 day');

    perform set_config('request.jwt.claim.sub',director::text,true); set local role authenticated;
    if exists (select 1 from public.student_directory() d where d.id in (in_private,marked)) then raise exception 'Director sees personal students'; end if;
    select count(*) into seen from public.student_directory() d where d.id in (in_school,no_class,both_kinds);
    if seen <> 3 then raise exception 'Director sees % of 3 school students', seen; end if;
    if exists (select 1 from public.teacher_classes where id=private) or exists (select 1 from public.class_students where class_id=private) then raise exception 'Director sees a personal class'; end if;
    select count(*) into seen from public.pending_student_invites() where display_name like '%link';
    if seen <> 1 then raise exception 'Director sees % links instead of 1', seen; end if;
    if public.can_read_student_scope(in_private) then raise exception 'Director can open a personal student'; end if;
    begin perform 1 from public.student_invites; raise exception 'Link hashes are readable'; exception when insufficient_privilege then null; end;
    begin perform * from public.student_account('n@example.test'); raise exception 'Accounts can be probed'; exception when insufficient_privilege then null; end;
    reset role;

    perform set_config('request.jwt.claim.sub',teacher::text,true); set local role authenticated;
    select count(*) into seen from public.student_directory() d where d.id in (in_school,in_private,marked,no_class,both_kinds);
    if seen <> 5 then raise exception 'Teacher sees % of 5 own students', seen; end if;
    if exists (select 1 from public.student_directory() d where d.id=no_class and d.registered) then raise exception 'A student without a password looks registered'; end if;
    select count(*) into seen from public.pending_student_invites() where display_name like '%link';
    if seen <> 3 then raise exception 'Teacher sees % of 3 links', seen; end if;
    reset role;

    perform set_config('request.jwt.claim.sub',other_teacher::text,true); set local role authenticated;
    if exists (select 1 from public.student_directory() d where d.id in (in_school,in_private,marked,no_class,both_kinds)) then raise exception 'Teacher sees students of another teacher'; end if;
    if exists (select 1 from public.pending_student_invites() where display_name like '%link') then raise exception 'Teacher sees links of another teacher'; end if;
    reset role;

    perform set_config('request.jwt.claim.sub',in_school::text,true); set local role authenticated;
    if exists (select 1 from public.student_directory()) or exists (select 1 from public.pending_student_invites()) then raise exception 'Student sees the student list'; end if;
    reset role;

    set local role anon;
    begin perform * from public.pending_student_invites(); raise exception 'Anonymous access to links'; exception when insufficient_privilege then null; end;
    reset role;

    delete from public.class_students where id=waiting;
    if exists (select 1 from public.student_invites where token_hash=repeat('c',64)) then raise exception 'The link outlived the removed student'; end if;
end $$;
rollback;
