// The part of the import window that shows the control list, the PDF beside the lesson and the pictures to cut out.
(function (root) {
    'use strict';
    const copy = {
        ru: { list: 'Контрольный список', good: 'Все задания из списка на месте.', bad: 'Нужно проверить: {n}', none: 'В тексте нет контрольного списка (#Plan). Сайт не может узнать, всё ли перенесено.', unfinished: 'Нет строки #End: — ответ оборвался. Напишите в чате «продолжай» и вставьте продолжение ниже.', page: 'с.', block: 'Блок',
            missing: 'нет в уроке', type: 'другой тип задания', fewer: 'пунктов {a} из {b}', more: 'пунктов {a}, в списке {b}', ok: 'есть', skipped: 'В списке пропущены номера: {n}', extra: 'Блоки, которых нет в списке: {n}', nopage: 'Страницы PDF, которых нет в списке: {n}',
            ask: 'Скопировать просьбу для ИИ', copied: 'Скопировано', review: 'Стоит проверить',
            dot: 'Точка внутри ответа: «{d}». Ученик без точки получит ошибку.', bankhint: 'Есть и банк слов, и подсказки в скобках. Проверьте, какой тип нужен.', picture: 'Не вставлены картинки: {d}.', first: 'Правильный вариант всегда стоит первым.', language: 'Объяснение не на всех языках. Нет: {d}.', translation: 'Строк без одного из переводов: {d}.', split: 'Одинаковых блоков подряд: {d}. Их можно объединить в один.', table: 'Написано про таблицу, но рядом её нет.',
            pdf: 'Сверить с PDF', choose: 'Выбрать PDF', privacy: 'Файл читается в браузере и никуда не отправляется.', loading: 'Читаю PDF…', failed: 'Не удалось открыть PDF. Возможно, файл защищён паролем или повреждён.', of: 'Страница {a} из {b}', prev: 'Предыдущая страница', next: 'Следующая страница', absent: 'Нет в уроке, строк: {n}', full: 'Весь текст страницы есть в уроке.', scan: 'Эта страница — картинка, текста в ней нет. Сравните глазами.', summary: 'Страницы с пропущенным текстом: {n}', clean: 'Весь текст PDF найден в уроке.', scans: 'Страницы-картинки (сверьте глазами): {n}', hint: 'Обведите мышью картинку на странице, чтобы вырезать её.', cut: 'Вставить картинку', cutAs: 'Вставить картинку {p}', cancel: 'Отмена', pictures: 'Осталось вырезать', uploading: 'Загружаю картинку…', done: 'Картинка вставлена в текст.', empty: 'Вставьте текст урока, чтобы сравнить его с PDF.' },
        ua: { list: 'Контрольний список', good: 'Усі завдання зі списку на місці.', bad: 'Потрібно перевірити: {n}', none: 'У тексті немає контрольного списку (#Plan). Сайт не може дізнатися, чи все перенесено.', unfinished: 'Немає рядка #End: — відповідь обірвалася. Напишіть у чаті «продовжуй» і вставте продовження нижче.', page: 'с.', block: 'Блок',
            missing: 'немає в уроці', type: 'інший тип завдання', fewer: 'пунктів {a} з {b}', more: 'пунктів {a}, у списку {b}', ok: 'є', skipped: 'У списку пропущено номери: {n}', extra: 'Блоки, яких немає у списку: {n}', nopage: 'Сторінки PDF, яких немає у списку: {n}',
            ask: 'Скопіювати прохання для ШІ', copied: 'Скопійовано', review: 'Варто перевірити',
            dot: 'Крапка всередині відповіді: «{d}». Учень без крапки отримає помилку.', bankhint: 'Є і банк слів, і підказки в дужках. Перевірте, який тип потрібен.', picture: 'Не вставлено картинки: {d}.', first: 'Правильний варіант завжди стоїть першим.', language: 'Пояснення не всіма мовами. Немає: {d}.', translation: 'Рядків без одного з перекладів: {d}.', split: 'Однакових блоків поспіль: {d}. Їх можна об’єднати в один.', table: 'Написано про таблицю, але поруч її немає.',
            pdf: 'Звірити з PDF', choose: 'Вибрати PDF', privacy: 'Файл читається у браузері й нікуди не надсилається.', loading: 'Читаю PDF…', failed: 'Не вдалося відкрити PDF. Можливо, файл захищений паролем або пошкоджений.', of: 'Сторінка {a} з {b}', prev: 'Попередня сторінка', next: 'Наступна сторінка', absent: 'Немає в уроці, рядків: {n}', full: 'Увесь текст сторінки є в уроці.', scan: 'Ця сторінка — картинка, тексту в ній немає. Порівняйте самостійно.', summary: 'Сторінки з пропущеним текстом: {n}', clean: 'Увесь текст PDF знайдено в уроці.', scans: 'Сторінки-картинки (звірте самостійно): {n}', hint: 'Обведіть мишею картинку на сторінці, щоб вирізати її.', cut: 'Вставити картинку', cutAs: 'Вставити картинку {p}', cancel: 'Скасувати', pictures: 'Залишилося вирізати', uploading: 'Завантажую картинку…', done: 'Картинку вставлено в текст.', empty: 'Вставте текст уроку, щоб порівняти його з PDF.' },
        en: { list: 'Control list', good: 'Every activity from the list is here.', bad: 'To check: {n}', none: 'The text has no control list (#Plan), so the site cannot tell whether everything was transferred.', unfinished: 'There is no #End: line, so the answer was cut off. Write “continue” in the chat and paste the rest below.', page: 'p.', block: 'Block',
            missing: 'not in the lesson', type: 'another activity type', fewer: '{a} of {b} items', more: '{a} items, {b} in the list', ok: 'here', skipped: 'Numbers missing from the list: {n}', extra: 'Blocks that are not in the list: {n}', nopage: 'PDF pages that are not in the list: {n}',
            ask: 'Copy a request for the AI', copied: 'Copied', review: 'Worth checking',
            dot: 'Full stop inside the answer: “{d}”. Without it the student is marked wrong.', bankhint: 'There are both a word bank and hints in brackets. Check which type is needed.', picture: 'Pictures not inserted: {d}.', first: 'The correct option always stands first.', language: 'The explanation is not in all languages. Missing: {d}.', translation: 'Lines without one of the translations: {d}.', split: 'Identical blocks in a row: {d}. They can be joined into one.', table: 'A table is mentioned, but there is none nearby.',
            pdf: 'Compare with the PDF', choose: 'Choose a PDF', privacy: 'The file is read in the browser and is not sent anywhere.', loading: 'Reading the PDF…', failed: 'Could not open the PDF. It may be damaged or protected with a password.', of: 'Page {a} of {b}', prev: 'Previous page', next: 'Next page', absent: 'Lines not in the lesson: {n}', full: 'All text of this page is in the lesson.', scan: 'This page is a picture without text. Compare it by eye.', summary: 'Pages with missing text: {n}', clean: 'All text of the PDF was found in the lesson.', scans: 'Pages that are pictures (compare by eye): {n}', hint: 'Draw a frame around a picture on the page to cut it out.', cut: 'Insert the picture', cutAs: 'Insert picture {p}', cancel: 'Cancel', pictures: 'Still to cut out', uploading: 'Uploading the picture…', done: 'The picture is in the text.', empty: 'Paste the lesson text to compare it with the PDF.' },
        sk: { list: 'Kontrolný zoznam', good: 'Všetky úlohy zo zoznamu sú na mieste.', bad: 'Treba skontrolovať: {n}', none: 'V texte chýba kontrolný zoznam (#Plan). Stránka nevie zistiť, či je všetko prenesené.', unfinished: 'Chýba riadok #End: — odpoveď sa prerušila. Napíšte do chatu „pokračuj“ a zvyšok vložte nižšie.', page: 's.', block: 'Blok',
            missing: 'nie je v lekcii', type: 'iný typ úlohy', fewer: 'položiek {a} z {b}', more: 'položiek {a}, v zozname {b}', ok: 'je tu', skipped: 'V zozname chýbajú čísla: {n}', extra: 'Bloky, ktoré nie sú v zozname: {n}', nopage: 'Strany PDF, ktoré nie sú v zozname: {n}',
            ask: 'Kopírovať prosbu pre AI', copied: 'Skopírované', review: 'Oplatí sa skontrolovať',
            dot: 'Bodka vnútri odpovede: „{d}“. Bez bodky bude odpoveď žiaka nesprávna.', bankhint: 'Je tu banka slov aj pomôcky v zátvorkách. Skontrolujte, ktorý typ treba.', picture: 'Nevložené obrázky: {d}.', first: 'Správna možnosť je vždy prvá.', language: 'Vysvetlenie nie je vo všetkých jazykoch. Chýba: {d}.', translation: 'Riadky bez jedného z prekladov: {d}.', split: 'Rovnaké bloky za sebou: {d}. Dajú sa spojiť do jedného.', table: 'Spomína sa tabuľka, ale nablízku nie je.',
            pdf: 'Porovnať s PDF', choose: 'Vybrať PDF', privacy: 'Súbor sa číta v prehliadači a nikam sa neodosiela.', loading: 'Čítam PDF…', failed: 'PDF sa nepodarilo otvoriť. Možno je chránené heslom alebo poškodené.', of: 'Strana {a} z {b}', prev: 'Predchádzajúca strana', next: 'Ďalšia strana', absent: 'Riadky, ktoré nie sú v lekcii: {n}', full: 'Celý text strany je v lekcii.', scan: 'Táto strana je obrázok bez textu. Porovnajte ju očami.', summary: 'Strany s chýbajúcim textom: {n}', clean: 'Celý text PDF je v lekcii.', scans: 'Strany, ktoré sú obrázkami (porovnajte očami): {n}', hint: 'Obrázok na strane orámujte myšou a vystrihnite ho.', cut: 'Vložiť obrázok', cutAs: 'Vložiť obrázok {p}', cancel: 'Zrušiť', pictures: 'Zostáva vystrihnúť', uploading: 'Nahrávam obrázok…', done: 'Obrázok je v texte.', empty: 'Vložte text lekcie, aby sa dal porovnať s PDF.' },
        kk: { list: 'Бақылау тізімі', good: 'Тізімдегі барлық тапсырма орнында.', bad: 'Тексеру керек: {n}', none: 'Мәтінде бақылау тізімі (#Plan) жоқ. Сайт бәрі көшірілгенін біле алмайды.', unfinished: '#End: жолы жоқ — жауап үзілген. Чатқа «жалғастыр» деп жазып, жалғасын төменге қойыңыз.', page: 'б.', block: 'Блок',
            missing: 'сабақта жоқ', type: 'тапсырма түрі басқа', fewer: '{b} тармақтың {a}-і', more: '{a} тармақ, тізімде {b}', ok: 'бар', skipped: 'Тізімде жоқ нөмірлер: {n}', extra: 'Тізімде жоқ блоктар: {n}', nopage: 'Тізімде жоқ PDF беттері: {n}',
            ask: 'ЖИ үшін өтінішті көшіру', copied: 'Көшірілді', review: 'Тексерген жөн',
            dot: 'Нүкте жауаптың ішінде: «{d}». Нүктесіз жауап қате саналады.', bankhint: 'Сөздер банкі де, жақшадағы көмек те бар. Қай түр керегін тексеріңіз.', picture: 'Қойылмаған суреттер: {d}.', first: 'Дұрыс нұсқа әрқашан бірінші тұр.', language: 'Түсіндірме барлық тілде емес. Жоқ: {d}.', translation: 'Бір аудармасы жоқ жолдар: {d}.', split: 'Қатар тұрған бірдей блоктар: {d}. Оларды біріктіруге болады.', table: 'Кесте туралы жазылған, бірақ жанында жоқ.',
            pdf: 'PDF-пен салыстыру', choose: 'PDF таңдау', privacy: 'Файл браузерде оқылады, ешқайда жіберілмейді.', loading: 'PDF оқылып жатыр…', failed: 'PDF ашылмады. Файл құпиясөзбен қорғалған немесе бүлінген болуы мүмкін.', of: '{b} беттің {a}-беті', prev: 'Алдыңғы бет', next: 'Келесі бет', absent: 'Сабақта жоқ жолдар: {n}', full: 'Беттің бүкіл мәтіні сабақта бар.', scan: 'Бұл бет — мәтіні жоқ сурет. Өзіңіз салыстырыңыз.', summary: 'Мәтіні жетіспейтін беттер: {n}', clean: 'PDF мәтіні түгел сабақта бар.', scans: 'Сурет беттер (өзіңіз салыстырыңыз): {n}', hint: 'Суретті қиып алу үшін оны бетте тінтуірмен қоршаңыз.', cut: 'Суретті қою', cutAs: '{p} суретін қою', cancel: 'Бас тарту', pictures: 'Қиып алу керек', uploading: 'Сурет жүктеліп жатыр…', done: 'Сурет мәтінге қойылды.', empty: 'PDF-пен салыстыру үшін сабақ мәтінін қойыңыз.' }
    };
    const texts = language => copy[language] || copy.en;
    const fill = (text, values) => text.replace(/\{(\w)\}/g, (_, name) => values[name] ?? '');
    const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
    const advice = (item, language) => fill(texts(language)[item.code], { d: item.detail });
    const pagesInList = plan => new Set(plan.map(row => row.page));

    // Kept while the page is open, so closing the window does not lose the file.
    let pdf = null, current = 1, cuts = [];

    function rowText(row, t) { return row.status === 'fewer' || row.status === 'more' ? fill(t[row.status], { a: row.found, b: row.items }) : t[row.status]; }
    // What to write to the AI about the problems, in English like the prompt.
    function request(report, missingPages) {
        const wrong = report.list.filter(row => !['ok', 'more'].includes(row.status)), parts = [];
        const say = { missing: () => 'is missing', type: () => 'has another type than in the list', fewer: row => `has ${row.found} items instead of ${row.items}` };
        if (wrong.length) parts.push('These rows of your #Plan list are not transferred completely:\n' + wrong.map(row => `${row.number} (page ${row.page}, ${row.title}): ${say[row.status](row)}`).join('\n'));
        if (missingPages.length) parts.push(`These pages of the PDF are not in the #Plan list: ${missingPages.join(', ')}. Look at them again; add rows with new numbers if they contain exercises or texts.`);
        return parts.length ? parts.join('\n\n') + '\n\nLook at these pages of the PDF again and write ONLY these blocks, complete, in the same format, each with its @number line, in one code block that ends with #End:' : '';
    }
    function listMarkup(result, language) {
        const t = texts(language), check = root.SlovaLessonCheck, report = check.compare(result);
        const missingPages = pdf && report.list.length ? pdf.pages.map(page => page.page).filter(page => !pagesInList(report.list).has(page)) : [];
        const notes = [], list = numbers => numbers.join(', ');
        if (report.list.length && !report.finished) notes.push(t.unfinished);
        if (report.skipped.length) notes.push(fill(t.skipped, { n: list(report.skipped) }));
        if (missingPages.length) notes.push(fill(t.nopage, { n: list(missingPages) }));
        if (report.extra.length) notes.push(fill(t.extra, { n: list(report.extra.map(index => index + 1)) }));
        const bad = report.list.filter(row => row.status !== 'ok'), review = check.review(result.activities), wish = request(report, missingPages);
        return `<section class="import-check"><h3>${t.list}</h3>${report.list.length
            ? `<p class="${bad.length ? 'import-bad' : 'import-good'}">${bad.length ? fill(t.bad, { n: bad.length }) : t.good}</p>${notes.map(note => `<p class="import-bad">${escape(note)}</p>`).join('')}
               <ul class="import-list">${[...bad, ...report.list.filter(row => row.status === 'ok')].map(row => `<li class="is-${row.status}"><span>${row.number}. ${escape(row.title)}${row.page ? ` <small>${t.page} ${row.page}</small>` : ''}</span><b>${row.status === 'ok' ? '✓ ' : '! '}${rowText(row, t)}</b></li>`).join('')}</ul>
               ${wish ? `<button type="button" class="button secondary small" data-import-ask>${t.ask}</button> <span role="status" data-import-ask-status></span>` : ''}`
            : `<p class="muted">${t.none}</p>`}
            ${review.length ? `<h3>${t.review}</h3><ul class="import-list">${review.map(item => `<li class="is-more"><span>${t.block} ${item.index + 1}: ${escape(result.activities[item.index].prompt)}</span><b>${escape(advice(item, language))}</b></li>`).join('')}</ul>` : ''}</section>`;
    }
    function bindList(host, result, language) {
        host.querySelector('[data-import-ask]')?.addEventListener('click', async () => {
            const report = root.SlovaLessonCheck.compare(result), pages = pdf ? pdf.pages.map(page => page.page).filter(page => !pagesInList(report.list).has(page)) : [];
            const status = host.querySelector('[data-import-ask-status]'), text = request(report, pages);
            try { await navigator.clipboard.writeText(text); status.textContent = texts(language).copied; }
            catch { const field = document.createElement('textarea'); field.readOnly = true; field.value = text; status.replaceChildren(field); field.focus(); field.select(); }
        });
    }

    function pdfMarkup(language) {
        const t = texts(language);
        return `<details class="import-pdf" data-import-pdf ${pdf ? 'open' : ''}><summary>${t.pdf}</summary><p class="muted">${t.privacy}</p>
            <label class="button secondary small import-pdf-choose">${t.choose}<input type="file" accept="application/pdf,.pdf" data-import-pdf-file></label> <span data-import-pdf-status role="status"></span>
            <div class="import-pdf-body" data-import-pdf-body hidden><div><div class="import-pdf-nav"><button type="button" class="button secondary small" data-pdf-step="-1" aria-label="${t.prev}">‹</button><span data-pdf-page></span><button type="button" class="button secondary small" data-pdf-step="1" aria-label="${t.next}">›</button></div>
            <p class="muted">${t.hint}</p><div class="import-pdf-view" data-pdf-view></div><div class="import-pdf-cut" data-pdf-cut hidden><button type="button" class="button small" data-pdf-insert></button> <button type="button" class="button secondary small" data-pdf-cancel>${t.cancel}</button></div></div>
            <div data-pdf-side></div></div></details>`;
    }
    // hooks: language, existing() - text already in the lesson, upload(file) -> address, changed() - the source was edited here.
    function bindPdf(modal, source, hooks) {
        const t = texts(hooks.language), $ = name => modal.querySelector(`[${name}]`), check = root.SlovaLessonCheck;
        const status = $('data-import-pdf-status'), body = $('data-import-pdf-body'), view = $('data-pdf-view'), side = $('data-pdf-side'), cut = $('data-pdf-cut'), insert = $('data-pdf-insert');
        let area = null, target = '', drawing = 0, scale = 1, pages = [];
        const left = () => [...new Set((source.value.match(check.picture) || []).map(text => text.toLowerCase()))];
        const compare = () => {
            const text = root.SlovaLessonImport.lessonText(source.value) + '\n' + (hooks.existing?.() || '');
            pages = text.trim() ? check.coverage(pdf.pages, text) : pdf.pages.map(page => ({ ...page, missing: 0, scan: !page.lines.length }));
            // Text inside a cut-out picture is in the lesson as a part of the picture.
            const inside = (line, box) => line.x + line.width / 2 > box.x && line.x + line.width / 2 < box.x + box.width && line.y + line.height / 2 > box.y && line.y + line.height / 2 < box.y + box.height;
            pages = pages.map(page => {
                const boxes = cuts.filter(item => item.page === page.page && source.value.includes(item.url));
                const lines = page.lines.map(line => line.missing && boxes.some(item => inside(line, item.area)) ? { ...line, missing: false } : line);
                return { ...page, lines, missing: lines.filter(line => line.missing).length };
            });
            return Boolean(text.trim());
        };
        const drop = () => { area = null; cut.hidden = true; view.querySelector('.import-pdf-frame')?.remove(); };
        function marks() {
            view.querySelectorAll('.import-pdf-mark').forEach(mark => mark.remove());
            pages[current - 1].lines.filter(line => line.missing).forEach(line => {
                const mark = document.createElement('i'); mark.className = 'import-pdf-mark';
                const page = pdf.pages[current - 1], percent = (value, size) => value / size * 100 + '%';
                Object.assign(mark.style, { left: percent(line.x, page.width), top: percent(line.y, page.height), width: percent(line.width, page.width), height: percent(line.height * 1.2, page.height) });
                view.append(mark);
            });
        }
        function refresh() {
            if (!pdf) return;
            const filled = compare(), page = pages[current - 1], waiting = left();
            const go = number => `<button type="button" class="text-link" data-pdf-go="${number}">${number}</button>`;
            const bad = pages.filter(item => item.missing), scans = pages.filter(item => item.scan);
            $('data-pdf-page').textContent = fill(t.of, { a: current, b: pages.length });
            $('data-pdf-step="-1"').disabled = current === 1; $('data-pdf-step="1"').disabled = current === pages.length;
            side.innerHTML = `${!filled ? `<p class="muted">${t.empty}</p>` : bad.length ? `<p class="import-bad">${fill(t.summary, { n: bad.map(item => go(item.page)).join(', ') })}</p>` : scans.length < pages.length ? `<p class="import-good">${t.clean}</p>` : ''}
                ${scans.length ? `<p class="import-bad">${fill(t.scans, { n: scans.map(item => go(item.page)).join(', ') })}</p>` : ''}
                ${filled ? `<h3>${fill(t.of, { a: current, b: pages.length })}</h3>${page.scan ? `<p>${t.scan}</p>` : page.missing ? `<p>${fill(t.absent, { n: page.missing })}</p><ul class="import-pdf-lines">${page.lines.filter(line => line.missing).map(line => `<li>${escape(line.text)}</li>`).join('')}</ul>` : `<p>${t.full}</p>`}` : ''}
                ${waiting.length ? `<h3>${t.pictures}</h3><p class="import-pictures">${waiting.map(name => `<button type="button" class="button secondary small" data-pdf-picture="${name}">${name.slice(2, -1)}</button>`).join(' ')}</p>` : ''}`;
            side.querySelectorAll('[data-pdf-go]').forEach(button => button.addEventListener('click', () => show(Number(button.dataset.pdfGo))));
            side.querySelectorAll('[data-pdf-picture]').forEach(button => button.addEventListener('click', () => { const name = button.dataset.pdfPicture, page = Number(name.match(/\d+/)[0]); show(Math.min(page, pages.length)).then(() => { target = name; }); }));
            if (view.querySelector('canvas')) marks();
        }
        async function show(number) {
            const turn = ++drawing; current = number; target = ''; drop(); refresh();
            const page = pdf.pages[current - 1], width = Math.min(900, view.clientWidth || 600);
            const canvas = await pdf.draw(current, width / page.width * Math.min(2, root.devicePixelRatio || 1));
            if (turn !== drawing) return;
            view.replaceChildren(canvas); scale = page.width; marks();
        }
        // Drawing a frame around a picture.
        let start = null;
        const point = event => { const box = view.querySelector('canvas').getBoundingClientRect(), limit = value => Math.min(1, Math.max(0, value)), page = pdf.pages[current - 1]; return { x: limit((event.clientX - box.left) / box.width) * scale, y: limit((event.clientY - box.top) / box.height) * page.height }; };
        view.addEventListener('pointerdown', event => { if (event.button || !view.querySelector('canvas')) return; event.preventDefault(); drop(); start = point(event); try { view.setPointerCapture(event.pointerId); } catch { /* The pointer is already released. */ } });
        view.addEventListener('pointermove', event => {
            if (!start) return;
            const end = point(event), page = pdf.pages[current - 1];
            area = { x: Math.min(start.x, end.x), y: Math.min(start.y, end.y), width: Math.abs(end.x - start.x), height: Math.abs(end.y - start.y) };
            let frame = view.querySelector('.import-pdf-frame');
            if (!frame) { frame = document.createElement('i'); frame.className = 'import-pdf-frame'; view.append(frame); }
            Object.assign(frame.style, { left: area.x / page.width * 100 + '%', top: area.y / page.height * 100 + '%', width: area.width / page.width * 100 + '%', height: area.height / page.height * 100 + '%' });
        });
        const finish = () => {
            if (!start) return; start = null;
            if (!area || area.width < 8 || area.height < 8) { drop(); return; }
            const waiting = left();
            if (!waiting.includes(target)) target = waiting.find(name => name.startsWith(`{p${current}-`)) || '';
            insert.textContent = target ? fill(t.cutAs, { p: target.slice(2, -1) }) : t.cut; insert.disabled = false; cut.hidden = false;
        };
        view.addEventListener('pointerup', finish); view.addEventListener('pointercancel', () => { start = null; drop(); });
        $('data-pdf-cancel').addEventListener('click', drop);
        insert.addEventListener('click', async () => {
            if (!area) return;
            const name = target, page = current, box = area; insert.disabled = true; status.textContent = t.uploading;
            try {
                const url = await hooks.upload(await pdf.cut(page, box));
                if (!source.isConnected) return;
                cuts.push({ page, area: box, url }); place(name, url); target = ''; drop(); status.textContent = t.done; hooks.changed(); refresh();
            } catch (error) { console.error('Could not insert a picture from the PDF.', error); insert.disabled = false; status.textContent = error.message; }
        });
        function place(name, url) {
            const text = source.value, at = name ? text.toLowerCase().indexOf(name) : -1;
            if (at >= 0) {
                const lineStart = text.lastIndexOf('\n', at) + 1, lineEnd = (text.indexOf('\n', at) + 1 || text.length + 1) - 1, header = text.slice(0, at).match(/^#([^:#\n]+):[^\n]*$/gm)?.at(-1) || '';
                // A picture block holds only the address; inside other blocks the picture is a part of the text.
                const alone = text.slice(lineStart, lineEnd).trim().toLowerCase() === name && root.SlovaLessonImport.parse(`${header}\nhttps://a.example/a.png`, { aliases: hooks.aliases }).activities[0]?.type === 'image';
                source.value = text.slice(0, at) + (alone ? url : `![image.png](${url})`) + text.slice(at + name.length);
                return;
            }
            // Without a prepared place the picture becomes a block after the one with the cursor.
            const next = text.slice(source.selectionStart).search(/^#[^:#\n]+:/m), end = next < 0 ? text.length : source.selectionStart + next;
            source.value = `${text.slice(0, end).trimEnd()}${end ? '\n\n' : ''}#Image: Obrázok\n${url}\n\n${text.slice(end)}`;
        }
        modal.querySelectorAll('[data-pdf-step]').forEach(button => button.addEventListener('click', () => show(current + Number(button.dataset.pdfStep))));
        const present = () => { status.textContent = pdf.name; body.hidden = false; return show(Math.min(current, pdf.pages.length)); };
        $('data-import-pdf-file').addEventListener('change', async event => {
            const file = event.target.files[0]; if (!file) return;
            status.textContent = t.loading;
            try { const opened = await root.SlovaLessonPdf.open(file); pdf?.close(); pdf = opened; current = 1; cuts = []; if (modal.contains(status)) { await present(); hooks.checked?.(); } }
            catch (error) { console.error('Could not read the PDF.', error); status.textContent = t.failed; }
            finally { event.target.value = ''; }
        });
        if (pdf) present();
        let timer; source.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { if (source.isConnected) refresh(); }, 400); });
        return { refresh };
    }
    root.SlovaLessonImportCheck = { listMarkup, bindList, pdfMarkup, bindPdf, request, advice, texts };
    if (typeof module !== 'undefined') module.exports = root.SlovaLessonImportCheck;
})(typeof window !== 'undefined' ? window : globalThis);
