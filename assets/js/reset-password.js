(() => {
    const translations = SlovaI18n.locales({
        ua: {
            same: "Це ваш поточний пароль. Придумайте інший.", weak: "Цей пароль занадто простий. Придумайте довший, з літерами й цифрами.", offline: "Не вдалося підключитися. Спробуйте ще раз.",
            account: "Акаунт: {email}",
            title: "Створіть новий пароль", description: "Введіть новий пароль для свого облікового запису.",
            password: "Новий пароль (не менше 8 символів)", confirm: "Повторіть пароль",
            save: "Зберегти пароль", login: "Повернутися до входу", dashboard: "Відкрити кабінет",
            invalidTitle: "Посилання не працює",
            invalid: "Посилання недійсне або застаріле. Запросіть відновлення пароля ще раз.",
            mismatch: "Паролі не збігаються.", failed: "Не вдалося змінити пароль. Запросіть нове посилання.",
            success: "Пароль змінено. Тепер можна відкрити кабінет."
        },
        ru: {
            same: "Это ваш текущий пароль. Придумайте другой.", weak: "Этот пароль слишком простой. Придумайте длиннее, с буквами и цифрами.", offline: "Не удалось подключиться. Попробуйте ещё раз.",
            account: "Аккаунт: {email}",
            title: "Создайте новый пароль", description: "Введите новый пароль для своей учётной записи.",
            password: "Новый пароль (не менее 8 символов)", confirm: "Повторите пароль",
            save: "Сохранить пароль", login: "Вернуться ко входу", dashboard: "Открыть кабинет",
            invalidTitle: "Ссылка не работает",
            invalid: "Ссылка недействительна или устарела. Запросите восстановление пароля ещё раз.",
            mismatch: "Пароли не совпадают.", failed: "Не удалось изменить пароль. Запросите новую ссылку.",
            success: "Пароль изменён. Теперь можно открыть кабинет."
        },
        en: {
            same: "This is your current password. Choose a different one.", weak: "This password is too simple. Choose a longer one with letters and numbers.", offline: "Could not connect. Please try again.",
            account: "Account: {email}",
            title: "Create a new password", description: "Enter a new password for your account.",
            password: "New password (at least 8 characters)", confirm: "Confirm password",
            save: "Save password", login: "Back to sign in", dashboard: "Open dashboard",
            invalidTitle: "Reset link unavailable",
            invalid: "This link is invalid or expired. Request a new password reset email.",
            mismatch: "The passwords do not match.", failed: "Could not change the password. Request a new link.",
            success: "Password changed. You can now open your dashboard."
        }
    });
    let copy;
    let state = "checking";
    let statusKey = "";
    let email = "";
    // Read before anything else: an expired link must not open the form for whoever is already signed in here.
    const linkFailed = new URLSearchParams(location.hash.slice(1)).has("error") || new URLSearchParams(location.search).has("error");
    const form = document.getElementById("resetPasswordForm");
    const message = document.getElementById("resetMessage");
    const actions = document.getElementById("resetLinkActions");
    const title = document.getElementById("resetTitle");
    const description = document.getElementById("resetDescription");
    const showMessage = (key = "") => {
        statusKey = key;
        message.textContent = copy[key] || "";
        message.className = "mb-3 text-danger";
    };
    const showAccount = () => {
        const account = document.getElementById("resetAccount");
        account.textContent = email ? copy.account.replace("{email}", () => email) : "";
        account.hidden = !email || state !== "ready";
    };
    const showInvalidLink = () => {
        state = "invalid";
        title.textContent = copy.invalidTitle;
        description.textContent = copy.invalid;
        form.hidden = true;
        actions.hidden = false;
    };

    const languageButtons = document.querySelectorAll("[data-lang]");
    function setLanguage(language) {
        if (!SlovaI18n.languages.includes(language)) language = "ua";
        copy = translations[language];
        document.documentElement.lang = language === "ua" ? "uk" : language;
        document.title = `${copy.title} | SlovaSofi`;
        title.textContent = state === "invalid" ? copy.invalidTitle : copy.title;
        description.textContent = state === "invalid" ? copy.invalid : state === "done" ? copy.success : copy.description;
        document.getElementById("passwordLabel").textContent = copy.password;
        document.getElementById("confirmLabel").textContent = copy.confirm;
        document.getElementById("savePasswordButton").textContent = copy.save;
        document.getElementById("loginLink").textContent = state === "done" ? copy.dashboard : copy.login;
        languageButtons.forEach(button => {
            const active = button.dataset.lang === language;
            button.classList.toggle("active", active);
            button.setAttribute("aria-pressed", String(active));
        });
        showMessage(statusKey);
        showAccount();
    }

    let savedLanguage;
    try { savedLanguage = localStorage.getItem("siteLanguage"); } catch { /* The default remains available. */ }
    setLanguage(savedLanguage);
    languageButtons.forEach(button => button.addEventListener("click", () => {
        setLanguage(button.dataset.lang);
        try { localStorage.setItem("siteLanguage", button.dataset.lang); } catch { /* The selected language still applies to this page. */ }
    }));

    async function start() {
        if (linkFailed || !window.supabaseClient) {
            showInvalidLink();
            return;
        }
        const { data, error } = await window.supabaseClient.auth.getSession();
        if (error) {
            console.error("Could not validate password recovery session.", error);
            showInvalidLink();
            return;
        }
        if (!data.session) {
            showInvalidLink();
            return;
        }
        state = "ready";
        email = data.session.user?.email || "";
        showAccount();
        form.hidden = false;
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const button = document.getElementById("savePasswordButton");
        if (state !== "ready" || button.disabled) return;
        const password = document.getElementById("newPassword").value;
        if (password !== document.getElementById("confirmPassword").value) {
            showMessage("mismatch");
            document.getElementById("confirmPassword").focus();
            return;
        }
        button.disabled = true;
        showMessage();
        try {
            const { error } = await window.supabaseClient.auth.updateUser({ password });
            if (error) throw error;
            state = "done";
            showAccount();
            history.replaceState(null, "", location.pathname);
            form.reset();
            form.hidden = true;
            actions.hidden = false;
            description.textContent = copy.success;
            document.getElementById("loginLink").textContent = copy.dashboard;
            document.getElementById("loginLink").focus();
        } catch (error) {
            console.error("Could not update the account password.", error);
            showMessage(error.code === "same_password" ? "same" : error.code === "weak_password" ? "weak" : error.name === "AuthRetryableFetchError" ? "offline" : "failed");
        } finally {
            button.disabled = false;
        }
    });

    start().catch((error) => {
        console.error("Could not initialize password recovery.", error);
        showInvalidLink();
    });
})();
