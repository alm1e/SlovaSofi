// Sends a session to its teacher as a calendar invitation, or withdraws it. Only staff who may edit lessons can call it,
// and the address always comes from the teacher's account, never from the request.
import "../../../assets/js/calendar-ics.js";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.121.0";
import nodemailer from "npm:nodemailer@11.1.0";

const calendarFile = (globalThis as unknown as { SlovaCalendarIcs: {
    build(options: Record<string, unknown>): string;
} }).SlovaCalendarIcs;

const corsHeaders = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json"
};
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

function validTimeZone(value: unknown) {
    if (typeof value !== "string" || !/^[A-Za-z0-9_+\-/]{1,64}$/.test(value)) return false;
    try { new Intl.DateTimeFormat("en", { timeZone: value }); return true; } catch { return false; }
}

// The letter is written in the language that the sender uses on the site.
const letters: Record<string, Record<string, string>> = {
    uk: { created: "Нове заняття", cancelled: "Заняття скасовано", prefix: "Скасовано", button: "Відкрити розклад",
        add: "Якщо заняття не з’явилося в календарі саме, натисніть «Так» у цьому листі або відкрийте вкладений файл.", gone: "З вашого календаря воно зникне.",
        daily: "Щодня до {date}", every_other_day: "Через день до {date}", weekly: "Щотижня до {date}", custom: "Щотижня до {date}: {days}", selected_dates: "Кілька дат, остання {date}" },
    ru: { created: "Новое занятие", cancelled: "Занятие отменено", prefix: "Отменено", button: "Открыть расписание",
        add: "Если занятие не появилось в календаре само, нажмите «Да» в этом письме или откройте вложенный файл.", gone: "Из вашего календаря оно исчезнет.",
        daily: "Каждый день до {date}", every_other_day: "Через день до {date}", weekly: "Каждую неделю до {date}", custom: "Каждую неделю до {date}: {days}", selected_dates: "Несколько дат, последняя {date}" },
    en: { created: "New session", cancelled: "Session cancelled", prefix: "Cancelled", button: "Open the schedule",
        add: "If the session did not appear in your calendar, choose “Yes” in this e-mail or open the attached file.", gone: "It will disappear from your calendar.",
        daily: "Every day until {date}", every_other_day: "Every other day until {date}", weekly: "Every week until {date}", custom: "Every week until {date}: {days}", selected_dates: "Several dates, the last one is {date}" },
    sk: { created: "Nová hodina", cancelled: "Hodina je zrušená", prefix: "Zrušené", button: "Otvoriť rozvrh",
        add: "Ak sa hodina v kalendári nezobrazila sama, zvoľte v tomto e-maile „Áno“ alebo otvorte priložený súbor.", gone: "Z vášho kalendára zmizne.",
        daily: "Každý deň do {date}", every_other_day: "Každý druhý deň do {date}", weekly: "Každý týždeň do {date}", custom: "Každý týždeň do {date}: {days}", selected_dates: "Viac dátumov, posledný je {date}" },
    kk: { created: "Жаңа сабақ", cancelled: "Сабақ тоқтатылды", prefix: "Тоқтатылды", button: "Кестені ашу",
        add: "Сабақ күнтізбеде өзі пайда болмаса, осы хатта «Иә» түймесін басыңыз немесе қоса берілген файлды ашыңыз.", gone: "Ол күнтізбеңізден жойылады.",
        daily: "Күн сайын, {date} дейін", every_other_day: "Күнара, {date} дейін", weekly: "Апта сайын, {date} дейін", custom: "Апта сайын, {date} дейін: {days}", selected_dates: "Бірнеше күн, соңғысы {date}" }
};

type Session = { title: string | null; starts_at: string; duration_minutes: number; recurrence: string; repeat_until: string | null; repeat_days: number[] | null; repeat_dates: string[] | null };

function letter(event: Session, className: string, cancelled: boolean, language: string, timeZone: string, scheduleUrl: string) {
    const words = letters[language];
    const start = new Date(event.starts_at), end = new Date(start.getTime() + event.duration_minutes * 60_000);
    const show = (date: Date, options: Record<string, string>, zone = timeZone) => new Intl.DateTimeFormat(language, { timeZone: zone, ...options }).format(date);
    const clock = (date: Date) => show(date, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const plainDate = (value: string) => show(new Date(`${value}T12:00:00Z`), { day: "numeric", month: "long", year: "numeric" }, "UTC").replace(/\s/g, "\u00a0");
    const day = show(start, { weekday: "long", day: "numeric", month: "long" });
    const last = event.recurrence === "selected_dates" ? [...(event.repeat_dates || [])].sort().at(-1) : event.repeat_until;
    // 3 January 2027 is a Sunday, the day number 0.
    const days = (event.repeat_days || []).map((number) => show(new Date(Date.UTC(2027, 0, 3 + number)), { weekday: "short" }, "UTC")).join(", ");
    const repeats = words[event.recurrence] && last ? words[event.recurrence].replace("{date}", plainDate(last)).replace("{days}", days) : "";
    const topic = event.title && event.title !== className ? event.title : "";
    const heading = cancelled ? words.cancelled : words.created, hint = cancelled ? words.gone : words.add, time = `${clock(start)}–${clock(end)}`;
    const font = "font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;", strike = cancelled ? "text-decoration:line-through;" : "";
    const small = (text: string) => text ? `<div class="muted" style="font-size:15px;line-height:22px;color:#54695f;">${escapeHtml(text)}</div>` : "";
    return {
        subject: `${cancelled ? `${words.prefix}: ` : ""}${className}, ${day}, ${clock(start)}`,
        text: [heading, `${day}, ${time}`, className, topic, repeats, "", hint, "", `${words.button}: ${scheduleUrl}`].filter((line, index) => line || index > 4).join("\n"),
        html: `<!DOCTYPE html><html lang="${language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>SlovaSofi</title>
<style>:root{color-scheme:light dark}@media (prefers-color-scheme:dark){.page{background:#101c18!important}.card{background:#1a2b25!important;border-color:#31463d!important}.leaf{border-color:#31463d!important}.ink{color:#eef5f0!important}.muted{color:#a9bdb2!important}.accent{background:#5fd39a!important;color:#0d2119!important}.off{background:#4d2a23!important;color:#ffb4a5!important}.alert{color:#ffb4a5!important}}</style></head>
<body class="page" style="margin:0;padding:0;background:#eef3ef;"><table role="presentation" class="page" width="100%" cellpadding="0" cellspacing="0" style="background:#eef3ef;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" class="card" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid #d3dfd7;border-radius:18px;"><tr><td align="left" style="padding:24px;${font}">
<div class="muted" style="font-size:14px;line-height:20px;font-weight:bold;color:#54695f;">SlovaSofi</div>
<div class="${cancelled ? "alert" : "ink"}" style="padding:4px 0 18px;font-size:23px;line-height:30px;font-weight:bold;color:${cancelled ? "#a3301c" : "#14302a"};">${heading}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td width="96" valign="top"><table role="presentation" class="leaf" width="96" cellpadding="0" cellspacing="0" style="border:1px solid #d3dfd7;border-radius:14px;border-collapse:separate;overflow:hidden;">
<tr><td class="${cancelled ? "off" : "accent"}" align="center" style="padding:6px 2px;${font}font-size:13px;line-height:18px;font-weight:bold;${cancelled ? "background:#f8dcd6;color:#a3301c;" : "background:#116744;color:#ffffff;"}">${show(start, { month: "long" })}</td></tr>
<tr><td class="ink" align="center" style="padding-top:6px;${font}font-size:42px;line-height:48px;font-weight:bold;color:#14302a;${strike}">${show(start, { day: "numeric" }).replace(/\D/g, "")}</td></tr>
<tr><td class="muted" align="center" style="padding:0 2px 9px;${font}font-size:13px;line-height:18px;color:#54695f;">${show(start, { weekday: "long" })}</td></tr></table></td>
<td valign="top" style="padding-left:18px;${font}"><div class="ink" style="font-size:25px;line-height:32px;font-weight:bold;color:#14302a;${strike}">${time}</div>
<div class="ink" style="padding-top:6px;font-size:17px;line-height:24px;font-weight:bold;color:#14302a;">${escapeHtml(className)}</div>${small(topic)}${small(repeats)}</td></tr></table>
<div class="muted" style="padding:18px 0;font-size:15px;line-height:23px;color:#54695f;">${hint}</div>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td class="accent" style="background:#116744;border-radius:12px;"><a class="accent" href="${escapeHtml(scheduleUrl)}" style="display:inline-block;padding:14px 22px;border-radius:12px;${font}font-size:16px;line-height:20px;font-weight:bold;color:#ffffff;text-decoration:none;">${words.button}</a></td></tr></table>
</td></tr></table></td></tr></table></body></html>`
    };
}

Deno.serve(async (request: Request) => {
    const appUrl = Deno.env.get("APP_URL");
    const origin = appUrl ? new URL(appUrl).origin : "";
    const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Access-Control-Allow-Origin": origin } });
    if (!origin || request.headers.get("origin") !== origin) return reply(403, { error: "This site is not allowed to send invitations." });
    if (request.method === "OPTIONS") return reply(200, {});
    if (request.method !== "POST") return reply(405, { error: "Method not allowed." });
    const authorization = request.headers.get("authorization");
    if (!authorization?.startsWith("Bearer ")) return reply(401, { error: "Sign in to send an invitation." });

    let payload: { action?: unknown; eventId?: unknown; timeZone?: unknown; language?: unknown };
    try { payload = await request.json(); } catch { return reply(400, { error: "The request must contain valid JSON." }); }
    const { action, eventId, timeZone } = payload ?? {};
    const language = typeof payload?.language === "string" && Object.hasOwn(letters, payload.language) ? payload.language : "uk";
    if (!["send", "cancel"].includes(action as string) || typeof eventId !== "string"
        || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(eventId) || !validTimeZone(timeZone)) {
        return reply(400, { error: "Choose a valid session." });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const options = { auth: { autoRefreshToken: false, persistSession: false } };
    const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, { ...options, global: { headers: { Authorization: authorization } } });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) return reply(401, { error: "Your session expired. Sign in again and retry." });
    const { data: allowed, error: permissionError } = await userClient.rpc("can_edit_lessons");
    if (permissionError) { console.error("Could not check the right to edit lessons.", permissionError); return reply(500, { error: "Could not check your permissions." }); }
    if (allowed !== true) return reply(403, { error: "You do not have permission to manage the schedule." });

    // Read as the signed-in person, so the database rules decide which sessions they may see.
    const { data: event, error: eventError } = await userClient.from("calendar_events")
        .select("id,teacher_id,title,starts_at,duration_minutes,recurrence,repeat_until,repeat_days,repeat_dates,excluded_dates,teacher_classes(name)")
        .eq("id", eventId).maybeSingle();
    if (eventError) { console.error("Could not load the session.", eventError); return reply(500, { error: "Could not load the session." }); }
    if (!event) return reply(404, { error: "Session not found." });

    const sender = Deno.env.get("SMTP_USER"), password = Deno.env.get("SMTP_PASSWORD");
    if (!sender || !password) return reply(503, { error: "The school mailbox is not connected yet.", code: "MAIL_NOT_CONFIGURED" });

    const admin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, options);
    const { data: teacher, error: teacherError } = await admin.auth.admin.getUserById(event.teacher_id);
    const address = teacher?.user?.email;
    if (teacherError || !address) { console.error("Could not find the teacher's address.", teacherError); return reply(500, { error: "Could not find the teacher's e-mail address." }); }

    const cancelled = action === "cancel", method = cancelled ? "CANCEL" : "REQUEST";
    const className = (event.teacher_classes as unknown as { name?: string } | null)?.name || "SlovaSofi";
    const scheduleUrl = new URL("teacher.html", appUrl!.endsWith("/") ? appUrl : `${appUrl}/`).href;
    try {
        // Supabase blocks ports 25 and 587.
        await nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: sender, pass: password } }).sendMail({
            from: { name: "SlovaSofi", address: sender }, to: address,
            ...letter(event as Session, className, cancelled, language, timeZone as string, scheduleUrl),
            // One calendar part inside the letter. "icalEvent" would add the same file a second time as an attachment.
            alternatives: [{ contentType: `text/calendar; charset=utf-8; method=${method}; name="slovasofi.ics"`, content: calendarFile.build({ event, className, timeZone, method, organizer: sender, attendee: address }) }]
        });
    } catch (error) {
        console.error("Could not send the invitation.", error);
        return reply(502, { error: "The e-mail could not be sent." });
    }
    return reply(200, { sentTo: address });
});
