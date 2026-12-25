import { createClient } from "https://esm.sh/@supabase/supabase-js@2.121.0";

const corsHeaders = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json"
};
const LINK_DAYS = 14;

// "code" lets the page show the reason in the reader's language; "error" is the fallback text.
class RequestError extends Error {
    status: number;
    code: string;
    constructor(status: number, code: string, message: string) {
        super(message);
        this.status = status;
        this.code = code;
    }
}

function jsonResponse(status: number, body: unknown, origin: string) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { ...corsHeaders, "Access-Control-Allow-Origin": origin }
    });
}

const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
const isEmail = (value: string) => value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const hex = (bytes: Uint8Array) => [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");

async function newToken() {
    const token = hex(crypto.getRandomValues(new Uint8Array(32)));
    const hash = hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))));
    return { token, hash, expiresAt: new Date(Date.now() + LINK_DAYS * 86_400_000).toISOString() };
}

function check(error: unknown, message: string) {
    if (!error) return;
    console.error(message, error);
    throw new RequestError(500, "SERVER_ERROR", message);
}

Deno.serve(async (request: Request) => {
    const appUrl = Deno.env.get("APP_URL");
    const appBaseUrl = new URL(appUrl ? (appUrl.endsWith("/") ? appUrl : `${appUrl}/`) : "http://invalid.local/");
    const configuredOrigin = appUrl ? appBaseUrl.origin : "";
    const requestOrigin = request.headers.get("origin") || "";

    if (!configuredOrigin || requestOrigin !== configuredOrigin) {
        return jsonResponse(403, { error: "This site is not allowed to send invitations." }, configuredOrigin);
    }
    if (request.method === "OPTIONS") {
        return new Response("ok", {
            headers: { ...corsHeaders, "Access-Control-Allow-Origin": configuredOrigin }
        });
    }
    if (request.method !== "POST") {
        return jsonResponse(405, { error: "Method not allowed." }, configuredOrigin);
    }

    const authorization = request.headers.get("authorization");
    if (!authorization?.startsWith("Bearer ")) {
        return jsonResponse(401, { error: "Sign in as a teacher to invite a student." }, configuredOrigin);
    }

    let payload: Record<string, unknown>;
    try {
        payload = await request.json();
    } catch {
        return jsonResponse(400, { error: "The invitation request must contain valid JSON." }, configuredOrigin);
    }

    try {
        const result = await handle(payload || {}, authorization, appBaseUrl);
        return jsonResponse(200, result, configuredOrigin);
    } catch (error) {
        if (error instanceof RequestError) {
            return jsonResponse(error.status, { error: error.message, code: error.code }, configuredOrigin);
        }
        console.error("The student request failed.", error);
        return jsonResponse(500, { error: "The student request failed. Try again.", code: "SERVER_ERROR" }, configuredOrigin);
    }
});

async function handle(payload: Record<string, unknown>, authorization: string, appBaseUrl: URL) {
    const text = (key: string) => typeof payload[key] === "string" ? (payload[key] as string).trim() : "";
    const action = text("action") || "invite";
    const method = text("method") || "email";
    const classId = text("classId"), rosterId = text("rosterId"), inviteId = text("inviteId"), studentUserId = text("studentUserId");
    const displayName = text("displayName").replace(/\s+/g, " ");
    const email = text("email").toLowerCase();

    if (!["invite", "list-existing", "add-existing", "cancel-invite"].includes(action) || !["email", "link"].includes(method)) {
        throw new RequestError(400, "BAD_REQUEST", "Choose a valid student action.");
    }
    if ([classId, rosterId, inviteId, studentUserId].some((id) => id && !isUuid(id))) {
        throw new RequestError(400, "BAD_REQUEST", "The class or student is not valid.");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !anonKey || !serviceRoleKey) throw new RequestError(500, "SERVER_ERROR", "Student invitations are not configured on the server.");
    const options = { auth: { autoRefreshToken: false, persistSession: false } };
    const userClient = createClient(supabaseUrl, anonKey, { ...options, global: { headers: { Authorization: authorization } } });
    const adminClient = createClient(supabaseUrl, serviceRoleKey, options);

    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) throw new RequestError(401, "SESSION_EXPIRED", "Your session expired. Sign in again and retry.");
    const { data: context, error: contextError } = await userClient.rpc("teacher_workspace_context");
    check(contextError, "Could not verify class permissions. Apply the latest database migration.");
    if (!["teacher", "director", "admin"].includes(context?.role) || context.permissions?.manage_classes_students !== true) {
        throw new RequestError(403, "NOT_ALLOWED", "You do not have permission to manage students.");
    }
    const isAdmin = context.role === "admin", isDirector = context.role === "director";

    // The database decides which students, links and classes this person may see. Everything below asks it first.
    async function visibleStudents() {
        const { data, error } = await userClient.rpc("student_directory");
        check(error, "Could not load the students. Apply the latest database migration.");
        return new Map((data || []).map((student: { id: string; student_scope: string; private_teacher_id: string | null }) => [student.id, student]));
    }
    async function ownInvite(id: string) {
        const { data, error } = await userClient.rpc("pending_student_invites");
        check(error, "Could not load the invitations. Apply the latest database migration.");
        const found = (data || []).find((invite: { id: string }) => invite.id === id);
        if (!found) throw new RequestError(404, "NOT_FOUND", "The invitation was not found or has already been used.");
        return found;
    }
    async function ownClass(id: string) {
        let query = adminClient.from("teacher_classes").select("id,teacher_id,class_scope").eq("id", id);
        if (isDirector) query = query.eq("class_scope", "school");
        else if (!isAdmin) query = query.eq("teacher_id", user!.id);
        const { data, error } = await query.maybeSingle();
        check(error, "Could not verify that this class belongs to you.");
        if (!data) throw new RequestError(404, "NOT_FOUND", "Class not found.");
        return data;
    }
    async function remember(teacherId: string, studentId: string, address: string, name: string) {
        const { error } = await adminClient.from("teacher_student_directory").upsert({
            teacher_id: teacherId, student_user_id: studentId, email: address, display_name: name
        }, { onConflict: "teacher_id,student_user_id" });
        check(error, "The student was added, but the list of existing students could not be updated.");
    }

    if (action === "cancel-invite") {
        await ownInvite(inviteId);
        const { error } = await adminClient.from("student_invites").delete().eq("id", inviteId).is("used_at", null);
        check(error, "Could not cancel the invitation.");
        return { message: "Invitation cancelled." };
    }

    if (action === "list-existing") {
        const group = await ownClass(classId);
        let query = adminClient.from("teacher_student_directory").select("student_user_id,email,display_name").order("display_name");
        if (!isAdmin && !isDirector) query = query.eq("teacher_id", user.id);
        const { data: students, error } = await query;
        check(error, "Could not load the existing students.");
        const visible = await visibleStudents();
        const allowed = (students || []).filter((student) => {
            const profile = visible.get(student.student_user_id);
            return profile && (profile.student_scope === "school" || (group.class_scope === "private" && profile.private_teacher_id === group.teacher_id));
        });
        return {
            students: [...new Map(allowed.map((student) => [String(student.student_user_id), student])).values()].map((student) => ({
                id: String(student.student_user_id), email: String(student.email || ""), displayName: String(student.display_name || "")
            }))
        };
    }

    if (action === "add-existing") {
        if (!studentUserId) throw new RequestError(400, "BAD_REQUEST", "Choose an existing student.");
        const group = await ownClass(classId);
        const profile = (await visibleStudents()).get(studentUserId);
        if (!profile) throw new RequestError(404, "NOT_FOUND", "This student is not in your student directory.");
        if (profile.student_scope === "private" && (group.class_scope !== "private" || profile.private_teacher_id !== group.teacher_id)) {
            throw new RequestError(403, "PRIVATE_STUDENT", "Private students can only join their teacher's personal classes.");
        }
        const [{ data: accounts, error: accountError }, { data: known, error: knownError }, { data: roster, error: rosterError }] = await Promise.all([
            adminClient.rpc("student_account", { target_user: studentUserId }),
            adminClient.from("teacher_student_directory").select("display_name").eq("student_user_id", studentUserId).limit(1),
            userClient.from("class_students").select("id,linked_user_id,email,display_name").eq("class_id", classId)
        ]);
        check(accountError || knownError || rosterError, "Could not verify the selected student.");
        const address = String(accounts?.[0]?.email || "").toLowerCase();
        const baseName = String(known?.[0]?.display_name || (profile as unknown as { display_name: string }).display_name || address).slice(0, 120);
        if ((roster || []).some((student) => student.linked_user_id === studentUserId)) throw new RequestError(409, "ALREADY_IN_CLASS", "This student is already in the class.");
        const sameEmail = (roster || []).find((student) => address && student.email?.toLowerCase() === address);
        if (sameEmail?.linked_user_id) throw new RequestError(409, "ALREADY_IN_CLASS", "This email address is already linked to another account in the class.");
        if (sameEmail) {
            const { error } = await userClient.from("class_students").update({ linked_user_id: studentUserId, email: address }).eq("id", sameEmail.id);
            check(error, "Could not link the student to the class.");
        } else {
            const names = new Set((roster || []).map((student) => String(student.display_name).toLocaleLowerCase()));
            let name = baseName, number = 2;
            while (names.has(name.toLocaleLowerCase())) {
                const suffix = ` (${number++})`;
                name = `${baseName.slice(0, 120 - suffix.length)}${suffix}`;
            }
            const { error } = await userClient.from("class_students").insert({
                class_id: classId, teacher_id: group.teacher_id, display_name: name, email: address || null, linked_user_id: studentUserId
            });
            if (error?.code === "23505") throw new RequestError(409, "ALREADY_IN_CLASS", "This student is already in the class.");
            check(error, "Could not add the student to the class.");
        }
        if (address) await remember(group.teacher_id, studentUserId, address, baseName);
        return { message: "Existing student added to the class." };
    }

    // --- action "invite" ---
    const linkUrl = (token: string) => `${new URL("join.html", appBaseUrl).href}#${token}`;

    // A fresh link for an invitation that is still waiting. The old link stops working.
    if (inviteId) {
        await ownInvite(inviteId);
        const { token, hash, expiresAt } = await newToken();
        const { data, error } = await adminClient.from("student_invites").update({ token_hash: hash, expires_at: expiresAt })
            .eq("id", inviteId).is("used_at", null).select("id").maybeSingle();
        check(error, "Could not create a new link.");
        if (!data) throw new RequestError(404, "NOT_FOUND", "The invitation has already been used.");
        return { link: linkUrl(token), expiresAt };
    }

    // An account that was invited by e-mail but never got a password.
    async function unfinishedAccount(filter: { target_user?: string; target_email?: string }) {
        const { data, error } = await adminClient.rpc("student_account", filter);
        check(error, "Could not check the student's account. Apply the latest database migration.");
        const account = data?.[0];
        if (!account) return null;
        if (account.registered || account.role !== "student" || !(await visibleStudents()).has(account.id)) {
            throw new RequestError(409, "EMAIL_EXISTS", "An account with this email address already exists.");
        }
        return account as { id: string; email: string; confirmed: boolean };
    }
    async function sendEmail(address: string, name: string, account: { confirmed: boolean } | null) {
        if (account?.confirmed) {
            // The invitation was opened once, so Supabase refuses to repeat it: a password e-mail finishes the same account.
            const { error } = await userClient.auth.resetPasswordForEmail(address, { redirectTo: new URL("reset-password.html", appBaseUrl).href });
            if (error) { console.error("Could not send the password e-mail.", error); throw new RequestError(502, "EMAIL_FAILED", "The email could not be sent."); }
            return null;
        }
        const { data, error } = await adminClient.auth.admin.inviteUserByEmail(address, {
            redirectTo: new URL("student.html", appBaseUrl).href,
            data: { role: "student", display_name: name, first_name: name.split(" ")[0], last_name: name.split(" ").slice(1).join(" ") }
        });
        if (error || !data.user) {
            console.error("Could not send the student invitation.", error);
            if (error?.code === "email_exists") throw new RequestError(409, "EMAIL_EXISTS", "An account with this email address already exists.");
            if (error?.status === 429) throw new RequestError(429, "EMAIL_LIMIT", "Too many emails were sent. Try again later.");
            throw new RequestError(502, "EMAIL_FAILED", "The email could not be sent.");
        }
        return data.user;
    }

    if (studentUserId) {
        const account = await unfinishedAccount({ target_user: studentUserId });
        if (!account) throw new RequestError(404, "NOT_FOUND", "The student was not found.");
        if (method === "email") {
            await sendEmail(account.email, displayName || account.email, account);
            return { message: "Invitation sent." };
        }
        const student = (await visibleStudents()).get(account.id)!;
        const { token, hash, expiresAt } = await newToken();
        const { error: removeError } = await adminClient.from("student_invites").delete().eq("user_id", account.id);
        check(removeError, "Could not replace the previous link.");
        const { error } = await adminClient.from("student_invites").insert({
            token_hash: hash, expires_at: expiresAt, user_id: account.id, student_scope: student.student_scope,
            teacher_id: student.private_teacher_id || user.id, display_name: (displayName || account.email).slice(0, 120)
        });
        check(error, "Could not create the link.");
        return { link: linkUrl(token), expiresAt };
    }

    if (method === "email" && !isEmail(email)) throw new RequestError(400, "BAD_EMAIL", "Enter a valid email address.");
    if (!displayName || displayName.length > 120) throw new RequestError(400, "BAD_NAME", "Enter the student's name.");

    const group = classId ? await ownClass(classId) : null;
    const scope: string = group ? group.class_scope : isDirector ? "school" : text("scope") === "private" ? "private" : "school";
    let teacherId: string = group ? group.teacher_id : user.id;
    const chosenTeacher = text("teacherId");
    if (!group && isAdmin && scope === "private" && chosenTeacher) {
        const { data, error } = await adminClient.from("profiles").select("role").eq("id", isUuid(chosenTeacher) ? chosenTeacher : user.id).maybeSingle();
        check(error, "Could not check the teacher.");
        if (!["teacher", "admin"].includes(data?.role)) throw new RequestError(400, "BAD_REQUEST", "Choose the teacher of the personal student.");
        teacherId = chosenTeacher;
    }

    const account = method === "email" ? await unfinishedAccount({ target_email: email }) : null;

    // The row in the class: an existing name without an account, or a new one.
    let row: { id: string; created: boolean } | null = null;
    if (group && rosterId) {
        const { data, error } = await userClient.from("class_students").select("id,linked_user_id").eq("id", rosterId).eq("class_id", classId).maybeSingle();
        check(error, "Could not check the class roster.");
        if (!data) throw new RequestError(404, "NOT_FOUND", "The student was not found in this class.");
        if (data.linked_user_id) throw new RequestError(409, "ALREADY_IN_CLASS", "This student already has an account.");
        row = { id: data.id, created: false };
    } else if (group) {
        const { data, error } = await userClient.from("class_students").insert({
            class_id: classId, teacher_id: group.teacher_id, display_name: displayName, email: method === "email" ? email : null
        }).select("id").single();
        if (error?.code === "23505") {
            throw error.message.includes("email")
                ? new RequestError(409, "ALREADY_IN_CLASS", "This email is already in the class.")
                : new RequestError(409, "NAME_TAKEN", "A student with this name is already in the class.");
        }
        check(error, "Could not add the student to the class.");
        row = { id: data!.id, created: true };
    }

    try {
        if (method === "link") {
            const { token, hash, expiresAt } = await newToken();
            if (row && !row.created) {
                const { error } = await adminClient.from("student_invites").delete().eq("roster_id", row.id);
                check(error, "Could not replace the previous link.");
            }
            const { error } = await adminClient.from("student_invites").insert({
                token_hash: hash, expires_at: expiresAt, teacher_id: teacherId, display_name: displayName,
                student_scope: scope, class_id: group ? classId : null, roster_id: row?.id || null
            });
            check(error, "Could not create the link.");
            return { link: linkUrl(token), expiresAt };
        }

        const invited = await sendEmail(email, displayName, account);
        const studentId = invited?.id || account!.id;
        // Before the student joins the class: a personal student must never look like a school one, not even for a moment.
        if (!account && scope === "private") {
            const { error } = await adminClient.from("profiles").update({ student_scope: "private", private_teacher_id: teacherId }).eq("id", studentId);
            if (error) await adminClient.auth.admin.deleteUser(studentId);
            check(error, "Could not mark the student as personal.");
        }
        if (row) {
            const { error } = await userClient.from("class_students").update({ linked_user_id: studentId, email }).eq("id", row.id);
            check(error, "The email was sent, but the student could not be linked to the class.");
        }
        await remember(teacherId, studentId, email, displayName);
        return { message: "Invitation sent." };
    } catch (error) {
        if (row?.created) {
            const { error: cleanupError } = await userClient.from("class_students").delete().eq("id", row.id).is("linked_user_id", null);
            if (cleanupError) console.error("Could not clean up the class roster after a failed invitation.", cleanupError);
        }
        throw error;
    }
}
