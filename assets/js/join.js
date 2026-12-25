// Registration of an invited student. Two ways lead here: a one-time link from a teacher (#token) and an invitation e-mail (?invited=1).
(() => {
    const copy = {
        ua: {
            title: "Створіть обліковий запис", checking: "Перевіряємо запрошення…", subtitle: "Вас запросили до SlovaSofi. Заповніть форму, щоб увійти до свого кабінету.", firstName: "Ім’я", lastName: "Прізвище", email: "Електронна пошта", emailHint: "Перевірте адресу: з нею ви будете входити й відновлювати пароль.", password: "Придумайте пароль (не менше 8 символів)", confirmPassword: "Повторіть пароль", submit: "Створити обліковий запис", login: "У мене вже є обліковий запис",
            signedIn: "Зараз у цьому браузері ввійшов {email}. Після реєстрації тут відкриється новий обліковий запис.", nameRequired: "Введіть ім’я.", mismatch: "Паролі не збігаються.", INVITE_INVALID: "Посилання неправильне. Скопіюйте його повністю або попросіть викладача надіслати нове.", INVITE_USED: "Це посилання вже використали. Увійдіть зі своєю поштою та паролем.", INVITE_EXPIRED: "Термін дії посилання минув. Попросіть викладача надіслати нове.", EMAIL_EXISTS: "З цією поштою вже є обліковий запис. Увійдіть або вкажіть іншу адресу.", BAD_EMAIL: "Перевірте адресу пошти.", WEAK_PASSWORD: "Пароль має містити від 8 до 72 символів і не бути надто простим.", failed: "Не вдалося підключитися. Перевірте інтернет і спробуйте ще раз."
        },
        ru: {
            title: "Создайте аккаунт", checking: "Проверяем приглашение…", subtitle: "Вас пригласили в SlovaSofi. Заполните форму, чтобы войти в свой кабинет.", firstName: "Имя", lastName: "Фамилия", email: "Электронная почта", emailHint: "Проверьте адрес: с ним вы будете входить и восстанавливать пароль.", password: "Придумайте пароль (не менее 8 символов)", confirmPassword: "Повторите пароль", submit: "Создать аккаунт", login: "У меня уже есть аккаунт",
            signedIn: "Сейчас в этом браузере вошёл {email}. После регистрации здесь откроется новый аккаунт.", nameRequired: "Введите имя.", mismatch: "Пароли не совпадают.", INVITE_INVALID: "Ссылка неверная. Скопируйте её целиком или попросите преподавателя отправить новую.", INVITE_USED: "Эту ссылку уже использовали. Войдите со своей почтой и паролем.", INVITE_EXPIRED: "Срок действия ссылки истёк. Попросите преподавателя отправить новую.", EMAIL_EXISTS: "С этой почтой уже есть аккаунт. Войдите или укажите другой адрес.", BAD_EMAIL: "Проверьте адрес почты.", WEAK_PASSWORD: "Пароль должен содержать от 8 до 72 символов и не быть слишком простым.", failed: "Не удалось подключиться. Проверьте интернет и попробуйте ещё раз."
        },
        en: {
            title: "Create your account", checking: "Checking the invitation…", subtitle: "You have been invited to SlovaSofi. Fill in the form to open your account.", firstName: "First name", lastName: "Last name", email: "E-mail", emailHint: "Check the address: you will use it to sign in and to reset your password.", password: "Choose a password (at least 8 characters)", confirmPassword: "Repeat the password", submit: "Create account", login: "I already have an account",
            signedIn: "{email} is signed in to this browser. After registration the new account will open here.", nameRequired: "Enter your first name.", mismatch: "The passwords do not match.", INVITE_INVALID: "The link is not valid. Copy the whole link or ask your teacher for a new one.", INVITE_USED: "This link has already been used. Sign in with your e-mail and password.", INVITE_EXPIRED: "The link has expired. Ask your teacher for a new one.", EMAIL_EXISTS: "This e-mail already has an account. Sign in or enter another address.", BAD_EMAIL: "Check the e-mail address.", WEAK_PASSWORD: "The password must have 8 to 72 characters and must not be too simple.", failed: "Could not connect. Check your internet connection and try again."
        },
        sk: {
            title: "Vytvorte si účet", checking: "Overujeme pozvánku…", subtitle: "Boli ste pozvaní do SlovaSofi. Vyplňte formulár a otvorí sa vám váš účet.", firstName: "Meno", lastName: "Priezvisko", email: "E-mail", emailHint: "Skontrolujte adresu: budete sa ňou prihlasovať a obnovovať heslo.", password: "Vymyslite si heslo (aspoň 8 znakov)", confirmPassword: "Zopakujte heslo", submit: "Vytvoriť účet", login: "Už mám účet",
            signedIn: "V tomto prehliadači je prihlásený {email}. Po registrácii sa tu otvorí nový účet.", nameRequired: "Zadajte meno.", mismatch: "Heslá sa nezhodujú.", INVITE_INVALID: "Odkaz je neplatný. Skopírujte ho celý alebo požiadajte učiteľa o nový.", INVITE_USED: "Tento odkaz už bol použitý. Prihláste sa svojím e-mailom a heslom.", INVITE_EXPIRED: "Platnosť odkazu vypršala. Požiadajte učiteľa o nový.", EMAIL_EXISTS: "S týmto e-mailom už existuje účet. Prihláste sa alebo zadajte inú adresu.", BAD_EMAIL: "Skontrolujte e-mailovú adresu.", WEAK_PASSWORD: "Heslo musí mať 8 až 72 znakov a nesmie byť príliš jednoduché.", failed: "Nepodarilo sa pripojiť. Skontrolujte internet a skúste to znova."
        },
        kk: {
            title: "Аккаунт жасаңыз", checking: "Шақыру тексерілуде…", subtitle: "Сізді SlovaSofi-ге шақырды. Кабинетіңізге кіру үшін форманы толтырыңыз.", firstName: "Аты", lastName: "Тегі", email: "Электрондық пошта", emailHint: "Мекенжайды тексеріңіз: онымен кіресіз және құпиясөзді қалпына келтіресіз.", password: "Құпиясөз ойлап табыңыз (кемінде 8 таңба)", confirmPassword: "Құпиясөзді қайталаңыз", submit: "Аккаунт жасау", login: "Менде аккаунт бар",
            signedIn: "Қазір бұл браузерде {email} кірген. Тіркелгеннен кейін мұнда жаңа аккаунт ашылады.", nameRequired: "Атыңызды енгізіңіз.", mismatch: "Құпиясөздер сәйкес емес.", INVITE_INVALID: "Сілтеме жарамсыз. Оны толық көшіріңіз немесе мұғалімнен жаңасын сұраңыз.", INVITE_USED: "Бұл сілтеме қолданылған. Поштаңызбен және құпиясөзіңізбен кіріңіз.", INVITE_EXPIRED: "Сілтеменің мерзімі өтті. Мұғалімнен жаңасын сұраңыз.", EMAIL_EXISTS: "Бұл поштамен аккаунт бар. Кіріңіз немесе басқа мекенжай жазыңыз.", BAD_EMAIL: "Пошта мекенжайын тексеріңіз.", WEAK_PASSWORD: "Құпиясөз 8–72 таңбадан тұруы және тым қарапайым болмауы керек.", failed: "Қосылу мүмкін болмады. Интернетті тексеріп, қайталап көріңіз."
        }
    };
    const form = document.getElementById("joinForm"), message = document.getElementById("joinMessage");
    const subtitle = document.getElementById("joinSubtitle"), notice = document.getElementById("joinNotice");
    const field = (id) => document.getElementById(id);
    const client = window.supabaseClient;
    const token = location.hash.slice(1), byEmail = new URLSearchParams(location.search).get("invited") === "1";
    let language = "ua", subtitleKey = "checking", messageKey = "", signedInEmail = "";

    function render() {
        const text = copy[language];
        document.documentElement.lang = language === "ua" ? "uk" : language;
        document.title = `${text.title} | SlovaSofi`;
        document.querySelectorAll("[data-i18n]").forEach((element) => { element.textContent = text[element.dataset.i18n]; });
        document.querySelectorAll("[data-lang]").forEach((button) => button.classList.toggle("active", button.dataset.lang === language));
        subtitle.textContent = subtitleKey ? text[subtitleKey] : "";
        message.textContent = messageKey ? text[messageKey] : "";
        notice.hidden = !signedInEmail;
        notice.textContent = signedInEmail ? text.signedIn.replace("{email}", () => signedInEmail) : "";
    }
    function show(key, focus) {
        messageKey = key;
        render();
        focus?.focus();
    }
    function stop(key) {
        form.hidden = true;
        subtitleKey = "";
        show(key);
    }
    function open({ displayName = "", email = "" }) {
        const [first = "", ...rest] = displayName.split(/\s+/);
        field("firstName").value ||= first;
        field("lastName").value ||= rest.join(" ");
        field("email").value ||= email;
        field("email").readOnly = Boolean(email);
        form.hidden = false;
        subtitleKey = "subtitle";
        show("");
    }
    // Returns the answer of the server or throws an error whose code is a key of the texts above.
    async function request(body) {
        const { data, error } = await client.functions.invoke("student-join", { body: { token, ...body } });
        if (!error) return data;
        let code = "failed";
        try { code = (await error.context.json()).code; } catch { /* No answer from the server: the connection text fits. */ }
        throw Object.assign(new Error(code), { code: copy.en[code] ? code : "failed" });
    }

    let saved = "";
    try { saved = localStorage.getItem("siteLanguage"); } catch { /* The browser language is used instead. */ }
    const browserLanguage = String(navigator.language || "").slice(0, 2);
    language = copy[saved] ? saved : copy[browserLanguage] ? browserLanguage : "ua";
    document.querySelectorAll("[data-lang]").forEach((button) => button.addEventListener("click", () => {
        language = button.dataset.lang;
        try { localStorage.setItem("siteLanguage", language); } catch { /* The language still applies to this page. */ }
        render();
    }));
    render();

    async function start() {
        if (!client) { stop("failed"); return; }
        const { data: { session } } = await client.auth.getSession();
        if (byEmail) {
            if (!session || session.user.user_metadata?.role !== "student") { stop("INVITE_EXPIRED"); return; }
            open({ displayName: session.user.user_metadata.display_name, email: session.user.email });
            return;
        }
        if (!/^[0-9a-f]{64}$/.test(token)) { stop("INVITE_INVALID"); return; }
        try {
            const invite = await request({ action: "check" });
            signedInEmail = session?.user.email || "";
            open(invite);
        } catch (error) {
            stop(error.code);
        }
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const button = form.querySelector('[type="submit"]'), password = field("password").value;
        const firstName = field("firstName").value.trim(), lastName = field("lastName").value.trim(), email = field("email").value.trim().toLowerCase();
        if (button.disabled) return;
        if (!firstName) { show("nameRequired", field("firstName")); return; }
        if (!email || !field("email").checkValidity()) { show("BAD_EMAIL", field("email")); return; }
        if (password.length < 8) { show("WEAK_PASSWORD", field("password")); return; }
        if (password !== field("confirmPassword").value) { show("mismatch", field("confirmPassword")); return; }
        button.disabled = true;
        show("");
        try {
            if (byEmail) {
                const { data, error } = await client.auth.updateUser({ password, data: { first_name: firstName, last_name: lastName, display_name: `${firstName} ${lastName}`.trim() } });
                if (error) throw Object.assign(error, { code: error.code === "weak_password" || error.code === "same_password" ? "WEAK_PASSWORD" : "failed" });
                const { error: nameError } = await client.from("profiles").update({ first_name: firstName, last_name: lastName }).eq("id", data.user.id);
                if (nameError) console.error("Could not save the student's name.", nameError);
                location.replace("student.html");
                return;
            }
            const account = await request({ action: "register", firstName, lastName, email, password });
            const { error } = await client.auth.signInWithPassword({ email: account.email, password });
            // The account exists by now, so a failed sign-in only means signing in once more by hand.
            location.replace(error ? "login.html" : "student.html");
        } catch (error) {
            console.error("Could not register the student.", error);
            if (["INVITE_USED", "INVITE_EXPIRED", "INVITE_INVALID"].includes(error.code)) stop(error.code);
            else show(error.code === "BAD_NAME" ? "nameRequired" : copy.en[error.code] ? error.code : "failed", error.code === "EMAIL_EXISTS" ? field("email") : null);
            button.disabled = false;
        }
    });

    start().catch((error) => {
        console.error("Could not check the invitation.", error);
        stop("failed");
    });
})();
