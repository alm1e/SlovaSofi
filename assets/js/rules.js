// The school's cancellation rules, shown on the first page of both cabinets: students, teachers, directors and administrators. Text between asterisks is highlighted.
globalThis.SlovaRules = (() => {
    const texts = {
        ua: {
            heading: "Правила скасування уроку",
            more: "Докладніше",
            less: "Згорнути",
            eyebrow: "Правила для учнів",
            title: "Скасувати",
            title2: "заняття?",
            time: "Усе залежить від часу",
            a: "Скасували *за 2+ години*",
            a2: "заняття просто переносимо",
            keep: "Оплата не знімається",
            b: "Пізніше, ніж *за 2 години*",
            b2: "заняття зараховується",
            charge: "Оплата списується",
            c: "Запізнюєтесь? Чекаємо *15 хв*",
            c2: "без попередження далі не чекаємо",
            d: "Не прийшли й не попередили",
            d2: "забули, проспали тощо",
            m1: "−2 год",
            m2: "Старт",
            m2s: "урок почався",
            m3: "+15 хв",
            month: "Ваші переноси на місяць",
            move: "Перенос",
            off: "Не діє",
            limit: "Перенести чи скасувати можна *2 рази на місяць*",
            force: "Форс-мажор?",
            force2: "Ми завжди ставимося з розумінням"
        },
        ru: {
            heading: "Правила отмены урока",
            more: "Подробнее",
            less: "Свернуть",
            eyebrow: "Правила для учеников",
            title: "Отменить",
            title2: "занятие?",
            time: "Всё зависит от времени",
            a: "Отменили *за 2+ часа*",
            a2: "занятие просто переносим",
            keep: "Оплата не списывается",
            b: "Позже, чем *за 2 часа*",
            b2: "занятие засчитывается",
            charge: "Оплата списывается",
            c: "Опаздываете? Ждём *15 мин*",
            c2: "без предупреждения дальше не ждём",
            d: "Не пришли и не предупредили",
            d2: "забыли, проспали и т. п.",
            m1: "−2 ч",
            m2: "Старт",
            m2s: "урок начался",
            m3: "+15 мин",
            month: "Ваши переносы на месяц",
            move: "Перенос",
            off: "Не действует",
            limit: "Перенести или отменить можно *2 раза в месяц*",
            force: "Форс-мажор?",
            force2: "Мы всегда относимся с пониманием"
        },
        en: {
            heading: "Lesson cancellation rules",
            more: "Details",
            less: "Hide",
            eyebrow: "Rules for students",
            title: "Cancel",
            title2: "a lesson?",
            time: "It all depends on timing",
            a: "Cancelled *2+ hours ahead*",
            a2: "we simply reschedule the lesson",
            keep: "No charge",
            b: "Less than *2 hours ahead*",
            b2: "the lesson counts as used",
            charge: "Lesson is charged",
            c: "Running late? We wait *15 min*",
            c2: "without notice, we wait no longer",
            d: "No show and no message",
            d2: "forgot, overslept and so on",
            m1: "−2 h",
            m2: "Start",
            m2s: "lesson begins",
            m3: "+15 min",
            month: "Your changes per month",
            move: "Change",
            off: "Not valid",
            limit: "You can reschedule or cancel *twice a month*",
            force: "Emergency?",
            force2: "We are always understanding"
        },
        sk: {
            heading: "Pravidlá zrušenia hodiny",
            more: "Podrobnosti",
            less: "Skryť",
            eyebrow: "Pravidlá pre žiakov",
            title: "Zrušiť",
            title2: "hodinu?",
            time: "Všetko závisí od času",
            a: "Zrušené *2+ hodiny vopred*",
            a2: "hodinu jednoducho presunieme",
            keep: "Platba sa nestrhne",
            b: "Menej ako *2 hodiny vopred*",
            b2: "hodina sa započíta",
            charge: "Platba sa strhne",
            c: "Meškáte? Čakáme *15 min*",
            c2: "bez upozornenia dlhšie nečakáme",
            d: "Neprišli ste a neozvali sa",
            d2: "zabudli ste, zaspali a podobne",
            m1: "−2 h",
            m2: "Štart",
            m2s: "hodina sa začala",
            m3: "+15 min",
            month: "Vaše presuny na mesiac",
            move: "Presun",
            off: "Neplatí",
            limit: "Presunúť alebo zrušiť môžete *2-krát za mesiac*",
            force: "Vyššia moc?",
            force2: "Vždy to riešime s pochopením"
        },
        kk: {
            heading: "Сабақтан бас тарту ережелері",
            more: "Толығырақ",
            less: "Жасыру",
            eyebrow: "Оқушыларға арналған ережелер",
            title: "Сабақтан",
            title2: "бас тарту?",
            time: "Бәрі уақытқа байланысты",
            a: "*2+ сағат бұрын* бас тарттыңыз",
            a2: "сабақты басқа уақытқа ауыстырамыз",
            keep: "Ақы ұсталмайды",
            b: "*2 сағаттан аз* қалғанда",
            b2: "сабақ өтті деп есептеледі",
            charge: "Ақы ұсталады",
            c: "Кешігесіз бе? *15 мин* күтеміз",
            c2: "ескертусіз одан артық күтпейміз",
            d: "Келмедіңіз және ескертпедіңіз",
            d2: "ұмыттыңыз, ұйықтап қалдыңыз, т.б.",
            m1: "−2 сағ",
            m2: "Старт",
            m2s: "сабақ басталды",
            m3: "+15 мин",
            month: "Бір айдағы ауыстырулар",
            move: "Ауыстыру",
            off: "Жарамсыз",
            limit: "Ауыстыруға не бас тартуға *айына 2 рет* болады",
            force: "Форс-мажор?",
            force2: "Біз әрқашан түсіністікпен қараймыз"
        }
    };

    // Pages are redrawn when data changes; the rules stay open while someone is reading them.
    let open = false;
    globalThis.document?.addEventListener("toggle", (event) => {
        if (event.target.matches?.("[data-cancellation-rules]")) open = event.target.open;
    }, true);

    function render(language) {
        const copy = texts[language] || texts.en;
        const line = (key) => copy[key].replace(/\*(.+?)\*/g, "<em>$1</em>");
        const step = (key, payment, mark = "") => `<li class="rules-step rules-step-${key}">
            <div><h4>${line(key)}</h4><p>${line(`${key}2`)}</p><span class="rules-pill">${line(payment)}</span></div>
            ${mark && `<div class="rules-mark">${mark}</div>`}
        </li>`;
        return `<section class="rules-section"><details data-cancellation-rules ${open ? "open" : ""}>
            <summary>
                <h2>${line("heading")}</h2>
                <span class="rules-more"><span>${line("more")}</span><span>${line("less")}</span></span>
                <ul class="rules-brief">
                    <li class="is-free"><b>${line("a")}</b> ${line("keep")}</li>
                    <li><b>${line("b")}</b> ${line("charge")}</li>
                </ul>
            </summary>
            <div class="rules-layout">
            <div class="rules-intro">
                <p class="rules-eyebrow">${line("eyebrow")}</p>
                <h3 class="rules-title"><span>${line("title")}</span> <i class="rules-script">${line("title2")}</i></h3>
                <p class="rules-label">${line("time")}</p>
                <svg class="rules-wave" viewBox="0 0 210 18" aria-hidden="true"><path d="M3 11C35 0 65 2 105 11s70 4 102-3"/></svg>
            </div>
            <ol class="rules-timeline">
                ${step("a", "keep", `<b>${line("m1")}</b>`)}
                ${step("b", "charge", `<b>${line("m2")}</b><i class="rules-script">${line("m2s")}</i>`)}
                ${step("c", "charge", `<b>${line("m3")}</b>`)}
                ${step("d", "charge")}
            </ol>
            <div class="rules-month">
                <p class="rules-label">${line("month")}</p>
                <div class="rules-tickets">
                    <div class="rules-ticket"><span>${line("move")}</span><b>№1</b></div>
                    <div class="rules-ticket"><span>${line("move")}</span><b>№2</b></div>
                    <div class="rules-ticket is-off"><span>${line("off")}</span><b><s>№3</s></b></div>
                </div>
                <p class="rules-limit">${line("limit")}</p>
                <div class="rules-force">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20C5 14.500 3 11 4 7.500 5 4.300 10 3.800 12 8c2-4.200 7-3.700 8-.5 1 3.500-1 7-8 12.500Z"/></svg>
                    <div><strong class="rules-script">${line("force")}</strong><p>${line("force2")}</p></div>
                </div>
            </div>
        </div></details></section>`;
    }

    return { render };
})();
