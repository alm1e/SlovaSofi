const assert = require('node:assert/strict');
const test = require('node:test');
require('../../assets/js/fill-blanks.js'); require('../../assets/js/table.js'); require('../../assets/js/exercise-format.js');
const importer = require('../../assets/js/lesson-import.js');
const check = require('../../assets/js/lesson-check.js');

const lesson = `#Plan:
1 | 3 | Slová | Vocabulary | 3
2 | 3 | Doplň slová | GapFill | 3
3 | 4 | Vyber | MultipleChoice | 2
4 | 5 | Tabuľka vzorov | Table | 6
5 | 5 | Oprav vety | GapFill | 1
7 | s. 6 | Text a otázky | Text | 0

#Section: Slovná zásoba
#Vocabulary: Slová
@1
pes — собака
mačka — кошка
dom — дом

#GapFill: Doplň slová
@2
Ja [som] doma. Ty [si] v škole.

#Section: Gramatika
#MultipleChoice: Vyber
@3
?Prvá
*a
b
?Druhá
c
*d

#GapFill: Oprav vety
@ 5
Lekár je tu. → [Lekári sú tu.]

#Text: Text a otázky
@7
Ahoj.

#Homework: Domáca úloha
#Writing: Napíš
Opíš svoj deň.
#End:`;

test('the control list shows missing blocks, missing gaps, skipped numbers and blocks outside the list', () => {
    const result = importer.parse(lesson), report = check.compare(result);
    assert.deepEqual(result.errors, []);
    assert.deepEqual(report.list.map(row => [row.number, row.page, row.status]), [[1, 3, 'ok'], [2, 3, 'fewer'], [3, 4, 'ok'], [4, 5, 'missing'], [5, 5, 'ok'], [7, 6, 'ok']]);
    assert.equal(report.list[1].found, 2);
    assert.deepEqual(report.skipped, [6]);
    assert.deepEqual(report.extra, [5]);
    assert.equal(report.finished, true);
    assert.equal(check.compare(importer.parse(lesson.replace('#End:', ''))).finished, false);
    assert.equal(check.compare(importer.parse(lesson.replace('#GapFill: Doplň', '#Writing: Doplň'))).list[1].status, 'type');
    assert.deepEqual(result.sections.map(section => [section.title, section.homework, section.from]), [['Slovná zásoba', false, 0], ['Gramatika', false, 2], ['Domáca úloha', true, 5]]);
});
test('one block can hold several choice questions', () => {
    const activity = importer.parse(lesson).activities[2];
    assert.deepEqual(activity.questions.map(q => [q.prompt, q.content, q.answer]), [['Prvá', 'a\nb', 'a'], ['Druhá', 'c\nd', 'd']]);
    assert.equal(importer.parse('#MultipleChoice: X\n?A\n*a\nb\n?B\nc\nd').errors[0].code, 'choice');
    assert.equal(importer.parse('#MultipleChoice: X\n?A\n?B\n*a\nb').activities[0].questions, undefined);
});
test('a full stop leaves the answer, but abbreviations and single words keep theirs', () => {
    const text = importer.parse('#GapFill: X\nA → [Lekári sú tu.]\nB → [Kde si?].\nC [atď.] D [Ja som./Som.]').activities[0].content;
    assert.equal(text, 'A → [Lekári sú tu].\nB → [Kde si].\nC [atď.] D [Ja som./Som.]');
});
test('correct choices do not always stand first', () => {
    const questions = importer.parse('#DropDown: X\n' + ['Ona', 'My', 'Vy', 'Oni', 'Ty', 'Ja', 'Peter', 'Eva'].map(name => `${name} [a/b/c] knihu.`).join('\n')).activities[0].questions;
    assert(questions.every(q => q.answer === 'a' && q.content.split('\n').length === 4 && q.content.includes('___')));
    assert(new Set(questions.map(q => q.content.split('\n').indexOf('a'))).size > 1);
});
test('pictures that were not cut out are listed; an empty picture block becomes a private reminder', () => {
    const result = importer.parse('#GapFill: Obrázky\n{p5-1} [otec]\n{p5-2} [mama]\n#Image: Rodina\n{p6-1}');
    assert.deepEqual(result.errors, []);
    assert.deepEqual(result.pictures.map(item => [item.page, item.number]), [[5, 1], [5, 2], [6, 1]]);
    assert.equal(result.activities[0].content, 'Obrázok 5-1 [otec]\nObrázok 5-2 [mama]');
    assert.equal(result.activities[1].settings.studentVisible, false);
});
test('the review finds the mistakes that were in a real imported lesson', () => {
    const choice = { type: 'multiple-choice', prompt: 'Vyberte', content: 'a\nb', settings: {} };
    const codes = check.review([
        { type: 'fill-blank', content: 'A → [Lekári sú tu.]' },
        { type: 'fill-blank', content: 'Obrázok 3: [rodina]\nObrázok 4: [rodičia]' },
        { type: 'text', prompt: 'Pozrite si tabuľku.', content: 'x', settings: { studentVisible: true } },
        { type: 'text', content: 'x' },
        { type: 'text', content: 'x' },
        choice, choice, choice,
        { type: 'fill-blank', content: '[a] (b) [c] (d) [e] (f)', settings: { useWordBank: true } },
        { type: 'vocabulary', content: 'a / b / c\na / b / c\na / b' },
        { type: 'one-of-many', settings: { randomizeOptions: false }, questions: [1, 2, 3].map(() => ({ content: 'x ___\nsú\nje', answer: 'sú' })) }
    ]).map(item => [item.index, item.code]);
    assert.deepEqual(codes, [[0, 'dot'], [1, 'picture'], [2, 'table'], [5, 'split'], [8, 'bankhint'], [9, 'translation'], [10, 'first']]);
    assert.deepEqual(check.review([{ type: 'fill-blank', content: 'Ja [som] (byť) doma [atď.]' }, { type: 'text', prompt: 'Pozrite si tabuľku', content: '' }, { type: 'table', content: 'a / [b]' }]), []);
});
test('text of the PDF that is not in the lesson is found; gaps, mixed words, page numbers and running headers are not reported', () => {
    const line = text => ({ text }), page = (number, ...lines) => ({ page: number, lines: ['Slovenčina krok za krokom', ...lines, String(number)].map(line) });
    const pages = check.coverage([
        page(1, 'Ja ________ (byť) doma a ty si v škole.', 'v / bývam / Bratislave / Ja'),
        page(2, 'Vzor žena skloňujeme takto', 'žena ženy žene ženu'),
        page(3, 'Doplň slová'), page(4, 'Moja kancelária je veľká'), { page: 5, lines: [] }
    ], importer.lessonText('#Plan:\n1 | 2 | Vzor žena skloňujeme takto | Table | 4\n#GapFill: Doplň slová\nJa [som] (byť) doma a ty [si] v škole.\n#Unscramble: X\nJa bývam v Bratislave.\n#Text: Y\nMoja kancela\u0301ria je veľká.'));
    assert.deepEqual(pages.map(item => item.lines.filter(row => row.missing).map(row => row.text)), [[], ['Vzor žena skloňujeme takto', 'žena ženy žene ženu'], [], [], []]);
    assert.deepEqual(pages.map(item => item.scan), [false, false, false, false, true]);
});
test('blocks written again after the end replace the incomplete ones and missing blocks take their place', () => {
    const again = '\n\n#GapFill: Doplň slová\n@2\nJa [som] doma. Ty [si] v škole. On [je] tu.\n#Table: Tabuľka vzorov\n@4\nA / B\n[1] / [2]\n[3] / [4]\n[5] / [6]\n#End:';
    const result = importer.parse(lesson + again), report = check.compare(result);
    assert.deepEqual(result.errors, []);
    assert(report.list.every(row => row.status === 'ok'), JSON.stringify(report.list));
    assert.deepEqual(result.refs, [[1], [2], [3], [4], [5], [7], []]);
    assert.deepEqual(result.sections.map(section => section.from), [0, 2, 6]);
    const broken = lesson.replace('Ja [som] doma. Ty [si] v škole.', 'Ja ___ doma.');
    assert.equal(importer.parse(broken).errors.length, 1);
    assert.equal(importer.parse(broken + again).errors.length, 0);
});
