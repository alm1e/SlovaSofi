(() => {
    // What this page last received from or sent to the database. A save writes only the difference, so a page that
    // was opened long ago can neither bring back old lessons nor remove classes and students it has never seen.
    // Lessons: id -> { sent: the lesson as this page has it, server: the lesson in the database, revision }.
    let known = null;
    const lessonState = new Map();
    const mergeTool = () => window.SlovaLessonMerge;
    const classRow = (group, owner) => ({ id: group.id, teacher_id: owner, name: group.name, class_scope: group.classScope || "school", course: group.course });
    const studentKey = (student) => `${student.class_id}\u0000${student.display_name}`;
    const assignmentKey = (classId, lessonId) => `${classId}\u0000${lessonId}`;

    function lessonFromRow(row) {
        const visit = value => {
            if (Array.isArray(value)) { value.forEach(visit); return; }
            if (!value || typeof value !== "object") return;
            if (value.type === "text" && typeof row.note_visibility?.[value.id] === "boolean") value.settings = { ...value.settings, studentVisible: row.note_visibility[value.id] };
            Object.values(value).forEach(visit);
        };
        visit(row.activities);
        const isSectionFormat = row.activities?.format === "sections-v1";
        const sections = isSectionFormat && Array.isArray(row.activities.sections) ? row.activities.sections : [];
        const homeworkSections = isSectionFormat && Array.isArray(row.activities.homeworkSections) ? row.activities.homeworkSections : [];
        return {
            title: row.title, unit: row.unit, teacherId: row.teacher_id, sections, homeworkSections,
            activities: sections.length
                ? sections.flatMap((section) => Array.isArray(section.activities) ? section.activities : [])
                : Array.isArray(row.activities) ? row.activities : []
        };
    }

    function lessonRow(lesson, userId) {
        const { title, unit, teacherId, sections, homeworkSections, activities } = mergeTool().body(lesson);
        const texts = [...sections, ...homeworkSections].flatMap((section) => section.activities || []).concat(activities).filter((item) => item.id && item.type === "text");
        return {
            teacher_id: teacherId || userId, title, unit,
            activities: sections.length || homeworkSections.length ? { format: "sections-v1", sections, homeworkSections } : activities,
            note_visibility: Object.fromEntries(texts.map((item) => [item.id, item.settings?.studentVisible !== false])),
            updated_at: new Date().toISOString()
        };
    }

    const lessonColumns = "id,title,unit,activities,teacher_id,updated_at,note_visibility";
    async function readLesson(client, id) {
        const { data, error } = await client.from("teacher_lessons").select(lessonColumns).eq("id", id).maybeSingle();
        fail(error, "Не удалось прочитать урок перед сохранением");
        return data && { server: mergeTool().clone(mergeTool().body(lessonFromRow(data))), revision: data.updated_at };
    }

    // Returns null when there was nothing to join, otherwise the joined lesson and the activities changed by both people.
    async function saveLesson(client, userId, lesson) {
        const { same, body, merge, clone } = mergeTool(), mine = clone(body(lesson));
        let state = lessonState.get(lesson.id);
        if (state && same(state.sent, mine)) return null;
        let fresh = false;
        for (let attempt = 0; attempt < 5; attempt++) {
            if (!state) {
                // A new lesson, or one deleted by somebody while it was being edited here: work in progress is kept.
                const { data, error } = await client.from("teacher_lessons").insert({ id: lesson.id, ...lessonRow(mine, userId) }).select("updated_at").single();
                fail(error, "Не удалось сохранить уроки");
                lessonState.set(lesson.id, { sent: mine, server: mine, revision: data.updated_at });
                return null;
            }
            const joined = merge(state.sent, mine, state.server);
            let revision = state.revision;
            if (!same(joined.lesson, state.server)) {
                const { data, error } = await client.from("teacher_lessons").update(lessonRow(joined.lesson, userId))
                    .eq("id", lesson.id).eq("updated_at", state.revision).select("updated_at");
                fail(error, "Не удалось сохранить уроки");
                if (!data?.length) {
                    // Somebody has saved this lesson after this page read it.
                    const latest = await readLesson(client, lesson.id);
                    if (latest && latest.revision === state.revision) throw new Error("Не удалось сохранить уроки: недостаточно прав.");
                    state = latest && { sent: state.sent, ...latest };
                    fresh = true;
                    continue;
                }
                revision = data[0].updated_at;
            }
            lessonState.set(lesson.id, { sent: mine, server: joined.lesson, revision });
            if (same(joined.lesson, mine)) return null;
            return { id: lesson.id, title: joined.lesson.title, mine, lesson: joined.lesson, conflicts: joined.conflicts, fresh };
        }
        throw new Error("Не удалось сохранить уроки: урок одновременно меняют несколько человек. Повторите через минуту.");
    }

    // The page now shows the lesson from the database.
    function acceptLesson(id) {
        const state = lessonState.get(id);
        if (state) state.sent = state.server;
    }
    // The person has seen the other version of this activity, so the next save may replace it.
    function acceptActivity(id, activity) {
        const state = lessonState.get(id);
        if (!state) return;
        state.sent = mergeTool().clone(state.sent);
        mergeTool().replaceBlock(state.sent, activity);
    }
    function acceptWholeLesson(id, lesson) {
        const state = lessonState.get(id);
        if (state) state.sent = mergeTool().clone(lesson);
    }
    // While the editor is open, a reload of the workspace must not change what its text is compared with.
    const lessonBase = (id) => lessonState.get(id)?.sent;
    function keepLessonBase(id, base) {
        const state = lessonState.get(id);
        if (state && base) state.sent = base;
    }
    // The newest version of a lesson, or null when the page already has it.
    async function newerLesson(client, id) {
        const state = lessonState.get(id);
        if (!state) return null;
        const latest = await readLesson(client, id);
        if (!latest || lessonState.get(id) !== state) return null;
        Object.assign(state, latest);
        return mergeTool().same(state.sent, state.server) ? null : { known: state.sent, lesson: mergeTool().clone(state.server) };
    }

    function fail(error, operation) {
        if (error) throw new Error(`${operation}: ${error.message || error.details || "Неизвестная ошибка базы данных."}`);
    }

    async function loadWorkspace(client, userId, userEmail = "", onContextReady) {
        const { data: context, error: contextError } = await client.rpc("teacher_workspace_context");
        fail(contextError, "Не удалось определить школьный кабинет и права доступа");
        if (!context?.owner_id || !context?.permissions) {
            throw new Error("Не удалось определить школьный кабинет и права доступа.");
        }
        const readAllVisible = ["admin", "director"].includes(context.role);
        if (!["teacher", "director", "admin"].includes(context.role)) {
            const error = new Error("Этот кабинет доступен только преподавателям.");
            error.code = "WORKSPACE_FORBIDDEN";
            throw error;
        }
        const permissions = context.permissions;
        onContextReady?.({
            workspaceOwnerId: userId,
            role: context.role,
            permissions
        });
        const [settingsResult, classesResult, lessonsResult, rosterResult, assignmentsResult, categoriesResult] = await Promise.all([
            client.from("teacher_workspace_settings").select("legacy_imported").eq("user_id", userId).maybeSingle(),
            (readAllVisible
                ? client.from("teacher_classes").select("id,name,course,teacher_id,class_scope,archived_at").order("created_at")
                : client.from("teacher_classes").select("id,name,course,teacher_id,class_scope,archived_at").eq("teacher_id", userId).order("created_at")),
            client.from("teacher_lessons").select("id,title,unit,activities,teacher_id,updated_at,note_visibility,cover_url").order("created_at"),
            (readAllVisible
                ? client.from("class_students").select("id,class_id,teacher_id,display_name,email,linked_user_id")
                : client.from("class_students").select("id,class_id,teacher_id,display_name,email,linked_user_id").eq("teacher_id", userId)),
            (readAllVisible
                ? client.from("class_lesson_assignments").select("class_id,lesson_id,teacher_id")
                : client.from("class_lesson_assignments").select("class_id,lesson_id,teacher_id").eq("teacher_id", userId)),
            client.from("lesson_categories").select("name,cover_url,lesson_order").order("created_at")
        ]);
        fail(settingsResult.error, "Не удалось загрузить настройки кабинета");
        fail(classesResult.error, "Не удалось загрузить классы");
        fail(lessonsResult.error, "Не удалось загрузить уроки");
        fail(rosterResult.error, "Не удалось загрузить список учеников");
        fail(assignmentsResult.error, "Не удалось загрузить назначения уроков");
        fail(categoriesResult.error, "Не удалось загрузить категории уроков. Проверьте применение миграции 20261103_lesson_categories");

        const { data: studentDirectory, error: directoryError } = await client.rpc("student_directory");
        fail(directoryError, "Не удалось загрузить принадлежность учеников. Примените миграцию 20261124_student_scope.sql");
        if (!Array.isArray(studentDirectory)) throw new Error("Некорректный ответ списка учеников.");
        const { data: studentInvites, error: invitesError } = await client.rpc("pending_student_invites");
        fail(invitesError, "Не удалось загрузить приглашения учеников. Примените миграцию 20261226090000_student_invites.sql");
        const {data: teacherNames,error: teacherNamesError} = await client.rpc("class_teacher_names");
        fail(teacherNamesError,"Не удалось загрузить имена преподавателей. Примените миграцию 20261126_class_teacher_names.sql");
        if(!Array.isArray(teacherNames)) throw new Error("Некорректный ответ списка преподавателей.");
        const teacherNameById = new Map(teacherNames.map(profile=>[profile.id,profile.display_name]));
        const classes = classesResult.data.map((group) => ({
            id: group.id,
            name: group.name,
            course: group.course,
            classScope: group.class_scope,
            archivedAt: group.archived_at || null,
            teacherId: group.teacher_id,
            teacherName: teacherNameById.get(group.teacher_id) || (group.teacher_id === userId && userEmail ? userEmail : `Преподаватель · ${String(group.teacher_id).slice(0,8)}`),
            studentRecords: rosterResult.data.filter((student) => student.class_id === group.id),
            students: rosterResult.data.filter((student) => student.class_id === group.id).map((student) => student.display_name)
        }));
        const assignmentsByLesson = new Map();
        assignmentsResult.data.forEach(({ class_id: classId, lesson_id: lessonId }) => {
            const ids = assignmentsByLesson.get(lessonId) || [];
            ids.push(classId);
            assignmentsByLesson.set(lessonId, ids);
        });
        const lessons = lessonsResult.data.map((row) => {
            const lesson = lessonFromRow(row);
            return {
                ...row,
                ...lesson,
                coverUrl: row.cover_url || "",
                classIds: assignmentsByLesson.get(row.id) || []
            };
        });
        known = {
            classes: new Map(classes.map((group) => [group.id, JSON.stringify(classRow(group, group.teacherId))])),
            students: new Map(rosterResult.data.map((student) => [student.id, studentKey(student)])),
            assignments: new Set(assignmentsResult.data.map((row) => assignmentKey(row.class_id, row.lesson_id)))
        };
        lessonState.clear();
        if (mergeTool()) lessons.forEach((lesson) => {
            const body = mergeTool().clone(mergeTool().body(lesson));
            lessonState.set(lesson.id, { sent: body, server: body, revision: lesson.updated_at });
        });
        const settings = settingsResult.data;

        if (!settingsResult.data?.legacy_imported) {
            saveSettings(client, userId, true).catch((error) =>
                console.error("Could not initialize teacher workspace settings.", error));
        }
        return {
            data: { classes, lessons, categoryPresentation: Object.fromEntries(categoriesResult.data.map(c => [c.name,c])), studentDirectory: studentDirectory || [], studentInvites: Array.isArray(studentInvites) ? studentInvites : [], categories: categoriesResult.data.map((category) => category.name) },
            migratedLegacy: false,
            workspaceOwnerId: userId,
            role: context.role,
            permissions,
            staff: []
        };
    }

    async function loadStaff(client) {
        const result = await manageTeacher(client, { action: "list" });
        return result.staff;
    }

    async function createLessonCategory(client, name) {
        const normalized = name.trim().replace(/\s+/g, " ");
        if (!normalized || normalized.length > 80) throw new Error("Название категории должно содержать от 1 до 80 символов.");
        const { error } = await client.from("lesson_categories").insert({ name: normalized });
        fail(error, "Не удалось создать категорию");
        return normalized;
    }

    async function deleteLessonCategory(client, name) {
        const { error } = await client.rpc("delete_lesson_category", { category_name: name });
        if (error?.message === "category_not_empty") {
            const failure = new Error(error.message);
            failure.code = "CATEGORY_NOT_EMPTY";
            throw failure;
        }
        fail(error, "Не удалось удалить категорию");
    }

    async function setLessonCover(client, lessonId, coverUrl, previousCoverUrl) {
        const { data, error } = await client.from("teacher_lessons").update({ cover_url: coverUrl })
            .eq("id", lessonId).eq("cover_url", previousCoverUrl).select("cover_url").maybeSingle();
        if (error) throw error;
        return data?.cover_url ?? null;
    }

    async function saveSettings(client, userId, legacyImported) {
        const { error } = await client.from("teacher_workspace_settings").upsert(
            { user_id: userId, legacy_imported: legacyImported },
            { onConflict: "user_id" }
        );
        fail(error, "Не удалось сохранить настройки кабинета");
    }

    async function listAuditLog(client, classId = null, beforeId = null) {
        let query = client.from("school_audit_log").select("id,created_at,actor_id,actor_name,action,entity_id,entity_label,details").order("id", { ascending: false }).limit(50);
        if (classId) query = query.eq("class_id", classId);
        if (beforeId) query = query.lt("id", beforeId);
        const { data, error } = await query;
        fail(error, "Не удалось загрузить журнал. Проверьте миграцию истории");
        return data;
    }

    async function listLessonVersions(client, lessonId, beforeVersion = null) {
        let query = client.from("lesson_versions").select("id,lesson_id,version_no,created_at,actor_id,actor_name,restored_from").eq("lesson_id", lessonId).order("version_no", { ascending: false }).limit(50);
        if (beforeVersion) query = query.lt("version_no", beforeVersion);
        const { data, error } = await query;
        fail(error, "Не удалось загрузить версии урока");
        return data;
    }

    async function getLessonVersion(client, versionId) {
        const { data, error } = await client.from("lesson_versions").select("id,lesson_id,version_no,snapshot,created_at,actor_name").eq("id", versionId).single();
        fail(error, "Версия урока недоступна");
        return data;
    }

    async function getLessonRevision(client, lessonId) {
        const { data, error } = await client.from("teacher_lessons").select("updated_at").eq("id", lessonId).single();
        fail(error, "Урок недоступен");
        return data.updated_at;
    }

    async function restoreLessonVersion(client, versionId, expectedRevision) {
        const { data, error } = await client.rpc("restore_lesson_version", { target_version_id: versionId, expected_updated_at: expectedRevision });
        fail(error, "Не удалось восстановить версию");
        return data;
    }

    async function setClassArchived(client, classId, archived) {
        const { data, error } = await client.from("teacher_classes")
            .update({ archived_at: archived ? new Date().toISOString() : null })
            .eq("id", classId).select("id,archived_at").single();
        fail(error, "Не удалось изменить архив класса");
        if (!data) throw new Error("Класс недоступен для изменения.");
        return data.archived_at || null;
    }

    async function assignLessonsToClass(client, classId, teacherId, lessonIds) {
        const ids = [...new Set(lessonIds)];
        if (!ids.length) return;
        const { error } = await client.from("class_lesson_assignments").upsert(
            ids.map(lessonId => ({ class_id: classId, teacher_id: teacherId, lesson_id: lessonId })),
            { onConflict: "class_id,lesson_id", ignoreDuplicates: true }
        );
        fail(error, "Не удалось добавить уроки в класс");
        ids.forEach((lessonId) => known?.assignments.add(assignmentKey(classId, lessonId)));
    }

    async function saveWorkspace(client, userId, data, access, deletedLessonIds = []) {
        const permissions = access?.permissions || {};
        const managesVisibleSchool = ["admin","director"].includes(access?.role);
        const joined = [];
        if (permissions.manage_classes_students) {
            const rows = data.classes.map((group) => classRow(group, managesVisibleSchool ? group.teacherId || userId : userId));
            await upsertRows(client, "teacher_classes", rows.filter((row) => known?.classes.get(row.id) !== JSON.stringify(row)), "Не удалось сохранить классы");
            await syncRoster(client, userId, managesVisibleSchool, data.classes);
            const present = new Set(rows.map((row) => row.id));
            // Only a class that was on this page and was removed on this page.
            await deleteIds(client, "teacher_classes", [...known?.classes.keys() || []].filter((id) => !present.has(id)), "Не удалось удалить классы");
            if (known) known.classes = new Map(rows.map((row) => [row.id, JSON.stringify(row)]));
        }
        if (permissions.edit_lessons) {
            for (const lesson of data.lessons) {
                const result = await saveLesson(client, userId, lesson);
                if (result) joined.push(result);
            }
        }
        if (permissions.view_assign_lessons) {
            await syncAssignments(client, userId, managesVisibleSchool, data.classes, data.lessons);
        }
        if (deletedLessonIds.length) {
            const { error } = await client.from("teacher_lessons").delete().in("id", deletedLessonIds);
            fail(error, "Не удалось удалить уроки");
            deletedLessonIds.forEach((id) => lessonState.delete(id));
        }
        await saveSettings(client, userId, true);
        return joined;
    }

    async function invokeStudentFunction(client, body) {
        const { data, error } = await client.functions.invoke("invite-student", { body });
        if (error) {
            let message = error.message || "Не удалось изменить список учеников.", code = "";
            if (error.context instanceof Response) {
                const responseText = await error.context.text();
                try {
                    const responseBody = JSON.parse(responseText);
                    if (responseBody?.error) message = responseBody.error;
                    code = responseBody?.code || "";
                } catch {
                    if (responseText) message = responseText;
                }
            }
            throw Object.assign(new Error(message), { code });
        }
        if (data?.error) throw new Error(data.error);
        return data;
    }

    // details: method "link" or "email", displayName, and optionally classId, rosterId, inviteId, studentUserId, scope, teacherId, email.
    async function inviteStudent(client, details) {
        return invokeStudentFunction(client, { action: "invite", ...details });
    }

    async function cancelStudentInvite(client, inviteId) {
        return invokeStudentFunction(client, { action: "cancel-invite", inviteId });
    }

    async function loadStudentProgress(client, studentIds) {
        const { data, error } = await client.from("student_lesson_progress").select("student_id,lesson_id,completed_at").in("student_id", studentIds);
        fail(error, "Не удалось загрузить прогресс ученика");
        return data;
    }

    async function listExistingStudents(client, classId) {
        const result = await invokeStudentFunction(client, { action: "list-existing", classId });
        if (!result || !Array.isArray(result.students)) {
            throw new Error("The existing-student list response is invalid.");
        }
        return result.students;
    }

    async function addExistingStudent(client, classId, studentUserId) {
        return invokeStudentFunction(client, { action: "add-existing", classId, studentUserId });
    }

    async function loadLessonProgress(client, classId, lessonId) {
        const { data, error } = await client.from("student_lesson_progress")
            .select("student_id,class_id,lesson_id,answers,completed_at,updated_at")
            .eq("class_id", classId)
            .eq("lesson_id", lessonId);
        fail(error, "Не удалось загрузить ответы учеников");
        if (!Array.isArray(data)) {
            throw new Error("Не удалось загрузить ответы учеников: база данных вернула неожиданный формат.");
        }
        return data;
    }

    async function resetLessonProgress(client, classId, lessonId, studentId) {
        const { count, error } = await client.from("student_lesson_progress")
            .delete({ count: "exact" })
            .eq("class_id", classId)
            .eq("lesson_id", lessonId)
            .eq("student_id", studentId);
        fail(error, "Не удалось сбросить ответы ученика");
        if (count !== 1) {
            throw new Error("Не удалось сбросить ответы: запись не найдена или недостаточно прав.");
        }
    }

    async function saveLessonAnswerReview(client, classId, lessonId, studentId, answerKey, review = {}) {
        if (!answerKey) throw new Error("Не указан ключ ответа для рецензии.");
        const { data: row, error: readError } = await client.from("student_lesson_progress")
            .select("answers")
            .eq("class_id", classId)
            .eq("lesson_id", lessonId)
            .eq("student_id", studentId)
            .maybeSingle();
        fail(readError, "Не удалось загрузить ответ для рецензии");
        if (!row?.answers || typeof row.answers !== "object") {
            throw new Error("Не удалось найти ответ ученика для рецензии.");
        }
        const answers = structuredClone(row.answers);
        const entry = answers?.[answerKey];
        if (!entry || typeof entry !== "object") {
            throw new Error("Ответ ученика для рецензии не найден.");
        }
        entry.teacher_feedback = String(review.feedback || "").trim().slice(0, 2000);
        entry.teacher_correction = String(review.correction || "").trim().slice(0, 2000);
        const score = String(review.score || "").trim();
        entry.teacher_score = score ? score.slice(0, 50) : "";
        entry.reviewed_at = new Date().toISOString();
        entry.feedback = entry.teacher_feedback;
        const { error } = await client.from("student_lesson_progress")
            .update({ answers, updated_at: new Date().toISOString() })
            .eq("class_id", classId)
            .eq("lesson_id", lessonId)
            .eq("student_id", studentId);
        fail(error, "Не удалось сохранить рецензию преподавателя");
        return answers;
    }

    function subscribeLessonProgress(client, lessonId, onChange, onStatus) {
        return client.channel(`teacher-live-progress:${lessonId}:${crypto.randomUUID()}`)
            .on("postgres_changes", {
                event: "*",
                schema: "public",
                table: "student_lesson_progress",
                filter: `lesson_id=eq.${lessonId}`
            }, onChange)
            .subscribe(onStatus);
    }

    async function upsertRows(client, table, rows, operation) {
        if (!rows.length) return;
        const { error } = await client.from(table).upsert(rows, { onConflict: "id" });
        fail(error, operation);
    }

    async function syncRoster(client, userId, isAdmin, classes) {
        let query = client.from("class_students").select("id,class_id,teacher_id,display_name,email,linked_user_id");
        if (!isAdmin) query = query.eq("teacher_id", userId);
        const { data: existing, error: readError } = await query;
        fail(readError, "Не удалось прочитать список учеников перед сохранением");
        const studentsById = new Map(existing.map((student) => [student.id, student]));
        const studentsByIdentity = new Map(existing.map((student) => [`${student.class_id}\u0000${student.display_name}`, student]));
        const desired = classes.flatMap((group) => group.students.map((displayName, index) => {
            const editedRecord = group.studentRecords?.[index];
            const editedPriorRecord = editedRecord?.id ? studentsById.get(editedRecord.id) : null;
            const priorRecord = (editedPriorRecord?.class_id === group.id && editedPriorRecord)
                || studentsByIdentity.get(`${group.id}\u0000${displayName}`);
            return {
                id: editedRecord?.id || priorRecord?.id || crypto.randomUUID(),
                class_id: group.id,
                teacher_id: isAdmin ? group.teacherId || userId : userId,
                display_name: displayName,
                email: priorRecord?.email || null,
                linked_user_id: priorRecord?.linked_user_id || null
            };
        }));
        // A student untouched on this page is not written back: the row may have been changed or removed elsewhere.
        await upsertRows(client, "class_students", desired.filter((student) => known?.students.get(student.id) !== studentKey(student)), "Не удалось сохранить учеников");
        const desiredIds = new Set(desired.map((student) => student.id));
        const removedIds = existing.filter((student) => !desiredIds.has(student.id) && known?.students.has(student.id)).map((student) => student.id);
        await deleteIds(client, "class_students", removedIds, "Не удалось удалить учеников из списка");
        if (known) known.students = new Map(desired.map((student) => [student.id, studentKey(student)]));
    }

    async function syncAssignments(client, userId, isAdmin, classes, lessons) {
        const desired = lessons.flatMap((lesson) => {
            const classIds = Array.isArray(lesson.classIds) ? lesson.classIds : lesson.classId ? [lesson.classId] : [];
            return classIds.filter((classId) => classes.some((group) => group.id === classId))
                .map((classId) => ({
                    class_id: classId,
                    lesson_id: lesson.id,
                    teacher_id: classes.find((group) => group.id === classId)?.teacherId || userId
                }));
        });
        const added = desired.filter((row) => !known?.assignments.has(assignmentKey(row.class_id, row.lesson_id)));
        if (added.length) {
            const { error } = await client.from("class_lesson_assignments").upsert(added, { onConflict: "class_id,lesson_id" });
            fail(error, "Не удалось назначить уроки классам");
        }
        const desiredKeys = new Set(desired.map((row) => assignmentKey(row.class_id, row.lesson_id)));
        for (const key of known?.assignments || []) {
            if (desiredKeys.has(key)) continue;
            const [classId, lessonId] = key.split("\u0000");
            let query = client.from("class_lesson_assignments").delete()
                .eq("class_id", classId).eq("lesson_id", lessonId);
            if (!isAdmin) query = query.eq("teacher_id", userId);
            const { error } = await query;
            fail(error, "Не удалось снять назначение урока");
        }
        if (known) known.assignments = desiredKeys;
    }

    async function deleteIds(client, table, ids, operation) {
        if (!ids.length) return;
        const { error } = await client.from(table).delete().in("id", ids);
        fail(error, operation);
    }

    async function manageTeacher(client, payload) {
        const { data, error } = await client.functions.invoke("manage-teachers", { body: payload });
        if (error) {
            let message = error.message || "Не удалось изменить доступ преподавателя.";
            if (error.context instanceof Response) {
                const responseText = await error.context.text();
                try {
                    const responseBody = JSON.parse(responseText);
                    if (responseBody?.error) message = responseBody.error;
                } catch {
                    if (responseText) message = responseText;
                }
            }
            throw new Error(message);
        }
        if (data?.error) throw new Error(data.error);
        return data;
    }

    window.teacherWorkspaceApi = {
        loadWorkspace,
        loadStaff,
        listAuditLog,
        listLessonVersions,
        getLessonVersion,
        getLessonRevision,
        restoreLessonVersion,
        createLessonCategory,
        deleteLessonCategory,
        setLessonCover,
        saveWorkspace,
        acceptLesson,
        acceptActivity,
        acceptWholeLesson,
        lessonBase,
        keepLessonBase,
        newerLesson,
        assignLessonsToClass,
        setClassArchived,
        inviteStudent,
        cancelStudentInvite,
        loadStudentProgress,
        listExistingStudents,
        addExistingStudent,
        loadLessonProgress,
        resetLessonProgress,
        saveLessonAnswerReview,
        subscribeLessonProgress,
        manageTeacher
    };
})();
