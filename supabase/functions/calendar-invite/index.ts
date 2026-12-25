// Sends a session to its teacher as a calendar invitation, or withdraws it. Only staff who may edit lessons can call it,
// and the address always comes from the teacher's account, never from the request.
import "../../../assets/js/calendar-ics.js";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.121.0";
import nodemailer from "npm:nodemailer@11.1.0";

const calendarFile = (globalThis as unknown as { SlovaCalendarIcs: {
    build(options: Record<string, unknown>): string;
    summary(event: unknown, className: string): string;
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

function letter(cancelled: boolean, name: string, when: (locale: string) => string) {
    const rows = [
        ["uk", cancelled ? "Заняття скасовано" : "Заняття в розкладі", cancelled ? "Воно зникне з вашого календаря." : "Якщо воно не з’явилося в календарі саме, натисніть «Так» або «Прийняти» в цьому листі."],
        ["ru", cancelled ? "Занятие отменено" : "Занятие в расписании", cancelled ? "Оно исчезнет из вашего календаря." : "Если оно не появилось в календаре само, нажмите «Да» или «Принять» в этом письме."]
    ];
    const font = "font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e3033;";
    return {
        text: rows.map(([locale, title, hint]) => `${title}\n${name}\n${when(locale)}\n${hint}`).join("\n\n"),
        html: `<!DOCTYPE html><html lang="uk"><body style="margin:0;padding:24px 12px;background:#f2f7f6;"><table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #d8e5e2;border-radius:16px;overflow:hidden;">
<tr><td style="background:#116744;padding:22px 28px;${font}font-size:24px;font-weight:bold;color:#ffffff;">SlovaSofi</td></tr>
${rows.map(([locale, title, hint]) => `<tr><td lang="${locale}" style="padding:24px 28px 0;${font}font-size:16px;line-height:24px;"><div style="font-size:20px;line-height:28px;font-weight:bold;">${title}</div><div style="padding-top:6px;"><b>${escapeHtml(name)}</b><br>${escapeHtml(when(locale))}</div><div style="padding-top:6px;">${hint}</div></td></tr>`).join("\n")}
<tr><td style="height:26px;"></td></tr></table></body></html>`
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

    let payload: { action?: unknown; eventId?: unknown; timeZone?: unknown };
    try { payload = await request.json(); } catch { return reply(400, { error: "The request must contain valid JSON." }); }
    const { action, eventId, timeZone } = payload ?? {};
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
    const name = calendarFile.summary(event, className);
    const when = (locale: string) => new Intl.DateTimeFormat(locale, { timeZone: timeZone as string, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(event.starts_at));
    try {
        // Supabase blocks ports 25 and 587.
        await nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: sender, pass: password } }).sendMail({
            from: { name: "SlovaSofi", address: sender }, to: address,
            subject: `${cancelled ? "Скасовано / Отменено" : "SlovaSofi"}: ${name}, ${when("ru")}`,
            ...letter(cancelled, name, when),
            icalEvent: { method, filename: "slovasofi.ics", content: calendarFile.build({ event, className, timeZone, method, organizer: sender, attendee: address }) }
        });
    } catch (error) {
        console.error("Could not send the invitation.", error);
        return reply(502, { error: "The e-mail could not be sent." });
    }
    return reply(200, { sentTo: address });
});
