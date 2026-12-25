// Calendar file (iCalendar) for a session. Used by the page for the download and by the calendar-invite function for the e-mail.
(function (root) {
    const pad = (value) => String(value).padStart(2, "0");
    const DAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

    function localParts(date, timeZone) {
        const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
            timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit"
        }).formatToParts(date).map(({ type, value }) => [type, value]));
        return { day: `${parts.year}${parts.month}${parts.day}`, time: `${parts.hour}${parts.minute}${parts.second}` };
    }
    const localStamp = (date, timeZone) => { const { day, time } = localParts(date, timeZone); return `${day}T${time}`; };
    const utcStamp = (date) => date.toISOString().replace(/[-:]|\.\d{3}/g, "");
    const asUtc = (stamp) => Date.UTC(+stamp.slice(0, 4), stamp.slice(4, 6) - 1, +stamp.slice(6, 8), +stamp.slice(9, 11), +stamp.slice(11, 13), +stamp.slice(13, 15));
    const offsetMinutes = (date, timeZone) => Math.round((asUtc(localStamp(date, timeZone)) - date.getTime()) / 60_000);
    // The moment when the clock in this time zone shows the given local time.
    function fromLocal(stamp, timeZone) {
        const guess = asUtc(stamp);
        const first = guess - offsetMinutes(new Date(guess), timeZone) * 60_000;
        return new Date(guess - offsetMinutes(new Date(first), timeZone) * 60_000);
    }
    const formatOffset = (minutes) => `${minutes < 0 ? "-" : "+"}${pad(Math.floor(Math.abs(minutes) / 60))}${pad(Math.abs(minutes) % 60)}`;

    // Summer and winter time changes, so a repeating session keeps its hour all year.
    function timeZoneLines(timeZone, from, to) {
        let offset = offsetMinutes(from, timeZone);
        const lines = ["BEGIN:VTIMEZONE", `TZID:${timeZone}`, "BEGIN:STANDARD", "DTSTART:19700101T000000", `TZOFFSETFROM:${formatOffset(offset)}`, `TZOFFSETTO:${formatOffset(offset)}`, "END:STANDARD"];
        for (let day = from.getTime(); day < to.getTime(); day += 86_400_000) {
            const next = offsetMinutes(new Date(day + 86_400_000), timeZone);
            if (next === offset) continue;
            let before = day, after = day + 86_400_000;
            while (after - before > 60_000) {
                const middle = Math.floor((before + after) / 120_000) * 60_000;
                if (offsetMinutes(new Date(middle), timeZone) === offset) before = middle; else after = middle;
            }
            const kind = next > offset ? "DAYLIGHT" : "STANDARD";
            lines.push(`BEGIN:${kind}`, `DTSTART:${utcStamp(new Date(after + offset * 60_000)).slice(0, 15)}`, `TZOFFSETFROM:${formatOffset(offset)}`, `TZOFFSETTO:${formatOffset(next)}`, `END:${kind}`);
            offset = next;
        }
        return [...lines, "END:VTIMEZONE"];
    }

    function repeatRule(event, timeZone) {
        const rule = { daily: "FREQ=DAILY", every_other_day: "FREQ=DAILY;INTERVAL=2", weekly: "FREQ=WEEKLY",
            custom: `FREQ=WEEKLY;BYDAY=${(event.repeat_days || []).map((day) => DAYS[day]).join(",")}` }[event.recurrence];
        return rule ? `RRULE:${rule};UNTIL=${utcStamp(fromLocal(`${event.repeat_until.replaceAll("-", "")}T235959`, timeZone))}` : "";
    }

    const escapeText = (value) => String(value).replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
    // Lines may hold at most 75 bytes; longer ones continue after a space.
    function fold(line) {
        const encoder = new TextEncoder();
        let result = "", bytes = 0;
        for (const char of line) {
            const size = encoder.encode(char).length;
            if (bytes + size > 73) { result += "\r\n "; bytes = 1; }
            result += char; bytes += size;
        }
        return result;
    }
    const summary = (event, className) => event.title && event.title !== className ? `${className} · ${event.title}` : className;

    function build({ event, className, timeZone, method = "PUBLISH", organizer = "", attendee = "", now = new Date() }) {
        const start = new Date(event.starts_at), end = new Date(start.getTime() + event.duration_minutes * 60_000);
        const time = localParts(start, timeZone).time;
        const at = (date) => `${date.replaceAll("-", "")}T${time}`;
        const rule = repeatRule(event, timeZone);
        const extraDates = event.recurrence === "selected_dates" ? event.repeat_dates.map(at).filter((stamp) => stamp !== localStamp(start, timeZone)) : [];
        const excluded = event.recurrence === "none" ? [] : (event.excluded_dates || []).map(at);
        const lastDay = new Date(Math.max(end.getTime(), ...[event.repeat_until, ...(event.repeat_dates || [])].filter(Boolean).map((date) => Date.parse(date))) + 2 * 86_400_000);
        return [
            "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SlovaSofi//Calendar//SK", "CALSCALE:GREGORIAN", `METHOD:${method}`,
            ...timeZoneLines(timeZone, start, lastDay),
            "BEGIN:VEVENT", `UID:${event.id}@slovasofi`, `DTSTAMP:${utcStamp(now)}`,
            // Every later message about the same session must carry a higher number.
            `SEQUENCE:${Math.max(0, Math.floor((now.getTime() - Date.UTC(2026, 0, 1)) / 1000))}`,
            `DTSTART;TZID=${timeZone}:${localStamp(start, timeZone)}`, `DTEND;TZID=${timeZone}:${localStamp(end, timeZone)}`,
            ...(rule ? [rule] : []),
            ...(extraDates.length ? [`RDATE;TZID=${timeZone}:${extraDates.join(",")}`] : []),
            ...(excluded.length ? [`EXDATE;TZID=${timeZone}:${excluded.join(",")}`] : []),
            `SUMMARY:${escapeText(summary(event, className))}`,
            ...(organizer ? [`ORGANIZER;CN=SlovaSofi:mailto:${organizer}`] : []),
            ...(attendee ? [`ATTENDEE;ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE:mailto:${attendee}`] : []),
            `STATUS:${method === "CANCEL" ? "CANCELLED" : "CONFIRMED"}`, "END:VEVENT", "END:VCALENDAR", ""
        ].map(fold).join("\r\n");
    }

    // Opens Google Calendar with the session filled in. The link cannot carry separate dates.
    function googleUrl(event, className, timeZone) {
        if (event.recurrence === "selected_dates" || (event.recurrence !== "none" && event.excluded_dates?.length)) return "";
        const start = new Date(event.starts_at), end = new Date(start.getTime() + event.duration_minutes * 60_000);
        const query = new URLSearchParams({ action: "TEMPLATE", text: summary(event, className), dates: `${localStamp(start, timeZone)}/${localStamp(end, timeZone)}`, ctz: timeZone });
        const rule = repeatRule(event, timeZone);
        if (rule) query.set("recur", rule);
        return `https://calendar.google.com/calendar/render?${query}`;
    }

    root.SlovaCalendarIcs = { build, googleUrl, summary };
    if (typeof module !== "undefined") module.exports = root.SlovaCalendarIcs;
})(typeof window !== "undefined" ? window : globalThis);
