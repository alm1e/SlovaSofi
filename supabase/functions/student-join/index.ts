import { createClient } from "https://esm.sh/@supabase/supabase-js@2.121.0";

// Public on purpose: a new student has no account yet. The one-time link from a teacher is the only key.
const corsHeaders = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json"
};

class RequestError extends Error {
    status: number;
    code: string;
    constructor(status: number, code: string) {
        super(code);
        this.status = status;
        this.code = code;
    }
}

function check(error: unknown, message: string) {
    if (!error) return;
    console.error(message, error);
    throw new RequestError(500, "SERVER_ERROR");
}

Deno.serve(async (request: Request) => {
    const appUrl = Deno.env.get("APP_URL");
    const origin = appUrl ? new URL(appUrl).origin : "";
    const respond = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Access-Control-Allow-Origin": origin } });
    if (!origin || request.headers.get("origin") !== origin) return respond(403, { code: "NOT_ALLOWED" });
    if (request.method === "OPTIONS") return new Response("ok", { headers: { ...corsHeaders, "Access-Control-Allow-Origin": origin } });
    if (request.method !== "POST") return respond(405, { code: "NOT_ALLOWED" });
    try {
        return respond(200, await handle(await request.json().catch(() => ({})) || {}));
    } catch (error) {
        if (error instanceof RequestError) return respond(error.status, { code: error.code });
        console.error("The registration request failed.", error);
        return respond(500, { code: "SERVER_ERROR" });
    }
});

async function handle(payload: Record<string, unknown>) {
    const text = (key: string) => typeof payload[key] === "string" ? (payload[key] as string).trim().replace(/\s+/g, " ") : "";
    const token = text("token"), action = text("action");
    if (!/^[0-9a-f]{64}$/.test(token)) throw new RequestError(404, "INVITE_INVALID");
    if (!["check", "register"].includes(action)) throw new RequestError(400, "BAD_REQUEST");

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { autoRefreshToken: false, persistSession: false } });
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)));
    const tokenHash = [...digest].map((byte) => byte.toString(16).padStart(2, "0")).join("");
    const { data: invite, error: inviteError } = await admin.from("student_invites")
        .select("id,teacher_id,display_name,student_scope,class_id,roster_id,user_id,expires_at,used_at").eq("token_hash", tokenHash).maybeSingle();
    check(inviteError, "Could not read the invitation.");
    if (!invite) throw new RequestError(404, "INVITE_INVALID");
    if (invite.used_at) throw new RequestError(410, "INVITE_USED");
    if (new Date(invite.expires_at).getTime() <= Date.now()) throw new RequestError(410, "INVITE_EXPIRED");

    let fixedEmail = "";
    if (invite.user_id) {
        const { data, error } = await admin.rpc("student_account", { target_user: invite.user_id });
        check(error, "Could not read the invited account.");
        // Never let a link replace a password that the student has already chosen.
        if (!data?.[0] || data[0].registered || data[0].role !== "student") throw new RequestError(410, "INVITE_USED");
        fixedEmail = data[0].email;
    }
    if (action === "check") return { displayName: invite.display_name === fixedEmail ? "" : invite.display_name, email: fixedEmail };

    const firstName = text("firstName"), lastName = text("lastName");
    const email = (fixedEmail || text("email")).toLowerCase();
    const password = typeof payload.password === "string" ? payload.password : "";
    if (!firstName || firstName.length > 80 || lastName.length > 80) throw new RequestError(400, "BAD_NAME");
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new RequestError(400, "BAD_EMAIL");
    if (password.length < 8 || new TextEncoder().encode(password).length > 72) throw new RequestError(400, "WEAK_PASSWORD");

    // Claim the link first, so two clicks can never create two accounts.
    const { data: claimed, error: claimError } = await admin.from("student_invites").update({ used_at: new Date().toISOString() })
        .eq("id", invite.id).is("used_at", null).select("id").maybeSingle();
    check(claimError, "Could not use the invitation.");
    if (!claimed) throw new RequestError(410, "INVITE_USED");

    let createdId = "";
    try {
        const details = {
            password, email_confirm: true,
            user_metadata: { role: "student", first_name: firstName, last_name: lastName, display_name: `${firstName} ${lastName}`.trim() }
        };
        const { data, error } = invite.user_id
            ? await admin.auth.admin.updateUserById(invite.user_id, details)
            : await admin.auth.admin.createUser({ email, ...details });
        if (error || !data.user) {
            if (error?.code === "email_exists") throw new RequestError(409, "EMAIL_EXISTS");
            if (error?.code === "weak_password") throw new RequestError(400, "WEAK_PASSWORD");
            if (error?.code === "email_address_invalid" || error?.code === "validation_failed") throw new RequestError(400, "BAD_EMAIL");
            check(error || "empty answer", "Could not create the student's account.");
        }
        const studentId = data.user!.id;
        if (invite.user_id) {
            const { error: nameError } = await admin.from("profiles").update({ first_name: firstName, last_name: lastName }).eq("id", studentId);
            if (nameError) console.error("Could not save the student's name.", nameError);
            return { email };
        }
        createdId = studentId;

        // The class may have changed since the link was created, so its current owner and type decide.
        let scope = invite.student_scope, teacherId = invite.teacher_id;
        if (invite.class_id) {
            const { data: group, error: groupError } = await admin.from("teacher_classes").select("teacher_id,class_scope").eq("id", invite.class_id).single();
            check(groupError, "Could not read the class of the invitation.");
            scope = group!.class_scope;
            teacherId = group!.teacher_id;
        }
        if (scope === "private") {
            const { error: scopeError } = await admin.from("profiles").update({ student_scope: "private", private_teacher_id: teacherId }).eq("id", studentId);
            check(scopeError, "Could not mark the student as personal.");
        }
        const { error: directoryError } = await admin.from("teacher_student_directory").insert({
            teacher_id: teacherId, student_user_id: studentId, email, display_name: invite.display_name
        });
        check(directoryError, "Could not add the student to the teacher's list.");
        if (invite.roster_id) {
            const { data: linked, error: linkError } = await admin.from("class_students").update({ linked_user_id: studentId, email })
                .eq("id", invite.roster_id).is("linked_user_id", null).select("id").maybeSingle();
            check(linkError || (!linked && "the row is taken"), "Could not add the student to the class.");
        }
        // Ties the used invitation to the account, so deleting the account also deletes the name kept here.
        const { error: tieError } = await admin.from("student_invites").update({ user_id: studentId }).eq("id", invite.id);
        if (tieError) console.error("Could not tie the invitation to the account.", tieError);
        return { email };
    } catch (error) {
        if (createdId) {
            const { error: removeError } = await admin.auth.admin.deleteUser(createdId);
            if (removeError) console.error("Could not remove the unfinished account.", removeError);
        }
        const { error: releaseError } = await admin.from("student_invites").update({ used_at: null }).eq("id", invite.id);
        if (releaseError) console.error("Could not release the invitation.", releaseError);
        throw error;
    }
}
