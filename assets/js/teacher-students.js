// "Students" page of the staff cabinet: the list with filters, the student card and the add-a-student window.
// The database decides who is visible: a director never receives personal students, so nothing here has to hide them.
let studentFilter = "all";
let studentSort = "name";

const studentsCopy = {
    ua: {
        add: "+ Додати учня", all: "Усі", noClass: "Без класу", sort: "Сортування", byName: "За ім’ям", byDate: "Спочатку нові", description: "Натисніть на учня, щоб побачити його дані та прогрес.",
        personal: "Особистий", waiting: "Чекає на реєстрацію", expired: "Посилання застаріло", noAccess: "Немає доступу до сайту", giveAccess: "Надати доступ", archived: "архів",
        addTitle: "Додати учня", accessTitle: "Доступ для учня", name: "Ім’я учня", classLabel: "Клас", later: "Без класу, додам пізніше", owner: "Чий це учень", choose: "Виберіть", ownerSchool: "Школи SlovaSofi", ownerPersonal: "Особистий учень", teacher: "Викладач",
        personalHint: "Директор не побачить цього учня.", how: "Як запросити", byLink: "Посилання", byLinkHint: "Ви надішлете його самі, наприклад у Telegram", byEmail: "Лист на пошту", byEmailHint: "Учень отримає лист від SlovaSofi", email: "Пошта учня",
        formHint: "Учень відкриє форму, напише своє ім’я та придумає пароль. Ви пароль не побачите.", createLink: "Створити посилання", sendEmail: "Надіслати лист", linkTitle: "Посилання готове", linkText: "Надішліть його учню: {name}. Воно діє до {date} і лише для однієї реєстрації.", linkAgain: "Скопіюйте зараз: пізніше можна буде лише створити нове.", copy: "Копіювати", copied: "Скопійовано", copyFailed: "Виділіть посилання та скопіюйте його вручну.", done: "Готово",
        emailSent: "Лист надіслано.", profile: "Картка учня", mail: "Пошта", added: "Додано", lastVisit: "Останній вхід", never: "Ще не заходив(-ла)", belongs: "Чий учень", access: "Доступ до сайту", accessNone: "Учень записаний лише за ім’ям. Щоб він зміг увійти, надішліть запрошення.", accessWaiting: "Запрошення надіслано, але учень ще не створив пароль.", accessExpired: "Термін посилання минув. Створіть нове.",
        newLink: "Нове посилання", cancelInvite: "Скасувати запрошення", cancelled: "Запрошення скасовано.", classes: "Класи", noClasses: "Учень поки не в класі.", openClass: "Відкрити клас", progress: "Завершено уроків: {done} із {total}", noLessons: "Уроків ще не призначено", lessons: "Уроки", lessonDone: "Завершено", lessonStarted: "Почато", lessonNew: "Не розпочато", progressError: "Не вдалося завантажити прогрес.", addToClass: "Додати до класу", pickClass: "Виберіть клас", newClassHint: "Учнів додасте одразу після створення класу.", editClassHint: "Нових учнів додавайте кнопкою «+ Учень» на картці класу.",
        EMAIL_EXISTS: "З цією поштою вже є обліковий запис. Додайте учня «Із бази учнів» або попросіть адміністратора.", NAME_TAKEN: "Учень із таким ім’ям уже є в класі. Додайте прізвище.", ALREADY_IN_CLASS: "Цей учень уже в класі.", BAD_EMAIL: "Перевірте адресу пошти.", BAD_NAME: "Введіть ім’я учня.", EMAIL_LIMIT: "Надіслано забагато листів. Спробуйте пізніше або створіть посилання.", EMAIL_FAILED: "Не вдалося надіслати лист. Створіть посилання.", PRIVATE_STUDENT: "Особистого учня можна додати лише до особистого класу його викладача.", NOT_FOUND: "Дані змінилися. Оновіть сторінку.", failed: "Не вдалося виконати дію. Спробуйте ще раз."
    },
    ru: {
        add: "+ Добавить ученика", all: "Все", noClass: "Без класса", sort: "Сортировка", byName: "По имени", byDate: "Сначала новые", description: "Нажмите на ученика, чтобы увидеть его данные и прогресс.",
        personal: "Личный", waiting: "Ждёт регистрации", expired: "Ссылка устарела", noAccess: "Нет доступа к сайту", giveAccess: "Дать доступ", archived: "архив",
        addTitle: "Добавить ученика", accessTitle: "Доступ для ученика", name: "Имя ученика", classLabel: "Класс", later: "Без класса, добавлю позже", owner: "Чей это ученик", choose: "Выберите", ownerSchool: "Школы SlovaSofi", ownerPersonal: "Личный ученик", teacher: "Преподаватель",
        personalHint: "Директор не увидит этого ученика.", how: "Как пригласить", byLink: "Ссылка", byLinkHint: "Вы отправите её сами, например в Telegram", byEmail: "Письмо на почту", byEmailHint: "Ученик получит письмо от SlovaSofi", email: "Почта ученика",
        formHint: "Ученик откроет форму, напишет своё имя и придумает пароль. Вы пароль не увидите.", createLink: "Создать ссылку", sendEmail: "Отправить письмо", linkTitle: "Ссылка готова", linkText: "Отправьте её ученику: {name}. Она действует до {date} и только для одной регистрации.", linkAgain: "Скопируйте сейчас: позже можно будет только создать новую.", copy: "Копировать", copied: "Скопировано", copyFailed: "Выделите ссылку и скопируйте её вручную.", done: "Готово",
        emailSent: "Письмо отправлено.", profile: "Карточка ученика", mail: "Почта", added: "Добавлен(а)", lastVisit: "Последний вход", never: "Ещё не заходил(а)", belongs: "Чей ученик", access: "Доступ к сайту", accessNone: "Ученик записан только по имени. Чтобы он смог войти, отправьте приглашение.", accessWaiting: "Приглашение отправлено, но ученик ещё не создал пароль.", accessExpired: "Срок ссылки истёк. Создайте новую.",
        newLink: "Новая ссылка", cancelInvite: "Отменить приглашение", cancelled: "Приглашение отменено.", classes: "Классы", noClasses: "Ученик пока не в классе.", openClass: "Открыть класс", progress: "Завершено уроков: {done} из {total}", noLessons: "Уроки ещё не назначены", lessons: "Уроки", lessonDone: "Завершён", lessonStarted: "Начат", lessonNew: "Не начат", progressError: "Не удалось загрузить прогресс.", addToClass: "Добавить в класс", pickClass: "Выберите класс", newClassHint: "Учеников добавите сразу после создания класса.", editClassHint: "Новых учеников добавляйте кнопкой «+ Ученик» на карточке класса.",
        EMAIL_EXISTS: "С этой почтой уже есть аккаунт. Добавьте ученика «Из базы учеников» или попросите администратора.", NAME_TAKEN: "Ученик с таким именем уже есть в классе. Добавьте фамилию.", ALREADY_IN_CLASS: "Этот ученик уже в классе.", BAD_EMAIL: "Проверьте адрес почты.", BAD_NAME: "Введите имя ученика.", EMAIL_LIMIT: "Отправлено слишком много писем. Попробуйте позже или создайте ссылку.", EMAIL_FAILED: "Не удалось отправить письмо. Создайте ссылку.", PRIVATE_STUDENT: "Личного ученика можно добавить только в личный класс его преподавателя.", NOT_FOUND: "Данные изменились. Обновите страницу.", failed: "Не удалось выполнить действие. Попробуйте ещё раз."
    },
    en: {
        add: "+ Add student", all: "All", noClass: "No class", sort: "Sort", byName: "By name", byDate: "Newest first", description: "Select a student to see their details and progress.",
        personal: "Personal", waiting: "Waiting to register", expired: "Link expired", noAccess: "No access to the site", giveAccess: "Give access", archived: "archived",
        addTitle: "Add a student", accessTitle: "Access for the student", name: "Student name", classLabel: "Class", later: "No class, I will add it later", owner: "Whose student is this", choose: "Choose", ownerSchool: "SlovaSofi school", ownerPersonal: "Personal student", teacher: "Teacher",
        personalHint: "The director will not see this student.", how: "How to invite", byLink: "Link", byLinkHint: "You send it yourself, for example in Telegram", byEmail: "E-mail", byEmailHint: "The student gets an e-mail from SlovaSofi", email: "Student e-mail",
        formHint: "The student opens a form, enters their name and chooses a password. You will not see the password.", createLink: "Create link", sendEmail: "Send e-mail", linkTitle: "The link is ready", linkText: "Send it to the student: {name}. It works until {date}, for one registration only.", linkAgain: "Copy it now: later you can only create a new one.", copy: "Copy", copied: "Copied", copyFailed: "Select the link and copy it manually.", done: "Done",
        emailSent: "E-mail sent.", profile: "Student card", mail: "E-mail", added: "Added", lastVisit: "Last sign-in", never: "Not signed in yet", belongs: "Whose student", access: "Access to the site", accessNone: "Only the student's name is saved. Send an invitation so they can sign in.", accessWaiting: "The invitation was sent, but the student has not created a password yet.", accessExpired: "The link has expired. Create a new one.",
        newLink: "New link", cancelInvite: "Cancel invitation", cancelled: "Invitation cancelled.", classes: "Classes", noClasses: "The student is not in a class yet.", openClass: "Open class", progress: "Lessons completed: {done} of {total}", noLessons: "No lessons assigned yet", lessons: "Lessons", lessonDone: "Completed", lessonStarted: "Started", lessonNew: "Not started", progressError: "Could not load the progress.", addToClass: "Add to class", pickClass: "Choose a class", newClassHint: "You will add students right after creating the class.", editClassHint: "Add new students with the “+ Student” button on the class card.",
        EMAIL_EXISTS: "This e-mail already has an account. Add the student “From student directory” or ask the administrator.", NAME_TAKEN: "The class already has a student with this name. Add a surname.", ALREADY_IN_CLASS: "This student is already in the class.", BAD_EMAIL: "Check the e-mail address.", BAD_NAME: "Enter the student's name.", EMAIL_LIMIT: "Too many e-mails were sent. Try later or create a link.", EMAIL_FAILED: "The e-mail could not be sent. Create a link instead.", PRIVATE_STUDENT: "A personal student can only join a personal class of their teacher.", NOT_FOUND: "The data has changed. Refresh the page.", failed: "The action failed. Please try again."
    },
    sk: {
        add: "+ Pridať žiaka", all: "Všetci", noClass: "Bez triedy", sort: "Zoradenie", byName: "Podľa mena", byDate: "Najnovší prví", description: "Kliknite na žiaka a uvidíte jeho údaje a pokrok.",
        personal: "Súkromný", waiting: "Čaká na registráciu", expired: "Odkaz vypršal", noAccess: "Bez prístupu na stránku", giveAccess: "Dať prístup", archived: "archív",
        addTitle: "Pridať žiaka", accessTitle: "Prístup pre žiaka", name: "Meno žiaka", classLabel: "Trieda", later: "Bez triedy, pridám neskôr", owner: "Čí je to žiak", choose: "Vyberte", ownerSchool: "Školy SlovaSofi", ownerPersonal: "Súkromný žiak", teacher: "Učiteľ",
        personalHint: "Riaditeľ tohto žiaka neuvidí.", how: "Ako pozvať", byLink: "Odkaz", byLinkHint: "Pošlete ho sami, napríklad cez Telegram", byEmail: "E-mail", byEmailHint: "Žiak dostane e-mail od SlovaSofi", email: "E-mail žiaka",
        formHint: "Žiak otvorí formulár, napíše svoje meno a vymyslí si heslo. Heslo neuvidíte.", createLink: "Vytvoriť odkaz", sendEmail: "Poslať e-mail", linkTitle: "Odkaz je pripravený", linkText: "Pošlite ho žiakovi: {name}. Platí do {date} a len na jednu registráciu.", linkAgain: "Skopírujte ho teraz: neskôr sa dá vytvoriť už len nový.", copy: "Kopírovať", copied: "Skopírované", copyFailed: "Označte odkaz a skopírujte ho ručne.", done: "Hotovo",
        emailSent: "E-mail bol odoslaný.", profile: "Karta žiaka", mail: "E-mail", added: "Pridaný", lastVisit: "Posledné prihlásenie", never: "Zatiaľ sa neprihlásil(a)", belongs: "Čí žiak", access: "Prístup na stránku", accessNone: "Žiak je zapísaný len menom. Aby sa mohol prihlásiť, pošlite mu pozvánku.", accessWaiting: "Pozvánka bola odoslaná, ale žiak si ešte nevytvoril heslo.", accessExpired: "Platnosť odkazu vypršala. Vytvorte nový.",
        newLink: "Nový odkaz", cancelInvite: "Zrušiť pozvánku", cancelled: "Pozvánka bola zrušená.", classes: "Triedy", noClasses: "Žiak zatiaľ nie je v triede.", openClass: "Otvoriť triedu", progress: "Dokončené lekcie: {done} z {total}", noLessons: "Zatiaľ nie sú priradené lekcie", lessons: "Lekcie", lessonDone: "Dokončená", lessonStarted: "Začatá", lessonNew: "Nezačatá", progressError: "Pokrok sa nepodarilo načítať.", addToClass: "Pridať do triedy", pickClass: "Vyberte triedu", newClassHint: "Žiakov pridáte hneď po vytvorení triedy.", editClassHint: "Nových žiakov pridávajte tlačidlom „+ Žiak“ na karte triedy.",
        EMAIL_EXISTS: "S týmto e-mailom už existuje účet. Pridajte žiaka zo zoznamu žiakov alebo požiadajte administrátora.", NAME_TAKEN: "Žiak s týmto menom už v triede je. Pridajte priezvisko.", ALREADY_IN_CLASS: "Tento žiak už je v triede.", BAD_EMAIL: "Skontrolujte e-mailovú adresu.", BAD_NAME: "Zadajte meno žiaka.", EMAIL_LIMIT: "Bolo odoslaných priveľa e-mailov. Skúste neskôr alebo vytvorte odkaz.", EMAIL_FAILED: "E-mail sa nepodarilo odoslať. Vytvorte odkaz.", PRIVATE_STUDENT: "Súkromného žiaka možno pridať len do súkromnej triedy jeho učiteľa.", NOT_FOUND: "Údaje sa zmenili. Obnovte stránku.", failed: "Akcia sa nepodarila. Skúste to znova."
    },
    kk: {
        add: "+ Оқушы қосу", all: "Барлығы", noClass: "Сыныпсыз", sort: "Сұрыптау", byName: "Аты бойынша", byDate: "Алдымен жаңалары", description: "Мәліметтері мен үлгерімін көру үшін оқушыны басыңыз.",
        personal: "Жеке", waiting: "Тіркелуін күтуде", expired: "Сілтеме ескірген", noAccess: "Сайтқа кіру рұқсаты жоқ", giveAccess: "Рұқсат беру", archived: "мұрағат",
        addTitle: "Оқушы қосу", accessTitle: "Оқушыға рұқсат", name: "Оқушының аты", classLabel: "Сынып", later: "Сыныпсыз, кейін қосамын", owner: "Бұл кімнің оқушысы", choose: "Таңдаңыз", ownerSchool: "SlovaSofi мектебінің", ownerPersonal: "Жеке оқушы", teacher: "Мұғалім",
        personalHint: "Директор бұл оқушыны көрмейді.", how: "Қалай шақыру керек", byLink: "Сілтеме", byLinkHint: "Оны өзіңіз жібересіз, мысалы Telegram арқылы", byEmail: "Поштаға хат", byEmailHint: "Оқушы SlovaSofi-ден хат алады", email: "Оқушының поштасы",
        formHint: "Оқушы форманы ашып, атын жазады және құпиясөз ойлап табады. Сіз құпиясөзді көрмейсіз.", createLink: "Сілтеме жасау", sendEmail: "Хат жіберу", linkTitle: "Сілтеме дайын", linkText: "Оны оқушыға жіберіңіз: {name}. Ол {date} дейін және бір рет тіркелуге ғана жарамды.", linkAgain: "Қазір көшіріп алыңыз: кейін тек жаңасын жасауға болады.", copy: "Көшіру", copied: "Көшірілді", copyFailed: "Сілтемені белгілеп, қолмен көшіріңіз.", done: "Дайын",
        emailSent: "Хат жіберілді.", profile: "Оқушы картасы", mail: "Пошта", added: "Қосылған күні", lastVisit: "Соңғы кіруі", never: "Әлі кірген жоқ", belongs: "Кімнің оқушысы", access: "Сайтқа кіру", accessNone: "Оқушының тек аты жазылған. Кіре алуы үшін шақыру жіберіңіз.", accessWaiting: "Шақыру жіберілді, бірақ оқушы әлі құпиясөз жасаған жоқ.", accessExpired: "Сілтеменің мерзімі өтті. Жаңасын жасаңыз.",
        newLink: "Жаңа сілтеме", cancelInvite: "Шақыруды болдырмау", cancelled: "Шақыру болдырылмады.", classes: "Сыныптар", noClasses: "Оқушы әзірге сыныпта емес.", openClass: "Сыныпты ашу", progress: "Аяқталған сабақтар: {total} ішінен {done}", noLessons: "Сабақтар әлі тағайындалмаған", lessons: "Сабақтар", lessonDone: "Аяқталды", lessonStarted: "Басталды", lessonNew: "Басталмаған", progressError: "Үлгерімді жүктеу мүмкін болмады.", addToClass: "Сыныпқа қосу", pickClass: "Сыныпты таңдаңыз", newClassHint: "Оқушыларды сынып жасалғаннан кейін бірден қосасыз.", editClassHint: "Жаңа оқушыларды сынып картасындағы «+ Оқушы» түймесімен қосыңыз.",
        EMAIL_EXISTS: "Бұл поштамен аккаунт бар. Оқушыны оқушылар тізімінен қосыңыз немесе әкімшіден сұраңыз.", NAME_TAKEN: "Сыныпта мұндай атты оқушы бар. Тегін қосыңыз.", ALREADY_IN_CLASS: "Бұл оқушы сыныпта бар.", BAD_EMAIL: "Пошта мекенжайын тексеріңіз.", BAD_NAME: "Оқушының атын енгізіңіз.", EMAIL_LIMIT: "Тым көп хат жіберілді. Кейінірек көріңіз немесе сілтеме жасаңыз.", EMAIL_FAILED: "Хатты жіберу мүмкін болмады. Сілтеме жасаңыз.", PRIVATE_STUDENT: "Жеке оқушыны тек оның мұғалімінің жеке сыныбына қосуға болады.", NOT_FOUND: "Деректер өзгерді. Бетті жаңартыңыз.", failed: "Әрекет орындалмады. Қайталап көріңіз."
    }
};
const studentText = (key, values = {}) => Object.entries(values).reduce((result, [name, value]) => result.replace(`{${name}}`, () => value), studentsCopy[currentLanguage]?.[key] ?? studentsCopy.en[key]);
const studentError = (error) => studentsCopy.en[error?.code] ? studentText(error.code) : studentText("failed");
const studentDate = (value) => new Intl.DateTimeFormat(calendarLocale(), { day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
const studentInitials = (name) => escapeHtml(name.split(/\s+/).filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toLocaleUpperCase());

// One person per row: accounts, names without an account, and links that nobody has used yet.
function studentPeople() {
    const invites = data.studentInvites || [];
    const rows = data.classes.flatMap((group) => group.studentRecords?.length
        ? group.studentRecords.map((record) => ({ group, record }))
        : (group.students || []).map((name) => ({ group, record: { display_name: name } })));
    const accounts = (data.studentDirectory || []).map((profile) => {
        const memberships = rows.filter((row) => row.record.linked_user_id === profile.id);
        return {
            key: profile.id, userId: profile.id, name: memberships[0]?.record.display_name || profile.display_name || profile.email || t("students.role"), email: profile.email || "",
            registered: profile.registered !== false, createdAt: profile.created_at, lastSignIn: profile.last_sign_in_at, memberships,
            personal: profile.student_scope === "private" || (memberships.length > 0 && memberships.every(({ group }) => group.classScope === "private")),
            scope: profile.student_scope, teacherId: profile.private_teacher_id, invite: invites.find((invite) => invite.user_id === profile.id)
        };
    });
    const known = new Set(accounts.map((person) => person.userId));
    const names = rows.filter(({ record }) => !record.linked_user_id || !known.has(record.linked_user_id)).map((row, index) => ({
        key: `row:${row.record.id || `${row.group.id}-${index}`}`, rosterId: row.record.id, name: row.record.display_name, email: row.record.email || "", registered: Boolean(row.record.linked_user_id),
        memberships: [row], personal: row.group.classScope === "private", invite: invites.find((invite) => invite.roster_id && invite.roster_id === row.record.id)
    }));
    const links = invites.filter((invite) => !invite.roster_id && !invite.user_id).map((invite) => ({
        key: `invite:${invite.id}`, name: invite.display_name, email: "", registered: false, createdAt: invite.created_at, memberships: [], personal: invite.student_scope === "private", invite
    }));
    return [...accounts, ...names, ...links];
}

const studentClasses = (person) => person.memberships.filter(({ group }) => !group.archivedAt);
function studentState(person) {
    if (person.registered) return "registered";
    if (person.invite) return new Date(person.invite.expires_at) < new Date() && !person.userId ? "expired" : "waiting";
    return person.userId ? "waiting" : "noAccess";
}
function studentStateBadge(person) {
    const state = studentState(person);
    return state === "registered" ? presenceBadge(person.userId) : `<span class="student-state is-${state === "waiting" ? "waiting" : "blocked"}">${studentText(state)}</span>`;
}

function renderStudents() {
    const canManage = hasPermission("manage_classes_students"), isDirector = workspaceAccess.role === "director";
    const people = studentPeople();
    const filters = [["all", studentText("all"), () => true],
        ...(isDirector ? [] : [["school", shellText("schoolStudents"), (person) => !person.personal], ["private", shellText("privateStudents"), (person) => person.personal]]),
        ["none", studentText("noClass"), (person) => !studentClasses(person).length]];
    const active = filters.find(([id]) => id === studentFilter) || filters[0];
    const query = searchQuery.trim().toLocaleLowerCase();
    const shown = people.filter(active[2]).filter((person) => `${person.name} ${person.email} ${person.memberships.map(({ group }) => group.name).join(" ")}`.toLocaleLowerCase().includes(query))
        .sort((a, b) => (studentSort === "date" ? String(b.createdAt || "").localeCompare(String(a.createdAt || "")) : 0) || a.name.localeCompare(b.name, calendarLocale()));
    const row = (person) => {
        const classes = studentClasses(person), state = studentState(person);
        return `<div class="student-row" data-open-student="${escapeHtml(person.key)}"><span class="avatar" aria-hidden="true">${studentInitials(person.name)}</span>
            <div class="student-row-main"><button type="button" class="student-name" data-action="open-student" data-id="${escapeHtml(person.key)}">${escapeHtml(person.name)}</button>${person.email ? `<small>${escapeHtml(person.email)}</small>` : ""}${studentStateBadge(person)}</div>
            <span class="student-row-side">${person.personal && !isDirector ? `<span class="student-chip">${studentText("personal")}</span>` : ""}<span class="class-label">${escapeHtml(classes.length ? [...new Set(classes.map(({ group }) => group.name))].join(", ") : studentText("noClass"))}</span></span>
            ${canManage && ["noAccess", "expired"].includes(state) ? `<button type="button" class="button secondary small" data-action="student-access" data-id="${escapeHtml(person.key)}">${studentText("giveAccess")}</button>` : ""}</div>`;
    };
    return `<div class="section-heading"><div><h1>${t("students.title")}</h1><p>${studentText("description")}</p></div>${canManage ? `<button type="button" class="button" data-action="add-student">${studentText("add")}</button>` : ""}</div>
        <div class="list-toolbar student-toolbar">${segments("student-filter", filters.map(([id, label, test]) => [id, `${label} · ${people.filter(test).length}`, id === active[0]]))}
            <input type="search" data-search placeholder="${t("students.search")}" value="${escapeHtml(searchQuery)}" aria-label="${t("students.search")}">
            <select data-student-sort aria-label="${studentText("sort")}"><option value="name" ${studentSort === "name" ? "selected" : ""}>${studentText("byName")}</option><option value="date" ${studentSort === "date" ? "selected" : ""}>${studentText("byDate")}</option></select></div>
        <div class="student-list">${shown.length ? shown.map(row).join("") : emptyMessage(t("students.notFound"), "")}</div>`;
}

function bindStudentsPage() {
    pageContent.querySelectorAll("[data-open-student]").forEach((row) => row.addEventListener("click", (event) => {
        if (!event.target.closest("button") && !String(getSelection())) openStudentProfile(row.dataset.openStudent);
    }));
    pageContent.querySelector("[data-student-sort]")?.addEventListener("change", (event) => { studentSort = event.target.value; render(); });
}

function handleStudentAction(action, id) {
    if (action === "student-filter") { studentFilter = id; render(); }
    if (action === "open-student") openStudentProfile(id);
    if (action === "add-student") openStudentInvite();
    if (action === "student-access") giveStudentAccess(id);
}

async function reloadStudents() {
    data = (await window.teacherWorkspaceApi.loadWorkspace(window.supabaseClient, currentUser.id)).data;
    render();
}

// Runs one server action from a window: the button waits, a failure is explained inside the window.
async function runStudentAction(button, action) {
    const message = modalCard.querySelector("[data-student-error]");
    if (button.disabled) return;
    if (!currentUser || !window.teacherWorkspaceApi) { showToast(t("profile.login")); return; }
    button.disabled = true;
    if (message) message.textContent = "";
    try {
        await action();
    } catch (error) {
        console.error("Could not change the student.", error);
        if (message?.isConnected) message.textContent = studentError(error); else showToast(studentError(error));
    } finally {
        if (button.isConnected) button.disabled = false;
    }
}

function giveStudentAccess(key) {
    const person = studentPeople().find((item) => item.key === key);
    if (!person) return;
    if (person.userId || !person.memberships.length) openStudentProfile(key);
    else openStudentInvite(person.memberships[0].group, person);
}

function openStudentLink({ link, expiresAt }, name) {
    openModal(`${modalHeader(studentText("linkTitle"))}
        <p class="assignment-hint">${escapeHtml(studentText("linkText", { name, date: studentDate(expiresAt) }))}</p>
        <div class="student-link"><input readonly value="${escapeHtml(link)}" aria-label="${studentText("byLink")}"><button type="button" class="button" data-copy-link>${studentText("copy")}</button></div>
        <p class="hint" data-link-status role="status">${studentText("linkAgain")}</p>
        <div class="modal-actions"><button type="button" class="button secondary" data-done>${studentText("done")}</button></div>`);
    refreshModal = () => openStudentLink({ link, expiresAt }, name);
    const input = modalCard.querySelector("input"), status = modalCard.querySelector("[data-link-status]");
    input.select();
    modalCard.querySelector("[data-done]").addEventListener("click", closeModal);
    modalCard.querySelector("[data-copy-link]").addEventListener("click", async () => {
        input.select();
        try {
            await navigator.clipboard.writeText(link);
            status.textContent = studentText("copied");
        } catch {
            status.textContent = studentText(document.execCommand("copy") ? "copied" : "copyFailed");
        }
    });
}

// group: the class whose "+ Student" button was pressed. person: a name in that class that has no account yet.
function openStudentInvite(group = null, person = null) {
    if (!hasPermission("manage_classes_students")) return;
    const isAdmin = workspaceAccess.role === "admin", isDirector = workspaceAccess.role === "director";
    const classes = data.classes.filter((item) => !item.archivedAt || item.id === group?.id);
    const teachers = new Map(data.classes.map((item) => [item.teacherId, item.teacherName]));
    for (const member of workspaceAccess.staff || []) if (["teacher", "admin"].includes(member.role)) teachers.set(member.id, member.name || member.email);
    if (currentUser) teachers.set(currentUser.id, userDisplayName(currentUser));
    const canPickExisting = group && !person;
    openModal(`${modalHeader(studentText(person ? "accessTitle" : "addTitle"))}
        <form id="studentInviteForm" novalidate>
            ${canPickExisting ? `<div class="block-tabs" role="tablist" aria-label="${studentText("addTitle")}">
                <button class="block-tab active" type="button" role="tab" aria-selected="true" data-student-mode="new">${t("studentInvite.newMode")}</button>
                <button class="block-tab" type="button" role="tab" aria-selected="false" data-student-mode="existing">${t("studentInvite.existingMode")}</button>
            </div>` : ""}
            <div data-student-fields="new">
                <div class="form-field"><label for="studentInviteName">${studentText("name")}</label><input id="studentInviteName" name="displayName" required maxlength="120" autocomplete="off" value="${escapeHtml(person?.name || "")}" ${person ? "readonly" : ""}></div>
                ${person ? `<p class="assignment-hint">${t("studentInvite.targetClass", { name: escapeHtml(group.name) })}</p>` : `<div class="form-field"><label for="studentInviteClass">${studentText("classLabel")}</label><select id="studentInviteClass" name="classId"><option value="">${studentText("later")}</option>${classes.map((item) => `<option value="${escapeHtml(item.id)}" ${item.id === group?.id ? "selected" : ""}>${escapeHtml(item.name)}</option>`).join("")}</select></div>`}
                ${isDirector || person ? "" : `<div class="form-field" data-owner-field><label for="studentInviteScope">${studentText("owner")}</label><select id="studentInviteScope" name="scope"><option value="">${studentText("choose")}</option><option value="school">${studentText("ownerSchool")}</option><option value="private">${studentText("ownerPersonal")}</option></select></div>`}
                ${isAdmin && !person ? `<div class="form-field" data-teacher-field><label for="studentInviteTeacher">${studentText("teacher")}</label><select id="studentInviteTeacher" name="teacherId">${[...teachers].map(([id, name]) => `<option value="${escapeHtml(id)}" ${id === currentUser?.id ? "selected" : ""}>${escapeHtml(name)}</option>`).join("")}</select></div>` : ""}
                <p class="hint student-personal-hint" data-personal-hint>${studentText("personalHint")}</p>
                <fieldset class="student-methods"><legend>${studentText("how")}</legend>${["link", "email"].map((method, index) => `<label><input type="radio" name="method" value="${method}" ${index ? "" : "checked"}><span><b>${studentText(index ? "byEmail" : "byLink")}</b><small>${studentText(index ? "byEmailHint" : "byLinkHint")}</small></span></label>`).join("")}</fieldset>
                <div class="form-field" data-email-field><label for="studentInviteEmail">${studentText("email")}</label><input id="studentInviteEmail" name="email" type="email" maxlength="254" autocomplete="off" value="${escapeHtml(person?.email || "")}"></div>
                <p class="assignment-hint">${studentText("formHint")}</p>
            </div>
            ${canPickExisting ? `<div data-student-fields="existing" hidden>
                <div class="form-field"><label for="existingStudentSelect">${t("studentInvite.selectExisting")}</label><select id="existingStudentSelect" name="studentUserId" disabled><option value="">${t("studentInvite.loadingExisting")}</option></select></div>
                <p class="assignment-hint">${t("studentInvite.targetClass", { name: escapeHtml(group.name) })}</p>
                <p class="hint" data-existing-student-status></p>
            </div>` : ""}
            <p class="student-error" data-student-error role="alert"></p>
            <div class="modal-actions"><button type="button" class="button secondary" data-close>${t("action.cancel")}</button><button class="button" type="submit"></button></div>
        </form>`);
    refreshModal = () => openStudentInvite(group, person);
    enhanceSelects(modalCard);
    modalCard.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", closeModal));
    const form = modalCard.querySelector("#studentInviteForm"), fields = form.elements;
    const submit = form.querySelector('[type="submit"]'), message = form.querySelector("[data-student-error]"), existing = form.querySelector("#existingStudentSelect");
    let mode = "new";
    const chosenClass = () => person ? group : classes.find((item) => item.id === fields.classId.value);
    const sync = () => {
        const target = chosenClass(), byEmail = fields.method.value === "email";
        const personal = target ? target.classScope === "private" : fields.scope?.value === "private";
        const show = (selector, visible) => { const field = form.querySelector(selector); if (field) field.hidden = !visible; };
        show("[data-owner-field]", !target);
        show("[data-teacher-field]", !target && personal);
        show("[data-personal-hint]", personal && !isDirector);
        show("[data-email-field]", byEmail);
        submit.textContent = mode === "existing" ? t("studentInvite.addExisting") : studentText(byEmail ? "sendEmail" : "createLink");
        submit.disabled = mode === "existing" && existing.disabled;
    };
    form.addEventListener("change", sync);
    form.querySelectorAll("[data-student-mode]").forEach((button) => button.addEventListener("click", () => {
        mode = button.dataset.studentMode;
        message.textContent = "";
        form.querySelectorAll("[data-student-mode]").forEach((tab) => {
            tab.classList.toggle("active", tab === button);
            tab.setAttribute("aria-selected", String(tab === button));
        });
        form.querySelectorAll("[data-student-fields]").forEach((part) => { part.hidden = part.dataset.studentFields !== mode; });
        sync();
    }));
    sync();
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const refuse = (text, field) => { message.textContent = text; (field.closest(".slova-select")?.querySelector("button") || field).focus(); };
        if (mode === "existing") {
            if (!existing.value) { refuse(t("studentInvite.selectExisting"), existing); return; }
            const id = existing.value;
            runStudentAction(submit, async () => {
                await window.teacherWorkspaceApi.addExistingStudent(window.supabaseClient, group.id, id);
                closeModal();
                showToast(t("toast.studentAdded"));
                await reloadStudents();
            });
            return;
        }
        const target = chosenClass(), method = fields.method.value, name = fields.displayName.value.trim();
        if (!name) { refuse(studentText("BAD_NAME"), fields.displayName); return; }
        if (!target && fields.scope && !fields.scope.value) { refuse(`${studentText("owner")}?`, fields.scope); return; }
        if (method === "email" && (!fields.email.value.trim() || !fields.email.checkValidity())) { refuse(studentText("BAD_EMAIL"), fields.email); return; }
        const request = { method, displayName: name, classId: target?.id, rosterId: person?.rosterId, scope: target ? undefined : fields.scope?.value || "school",
            teacherId: target ? undefined : fields.teacherId?.value, email: method === "email" ? fields.email.value.trim().toLowerCase() : undefined };
        runStudentAction(submit, async () => {
            const result = await window.teacherWorkspaceApi.inviteStudent(window.supabaseClient, request);
            if (method === "link") openStudentLink(result, name);
            else { closeModal(); showToast(studentText("emailSent")); }
            await reloadStudents();
        });
    });
    if (!existing || !currentUser || !window.teacherWorkspaceApi) return;
    const status = form.querySelector("[data-existing-student-status]");
    window.teacherWorkspaceApi.listExistingStudents(window.supabaseClient, group.id).then((students) => {
        const joined = new Set((group.studentRecords || []).map((student) => student.linked_user_id).filter(Boolean));
        const available = students.filter((student) => !joined.has(student.id));
        existing.innerHTML = `<option value="">${t("studentInvite.selectExisting")}</option>${available.map((student) => `<option value="${escapeHtml(student.id)}">${escapeHtml(student.displayName)} · ${escapeHtml(student.email)}</option>`).join("")}`;
        existing.disabled = !available.length;
        status.textContent = available.length ? "" : t(students.length ? "studentInvite.noneAvailable" : "studentInvite.noExisting");
    }).catch((error) => {
        console.error("Could not load the existing student directory.", error);
        existing.innerHTML = `<option value="">${t("studentInvite.noExisting")}</option>`;
        status.textContent = t("toast.studentListError");
    }).finally(() => { enhancedSelectRefreshers.get(existing)?.(); if (form.isConnected) sync(); });
}

function studentClassCard({ group, record }, progress) {
    const lessons = data.lessons.filter((lesson) => lessonClassIds(lesson).includes(group.id));
    const rows = new Map((progress || []).filter((item) => item.student_id === record.id).map((item) => [item.lesson_id, item]));
    const done = lessons.filter((lesson) => rows.get(lesson.id)?.completed_at).length;
    const state = (lesson) => rows.get(lesson.id)?.completed_at ? "lessonDone" : rows.has(lesson.id) ? "lessonStarted" : "lessonNew";
    return `<article class="student-class"><div class="student-class-head"><div><strong>${escapeHtml(group.name)}${group.archivedAt ? ` · ${studentText("archived")}` : ""}</strong><small>${escapeHtml(classScopeText(group.classScope || "private"))} · ${escapeHtml(group.teacherName || "")}</small></div>${group.archivedAt ? "" : `<button type="button" class="button small" data-profile-class="${escapeHtml(group.id)}">${studentText("openClass")}</button>`}</div>
        ${!progress ? "" : !lessons.length ? `<p class="hint">${studentText("noLessons")}</p>` : `<p class="student-progress">${studentText("progress", { done, total: lessons.length })}</p><progress max="${lessons.length}" value="${done}" aria-label="${escapeHtml(studentText("progress", { done, total: lessons.length }))}"></progress>
            <details><summary>${studentText("lessons")}</summary><ul>${lessons.map((lesson) => `<li><span>${escapeHtml(lesson.title)}</span><span class="student-lesson-state ${state(lesson)}">${studentText(state(lesson))}</span></li>`).join("")}</ul></details>`}</article>`;
}

function openStudentProfile(key) {
    const person = studentPeople().find((item) => item.key === key);
    if (!person) return;
    const canManage = hasPermission("manage_classes_students"), state = studentState(person), isDirector = workspaceAccess.role === "director";
    const joined = new Set(person.memberships.map(({ group }) => group.id));
    const free = person.userId && canManage ? data.classes.filter((group) => !group.archivedAt && !joined.has(group.id)
        && (person.scope !== "private" || (group.classScope === "private" && group.teacherId === person.teacherId))) : [];
    const teacherName = data.classes.find((group) => group.teacherId === person.teacherId)?.teacherName;
    const facts = [[studentText("mail"), person.email], isDirector ? null : [studentText("belongs"), person.personal ? [studentText("ownerPersonal"), teacherName].filter(Boolean).join(" · ") : studentText("ownerSchool")],
        person.createdAt ? [studentText("added"), studentDate(person.createdAt)] : null,
        person.registered && person.userId ? [studentText("lastVisit"), person.lastSignIn ? studentDate(person.lastSignIn) : studentText("never")] : null].filter((fact) => fact?.[1]);
    const accessButtons = person.userId || person.memberships.length
        ? `<button type="button" class="button" data-access="link">${studentText("createLink")}</button><button type="button" class="button secondary" data-access="email">${studentText("sendEmail")}</button>`
        : `<button type="button" class="button" data-access="link">${studentText("newLink")}</button><button type="button" class="button secondary" data-cancel-invite>${studentText("cancelInvite")}</button>`;
    openModal(`${modalHeader(studentText("profile"))}
        <div class="student-profile-head"><span class="avatar" aria-hidden="true">${studentInitials(person.name)}</span><div><strong>${escapeHtml(person.name)}</strong>${studentStateBadge(person)}</div>${workspaceAccess.role === "admin" && person.userId ? `<button type="button" class="button secondary small" data-profile-scope>${shellText("belonging")}</button>` : ""}</div>
        ${facts.length ? `<dl class="student-facts">${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl>` : ""}
        ${state === "registered" ? "" : `<section class="student-access"><h3>${studentText("access")}</h3><p>${studentText(state === "noAccess" ? "accessNone" : state === "expired" ? "accessExpired" : "accessWaiting")}</p>${canManage ? `<div class="student-access-actions">${accessButtons}</div>` : ""}</section>`}
        <section><h3>${studentText("classes")}</h3><div class="student-classes" data-profile-classes>${person.memberships.length ? person.memberships.map((row) => studentClassCard(row)).join("") : `<p class="hint">${studentText("noClasses")}</p>`}</div>
        ${free.length ? `<div class="student-add-class"><select aria-label="${studentText("pickClass")}" data-free-class><option value="">${studentText("pickClass")}</option>${free.map((group) => `<option value="${escapeHtml(group.id)}">${escapeHtml(group.name)}</option>`).join("")}</select><button type="button" class="button secondary" data-join-class>${studentText("addToClass")}</button></div>` : ""}</section>
        <p class="student-error" data-student-error role="alert"></p>`);
    refreshModal = () => openStudentProfile(key);
    enhanceSelects(modalCard);
    const card = modalCard.querySelector("[data-profile-classes]"), api = () => window.teacherWorkspaceApi;
    const bindClasses = () => card.querySelectorAll("[data-profile-class]").forEach((button) => button.addEventListener("click", () => { closeModal(); handleAction("class-lessons", button.dataset.profileClass); }));
    bindClasses();
    modalCard.querySelector("[data-profile-scope]")?.addEventListener("click", () => openStudentScopeForm(person.userId));
    modalCard.querySelectorAll("[data-access]").forEach((button) => button.addEventListener("click", () => {
        const method = button.dataset.access;
        if (!person.userId && person.memberships.length) {
            openStudentInvite(person.memberships[0].group, person);
            const choice = modalCard.querySelector(`[name="method"][value="${method}"]`);
            choice.checked = true;
            choice.dispatchEvent(new Event("change", { bubbles: true }));
            return;
        }
        runStudentAction(button, async () => {
            const result = await api().inviteStudent(window.supabaseClient, person.userId ? { method, studentUserId: person.userId, displayName: person.name } : { method, inviteId: person.invite.id });
            if (method === "link") openStudentLink(result, person.name);
            else { closeModal(); showToast(studentText("emailSent")); }
            await reloadStudents();
        });
    }));
    modalCard.querySelector("[data-cancel-invite]")?.addEventListener("click", (event) => runStudentAction(event.currentTarget, async () => {
        await api().cancelStudentInvite(window.supabaseClient, person.invite.id);
        closeModal();
        showToast(studentText("cancelled"));
        await reloadStudents();
    }));
    modalCard.querySelector("[data-join-class]")?.addEventListener("click", (event) => {
        const classId = modalCard.querySelector("[data-free-class]").value;
        if (!classId) { modalCard.querySelector("[data-student-error]").textContent = studentText("pickClass"); return; }
        runStudentAction(event.currentTarget, async () => {
            await api().addExistingStudent(window.supabaseClient, classId, person.userId);
            showToast(t("toast.studentAdded"));
            await reloadStudents();
            openStudentProfile(key);
        });
    });
    const rosterIds = person.memberships.map(({ record }) => record.id).filter(Boolean);
    if (!rosterIds.length || !currentUser || !api()?.loadStudentProgress) return;
    api().loadStudentProgress(window.supabaseClient, rosterIds).then((progress) => {
        if (!card.isConnected) return;
        card.innerHTML = person.memberships.map((row) => studentClassCard(row, progress)).join("");
        bindClasses();
    }).catch((error) => {
        console.error("Could not load the student's progress.", error);
        if (card.isConnected) modalCard.querySelector("[data-student-error]").textContent = studentText("progressError");
    });
}
