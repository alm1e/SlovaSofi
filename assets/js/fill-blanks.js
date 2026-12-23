(function () {
    // Explicit answers belong to ___ only. Bracketed answers stay next to their text.
    function parse(content, answer = '', settings = {}) {
        const explicit = String(answer || '').split(/\s*\/\s*|\r?\n/).map(value => value.trim());
        const configured = Array.isArray(settings?.acceptedAnswers) ? settings.acceptedAnswers : [];
        const parts = [''], groups = [];
        let cursor = 0, plainIndex = 0;
        const source = String(content || '');
        const links = [...source.matchAll(/!?\[[^\]\r\n]*\]\(https?:\/\/[^\s)]+\)/gi)].map(match => [match.index, match.index + match[0].length]);
        const tokens = /\\\[|\\\]|___|\[([^\[\]\r\n]*)\]/g;
        for (const match of source.matchAll(tokens)) {
            if (links.some(([start,end]) => match.index >= start && match.index < end)) continue;
            // Formatting tags and Markdown links are text, not answer gaps.
            const format = match[1]?.match(/^(\/?)(u|s|border|color|size|highlight|align)(?:=[^\]]+)?$/i);
            if (format && (format[1] || source.slice(match.index + match[0].length).toLowerCase().includes(`[/${format[2].toLowerCase()}]`))) {
                continue;
            }
            parts[parts.length - 1] += source.slice(cursor, match.index);
            cursor = match.index + match[0].length;
            if (match[0].startsWith('\\')) { parts[parts.length - 1] += match[0].slice(1); continue; }
            const inline = match[1];
            let values;
            if (inline?.trim()) values = inline.split('/');
            else {
                values = Array.isArray(configured[plainIndex]) ? configured[plainIndex] : [explicit[plainIndex] || ''];
                plainIndex += 1;
            }
            groups.push(values.filter(value => typeof value === 'string').map(value => value.trim()).filter(Boolean));
            parts.push('');
        }
        parts[parts.length - 1] += source.slice(cursor);
        // Keep literal ___ in image/link URLs from becoming extra gaps in the public string format.
        const publicContent = parts.join('___').replace(/\]\(https?:\/\/[^\s)]+\)/gi, link => link.replace(/___/g, '%5F%5F%5F'));
        return { parts, content: publicContent, groups, answers: groups.map(group => group[0] || '') };
    }
    // Letter case never matters: "ahoj" and "Ahoj" are the same answer.
    function check(content, answer, settings, response) {
        const { groups } = parse(content, answer, settings);
        const normalize = value => {
            const text = String(value ?? '').normalize('NFC').trim().replace(/\s+/g, ' ');
            return text.toLocaleLowerCase();
        };
        const values = Array.isArray(response) ? response : [response];
        return groups.map((group, index) => group.some(value => normalize(value) === normalize(values[index])));
    }
    function insert(content, answer, settings, start, end) {
        const selected = String(content).slice(start, end).trim();
        const before = String(content).slice(0, start);
        const after = String(content).slice(end);
        if (!selected || /___|[\[\]\r\n]/.test(selected)
            || before.lastIndexOf('[') > before.lastIndexOf(']')
            || (before.endsWith('_') && selected.startsWith('_')) || (selected.endsWith('_') && after.startsWith('_'))) return null;
        // Bracket answers do not occupy slots in the external answer list.
        const plainIndex = (before.replace(/\[\s*\]/g, '___').replace(/\[[^\[\]\r\n]*\]/g, '').match(/___/g) || []).length;
        const answers = String(answer || '').trim() ? String(answer).split(/\s*\/\s*|\r?\n/).map(value => value.trim()) : [];
        while (answers.length < plainIndex) answers.push('');
        answers.splice(plainIndex, 0, selected);
        const nextSettings = { ...settings };
        if (Array.isArray(settings?.acceptedAnswers)) {
            const groups = settings.acceptedAnswers.map(group => Array.isArray(group) ? [...group] : []);
            while (groups.length < plainIndex) groups.push([]);
            groups.splice(plainIndex, 0, [selected]); nextSettings.acceptedAnswers = groups;
        }
        return { content: before + '___' + after, answer: answers.join(' / '), settings: nextSettings };
    }
    function legacyWordBankHeading({ parts, answers }) {
        // Older lessons sometimes put a highlighted copy of the word bank before the text.
        const heading = parts[0].match(/^[ \t]*\[highlight=#[\da-f]{6}\]([^\r\n]+)\[\/highlight\][ \t]*\r?\n/i);
        if (!heading) return '';
        const words = heading[1]
            .replace(/^\[color=#[\da-f]{6}\](.+)\[\/color\]$/i, '$1')
            .replace(/^\*\*(.+)\*\*$/, '$1')
            .split(',').map(word => word.trim());
        if (words.length < 2 || words.length !== answers.length || words.some(word => !word)) return '';
        const signature = values => JSON.stringify(values.map(word => word.normalize('NFC')).sort());
        return signature(words) === signature(answers) ? heading[0] : '';
    }

    function presentation(content, answer = '', settings = {}) {
        const blanks = parse(content, answer, settings);
        const heading = legacyWordBankHeading(blanks);
        if (heading) {
            blanks.parts[0] = blanks.parts[0].slice(heading.length);
            blanks.content = blanks.content.slice(heading.length);
        }
        const cards = settings.gapLayout === 'cards' || settings.gapLayout !== 'text' && /!\[[^\]]*\]\(https?:\/\//i.test(content || '');
        const legacyWordBank = Boolean(heading);
        const useWordBank = settings.useWordBank === true || settings.useWordBank !== false && (cards || legacyWordBank);
        const configured = Array.isArray(settings.wordBank) ? settings.wordBank.filter(word => typeof word === 'string' && word.trim()).slice(0,200) : [];
        const words = settings.useWordBank === false ? [] : useWordBank ? blanks.answers.filter(Boolean) : [...configured];
        if (useWordBank) configured.forEach(word => { if (!words.includes(word)) words.push(word); });
        return { ...blanks, gapLayout: cards ? 'cards' : 'text', wordBank: words, legacyWordBank, useWordBank,
            // The bank covers every answer, so gaps accept its words only.
            bankOnly: settings.useWordBank === true && words.length > 0 };
    }
    const api = { parse, check, insert, presentation };
    globalThis.SlovaFillBlanks = api;
    if (typeof window !== 'undefined') window.SlovaFillBlanks = api;
    if (typeof module !== 'undefined') module.exports = api;
})();
