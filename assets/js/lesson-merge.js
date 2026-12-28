// Joins the changes of two people in one lesson. "base" is the lesson as this page last knew it, "mine" is the
// lesson on this page now, "theirs" is the lesson in the database. Activities are compared one by one by id.
(function (root) {
    'use strict';
    const clone = value => JSON.parse(JSON.stringify(value));
    // The database reorders keys, and the editor turns missing fields into empty ones: neither is a change.
    const canonical = value => Array.isArray(value) ? value.map(canonical)
        : value && typeof value === 'object'
            ? Object.fromEntries(Object.keys(value).sort().filter(key => value[key] !== undefined && value[key] !== null && value[key] !== '')
                .map(key => [key, canonical(value[key])]))
            : value;
    const same = (left, right) => JSON.stringify(canonical(left ?? null)) === JSON.stringify(canonical(right ?? null));
    const lists = ['sections', 'homeworkSections'];

    function body(lesson) {
        const sections = Array.isArray(lesson.sections) ? lesson.sections : [], homeworkSections = Array.isArray(lesson.homeworkSections) ? lesson.homeworkSections : [];
        return {
            title: lesson.title, unit: lesson.unit, teacherId: lesson.teacherId, sections, homeworkSections,
            // Lessons without sections keep their activities in a plain list.
            activities: sections.length || homeworkSections.length ? [] : Array.isArray(lesson.activities) ? lesson.activities : []
        };
    }
    function blocks(lesson) {
        const found = new Map();
        for (const list of lists) for (const section of lesson[list]) section.activities.forEach((activity, index) =>
            found.set(activity.id, { activity, list, section: section.id, before: section.activities[index - 1]?.id }));
        return found;
    }
    const layout = lesson => lists.map(list => lesson[list].map(section => [section.id, section.activities.map(activity => activity.id)]));

    function merge(base, mine, theirs) {
        if (same(base, theirs)) return { lesson: clone(mine), conflicts: [] };
        if (same(base, mine) || same(mine, theirs)) return { lesson: clone(theirs), conflicts: [] };
        // An old lesson without sections, or with activities that have no id of their own, cannot be joined by parts.
        const unnamed = lesson => { const ids = lists.flatMap(list => lesson[list].flatMap(section => section.activities.map(activity => activity.id))); return ids.includes(undefined) || new Set(ids).size !== ids.length; };
        if ([base, mine, theirs].some(lesson => lesson.activities.length || unnamed(lesson))) return { lesson: clone(theirs), conflicts: [{ whole: true, mine: clone(mine), theirs: clone(theirs) }] };
        const known = blocks(base), own = blocks(mine), other = blocks(theirs), conflicts = [];
        const ownLayout = !same(layout(base), layout(mine));
        const result = clone(ownLayout ? mine : theirs), second = ownLayout ? theirs : mine;
        const pick = (from, was, now) => same(from, was) ? now : from;
        result.title = pick(mine.title, base.title, theirs.title);
        result.unit = pick(mine.unit, base.unit, theirs.unit);
        result.teacherId = theirs.teacherId;

        const content = id => {
            const was = known.get(id)?.activity, my = own.get(id)?.activity, their = other.get(id)?.activity;
            if (!my || !their) {
                const left = my || their;
                // Deleted by one person. It stays deleted unless the other person has changed it meanwhile.
                return was && same(was, left) ? null : left;
            }
            if (same(my, their) || same(my, was)) return their;
            if (same(their, was)) return my;
            conflicts.push({ id, title: their.prompt || my.prompt || '', mine: clone(my), theirs: clone(their) });
            return their;
        };
        const placed = new Set();
        for (const list of lists) for (const section of result[list]) {
            section.activities = section.activities.flatMap(({ id }) => { placed.add(id); const activity = content(id); return activity ? [clone(activity)] : []; });
            const titles = [base, mine, theirs].map(lesson => lesson[list].find(item => item.id === section.id)?.title);
            if (titles[1] !== undefined && titles[2] !== undefined) section.title = pick(titles[1], titles[0], titles[2]);
        }
        // Activities and sections that only the second lesson has.
        for (const list of lists) for (const section of second[list]) {
            const missing = section.activities.filter(({ id }) => !placed.has(id));
            let target = result[list].find(item => item.id === section.id);
            if (!target && !base[list].some(item => item.id === section.id) && (list === 'sections' || section.activities.length)) {
                target = { ...clone(section), activities: [] };
                result[list].push(target);
            }
            for (const { id } of missing) {
                const activity = content(id);
                if (!activity) continue;
                if (!target) { target = { ...clone(section), activities: [] }; result[list].push(target); }
                const before = section.activities[section.activities.findIndex(item => item.id === id) - 1]?.id;
                const position = target.activities.findIndex(item => item.id === before);
                target.activities.splice(position < 0 && before ? target.activities.length : position + 1, 0, clone(activity));
            }
        }
        // Every editor starts an empty homework section of its own; one is enough.
        const filled = result.homeworkSections.filter(section => section.activities.length || base.homeworkSections.some(item => item.id === section.id));
        if (filled.length) result.homeworkSections = filled;
        return { lesson: result, conflicts };
    }
    function replaceBlock(lesson, activity) {
        for (const list of lists) for (const section of lesson[list] || []) {
            const index = section.activities.findIndex(item => item.id === activity.id);
            if (index >= 0) { section.activities[index] = clone(activity); return true; }
        }
        return false;
    }
    root.SlovaLessonMerge = { same, body, merge, replaceBlock, clone };
    if (typeof module !== 'undefined') module.exports = root.SlovaLessonMerge;
})(typeof window !== 'undefined' ? window : globalThis);
