const SCRIPTS = require("node:path").join(__dirname, "../../assets/js");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const Merge = require("../../assets/js/lesson-merge.js");

const block = (id, content = id, extra = {}) => ({ id, type: "fill-blank", prompt: "P " + id, content, answer: "", settings: {}, ...extra });
const lesson = (sections, more = {}) => ({ title: "T", unit: "A1", teacherId: "t", sections: sections.map(([id, ...items]) => ({ id, title: "S " + id, activities: items })), homeworkSections: [], activities: [], ...more });
const ids = (value) => value.sections.map((section) => [section.id, ...section.activities.map((item) => item.id)]);

test("changes of different activities are both kept", () => {
    const base = lesson([["s", block("a"), block("b"), block("c")]]);
    const { lesson: result, conflicts } = Merge.merge(base, lesson([["s", block("a", "mine"), block("b"), block("c")]]), lesson([["s", block("a"), block("b"), block("c", "theirs")]], { title: "New" }));
    assert.deepEqual(result.sections[0].activities.map((item) => item.content), ["mine", "b", "theirs"]);
    assert.equal(result.title, "New");
    assert.equal(conflicts.length, 0);
});
test("one activity changed by both people is reported and the saved version stays until somebody chooses", () => {
    const { lesson: result, conflicts } = Merge.merge(lesson([["s", block("a")]]), lesson([["s", block("a", "mine")]]), lesson([["s", block("a", "theirs")]]));
    assert.equal(result.sections[0].activities[0].content, "theirs");
    assert.deepEqual(conflicts.map((item) => [item.id, item.mine.content, item.theirs.content]), [["a", "mine", "theirs"]]);
});
test("added, moved and deleted activities of both people are joined", () => {
    const base = lesson([["s", block("a"), block("b")], ["r", block("c")]]);
    const mine = lesson([["s", block("b"), block("m")], ["r", block("c"), block("a")]]);
    const theirs = lesson([["s", block("a"), block("n"), block("b")], ["r"], ["q", block("z")]]);
    const { lesson: result, conflicts } = Merge.merge(base, mine, theirs);
    assert.deepEqual(ids(result).map((row) => [row[0], ...row.slice(1).sort()]), [["s", "b", "m", "n"], ["r", "a"], ["q", "z"]]);
    assert.equal(conflicts.length, 0);
});
test("an activity deleted by one person survives when the other one has changed it", () => {
    const base = lesson([["s", block("a"), block("b")]]);
    assert.deepEqual(ids(Merge.merge(base, lesson([["s", block("b")]]), lesson([["s", block("a", "new"), block("b")]])).lesson), [["s", "a", "b"]]);
    assert.deepEqual(ids(Merge.merge(base, lesson([["s", block("a", "new"), block("b")]]), lesson([["s", block("b")]])).lesson), [["s", "a", "b"]]);
    assert.deepEqual(ids(Merge.merge(base, lesson([["s", block("a"), block("b", "x")]]), lesson([["s", block("b")]])).lesson), [["s", "b"]]);
});
test("key order and empty fields are not changes, and only one empty homework section stays", () => {
    assert(Merge.same({ a: 1, b: "" }, { b: null, a: 1 }));
    assert(!Merge.same({ visible: false }, {}));
    const base = lesson([["s", block("a")]]);
    const result = Merge.merge(base, lesson([["s", block("a", "x")]], { homeworkSections: [{ id: "h1", title: "H", activities: [] }] }), lesson([["s", block("a")]], { homeworkSections: [{ id: "h2", title: "H", activities: [block("h")] }] })).lesson;
    assert.deepEqual(result.homeworkSections.map((section) => section.id), ["h2"]);
    assert.equal(result.sections[0].activities[0].content, "x");
});

// A small database shared by several open pages.
function database() {
    const tables = { teacher_workspace_settings: [{ user_id: "u", legacy_imported: true }], lesson_categories: [], class_students: [], class_lesson_assignments: [], teacher_classes: [], teacher_lessons: [] }, writes = [];
    let clock = 0;
    const client = {
        rpc: async (name) => ({ data: name === "teacher_workspace_context" ? { owner_id: "u", role: "admin", permissions: { manage_classes_students: true, edit_lessons: true, view_assign_lessons: true } } : [], error: null }),
        from(table) {
            const filters = [];
            let action = "select", payload;
            const run = () => {
                const match = (row) => filters.every((filter) => filter(row));
                if (action === "select") return structuredClone(tables[table].filter(match));
                writes.push([table, action, structuredClone(payload ?? null)]);
                if (action === "delete") { tables[table] = tables[table].filter((row) => !match(row)); return null; }
                if (action === "update") return tables[table].filter(match).map((row) => structuredClone(Object.assign(row, structuredClone(payload), { updated_at: String(++clock) })));
                return [].concat(payload).map((row) => {
                    const key = table === "class_lesson_assignments" ? (item) => item.class_id + item.lesson_id : (item) => item.id || item.user_id;
                    const old = tables[table].find((item) => key(item) === key(row));
                    if (old && action === "insert") throw Error("duplicate");
                    const next = Object.assign(old || {}, structuredClone(row), table === "teacher_lessons" ? { updated_at: String(++clock) } : {});
                    if (!old) tables[table].push(next);
                    return structuredClone(next);
                });
            };
            const query = {
                select: () => query, order: () => query,
                eq: (column, value) => { filters.push((row) => row[column] === value); return query; },
                in: (column, values) => { filters.push((row) => values.includes(row[column])); return query; },
                insert: (rows) => { action = "insert"; payload = rows; return query; }, upsert: (rows) => { action = "upsert"; payload = rows; return query; },
                update: (row) => { action = "update"; payload = row; return query; }, delete: () => { action = "delete"; return query; },
                maybeSingle: async () => ({ data: run()?.[0] || null, error: null }), single: async () => ({ data: run()?.[0], error: null }),
                then: (resolve, reject) => Promise.resolve().then(() => ({ data: run(), error: null })).then(resolve, reject)
            };
            return query;
        }
    };
    const page = async () => {
        const window = { SlovaLessonMerge: Merge };
        vm.runInNewContext(fs.readFileSync(path.join(SCRIPTS, "teacher-data.js"), "utf8"), { window, crypto, console, Date, Map, Set, Promise, Error, structuredClone });
        const api = window.teacherWorkspaceApi, loaded = await api.loadWorkspace(client, "u");
        return { api, data: loaded.data, save: (deleted) => api.saveWorkspace(client, "u", loaded.data, loaded, deleted), text: (index, value) => { loaded.data.lessons[0].sections[0].activities[index].content = value; } };
    };
    tables.teacher_lessons.push({ id: "l", title: "T", unit: "A1", teacher_id: "t", updated_at: "0", note_visibility: {}, cover_url: "", activities: { format: "sections-v1", sections: [{ id: "s", title: "S", activities: [block("a"), block("b")] }], homeworkSections: [] } });
    return { tables, writes, client, page, texts: () => tables.teacher_lessons[0].activities.sections[0].activities.map((item) => item.content) };
}

test("a page opened long ago writes no lesson it has not changed", async () => {
    const db = database(), old = await db.page(), other = await db.page();
    other.text(0, "fixed"); await other.save();
    db.writes.length = 0;
    await old.save();
    assert.deepEqual(db.texts(), ["fixed", "b"]);
    assert(!db.writes.some(([table]) => table !== "teacher_workspace_settings"), JSON.stringify(db.writes));
});
test("two open pages save different activities of one lesson, again and again", async () => {
    const db = database(), first = await db.page(), second = await db.page();
    first.text(0, "one"); await first.save();
    second.text(1, "two"); const [joined] = await second.save();
    assert.equal(joined.fresh, true);
    assert.deepEqual(db.texts(), ["one", "two"]);
    // The second page still shows the old first activity; its next save must not bring it back.
    second.text(1, "two!"); await second.save();
    first.text(0, "one!"); await first.save();
    second.text(1, "two!!"); await second.save();
    assert.deepEqual(db.texts(), ["one!", "two!!"]);
});
test("a conflict keeps the saved activity until the person chooses their own", async () => {
    const db = database(), first = await db.page(), second = await db.page();
    first.text(0, "one"); await first.save();
    second.text(0, "mine"); const [joined] = await second.save();
    assert.equal(joined.conflicts.length, 1);
    assert.deepEqual(db.texts(), ["one", "b"]);
    second.api.acceptActivity("l", joined.conflicts[0].theirs);
    await second.save();
    assert.deepEqual(db.texts(), ["mine", "b"]);
});
test("a lesson deleted elsewhere returns only if it was being edited here", async () => {
    const db = database(), quiet = await db.page(), editing = await db.page(), row = db.tables.teacher_lessons[0];
    db.tables.teacher_lessons = [];
    await quiet.save(); assert.equal(db.tables.teacher_lessons.length, 0);
    editing.text(0, "work"); await editing.save(); assert.equal(db.tables.teacher_lessons.length, 1);
    assert.equal(row.id, db.tables.teacher_lessons[0].id);
});
test("an old page does not remove classes, students and lesson assignments created elsewhere", async () => {
    const db = database();
    db.tables.teacher_classes.push({ id: "c1", name: "One", course: "A1", teacher_id: "t", class_scope: "school" });
    db.tables.class_students.push({ id: "p1", class_id: "c1", teacher_id: "t", display_name: "Ann" });
    const old = await db.page();
    db.tables.teacher_classes.push({ id: "c2", name: "Two", course: "A1", teacher_id: "t", class_scope: "school" });
    db.tables.class_students.push({ id: "p2", class_id: "c1", teacher_id: "t", display_name: "Bob" });
    db.tables.class_lesson_assignments.push({ class_id: "c2", lesson_id: "l", teacher_id: "t" });
    db.tables.teacher_classes[0].name = "Renamed elsewhere";
    old.text(0, "x"); await old.save();
    assert.equal(db.tables.teacher_classes.length, 2); assert.equal(db.tables.teacher_classes[0].name, "Renamed elsewhere");
    assert.equal(db.tables.class_students.length, 2); assert.equal(db.tables.class_lesson_assignments.length, 1);
    // What is removed on this page is really removed.
    old.data.lessons[0].classIds = ["c1"]; await old.save(); assert.equal(db.tables.class_lesson_assignments.length, 2);
    old.data.lessons[0].classIds = []; old.data.classes[0].students = []; old.data.classes[0].studentRecords = []; await old.save();
    assert.deepEqual(db.tables.class_lesson_assignments.map((item) => item.class_id), ["c2"]); assert.deepEqual(db.tables.class_students.map((item) => item.id), ["p2"]);
    old.data.classes.length = 0; await old.save(); assert.deepEqual(db.tables.teacher_classes.map((item) => item.id), ["c2"]);
});
test("a newer lesson is taken when it is opened", async () => {
    const db = database(), old = await db.page(), other = await db.page();
    assert.equal(await old.api.newerLesson(db.client, "l"), null);
    other.text(0, "fixed"); await other.save();
    assert.equal((await old.api.newerLesson(db.client, "l")).lesson.sections[0].activities[0].content, "fixed");
});
