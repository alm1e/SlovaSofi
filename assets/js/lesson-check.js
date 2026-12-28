// Finds what a program or a hurried person leaves out: compares a lesson with the control list, with the text of a PDF,
// and looks for mistakes that a fully filled-in activity can still have. Returns codes only; the texts are in lesson-import-ui.js.
(function (root) {
    'use strict';
    const picture = /\{p(\d+)-(\d+)\}/gi;
    const rows = text => String(text || '').split('\n').map(line => line.trim()).filter(Boolean);
    const countable = new Set(['fill-blank', 'word-bank', 'one-of-many', 'multiple-choice', 'true-false', 'table', 'match', 'drag-words', 'word-letters', 'columns', 'find-error', 'vocabulary', 'flashcards', 'sentence-order']);

    // How many things the student answers (or learns) in a block; kind is the type written in the import text.
    function size(activity, kind = activity.type) {
        if (activity.questions?.length) return activity.questions.length;
        const content = activity.content || '';
        if (kind === 'fill-blank' || kind === 'word-bank') return root.SlovaFillBlanks.parse(content, activity.answer || '', activity.settings || {}).groups.length;
        if (kind === 'table') return root.SlovaTable.parse(content, activity.answer || '', activity.settings || {}).blankCount;
        if (kind === 'find-error') return [...content.matchAll(/\[[^\[\]]*\]/g)].length;
        if (kind === 'columns') return root.SlovaExerciseFormat.parseColumns(content).cards.length;
        if (kind === 'word-letters') return root.SlovaExerciseFormat.letterWords(content).length;
        if (kind === 'drag-words') return root.SlovaExerciseFormat.dragGaps(content)?.answers.length || 1;
        if (kind === 'multiple-choice') return 1;
        return rows(content).length;
    }

    // Every row of the control list with the blocks made from it.
    function compare(result) {
        const plan = result.plan || [], blocks = result.activities.map((activity, index) => ({ activity, index, kind: result.kinds[index], refs: result.refs[index] || [] }));
        const known = new Set(plan.map(row => row.number));
        const list = plan.map(row => {
            const made = blocks.filter(block => block.refs.includes(row.number));
            const exact = made.filter(block => block.refs.length === 1 && countable.has(block.kind));
            const found = exact.reduce((sum, block) => sum + size(block.activity, block.kind), 0);
            let status = 'ok';
            if (!made.length) status = 'missing';
            else if (row.type && !made.some(block => block.kind === row.type)) status = 'type';
            else if (row.items && exact.length && made.every(block => block.refs.length === 1) && found < row.items) status = 'fewer';
            else if (row.items && exact.length && found > row.items) status = 'more';
            return { ...row, status, found, blocks: made.map(block => block.index) };
        });
        const numbers = [...known], skipped = [];
        for (let number = 1; number < Math.max(0, ...numbers); number++) if (!known.has(number)) skipped.push(number);
        return {
            list, skipped,
            extra: plan.length ? blocks.filter(block => block.kind !== 'teacher-note' && !block.refs.some(ref => known.has(ref))).map(block => block.index) : [],
            finished: Boolean(result.ended)
        };
    }

    // Things worth a look in blocks that are formally complete. Each item: { index, code, detail }.
    function review(activities) {
        const found = [], add = (index, code, detail = '') => found.push({ index, code, detail });
        activities.forEach((activity, index) => {
            const settings = activity.settings || {}, content = String(activity.content || ''), gaps = [...content.matchAll(/\[([^\[\]]+)\]/g)].map(match => match[1]);
            if (activity.type === 'fill-blank') {
                const dotted = gaps.filter(answer => dot(answer) !== null);
                if (dotted.length) add(index, 'dot', dotted[0]);
                if (settings.useWordBank && gaps.length > 2 && [...content.matchAll(/\]\s*\([^()]+\)/g)].length > gaps.length / 2) add(index, 'bankhint');
            }
            const rest = content.match(picture) || content.match(/^\s*Obr[aá]zok\s+[\d-]+\s*:?/gmi);
            if (rest && activity.type !== 'text') add(index, 'picture', String(rest.length));
            if (activity.type === 'one-of-many' && activity.questions?.length > 2 && settings.randomizeOptions === false
                && activity.questions.every(question => rows(question.content)[1] === question.answer)) add(index, 'first');
            if (activity.type === 'vocabulary') {
                const columns = rows(content).map(line => line.replace(/<[\s\S]*$/, '').split(' / ').length), most = Math.max(...columns), short = columns.filter(count => count < most).length;
                if (most > 2 && short && short < columns.length / 2) add(index, 'translation', String(short));
            }
            if (activity.type === 'multiple-choice' && !activity.questions?.length) {
                const same = other => other && other.type === activity.type && !other.questions?.length && other.prompt === activity.prompt;
                if (!same(activities[index - 1])) {
                    let last = index; while (same(activities[last + 1])) last++;
                    if (last - index > 1) add(index, 'split', String(last - index + 1));
                }
            }
            const untranslated = root.SlovaLessonLanguages?.missing(activity) || [];
            if (untranslated.length) add(index, 'language', untranslated.map(language => root.SlovaLessonLanguages.names[language]).join(', '));
            const text = `${activity.prompt || ''} ${settings.description || ''}`;
            if (settings.studentVisible !== false && /tabu[lľ]k|табли[цч]/i.test(text) && ![-1, 0, 1, 2].some(step => /table|image/.test(activities[index + step]?.type || '') || /!\[|^\s*\|.*\|\s*$/m.test(activities[index + step]?.content || ''))) add(index, 'table');
        });
        return found;
    }
    // "[Lekári sú tu.]" makes an answer without the full stop wrong. Returns [answer, sign], or null when nothing is wrong.
    function dot(answer) {
        const match = answer.match(/^([^/]*\s[^/]*[^\s.!?…])([.!?])$/);
        return match ? [match[1], match[2]] : null;
    }

    const words = text => String(text || '').normalize('NFKC').toLocaleLowerCase('sk').match(/[\p{L}\p{M}]+|\d+/gu) || [];
    // pages: [{ page, lines: [{ text, ... }] }]. Adds missing: true to lines whose words are not in the lesson.
    function coverage(pages, lessonText) {
        const lesson = words(lessonText.replace(/_/g, ' ')), single = new Set(lesson), pairs = new Set(lesson.slice(1).map((word, index) => lesson[index] + ' ' + word));
        // Headers and footers stand on most pages.
        const seen = new Map();
        pages.forEach(page => new Set(page.lines.map(line => words(line.text).join(' '))).forEach(text => seen.set(text, (seen.get(text) || 0) + 1)));
        return pages.map(page => {
            const lines = page.lines.map(line => {
                const all = words(line.text), own = all.filter(word => word.length > 1 && !/^\d+$/.test(word));
                if (!own.length || (pages.length > 3 && seen.get(all.join(' ')) > pages.length / 2)) return { ...line, missing: false };
                const present = own.filter(word => single.has(word)).length / own.length;
                const neighbours = own.slice(1).filter((word, index) => pairs.has(own[index] + ' ' + word)).length;
                // Mixed words stand in another order in the lesson, so order matters only in running text.
                const running = own.length > 4 && !/[/|•]|_{2}/.test(line.text);
                return { ...line, missing: present < 0.7 || (running && !neighbours) };
            });
            return { ...page, lines, scan: !page.lines.some(line => words(line.text).length), missing: lines.filter(line => line.missing).length };
        });
    }
    const api = { compare, review, coverage, size, dot, picture };
    root.SlovaLessonCheck = api;
    if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
