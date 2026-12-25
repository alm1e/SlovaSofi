// Тексты кабинета ученика. Подключается перед student.js.
globalThis.SlovaStudentCopy = (() => {
    const copy = SlovaI18n.locales({
        ua: {
            loading: "Завантаження…", activate: "Створіть пароль", activateHint: "Запрошення прийнято. Створіть пароль для входу до свого кабінету.",
            password: "Пароль (не менше 8 символів)", save: "Зберегти пароль", welcome: "Мій навчальний простір",
            welcomeHint: "Тут зібрані ваші класи та уроки від викладача.", login: "Увійти до кабінету",
            needInvite: "Щоб переглянути кабінет, увійдіть за посиланням із запрошення або через сторінку входу.",
            navClasses: "Мої класи", navLessons: "Мої уроки", classes: "Мої класи", classesHint: "Класи, до яких вас запросили.",
            lessons: "Мої уроки", lessonsHint: "Уроки, призначені для ваших класів.", class: "Клас", classCount: "класів",
            classLessons: "Уроки класу", allLessons: "Усі уроки",
            lessonCount: "уроків", activities: "завдань", noClasses: "Поки немає класів, пов’язаних з акаунтом.",
            noLessons: "Для цього класу поки не призначено уроків.", noAssignedLessons: "Викладач ще не призначив вам уроки.",
            openLesson: "Відкрити урок", back: "Назад до уроків", section: "Розділ", activity: "Завдання",
            noContent: "Викладач поки не додав вміст до цього завдання.", materials: "Матеріал",
            lessonTab: "Урок", homeworkTab: "Домашня робота", lessonSections: "Розділи уроку",
            homeworkSections: "Розділи домашньої роботи", previousSection: "← Назад", nextSection: "Далі →",
            openSections: "Відкрити розділи уроку", closeSections: "Закрити розділи",
            profileRole: "Учень", logout: "Вийти з профілю", home: "← На головну", language: "Мова",
            saveError: "Не вдалося зберегти пароль:", loadError: "Не вдалося завантажити кабінет:",
            logoutError: "Не вдалося вийти з профілю. Спробуйте ще раз.", imageAlt: "Зображення до завдання",
            checkAnswer: "Перевірити відповідь", checkAnswers: "Перевірити відповіді", correct: "Правильно!", incorrect: "Поки неправильно. Спробуйте ще раз.",
            submitted: "Відповідь збережено. Викладач зможе її перевірити.", saved: "Прогрес збережено.", draftSaveError: "Не вдалося зберегти чернетку:",
            completed: "Урок завершено!", homework: "Домашня робота", progress: "відповідей", progressSaved: "Чернетку збережено.",
            choose: "Виберіть відповідь", true: "Так", false: "Ні", "not-stated": "Невідомо",
            addWords: "Перетягуйте слова або натискайте на них, щоб скласти відповідь", yourAnswer: "Ваша відповідь", emptyAnswer: "Спочатку введіть відповідь.",
            moveUp: "Вище", moveDown: "Нижче", flip: "Показати переклад", hint: "Підказка", locked: "Закріплене слово", loading: "Завантаження уроку…",
            seekBack: "−5 с", seekForward: "+5 с", loopA: "Точка A", loopB: "Точка B", clearLoop: "Скасувати повтор", speed: "Швидкість", transcript: "Транскрипція"
        },
        ru: {
            loading: "Загрузка…", activate: "Создайте пароль", activateHint: "Приглашение принято. Создайте пароль для входа в личный кабинет.",
            password: "Пароль (не менее 8 символов)", save: "Сохранить пароль", welcome: "Моё учебное пространство",
            welcomeHint: "Здесь собраны ваши классы и уроки от преподавателя.", login: "Войти в кабинет",
            needInvite: "Чтобы открыть кабинет, войдите по ссылке из приглашения или через страницу входа.",
            navClasses: "Мои классы", navLessons: "Мои уроки", classes: "Мои классы", classesHint: "Классы, в которые вас пригласили.",
            lessons: "Мои уроки", lessonsHint: "Уроки, назначенные вашим классам.", class: "Класс", classCount: "классов",
            classLessons: "Уроки класса", allLessons: "Все уроки",
            lessonCount: "уроков", activities: "заданий", noClasses: "Пока нет классов, связанных с аккаунтом.",
            noLessons: "Для этого класса пока не назначены уроки.", noAssignedLessons: "Учитель пока не назначил вам уроки.",
            openLesson: "Открыть урок", back: "Назад к урокам", section: "Раздел", activity: "Задание",
            noContent: "Учитель пока не добавил содержимое этого задания.", materials: "Материал",
            lessonTab: "Урок", homeworkTab: "Домашняя работа", lessonSections: "Разделы урока",
            homeworkSections: "Разделы домашней работы", previousSection: "← Назад", nextSection: "Далее →",
            openSections: "Открыть разделы урока", closeSections: "Закрыть разделы",
            profileRole: "Ученик", logout: "Выйти из профиля", home: "← На главную", language: "Язык",
            saveError: "Не удалось сохранить пароль:", loadError: "Не удалось загрузить кабинет:",
            logoutError: "Не удалось выйти из профиля. Попробуйте ещё раз.", imageAlt: "Изображение к заданию",
            checkAnswer: "Проверить ответ", checkAnswers: "Проверить ответы", correct: "Правильно!", incorrect: "Пока неверно. Попробуйте ещё раз.",
            submitted: "Ответ сохранён. Преподаватель сможет его проверить.", saved: "Прогресс сохранён.", draftSaveError: "Не удалось сохранить черновик:",
            completed: "Урок завершён!", homework: "Домашняя работа", progress: "ответов", progressSaved: "Черновик сохранён.",
            choose: "Выберите ответ", true: "Да", false: "Нет", "not-stated": "Неизвестно",
            addWords: "Перетаскивайте слова или нажимайте на них, чтобы составить ответ", yourAnswer: "Ваш ответ", emptyAnswer: "Сначала введите ответ.",
            moveUp: "Выше", moveDown: "Ниже", flip: "Показать перевод", hint: "Подсказка", locked: "Закреплённое слово", loading: "Загрузка урока…",
            seekBack: "−5 с", seekForward: "+5 с", loopA: "Точка A", loopB: "Точка B", clearLoop: "Сбросить повтор", speed: "Скорость", transcript: "Транскрипция"
        },
        en: {
            loading: "Loading…", activate: "Create a password", activateHint: "Invitation accepted. Create a password to access your account.",
            password: "Password (at least 8 characters)", save: "Save password", welcome: "My learning space",
            welcomeHint: "Your classes and teacher-assigned lessons are all in one place.", login: "Sign in",
            needInvite: "Open your invitation link or sign in to access your dashboard.",
            navClasses: "My classes", navLessons: "My lessons", classes: "My classes", classesHint: "Classes you have been invited to.",
            lessons: "My lessons", lessonsHint: "Lessons assigned to your classes.", class: "Class", classCount: "classes",
            classLessons: "Class lessons", allLessons: "All lessons",
            lessonCount: "lessons", activities: "activities", noClasses: "No classes are linked to this account yet.",
            noLessons: "No lessons have been assigned to this class yet.", noAssignedLessons: "Your teacher has not assigned any lessons yet.",
            openLesson: "Open lesson", back: "Back to lessons", section: "Section", activity: "Activity",
            noContent: "Your teacher has not added content to this activity yet.", materials: "Material",
            lessonTab: "Lesson", homeworkTab: "Homework", lessonSections: "Lesson sections",
            homeworkSections: "Homework sections", previousSection: "← Previous", nextSection: "Next →",
            openSections: "Open lesson sections", closeSections: "Close sections",
            profileRole: "Student", logout: "Sign out", home: "← Home", language: "Language",
            saveError: "Could not save the password:", loadError: "Could not load the dashboard:",
            logoutError: "Could not sign out. Please try again.", imageAlt: "Activity image",
            checkAnswer: "Check answer", checkAnswers: "Check answers", correct: "Correct!", incorrect: "Not quite. Try again.",
            submitted: "Answer saved. Your teacher can review it.", saved: "Progress saved.", draftSaveError: "Could not save the draft:",
            completed: "Lesson completed!", homework: "Homework", progress: "answered", progressSaved: "Draft saved.",
            choose: "Choose an answer", true: "True", false: "False", "not-stated": "Not stated",
            addWords: "Drag or click words to build your answer", yourAnswer: "Your answer", emptyAnswer: "Enter an answer first.",
            moveUp: "Move up", moveDown: "Move down", flip: "Show translation", hint: "Hint", locked: "Locked word", loading: "Loading lesson…",
            seekBack: "−5 sec", seekForward: "+5 sec", loopA: "Set A", loopB: "Set B", clearLoop: "Clear loop", speed: "Speed", transcript: "Transcript"
        }
    });
    const saveCopy = SlovaI18n.locales({
        ua: { savingAnswer: "Зберігаємо відповідь…", answerSaved: "Відповіді збережено", answerPending: "Відповіді ще не збережено на сервері.", retrySave: "Повторити збереження", localUnavailable: "Браузер не дозволив створити резервну копію. Не закривайте вкладку до збереження.", recoverAnswers: "На цьому пристрої залишилися незбережені відповіді. Відновлення замінить відповідні відповіді в уроці.", restoreAnswers: "Відновити відповіді", exportAnswers: "Завантажити копію відповідей", discardAnswers: "Видалити копію", changedDraft: "Викладач змінив урок. Збережені відповіді можна завантажити, але не підставити в нову версію." },
        ru: { savingAnswer: "Сохраняем ответ…", answerSaved: "Ответы сохранены", answerPending: "Ответы ещё не сохранены на сервере.", retrySave: "Повторить сохранение", localUnavailable: "Браузер не разрешил создать резервную копию. Не закрывайте вкладку до сохранения.", recoverAnswers: "На этом устройстве остались несохранённые ответы. Восстановление заменит соответствующие ответы в уроке.", restoreAnswers: "Восстановить ответы", exportAnswers: "Скачать копию ответов", discardAnswers: "Удалить копию", changedDraft: "Учитель изменил урок. Сохранённые ответы можно скачать, но нельзя подставить в новую версию." },
        en: { savingAnswer: "Saving answer…", answerSaved: "Answers saved", answerPending: "Answers have not been saved to the server yet.", retrySave: "Retry saving", localUnavailable: "The browser could not keep a backup. Keep this tab open until saving succeeds.", recoverAnswers: "This device has unsaved answers. Restoring replaces the corresponding answers in this lesson.", restoreAnswers: "Restore answers", exportAnswers: "Download answer backup", discardAnswers: "Delete backup", changedDraft: "Your teacher changed this lesson. Download your answers to keep a copy; they cannot be restored to the new version." }
    });
    Object.keys(saveCopy).forEach(lang => Object.assign(copy[lang], saveCopy[lang]));
    const recoveryCopy = SlovaI18n.locales({
        ua: { retry: "Спробувати знову", unavailable: "Сервіс уроків тимчасово недоступний. Спробуйте ще раз пізніше.", connection: "Не вдалося з’єднатися із сервісом уроків. Перевірте інтернет і спробуйте знову.", profile: "Профіль учня", dashboardLoading: "Завантаження кабінету…" },
        ru: { retry: "Попробовать снова", unavailable: "Сервис уроков временно недоступен. Попробуйте ещё раз позже.", connection: "Не удалось связаться с сервисом уроков. Проверьте интернет и попробуйте снова.", profile: "Профиль ученика", dashboardLoading: "Загрузка кабинета…" },
        en: { retry: "Try again", unavailable: "The lesson service is temporarily unavailable. Please try again later.", connection: "Could not connect to the lesson service. Check your connection and try again.", profile: "Student profile", dashboardLoading: "Loading dashboard…" }
    });
    Object.keys(recoveryCopy).forEach((lang) => Object.assign(copy[lang], recoveryCopy[lang]));
    Object.assign(copy.ua, {
        navCalendar: "Календар",
        calendar: "Розклад занять",
        calendarHint: "Дата й час занять для ваших класів.",
        calendarEmpty: "Занять поки не заплановано.",
        calendarClass: "Клас",
        calendarLesson: "Урок",
        calendarWeekly: "Щотижня",
        calendarDaily: "Щодня",
        calendarEveryOtherDay: "Через день",
        calendarCustom: "За вибраними днями",
        calendarSelectedDates: "У вибрані дати",
        notifications: "Сповіщення",
        notificationsEmpty: "Найближчих занять немає.",
        openCalendar: "Відкрити календар →",
        reminder: "Незабаром заняття:"
    });
    Object.assign(copy.ru, {
        navCalendar: "Календарь",
        calendar: "Расписание занятий",
        calendarHint: "Дата и время занятий для ваших классов.",
        calendarEmpty: "Занятия пока не запланированы.",
        calendarClass: "Класс",
        calendarLesson: "Урок",
        calendarWeekly: "Каждую неделю",
        calendarDaily: "Каждый день",
        calendarEveryOtherDay: "Через день",
        calendarCustom: "В выбранные дни",
        calendarSelectedDates: "В выбранные даты",
        notifications: "Уведомления",
        notificationsEmpty: "Ближайших занятий нет.",
        openCalendar: "Открыть календарь →",
        reminder: "Скоро занятие:"
    });
    Object.assign(copy.en, {
        navCalendar: "Calendar",
        calendar: "Class schedule",
        calendarHint: "Dates and times for sessions in your classes.",
        calendarEmpty: "No sessions scheduled yet.",
        calendarClass: "Class",
        calendarLesson: "Lesson",
        calendarWeekly: "Weekly",
        calendarDaily: "Daily",
        calendarEveryOtherDay: "Every other day",
        calendarCustom: "On selected days",
        calendarSelectedDates: "On selected dates",
        notifications: "Notifications",
        notificationsEmpty: "No upcoming sessions.",
        openCalendar: "Open calendar →",
        reminder: "Upcoming session:"
    });
    Object.assign(copy.ua, {
        recordPronunciation: "Почати запис", stopRecording: "Зупинити запис", recording: "Запис…",
        uploadingRecording: "Збереження запису…", recordingSaved: "Запис збережено для викладача.",
        recordingError: "Не вдалося записати аудіо.", recordingUnsupported: "Браузер не підтримує запис аудіо.",
        chooseErrorWord: "Виберіть слово з помилкою й введіть виправлення.",
        correction: "Виправлення", selectHotspot: "Натисніть на позначку, щоб дізнатися слово.",
        hotspotAudio: "Прослухати вимову", microphonePermission: "Дозвольте доступ до мікрофона.",
        playsRemaining: "Залишилося прослуховувань: {count}", transcript: "Транскрипція"
    });
    Object.assign(copy.ru, {
        recordPronunciation: "Начать запись", stopRecording: "Остановить запись", recording: "Идёт запись…",
        uploadingRecording: "Сохранение записи…", recordingSaved: "Запись сохранена для преподавателя.",
        recordingError: "Не удалось записать аудио.", recordingUnsupported: "Браузер не поддерживает запись аудио.",
        chooseErrorWord: "Выберите слово с ошибкой и введите исправление.",
        correction: "Исправление", selectHotspot: "Нажмите на метку, чтобы узнать слово.",
        hotspotAudio: "Прослушать произношение", microphonePermission: "Разрешите доступ к микрофону.",
        playsRemaining: "Осталось прослушиваний: {count}", transcript: "Транскрипция"
    });
    Object.assign(copy.en, {
        recordPronunciation: "Start recording", stopRecording: "Stop recording", recording: "Recording…",
        uploadingRecording: "Saving recording…", recordingSaved: "Recording saved for your teacher.",
        recordingError: "Could not record audio.", recordingUnsupported: "Audio recording is not supported by this browser.",
        chooseErrorWord: "Select the incorrect word and enter a correction.",
        correction: "Correction", selectHotspot: "Select a marker to discover the word.",
        hotspotAudio: "Play pronunciation", microphonePermission: "Allow microphone access.",
        playsRemaining: "Listens remaining: {count}", transcript: "Transcript"
    });
    for (const [locale,message] of Object.entries({ua:'Урок змінився. Відкрийте його знову перед збереженням відповіді.',ru:'Урок изменился. Откройте его заново перед сохранением ответа.',en:'The lesson changed. Reopen it before saving an answer.',sk:'Lekcia sa zmenila. Pred uložením odpovede ju znova otvorte.',kk:'Сабақ өзгерді. Жауапты сақтамас бұрын оны қайта ашыңыз.'})) copy[locale].lessonChanged=message;
    return copy;
})();

// Words of the home page, the lesson bar and the phone menu, written out in every language.
globalThis.SlovaStudentShellCopy = {
    ua: { morning: "Доброго ранку, {name} ☀️", day: "Добрий день, {name} 👋", evening: "Добрий вечір, {name} 🌇", night: "Ніч надворі — чого не спиш, {name}? 🌙", badge: "КАБІНЕТ УЧНЯ · SLOVASOFI", statClasses: "Мої класи", statLessons: "Усього уроків", statFinished: "Пройдено уроків", sendRecording: "Надіслати запис", home: "Головна", lessons: "Уроки", calendar: "Календар", profile: "Профіль", language: "Мова", continueLesson: "Продовжити урок", startLesson: "Почати урок", continueButton: "Продовжити", startButton: "Почати", done: "Виконано: {done} з {total}", passed: "Пройдено: {done} з {total}", allDone: "Усі уроки пройдено", allDoneHint: "Нові уроки з’являться тут, коли їх призначить учитель.", nextClass: "Наступне заняття", noNextClass: "Занять поки не заплановано", today: "Сьогодні", tomorrow: "Завтра", minutes: "хв", back: "Назад", next: "Далі", toLessons: "До уроків", sections: "Розділи", step: "{done} з {total}" },
    ru: { morning: "Доброе утро, {name} ☀️", day: "Добрый день, {name} 👋", evening: "Добрый вечер, {name} 🌇", night: "Ночь на дворе — чего не спишь, {name}? 🌙", badge: "КАБИНЕТ УЧЕНИКА · SLOVASOFI", statClasses: "Мои классы", statLessons: "Всего уроков", statFinished: "Пройдено уроков", sendRecording: "Отправить запись", home: "Главная", lessons: "Уроки", calendar: "Календарь", profile: "Профиль", language: "Язык", continueLesson: "Продолжить урок", startLesson: "Начать урок", continueButton: "Продолжить", startButton: "Начать", done: "Выполнено: {done} из {total}", passed: "Пройдено: {done} из {total}", allDone: "Все уроки пройдены", allDoneHint: "Новые уроки появятся здесь, когда их назначит учитель.", nextClass: "Следующее занятие", noNextClass: "Занятий пока не запланировано", today: "Сегодня", tomorrow: "Завтра", minutes: "мин", back: "Назад", next: "Дальше", toLessons: "К урокам", sections: "Разделы", step: "{done} из {total}" },
    en: { morning: "Good morning, {name} ☀️", day: "Good afternoon, {name} 👋", evening: "Good evening, {name} 🌇", night: "It's late — still up, {name}? 🌙", badge: "STUDENT SPACE · SLOVASOFI", statClasses: "My classes", statLessons: "All lessons", statFinished: "Finished lessons", sendRecording: "Send recording", home: "Home", lessons: "Lessons", calendar: "Calendar", profile: "Profile", language: "Language", continueLesson: "Continue lesson", startLesson: "Start lesson", continueButton: "Continue", startButton: "Start", done: "Done: {done} of {total}", passed: "Finished: {done} of {total}", allDone: "All lessons finished", allDoneHint: "New lessons will appear here when your teacher assigns them.", nextClass: "Next class", noNextClass: "No classes scheduled yet", today: "Today", tomorrow: "Tomorrow", minutes: "min", back: "Back", next: "Next", toLessons: "To lessons", sections: "Sections", step: "{done} of {total}" },
    sk: { morning: "Dobré ráno, {name} ☀️", day: "Dobré popoludnie, {name} 👋", evening: "Dobrý večer, {name} 🌇", night: "Je neskoro — ešte nespíte, {name}? 🌙", badge: "ŽIACKA ZÓNA · SLOVASOFI", statClasses: "Moje triedy", statLessons: "Všetky lekcie", statFinished: "Dokončené lekcie", sendRecording: "Odoslať nahrávku", home: "Domov", lessons: "Lekcie", calendar: "Kalendár", profile: "Profil", language: "Jazyk", continueLesson: "Pokračovať v lekcii", startLesson: "Začať lekciu", continueButton: "Pokračovať", startButton: "Začať", done: "Hotovo: {done} z {total}", passed: "Dokončené: {done} z {total}", allDone: "Všetky lekcie sú hotové", allDoneHint: "Nové lekcie sa tu objavia, keď ich priradí učiteľ.", nextClass: "Najbližšia hodina", noNextClass: "Zatiaľ nie je naplánovaná žiadna hodina", today: "Dnes", tomorrow: "Zajtra", minutes: "min", back: "Späť", next: "Ďalej", toLessons: "K lekciám", sections: "Časti", step: "{done} z {total}" },
    kk: { morning: "Қайырлы таң, {name} ☀️", day: "Қайырлы күн, {name} 👋", evening: "Қайырлы кеш, {name} 🌇", night: "Кеш болды — әлі ұйықтамадыңыз ба, {name}? 🌙", badge: "ОҚУШЫ КАБИНЕТІ · SLOVASOFI", statClasses: "Сыныптар", statLessons: "Барлық сабақ", statFinished: "Өтілген сабақ", sendRecording: "Жазбаны жіберу", home: "Басты бет", lessons: "Сабақтар", calendar: "Күнтізбе", profile: "Профиль", language: "Тіл", continueLesson: "Сабақты жалғастыру", startLesson: "Сабақты бастау", continueButton: "Жалғастыру", startButton: "Бастау", done: "Орындалды: {done}/{total}", passed: "Аяқталды: {done}/{total}", allDone: "Барлық сабақ аяқталды", allDoneHint: "Мұғалім жаңа сабақ тағайындағанда, ол осында шығады.", nextClass: "Келесі сабақ уақыты", noNextClass: "Әзірге сабақ жоспарланбаған", today: "Бүгін", tomorrow: "Ертең", minutes: "мин", back: "Артқа", next: "Әрі қарай", toLessons: "Сабақтарға", sections: "Бөлімдер", step: "{done}/{total}" }
};
