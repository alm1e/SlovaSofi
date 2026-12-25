(() => {
    // Fill these in once the school has confirmed them. An empty value is shown as a marked gap.
    const school = { name: "SlovaSofi (Sofiia Bodnarchuk)", id: "57483604", address: "Fialová 4072/7, 851 07 Bratislava-Petržalka", register: "Živnostenský register: Okresný úrad Bratislava, č. 110-363836", email: "slovasofi@gmail.com", retention: { ua: "30 днів", ru: "30 дней", en: "30 days", sk: "30 dní", kk: "30 күн" } };
    // Set to true, and remove noindex from privacy.html, once a lawyer has checked the text.
    const approved = false;

    const texts = {
        ua: {
            title: "Конфіденційність", back: "Повернутися на головну",
            draft: "Це чернетка. Текст ще потрібно перевірити з юристом.",
            gaps: { name: "назва школи", id: "IČO", address: "адреса", email: "e-mail для питань", retention: "термін" },
            sections: [
                ["Хто відповідає за ваші дані", "{name}, IČO: {id}, {address}. {register}. З питань про дані пишіть на {email}."],
                ["Які дані ми зберігаємо", ["ім'я та електронну пошту, а також телефон, якщо він вказаний у профілі;", "ваші класи, уроки, відповіді, результати та коментарі вчителя;", "записи голосу, якщо ви виконуєте завдання на вимову;", "час дій у кабінеті, наприклад коли надіслано відповідь.", "Пароль зберігається лише в зашифрованому вигляді, школа його не бачить."]],
                ["Навіщо вони потрібні", "Щоб проводити заняття, перевіряти завдання й показувати ваш прогрес, тобто виконувати домовленість про навчання. Також для безпеки сайту. Ми не продаємо дані та не показуємо рекламу."],
                ["Хто їх бачить", ["ваші вчителі та адміністратори школи;", "Supabase: база даних і файли, сервер у Ірландії (ЄС);", "GitHub: розміщення сайту;", "Google: надсилання листів через Gmail, а також відео YouTube і файли Google Drive, коли ви відкриваєте їх в уроці;", "jsDelivr і Cloudflare: завантаження оформлення та програм сайту.", "Ці компанії отримують лише те, що потрібно для їхньої роботи, зокрема вашу IP-адресу. Деякі з них розташовані у США."]],
                ["Як довго ми зберігаємо дані", "Доступ до уроків закривається одразу після завершення навчання. Дані зберігаємо, поки ви навчаєтеся, і ще {retention} після завершення. Потім дані видаляються, якщо закон не вимагає зберігати їх довше."],
                ["Що зберігається у вашому браузері", "Мова, тема, вхід до кабінету, чернетки відповідей і ваш словник. Рекламних cookies немає. YouTube може зберігати власні дані, коли ви вмикаєте відео."],
                ["Діти до 16 років", "Якщо учневі менше 16 років, про навчання та дані домовляються батьки або законні представники."],
                ["Ваші права", ["дізнатися, які дані про вас є, та отримати їх копію;", "виправити або видалити дані;", "обмежити їх використання або заперечити проти нього.", "Напишіть на {email}. Ви також можете поскаржитися до словацького Úrad na ochranu osobných údajov: dataprotection.gov.sk."]]
            ]
        },
        ru: {
            title: "Конфиденциальность", back: "Вернуться на главную",
            draft: "Это черновик. Текст ещё нужно проверить с юристом.",
            gaps: { name: "название школы", id: "IČO", address: "адрес", email: "e-mail для вопросов", retention: "срок" },
            sections: [
                ["Кто отвечает за ваши данные", "{name}, IČO: {id}, {address}. {register}. По вопросам о данных пишите на {email}."],
                ["Какие данные мы храним", ["имя и электронную почту, а также телефон, если он указан в профиле;", "ваши классы, уроки, ответы, результаты и комментарии учителя;", "записи голоса, если вы выполняете задания на произношение;", "время действий в кабинете, например когда отправлен ответ.", "Пароль хранится только в зашифрованном виде, школа его не видит."]],
                ["Зачем они нужны", "Чтобы проводить занятия, проверять задания и показывать ваш прогресс, то есть выполнять договорённость об обучении. Также для безопасности сайта. Мы не продаём данные и не показываем рекламу."],
                ["Кто их видит", ["ваши учителя и администраторы школы;", "Supabase: база данных и файлы, сервер в Ирландии (ЕС);", "GitHub: размещение сайта;", "Google: отправка писем через Gmail, а также видео YouTube и файлы Google Drive, когда вы открываете их в уроке;", "jsDelivr и Cloudflare: загрузка оформления и программ сайта.", "Эти компании получают только то, что нужно для их работы, в том числе ваш IP-адрес. Некоторые из них находятся в США."]],
                ["Как долго мы храним данные", "Доступ к урокам закрывается сразу после окончания обучения. Данные храним, пока вы учитесь, и ещё {retention} после окончания. Потом данные удаляются, если закон не требует хранить их дольше."],
                ["Что хранится в вашем браузере", "Язык, тема, вход в кабинет, черновики ответов и ваш словарь. Рекламных cookies нет. YouTube может сохранять свои данные, когда вы включаете видео."],
                ["Дети до 16 лет", "Если ученику меньше 16 лет, об обучении и данных договариваются родители или законные представители."],
                ["Ваши права", ["узнать, какие данные о вас есть, и получить их копию;", "исправить или удалить данные;", "ограничить их использование или возразить против него.", "Напишите на {email}. Вы также можете пожаловаться в словацкое ведомство Úrad na ochranu osobných údajov: dataprotection.gov.sk."]]
            ]
        },
        en: {
            title: "Privacy", back: "Back to home",
            draft: "This is a draft. The text still needs to be checked by a lawyer.",
            gaps: { name: "school name", id: "IČO", address: "address", email: "email for questions", retention: "period" },
            sections: [
                ["Who is responsible for your data", "{name}, IČO: {id}, {address}. {register}. For questions about your data, write to {email}."],
                ["What we store", ["your name and email address, and your phone number if it is in your profile;", "your classes, lessons, answers, results and teacher comments;", "voice recordings, if you do pronunciation tasks;", "the time of actions in your account, such as when an answer was sent.", "Your password is stored only in encrypted form. The school cannot see it."]],
                ["Why we need it", "To teach you, check your work and show your progress, which is what we agreed to do for you. Also to keep the site secure. We do not sell data or show advertising."],
                ["Who can see it", ["your teachers and the school administrators;", "Supabase: database and files, on a server in Ireland (EU);", "GitHub: hosting of the site;", "Google: sending emails through Gmail, and YouTube videos or Google Drive files when you open them in a lesson;", "jsDelivr and Cloudflare: loading the site's styles and programs.", "These companies receive only what they need to do their work, including your IP address. Some of them are in the USA."]],
                ["How long we keep it", "Access to lessons closes as soon as you finish studying. We keep your data while you are studying and for {retention} after you finish. The data is then deleted, unless the law requires us to keep it longer."],
                ["What is stored in your browser", "Your language, theme, sign-in, draft answers and vocabulary. There are no advertising cookies. YouTube may store its own data when you play a video."],
                ["Children under 16", "If a student is under 16, a parent or legal guardian makes the agreement about lessons and data."],
                ["Your rights", ["find out what data we have about you and get a copy;", "have it corrected or deleted;", "limit its use or object to it.", "Write to {email}. You can also complain to the Slovak data protection office, Úrad na ochranu osobných údajov: dataprotection.gov.sk."]]
            ]
        },
        sk: {
            title: "Ochrana osobných údajov", back: "Späť na hlavnú stránku",
            draft: "Toto je návrh. Text treba dať skontrolovať právnikovi.",
            gaps: { name: "názov školy", id: "IČO", address: "adresa", email: "e-mail pre otázky", retention: "doba" },
            sections: [
                ["Kto zodpovedá za vaše údaje", "{name}, IČO: {id}, {address}. {register}. S otázkami o údajoch píšte na {email}."],
                ["Aké údaje uchovávame", ["meno a e-mail a tiež telefón, ak je uvedený v profile;", "vaše triedy, lekcie, odpovede, výsledky a komentáre učiteľa;", "hlasové nahrávky, ak robíte úlohy na výslovnosť;", "čas úkonov v účte, napríklad kedy bola odoslaná odpoveď.", "Heslo je uložené iba v zašifrovanej podobe, škola ho nevidí."]],
                ["Prečo ich potrebujeme", "Aby sme mohli viesť hodiny, kontrolovať úlohy a ukazovať váš pokrok, teda plniť dohodu o výučbe. Tiež pre bezpečnosť stránky. Údaje nepredávame a nezobrazujeme reklamu."],
                ["Kto ich vidí", ["vaši učitelia a správcovia školy;", "Supabase: databáza a súbory, server v Írsku (EÚ);", "GitHub: hosting stránky;", "Google: posielanie e-mailov cez Gmail a tiež videá YouTube a súbory Google Drive, keď ich otvoríte v lekcii;", "jsDelivr a Cloudflare: načítanie vzhľadu a programov stránky.", "Tieto firmy dostávajú iba to, čo potrebujú na svoju prácu, vrátane vašej IP adresy. Niektoré z nich sídlia v USA."]],
                ["Ako dlho údaje uchovávame", "Prístup k lekciám sa zatvorí hneď po skončení výučby. Údaje uchovávame, kým sa učíte, a ešte {retention} po skončení. Potom sa údaje vymažú, ak zákon nevyžaduje dlhšie uchovávanie."],
                ["Čo sa ukladá vo vašom prehliadači", "Jazyk, téma, prihlásenie, koncepty odpovedí a váš slovník. Reklamné cookies nepoužívame. YouTube môže ukladať vlastné údaje, keď spustíte video."],
                ["Deti do 16 rokov", "Ak má žiak menej ako 16 rokov, na výučbe a údajoch sa dohodnú rodičia alebo zákonní zástupcovia."],
                ["Vaše práva", ["zistiť, aké údaje o vás máme, a získať ich kópiu;", "dať údaje opraviť alebo vymazať;", "obmedziť ich používanie alebo proti nemu namietať.", "Napíšte na {email}. Môžete sa tiež sťažovať na Úrad na ochranu osobných údajov: dataprotection.gov.sk."]]
            ]
        },
        kk: {
            title: "Құпиялылық", back: "Басты бетке оралу",
            draft: "Бұл — жоба. Мәтінді әлі заңгерге тексерту керек.",
            gaps: { name: "мектеп атауы", id: "IČO", address: "мекенжай", email: "сұрақтарға арналған e-mail", retention: "мерзім" },
            sections: [
                ["Деректеріңізге кім жауапты", "{name}, IČO: {id}, {address}. {register}. Деректер туралы сұрақтарды {email} мекенжайына жазыңыз."],
                ["Қандай деректерді сақтаймыз", ["атыңыз бен электрондық поштаңыз, профильде көрсетілсе, телефоныңыз;", "сыныптарыңыз, сабақтарыңыз, жауаптарыңыз, нәтижелеріңіз және мұғалімнің пікірлері;", "айтылым тапсырмаларын орындасаңыз, дауыс жазбалары;", "кабинеттегі әрекеттер уақыты, мысалы, жауап қашан жіберілгені.", "Құпиясөз тек шифрланған түрде сақталады, мектеп оны көрмейді."]],
                ["Олар не үшін керек", "Сабақ өткізу, тапсырмаларды тексеру және үлгеріміңізді көрсету, яғни оқу туралы келісімді орындау үшін. Сондай-ақ сайт қауіпсіздігі үшін. Біз деректерді сатпаймыз және жарнама көрсетпейміз."],
                ["Оларды кім көреді", ["мұғалімдеріңіз бен мектеп әкімшілері;", "Supabase: дерекқор мен файлдар, сервері Ирландияда (ЕО);", "GitHub: сайтты орналастыру;", "Google: Gmail арқылы хат жіберу, сондай-ақ сабақта ашқан YouTube бейнелері мен Google Drive файлдары;", "jsDelivr және Cloudflare: сайттың безендірілуі мен бағдарламаларын жүктеу.", "Бұл компаниялар жұмысына қажет деректерді ғана, соның ішінде IP мекенжайыңызды алады. Кейбірі АҚШ-та орналасқан."]],
                ["Деректерді қанша уақыт сақтаймыз", "Оқу аяқталған бойда сабақтарға кіру жабылады. Деректерді оқып жүрген кезіңізде және оқу аяқталғаннан кейін тағы {retention} сақтаймыз. Заң ұзағырақ сақтауды талап етпесе, кейін деректер жойылады."],
                ["Браузеріңізде не сақталады", "Тіл, тақырып, кабинетке кіру, жауап жобалары және сөздігіңіз. Жарнамалық cookies жоқ. Бейнені қосқанда YouTube өз деректерін сақтауы мүмкін."],
                ["16 жасқа толмаған балалар", "Оқушы 16 жасқа толмаса, оқу мен деректер туралы ата-анасы немесе заңды өкілдері келіседі."],
                ["Сіздің құқықтарыңыз", ["өзіңіз туралы қандай деректер бар екенін білу және көшірмесін алу;", "деректерді түзету немесе жою;", "олардың пайдаланылуын шектеу немесе оған қарсы болу.", "{email} мекенжайына жазыңыз. Словакияның Úrad na ochranu osobných údajov мекемесіне де шағымдана аласыз: dataprotection.gov.sk."]]
            ]
        }
    };

    const valueOf = (key, lang) => key === "retention" ? school.retention[lang] : school[key];

    function fill(element, value, lang) {
        value.split(/\{(\w+)\}/).forEach((part, index) => {
            if (index % 2 === 0) { element.append(part); return; }
            const known = valueOf(part, lang);
            if (known) { element.append(known); return; }
            const gap = document.createElement("mark");
            gap.textContent = `[${texts[lang].gaps[part]}]`;
            element.append(gap);
        });
        return element;
    }

    function show(lang) {
        const copy = texts[lang];
        document.title = `${copy.title} | SlovaSofi`;
        document.getElementById("privacyTitle").textContent = copy.title;
        document.getElementById("privacyBack").textContent = copy.back;
        const draft = document.getElementById("privacyDraft");
        draft.textContent = copy.draft;
        draft.hidden = approved && Object.keys(copy.gaps).every((key) => valueOf(key, lang));
        document.getElementById("privacyText").replaceChildren(...copy.sections.flatMap(([heading, body]) => {
            const title = document.createElement("h2");
            title.textContent = heading;
            if (!Array.isArray(body)) return [title, fill(document.createElement("p"), body, lang)];
            // Items that end with a semicolon form the list, up to the first full stop; the rest is a note.
            const last = body.findLastIndex((item) => item.endsWith(";")) + 1;
            const list = document.createElement("ul");
            list.append(...body.slice(0, last + 1).map((item) => fill(document.createElement("li"), item, lang)));
            return [title, list, ...body.slice(last + 1).map((item) => fill(document.createElement("p"), item, lang))];
        }));
        document.querySelectorAll(".btn-lang-item[data-lang]").forEach((button) => {
            const selected = button.dataset.lang === lang;
            button.classList.toggle("active", selected);
            button.setAttribute("aria-pressed", String(selected));
        });
        document.documentElement.lang = lang === "ua" ? "uk" : lang;
        try { localStorage.setItem("siteLanguage", lang); } catch { /* The selected language still applies to this page. */ }
    }

    document.querySelectorAll(".btn-lang-item[data-lang]").forEach((button) => button.addEventListener("click", () => show(button.dataset.lang)));
    let saved;
    try { saved = localStorage.getItem("siteLanguage"); } catch { /* The default remains available. */ }
    show(Object.hasOwn(texts, saved) ? saved : "ua");
})();
