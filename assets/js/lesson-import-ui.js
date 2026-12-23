(function (root) {
    'use strict';
    const copy = {
        ru: ['Создать из текста', 'Тема и пожелания для урока', 'Например: словацкий A1, фрукты и овощи, 8 заданий', 'Промпт для ИИ', 'Скопировать промпт', 'Текст урока', 'Вставьте сюда ответ ИИ или напишите урок по шаблону.', 'Проверить и посмотреть', 'Добавить в текущий раздел', 'Пример', 'Предпросмотр', 'Сначала проверьте текст. Существующие задания сохранятся.', 'Скопировано', 'Строка', 'Блоков', 'Исправьте ошибки и проверьте снова.', 'Текст изменился. Обновите предпросмотр.', 'Описание', 'Примечание', 'Слова в пропуски', 'Заметка учителя', 'Скрытый текст', 'Заметка', 'Подготовьте урок для SlovaSofi по пожеланиям ниже. Верните только текст урока по правилам, без пояснений. Сохраните названия типов, не придумывайте неизвестные типы. Язык содержимого задаётся в пожеланиях.', 'Скопируйте промпт в выбранный ИИ, затем вставьте его ответ сюда. Можно написать урок вручную.'],
        ua: ['Створити з тексту', 'Тема та побажання до уроку', 'Наприклад: словацька A1, фрукти й овочі, 8 завдань', 'Промпт для ШІ', 'Скопіювати промпт', 'Текст уроку', 'Вставте відповідь ШІ або напишіть урок за шаблоном.', 'Перевірити й переглянути', 'Додати до поточного розділу', 'Приклад', 'Попередній перегляд', 'Спочатку перевірте текст. Наявні завдання збережуться.', 'Скопійовано', 'Рядок', 'Блоків', 'Виправте помилки й перевірте ще раз.', 'Текст змінився. Оновіть перегляд.', 'Опис', 'Примітка', 'Слова у пропуски', 'Нотатка викладача', 'Прихований текст', 'Нотатка', 'Підготуйте урок для SlovaSofi за побажаннями нижче. Поверніть лише текст уроку за правилами, без пояснень. Збережіть назви типів, не вигадуйте невідомі типи. Мову вмісту вказано в побажаннях.', 'Скопіюйте промпт до обраного ШІ й вставте його відповідь сюди. Можна написати урок вручну.'],
        en: ['Create from text', 'Lesson topic and requirements', 'For example: Slovak A1, fruit and vegetables, 8 activities', 'AI prompt', 'Copy prompt', 'Lesson text', 'Paste the AI response or write a lesson using the template.', 'Validate and preview', 'Add to current section', 'Example', 'Preview', 'Validate the text first. Existing activities will be preserved.', 'Copied', 'Line', 'Blocks', 'Fix the errors and validate again.', 'Text changed. Refresh the preview.', 'Description', 'Note', 'Words in gaps', 'Teacher note', 'Hidden text', 'Note', 'Prepare a SlovaSofi lesson using the requirements below. Return only lesson markup, without explanations. Keep the exact type names; do not invent unknown types. Follow the requested content language.', 'Copy the prompt into your chosen AI, then paste its response here. You can also write a lesson manually.'],
        sk: ['Vytvoriť z textu', 'Téma a požiadavky na lekciu', 'Napríklad: slovenčina A1, ovocie a zelenina, 8 úloh', 'Prompt pre AI', 'Kopírovať prompt', 'Text lekcie', 'Vložte odpoveď AI alebo napíšte lekciu podľa šablóny.', 'Overiť a zobraziť', 'Pridať do aktuálnej časti', 'Príklad', 'Náhľad', 'Najprv overte text. Existujúce úlohy zostanú zachované.', 'Skopírované', 'Riadok', 'Bloky', 'Opravte chyby a overte text znova.', 'Text sa zmenil. Obnovte náhľad.', 'Opis', 'Poznámka', 'Slová do medzier', 'Poznámka učiteľa', 'Skrytý text', 'Poznámka', 'Pripravte lekciu SlovaSofi podľa požiadaviek nižšie. Vráťte iba text lekcie podľa pravidiel, bez vysvetlení. Zachovajte presné názvy typov, nevymýšľajte nové typy. Jazyk obsahu je uvedený v požiadavkách.', 'Skopírujte prompt do zvolenej AI a vložte sem jej odpoveď. Lekciu môžete napísať aj ručne.'],
        kk: ['Мәтіннен жасау', 'Сабақ тақырыбы мен талаптар', 'Мысалы: словак тілі A1, жемістер мен көкөністер, 8 тапсырма', 'ЖИ промпты', 'Промптты көшіру', 'Сабақ мәтіні', 'ЖИ жауабын қойыңыз немесе үлгі бойынша сабақ жазыңыз.', 'Тексеру және қарау', 'Ағымдағы бөлімге қосу', 'Мысал', 'Алдын ала қарау', 'Алдымен мәтінді тексеріңіз. Бар тапсырмалар сақталады.', 'Көшірілді', 'Жол', 'Блоктар', 'Қателерді түзетіп, қайта тексеріңіз.', 'Мәтін өзгерді. Алдын ала қарауды жаңартыңыз.', 'Сипаттама', 'Ескертпе', 'Бос орындарға сөздер', 'Мұғалім ескертпесі', 'Жасырын мәтін', 'Ескертпе', 'Төмендегі талаптар бойынша SlovaSofi сабағын дайындаңыз. Тек ережелерге сай сабақ мәтінін қайтарыңыз, түсіндірме қоспаңыз. Түр атауларын сақтаңыз, жаңа түрлерді ойлап таппаңыз. Мазмұн тілі талаптарда көрсетілген.', 'Промптты таңдалған ЖИ-ге көшіріп, жауабын осында қойыңыз. Сабақты қолмен де жазуға болады.']
    };
    const errorCopy = {
        ru: { header: 'Блок должен начинаться с #Тип:', empty: 'Не найдено ни одного блока.', type: 'Неизвестный тип задания', body: 'Добавьте содержимое блока.', gaps: 'Пропуски задайте как [ответ]. Для [] и ___ нужны ответы — заполните их внутри скобок перед импортом.', dropdown: 'В каждой строке нужен один [верный/неверный] вариант с разными ответами.', choice: 'Нужны минимум два разных варианта; правильные отметьте *. Вопрос начните с ?.', boolean: 'Укажите утверждение / ответ. Метки в заголовке: | Правда / Неправда / Не сказано.', table: 'Разделяйте колонки через /; число ячеек в строках должно совпадать.', pair: 'Нужна пара: слово / перевод или слово — перевод.', duplicate: 'Правые части пар должны различаться.', words: 'Добавьте минимум два элемента.', columns: 'Нужны минимум две группы: название, слова, пустая строка между группами.', cards: 'Формат карточки: вопрос <ответ>.', angle: 'Проверьте парные < > вокруг дополнительного текста.', distractors: 'Лишние предложения (~) пока не поддерживаются в этом типе. Уберите их; лишние слова доступны в «Слова в пропуски».', metadata: 'Параметры после | не поддерживаются у этого типа.', url: 'Нужна ссылка http:// или https://.', size: 'Превышен размер текста или поля. Разделите урок на части.', limit: 'Допускается до 100 блоков и до 100 пунктов в блоке.' },
        en: { header: 'Start each block with #Type:', empty: 'No blocks found.', type: 'Unknown activity type', body: 'Add block content.', gaps: 'Use [answer]. Replace [] and ___ with bracketed answers before importing.', dropdown: 'Each line needs one [correct/wrong] gap with distinct options.', choice: 'Provide at least two distinct options; mark correct ones with *. Start the question with ?.', boolean: 'Use statement / answer. Header labels: | True / False / Not stated.', table: 'Separate columns with / and use the same number of cells in each row.', pair: 'Use word / translation or word — translation.', duplicate: 'Right-hand matching values must be distinct.', words: 'Provide at least two items.', columns: 'Provide at least two groups: category, words, then an empty line.', cards: 'Use question <answer>.', angle: 'Check the paired < > around additional text.', distractors: 'Extra sentences (~) are not supported for this activity. Remove them; word-bank activities support extra words.', metadata: 'This activity does not support parameters after |.', url: 'Provide an http:// or https:// link.', size: 'Text or field is too large. Split the lesson into parts.', limit: 'Use up to 100 blocks and 100 items per block.' }
    };
    const translatedErrors = {
        ua: ['Починайте блок з #Тип:', 'Блоків не знайдено.', 'Невідомий тип завдання', 'Додайте вміст блоку.', 'Використовуйте [відповідь]. Замініть [] та ___ на відповіді в дужках перед імпортом.', 'У кожному рядку потрібен один пропуск [правильно/неправильно] з різними варіантами.', 'Додайте щонайменше два різні варіанти; правильні позначте *. Питання почніть з ?.', 'Формат: твердження / відповідь. Мітки заголовка: | Правда / Неправда / Не сказано.', 'Розділяйте колонки через /; кількість клітинок у рядках має збігатися.', 'Формат пари: слово / переклад або слово — переклад.', 'Праві частини пар мають відрізнятися.', 'Додайте щонайменше два елементи.', 'Потрібні дві групи: назва, слова, порожній рядок між групами.', 'Формат картки: питання <відповідь>.', 'Перевірте парні < > навколо додаткового тексту.', 'Зайві речення (~) тут поки не підтримуються. Видаліть їх; зайві слова доступні в банку слів.', 'Цей тип не підтримує параметри після |.', 'Потрібне посилання http:// або https://.', 'Текст або поле завеликі. Поділіть урок на частини.', 'Дозволено до 100 блоків і до 100 пунктів у блоці.'],
        sk: ['Blok začnite pomocou #Typ:', 'Nenašli sa žiadne bloky.', 'Neznámy typ úlohy', 'Pridajte obsah bloku.', 'Použite [odpoveď]. Pred importom nahraďte [] a ___ odpoveďami v zátvorkách.', 'Každý riadok potrebuje jednu medzeru [správne/nesprávne] s rôznymi možnosťami.', 'Pridajte aspoň dve rôzne možnosti; správne označte *. Otázku začnite znakom ?.', 'Formát: tvrdenie / odpoveď. Popisy v hlavičke: | Pravda / Nepravda / Neuvedené.', 'Stĺpce oddeľte znakom /; počet buniek v riadkoch musí byť rovnaký.', 'Formát páru: slovo / preklad alebo slovo — preklad.', 'Pravé časti párov sa musia líšiť.', 'Pridajte aspoň dve položky.', 'Pridajte dve skupiny: názov, slová a prázdny riadok medzi skupinami.', 'Formát kartičky: otázka <odpoveď>.', 'Skontrolujte párové < > okolo doplnkového textu.', 'Nadbytočné vety (~) tu zatiaľ nie sú podporované. Odstráňte ich; banka slov podporuje nadbytočné slová.', 'Tento typ nepodporuje parametre za |.', 'Zadajte odkaz http:// alebo https://.', 'Text alebo pole je príliš veľké. Rozdeľte lekciu na časti.', 'Použite najviac 100 blokov a 100 položiek v bloku.'],
        kk: ['Блокты #Түр: арқылы бастаңыз.', 'Блоктар табылмады.', 'Белгісіз тапсырма түрі', 'Блок мазмұнын қосыңыз.', '[жауап] қолданыңыз. Импорт алдында [] және ___ орнына жақшадағы жауаптарды жазыңыз.', 'Әр жолда әртүрлі нұсқалары бар бір [дұрыс/қате] бос орын болуы керек.', 'Кемінде екі түрлі нұсқа қосыңыз; дұрыс нұсқаларды * белгісімен белгілеңіз. Сұрақты ? белгісінен бастаңыз.', 'Пішім: тұжырым / жауап. Тақырып белгілері: | Дұрыс / Бұрыс / Айтылмаған.', 'Бағандарды / арқылы бөліңіз; әр жолдағы ұяшық саны бірдей болуы керек.', 'Жұп пішімі: сөз / аударма немесе сөз — аударма.', 'Жұптардың оң жақтары әртүрлі болуы керек.', 'Кемінде екі элемент қосыңыз.', 'Екі топ қосыңыз: атауы, сөздер және топтар арасында бос жол.', 'Карточка пішімі: сұрақ <жауап>.', 'Қосымша мәтіннің айналасындағы < > жұбын тексеріңіз.', 'Бұл түр артық сөйлемдерді (~) әзірге қолдамайды. Оларды жойыңыз; сөздер банкі артық сөздерді қолдайды.', 'Бұл түр | белгісінен кейінгі параметрлерді қолдамайды.', 'http:// немесе https:// сілтемесін енгізіңіз.', 'Мәтін немесе өріс тым үлкен. Сабақты бөліктерге бөліңіз.', 'Ең көбі 100 блок және блокта 100 тармақ болуы мүмкін.']
    };
    Object.entries(translatedErrors).forEach(([language, values]) => {
        errorCopy[language] = Object.fromEntries(Object.keys(errorCopy.en).map((name, index) => [name, values[index]]));
    });
    const columnErrors={ru:'Запишите категорию и слова: Ovocie: [jablko/hruška]. Каждая категория — с новой строки.',ua:'Запишіть категорію та слова: Ovocie: [jablko/hruška]. Кожна категорія — з нового рядка.',en:'Use Category: [word1/word2], one category per line.',sk:'Použite Ovocie: [jablko/hruška], každú kategóriu na nový riadok.',kk:'Санат пен сөздерді жазыңыз: Ovocie: [jablko/hruška]. Әр санат жаңа жолда.'};
    Object.entries(columnErrors).forEach(([language,message])=>{errorCopy[language].columns=message;});
    const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
    const pdfCopy = {
        ru: { button: 'Загрузить PDF', hint: 'Файл до 10 МБ. ИИ перенесёт задания в текст ниже — проверьте их перед добавлением. Картинки и звук нужно прикрепить отдельно. Файл отправляется в сервис Claude.', wish: 'Что взять из файла', wishExample: 'Например: только страницы 1–5', reading: 'Читаю файл…', writing: 'Переношу задания…', cancel: 'Остановить', stopped: 'Остановлено.', done: 'Готово. Проверьте задания.', file: 'Не удалось прочитать файл. Нужен PDF без пароля.', size: 'Файл больше 10 МБ. Разделите его на части.', long: 'Файл слишком длинный, перенесена только часть. Укажите страницы и загрузите остальное.', not_configured: 'Импорт PDF ещё не подключён: администратору нужно добавить ключ Claude.', forbidden: 'Нет права редактировать уроки.', busy: 'Сервис занят. Попробуйте через минуту.', refused: 'ИИ отказался обрабатывать этот файл.', failed: 'Не получилось. Попробуйте ещё раз.' },
        ua: { button: 'Завантажити PDF', hint: 'Файл до 10 МБ. ШІ перенесе завдання в текст нижче — перевірте їх перед додаванням. Картинки та звук потрібно прикріпити окремо. Файл надсилається до сервісу Claude.', wish: 'Що взяти з файлу', wishExample: 'Наприклад: лише сторінки 1–5', reading: 'Читаю файл…', writing: 'Переношу завдання…', cancel: 'Зупинити', stopped: 'Зупинено.', done: 'Готово. Перевірте завдання.', file: 'Не вдалося прочитати файл. Потрібен PDF без пароля.', size: 'Файл більший за 10 МБ. Розділіть його на частини.', long: 'Файл задовгий, перенесено лише частину. Вкажіть сторінки й завантажте решту.', not_configured: 'Імпорт PDF ще не підключено: адміністратору потрібно додати ключ Claude.', forbidden: 'Немає права редагувати уроки.', busy: 'Сервіс зайнятий. Спробуйте за хвилину.', refused: 'ШІ відмовився обробляти цей файл.', failed: 'Не вийшло. Спробуйте ще раз.' },
        en: { button: 'Upload PDF', hint: 'Up to 10 MB. AI moves the activities into the text below; check them before adding. Attach pictures and audio separately. The file is sent to the Claude service.', wish: 'What to take from the file', wishExample: 'For example: pages 1–5 only', reading: 'Reading the file…', writing: 'Moving the activities…', cancel: 'Stop', stopped: 'Stopped.', done: 'Done. Check the activities.', file: 'The file could not be read. Use a PDF without a password.', size: 'The file is larger than 10 MB. Split it into parts.', long: 'The file is too long, so only part of it was moved. Name the pages and upload the rest.', not_configured: 'PDF import is not connected yet: an administrator has to add a Claude key.', forbidden: 'You cannot edit lessons.', busy: 'The service is busy. Try again in a minute.', refused: 'The AI declined to process this file.', failed: 'That did not work. Try again.' },
        sk: { button: 'Nahrať PDF', hint: 'Súbor do 10 MB. AI prenesie úlohy do textu nižšie — pred pridaním ich skontrolujte. Obrázky a zvuk treba pripojiť zvlášť. Súbor sa odošle do služby Claude.', wish: 'Čo prevziať zo súboru', wishExample: 'Napríklad: iba strany 1–5', reading: 'Čítam súbor…', writing: 'Prenášam úlohy…', cancel: 'Zastaviť', stopped: 'Zastavené.', done: 'Hotovo. Skontrolujte úlohy.', file: 'Súbor sa nepodarilo prečítať. Použite PDF bez hesla.', size: 'Súbor je väčší ako 10 MB. Rozdeľte ho na časti.', long: 'Súbor je príliš dlhý, prenesená je iba časť. Uveďte strany a nahrajte zvyšok.', not_configured: 'Import PDF ešte nie je pripojený: správca musí pridať kľúč Claude.', forbidden: 'Nemáte právo upravovať lekcie.', busy: 'Služba je vyťažená. Skúste to o minútu.', refused: 'AI odmietla spracovať tento súbor.', failed: 'Nepodarilo sa. Skúste to znova.' },
        kk: { button: 'PDF жүктеу', hint: 'Файл 10 МБ-қа дейін. ЖИ тапсырмаларды төмендегі мәтінге көшіреді — қоспас бұрын тексеріңіз. Суреттер мен дыбысты бөлек тіркеу керек. Файл Claude қызметіне жіберіледі.', wish: 'Файлдан не алу керек', wishExample: 'Мысалы: тек 1–5 беттер', reading: 'Файл оқылуда…', writing: 'Тапсырмалар көшірілуде…', cancel: 'Тоқтату', stopped: 'Тоқтатылды.', done: 'Дайын. Тапсырмаларды тексеріңіз.', file: 'Файл оқылмады. Құпиясөзсіз PDF керек.', size: 'Файл 10 МБ-тан үлкен. Оны бөліктерге бөліңіз.', long: 'Файл тым ұзын, тек бір бөлігі көшірілді. Беттерді көрсетіп, қалғанын жүктеңіз.', not_configured: 'PDF импорты әлі қосылмаған: әкімші Claude кілтін қосуы керек.', forbidden: 'Сабақтарды өңдеу құқығы жоқ.', busy: 'Қызмет бос емес. Бір минуттан кейін қайталаңыз.', refused: 'ЖИ бұл файлды өңдеуден бас тартты.', failed: 'Болмады. Қайталап көріңіз.' }
    };
    const pdfLimit = 10 * 1024 * 1024;
    function readBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
            reader.onerror = () => reject(Object.assign(new Error('file'), { code: 'file' }));
            reader.readAsDataURL(file);
        });
    }
    // The server sends "data: {…}" events: {wait}, {text}, then {done} or {error}.
    async function readEvents(response, onText) {
        const reader = response.body.getReader(), decoder = new TextDecoder();
        let buffer = '', finished = false;
        for (;;) {
            const { value, done } = await reader.read();
            buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
            const parts = buffer.split('\n\n');
            buffer = parts.pop();
            for (const part of parts) {
                if (!part.startsWith('data: ')) continue;
                const event = JSON.parse(part.slice(6));
                if (event.text) onText(event.text);
                if (event.error) throw Object.assign(new Error(event.error), { code: event.error });
                if (event.done) finished = true;
            }
            if (done) break;
        }
        // A cut connection must not look like a complete lesson.
        if (!finished) throw Object.assign(new Error('failed'), { code: 'failed' });
    }
    let draft = '', topic = '';
    function labels(language) { return copy[language] || copy.en; }
    function namesFor(language, types, translate) {
        const names = Object.fromEntries(types.map(type => [type.id, translate(type.nameKey)]));
        const text = labels(language);
        return { ...names, 'word-bank': text[19], 'teacher-note': text[20], 'hidden-text': text[21], note: text[22] };
    }
    function template(names) {
        return `#${names.text}: Téma lekcie\nDnes si precvičíme každodenné činnosti.\n\n#${names.vocabulary}: Nové slová\n+Základná slovná zásoba\n++Prečítaj si aj príklady.\njablko — яблоко <Jem jablko.\nJablko je sladké.>\nmrkva — морковь\n\n#${names['fill-blank']}: Doplň slová\nJa [bývam] v Bratislave.\nRáno [jem] raňajky.\n\n#${names['one-of-many']}: Vyber správny tvar\nOna [má/majú] knihu.\nMy [sme/je] doma.\n\n#${names['word-bank']}: Presuň slová\n~spí, píše\nJa [čítam] knihu.\nOna [má] jablko.\n\n#${names['multiple-choice']}: Vyber ovocie\n?Ktoré slová označujú ovocie?\n*jablko\n*hruška\nmrkva\n\n#${names['true-false']}: Pravda alebo nepravda | Pravda / Nepravda / Nevieme\nSlon je malý. / Nepravda\nStrom je vysoký. / Pravda\nPeter má psa. / Nevieme\n\n#${names.table}: Doplň tabuľku\nSloveso / Minulý čas\ngo / [went]\neat / [ate]\n\n#${names.match}: Spoj slová\njablko — яблоко\nmrkva — морковь\n\n#${names['drag-words']}: Zostav vety\nJa bývam v Bratislave. <Kde bývaš?>\nKaždý_deň čítam knihu. <Čo čítaš?>\n\n#${names['sentence-order']}: Zoraď vety\nRáno vstávam.\nRaňajkujem.\nIdem do školy.\n\n#${names.columns}: Roztrieď slová\nOvocie: [jablko/hru\u0161ka]\nZelenina: [mrkva/paradajka]\n\n#${names.flashcards}: Otázky a odpovede\nKde bývaš? [V Bratislave.]\nČo ješ? [Jablko.]\n\n#${names['open-answer']}: Opíš svoj deň\n+Napíš aspoň päť viet.\n++Použi slová zo slovníka.\n?Kedy vstávaš?\n?Čo robíš ráno?\n\n#${names['hidden-text']}: Odpovede\n=Ukázať vysvetlenie\nPo ja používame tvar bývam.\n\n#${names['teacher-note']}: Príprava\nPred cvičením zopakovať slovnú zásobu.\n\n#${names.note}: Zapamätaj si\nSloveso sa mení podľa osoby.`;
    }
    function prompt(language, names, requirements) {
        return `${labels(language)[23]}\n\n${requirements}\n\nFORMAT (exact type names are shown in the examples):\nEvery block starts with #Type: optional title. +text is the student description; ++text is a small helper note. A leading # inside content must be escaped as \\#. Use no Markdown fences.\nUse [answer] for gaps, one word or phrase without alternatives; no unanswered [] or ___. DropDown: one gap per line, first option correct. MultipleChoice: ?question, then one option per line, * before every correct option (including multiple correct answers). TrueFalse: header | label for true / label for false / optional third label; each line statement / label. Table: columns separated by /, answers in [brackets]; same number of columns on every line. Matching and vocabulary: word — translation, or word / translation. Vocabulary examples go in < >, may span lines. Unscramble: one sentence per line, optional <question>, underscores join words into one token. SortSentences: lines in correct order, no ~ distractors. ColumnSort: Category: [word1/word2], one category per line. Each slash-separated word becomes a separate draggable card. Legacy category headings followed by words with an empty line between groups are also supported. FlipCards: question [answer]. Legacy question <answer> is also supported. Writing: ?guiding question. Teacher notes are private; hidden text is visible to students and collapsed. Use only real http(s) links for media; never invent media URLs. Up to 100 blocks, 100 items per block. No unsupported flags after |.\n\nEXAMPLES (adapt content to requirements; do not repeat the examples unless requested):\n${template(names)}`;
    }
    function pdfPanel(text) {
        return `<section class="lesson-import-pdf"><div class="form-field"><label for="lessonImportPdfWish">${escape(text.wish)}</label><input id="lessonImportPdfWish" maxlength="2000" placeholder="${escape(text.wishExample)}"></div><input type="file" accept="application/pdf,.pdf" data-import-pdf-file hidden><button type="button" class="button secondary" data-import-pdf>${escape(text.button)}</button><button type="button" class="button secondary" data-import-pdf-stop hidden>${escape(text.cancel)}</button><p class="muted">${escape(text.hint)}</p><p data-import-pdf-status role="status"></p></section>`;
    }
    function bindPdf(hooks, modal, source, names, text, invalidate) {
        const button = modal.querySelector('[data-import-pdf]'), input = modal.querySelector('[data-import-pdf-file]');
        const stop = modal.querySelector('[data-import-pdf-stop]'), status = modal.querySelector('[data-import-pdf-status]');
        let request = null;
        const say = message => { status.textContent = message; };
        button.addEventListener('click', () => input.click());
        stop.addEventListener('click', () => request?.abort());
        input.addEventListener('change', async () => {
            const file = input.files[0];
            input.value = '';
            if (!file || request) return;
            if (file.size > pdfLimit) { say(text.size); return; }
            const before = source.value.trim() ? `${source.value.trimEnd()}\n\n` : '';
            const current = request = new AbortController();
            let received = '', drawn = 0;
            const show = () => { source.value = before + received; source.scrollTop = source.scrollHeight; };
            button.disabled = true; stop.hidden = false; source.readOnly = true; say(text.reading);
            try {
                const pdf = await readBase64(file);
                const response = await hooks.requestPdf({ pdf, names, language: hooks.language, topic: modal.querySelector('#lessonImportPdfWish').value }, current.signal);
                await readEvents(response, chunk => {
                    // The window was closed: stop paying for text nobody will see.
                    if (!source.isConnected) { current.abort(); return; }
                    received += chunk; say(text.writing);
                    if (Date.now() - drawn > 150) { drawn = Date.now(); show(); }
                });
                say(text.done);
            } catch (error) {
                say(current.signal.aborted ? text.stopped : text[error.code] || text.failed);
            }
            request = null;
            button.disabled = false; stop.hidden = true; source.readOnly = false;
            if (!received || !source.isConnected) return;
            show(); invalidate();
            modal.querySelector('[data-import-check]').click();
        });
    }
    function open(hooks) {
        const text = labels(hooks.language), names = namesFor(hooks.language, hooks.types, hooks.translate);
        const aliases = Object.fromEntries(Object.entries(names).map(([type, name]) => [name, type]));
        const grammar = prompt(hooks.language, names, topic), pdfText = pdfCopy[hooks.language] || pdfCopy.en;
        hooks.openModal(`${hooks.header(text[0])}<p>${escape(text[24])}</p><details class="lesson-import-prompt"><summary>${escape(text[3])}</summary><div class="form-field"><label for="lessonImportTopic">${escape(text[1])}</label><input id="lessonImportTopic" value="${escape(topic)}" placeholder="${escape(text[2])}" maxlength="2000"></div><textarea id="lessonImportPrompt" readonly aria-label="${escape(text[3])}">${escape(grammar)}</textarea><button type="button" class="button secondary small" data-copy-import-prompt>${escape(text[4])}</button><span data-import-copy-status role="status"></span></details>${hooks.requestPdf ? pdfPanel(pdfText) : ''}<div class="lesson-import-layout"><div class="form-field"><label for="lessonImportSource">${escape(text[5])}</label><textarea id="lessonImportSource" maxlength="200000" spellcheck="false" placeholder="${escape(text[6])}">${escape(draft)}</textarea><div class="modal-actions"><button type="button" class="button secondary small" data-import-example ${draft.trim() ? 'disabled' : ''}>${escape(text[9])}</button><button type="button" class="button small" data-import-check>${escape(text[7])}</button></div></div><div><h3>${escape(text[10])}</h3><p data-import-status role="status">${escape(text[11])}</p><div data-import-errors></div><div class="lesson-import-preview" data-import-preview></div></div></div><div class="modal-actions"><button type="button" class="button" data-import-append disabled>${escape(text[8])}</button></div>`, true);
        const modal = hooks.modal, source = modal.querySelector('#lessonImportSource'), append = modal.querySelector('[data-import-append]');
        const parse = () => root.SlovaLessonImport.parse(source.value, { aliases, titles: names });
        let validated = null, validatedSource = '';
        const invalidate = () => {
            draft = source.value; validated = null; append.disabled = true;
            modal.querySelector('[data-import-status]').textContent = text[16];
            modal.querySelector('[data-import-preview]').replaceChildren();
            modal.querySelector('[data-import-errors]').replaceChildren();
            modal.querySelector('[data-import-example]').disabled = Boolean(draft.trim());
        };
        source.addEventListener('input', invalidate);
        if (hooks.requestPdf) bindPdf(hooks, modal, source, names, pdfText, invalidate);
        modal.querySelector('#lessonImportTopic').addEventListener('input', event => {
            topic = event.target.value;
            modal.querySelector('#lessonImportPrompt').value = prompt(hooks.language, names, topic);
        });
        modal.querySelector('[data-copy-import-prompt]').addEventListener('click', async () => {
            const field = modal.querySelector('#lessonImportPrompt');
            try { await navigator.clipboard.writeText(field.value); modal.querySelector('[data-import-copy-status]').textContent = text[12]; }
            catch { field.focus(); field.select(); modal.querySelector('[data-import-copy-status]').textContent = 'Ctrl+C / ⌘C'; }
        });
        modal.querySelector('[data-import-example]').addEventListener('click', () => { if (source.value.trim()) return; source.value = template(names); invalidate(); });
        modal.querySelector('[data-import-check]').addEventListener('click', () => {
            const result = parse();
            const messages = errorCopy[hooks.language] || errorCopy.en;
            modal.querySelector('[data-import-errors]').innerHTML = result.errors.map(error => `<p class="lesson-readiness-warning">${escape(text[13])} ${error.line}: ${escape(messages[error.code] || messages.body)}${error.detail ? ` (${escape(error.detail)})` : ''}</p>`).join('');
            modal.querySelector('[data-import-status]').textContent = result.errors.length ? text[15] : `${text[14]}: ${result.activities.length}`;
            modal.querySelector('[data-import-preview]').innerHTML = result.activities.map((activity, index) => hooks.preview(activity, index)).join('');
            hooks.enhance?.(modal.querySelector('[data-import-preview]'));
            validated = result.errors.length ? null : result.activities;
            validatedSource = source.value; append.disabled = !validated?.length;
        });
        append.addEventListener('click', () => {
            if (!validated?.length || source.value !== validatedSource) return;
            append.disabled = true;
            hooks.append(validated); draft = '';
        });
    }
    root.SlovaLessonImportUI = { open, labels, namesFor, template, prompt, readEvents, pdfCopy };
})(typeof window !== 'undefined' ? window : globalThis);
