// Lesson editor: moves or copies an activity to another section or another lesson, from a window or by dragging it onto a section.
const moveCopy = {
    ua: {
        action: "Перенести або скопіювати", here: "У цьому уроці", there: "В інший урок", lesson: "Урок", chooseLesson: "Виберіть урок", section: "Куди",
        current: "зараз тут", count: "завдань: {place}", empty: "порожньо", homework: "домашня робота", move: "Перенести", copy: "Скопіювати",
        answers: "Відповіді учнів не переходять в інший урок. Щоб вони залишилися, натисніть «Скопіювати».",
        moved: "Перенесено: {place}", copied: "Скопійовано: {place}", chooseSection: "Виберіть розділ."
    },
    ru: {
        action: "Перенести или скопировать", here: "В этом уроке", there: "В другой урок", lesson: "Урок", chooseLesson: "Выберите урок", section: "Куда",
        current: "сейчас здесь", count: "заданий: {place}", empty: "пусто", homework: "домашняя работа", move: "Перенести", copy: "Скопировать",
        answers: "Ответы учеников не переходят в другой урок. Чтобы они остались, нажмите «Скопировать».",
        moved: "Перенесено: {place}", copied: "Скопировано: {place}", chooseSection: "Выберите раздел."
    },
    en: {
        action: "Move or copy", here: "In this lesson", there: "To another lesson", lesson: "Lesson", chooseLesson: "Choose a lesson", section: "Where to",
        current: "it is here now", count: "activities: {place}", empty: "empty", homework: "homework", move: "Move", copy: "Copy",
        answers: "Student answers do not move to another lesson. To keep them, choose “Copy”.",
        moved: "Moved: {place}", copied: "Copied: {place}", chooseSection: "Choose a section."
    },
    sk: {
        action: "Presunúť alebo kopírovať", here: "V tejto lekcii", there: "Do inej lekcie", lesson: "Lekcia", chooseLesson: "Vyberte lekciu", section: "Kam",
        current: "teraz je tu", count: "úlohy: {place}", empty: "prázdne", homework: "domáca úloha", move: "Presunúť", copy: "Kopírovať",
        answers: "Odpovede žiakov sa do inej lekcie neprenesú. Ak ich chcete zachovať, zvoľte „Kopírovať“.",
        moved: "Presunuté: {place}", copied: "Skopírované: {place}", chooseSection: "Vyberte časť."
    },
    kk: {
        action: "Жылжыту немесе көшіру", here: "Осы сабақта", there: "Басқа сабаққа", lesson: "Сабақ", chooseLesson: "Сабақты таңдаңыз", section: "Қайда",
        current: "қазір осында", count: "тапсырма: {place}", empty: "бос", homework: "үй жұмысы", move: "Жылжыту", copy: "Көшіру",
        answers: "Оқушылардың жауаптары басқа сабаққа көшпейді. Оларды сақтау үшін «Көшіру» түймесін басыңыз.",
        moved: "Жылжытылды: {place}", copied: "Көшірілді: {place}", chooseSection: "Бөлімді таңдаңыз."
    }
};
const moveText = (key, place = "") => (moveCopy[currentLanguage] || moveCopy.en)[key].replace("{place}", () => place);

const sectionNote = (section, homework) => homework ? moveText("homework") : section.activities.length ? moveText("count", section.activities.length) : moveText("empty");

function draftSectionOf(activity) {
    return [...draftSections, ...draftHomeworkSections].find((section) => section.activities.includes(activity));
}

function placeInDraft(activity, sectionId, homework, copy = false) {
    const target = (homework ? draftHomeworkSections : draftSections).find((section) => section.id === sectionId);
    const source = draftSectionOf(activity);
    if (!target || !source || (!copy && target === source)) return false;
    // The same block keeps its id, so the students' answers stay with it.
    if (!copy) source.activities.splice(source.activities.indexOf(activity), 1);
    target.activities.push(copy ? cloneActivityBlock(activity) : activity);
    scheduleLessonDraftAutosave();
    render();
    showToast(moveText(copy ? "copied" : "moved", target.title));
    return true;
}

// The copy is saved in the other lesson first. The original is removed only after that, so a failed save loses nothing.
async function placeInLesson(activity, lessonId, sectionId, homework, copy) {
    const lesson = data.lessons.find((item) => item.id === lessonId);
    if (!lesson || !draftSectionOf(activity)) return false;
    const previousData = structuredClone(data);
    const sections = structuredClone(normalizeLessonSections(lesson)), homeworkSections = structuredClone(normalizePreviewHomeworkSections(lesson));
    ensureActivityBlockIds([...sections, ...homeworkSections]);
    const target = (homework ? homeworkSections : sections).find((section) => section.id === sectionId);
    if (!target) return false;
    target.activities.push(cloneActivityBlock(activity));
    if (target.id === "homework-empty") target.id = crypto.randomUUID();
    const changed = { ...lesson, sections, homeworkSections: homeworkSections.filter((section) => section.id !== "homework-empty"), activities: sections.flatMap((section) => section.activities) };
    data.lessons = data.lessons.map((item) => item.id === lessonId ? changed : item);
    if (!await persistWorkspaceChange(previousData)) return false;
    const source = !copy && draftSectionOf(activity);
    if (source) {
        source.activities.splice(source.activities.indexOf(activity), 1);
        scheduleLessonDraftAutosave();
    }
    render();
    showToast(moveText(copy ? "copied" : "moved", `${lesson.title}, ${target.title}`));
    return true;
}

function openActivityMove(activity) {
    const source = draftSectionOf(activity);
    if (!source || !hasPermission("edit_lessons")) return;
    const lessons = data.lessons.filter((lesson) => lesson.id !== editingLessonId)
        .map((lesson) => ({ id: lesson.id, unit: lesson.unit || inferLessonUnit(lesson), title: lesson.title }))
        // Lessons of the same level come first.
        .sort((a, b) => (b.unit === lessonFormDraft.unit) - (a.unit === lessonFormDraft.unit) || a.unit.localeCompare(b.unit) || a.title.localeCompare(b.title, undefined, { numeric: true }));
    const state = { other: false, lessonId: "", place: "" };
    const paint = () => {
        const lesson = state.other && data.lessons.find((item) => item.id === state.lessonId);
        const groups = state.other
            ? lesson ? [[normalizeLessonSections(lesson), false], [normalizePreviewHomeworkSections(lesson), true]] : []
            : [[draftSections, false], [draftHomeworkSections, true]];
        const places = groups.flatMap(([sections, homework]) => sections.map((section) => {
            const isHere = section === source, value = `${homework ? "h" : "l"}:${section.id}`;
            return `<label class="move-place"><input type="radio" name="place" value="${escapeHtml(value)}" ${isHere ? "disabled" : ""} ${state.place === value ? "checked" : ""}><span>${escapeHtml(section.title)}</span><small>${escapeHtml(isHere ? moveText("current") : sectionNote(section, homework))}</small></label>`;
        })).join("");
        openModal(`${modalHeader(moveText("action"))}
            <form id="activityMoveForm">
                ${lessons.length ? `<div class="segments move-tabs" role="group" aria-label="${moveText("section")}"><button type="button" data-move-other="" aria-pressed="${!state.other}">${moveText("here")}</button><button type="button" data-move-other="1" aria-pressed="${state.other}">${moveText("there")}</button></div>` : ""}
                ${state.other ? `<div class="form-field"><label for="moveLesson">${moveText("lesson")}</label><select id="moveLesson"><option value="">${moveText("chooseLesson")}</option>${lessons.map((item) => `<option value="${escapeHtml(item.id)}" ${item.id === state.lessonId ? "selected" : ""}>${escapeHtml(`${item.unit} · ${item.title}`)}</option>`).join("")}</select></div>` : ""}
                ${places ? `<fieldset class="move-places"><legend>${moveText("section")}</legend>${places}</fieldset>` : ""}
                ${state.other ? `<p class="hint">${moveText("answers")}</p>` : ""}
                <p class="student-error" role="alert"></p>
                <div class="modal-actions"><button type="button" class="button secondary" data-move-copy>${moveText("copy")}</button><button type="submit" class="button">${moveText("move")}</button></div>
            </form>`);
        const form = modalCard.querySelector("#activityMoveForm");
        enhanceSelects(form);
        form.querySelectorAll("[data-move-other]").forEach((button) => button.addEventListener("click", () => {
            Object.assign(state, { other: Boolean(button.dataset.moveOther), place: "" });
            paint();
            modalCard.querySelector('[data-move-other][aria-pressed="true"]').focus();
        }));
        form.querySelector("#moveLesson")?.addEventListener("change", (event) => {
            Object.assign(state, { lessonId: event.target.value, place: "" });
            paint();
        });
        form.querySelectorAll('[name="place"]').forEach((input) => input.addEventListener("change", () => { state.place = input.value; form.querySelector(".student-error").textContent = ""; }));
        const run = async (copy) => {
            if (!state.place) { form.querySelector(".student-error").textContent = state.other && !state.lessonId ? `${moveText("chooseLesson")}.` : moveText("chooseSection"); return; }
            const homework = state.place.startsWith("h:"), sectionId = state.place.slice(2);
            if (!state.other) { closeModal(); placeInDraft(activity, sectionId, homework, copy); return; }
            form.inert = true;
            try { if (await placeInLesson(activity, state.lessonId, sectionId, homework, copy)) closeModal(); } finally { form.inert = false; }
        };
        form.querySelector("[data-move-copy]").addEventListener("click", () => run(true));
        form.addEventListener("submit", (event) => { event.preventDefault(); run(false); });
        refreshModal = paint;
    };
    paint();
}

// Lets a card that is being dragged be dropped onto another section in the list of sections.
const sectionDropTarget = {
    ghost: null,
    row: null,
    over(event, card) {
        const row = document.elementFromPoint(event.clientX, event.clientY)?.closest(".lesson-section-row");
        this.row?.classList.remove("is-drop-target");
        this.row = row && !row.classList.contains("active") ? row : null;
        this.row?.classList.add("is-drop-target");
        // Outside its own list the card itself stays behind, so a small label follows the pointer.
        const outside = Boolean(document.elementFromPoint(event.clientX, event.clientY)?.closest(".lesson-workspace-rail"));
        if (outside && !this.ghost) {
            this.ghost = document.createElement("div");
            this.ghost.className = "move-ghost";
            this.ghost.textContent = card.querySelector(".builder-block-title strong")?.firstChild?.textContent || "";
            document.body.append(this.ghost);
        }
        if (!outside) { this.ghost?.remove(); this.ghost = null; }
        if (this.ghost) this.ghost.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
        return outside;
    },
    drop(index) {
        const activity = activeDraftSection()?.activities[index];
        const select = this.row?.querySelector("[data-select-section]");
        this.clear();
        return Boolean(select && activity) && placeInDraft(activity, select.dataset.selectSection, select.dataset.sectionHomework === "true");
    },
    clear() {
        this.row?.classList.remove("is-drop-target");
        this.ghost?.remove();
        this.row = this.ghost = null;
    }
};
