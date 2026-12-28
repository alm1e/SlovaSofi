// Several teachers can change one lesson at the same time. teacher-data.js joins their changes; this file shows the result
// and asks what to keep when two people changed the same activity.
const syncCopy = {
    ua: { joined: "Цей урок змінює ще хтось. Збережено правки вас обох.", title: "Це завдання змінив інший викладач", hint: "Поки ви працювали, завдання змінили й зберегли на іншому пристрої. Який варіант залишити? Інший залишиться в історії уроку.", lesson: "Весь урок", mine: "Мій варіант", theirs: "Варіант із бази", keepMine: "Залишити мій", keepTheirs: "Узяти інший" },
    ru: { joined: "Этот урок меняет ещё кто-то. Сохранены правки вас обоих.", title: "Это задание изменил другой преподаватель", hint: "Пока вы работали, задание изменили и сохранили на другом устройстве. Какой вариант оставить? Другой останется в истории урока.", lesson: "Весь урок", mine: "Мой вариант", theirs: "Вариант из базы", keepMine: "Оставить мой", keepTheirs: "Взять другой" },
    en: { joined: "Someone else is changing this lesson too. Both of your changes are saved.", title: "Another teacher changed this activity", hint: "While you were working, the activity was changed and saved on another device. Which version should stay? The other one remains in the lesson history.", lesson: "The whole lesson", mine: "My version", theirs: "Saved version", keepMine: "Keep mine", keepTheirs: "Use the other" },
    sk: { joined: "Túto lekciu upravuje ešte niekto. Uložili sa úpravy vás oboch.", title: "Túto úlohu zmenil iný učiteľ", hint: "Kým ste pracovali, úloha bola zmenená a uložená na inom zariadení. Ktorú verziu ponechať? Druhá zostane v histórii lekcie.", lesson: "Celá lekcia", mine: "Moja verzia", theirs: "Uložená verzia", keepMine: "Ponechať moju", keepTheirs: "Použiť druhú" },
    kk: { joined: "Бұл сабақты тағы біреу өзгертіп жатыр. Екеуіңіздің де өзгерістеріңіз сақталды.", title: "Бұл тапсырманы басқа мұғалім өзгертті", hint: "Сіз жұмыс істеп жатқанда тапсырма басқа құрылғыда өзгертіліп, сақталды. Қай нұсқа қалсын? Екіншісі сабақ тарихында сақталады.", lesson: "Бүкіл сабақ", mine: "Менің нұсқам", theirs: "Сақталған нұсқа", keepMine: "Менікін қалдыру", keepTheirs: "Басқасын алу" }
};
const syncText = (key) => (syncCopy[currentLanguage] || syncCopy.en)[key];

const lessonIsEdited = (id) => Boolean(id) && editingLessonId === id;

function putLesson(id, body) {
    const { title, unit, sections, homeworkSections, activities } = structuredClone(body);
    data.lessons = data.lessons.map((lesson) => lesson.id === id
        ? { ...lesson, title, unit, sections, homeworkSections, activities: sections.length ? sections.flatMap((section) => section.activities) : activities } : lesson);
}

// Called after every save with the lessons in which the database had changes of other people.
function showJoinedLessons(joined) {
    const { same, body } = window.SlovaLessonMerge || {}, api = window.teacherWorkspaceApi;
    for (const result of Array.isArray(joined) ? joined : []) {
        const current = data.lessons.find((lesson) => lesson.id === result.id);
        // An open editor keeps its text: the other changes are already in the database and appear when the editor closes.
        if (current && !lessonIsEdited(result.id) && same(body(current), result.mine)) {
            putLesson(result.id, result.lesson);
            api.acceptLesson(result.id);
        }
        if (result.conflicts.length) askAboutConflicts(result);
        else if (result.fresh) showToast(syncText("joined"));
    }
}

const activityExcerpt = (activity) => [activity.prompt, activity.content, ...(activity.questions || []).map((question) => [question.prompt, question.content].filter(Boolean).join(" "))]
    .filter(Boolean).join("\n").replace(/!\[[^\]]*\]\([^)]*\)/g, "🖼").slice(0, 700);

function askAboutConflicts({ id, conflicts }) {
    const whole = conflicts.some((item) => item.whole);
    const versions = (item) => ["mine", "theirs"].map((side) => `<div><b>${syncText(side)}</b><pre>${escapeHtml(whole ? item[side].title : activityExcerpt(item[side]))}</pre></div>`).join("");
    openModal(`${modalHeader(syncText("title"))}<p>${syncText("hint")}</p>
        ${conflicts.map((item) => `<section class="sync-conflict"><h3>${escapeHtml(whole ? syncText("lesson") : item.title)}</h3><div class="sync-versions">${versions(item)}</div></section>`).join("")}
        <div class="modal-actions"><button type="button" class="button secondary" data-sync-keep="theirs">${syncText("keepTheirs")}</button><button type="button" class="button" data-sync-keep="mine">${syncText("keepMine")}</button></div>`, true);
    modalCard.querySelectorAll("[data-sync-keep]").forEach((button) => button.addEventListener("click", async () => {
        closeModal();
        await keepVersion(id, conflicts, button.dataset.syncKeep);
    }));
}

async function keepVersion(id, conflicts, side) {
    const api = window.teacherWorkspaceApi, editing = lessonIsEdited(id), previousData = structuredClone(data);
    for (const item of conflicts) {
        if (item.whole) {
            api.acceptWholeLesson(id, item.theirs);
            putLesson(id, item[side]);
            continue;
        }
        api.acceptActivity(id, item.theirs);
        const lesson = data.lessons.find((entry) => entry.id === id);
        // In an open editor "mine" is already there, maybe with newer changes.
        if (editing && side === "mine") continue;
        for (const target of [editing && { sections: draftSections, homeworkSections: draftHomeworkSections }, lesson]) if (target) window.SlovaLessonMerge.replaceBlock(target, item[side]);
        if (lesson?.sections?.length) lesson.activities = lesson.sections.flatMap((section) => section.activities);
    }
    if (editing) {
        const lesson = data.lessons.find((entry) => entry.id === id);
        if (lesson && conflicts.some((item) => item.whole) && side === "theirs") { openLessonEditor(lesson); return; }
        render();
        scheduleLessonDraftAutosave();
        return;
    }
    render();
    await persistWorkspaceChange(previousData);
}

// The page may have been open for hours: when a lesson is opened, take its newest version unless something was already typed.
async function refreshOpenLesson() {
    const id = workspaceLessonId, api = window.teacherWorkspaceApi;
    if (!id || !currentUser || !api?.newerLesson) return;
    const mode = lessonWorkspaceMode, revision = lessonDraftAutosaveRevision;
    try {
        await workspaceSaveQueue.catch(() => {});
        const newer = await api.newerLesson(window.supabaseClient, id);
        const lesson = data.lessons.find((item) => item.id === id), { same, body } = window.SlovaLessonMerge;
        if (!newer || workspaceLessonId !== id || lessonWorkspaceMode !== mode || previewActivityEdit
            || lessonDraftAutosaveRevision !== revision || !lesson || !same(body(lesson), newer.known)) return;
        const sectionId = lessonWorkspaceTab === "lesson" ? activeLessonSectionId : activeHomeworkSectionId;
        putLesson(id, newer.lesson);
        api.acceptLesson(id);
        if (mode === "edit") openLessonEditor(data.lessons.find((item) => item.id === id), sectionId, -1, lessonWorkspaceTab);
        else if (!editingLessonId) render();
    } catch (error) {
        console.error("Could not check for a newer version of the lesson.", error);
    }
}
