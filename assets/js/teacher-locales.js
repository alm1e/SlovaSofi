// Тексты кабинета преподавателя. Подключается перед teacher.js.
const translations = SlovaI18n.locales({
    ua: {
        "nav.loading": "Завантаження розділу…",
        "nav.overview": "Огляд", "nav.classes": "Класи", "nav.lessons": "Уроки", "nav.calendar": "Календар", "nav.materials": "Матеріали", "nav.students": "Учні", "nav.home": "← На головну", "nav.label": "Навігація", "brand.home": "SlovaSofi — на головну", "language.label": "Мова", "menu.open": "Відкрити меню", "header.notifications": "Сповіщення", "modal.close": "Закрити", "teacher.role": "Викладач", "school.profile": "Профіль школи", "profile.open": "Профіль користувача: {name}", "profile.title": "Профіль користувача", "profile.signedOut": "Гість", "profile.notSignedIn": "Ви не ввійшли в обліковий запис", "profile.logout": "Вийти з профілю", "profile.login": "Увійти", "profile.logoutError": "Не вдалося вийти з профілю. Спробуйте ще раз.", "profile.loadError": "Не вдалося завантажити профіль користувача.", "school.title": "Профіль школи", "school.purpose": "Профіль школи — це спільний простір SlovaSofi. Тут зберігаються класи, уроки й навчальні матеріали школи.", "school.workspace": "Навчальний простір", "school.workspaceDetail": "Спільні класи, уроки та матеріали", "notifications.title": "Сповіщення", "notifications.empty": "Поки немає сповіщень", "notifications.description": "Тут з’являтимуться оновлення про класи, уроки та учнів.", "class.noClass": "Без класу",
        "calendar.title": "Розклад занять", "calendar.description": "Заплануйте заняття для класу. Учні побачать його у своєму кабінеті.", "calendar.add": "＋ Додати заняття", "calendar.today": "Сьогодні", "calendar.empty": "На цей день занять немає", "calendar.noEvents": "Поки немає запланованих занять", "calendar.createFirst": "Додайте заняття — воно з’явиться тут і в розкладі учнів.", "calendar.newEvent": "Нове заняття", "calendar.editEvent": "Редагувати заняття", "calendar.titleLabel": "Тема заняття", "calendar.classLabel": "Клас", "calendar.lessonLabel": "Матеріал уроку (необязательно)", "calendar.noLesson": "Без прив’язки до уроку", "calendar.dateLabel": "Дата і час", "calendar.duration": "Тривалість", "calendar.minutes": "мин.", "calendar.repeat": "Повтор", "calendar.noRepeat": "Не повторять", "calendar.weekly": "Каждую неделю", "calendar.repeatUntil": "Повторять до", "calendar.save": "Сохранить занятие", "calendar.delete": "Удалить занятие", "calendar.cancel": "Отмена", "calendar.saved": "Занятие добавлено в расписание.", "calendar.updated": "Расписание обновлено.", "calendar.deleted": "Занятие удалено.", "calendar.loadError": "Не удалось загрузить расписание.", "calendar.saveError": "Не удалось сохранить занятие:", "calendar.deleteConfirm": "Удалить занятие и все его повторы?", "calendar.recurring": "Еженедельно", "calendar.minutesShort": "мин", "calendar.noClasses": "Сначала создайте класс, чтобы запланировать занятие.", "calendar.soundReminder": "Скоро занятие: {title}",
        "page.overview": "Огляд", "page.classes": "Класи", "page.lessons": "Уроки", "page.materials": "Матеріали", "page.students": "Учні", "pageTitle": "Кабінет викладача", "welcome.badge": "ПАНЕЛЬ ВИКЛАДАЧА · SLOVASOFI", "welcome.title": "Добрий день, {name} 👋", "welcome.text": "Ваші заняття та матеріали в одному місці.", "welcome.storage": "✓ Демо-дані зберігаються у цьому браузері", "action.createLesson": "＋ Створити урок",
        "stat.classes": "Створено класів", "stat.students": "Учнів у класах", "stat.lessons": "Створено уроків", "stat.materials": "Матеріали", "overview.recent": "Останні уроки", "overview.recentHint": "Ваші останні створені уроки", "overview.allLessons": "Усі уроки →", "overview.yourClasses": "Ваші класи", "overview.groups": "Групи учнів", "overview.allClasses": "Усі класи →",
        "classes.title": "Класи", "classes.description": "Створюйте групи та призначайте їм окремі уроки.", "classes.create": "＋ Створити клас", "classes.search": "Пошук класів…", "classes.lessons": "Уроки →", "classes.notFound": "Класи не знайдено", "classes.notFoundHint": "Змініть запит або створіть новий клас.",
        "lessons.title": "Уроки", "lessons.description": "Створюйте інтерактивні завдання та призначайте їх класам.", "lessons.add": "＋ Додати урок", "lessons.allClasses": "Усі класи", "lessons.search": "Пошук уроку…", "lessons.notFound": "Уроків поки немає", "lessons.notFoundHint": "Натисніть «Додати урок», щоб вибрати типи завдань.", "lessons.blocks": "блоків", "lessons.block": "блок", "lessons.task": "завдання", "lessons.tasks": "завдань",
        "materials.title": "Матеріали", "materials.description": "Спільна бібліотека файлів, посилань і навчальних ресурсів.", "materials.add": "＋ Додати матеріал", "materials.total": "Усього матеріалів: {count}", "materials.search": "Пошук матеріалів…", "materials.open": "Відкрити матеріал ↗", "materials.inLibrary": "Додано до бібліотеки", "materials.notFound": "Матеріалів не знайдено", "materials.notFoundHint": "Додайте перший матеріал або змініть запит.",
        "students.title": "Учні", "students.description": "Список учнів, розподілених за вашими класами.", "students.manage": "Керувати класами", "students.total": "Усього учнів: {count}", "students.search": "Пошук учня…", "students.role": "Учень SlovaSofi", "students.notFound": "Учнів не знайдено", "students.notFoundHint": "Додайте учнів до класів, щоб вони з’явилися тут.", "presence.online": "Онлайн", "presence.offline": "Офлайн",
        "empty.noClasses": "Класів поки немає", "empty.createClass": "Створіть клас, щоб призначати уроки.", "empty.search": "Нічого не знайдено", "empty.changeSearch": "Змініть пошуковий запит.",
        "modal.editClass": "Редагувати клас", "modal.newClass": "Новий клас", "field.className": "Назва класу", "field.course": "Курс або рівень", "field.students": "Учні", "field.studentsPlaceholder": "Введіть імена через кому", "field.studentsHint": "Кожне ім’я стане окремим учнем.", "action.addStudent": "＋ Додати учня", "field.exampleClass": "Наприклад, Словацька A1", "field.exampleCourse": "Наприклад, Словацька · A1", "action.cancel": "Скасувати", "action.save": "Зберегти", "action.createClass": "Створити клас", "action.delete": "Видалити", "class.unnamedCourse": "Курс не вказано",
        "modal.editLesson": "Редагувати урок", "modal.newLesson": "Новий урок", "field.lessonTitle": "Назва уроку", "field.exampleLesson": "Наприклад, Lekcia 5. Rodina", "field.chooseClass": "Виберіть клас", "lesson.activities": "Завдання уроку", "activity.addBlock": "＋ Додати блок", "lesson.firstActivity": "Додайте перше завдання", "lesson.firstActivityHint": "Виберіть тип блоку: перетягування, пропуск, порядок, відповідність тощо.", "lesson.save": "Зберегти урок", "lesson.create": "Створити урок",
        "field.instruction": "Інструкція", "field.instructionExample": "Наприклад, складіть речення", "field.taskText": "Текст завдання", "field.mediaContent": "Посилання або вміст", "field.answer": "Правильна відповідь", "field.enterText": "Введіть текст або вставте посилання", "hint.drag": "слова у правильному порядку", "hint.blank": "використовуйте ___ для пропуску", "hint.options": "кожен варіант з нового рядка", "hint.order": "кожен елемент з нового рядка", "hint.sentences": "кожне речення з нового рядка", "hint.match": "пара у форматі слово = переклад, одна на рядок", "hint.columns": "категорія: елемент, кожен з нового рядка", "hint.table": "колонки розділіть |, порожні комірки позначте ___", "hint.select": "1-й рядок: речення з ___, далі варіанти (або лише варіанти)", "hint.trueFalse": "твердження для перевірки", "hint.cards": "картка: переклад, по одній на рядок", "hint.answerSlash": "слова через /", "hint.answerText": "слово або фраза", "hint.answerChoice": "точний текст правильної відповіді", "hint.answerOrder": "правильний порядок через /", "hint.optional": "необов’язково", "hint.correctChoice": "правильний варіант",
        "picker.title": "Виберіть інтерактивне завдання", "picker.all": "Усі", "picker.tests": "Тести", "picker.media": "Медіа", "picker.other": "Інше", "picker.search": "Пошук блоку…", "picker.back": "← До уроку",
        "activity.task": "Завдання", "activity.letters": "Скласти слово з літер", "activity.lettersDesc": "Складіть слово з перемішаних літер.", "activity.pictureGaps": "Картинка з відповідями", "activity.pictureGapsDesc": "Підпишіть картинки: виберіть слово або впишіть відповідь.", "activity.link": "Посилання", "activity.linkDesc": "Кнопка, що відкриває сторінку.", "activity.essay": "Есе", "activity.drag": "Перетягнути слова", "activity.dragDesc": "Складіть речення зі слів у правильному порядку.", "activity.blank": "Заповнити пропуск", "activity.blankDesc": "Впишіть відповідне слово у пропуск.", "activity.choice": "Тест", "activity.choiceDesc": "Виберіть одну правильну відповідь.", "activity.order": "Розставити по порядку", "activity.orderDesc": "Розташуйте елементи у правильному порядку.", "activity.sentences": "Порядок речень", "activity.sentencesDesc": "Складіть зв’язний текст із речень.", "activity.dropdown": "Один із варіантів", "activity.dropdownDesc": "Заповніть пропуск, вибравши слово зі списку.", "activity.trueFalse": "True або False", "activity.trueFalseDesc": "Визначте, чи є твердження правильним.", "activity.table": "Заповнити таблицю", "activity.tableDesc": "Внесіть відповіді до таблиці.", "activity.match": "Поєднати елементи", "activity.matchDesc": "Поєднайте слова з їхніми значеннями.", "activity.columns": "Розподілити за колонками", "activity.columnsDesc": "Розкладіть картки за категоріями.", "activity.open": "Відкрита відповідь", "activity.openDesc": "Додайте запитання з відповіддю своїми словами.", "activity.cards": "Картки", "activity.cardsDesc": "Створіть картки зі словом і перекладом.", "activity.text": "Заголовок і текст", "activity.textDesc": "Пояснення з фото або есе, яке пише учень.", "activity.video": "Відео", "activity.videoDesc": "Вставте посилання на відео.", "activity.audio": "Аудіо", "activity.audioDesc": "Додайте аудіо або посилання на запис.", "activity.image": "Зображення", "activity.imageDesc": "Додайте зображення до уроку.",
        "material.name": "Назва", "material.example": "Наприклад, Слова на тему «Їжа»", "material.type": "Тип матеріалу", "material.description": "Опис", "material.shortDescription": "Короткий опис", "material.url": "Посилання (необов’язково)", "material.add": "Додати матеріал", "material.noDescription": "Без опису",
        "toast.classCreated": "Клас створено.", "toast.classUpdated": "Клас оновлено.", "toast.classDeleted": "Клас видалено.", "toast.lessonCreated": "Урок створено.", "toast.lessonUpdated": "Урок оновлено.", "toast.lessonDeleted": "Урок видалено.", "toast.activityUpdated": "Завдання збережено.", "toast.activityDeleted": "Завдання видалено.", "toast.activityOrderSaved": "Порядок завдань збережено.", "toast.materialAdded": "Матеріал додано до бібліотеки.", "toast.materialDeleted": "Матеріал видалено.", "toast.createClassFirst": "Спочатку створіть клас, щоб призначити йому урок.", "toast.titleAndClass": "Вкажіть назву уроку та виберіть клас.", "toast.httpUrl": "Посилання має починатися з http:// або https://.", "toast.storageError": "Не вдалося зберегти зміни у браузері. Перевірте доступ до локального сховища.",
        "confirm.deleteClass": "Видалити клас «{name}»? Уроки залишаться у списку без класу.", "confirm.deleteLesson": "Видалити урок «{name}»?", "confirm.deleteActivity": "Видалити це завдання?", "confirm.deleteMaterial": "Видалити матеріал «{name}»?", "course.slovakA1": "Словацька · A1", "course.slovakB1": "Словацька · B1", "material.vocabulary": "Словник", "material.document": "Документ", "material.audio": "Аудіо", "material.video": "Відео", "material.link": "Посилання"
    },
    ru: {
        "nav.loading": "Открываем раздел…",
        "nav.overview": "Обзор", "nav.classes": "Классы", "nav.lessons": "Уроки", "nav.materials": "Материалы", "nav.students": "Ученики", "nav.home": "← На главную", "nav.label": "Основная навигация", "brand.home": "SlovaSofi — на главную", "language.label": "Язык", "menu.open": "Открыть меню", "header.notifications": "Уведомления", "modal.close": "Закрыть", "teacher.role": "Преподаватель", "school.profile": "Профиль школы", "profile.open": "Профиль пользователя: {name}", "profile.title": "Профиль пользователя", "profile.signedOut": "Гость", "profile.notSignedIn": "Вы не вошли в учётную запись", "profile.logout": "Выйти из профиля", "profile.login": "Войти", "profile.logoutError": "Не удалось выйти из профиля. Попробуйте ещё раз.", "profile.loadError": "Не удалось загрузить профиль пользователя.", "school.title": "Профиль школы", "school.purpose": "Профиль школы — это общее пространство SlovaSofi. Здесь находятся классы, уроки и учебные материалы школы.", "school.workspace": "Учебное пространство", "school.workspaceDetail": "Общие классы, уроки и материалы", "notifications.title": "Уведомления", "notifications.empty": "Пока нет уведомлений", "notifications.description": "Здесь будут появляться обновления о классах, уроках и учениках.", "class.noClass": "Без класса",
        "nav.calendar": "Календарь", "calendar.title": "Расписание занятий", "calendar.description": "Планируйте занятия для классов. Ученики увидят расписание в своём кабинете.", "calendar.add": "＋ Добавить занятие", "calendar.today": "Сегодня", "calendar.empty": "На этот день занятий нет", "calendar.noEvents": "Пока нет запланированных занятий", "calendar.createFirst": "Добавьте занятие — оно появится здесь и в расписании учеников.", "calendar.newEvent": "Новое занятие", "calendar.editEvent": "Изменить занятие", "calendar.titleLabel": "Тема занятия", "calendar.classLabel": "Класс", "calendar.lessonLabel": "Урок (необязательно)", "calendar.noLesson": "Без привязки к уроку", "calendar.dateLabel": "Дата и время", "calendar.duration": "Длительность", "calendar.minutes": "мин.", "calendar.repeat": "Повтор", "calendar.noRepeat": "Не повторять", "calendar.weekly": "Каждую неделю", "calendar.repeatUntil": "Повторять до", "calendar.save": "Сохранить занятие", "calendar.delete": "Удалить занятие", "calendar.cancel": "Отмена", "calendar.saved": "Занятие добавлено в расписание.", "calendar.updated": "Расписание обновлено.", "calendar.deleted": "Занятие удалено.", "calendar.loadError": "Не удалось загрузить расписание.", "calendar.saveError": "Не удалось сохранить занятие:", "calendar.deleteConfirm": "Удалить занятие и все его повторы?", "calendar.recurring": "Каждую неделю", "calendar.minutesShort": "мин", "calendar.noClasses": "Сначала создайте класс, чтобы запланировать занятие.", "calendar.soundReminder": "Скоро занятие: {title}",
        "page.overview": "Обзор", "page.classes": "Классы", "page.lessons": "Уроки", "page.materials": "Материалы", "page.students": "Ученики", "pageTitle": "Кабинет преподавателя", "welcome.badge": "ПАНЕЛЬ ПРЕПОДАВАТЕЛЯ · SLOVASOFI", "welcome.title": "Добрый день, {name} 👋", "welcome.text": "Ваши занятия и материалы в одном месте.", "welcome.storage": "✓ Демо-данные сохраняются в этом браузере", "action.createLesson": "＋ Создать урок",
        "stat.classes": "Создано классов", "stat.students": "Учеников в классах", "stat.lessons": "Создано уроков", "stat.materials": "Материалы", "overview.recent": "Последние уроки", "overview.recentHint": "Ваши недавно созданные уроки", "overview.allLessons": "Все уроки →", "overview.yourClasses": "Ваши классы", "overview.groups": "Группы учеников", "overview.allClasses": "Все классы →",
        "classes.title": "Классы", "classes.description": "Создавайте группы и назначайте им отдельные уроки.", "classes.create": "＋ Создать класс", "classes.search": "Поиск классов…", "classes.lessons": "Уроки →", "classes.notFound": "Классы не найдены", "classes.notFoundHint": "Измените запрос или создайте новый класс.",
        "lessons.title": "Уроки", "lessons.description": "Собирайте интерактивные задания и назначайте их классам.", "lessons.add": "＋ Добавить урок", "lessons.allClasses": "Все классы", "lessons.search": "Поиск урока…", "lessons.notFound": "Уроков пока нет", "lessons.notFoundHint": "Нажмите «Добавить урок», чтобы выбрать типы заданий.", "lessons.blocks": "блоков", "lessons.block": "блок", "lessons.task": "задание", "lessons.tasks": "заданий",
        "materials.title": "Материалы", "materials.description": "Общая библиотека файлов, ссылок и учебных ресурсов.", "materials.add": "＋ Добавить материал", "materials.total": "Всего материалов: {count}", "materials.search": "Поиск материалов…", "materials.open": "Открыть материал ↗", "materials.inLibrary": "Добавлен в библиотеку", "materials.notFound": "Материалы не найдены", "materials.notFoundHint": "Добавьте первый материал или измените запрос.",
        "students.title": "Ученики", "students.description": "Список учеников, распределённых по вашим классам.", "students.manage": "Управлять классами", "students.total": "Всего учеников: {count}", "students.search": "Поиск ученика…", "students.role": "Ученик SlovaSofi", "students.notFound": "Ученики не найдены", "students.notFoundHint": "Добавьте учеников в классы, чтобы они появились здесь.", "presence.online": "Онлайн", "presence.offline": "Офлайн",
        "empty.noClasses": "Классов пока нет", "empty.createClass": "Создайте класс, чтобы назначать уроки.", "empty.search": "Ничего не найдено", "empty.changeSearch": "Измените поисковый запрос.",
        "modal.editClass": "Редактировать класс", "modal.newClass": "Новый класс", "field.className": "Название класса", "field.course": "Курс или уровень", "field.students": "Ученики", "field.studentsPlaceholder": "Введите имена через запятую", "field.studentsHint": "Каждое имя станет отдельным учеником.", "action.addStudent": "＋ Добавить ученика", "field.exampleClass": "Например, Словацкий A1", "field.exampleCourse": "Например, Словацкий · A1", "action.cancel": "Отмена", "action.save": "Сохранить", "action.createClass": "Создать класс", "action.delete": "Удалить", "class.unnamedCourse": "Курс не указан",
        "modal.editLesson": "Редактировать урок", "modal.newLesson": "Новый урок", "field.lessonTitle": "Название урока", "field.exampleLesson": "Например, Lekcia 5. Rodina", "field.chooseClass": "Выберите класс", "lesson.activities": "Задания урока", "activity.addBlock": "＋ Добавить блок", "lesson.firstActivity": "Добавьте первое задание", "lesson.firstActivityHint": "Выберите тип блока: перетягивание, пропуск, порядок, соответствия и другие.", "lesson.save": "Сохранить урок", "lesson.create": "Создать урок",
        "field.instruction": "Инструкция", "field.instructionExample": "Например, соберите предложение", "field.taskText": "Текст задания", "field.mediaContent": "Ссылка или содержимое", "field.answer": "Правильный ответ", "field.enterText": "Введите текст или вставьте ссылку", "hint.drag": "слова в правильном порядке", "hint.blank": "используйте ___ для пропуска", "hint.options": "каждый вариант с новой строки", "hint.order": "каждый элемент с новой строки", "hint.sentences": "каждое предложение с новой строки", "hint.match": "пара в формате слово = перевод, одна на строку", "hint.columns": "категория: элемент, каждый с новой строки", "hint.table": "колонки разделяйте |, пустые ячейки отмечайте ___", "hint.select": "1-я строка: предложение с ___, далее варианты (или только варианты)", "hint.trueFalse": "утверждение для проверки", "hint.cards": "карточка: перевод, по одной на строку", "hint.answerSlash": "слова через /", "hint.answerText": "слово или фраза", "hint.answerChoice": "точный текст верного варианта", "hint.answerOrder": "правильный порядок через /", "hint.optional": "необязательно", "hint.correctChoice": "правильный вариант",
        "picker.title": "Выберите интерактивное задание", "picker.all": "Все", "picker.tests": "Тесты", "picker.media": "Медиа", "picker.other": "Другое", "picker.search": "Поиск блока…", "picker.back": "← К уроку",
        "activity.task": "Задание", "activity.letters": "Собрать слово из букв", "activity.lettersDesc": "Соберите слово из перемешанных букв.", "activity.pictureGaps": "Картинка с ответами", "activity.pictureGapsDesc": "Подпишите картинки: выберите слово или впишите ответ.", "activity.link": "Ссылка", "activity.linkDesc": "Кнопка, которая открывает страницу.", "activity.essay": "Эссе", "activity.drag": "Перетянуть слова", "activity.dragDesc": "Соберите предложение из слов в правильном порядке.", "activity.blank": "Заполнить пропуск", "activity.blankDesc": "Впишите подходящее слово в пропуск.", "activity.choice": "Тест", "activity.choiceDesc": "Выберите один правильный ответ.", "activity.order": "Расставить по порядку", "activity.orderDesc": "Расставьте элементы по порядку.", "activity.sentences": "Порядок предложений", "activity.sentencesDesc": "Соберите связный текст из предложений.", "activity.dropdown": "Один из вариантов", "activity.dropdownDesc": "Заполните пропуск, выбрав слово из списка.", "activity.trueFalse": "True или False", "activity.trueFalseDesc": "Оцените утверждение как верное или ложное.", "activity.table": "Заполнить таблицу", "activity.tableDesc": "Внесите ответы в таблицу.", "activity.match": "Соединить элементы", "activity.matchDesc": "Соедините слова и их значения.", "activity.columns": "Распределить по колонкам", "activity.columnsDesc": "Разложите карточки по категориям.", "activity.open": "Открытый ответ", "activity.openDesc": "Добавьте вопрос с ответом своими словами.", "activity.cards": "Флип-карточки", "activity.cardsDesc": "Создайте карточки со словом и переводом.", "activity.text": "Заголовок и текст", "activity.textDesc": "Пояснение с фото или эссе, которое пишет ученик.", "activity.video": "Видео", "activity.videoDesc": "Вставьте ссылку на видео.", "activity.audio": "Аудио", "activity.audioDesc": "Добавьте аудио или ссылку на запись.", "activity.image": "Картинка", "activity.imageDesc": "Добавьте изображение в урок.",
        "material.name": "Название", "material.example": "Например, Слова по теме «Еда»", "material.type": "Тип материала", "material.description": "Описание", "material.shortDescription": "Краткое описание", "material.url": "Ссылка (необязательно)", "material.add": "Добавить материал", "material.noDescription": "Без описания",
        "toast.classCreated": "Класс создан.", "toast.classUpdated": "Класс обновлён.", "toast.classDeleted": "Класс удалён.", "toast.lessonCreated": "Урок создан.", "toast.lessonUpdated": "Урок обновлён.", "toast.lessonDeleted": "Урок удалён.", "toast.activityUpdated": "Задание сохранено.", "toast.activityDeleted": "Задание удалено.", "toast.activityOrderSaved": "Порядок заданий сохранён.", "toast.materialAdded": "Материал добавлен в библиотеку.", "toast.materialDeleted": "Материал удалён.", "toast.createClassFirst": "Сначала создайте класс, чтобы назначить ему урок.", "toast.titleAndClass": "Укажите название урока и выберите класс.", "toast.httpUrl": "Ссылка должна начинаться с http:// или https://.", "toast.storageError": "Не удалось сохранить изменения в браузере. Проверьте доступ к локальному хранилищу.",
        "confirm.deleteClass": "Удалить класс «{name}»? Уроки останутся в списке без класса.", "confirm.deleteLesson": "Удалить урок «{name}»?", "confirm.deleteActivity": "Удалить это задание?", "confirm.deleteMaterial": "Удалить материал «{name}»?", "course.slovakA1": "Словацкий · A1", "course.slovakB1": "Словацкий · B1", "material.vocabulary": "Словарь", "material.document": "Документ", "material.audio": "Аудио", "material.video": "Видео", "material.link": "Ссылка"
    },
    en: {
        "nav.loading": "Opening section…",
        "nav.overview": "Overview", "nav.classes": "Classes", "nav.lessons": "Lessons", "nav.materials": "Materials", "nav.students": "Students", "nav.home": "← Home", "nav.label": "Main navigation", "brand.home": "SlovaSofi — home", "language.label": "Language", "menu.open": "Open menu", "header.notifications": "Notifications", "modal.close": "Close", "teacher.role": "Teacher", "school.profile": "School profile", "profile.open": "User profile: {name}", "profile.title": "User profile", "profile.signedOut": "Guest", "profile.notSignedIn": "You are not signed in", "profile.logout": "Sign out", "profile.login": "Sign in", "profile.logoutError": "Could not sign out. Please try again.", "profile.loadError": "Could not load the user profile.", "school.title": "School profile", "school.purpose": "The school profile is SlovaSofi’s shared workspace. It brings the school’s classes, lessons, and learning materials together.", "school.workspace": "Learning workspace", "school.workspaceDetail": "Shared classes, lessons, and materials", "notifications.title": "Notifications", "notifications.empty": "No notifications yet", "notifications.description": "Updates about classes, lessons, and students will appear here.", "class.noClass": "No class",
        "page.overview": "Overview", "page.classes": "Classes", "page.lessons": "Lessons", "page.materials": "Materials", "page.students": "Students", "pageTitle": "Teacher dashboard", "welcome.badge": "TEACHER DASHBOARD · SLOVASOFI", "welcome.title": "Good day, {name} 👋", "welcome.text": "Your lessons and materials in one place.", "welcome.storage": "✓ Demo data is saved in this browser", "action.createLesson": "＋ Create lesson",
        "stat.classes": "Classes created", "stat.students": "Students in classes", "stat.lessons": "Lessons created", "stat.materials": "Materials", "overview.recent": "Recent lessons", "overview.recentHint": "Lessons assigned to your classes", "overview.allLessons": "All lessons →", "overview.yourClasses": "Your classes", "overview.groups": "Student groups", "overview.allClasses": "All classes →",
        "classes.title": "Classes", "classes.description": "Create groups and assign individual lessons to them.", "classes.create": "＋ Create class", "classes.search": "Search classes…", "classes.lessons": "Lessons →", "classes.notFound": "No classes found", "classes.notFoundHint": "Change your search or create a new class.",
        "lessons.title": "Lessons", "lessons.description": "Build interactive activities and assign them to classes.", "lessons.add": "＋ Add lesson", "lessons.allClasses": "All classes", "lessons.search": "Search lessons…", "lessons.notFound": "No lessons yet", "lessons.notFoundHint": "Select “Add lesson” to choose activity types.", "lessons.blocks": "blocks", "lessons.block": "block", "lessons.task": "activity", "lessons.tasks": "activities",
        "materials.title": "Materials", "materials.description": "A shared library of files, links, and learning resources.", "materials.add": "＋ Add material", "materials.total": "Total materials: {count}", "materials.search": "Search materials…", "materials.open": "Open material ↗", "materials.inLibrary": "Added to library", "materials.notFound": "No materials found", "materials.notFoundHint": "Add your first material or change the search.",
        "students.title": "Students", "students.description": "Students organized by your classes.", "students.manage": "Manage classes", "students.total": "Total students: {count}", "students.search": "Search students…", "students.role": "SlovaSofi student", "students.notFound": "No students found", "students.notFoundHint": "Add students to classes to see them here.", "presence.online": "Online", "presence.offline": "Offline",
        "empty.noClasses": "No classes yet", "empty.createClass": "Create a class to assign lessons.", "empty.search": "Nothing found", "empty.changeSearch": "Try a different search.",
        "modal.editClass": "Edit class", "modal.newClass": "New class", "field.className": "Class name", "field.course": "Course or level", "field.students": "Students", "field.studentsPlaceholder": "Enter names separated by commas", "field.studentsHint": "Each name will be added as a student.", "action.addStudent": "＋ Add student", "field.exampleClass": "For example, Slovak A1", "field.exampleCourse": "For example, Slovak · A1", "action.cancel": "Cancel", "action.save": "Save", "action.createClass": "Create class", "action.delete": "Delete", "class.unnamedCourse": "Course not specified",
        "modal.editLesson": "Edit lesson", "modal.newLesson": "New lesson", "field.lessonTitle": "Lesson name", "field.exampleLesson": "For example, Lekcia 5. Rodina", "field.chooseClass": "Choose a class", "lesson.activities": "Lesson activities", "activity.addBlock": "＋ Add activity", "lesson.firstActivity": "Add your first activity", "lesson.firstActivityHint": "Choose a block: drag and drop, fill in the blank, ordering, matching, and more.", "lesson.save": "Save lesson", "lesson.create": "Create lesson",
        "field.instruction": "Instructions", "field.instructionExample": "For example, arrange the sentence", "field.taskText": "Activity text", "field.mediaContent": "Link or content", "field.answer": "Correct answer", "field.enterText": "Enter text or paste a link", "hint.drag": "words in the correct order", "hint.blank": "use ___ for the blank", "hint.options": "one option per line", "hint.order": "one item per line", "hint.sentences": "one sentence per line", "hint.match": "pair format word = translation, one per line", "hint.columns": "category: item, one per line", "hint.table": "separate columns with | and mark empty cells with ___", "hint.select": "line 1: sentence with ___, then options (or options only)", "hint.trueFalse": "statement to evaluate", "hint.cards": "card: translation, one per line", "hint.answerSlash": "separate words with /", "hint.answerText": "word or phrase", "hint.answerChoice": "exact text of the correct answer", "hint.answerOrder": "correct order separated by /", "hint.optional": "optional", "hint.correctChoice": "correct option",
        "picker.title": "Choose an interactive activity", "picker.all": "All", "picker.tests": "Quizzes", "picker.media": "Media", "picker.other": "Other", "picker.search": "Search activities…", "picker.back": "← Back to lesson",
        "activity.task": "Activity", "activity.letters": "Build the word", "activity.lettersDesc": "Put shuffled letters together to make a word.", "activity.pictureGaps": "Picture with answers", "activity.pictureGapsDesc": "Label pictures: choose a word or type the answer.", "activity.link": "Link button", "activity.linkDesc": "A button that opens a page.", "activity.essay": "Essay", "activity.drag": "Drag the words", "activity.dragDesc": "Build a sentence by arranging words in the correct order.", "activity.blank": "Fill in the blank", "activity.blankDesc": "Enter a suitable word in the blank.", "activity.choice": "Test", "activity.choiceDesc": "Select one correct answer.", "activity.order": "Put in order", "activity.orderDesc": "Arrange the items in the correct order.", "activity.sentences": "Order the sentences", "activity.sentencesDesc": "Build a coherent text from sentences.", "activity.dropdown": "Choose from options", "activity.dropdownDesc": "Fill in the blank by choosing a word from the list.", "activity.trueFalse": "True or False", "activity.trueFalseDesc": "Decide whether the statement is true or false.", "activity.table": "Complete the table", "activity.tableDesc": "Enter answers into a table.", "activity.match": "Match the items", "activity.matchDesc": "Match words with their meanings.", "activity.columns": "Sort into columns", "activity.columnsDesc": "Sort cards into categories.", "activity.open": "Open answer", "activity.openDesc": "Add a question for a free-form answer.", "activity.cards": "Flashcards", "activity.cardsDesc": "Create cards with a word and its translation.", "activity.text": "Heading and text", "activity.textDesc": "An explanation with a photo, or an essay the student writes.", "activity.video": "Video", "activity.videoDesc": "Insert a video link.", "activity.audio": "Audio", "activity.audioDesc": "Add audio or a recording link.", "activity.image": "Image", "activity.imageDesc": "Add an image to the lesson.",
        "material.name": "Name", "material.example": "For example, Food vocabulary", "material.type": "Material type", "material.description": "Description", "material.shortDescription": "Short description", "material.url": "Link (optional)", "material.add": "Add material", "material.noDescription": "No description",
        "toast.classCreated": "Class created.", "toast.classUpdated": "Class updated.", "toast.classDeleted": "Class deleted.", "toast.lessonCreated": "Lesson created.", "toast.lessonUpdated": "Lesson updated.", "toast.lessonDeleted": "Lesson deleted.", "toast.activityUpdated": "Activity saved.", "toast.activityDeleted": "Activity deleted.", "toast.activityOrderSaved": "Activity order saved.", "toast.materialAdded": "Material added to the library.", "toast.materialDeleted": "Material deleted.", "toast.createClassFirst": "Create a class first to assign it a lesson.", "toast.titleAndClass": "Enter a lesson name and choose a class.", "toast.httpUrl": "The link must start with http:// or https://.", "toast.storageError": "Could not save changes in this browser. Check local storage access.",
        "confirm.deleteClass": "Delete class “{name}”? Its lessons will remain unassigned.", "confirm.deleteLesson": "Delete lesson “{name}”?", "confirm.deleteActivity": "Delete this activity?", "confirm.deleteMaterial": "Delete material “{name}”?", "course.slovakA1": "Slovak · A1", "course.slovakB1": "Slovak · B1", "material.vocabulary": "Vocabulary", "material.document": "Document", "material.audio": "Audio", "material.video": "Video", "material.link": "Link"
    }
});
Object.assign(translations.ua, {
    "classes.inviteStudent": "＋ Запросити учня",
    "studentInvite.title": "Запросити учня до класу",
    "studentInvite.newMode": "Новий учень",
    "studentInvite.existingMode": "Із бази учнів",
    "studentInvite.name": "Ім’я учня",
    "studentInvite.email": "Email учня",
    "studentInvite.hint": "Учень отримає лист, щоб створити пароль і приєднатися до класу.",
    "studentInvite.selectExisting": "Виберіть учня",
    "studentInvite.loadingExisting": "Завантаження списку учнів…",
    "studentInvite.noExisting": "У цьому кабінеті поки немає учнів, яких можна додати.",
    "studentInvite.noneAvailable": "Усі учні з бази вже є в цьому класі.",
    "studentInvite.targetClass": "Клас: {name}",
    "studentInvite.existingHint": "Тут відображаються учні, уже пов’язані з вашим кабінетом. Повторне запрошення не надсилається.",
    "studentInvite.send": "Надіслати запрошення",
    "studentInvite.addExisting": "Додати до класу",
    "toast.studentInvited": "Запрошення надіслано.",
    "toast.studentInviteError": "Не вдалося надіслати запрошення:",
    "toast.studentAdded": "Учня додано до класу.",
    "toast.studentAddError": "Не вдалося додати учня:",
    "toast.studentListError": "Не вдалося завантажити список учнів:"
});
Object.assign(translations.ru, {
    "classes.inviteStudent": "＋ Пригласить ученика",
    "studentInvite.title": "Пригласить ученика в класс",
    "studentInvite.newMode": "Новый ученик",
    "studentInvite.existingMode": "Из базы учеников",
    "studentInvite.name": "Имя ученика",
    "studentInvite.email": "Email ученика",
    "studentInvite.hint": "Ученик получит письмо, чтобы создать пароль и вступить в класс.",
    "studentInvite.selectExisting": "Выберите ученика",
    "studentInvite.loadingExisting": "Загрузка списка учеников…",
    "studentInvite.noExisting": "В этом кабинете пока нет учеников, которых можно добавить.",
    "studentInvite.noneAvailable": "Все ученики из базы уже добавлены в этот класс.",
    "studentInvite.targetClass": "Класс: {name}",
    "studentInvite.existingHint": "Здесь отображаются ученики, уже связанные с вашим кабинетом. Повторное приглашение не отправляется.",
    "studentInvite.send": "Отправить приглашение",
    "studentInvite.addExisting": "Добавить в класс",
    "toast.studentInvited": "Приглашение отправлено.",
    "toast.studentInviteError": "Не удалось отправить приглашение:",
    "toast.studentAdded": "Ученик добавлен в класс.",
    "toast.studentAddError": "Не удалось добавить ученика:",
    "toast.studentListError": "Не удалось загрузить список учеников:"
});
Object.assign(translations.en, {
    "classes.inviteStudent": "＋ Invite student",
    "studentInvite.title": "Invite a student to class",
    "studentInvite.newMode": "New student",
    "studentInvite.existingMode": "From student directory",
    "studentInvite.name": "Student name",
    "studentInvite.email": "Student email",
    "studentInvite.hint": "The student will receive an email to set a password and join the class.",
    "studentInvite.selectExisting": "Choose a student",
    "studentInvite.loadingExisting": "Loading students…",
    "studentInvite.noExisting": "There are no students in this workspace that can be added.",
    "studentInvite.noneAvailable": "All students from the directory are already in this class.",
    "studentInvite.targetClass": "Class: {name}",
    "studentInvite.existingHint": "Only students already linked to your workspace appear here. No new invitation will be sent.",
    "studentInvite.send": "Send invitation",
    "studentInvite.addExisting": "Add to class",
    "toast.studentInvited": "Invitation sent.",
    "toast.studentInviteError": "Could not send invitation:",
    "toast.studentAdded": "Student added to the class.",
    "toast.studentAddError": "Could not add the student:",
    "toast.studentListError": "Could not load the student list:"
});
Object.assign(translations.ua, {
    "welcome.database": "✓ Дані синхронізуються з Supabase",
    "toast.databaseLoadError": "Не вдалося завантажити дані з бази:",
    "toast.staffLoadError": "Не вдалося завантажити список викладачів:",
    "toast.databaseSaveError": "Не вдалося зберегти дані в базі:"
});
Object.assign(translations.ru, {
    "welcome.database": "✓ Данные синхронизируются с Supabase",
    "toast.databaseLoadError": "Не удалось загрузить данные из базы:",
    "toast.staffLoadError": "Не удалось загрузить список преподавателей:",
    "toast.databaseSaveError": "Не удалось сохранить данные в базе:"
});
Object.assign(translations.en, {
    "welcome.database": "✓ Data syncs with Supabase",
    "toast.databaseLoadError": "Could not load data from the database:",
    "toast.staffLoadError": "Could not load the teacher list:",
    "toast.databaseSaveError": "Could not save data to the database:"
});
Object.assign(translations.ua, {
    "nav.overview": "Профіль",
    "page.overview": "Профіль",
    "profile.dashboardTitle": "Мій профіль",
    "profile.dashboardHint": "Персональний простір викладача SlovaSofi.",
    "lessons.unitEmpty": "Поки без уроків",
    "lessons.unitSubtitle": "Уроки цього рівня",
    "classes.teacherLabel": "Викладач класу",
    "classes.studentsLabel": "Учні в класі",
    "classes.noStudents": "Учнів поки немає"
});
Object.assign(translations.ru, {
    "nav.overview": "Профиль",
    "page.overview": "Профиль",
    "profile.dashboardTitle": "Мой профиль",
    "profile.dashboardHint": "Личное пространство преподавателя SlovaSofi.",
    "lessons.unitEmpty": "Пока без уроков",
    "lessons.unitSubtitle": "Уроки этого уровня",
    "classes.teacherLabel": "Преподаватель класса",
    "classes.studentsLabel": "Ученики в классе",
    "classes.noStudents": "Пока нет учеников"
});
Object.assign(translations.en, {
    "nav.overview": "Profile",
    "page.overview": "Profile",
    "profile.dashboardTitle": "My profile",
    "profile.dashboardHint": "Your personal SlovaSofi teacher space.",
    "lessons.unitEmpty": "No lessons yet",
    "lessons.unitSubtitle": "Lessons for this level",
    "classes.teacherLabel": "Class teacher",
    "classes.studentsLabel": "Students in this class",
    "classes.noStudents": "No students yet"
});
Object.assign(translations.ua, {
    "nav.calendar": "Календар",
    "page.calendar": "Календар",
    "calendar.title": "Розклад занять",
    "calendar.description": "Плануйте заняття для класів. Учні побачать розклад у своєму кабінеті.",
    "calendar.add": "＋ Додати заняття",
    "calendar.today": "Сьогодні",
    "calendar.empty": "На цей день занять немає",
    "calendar.noEvents": "Поки немає запланованих занять",
    "calendar.createFirst": "Додайте заняття — воно з’явиться тут і в розкладі учнів.",
    "calendar.newEvent": "Нове заняття",
    "calendar.editEvent": "Редагувати заняття",
    "calendar.titleLabel": "Тема заняття",
    "calendar.classLabel": "Клас",
    "calendar.lessonLabel": "Урок (необов’язково)",
    "calendar.noLesson": "Без прив’язки до уроку",
    "calendar.dateLabel": "Дата і час",
    "calendar.duration": "Тривалість",
    "calendar.minutes": "хв",
    "calendar.repeat": "Повтор",
    "calendar.noRepeat": "Не повторювати",
    "calendar.weekly": "Щотижня",
    "calendar.daily": "Щодня",
    "calendar.everyOtherDay": "Через день",
    "calendar.customDays": "Вибрати дні тижня",
    "calendar.repeatDaysLabel": "Дні проведення занять",
    "calendar.repeatDaysHint": "Оберіть один або кілька днів.",
    "calendar.monday": "Понеділок",
    "calendar.tuesday": "Вівторок",
    "calendar.wednesday": "Середа",
    "calendar.thursday": "Четвер",
    "calendar.friday": "П’ятниця",
    "calendar.saturday": "Субота",
    "calendar.sunday": "Неділя",
    "calendar.repeatUntil": "Повторювати до",
    "calendar.save": "Зберегти заняття",
    "calendar.delete": "Видалити заняття",
    "calendar.cancel": "Скасувати",
    "calendar.saved": "Заняття додано до розкладу.",
    "calendar.updated": "Розклад оновлено.",
    "calendar.deleted": "Заняття видалено.",
    "calendar.loadError": "Не вдалося завантажити розклад.",
    "calendar.saveError": "Не вдалося зберегти заняття:",
    "calendar.deleteConfirm": "Видалити заняття та всі його повтори?",
    "calendar.recurring": "Щотижня",
    "calendar.minutesShort": "хв",
    "calendar.noClasses": "Спочатку створіть клас, щоб запланувати заняття.",
    "calendar.soundReminder": "Незабаром заняття: {title}",
    "calendar.upcoming": "Найближчі заняття",
    "calendar.upcomingHint": "Наступні 30 днів",
    "calendar.open": "Відкрити календар →",
    "calendar.invalidDate": "Виберіть коректні дату й час.",
    "calendar.invalidClass": "Виберіть клас зі списку.",
    "calendar.invalidRepeat": "Дата завершення має бути в межах року від початку.",
    "calendar.invalidRepeatDays": "Оберіть щонайменше один день тижня.",
    "calendar.migrationRequired": "Календар ще не налаштований у базі. Адміністратор має застосувати міграції Supabase командою supabase db push."
});
Object.assign(translations.en, {
    "nav.calendar": "Calendar",
    "page.calendar": "Calendar",
    "calendar.title": "Class schedule",
    "calendar.description": "Schedule a class session. Students will see it in their dashboard.",
    "calendar.add": "＋ Add session",
    "calendar.today": "Today",
    "calendar.empty": "No sessions on this day",
    "calendar.noEvents": "No sessions scheduled yet",
    "calendar.createFirst": "Add a session to show it here and in your students' schedule.",
    "calendar.newEvent": "New session",
    "calendar.editEvent": "Edit session",
    "calendar.titleLabel": "Session topic",
    "calendar.classLabel": "Class",
    "calendar.lessonLabel": "Lesson (optional)",
    "calendar.noLesson": "No linked lesson",
    "calendar.dateLabel": "Date and time",
    "calendar.duration": "Duration",
    "calendar.minutes": "min",
    "calendar.repeat": "Repeat",
    "calendar.noRepeat": "Does not repeat",
    "calendar.weekly": "Weekly",
    "calendar.daily": "Every day",
    "calendar.everyOtherDay": "Every other day",
    "calendar.customDays": "Choose weekdays",
    "calendar.repeatDaysLabel": "Class days",
    "calendar.repeatDaysHint": "Select one or more weekdays.",
    "calendar.monday": "Monday",
    "calendar.tuesday": "Tuesday",
    "calendar.wednesday": "Wednesday",
    "calendar.thursday": "Thursday",
    "calendar.friday": "Friday",
    "calendar.saturday": "Saturday",
    "calendar.sunday": "Sunday",
    "calendar.repeatUntil": "Repeat until",
    "calendar.save": "Save session",
    "calendar.delete": "Delete session",
    "calendar.cancel": "Cancel",
    "calendar.saved": "Session added to the schedule.",
    "calendar.updated": "Schedule updated.",
    "calendar.deleted": "Session deleted.",
    "calendar.loadError": "Could not load the schedule.",
    "calendar.saveError": "Could not save the session:",
    "calendar.deleteConfirm": "Delete this session and all its repeats?",
    "calendar.recurring": "Weekly",
    "calendar.minutesShort": "min",
    "calendar.noClasses": "Create a class before scheduling a session.",
    "calendar.soundReminder": "Upcoming session: {title}",
    "calendar.upcoming": "Upcoming sessions",
    "calendar.upcomingHint": "Next 30 days",
    "calendar.open": "Open calendar →",
    "calendar.invalidDate": "Choose a valid date and time.",
    "calendar.invalidClass": "Choose a class from the list.",
    "calendar.invalidRepeat": "The repeat end date must be within one year.",
    "calendar.invalidRepeatDays": "Select at least one weekday.",
    "calendar.migrationRequired": "The calendar database is not set up yet. An administrator must apply the Supabase migrations with supabase db push."
});
for (const [language, labels] of Object.entries(SlovaI18n.locales({
    ua: {
        "activity.recording": "Запис вимови",
        "activity.recordingDesc": "Учень записує вимову слова або речення й надсилає її викладачу.",
        "activity.listeningQuiz": "Аудіювання з питаннями",
        "activity.listeningQuizDesc": "Одне аудіо та кілька питань із варіантами відповідей.",
        "activity.findError": "Знайди помилку в тексті",
        "activity.findErrorDesc": "Учень вибирає слово з помилкою та вводить виправлення.",
        "activity.hotspots": "Інтерактивне зображення",
        "activity.hotspotsDesc": "Позначте на зображенні слова, переклади й вимову.",
        "activity.vocabulary": "Словник уроку",
        "activity.vocabularyDesc": "Картки нових слів із перекладом та аудіо."
    },
    ru: {
        "activity.recording": "Запись произношения",
        "activity.recordingDesc": "Ученик записывает слово или фразу и отправляет преподавателю.",
        "activity.listeningQuiz": "Аудирование с вопросами",
        "activity.listeningQuizDesc": "Одно аудио и несколько вопросов с вариантами ответов.",
        "activity.findError": "Найди ошибку в тексте",
        "activity.findErrorDesc": "Ученик выбирает ошибочное слово и вводит исправление.",
        "activity.hotspots": "Интерактивная картинка",
        "activity.hotspotsDesc": "Отметьте на картинке слова, переводы и произношение.",
        "activity.vocabulary": "Словарь урока",
        "activity.vocabularyDesc": "Карточки новых слов с переводом и аудио."
    },
    en: {
        "activity.recording": "Pronunciation recording",
        "activity.recordingDesc": "Students record a word or sentence and send it to the teacher.",
        "activity.listeningQuiz": "Listening with questions",
        "activity.listeningQuizDesc": "One audio track followed by multiple-choice questions.",
        "activity.findError": "Find the text error",
        "activity.findErrorDesc": "Students select an incorrect word and enter a correction.",
        "activity.hotspots": "Interactive image",
        "activity.hotspotsDesc": "Mark words, translations, and pronunciation on an image.",
        "activity.vocabulary": "Lesson vocabulary",
        "activity.vocabularyDesc": "Words and phrases with translations, pronunciation and saved vocabulary."
    }
}))) Object.assign(translations[language], labels);
Object.assign(translations.ru, { "nav.calendar": "Календарь", "page.calendar": "Календарь" });
Object.assign(translations.ru, {
    "calendar.upcoming": "Ближайшие занятия",
    "calendar.upcomingHint": "Следующие 30 дней",
    "calendar.open": "Открыть календарь →",
    "calendar.invalidDate": "Выберите корректные дату и время.",
    "calendar.invalidClass": "Выберите класс из списка.",
    "calendar.invalidRepeat": "Дата повтора должна быть в пределах года после начала.",
    "calendar.daily": "Каждый день",
    "calendar.everyOtherDay": "Через день",
    "calendar.customDays": "Выбрать дни недели",
    "calendar.repeatDaysLabel": "Дни проведения занятий",
    "calendar.repeatDaysHint": "Выберите один или несколько дней.",
    "calendar.monday": "Понедельник",
    "calendar.tuesday": "Вторник",
    "calendar.wednesday": "Среда",
    "calendar.thursday": "Четверг",
    "calendar.friday": "Пятница",
    "calendar.saturday": "Суббота",
    "calendar.sunday": "Воскресенье",
    "calendar.invalidRepeatDays": "Выберите хотя бы один день недели.",
    "calendar.migrationRequired": "Календарь ещё не настроен в базе. Администратору нужно применить миграции Supabase командой supabase db push."
});
Object.assign(translations.ua, {
    "calendar.selectedDates": "Обрати конкретні дати",
    "calendar.selectedDatesLabel": "Дати занять",
    "calendar.selectedDatesHint": "Натискайте на дати в календарі. Час кожного заняття буде однаковим.",
    "calendar.selectedDatesCount": "Обрано дат: {count}",
    "calendar.invalidSelectedDates": "Оберіть дату початку та інші дати в межах року після неї."
});
Object.assign(translations.ru, {
    "calendar.selectedDates": "Выбрать конкретные даты",
    "calendar.selectedDatesLabel": "Даты занятий",
    "calendar.selectedDatesHint": "Нажимайте на даты в календаре. Время каждого занятия будет одинаковым.",
    "calendar.selectedDatesCount": "Выбрано дат: {count}",
    "calendar.invalidSelectedDates": "Выберите дату начала и остальные даты в пределах года после неё."
});
Object.assign(translations.en, {
    "calendar.selectedDates": "Choose specific dates",
    "calendar.selectedDatesLabel": "Session dates",
    "calendar.selectedDatesHint": "Select dates on the calendar. Each session will use the same time.",
    "calendar.selectedDatesCount": "Dates selected: {count}",
    "calendar.invalidSelectedDates": "Select the start date and any other dates within one year of it."
});
Object.assign(translations.ua, {
    "welcome.morning": "Доброго ранку, {name} ☀️",
    "welcome.day": "Добрий день, {name} 👋",
    "welcome.evening": "Добрий вечір, {name} 🌇",
    "welcome.night": "Ніч надворі — чого не спиш, {name}? 🌙"
});
Object.assign(translations.ru, {
    "welcome.morning": "Доброе утро, {name} ☀️",
    "welcome.day": "Добрый день, {name} 👋",
    "welcome.evening": "Добрый вечер, {name} 🌇",
    "welcome.night": "Ночь на дворе — чего не спишь, {name}? 🌙"
});
Object.assign(translations.en, {
    "welcome.morning": "Good morning, {name} ☀️",
    "welcome.day": "Good afternoon, {name} 👋",
    "welcome.evening": "Good evening, {name} 🌇",
    "welcome.night": "It's late — still up, {name}? 🌙"
});
Object.assign(translations.ua, {
    "theme.switchToDark": "Увімкнути нічну тему",
    "theme.switchToLight": "Увімкнути світлу тему",
    "theme.saveError": "Не вдалося зберегти налаштування теми."
});
Object.assign(translations.ru, {
    "theme.switchToDark": "Включить ночную тему",
    "theme.switchToLight": "Включить светлую тему",
    "theme.saveError": "Не удалось сохранить настройку темы."
});
Object.assign(translations.en, {
    "theme.switchToDark": "Switch to dark theme",
    "theme.switchToLight": "Switch to light theme",
    "theme.saveError": "Could not save the theme preference."
});

Object.assign(translations.ru, { 'note.title': 'Заметка', 'note.description': 'Подсказка для ученика или личная заметка учителя.' });
Object.assign(translations.ua, { 'note.title': 'Примітка', 'note.description': 'Підказка для учня або особиста примітка викладача.' });
Object.assign(translations.en, { 'note.title': 'Note', 'note.description': 'Student hint or private teacher note.' });
const staffLabels = SlovaI18n.locales({
    ua: {
        nav: "Викладачі", title: "Викладачі", description: "Викладачі керують своїми класами й учнями. Редагування спільних уроків можна надати окремо.",
        add: "＋ Додати викладача", empty: "Поки немає інших викладачів", emptyHint: "Додайте колегу та оберіть, що він зможе робити.",
        inviteTitle: "Додати викладача", editTitle: "Права доступу викладача", email: "Email викладача", role: "Роль", teacher: "Викладач",
        passwordTitle: "Створіть пароль", passwordHint: "Запрошення прийнято. Створіть пароль для входу до кабінету.", password: "Пароль (не менше 8 символів)", setPassword: "Зберегти пароль",
        permissions: "Додаткове право", viewClasses: "Перегляд класів і учнів", manageClasses: "Керування класами й учнями",
        viewLessons: "Перегляд і призначення уроків", editLessons: "Редагування спільних уроків",
        manageTeachers: "Запрошення й керування викладачами", cancel: "Скасувати", invite: "Надіслати запрошення",
        save: "Зберегти права", edit: "Змінити права", remove: "Зняти право редактора", removeConfirm: "Зняти право редагувати уроки у {email}?",
        memberRole: "Викладач", noPermission: "Виберіть хоча б одне право.", noEditor: "Без права редагувати уроки",
        added: "Викладача додано до кабінету. Якщо в нього ще немає акаунта, надіслано лист-запрошення.", updated: "Права доступу оновлено.",
        removed: "Доступ викладача відкликано.", error: "Не вдалося змінити доступ:"
    },
    ru: {
        nav: "Учителя", title: "Учителя", description: "Учителя управляют своими классами и учениками. Право редактировать общие уроки можно выдать отдельно.",
        add: "＋ Добавить учителя", empty: "Пока нет других учителей", emptyHint: "Добавьте коллегу и выберите, что ему разрешено.",
        inviteTitle: "Добавить учителя", editTitle: "Права доступа учителя", email: "Email учителя", role: "Роль", teacher: "Учитель",
        passwordTitle: "Создайте пароль", passwordHint: "Приглашение принято. Создайте пароль для входа в кабинет.", password: "Пароль (не менее 8 символов)", setPassword: "Сохранить пароль",
        permissions: "Дополнительное право", viewClasses: "Просмотр классов и учеников", manageClasses: "Управление классами и учениками",
        viewLessons: "Просмотр и назначение уроков", editLessons: "Редактирование общих уроков",
        manageTeachers: "Приглашение и управление учителями", cancel: "Отмена", invite: "Отправить приглашение",
        save: "Сохранить права", edit: "Изменить права", remove: "Снять права редактора", removeConfirm: "Снять право редактировать уроки у {email}?",
        memberRole: "Учитель", noPermission: "Выберите хотя бы одно право.", noEditor: "Без права редактировать уроки",
        added: "Учитель добавлен в кабинет. Если у него ещё нет аккаунта, отправлено приглашение.", updated: "Права доступа обновлены.",
        removed: "Доступ учителя отозван.", error: "Не удалось изменить доступ:"
    },
    en: {
        nav: "Teachers", title: "Teachers", description: "Teachers manage their own classes and students. Permission to edit shared lessons is optional.",
        add: "＋ Add teacher", empty: "No other teachers yet", emptyHint: "Invite a colleague and choose what they can do.",
        inviteTitle: "Add teacher", editTitle: "Teacher permissions", email: "Teacher email", role: "Role", teacher: "Teacher",
        passwordTitle: "Create a password", passwordHint: "Invitation accepted. Create a password to access your workspace.", password: "Password (at least 8 characters)", setPassword: "Save password",
        permissions: "Optional permission", viewClasses: "View classes and students", manageClasses: "Manage classes and students",
        viewLessons: "View and assign lessons", editLessons: "Edit shared lessons",
        manageTeachers: "Invite and manage teachers", cancel: "Cancel", invite: "Send invitation",
        save: "Save access", edit: "Edit access", remove: "Remove editor access", removeConfirm: "Remove lesson-editing access for {email}?",
        memberRole: "Teacher", noPermission: "Select at least one permission.", noEditor: "Cannot edit lessons",
        added: "Teacher added to the workspace. An invitation email was sent if they did not already have an account.", updated: "Permissions updated.",
        removed: "Teacher access removed.", error: "Could not update access:"
    }
});
