const SCRIPTS = require("node:path").join(__dirname, "../../assets/js");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const test = require("node:test");
const student = fs.readFileSync(`${SCRIPTS}/student.js`, "utf8").replace(/\r\n/g, "\n");
function readFunction(name) {
    const start = student.search(new RegExp(`(async )?function ${name}\\(`));
    assert.notEqual(start, -1, name);
    return student.slice(start, student.indexOf("\n    }", start) + 6);
}
const quiz = { id: "quiz", index: 0, type: "multiple-choice", prompt: "?", options: [{ text: "a" }, { text: "b" }], gradable: true };
const other = { id: "other", index: 1, type: "open-answer", prompt: "Old", content: "" };
const lesson = (revision, activities) => ({ id: "lesson", classId: "class", revision, activities });

// The server keeps the live lesson and, like the real one, refuses any other revision.
function page(opened, live) {
    const requests = [];
    const server = { live, offline: false };
    const ctx = vm.createContext({
        Response, JSON, setTimeout: (run) => run(), openedLesson: opened, text: (key) => key,
        activitiesFor: (item) => item.activities,
        window: { supabaseClient: { functions: { invoke: async (_name, { body }) => {
            requests.push(structuredClone(body));
            if (body.action === "load") return server.offline ? { error: { name: "FunctionsFetchError" } } : { data: { lesson: structuredClone(server.live) } };
            if (body.lessonRevision === server.live.revision) return { data: { correct: true } };
            return { error: { context: new Response(JSON.stringify({ error: "changed", code: "LESSON_CHANGED" }), { status: 409 }) } };
        } } } }
    });
    vm.runInContext(["activityAt", "lessonWriteIdentity", "taskContent", "unchangedTaskRevision", "invokeLessonApi"].map(readFunction).join("\n"), ctx);
    const submit = (index = 0) => ctx.invokeLessonApi({ action: "submit", lessonId: "lesson", activityIndex: index, response: "a" });
    return { ctx, server, requests, submit };
}

test("an answer is saved when the teacher changed, added or moved other tasks", async () => {
    const live = lesson("new", [{ ...other, index: 0, prompt: "New" }, { ...other, id: "added", index: 1 }, { ...quiz, index: 2, options: [{ text: "b" }, { text: "a" }] }]);
    const { requests, submit } = page(lesson("old", [quiz, other]), live);
    assert.equal((await submit()).correct, true);
    assert.deepEqual(requests.map((item) => item.action), ["submit", "load", "submit"]);
    assert.equal(requests[2].activityId, "quiz");
    // The next answer in this task goes straight through.
    await submit();
    assert.equal(requests.length, 4);
});
test("an answer is refused when its own task was changed or removed", async () => {
    for (const activities of [[{ ...quiz, prompt: "Different" }, other], [{ ...quiz, options: [{ text: "a" }, { text: "c" }] }, other], [other]]) {
        const { requests, submit } = page(lesson("old", [quiz, other]), lesson("new", activities));
        await assert.rejects(submit, /lessonChanged/);
        assert.equal(requests.filter((item) => item.action === "submit").length, 1);
    }
});
test("accepting one task does not accept another one that was changed", async () => {
    const { submit } = page(lesson("old", [quiz, other]), lesson("new", [quiz, { ...other, prompt: "New" }]));
    await submit(0);
    await assert.rejects(() => submit(1), /lessonChanged/);
});
test("a later change to an accepted task is noticed again", async () => {
    const { server, submit } = page(lesson("old", [quiz, other]), lesson("new", [quiz]));
    await submit();
    server.live = lesson("newer", [{ ...quiz, prompt: "Different" }]);
    await assert.rejects(submit, /lessonChanged/);
});
test("losing the connection during the check is reported as a connection problem", async () => {
    const { server, submit } = page(lesson("old", [quiz, other]), lesson("new", [quiz]));
    server.offline = true;
    await assert.rejects(submit, /connection/);
});
test("only shuffled lists are compared without order", () => {
    const { ctx } = page(lesson("old", [quiz]), lesson("new", [quiz]));
    const same = (a, b) => ctx.taskContent(a) === ctx.taskContent(b);
    assert.ok(same({ items: [{ text: "x", sourceIndex: 0 }, { text: "y", sourceIndex: 1 }] }, { items: [{ text: "y", sourceIndex: 1 }, { text: "x", sourceIndex: 0 }] }));
    assert.ok(same({ choicesByBlank: [["a", "b"], ["c"]] }, { choicesByBlank: [["b", "a"], ["c"]] }));
    assert.ok(!same({ items: [{ text: "x" }, { text: "y" }] }, { items: [{ text: "y" }, { text: "x" }] }));
    assert.ok(!same({ gapParts: ["a", "b"] }, { gapParts: ["b", "a"] }));
    assert.ok(!same({ choicesByBlank: [["a"], ["b"]] }, { choicesByBlank: [["b"], ["a"]] }));
});
