// Month calendar of the staff cabinet: the month on the left, the chosen day or a short form next to it.
// Teachers get only their own sessions from the database; directors and administrators can pick one teacher.
let calendarPanel = { mode: "upcoming" };
let calendarTeacherId = "";
let calendarDefaults = { classId: "", time: "10:00", minutes: 60 };

const calendarCopy = SlovaI18n.locales({
    ua: { allTeachers: "Усі викладачі", teacher: "Викладач", day: "День", firstDay: "Перший день", time: "Початок", length: "Скільки триває", other: "Інше", repeat: "Повторювати щотижня", until: "Повторювати до", total: "Занять: {count}. Перше: {date}", more: "Тема й урок (необов’язково)", invite: "Надіслати викладачу на пошту", inviteHint: "Заняття саме з’явиться в календарі. Зміни теж надійдуть.", google: "У Google Календар", file: "Файл для телефона", cancelDay: "Скасувати лише {date}", cancelDayConfirm: "Скасувати заняття {date}? Інші дні залишаться.", dayCancelled: "Заняття цього дня скасовано.", sent: "Лист надіслано на {email}.", mailOff: "Пошту школи ще не підключено, тому лист не надіслано.", mailFailed: "Лист не надіслано. Збережіть заняття ще раз.", cancelFailed: "Лист про скасування не надіслано. Видаліть заняття з календаря вручну.", dayEmpty: "Цього дня занять немає.", close: "До найближчих занять", badLength: "Від 15 до 360 хвилин.", noDays: "До цієї дати немає жодного заняття." },
    ru: { allTeachers: "Все учителя", teacher: "Учитель", day: "День", firstDay: "Первый день", time: "Начало", length: "Сколько длится", other: "Другое", repeat: "Повторять каждую неделю", until: "Повторять до", total: "Занятий: {count}. Первое: {date}", more: "Тема и урок (необязательно)", invite: "Отправить учителю на почту", inviteHint: "Занятие само появится в календаре. Изменения тоже придут.", google: "В Google Календарь", file: "Файл для телефона", cancelDay: "Отменить только {date}", cancelDayConfirm: "Отменить занятие {date}? Остальные дни останутся.", dayCancelled: "Занятие в этот день отменено.", sent: "Письмо отправлено на {email}.", mailOff: "Почта школы ещё не подключена, поэтому письмо не отправлено.", mailFailed: "Письмо не отправлено. Сохраните занятие ещё раз.", cancelFailed: "Письмо об отмене не отправлено. Удалите занятие из календаря вручную.", dayEmpty: "В этот день занятий нет.", close: "К ближайшим занятиям", badLength: "От 15 до 360 минут.", noDays: "До этой даты нет ни одного занятия." },
    en: { allTeachers: "All teachers", teacher: "Teacher", day: "Day", firstDay: "First day", time: "Start", length: "Length", other: "Other", repeat: "Repeat every week", until: "Repeat until", total: "Sessions: {count}. First: {date}", more: "Topic and lesson (optional)", invite: "E-mail it to the teacher", inviteHint: "The session appears in the calendar by itself. Changes are sent too.", google: "To Google Calendar", file: "File for a phone", cancelDay: "Cancel only {date}", cancelDayConfirm: "Cancel the session on {date}? The other days stay.", dayCancelled: "The session on this day is cancelled.", sent: "E-mail sent to {email}.", mailOff: "The school mailbox is not connected yet, so no e-mail was sent.", mailFailed: "The e-mail was not sent. Save the session again.", cancelFailed: "The cancellation e-mail was not sent. Remove the session from the calendar by hand.", dayEmpty: "No sessions on this day.", close: "To upcoming sessions", badLength: "From 15 to 360 minutes.", noDays: "There is no session before this date." },
    sk: { allTeachers: "Všetci učitelia", teacher: "Učiteľ", day: "Deň", firstDay: "Prvý deň", time: "Začiatok", length: "Ako dlho trvá", other: "Iné", repeat: "Opakovať každý týždeň", until: "Opakovať do", total: "Počet hodín: {count}. Prvá: {date}", more: "Téma a lekcia (nepovinné)", invite: "Poslať učiteľovi e-mailom", inviteHint: "Hodina sa v kalendári zobrazí sama. Prídu aj zmeny.", google: "Do Kalendára Google", file: "Súbor do telefónu", cancelDay: "Zrušiť iba {date}", cancelDayConfirm: "Zrušiť hodinu {date}? Ostatné dni zostanú.", dayCancelled: "Hodina v tento deň je zrušená.", sent: "E-mail bol odoslaný na {email}.", mailOff: "Školský e-mail ešte nie je pripojený, preto sa správa neodoslala.", mailFailed: "E-mail sa neodoslal. Uložte hodinu ešte raz.", cancelFailed: "E-mail o zrušení sa neodoslal. Odstráňte hodinu z kalendára ručne.", dayEmpty: "V tento deň nie sú žiadne hodiny.", close: "Na najbližšie hodiny", badLength: "Od 15 do 360 minút.", noDays: "Do tohto dátumu nie je žiadna hodina." },
    kk: { allTeachers: "Барлық мұғалімдер", teacher: "Мұғалім", day: "Күні", firstDay: "Бірінші күн", time: "Басталуы", length: "Ұзақтығы", other: "Басқа", repeat: "Апта сайын қайталау", until: "Дейін қайталау", total: "Сабақ саны: {count}. Біріншісі: {date}", more: "Тақырып пен сабақ (міндетті емес)", invite: "Мұғалімге поштамен жіберу", inviteHint: "Сабақ күнтізбеде өзі пайда болады. Өзгерістер де келеді.", google: "Google Күнтізбеге", file: "Телефонға арналған файл", cancelDay: "Тек {date} болдырмау", cancelDayConfirm: "{date} күнгі сабақты болдырмау керек пе? Қалған күндер сақталады.", dayCancelled: "Бұл күнгі сабақ болдырылмады.", sent: "Хат {email} мекенжайына жіберілді.", mailOff: "Мектеп поштасы әлі қосылмаған, сондықтан хат жіберілмеді.", mailFailed: "Хат жіберілмеді. Сабақты қайта сақтаңыз.", cancelFailed: "Болдырмау туралы хат жіберілмеді. Сабақты күнтізбеден қолмен өшіріңіз.", dayEmpty: "Бұл күні сабақ жоқ.", close: "Жақын сабақтарға", badLength: "15-тен 360 минутқа дейін.", noDays: "Бұл күнге дейін бірде-бір сабақ жоқ." }
});
const calendarText = (key, values = {}) => Object.entries(values).reduce((result, [name, value]) => result.replace(`{${name}}`, value), calendarCopy[currentLanguage][key]);
const calendarTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const canEditCalendar = () => hasPermission("edit_lessons");
const calendarClass = (event) => data.classes.find((item) => item.id === event.class_id);
const calendarDate = (key) => new Date(`${key}T00:00:00`);
const shiftDay = (date, days) => { const next = new Date(date); next.setDate(next.getDate() + days); return next; };

function formatCalendarDate(date, options = { day: "numeric", month: "short" }) {
    return new Intl.DateTimeFormat(calendarLocale(), options).format(date);
}
const calendarHour = (date) => formatCalendarDate(date, { hour: "2-digit", minute: "2-digit" });

function calendarTeachers() {
    if (!["admin", "director"].includes(workspaceAccess.role)) return [];
    const teachers = new Map(data.classes.filter((group) => !group.archivedAt).map((group) => [group.teacherId, group.teacherName]));
    return teachers.size > 1 ? [...teachers] : [];
}

function calendarClasses() {
    return data.classes.filter((group) => !group.archivedAt && (!calendarTeacherId || group.teacherId === calendarTeacherId));
}

function shownOccurrences(from, to) {
    const ids = new Set(calendarClasses().map((group) => group.id));
    return calendarOccurrences(calendarEvents.filter((event) => ids.has(event.class_id)), from, to);
}

function calendarItem(event) {
    const group = calendarClass(event), repeats = event.recurrence !== "none";
    const details = [`${calendarHour(event.occurrenceAt)}–${calendarHour(new Date(event.occurrenceAt.getTime() + event.duration_minutes * 60_000))}`,
        event.title !== group?.name && event.title, calendarTeachers().length && group?.teacherName, repeats && calendarRecurrenceLabel(event.recurrence === "custom" ? "weekly" : event.recurrence)];
    return `<button type="button" class="calendar-upcoming-item ${classTone(event.class_id)}" ${canEditCalendar() ? `data-calendar-event="${escapeHtml(event.id)}" data-occurrence="${localDateKey(event.occurrenceAt)}"` : "disabled"}><time><strong>${formatCalendarDate(event.occurrenceAt, { day: "numeric" })}</strong><small>${formatCalendarDate(event.occurrenceAt, { month: "short" })}</small></time><span><strong>${escapeHtml(group?.name || t("class.noClass"))}</strong><small>${escapeHtml(details.filter(Boolean).join(" · "))}</small></span></button>`;
}

function newCalendarDraft(day) {
    const start = calendarDate(day), classes = calendarClasses();
    const summer = new Date(start.getFullYear() + (start.getMonth() > 4 ? 1 : 0), 5, 30);
    return { event: null, classId: (classes.find((group) => group.id === calendarDefaults.classId) || classes[0])?.id || "", day, time: calendarDefaults.time,
        minutes: calendarDefaults.minutes, otherLength: ![45, 60, 90].includes(calendarDefaults.minutes), days: [], until: localDateKey(summer), title: "", lessonId: "", invite: true };
}

function editCalendarDraft(event, occurrence) {
    const start = new Date(event.starts_at), day = localDateKey(start);
    const days = { custom: event.repeat_days, weekly: [start.getDay()], daily: [0, 1, 2, 3, 4, 5, 6] }[event.recurrence] || [];
    return { ...newCalendarDraft(day), event, occurrence, classId: event.class_id, time: `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`,
        minutes: event.duration_minutes, otherLength: ![45, 60, 90].includes(event.duration_minutes), days: [...days], ...(event.repeat_until ? { until: event.repeat_until } : {}),
        title: event.title === calendarClass(event)?.name ? "" : event.title, lessonId: event.lesson_id || "", invite: event.invite_teacher === true };
}

// The database row for a draft, or null while the date and time are incomplete.
function calendarRow(draft) {
    let start = new Date(`${draft.day}T${draft.time}`);
    if (Number.isNaN(start.getTime())) return null;
    const repeats = draft.days.length > 0;
    // A series starts on the first chosen weekday, otherwise phone calendars add an extra session.
    while (repeats && !draft.days.includes(start.getDay())) start = shiftDay(start, 1);
    const group = data.classes.find((item) => item.id === draft.classId);
    // Older kinds of repeats stay as they are unless weekdays are chosen instead.
    const kept = !repeats && ["every_other_day", "selected_dates"].includes(draft.event?.recurrence) ? draft.event : null;
    return {
        id: draft.event?.id || crypto.randomUUID(), teacher_id: group?.teacherId || currentUser?.id, class_id: draft.classId, lesson_id: draft.lessonId || null,
        title: draft.title.trim() || String(group?.name || "").slice(0, 120), starts_at: start.toISOString(), duration_minutes: Number(draft.minutes),
        recurrence: repeats ? "custom" : kept?.recurrence || "none", repeat_until: repeats ? draft.until : kept?.repeat_until || null,
        repeat_days: repeats ? [...draft.days].sort() : [], repeat_dates: kept?.repeat_dates || [],
        excluded_dates: repeats || kept ? draft.event?.excluded_dates || [] : [], invite_teacher: draft.invite
    };
}
const rowOccurrences = (row) => calendarOccurrences([row], new Date(row.starts_at), shiftDay(new Date(row.starts_at), 366));

function calendarTotal(draft) {
    const row = draft.days.length && draft.until ? calendarRow(draft) : null;
    if (!row) return "";
    const all = rowOccurrences(row);
    return all.length ? calendarText("total", { count: all.length, date: formatCalendarDate(all[0].occurrenceAt, { weekday: "short", day: "numeric", month: "long" }) }) : calendarText("noDays");
}

function renderCalendarForm(draft) {
    const teachers = calendarTeachers().length > 0, group = data.classes.find((item) => item.id === draft.classId), event = draft.event;
    const start = calendarDate(draft.day), maxDay = Number.isNaN(start.getTime()) ? "" : localDateKey(shiftDay(start, 364));
    const chip = (type, name, value, label, checked) => `<label class="calendar-chip"><input type="${type}" name="${name}" value="${value}" ${checked ? "checked" : ""}><span>${label}</span></label>`;
    const lessons = data.lessons.filter((lesson) => lesson.id === draft.lessonId || lessonClassIds(lesson).includes(draft.classId));
    const google = event && window.SlovaCalendarIcs.googleUrl(event, calendarClass(event)?.name || "SlovaSofi", calendarTimeZone());
    const oneDay = event && event.recurrence !== "none" && draft.occurrence ? formatCalendarDate(calendarDate(draft.occurrence), { day: "numeric", month: "long" }) : "";
    return `<form class="calendar-form" data-calendar-form>
        <h2>${t(event ? "calendar.editEvent" : "calendar.newEvent")}</h2>
        <label class="calendar-field"><span>${t("calendar.classLabel")}</span><select name="classId">${data.classes.filter((item) => item.id === draft.classId || calendarClasses().includes(item)).map((item) => `<option value="${escapeHtml(item.id)}" ${item === group ? "selected" : ""}>${escapeHtml(teachers ? `${item.name} · ${item.teacherName}` : item.name)}</option>`).join("")}</select></label>
        <div class="calendar-pair"><label class="calendar-field"><span>${calendarText(draft.days.length ? "firstDay" : "day")}</span><input type="date" name="day" required value="${escapeHtml(draft.day)}"></label>
        <label class="calendar-field"><span>${calendarText("time")}</span><input type="time" name="time" required value="${escapeHtml(draft.time)}"></label></div>
        <fieldset class="calendar-field"><legend>${calendarText("length")}</legend><div class="calendar-chips">${[45, 60, 90].map((minutes) => chip("radio", "minutes", minutes, `${minutes} ${t("calendar.minutes")}`, !draft.otherLength && Number(draft.minutes) === minutes)).join("")}${chip("radio", "minutes", "other", calendarText("other"), draft.otherLength)}</div>
        ${draft.otherLength ? `<input type="number" name="customMinutes" min="15" max="360" step="5" required value="${escapeHtml(draft.minutes)}" aria-label="${calendarText("length")}, ${t("calendar.minutes")}">` : ""}</fieldset>
        <fieldset class="calendar-field"><legend>${calendarText("repeat")}</legend><div class="calendar-chips">${[1, 2, 3, 4, 5, 6, 0].map((day) => chip("checkbox", "days", day, escapeHtml(formatCalendarDate(new Date(2024, 0, 7 + day), { weekday: "short" })), draft.days.includes(day))).join("")}</div></fieldset>
        ${draft.days.length ? `<label class="calendar-field"><span>${calendarText("until")}</span><input type="date" name="until" required min="${escapeHtml(draft.day)}" max="${maxDay}" value="${escapeHtml(draft.until)}"></label>` : ""}
        <p class="calendar-total" data-calendar-total aria-live="polite" ${draft.days.length ? "" : "hidden"}>${escapeHtml(calendarTotal(draft))}</p>
        <details ${draft.title || draft.lessonId || draft.moreOpen ? "open" : ""} data-calendar-more><summary>${calendarText("more")}</summary>
            <label class="calendar-field"><span>${t("calendar.titleLabel")}</span><input name="title" maxlength="120" value="${escapeHtml(draft.title)}" placeholder="${escapeHtml(group?.name || "")}"></label>
            <label class="calendar-field"><span>${t("calendar.lessonLabel")}</span><select name="lessonId"><option value="">${t("calendar.noLesson")}</option>${lessons.map((lesson) => `<option value="${escapeHtml(lesson.id)}" ${lesson.id === draft.lessonId ? "selected" : ""}>${escapeHtml(lesson.title)}</option>`).join("")}</select></label></details>
        <label class="calendar-invite"><input type="checkbox" name="invite" ${draft.invite ? "checked" : ""}><span><b>${calendarText("invite")}</b><small>${calendarText("inviteHint")}</small></span></label>
        <div class="calendar-actions"><button type="submit" class="button">${t("calendar.save")}</button><button type="button" class="button secondary" data-calendar-close>${t("calendar.cancel")}</button></div>
        ${event ? `<div class="calendar-extra">${google ? `<a class="button secondary small" href="${escapeHtml(google)}" target="_blank" rel="noopener">${calendarText("google")}</a>` : ""}<button type="button" class="button secondary small" data-calendar-file>${calendarText("file")}</button>${oneDay ? `<button type="button" class="button secondary small" data-calendar-skip>${escapeHtml(calendarText("cancelDay", { date: oneDay }))}</button>` : ""}<button type="button" class="button danger small" data-calendar-delete>${t("calendar.delete")}</button></div>` : ""}
    </form>`;
}

function renderCalendarPanel() {
    if (calendarPanel.mode === "form") return renderCalendarForm(calendarPanel.draft);
    if (calendarPanel.mode === "day") {
        const day = calendarDate(calendarPanel.day), events = shownOccurrences(day, new Date(shiftDay(day, 1).getTime() - 1));
        return `<h2 class="calendar-day-title">${escapeHtml(formatCalendarDate(day, { weekday: "long", day: "numeric", month: "long" }))}</h2>
            ${events.length ? `<div class="calendar-upcoming-list">${events.map(calendarItem).join("")}</div>` : `<p class="hint">${calendarText("dayEmpty")}</p>`}
            <div class="calendar-actions">${canEditCalendar() ? `<button type="button" class="button" data-calendar-new="${calendarPanel.day}">${t("calendar.add")}</button>` : ""}<button type="button" class="button secondary" data-calendar-close>${calendarText("close")}</button></div>`;
    }
    const next = shownOccurrences(new Date(), shiftDay(new Date(), 30)).slice(0, 8);
    return `<h2>${t("calendar.upcoming")}</h2><p class="hint">${t("calendar.upcomingHint")}</p>${next.length ? `<div class="calendar-upcoming-list">${next.map(calendarItem).join("")}</div>`
        : `<div class="calendar-empty">${t("calendar.noEvents")}${canEditCalendar() ? `<small>${t("calendar.createFirst")}</small>` : ""}</div>`}`;
}

function renderCalendar() {
    const month = calendarMonth.getMonth(), first = new Date(calendarMonth.getFullYear(), month, 1);
    const lead = (first.getDay() + 6) % 7, gridStart = shiftDay(first, -lead);
    const cellCount = Math.ceil((lead + new Date(first.getFullYear(), month + 1, 0).getDate()) / 7) * 7;
    const byDay = new Map();
    shownOccurrences(gridStart, new Date(shiftDay(gridStart, cellCount).getTime() - 1)).forEach((event) => {
        const key = localDateKey(event.occurrenceAt);
        byDay.set(key, [...(byDay.get(key) || []), event]);
    });
    const today = localDateKey(new Date()), selected = calendarPanel.mode === "form" ? calendarPanel.draft.occurrence || calendarPanel.draft.day : calendarPanel.day;
    const cells = Array.from({ length: cellCount }, (_, index) => {
        const date = shiftDay(gridStart, index), key = localDateKey(date), events = byDay.get(key) || [];
        const names = events.map((event) => `${calendarHour(event.occurrenceAt)} ${calendarClass(event)?.name || ""}`);
        return `<button type="button" class="calendar-day ${date.getMonth() === month ? "" : "is-outside"} ${key === today ? "is-today" : ""} ${key === selected ? "is-selected" : ""}" data-calendar-day="${key}" aria-label="${escapeHtml([formatCalendarDate(date, { dateStyle: "full" }), ...names].join(", "))}"><span class="calendar-day-number">${date.getDate()}</span><span class="calendar-day-events">${events.slice(0, 3).map((event, position) => `<span class="calendar-event-chip ${classTone(event.class_id)}" title="${escapeHtml(names[position])}" ${canEditCalendar() ? `data-calendar-event="${escapeHtml(event.id)}"` : ""}><time>${calendarHour(event.occurrenceAt)}</time><span>${escapeHtml(calendarClass(event)?.name || "")}</span></span>`).join("")}${events.length > 3 ? `<span class="calendar-more">+${events.length - 3}</span>` : ""}</span></button>`;
    }).join("");
    const weekdays = Array.from({ length: 7 }, (_, index) => `<span>${escapeHtml(formatCalendarDate(new Date(2024, 0, 1 + index), { weekday: "short" }))}</span>`).join("");
    const teachers = calendarTeachers();
    return `<div class="section-heading calendar-heading"><div><h1>${t("calendar.title")}</h1><p>${t("calendar.description")}</p></div>${canEditCalendar() ? `<button class="button" type="button" data-calendar-new>${t("calendar.add")}</button>` : ""}</div>
        <div class="calendar-layout"><section class="panel calendar-panel"><div class="calendar-toolbar"><div><button class="mini-action" type="button" data-calendar-shift="-1" aria-label="←">‹</button><button class="button secondary small" type="button" data-calendar-today>${t("calendar.today")}</button><button class="mini-action" type="button" data-calendar-shift="1" aria-label="→">›</button></div><h2>${escapeHtml(formatCalendarDate(first, { month: "long", year: "numeric" }))}</h2></div>
        ${teachers.length ? `<label class="calendar-field calendar-teacher"><span>${calendarText("teacher")}</span><select data-calendar-teacher><option value="">${calendarText("allTeachers")}</option>${teachers.map(([id, name]) => `<option value="${escapeHtml(id)}" ${id === calendarTeacherId ? "selected" : ""}>${escapeHtml(name)}</option>`).join("")}</select></label>` : ""}
        <div class="calendar-weekdays">${weekdays}</div><div class="calendar-grid">${cells}</div></section>
        <aside class="panel calendar-side" data-calendar-side>${renderCalendarPanel()}</aside></div>`;
}

function showCalendarPanel(panel) {
    calendarPanel = panel;
    render();
    const side = pageContent.querySelector("[data-calendar-side]");
    // On phones the form is below the month.
    if (panel.mode !== "upcoming" && side && side.getBoundingClientRect().top > window.innerHeight * .5) side.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

function openCalendarForm(day = localDateKey(new Date())) {
    if (!canEditCalendar()) return;
    if (!calendarClasses().length) { showToast(t("calendar.noClasses")); return; }
    showCalendarPanel({ mode: "form", draft: newCalendarDraft(day) });
}

// Returns a sentence about the e-mail for the message on the screen.
async function sendCalendarInvite(eventId, action) {
    const { data: result, error } = await window.supabaseClient.functions.invoke("calendar-invite", { body: { action, eventId, timeZone: calendarTimeZone(), language: currentLanguage === "ua" ? "uk" : currentLanguage } });
    if (!error) return calendarText("sent", { email: result.sentTo });
    console.error("Could not send the calendar e-mail.", error);
    const reason = await error.context?.json?.().catch(() => null);
    return calendarText(reason?.code === "MAIL_NOT_CONFIGURED" ? "mailOff" : action === "cancel" ? "cancelFailed" : "mailFailed");
}

async function runCalendarChange(change) {
    const buttons = [...pageContent.querySelectorAll("[data-calendar-side] button")];
    buttons.forEach((button) => { button.disabled = true; });
    try {
        const messages = await change();
        await loadCalendarEvents();
        render();
        showToast(messages.filter(Boolean).join(" "));
    } catch (error) {
        console.error("Could not change the calendar.", error);
        showToast(isMissingCalendarTable(error) ? t("calendar.migrationRequired") : `${t("calendar.saveError")} ${error.message}`);
        buttons.forEach((button) => { button.disabled = false; });
    }
}

async function saveCalendarRow(row, before) {
    // The previous teacher, or a teacher who should no longer get e-mails, must not keep an old copy.
    const withdraw = before?.invite_teacher && (!row.invite_teacher || before.teacher_id !== row.teacher_id);
    let mail = withdraw ? await sendCalendarInvite(row.id, "cancel") : "";
    const { error } = await window.supabaseClient.from("calendar_events").upsert({ ...row, updated_at: new Date().toISOString() });
    if (error) throw error;
    if (row.invite_teacher) mail = await sendCalendarInvite(row.id, "send");
    return mail;
}

function submitCalendarForm(form, draft) {
    const row = calendarRow(draft), total = row ? rowOccurrences(row) : [];
    const field = !row ? form.elements.day : !total.length || (draft.days.length && row.repeat_until > localDateKey(shiftDay(new Date(row.starts_at), 364))) ? form.elements.until : null;
    if (field) { field.setCustomValidity(t(row ? "calendar.invalidRepeat" : "calendar.invalidDate")); field.reportValidity(); return; }
    calendarDefaults = { classId: draft.classId, time: draft.time, minutes: Number(draft.minutes) };
    runCalendarChange(async () => {
        const mail = await saveCalendarRow(row, draft.event);
        calendarPanel = { mode: "day", day: localDateKey(total[0].occurrenceAt) };
        calendarMonth = new Date(total[0].occurrenceAt.getFullYear(), total[0].occurrenceAt.getMonth(), 1);
        return [t(draft.event ? "calendar.updated" : "calendar.saved"), mail];
    });
}

function bindCalendarSide(side) {
    side.querySelector("[data-calendar-close]")?.addEventListener("click", () => showCalendarPanel({ mode: "upcoming" }));
    side.querySelector("[data-calendar-new]")?.addEventListener("click", (event) => openCalendarForm(event.currentTarget.dataset.calendarNew));
    side.querySelectorAll("[data-calendar-event]").forEach((button) => button.addEventListener("click", () => {
        const event = calendarEvents.find((item) => item.id === button.dataset.calendarEvent);
        if (event) showCalendarPanel({ mode: "form", draft: editCalendarDraft(event, button.dataset.occurrence) });
    }));
    const form = side.querySelector("[data-calendar-form]");
    if (!form) return;
    const draft = calendarPanel.draft, saved = draft.event;
    form.addEventListener("input", ({ target }) => {
        target.setCustomValidity?.("");
        if (["day", "time", "until", "title", "lessonId"].includes(target.name)) draft[target.name] = target.value;
        if (target.name === "customMinutes") draft.minutes = target.value;
        if (target.name === "invite") draft.invite = target.checked;
        form.querySelector("[data-calendar-total]").textContent = calendarTotal(draft);
    });
    form.addEventListener("change", ({ target }) => {
        if (target.name === "classId") { draft.classId = target.value; draft.lessonId = ""; }
        else if (target.name === "minutes") { draft.otherLength = target.value === "other"; if (!draft.otherLength) draft.minutes = Number(target.value); }
        else if (target.name === "days") draft.days = [...form.querySelectorAll('[name="days"]:checked')].map((item) => Number(item.value));
        else return;
        const { name, value } = target;
        side.innerHTML = renderCalendarPanel();
        enhanceSelects(side);
        bindCalendarSide(side);
        side.querySelector(name === "classId" ? ".select-trigger" : `[name="${name}"][value="${value}"]`)?.focus({ preventScroll: true });
    });
    form.querySelector("[data-calendar-more]").addEventListener("toggle", ({ currentTarget }) => { draft.moreOpen = currentTarget.open; });
    form.addEventListener("submit", (event) => { event.preventDefault(); submitCalendarForm(form, draft); });
    form.querySelector("[data-calendar-file]")?.addEventListener("click", () => {
        const text = window.SlovaCalendarIcs.build({ event: saved, className: calendarClass(saved)?.name || "SlovaSofi", timeZone: calendarTimeZone() });
        const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([text], { type: "text/calendar" })), download: "slovasofi.ics" });
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
    });
    form.querySelector("[data-calendar-skip]")?.addEventListener("click", () => {
        const date = formatCalendarDate(calendarDate(draft.occurrence), { day: "numeric", month: "long" });
        if (!window.confirm(calendarText("cancelDayConfirm", { date }))) return;
        runCalendarChange(async () => {
            const { error } = await window.supabaseClient.from("calendar_events").update({ excluded_dates: [...new Set([...(saved.excluded_dates || []), draft.occurrence])], updated_at: new Date().toISOString() }).eq("id", saved.id);
            if (error) throw error;
            const mail = saved.invite_teacher ? await sendCalendarInvite(saved.id, "send") : "";
            calendarPanel = { mode: "day", day: draft.occurrence };
            return [calendarText("dayCancelled"), mail];
        });
    });
    form.querySelector("[data-calendar-delete]")?.addEventListener("click", () => {
        if (!window.confirm(t("calendar.deleteConfirm"))) return;
        runCalendarChange(async () => {
            const mail = saved.invite_teacher ? await sendCalendarInvite(saved.id, "cancel") : "";
            const { error } = await window.supabaseClient.from("calendar_events").delete().eq("id", saved.id);
            if (error) throw error;
            calendarPanel = { mode: "upcoming" };
            return [t("calendar.deleted"), mail];
        });
    });
}

function bindCalendar() {
    const side = pageContent.querySelector("[data-calendar-side]");
    if (!side) return;
    bindCalendarSide(side);
    pageContent.querySelector(".calendar-heading [data-calendar-new]")?.addEventListener("click", () => openCalendarForm(calendarPanel.mode === "day" ? calendarPanel.day : undefined));
    pageContent.querySelectorAll("[data-calendar-shift]").forEach((button) => button.addEventListener("click", () => {
        calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + Number(button.dataset.calendarShift), 1);
        render();
        pageContent.querySelector(`[data-calendar-shift="${button.dataset.calendarShift}"]`).focus();
    }));
    pageContent.querySelector("[data-calendar-today]").addEventListener("click", () => {
        calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        render();
    });
    pageContent.querySelector("[data-calendar-teacher]")?.addEventListener("change", ({ target }) => {
        calendarTeacherId = target.value;
        showCalendarPanel({ mode: "upcoming" });
    });
    pageContent.querySelectorAll("[data-calendar-day]").forEach((button) => button.addEventListener("click", ({ target }) => {
        const day = button.dataset.calendarDay, chip = target.closest("[data-calendar-event]");
        const event = chip && calendarEvents.find((item) => item.id === chip.dataset.calendarEvent);
        if (event) showCalendarPanel({ mode: "form", draft: editCalendarDraft(event, day) });
        else if (button.querySelector(".calendar-event-chip") || !canEditCalendar()) showCalendarPanel({ mode: "day", day });
        else openCalendarForm(day);
    }));
}
