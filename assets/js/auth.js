const loginForm = document.getElementById("loginForm");
const loginMessages = SlovaI18n.locales({
    ua: { offline: "Не вдалося підключитися. Спробуйте ще раз.", invalid: "Не вдалося увійти. Перевірте пошту й пароль.", success: "Ви увійшли. Відкриваємо кабінет…", session: "Не вдалося перевірити збережений сеанс. Ви можете увійти ще раз." },
    ru: { offline: "Не удалось подключиться. Попробуйте ещё раз.", invalid: "Не удалось войти. Проверьте почту и пароль.", success: "Вход выполнен. Открываем кабинет…", session: "Не удалось проверить сохранённую сессию. Вы можете войти ещё раз." },
    en: { offline: "Could not connect. Please try again.", invalid: "Could not sign in. Check your email and password.", success: "Signed in. Opening your dashboard…", session: "Could not verify the saved session. You can sign in again." },
    sk: { offline: "Pripojenie sa nepodarilo. Skúste to znova.", invalid: "Prihlásenie sa nepodarilo. Skontrolujte e-mail a heslo.", success: "Prihlásenie prebehlo úspešne. Otvárame váš účet…", session: "Uložené prihlásenie sa nepodarilo overiť. Môžete sa prihlásiť znova." },
    kk: { offline: "Қосылу мүмкін болмады. Қайталап көріңіз.", invalid: "Кіру мүмкін болмады. Электрондық пошта мен құпиясөзді тексеріңіз.", success: "Сіз кірдіңіз. Жеке кабинет ашылып жатыр…", session: "Сақталған сеансты тексеру мүмкін болмады. Қайта кіре аласыз." }
});

const authProblems = {
    ua: { offline: loginMessages.ua.offline, wait: "Забагато спроб. Зачекайте хвилину й спробуйте ще раз. Якщо не допоможе, повторіть за годину.", unconfirmed: "Пошту ще не підтверджено. Відкрийте посилання з листа або натисніть «Забули пароль?», щоб отримати новий лист.", deadLink: "Посилання вже використане або застаріло. Спробуйте увійти. Якщо не виходить, натисніть «Забули пароль?»." },
    ru: { offline: loginMessages.ru.offline, wait: "Слишком много попыток. Подождите минуту и попробуйте ещё раз. Если не поможет, повторите через час.", unconfirmed: "Почта ещё не подтверждена. Откройте ссылку из письма или нажмите «Забыли пароль?», чтобы получить новое письмо.", deadLink: "Ссылка уже использована или устарела. Попробуйте войти. Если не получается, нажмите «Забыли пароль?»." },
    en: { offline: loginMessages.en.offline, wait: "Too many attempts. Wait a minute and try again. If that doesn't help, try again in an hour.", unconfirmed: "Your email is not confirmed yet. Open the link in the email, or choose “Forgot password?” to get a new one.", deadLink: "This link has already been used or has expired. Try signing in. If that doesn't work, choose “Forgot password?”." },
    sk: { offline: loginMessages.sk.offline, wait: "Príliš veľa pokusov. Počkajte minútu a skúste to znova. Ak to nepomôže, skúste to o hodinu.", unconfirmed: "E-mail ešte nie je potvrdený. Otvorte odkaz z e-mailu alebo kliknite na „Zabudli ste heslo?“ a pošleme vám nový.", deadLink: "Odkaz už bol použitý alebo jeho platnosť vypršala. Skúste sa prihlásiť. Ak to nejde, kliknite na „Zabudli ste heslo?“." },
    kk: { offline: loginMessages.kk.offline, wait: "Әрекет тым көп. Бір минут күтіп, қайталап көріңіз. Көмектеспесе, бір сағаттан кейін қайталаңыз.", unconfirmed: "Электрондық пошта әлі расталмаған. Хаттағы сілтемені ашыңыз немесе жаңа хат алу үшін «Құпиясөзді ұмыттыңыз ба?» түймесін басыңыз.", deadLink: "Сілтеме бұрын пайдаланылған немесе мерзімі өткен. Кіріп көріңіз. Болмаса, «Құпиясөзді ұмыттыңыз ба?» түймесін басыңыз." }
};

function authLanguage() {
    const language = document.documentElement.lang === "uk" ? "ua" : document.documentElement.lang;
    return authProblems[language] ? language : "ua";
}

// Supabase returns connection failures as errors instead of throwing them.
function authProblem(error) {
    if (error.name === "AuthRetryableFetchError") return "offline";
    if (error.status === 429) return "wait";
    if (error.code === "email_not_confirmed") return "unconfirmed";
    return "";
}

function linkFailed() {
    return new URLSearchParams(location.hash.slice(1)).has("error") || new URLSearchParams(location.search).has("error");
}

function showLoginMessage(key, success = false) {
    const message = document.getElementById("authMessage");
    const language = authLanguage();
    message.textContent = loginMessages[language][key] || authProblems[language][key];
    message.className = `mb-3 ${success ? "text-success" : "text-danger"}`;
}

async function dashboardPathFor(user) {
    const { data: profile, error } = await window.supabaseClient.from("profiles")
        .select("role").eq("id", user.id).single();
    if (error) throw error;
    return ["teacher", "director", "admin"].includes(profile?.role) ? "teacher.html" : "student.html";
}

async function restoreSavedSession() {
    if (!loginForm || !window.supabaseClient) return;
    try {
        const { data: { session }, error } = await window.supabaseClient.auth.getSession();
        if (error) throw error;
        if (session) window.location.replace(await dashboardPathFor(session.user));
    } catch (error) {
        console.error("Could not restore the saved sign-in session.", error);
        showLoginMessage("session");
    }
}

if (loginForm && linkFailed()) {
    showLoginMessage("deadLink");
    history.replaceState(null, "", location.pathname);
}

void restoreSavedSession();

loginForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const message = document.getElementById("authMessage");
    const button = loginForm.querySelector('button[type="submit"]');
    const forgotButton = document.getElementById("forgotPasswordButton");
    if (button.disabled || forgotButton.disabled) return;

    if (!window.supabaseClient) {
        showLoginMessage("offline");
        return;
    }

    button.disabled = true;
    forgotButton.disabled = true;
    message.textContent = "";

    const email = loginForm.elements.email.value.trim();
    const password = loginForm.elements.password.value;

    try {
        const { data, error } = await window.supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            showLoginMessage(authProblem(error) || "invalid");
            return;
        }

        const dashboard = await dashboardPathFor(data.user);
        showLoginMessage("success", true);
        window.location.assign(dashboard);
    } catch {
        showLoginMessage("offline");
    } finally {
        button.disabled = false;
        forgotButton.disabled = false;
    }
});

document.getElementById("forgotPasswordButton")?.addEventListener("click", async (event) => {
    event.preventDefault();
    event.stopPropagation();
    
    const message = document.getElementById("authMessage");
    const button = event.currentTarget;
    const submit = loginForm.querySelector('button[type="submit"]');
    if (button.disabled || submit.disabled) return;
    const emailInput = document.getElementById("email");
    const language = authLanguage();
    const messages = SlovaI18n.locales({
        ua: {
            email: "Введіть коректну електронну пошту.",
            connection: "Не вдалося підключитися до Supabase. Спробуйте ще раз.",
            error: "Не вдалося надіслати лист для відновлення пароля. Перевірте, чи адреса пошти правильна, або спробуйте пізніше.",
            sent: "Якщо акаунт із цією адресою існує, на пошту надіслано посилання для зміни пароля. Перевірте теку Спам, якщо не бачите листа."
        },
        ru: {
            email: "Введите корректный адрес электронной почты.",
            connection: "Не удалось подключиться к Supabase. Попробуйте ещё раз.",
            error: "Не удалось отправить письмо для восстановления пароля. Проверьте, правильно ли введён адрес почты, или попробуйте позже.",
            sent: "Если аккаунт с этим адресом существует, на почту отправлена ссылка для смены пароля. Проверьте папку Спам, если не видите письма."
        },
        en: {
            email: "Enter a valid email address.",
            connection: "Could not connect to Supabase. Please try again.",
            error: "Could not send the password reset email. Check that the email address is correct, or try again later.",
            sent: "If an account exists for this address, a password reset link has been sent to your email. Check your spam folder if you don't see it."
        }
    });
    const copy = messages[language] || messages.ua;
    if (!emailInput.value.trim() || !emailInput.checkValidity()) {
        message.textContent = copy.email;
        message.className = "mb-3 text-danger";
        emailInput.focus();
        return;
    }
    if (!window.supabaseClient) {
        message.textContent = copy.connection;
        message.className = "mb-3 text-danger";
        return;
    }
    button.disabled = true;
    submit.disabled = true;
    message.textContent = "";
    try {
        const redirectTo = new URL("reset-password.html", window.location.href).href;
        const { error } = await window.supabaseClient.auth.resetPasswordForEmail(emailInput.value.trim(), { redirectTo });
        if (error) {
            console.error("Could not request password recovery.", error);
            message.textContent = authProblems[language][authProblem(error)] || copy.error;
            message.className = "mb-3 text-danger";
            return;
        }
        message.textContent = copy.sent;
        message.className = "mb-3 text-success";
    } catch (error) {
        console.error("Could not request password recovery.", error);
        message.textContent = copy.connection;
        message.className = "mb-3 text-danger";
    } finally {
        button.disabled = false;
        submit.disabled = false;
    }
});
