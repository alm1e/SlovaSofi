-- The eye in a lesson hides any text block from students, not only coloured notes.
-- The visibility map, its owner checks and the student function stay the same.
create or replace function public.set_note_visibility(target_lesson uuid, target_block uuid, visible boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare body jsonb; found_block boolean; result jsonb;
begin
    if not public.can_edit_lessons() or visible is null then raise exception 'Нет права изменять заметку.' using errcode = '42501'; end if;
    select activities into body from public.teacher_lessons where id = target_lesson for update;
    if not found then raise exception 'Урок не найден.'; end if;
    if jsonb_typeof(body) = 'array' then
        select exists (select 1 from jsonb_array_elements(body) item
            where item->>'id' = target_block::text and item->>'type' = 'text') into found_block;
    else
        select exists (select 1
            from jsonb_array_elements(coalesce(body->'sections', '[]') || coalesce(body->'homeworkSections', '[]')) section,
                 jsonb_array_elements(coalesce(section->'activities', '[]')) item
            where item->>'id' = target_block::text and item->>'type' = 'text') into found_block;
    end if;
    if not found_block then raise exception 'Текст не найден. Сначала сохраните урок.'; end if;
    update public.teacher_lessons set note_visibility = jsonb_set(note_visibility, array[target_block::text], to_jsonb(visible), true)
        where id = target_lesson returning note_visibility into result;
    return result;
end $$;
revoke all on function public.set_note_visibility(uuid, uuid, boolean) from public, anon;
grant execute on function public.set_note_visibility(uuid, uuid, boolean) to authenticated;
