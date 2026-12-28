(function () {
    const labels = SlovaI18n.locales({
        ru: ['Заметка', 'Цвет заметки', 'Показывать ученику', 'Сворачивать при открытии', 'Только для учителя', 'Вставить заметку здесь'],
        ua: ['Примітка', 'Колір примітки', 'Показувати учневі', 'Згортати при відкритті', 'Лише для викладача', 'Вставити примітку тут'],
        en: ['Note', 'Note color', 'Show to student', 'Collapse initially', 'Teacher only', 'Insert note here'],
        sk: ['Poznámka', 'Farba poznámky', 'Zobraziť žiakovi', 'Na začiatku zbaliť', 'Iba pre učiteľa', 'Vložiť poznámku sem'],
        kk: ['Ескертпе', 'Ескертпе түсі', 'Оқушыға көрсету', 'Алғаш ашқанда жинау', 'Тек мұғалімге', 'Осында ескертпе қосу']
    });
    const text = language => labels[language] || labels.ru;
    const isNote = activity => activity?.type === 'text' && (activity.settings?.note === true || /^\s*\[(info|star|rule)\]/i.test(activity.content || ''));
    // «Заметка», «Note»… is only the name of the block; it is shown in the language of the page.
    const isGenericTitle = title => !String(title || '').trim() || Object.values(labels).some(words => words[0].toLowerCase() === String(title).trim().toLowerCase());
    const color = settings => /^#[\da-f]{6}$/i.test(settings?.noteColor || '') ? settings.noteColor : '#e4ae16';
    const eyeWords = SlovaI18n.locales({
        ru: ['Скрыто от ученика', 'Показать ученику', 'Скрыть от ученика'],
        ua: ['Приховано від учня', 'Показати учневі', 'Приховати від учня'],
        en: ['Hidden from the student', 'Show to student', 'Hide from student'],
        sk: ['Skryté pred žiakom', 'Zobraziť žiakovi', 'Skryť pred žiakom'],
        kk: ['Оқушыдан жасырылған', 'Оқушыға көрсету', 'Оқушыдан жасыру']
    });
    const icon = hidden => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>${hidden ? '<path d="M3 3 21 21"/>' : ''}</svg>`;
    function hiddenBadge(language) {
        return `<span class="hidden-from-student">${icon(true)}${(eyeWords[language] || eyeWords.ru)[0]}</span>`;
    }
    function eyeButton(id, hidden, language) {
        const label = (eyeWords[language] || eyeWords.ru)[hidden ? 1 : 2];
        return `<button type="button" class="mini-action note-visibility-toggle" data-note-visibility="${id}" aria-pressed="${!hidden}" aria-label="${label}" title="${label}">${icon(hidden)}</button>`;
    }
    function controls(activity, language) {
        const words = text(language), settings = activity.settings || {};
        return `<fieldset class="lesson-note-controls"><legend>${words[0]}</legend><label><input type="checkbox" data-note-setting="note" ${isNote(activity) ? 'checked' : ''}> ${words[0]}</label><label>${words[1]} <input type="color" data-note-setting="noteColor" value="${color(settings)}"></label><label><input type="checkbox" data-note-setting="studentVisible" ${settings.studentVisible !== false ? 'checked' : ''}> ${words[2]}</label><label><input type="checkbox" data-note-setting="noteCollapsed" ${settings.noteCollapsed ? 'checked' : ''}> ${words[3]}</label></fieldset>`;
    }
    function insertButton(index, language) {
        return `<div class="lesson-note-insert"><button type="button" data-insert-note="${index}" title="${text(language)[5]}">＋ ${text(language)[0]}</button></div>`;
    }
    window.SlovaLessonNotes = { text, isNote, isGenericTitle, color, controls, insertButton, hiddenBadge, eyeButton };
})();
