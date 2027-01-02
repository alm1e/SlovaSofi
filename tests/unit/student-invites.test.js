const SCRIPTS = require("node:path").join(__dirname, "../../assets/js");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const vm = require("node:vm");
const test = require("node:test");
const { stripTypeScriptTypes } = require("node:module");

const uuid = (number) => `00000000-0000-4000-8000-${String(number).padStart(12, "0")}`;
const [TEACHER, OTHER, DIRECTOR, ADMIN, SCHOOL, PRIVATE, FOREIGN] = [1, 2, 3, 4, 11, 12, 13].map(uuid);
const roles = { [TEACHER]: "teacher", [OTHER]: "teacher", [DIRECTOR]: "director", [ADMIN]: "admin" };

// A small in-memory copy of the tables that the two functions use.
function school({ user = TEACHER, failOn = "" } = {}) {
    let sequence = 100;
    const mails = [], users = [];
    const db = {
        teacher_classes: [{ id: SCHOOL, teacher_id: TEACHER, class_scope: "school" }, { id: PRIVATE, teacher_id: TEACHER, class_scope: "private" }, { id: FOREIGN, teacher_id: OTHER, class_scope: "private" }],
        class_students: [], teacher_student_directory: [], student_invites: [],
        profiles: Object.entries(roles).map(([id, role]) => ({ id, role, student_scope: "school", private_teacher_id: null }))
    };
    const state = { db, mails, users, user, failOn };
    const addUser = (email, password, confirmed) => {
        const account = { id: uuid(++sequence), email, password, confirmed };
        users.push(account);
        db.profiles.push({ id: account.id, role: "student", student_scope: "school", private_teacher_id: null });
        return account;
    };
    state.addUser = addUser;
    function from(table) {
        const filters = [];
        let operation = "select", values, single = false;
        const run = () => {
            if (state.failOn === `${table}.${operation}`) return { data: null, error: { message: "broken" } };
            const rows = db[table].filter((row) => filters.every((filter) => filter(row)));
            if (operation === "insert" || operation === "upsert") {
                if (table === "class_students" && db[table].some((row) => row.class_id === values.class_id && row.display_name === values.display_name)) return { data: null, error: { code: "23505", message: "class_students_class_id_display_name_key" } };
                const row = { id: uuid(++sequence), linked_user_id: table === "class_students" ? null : undefined, used_at: table === "student_invites" ? null : undefined, ...values };
                db[table].push(row);
                return { data: single ? row : [row], error: null };
            }
            if (operation === "update") rows.forEach((row) => Object.assign(row, values));
            if (operation === "delete") db[table] = db[table].filter((row) => !rows.includes(row));
            return { data: single ? rows[0] || null : rows, error: null };
        };
        const chain = {
            select: () => chain, order: () => chain, limit: () => chain,
            eq: (key, value) => { filters.push((row) => row[key] === value); return chain; },
            is: (key, value) => { filters.push((row) => (row[key] ?? null) === value); return chain; },
            insert: (row) => { operation = "insert"; values = row; return chain; }, upsert: (row) => { operation = "upsert"; values = row; return chain; },
            update: (row) => { operation = "update"; values = row; return chain; }, delete: () => { operation = "delete"; return chain; },
            maybeSingle: () => { single = true; return chain; }, single: () => { single = true; return chain; },
            then: (resolve, reject) => Promise.resolve().then(run).then(resolve, reject)
        };
        return chain;
    }
    const visible = () => db.profiles.filter((profile) => profile.role === "student" && (roles[state.user] === "admin"
        || (profile.student_scope === "school" && (roles[state.user] === "director" || db.teacher_student_directory.some((row) => row.teacher_id === state.user && row.student_user_id === profile.id)))
        || profile.private_teacher_id === state.user)).map((profile) => ({ ...profile, display_name: "Student" }));
    const rpc = async (name, values = {}) => {
        if (name === "teacher_workspace_context") return { data: { role: roles[state.user] || "student", permissions: { manage_classes_students: Boolean(roles[state.user]) } }, error: null };
        if (name === "student_directory") return { data: visible(), error: null };
        if (name === "pending_student_invites") return { data: db.student_invites.filter((invite) => !invite.used_at && (roles[state.user] === "admin" || invite.teacher_id === state.user || (roles[state.user] === "director" && invite.student_scope === "school"))), error: null };
        if (name === "student_account") return { data: users.filter((account) => values.target_user ? account.id === values.target_user : account.email === values.target_email).map((account) => ({ ...account, registered: Boolean(account.password), role: db.profiles.find((profile) => profile.id === account.id).role })), error: null };
        throw Error(name);
    };
    const client = { from, rpc, auth: {
        getUser: async () => ({ data: { user: state.user ? { id: state.user } : null }, error: null }),
        resetPasswordForEmail: async (email) => { mails.push(["password", email]); return { error: null }; },
        admin: {
            inviteUserByEmail: async (email) => {
                const old = users.find((account) => account.email === email);
                if (old?.confirmed) return { data: {}, error: { code: "email_exists" } };
                mails.push(["invite", email]);
                return { data: { user: old || addUser(email, "", false) }, error: null };
            },
            createUser: async ({ email, password }) => users.some((account) => account.email === email) ? { data: {}, error: { code: "email_exists" } } : { data: { user: addUser(email, password, true) }, error: null },
            updateUserById: async (id, { password }) => { const account = users.find((item) => item.id === id); account.password = password; return { data: { user: account }, error: null }; },
            deleteUser: async (id) => { users.splice(users.findIndex((account) => account.id === id), 1); db.profiles = db.profiles.filter((profile) => profile.id !== id); return { error: null }; }
        }
    } };
    const load = (name) => {
        let handler;
        const env = { APP_URL: "https://school.example/site", SUPABASE_URL: "https://db.example", SUPABASE_ANON_KEY: "test", SUPABASE_SERVICE_ROLE_KEY: "test" };
        const context = vm.createContext({ URL, Request, Response, TextEncoder, crypto: crypto.webcrypto, Uint8Array, console: { error() {} }, createClient: () => client, Deno: { env: { get: (key) => env[key] }, serve: (fn) => { handler = fn; } } });
        vm.runInContext(stripTypeScriptTypes(fs.readFileSync(`${SCRIPTS}/../../supabase/functions/${name}/index.ts`, "utf8").replace(/^import .*;\r?\n/gm, "")), context);
        return async (body, headers = {}) => {
            const response = await handler(new Request("https://db.example/", { method: "POST", headers: { Origin: "https://school.example", Authorization: "Bearer test", ...headers }, body: JSON.stringify(body) }));
            return { status: response.status, ...await response.json() };
        };
    };
    state.staff = load("invite-student");
    state.join = load("student-join");
    return state;
}
const tokenOf = (result) => result.link.split("#")[1];
const person = { action: "register", firstName: "Нікіта", lastName: "Test", email: "Nikita@Example.test", password: "long enough" };

test("a link registers one student, in the class, and never works twice", async () => {
    const app = school();
    const result = await app.staff({ action: "invite", method: "link", displayName: "Никита", classId: SCHOOL });
    assert.match(result.link, /^https:\/\/school\.example\/site\/join\.html#[0-9a-f]{64}$/);
    const token = tokenOf(result);
    assert.ok(!JSON.stringify(app.db).includes(token), "the link itself is stored");
    assert.deepEqual(await app.join({ action: "check", token }), { status: 200, displayName: "Никита", email: "" });
    assert.deepEqual(await app.join({ ...person, token }), { status: 200, email: "nikita@example.test" });
    const [account] = app.users;
    assert.equal(app.db.class_students[0].linked_user_id, account.id);
    assert.equal(app.db.class_students[0].email, "nikita@example.test");
    assert.equal(app.db.teacher_student_directory[0].student_user_id, account.id);
    assert.equal(app.db.profiles.at(-1).student_scope, "school");
    assert.equal((await app.join({ ...person, email: "second@example.test", token })).code, "INVITE_USED");
    assert.equal(app.users.length, 1);
});
test("two registrations at the same moment create one account", async () => {
    const app = school();
    const token = tokenOf(await app.staff({ method: "link", displayName: "A" }));
    const results = await Promise.all([app.join({ ...person, token }), app.join({ ...person, email: "b@example.test", token })]);
    assert.deepEqual(results.map((result) => result.status).sort(), [200, 410]);
    assert.equal(app.users.length, 1);
});
test("a student of a personal class becomes personal by link and by e-mail", async () => {
    for (const method of ["link", "email"]) {
        const app = school();
        const result = await app.staff({ method, displayName: "A", email: "a@example.test", classId: PRIVATE });
        assert.equal(result.status, 200, JSON.stringify(result));
        if (method === "link") await app.join({ ...person, token: tokenOf(result) });
        assert.deepEqual([app.db.profiles.at(-1).student_scope, app.db.profiles.at(-1).private_teacher_id], ["private", TEACHER], method);
        assert.ok(app.db.class_students[0].linked_user_id, method);
    }
});
test("a student can be added without a class; the director can only add school students", async () => {
    const app = school();
    await app.staff({ method: "email", displayName: "A", email: "a@example.test", scope: "private" });
    assert.deepEqual([app.db.profiles.at(-1).student_scope, app.db.class_students.length], ["private", 0]);
    const director = school({ user: DIRECTOR });
    await director.staff({ method: "link", displayName: "B", scope: "private", teacherId: TEACHER });
    assert.equal(director.db.student_invites[0].student_scope, "school");
    assert.equal((await director.staff({ method: "link", displayName: "B", classId: PRIVATE })).status, 404);
    const admin = school({ user: ADMIN });
    await admin.staff({ method: "link", displayName: "C", scope: "private", teacherId: TEACHER });
    assert.equal(admin.db.student_invites[0].teacher_id, TEACHER);
    assert.equal((await admin.staff({ method: "link", displayName: "C", scope: "private", teacherId: uuid(999) })).status, 400);
});
test("a name without an account gets access in the same row", async () => {
    const app = school();
    app.db.class_students.push({ id: uuid(50), class_id: SCHOOL, teacher_id: TEACHER, display_name: "Никита", email: null, linked_user_id: null });
    const first = tokenOf(await app.staff({ method: "link", displayName: "Никита", classId: SCHOOL, rosterId: uuid(50) }));
    const second = tokenOf(await app.staff({ method: "link", displayName: "Никита", classId: SCHOOL, rosterId: uuid(50) }));
    assert.equal((await app.join({ action: "check", token: first })).code, "INVITE_INVALID", "the replaced link still works");
    assert.equal((await app.join({ ...person, token: second })).status, 200);
    assert.equal(app.db.class_students.length, 1);
    assert.equal(app.db.class_students[0].linked_user_id, app.users[0].id);
    assert.equal((await app.staff({ method: "link", displayName: "Никита", classId: SCHOOL, rosterId: uuid(50) })).code, "ALREADY_IN_CLASS");
    assert.equal((await app.staff({ method: "link", displayName: "Никита", classId: SCHOOL })).code, "NAME_TAKEN");
});
test("nobody outside gets in: strangers, other teachers, foreign sites, wrong or old links", async () => {
    const app = school();
    const made = await app.staff({ method: "link", displayName: "A", scope: "private" });
    const { id } = app.db.student_invites[0];
    for (const user of [OTHER, DIRECTOR]) {
        app.user = user;
        assert.equal((await app.staff({ method: "link", inviteId: id })).status, 404);
        assert.equal((await app.staff({ action: "cancel-invite", inviteId: id })).status, 404);
    }
    app.user = uuid(77);
    assert.equal((await app.staff({ method: "link", displayName: "A" })).status, 403);
    app.user = null;
    assert.equal((await app.staff({ method: "link", displayName: "A" })).status, 401);
    assert.equal((await app.join({ action: "check", token: tokenOf(made) }, { Origin: "https://evil.example" })).status, 403);
    assert.equal((await app.join({ action: "check", token: "a".repeat(64) })).code, "INVITE_INVALID");
    app.db.student_invites[0].expires_at = new Date(Date.now() - 1000).toISOString();
    assert.equal((await app.join({ ...person, token: tokenOf(made) })).code, "INVITE_EXPIRED");
    app.user = TEACHER;
    const fresh = await app.staff({ method: "link", inviteId: id });
    assert.equal((await app.join({ action: "check", token: tokenOf(fresh) })).status, 200);
    assert.equal((await app.staff({ action: "cancel-invite", inviteId: id })).status, 200);
    assert.equal((await app.join({ action: "check", token: tokenOf(fresh) })).code, "INVITE_INVALID");
});
test("an occupied e-mail or a failure leaves the link usable and no half-made account", async () => {
    const app = school();
    app.addUser("nikita@example.test", "taken password", true);
    const token = tokenOf(await app.staff({ method: "link", displayName: "A", classId: PRIVATE }));
    assert.equal((await app.join({ ...person, token })).code, "EMAIL_EXISTS");
    for (const failOn of ["profiles.update", "teacher_student_directory.insert", "class_students.update"]) {
        app.failOn = failOn;
        assert.equal((await app.join({ ...person, email: "new@example.test", token })).status, 500, failOn);
        assert.equal(app.users.length, 1, failOn);
    }
    app.failOn = "";
    assert.equal((await app.join({ ...person, email: "new@example.test", token })).status, 200);
    assert.equal((await app.join({ ...person, token, password: "short" })).code, "INVITE_USED");
});
test("an unfinished e-mail invitation can be repeated, but a finished account can never be taken over", async () => {
    const app = school();
    await app.staff({ method: "email", displayName: "A", email: "a@example.test", scope: "school" });
    const id = app.users[0].id;
    await app.staff({ method: "email", studentUserId: id });
    app.users[0].confirmed = true;
    await app.staff({ method: "email", studentUserId: id });
    assert.deepEqual(app.mails, [["invite", "a@example.test"], ["invite", "a@example.test"], ["password", "a@example.test"]]);
    const token = tokenOf(await app.staff({ method: "link", studentUserId: id, displayName: "A" }));
    assert.equal((await app.join({ action: "check", token })).email, "a@example.test");
    app.users[0].password = "chosen by the student";
    assert.equal((await app.join({ ...person, token })).code, "INVITE_USED");
    assert.equal(app.users[0].password, "chosen by the student");
    assert.equal((await app.staff({ method: "link", studentUserId: id })).code, "EMAIL_EXISTS");
    assert.equal((await app.staff({ method: "email", displayName: "A", email: "a@example.test", classId: SCHOOL })).code, "EMAIL_EXISTS");
    assert.equal(app.db.class_students.length, 0);
});
test("the director cannot add a personal student to a class or see one in the list", async () => {
    const app = school();
    await app.staff({ method: "email", displayName: "A", email: "a@example.test", classId: PRIVATE });
    const id = app.users[0].id;
    app.user = DIRECTOR;
    assert.deepEqual((await app.staff({ action: "list-existing", classId: SCHOOL })).students, []);
    assert.equal((await app.staff({ action: "add-existing", classId: SCHOOL, studentUserId: id })).status, 404);
    app.user = TEACHER;
    assert.equal((await app.staff({ action: "add-existing", classId: SCHOOL, studentUserId: id })).code, "PRIVATE_STUDENT");
});
test("every text of the new pages exists in all five languages", () => {
    const tables = {};
    for (const [file, name] of [["teacher-students.js", "studentsCopy"], ["teacher-move.js", "moveCopy"], ["join.js", "copy"]]) {
        const source = fs.readFileSync(`${SCRIPTS}/${file}`, "utf8"), start = source.indexOf(`const ${name} = {`);
        tables[file] = vm.runInNewContext(`(${source.slice(source.indexOf("{", start), source.indexOf("\n" + (name === "copy" ? "    " : "") + "};", start))}\n})`);
    }
    for (const [file, table] of Object.entries(tables)) {
        assert.deepEqual(Object.keys(table), ["ua", "ru", "en", "sk", "kk"]);
        for (const [language, texts] of Object.entries(table)) {
            assert.deepEqual(Object.keys(texts), Object.keys(table.en), `${file} ${language}`);
            for (const [key, value] of Object.entries(texts)) assert.deepEqual((value.match(/\{\w+\}/g) || []).sort(), (table.en[key].match(/\{\w+\}/g) || []).sort(), `${file} ${language} ${key}`);
        }
    }
});
