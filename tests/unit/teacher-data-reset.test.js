const SCRIPTS = require("node:path").join(__dirname, "../../assets/js");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function loadApi() {
    const window = {};
    vm.runInNewContext(fs.readFileSync(path.join(SCRIPTS, "teacher-data.js"), "utf8"), {
        window,
        crypto: { randomUUID: () => "generated-id" },
        console,
        Date,
        Map,
        Set,
        Promise,
        Error,
        structuredClone
    });
    return window.teacherWorkspaceApi;
}

function progressClient(rows) {
    const filtersSeen = [];
    return {
        filtersSeen,
        from(table) {
            assert.equal(table, "student_lesson_progress");
            return {
                delete(options) {
                    assert.equal(options?.count, "exact");
                    const filters = [];
                    const query = {
                        eq(column, value) {
                            filters.push([column, value]);
                            return query;
                        },
                        then(resolve, reject) {
                            filtersSeen.push(...filters);
                            const removed = rows.filter((row) =>
                                filters.every(([key, value]) => row[key] === value));
                            for (const row of removed) rows.splice(rows.indexOf(row), 1);
                            return Promise.resolve({ count: removed.length, error: null }).then(resolve, reject);
                        }
                    };
                    return query;
                }
            };
        }
    };
}

test("resetLessonProgress deletes only the matching student's lesson record", async () => {
    const rows = [
        { student_id: "student-1", class_id: "class-1", lesson_id: "lesson-1", answers: { a0: { response: "saved" } } },
        { student_id: "student-2", class_id: "class-1", lesson_id: "lesson-1", answers: { a0: { response: "keep" } } }
    ];
    const client = progressClient(rows);
    await loadApi().resetLessonProgress(client, "class-1", "lesson-1", "student-1");

    assert.deepEqual(rows.map(({ student_id }) => student_id), ["student-2"]);
    assert.deepEqual(client.filtersSeen, [
        ["class_id", "class-1"],
        ["lesson_id", "lesson-1"],
        ["student_id", "student-1"]
    ]);
});

test("resetLessonProgress reports when no authorized progress row was deleted", async () => {
    const rows = [];
    const client = progressClient(rows);
    await assert.rejects(
        loadApi().resetLessonProgress(client, "class-1", "lesson-1", "student-1"),
        /запись не найдена или недостаточно прав/
    );
});

test("saveLessonAnswerReview asks the database to change one answer and never rewrites the others", async () => {
    const calls = [];
    const client = { rpc: async (name, args) => { calls.push([name, args]); return { data: { a0: { teacher_feedback: "Пояснение" } }, error: null }; } };
    const result = await loadApi().saveLessonAnswerReview(client, "class-1", "lesson-1", "student-1", "a0", { feedback: "Пояснение", score: "8/10" });
    assert.equal(result.a0.teacher_feedback, "Пояснение");
    assert.deepEqual(JSON.parse(JSON.stringify(calls)), [["review_lesson_answer", {
        target_class: "class-1", target_lesson: "lesson-1", target_student: "student-1", answer_key: "a0",
        review_feedback: "Пояснение", review_correction: "", review_score: "8/10"
    }]]);
});

test("saveLessonAnswerReview reports a refused or missing review", async () => {
    const failing = (code) => ({ rpc: async () => ({ data: null, error: { code, message: "review_forbidden" } }) });
    await assert.rejects(loadApi().saveLessonAnswerReview(failing("42501"), "c", "l", "s", "a0", {}), /review_forbidden/);
    await assert.rejects(loadApi().saveLessonAnswerReview(failing("P0002"), "c", "l", "s", "a0", {}), /не найден/);
});
