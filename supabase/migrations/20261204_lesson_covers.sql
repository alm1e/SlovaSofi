begin;

-- Presentation metadata uses the shared lesson editor policies and image cleanup.
-- Content revisions and lesson history depend only on the editable lesson content.
alter table public.teacher_lessons
    add column cover_url text not null default ''
    check (cover_url = '' or (length(cover_url) <= 2048 and cover_url ~ '^https://[^[:space:]]+$'));

commit;
