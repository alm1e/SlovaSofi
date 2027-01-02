const SCRIPTS = require("node:path").join(__dirname, "../../assets/js");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");
const { stripTypeScriptTypes } = require("node:module");
const ics = require("../../assets/js/calendar-ics.js");

const id = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const event = (extra = {}) => ({ id, title: "A1", starts_at: "2027-03-23T16:00:00Z", duration_minutes: 60, recurrence: "none", repeat_until: null, repeat_days: [], repeat_dates: [], excluded_dates: [], ...extra });
const build = (extra, options = {}) => ics.build({ event: event(extra), className: "A1", timeZone: "Europe/Bratislava", now: new Date("2026-12-25T10:00:00Z"), ...options });
const unfold = (text) => text.replaceAll("\r\n ", "").split("\r\n");

test("a single session keeps the local time and has no repeats", () => {
    const lines = unfold(build());
    assert.ok(lines.includes("DTSTART;TZID=Europe/Bratislava:20270323T170000"));
    assert.ok(lines.includes("DTEND;TZID=Europe/Bratislava:20270323T180000"));
    assert.ok(lines.includes("SUMMARY:A1"));
    assert.equal(lines.some((line) => /^(RRULE|EXDATE|RDATE|ORGANIZER|ATTENDEE)/.test(line)), false);
});

test("a weekly session keeps its hour after the clocks change and skips cancelled days", () => {
    const lines = unfold(build({ recurrence: "custom", repeat_days: [2, 4], repeat_until: "2027-06-30", excluded_dates: ["2027-04-01"] }));
    assert.ok(lines.includes("RRULE:FREQ=WEEKLY;BYDAY=TU,TH;UNTIL=20270630T215959Z"));
    assert.ok(lines.includes("EXDATE;TZID=Europe/Bratislava:20270401T170000"));
    const summer = lines.slice(lines.indexOf("BEGIN:DAYLIGHT"), lines.indexOf("END:DAYLIGHT"));
    assert.deepEqual(summer, ["BEGIN:DAYLIGHT", "DTSTART:20270328T020000", "TZOFFSETFROM:+0100", "TZOFFSETTO:+0200"]);
});

test("invitations name both sides, later messages have a higher number, cancellations are marked", () => {
    const people = { organizer: "school@example.test", attendee: "teacher@example.test" };
    const first = unfold(build({}, { method: "REQUEST", ...people })), second = unfold(build({}, { method: "CANCEL", ...people, now: new Date("2026-12-25T10:00:05Z") }));
    const number = (lines) => Number(lines.find((line) => line.startsWith("SEQUENCE:")).slice(9));
    assert.ok(first.includes("METHOD:REQUEST") && first.includes("STATUS:CONFIRMED") && first.includes("ORGANIZER;CN=SlovaSofi:mailto:school@example.test"));
    assert.ok(first.some((line) => line.startsWith("ATTENDEE;") && line.endsWith("mailto:teacher@example.test")));
    assert.ok(second.includes("METHOD:CANCEL") && second.includes("STATUS:CANCELLED"));
    assert.ok(number(second) > number(first) && number(second) < 2 ** 31);
    assert.equal(first.find((line) => line.startsWith("UID:")), second.find((line) => line.startsWith("UID:")));
});

test("names cannot add lines to the file and long lines are folded", () => {
    const text = build({ title: "Тема; одна, друга\nMETHOD:CANCEL " + "ж".repeat(100) });
    assert.equal(unfold(text).filter((line) => line.startsWith("METHOD:")).length, 1);
    assert.ok(text.split("\r\n").every((line) => Buffer.byteLength(line) <= 75));
    assert.ok(text.includes("Тема\\; одна\\, друга\\nMETHOD"));
});

test("the Google link carries the time zone and repeats, but is not offered when it would lose dates", () => {
    const weekly = { recurrence: "custom", repeat_days: [2], repeat_until: "2027-06-30" };
    const url = new URL(ics.googleUrl(event(weekly), "A1", "Europe/Bratislava"));
    assert.equal(url.searchParams.get("dates"), "20270323T170000/20270323T180000");
    assert.equal(url.searchParams.get("ctz"), "Europe/Bratislava");
    assert.match(url.searchParams.get("recur"), /^RRULE:FREQ=WEEKLY;BYDAY=TU;UNTIL=/);
    assert.equal(ics.googleUrl(event({ ...weekly, excluded_dates: ["2027-03-30"] }), "A1", "Europe/Bratislava"), "");
});

function invite({ canEdit = true, found = true, mail = true, fails = false, row: changes = {} } = {}) {
    let handler;
    const sent = [];
    const env = { APP_URL: "https://school.example/site", SUPABASE_URL: "https://db.example", SUPABASE_ANON_KEY: "test", SUPABASE_SERVICE_ROLE_KEY: "test", ...(mail ? { SMTP_USER: "school@example.test", SMTP_PASSWORD: "test" } : {}) };
    const row = { ...event(changes), teacher_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", teacher_classes: { name: "<b>A1</b>" } };
    const chain = { select: () => chain, eq: () => chain, maybeSingle: async () => ({ data: found ? row : null, error: null }) };
    const client = { auth: { getUser: async () => ({ data: { user: { id: "someone" } }, error: null }), admin: { getUserById: async (teacher) => ({ data: { user: { email: teacher === row.teacher_id ? "teacher@example.test" : "wrong@example.test" } }, error: null }) } }, rpc: async () => ({ data: canEdit, error: null }), from: () => chain };
    const context = vm.createContext({ SlovaCalendarIcs: ics, URL, Request, Response, Intl, console: { error() {} }, createClient: () => client,
        nodemailer: { createTransport: (options) => ({ sendMail: async (message) => { if (fails) throw Error("refused"); sent.push({ options, message }); } }) },
        Deno: { env: { get: (key) => env[key] }, serve: (fn) => { handler = fn; } } });
    vm.runInContext(stripTypeScriptTypes(fs.readFileSync(`${SCRIPTS}/../../supabase/functions/calendar-invite/index.ts`, "utf8").replace(/^import .*;\r?\n/gm, "")), context);
    return { sent, async call(body, headers = {}) {
        const response = await handler(new Request("https://db.example/functions/v1/calendar-invite", { method: "POST", headers: { Origin: "https://school.example", Authorization: "Bearer test", ...headers }, body: JSON.stringify({ action: "send", eventId: id, timeZone: "Europe/Bratislava", ...body }) }));
        return { status: response.status, body: await response.json() };
    } };
}

test("the invitation goes only to the session's teacher, whatever the request says", async () => {
    const server = invite();
    assert.deepEqual(await server.call({ to: "stranger@example.test", email: "stranger@example.test" }), { status: 200, body: { sentTo: "teacher@example.test" } });
    const { options, message } = server.sent[0];
    assert.deepEqual([options.port, options.secure, message.to, message.alternatives.length], [465, true, "teacher@example.test", 1]);
    assert.ok(!message.html.includes("<b>A1</b>") && message.alternatives[0].content.includes("METHOD:REQUEST"));
    assert.match(message.alternatives[0].contentType, /^text\/calendar; charset=utf-8; method=REQUEST;/);
    assert.ok(message.html.includes("https://school.example/site/teacher.html"));
    await server.call({ action: "cancel" });
    assert.ok(server.sent[1].message.alternatives[0].content.includes("METHOD:CANCEL"));
    assert.match(server.sent[1].message.subject, /^Скасовано: /);
});

test("strangers, students and wrong requests cannot send e-mail", async () => {
    for (const [options, body, headers, status] of [
        [{ canEdit: false }, {}, {}, 403], [{ canEdit: null }, {}, {}, 403], [{ found: false }, {}, {}, 404], [{ mail: false }, {}, {}, 503], [{ fails: true }, {}, {}, 502],
        [{}, {}, { Origin: "https://evil.example" }, 403], [{}, {}, { Authorization: "" }, 401], [{}, { eventId: "1" }, {}, 400], [{}, { action: "all" }, {}, 400], [{}, { timeZone: "x\r\nBcc: a" }, {}, 400], [{}, { timeZone: "No/Where" }, {}, 400]
    ]) {
        const server = invite(options);
        assert.equal((await server.call(body, headers)).status, status, JSON.stringify([options, body, headers]));
        assert.equal(server.sent.length, 0);
    }
    assert.equal((await invite({ mail: false }).call({})).body.code, "MAIL_NOT_CONFIGURED");
});

test("the letter is complete in every language and falls back to Ukrainian", async () => {
    const seen = new Set();
    for (const language of ["uk", "ru", "en", "sk", "kk", "constructor", undefined]) for (const action of ["send", "cancel"]) {
        const server = invite();
        assert.equal((await server.call({ action, language })).status, 200);
        const { subject, text, html } = server.sent[0].message;
        assert.ok(!/undefined|null|\{\w+\}/.test(subject + text + html), `${language} ${action}`);
        if (action === "send") seen.add(subject);
    }
    assert.equal(seen.size, 5);
});

test("a repeating session says how long it repeats", async () => {
    const server = invite({ row: { recurrence: "custom", repeat_days: [2, 4], repeat_until: "2027-06-30" } });
    await server.call({ language: "ru" });
    assert.match(server.sent[0].message.text, /Каждую неделю до 30\sиюня\s2027\sг\.: вт, чт/);
});
