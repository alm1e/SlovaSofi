const loginTranslations = SlovaI18n.locales({
    ua: {
        login_title: "Вхід до кабінету",
        login_subtitle: "Увійдіть, щоб переглянути свої курси та уроки.",
        email_label: "Електронна пошта",
        password_label: "Пароль",
        login_button: "Увійти",
        back_home: "Повернутися на головну",
        email_placeholder: "Введіть електронну пошту",
        password_placeholder: "Введіть пароль",
        forgot_password: "Забули пароль?"
    },
    ru: {
        login_title: "Вход в личный кабинет",
        login_subtitle: "Войдите, чтобы посмотреть свои курсы и уроки.",
        email_label: "Электронная почта",
        password_label: "Пароль",
        login_button: "Войти",
        back_home: "Вернуться на главную",
        email_placeholder: "Введите электронную почту",
        password_placeholder: "Введите пароль",
        forgot_password: "Забыли пароль?"
    },
    en: {
        login_title: "Sign in",
        login_subtitle: "Sign in to view your courses and lessons.",
        email_label: "Email address",
        password_label: "Password",
        login_button: "Sign in",
        back_home: "Back to home",
        email_placeholder: "Enter your email",
        password_placeholder: "Enter your password",
        forgot_password: "Forgot password?"
    }
});

const inviteText = {
    ua: { no_account: "Немає акаунта?", book_trial: "Запишіться на пробний урок" },
    ru: { no_account: "Нет аккаунта?", book_trial: "Запишитесь на пробный урок" },
    en: { no_account: "No account?", book_trial: "Book a trial lesson" },
    sk: { no_account: "Nemáte účet?", book_trial: "Prihláste sa na skúšobnú lekciu" },
    kk: { no_account: "Аккаунтыңыз жоқ па?", book_trial: "Сынақ сабаққа жазылыңыз" }
};

function setLoginLanguage(lang) {
    const translations = loginTranslations[lang] && { ...loginTranslations[lang], ...inviteText[lang] };
    if (!translations) return;

    document.querySelectorAll("[data-key]").forEach((element) => {
        element.textContent = translations[element.dataset.key] || "";
    });

    document.getElementById("email").placeholder = translations.email_placeholder;
    document.getElementById("password").placeholder = translations.password_placeholder;

    document.querySelectorAll(".btn-lang-item[data-lang]").forEach((button) => {
        const isSelected = button.dataset.lang === lang;
        button.classList.toggle("active", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
    });

    document.documentElement.lang = lang === "ua" ? "uk" : lang;
    try { localStorage.setItem("siteLanguage", lang); } catch { /* The selected language still applies to this page. */ }
}

document.querySelectorAll(".btn-lang-item[data-lang]").forEach((button) => {
    button.addEventListener("click", () => setLoginLanguage(button.dataset.lang));
});

let savedLoginLanguage;
try { savedLoginLanguage = localStorage.getItem("siteLanguage"); } catch { /* The default remains available. */ }
setLoginLanguage(SlovaI18n.languages.includes(savedLoginLanguage) ? savedLoginLanguage : "ua");
