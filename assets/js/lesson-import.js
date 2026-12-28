(function (root) {
    'use strict';
    const kinds = {
        Text: 'text', Vocabulary: 'vocabulary', GapFill: 'fill-blank', DropDown: 'one-of-many',
        DragWords: 'word-bank', MultipleChoice: 'multiple-choice', TrueFalse: 'true-false',
        Table: 'table', Matching: 'match', Unscramble: 'drag-words', SortSentences: 'sentence-order',
        ColumnSort: 'columns', FlipCards: 'flashcards', Writing: 'open-answer',
        HiddenText: 'hidden-text', TeacherNote: 'teacher-note', Note: 'note', Rule: 'rule',
        Image: 'image', Audio: 'audio', Video: 'video',
        WordLetters: 'word-letters', FindError: 'find-error', Link: 'link-button'
    };
    const key = value => String(value).normalize('NFC').trim().toLocaleLowerCase().replace(/[\s_–—-]+/g, '');
    const aliases = {
        'Заголовок и текст': 'text', 'Заголовок і текст': 'text',
        'Словарь урока': 'vocabulary', 'Словник уроку': 'vocabulary',
        'Заполнить пропуски': 'fill-blank', 'Заповнити пропуски': 'fill-blank',
        'Слова в пропуски': 'word-bank', 'Слова у пропуски': 'word-bank',
        'Заметка учителя': 'teacher-note', 'Нотатка викладача': 'teacher-note',
        'Скрытый текст': 'hidden-text', 'Прихований текст': 'hidden-text',
        // Names used before the types were renamed.
        'Выбрать вариант': 'multiple-choice', 'Вибрати варіант': 'multiple-choice', 'Choose an answer': 'multiple-choice',
        'Кнопки с ответами': 'multiple-choice', 'Кнопки з відповідями': 'multiple-choice',
        'Правильный порядок': 'sentence-order', 'Правильний порядок': 'sentence-order',
        'Заметка': 'note', 'Нотатка': 'note', 'Правило': 'rule', 'Pravidlo': 'rule', 'Ереже': 'rule',
        'Порядок предложений':'sentence-order','Порядок речень':'sentence-order','Sentence order':'sentence-order','Poradie viet':'sentence-order','Сөйлемдердің реті':'sentence-order'
    };
    const issue = (code, line, detail = '') => ({ code, line, detail });
    function pair(value) {
        const match = value.match(/^(.*?)\s+(?:—|–|\/)\s+([\s\S]+)$/);
        return match && match[1].trim() && match[2].trim() ? [match[1].trim(), match[2].trim()] : null;
    }
    function records(content) {
        const result = [];
        let pending = '';
        for (const line of content.split('\n')) {
            pending += (pending ? '\n' : '') + line;
            if (pending.includes('<') && !pending.includes('>')) continue;
            if (pending.trim()) result.push(pending.trim());
            pending = '';
        }
        if (pending.trim()) throw Error('angle');
        return result.map(value => {
            const match = value.match(/^(.*?)\s*<([\s\S]*)>\s*$/);
            if (/[<>]/.test(value) && !match) throw Error('angle');
            return match ? { text: match[1].trim(), extra: match[2].trim() } : { text: value, extra: '' };
        });
    }
    function splitCells(value, delimiter) {
        let depth = 0, cell = '', result = [];
        for (const char of value) {
            if (char === '[') depth++;
            if (char === ']') depth--;
            if (char === delimiter && depth === 0) { result.push(cell.trim()); cell = ''; }
            else cell += char;
        }
        result.push(cell.trim());
        return result;
    }
    // Chat answers arrive in code blocks, often with a sentence around them. Lines are
    // blanked, not removed, so that error messages point to the line the teacher sees.
    function unwrap(input) {
        const lines = input.split('\n'), isFence = line => /^\s*```/.test(line);
        if (!lines.some(isFence)) return input;
        let inside = false;
        const places = lines.map(line => { if (isFence(line)) { inside = !inside; return 'fence'; } return inside ? 'inside' : 'outside'; });
        const isHeader = line => /^#[^:#]+:/.test(line);
        const chatter = lines.some((line, index) => places[index] === 'inside' && isHeader(line))
            && !lines.some((line, index) => places[index] === 'outside' && isHeader(line));
        return lines.map((line, index) => places[index] === 'fence' || (chatter && places[index] === 'outside') ? '' : line).join('\n');
    }
    // A row of the control list: number | page | title | type | how many items.
    function planRow(line, registry) {
        const parts = line.split('|').map(part => part.trim());
        if (parts.length < 3 || !/^\d+$/.test(parts[0])) return null;
        const items = parts.length > 4 && /^\d+/.test(parts.at(-1)) ? Number.parseInt(parts.pop(), 10) : 0;
        const type = parts.length > 3 ? registry.get(key(parts.at(-1))) || '' : '';
        if (type) parts.pop();
        return { number: Number(parts[0]), page: Number.parseInt(parts[1].replace(/^\D+/, ''), 10) || 0, title: parts.slice(2).join(' | '), type, items };
    }
    // The correct choice is written first; students must not see it there every time.
    function mixChoices(line, choices) {
        const [correct, ...rest] = choices;
        rest.splice([...line].reduce((sum, char) => sum + char.codePointAt(0), 0) % choices.length, 0, correct);
        return rest;
    }
    // Text without the control list, for a comparison with the PDF.
    function lessonText(source) {
        return unwrap(String(source || '').replace(/\r\n?/g, '\n')).split(/^(?=#[^:#\n]+:)/m).filter(block => !/^#\s*plan\s*:/i.test(block)).join('');
    }
    const structure = new Set(['plan', 'section', 'homework', 'end']);
    function parse(source, options = {}) {
        const warnings = [], plan = new Map();
        let errors = [], pictures = [], stream = [], ended = false, part = 0;
        const outcome = () => {
            const activities = [], locations = [], usedKinds = [], refs = [], sections = [];
            stream.forEach(item => {
                if (item.section) { sections.push({ ...item.section, from: activities.length }); return; }
                activities.push(item.activity); locations.push(item.line); usedKinds.push(item.kind); refs.push(item.numbers);
            });
            return { activities, errors, warnings, locations, kinds: usedKinds, refs, sections, plan: [...plan.values()].sort((a, b) => a.number - b.number), pictures, ended };
        };
        const registry = new Map();
        Object.values(kinds).forEach(type => registry.set(key(type), type));
        Object.entries(kinds).forEach(([name, type]) => registry.set(key(name), type));
        Object.entries({ ...aliases, ...options.aliases }).forEach(([name, type]) => registry.set(key(name), type));
        const makeId = options.makeId || (() => root.crypto.randomUUID());
        let input = String(source || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
        if (input.length > 200000) { errors.push(issue('size', 1)); return outcome(); }
        input = unwrap(input);
        const blocks = [];
        let block;
        input.split('\n').forEach((line, index) => {
            // Inside a rule card "# Title: more" is a heading, not the next block.
            const heading = block && /^#\s/.test(line) && (registry.get(key(block.name)) === 'rule') && !registry.has(key(line.slice(1).split(':')[0]));
            const header = !heading && line.match(/^#([^:#]+):\s*(.*)$/);
            if (header) {
                block = { name: header[1].trim(), title: header[2], line: index + 1, lines: [] };
                blocks.push(block);
            } else if (block) block.lines.push(line.replace(/^\\#/, '#'));
            else if (line.trim()) errors.push(issue('header', index + 1));
        });
        if (!blocks.length) errors.push(issue('empty', 1));
        const tasks = blocks.filter(raw => !structure.has(key(raw.name)));
        if (tasks.length > 100) errors.push(issue('limit', tasks[100].line));
        for (const raw of tasks.length > 100 ? [] : blocks) {
            const special = key(raw.name);
            if (structure.has(special)) {
                if (special === 'end') { ended = true; part++; }
                else if (special === 'plan') raw.lines.map(line => planRow(line, registry)).filter(Boolean).forEach(row => plan.set(row.number, row));
                else stream.push({ part, section: { title: raw.title.trim().slice(0, 80), homework: special === 'homework' } });
                if (special !== 'plan' && raw.lines.some(line => line.trim())) errors.push(issue('header', raw.line + 1));
                continue;
            }
            const numbers = [];
            const type = Object.prototype.hasOwnProperty.call(kinds, raw.name) ? kinds[raw.name] : registry.get(key(raw.name));
            if (!type || !Object.values(kinds).includes(type)) { errors.push(issue('type', raw.line, raw.name)); continue; }
            const title = raw.title.split(/\s+\|\s+/), settings = {};
            const body = [];
            for (const line of raw.lines) {
                const reference = !body.some(text => text.trim()) && line.match(/^@\s*(\d+(?:\s*,\s*\d+)*)\s*$/);
                if (reference) numbers.push(...reference[1].split(',').map(Number));
                else if (type === 'rule') body.push(line);
                else if (line.startsWith('++')) settings.helperText = [settings.helperText, line.slice(2).trim()].filter(Boolean).join('\n');
                else if (line.startsWith('+')) settings.description = [settings.description, line.slice(1).trim()].filter(Boolean).join('\n');
                else body.push(line);
            }
            let content = body.join('\n').trim();
            // {p5-1}: a picture that was not cut out of the PDF yet.
            for (const match of content.matchAll(/\{p(\d+)-(\d+)\}/gi)) pictures.push({ page: Number(match[1]), number: Number(match[2]), line: raw.line, part, numbers });
            content = content.replace(/\{p(\d+)-(\d+)\}/gi, 'Obrázok $1-$2');
            const activity = { id: makeId(), type, prompt: title[0].trim() || options.titles?.[type] || raw.name, content, answer: '', settings };
            const question = (prompt, content, answer) => ({ id: makeId(), prompt, content, answer });
            const lines = () => content.split('\n').map(line => line.trim()).filter(Boolean);
            try {
                if (!content) throw Error('body');
                if (type === 'text') {
                    if (title[1]) {
                        if (!['tip', 'note', 'совет', 'порада'].includes(title[1].toLowerCase())) throw Error('metadata');
                        Object.assign(settings, { note: true, noteColor: '#e4ae16', studentVisible: true });
                    }
                } else if (['hidden-text', 'teacher-note', 'note', 'rule'].includes(type)) {
                    activity.type = 'text';
                    Object.assign(settings, { note: true, noteColor: '#e4ae16', studentVisible: type !== 'teacher-note', noteCollapsed: type === 'hidden-text' });
                    if (type === 'rule') activity.content = `[rule]\n${content}`;
                    if (type === 'hidden-text' && /^=/.test(content)) {
                        const [caption, ...rest] = content.split('\n');
                        activity.prompt = caption.slice(1).trim() || activity.prompt;
                        activity.content = rest.join('\n').trim();
                        if (!activity.content) throw Error('body');
                    }
                } else if (type === 'vocabulary') {
                    activity.content = records(content).map(record => {
                        const parts = pair(record.text);
                        if (!parts) throw Error('pair');
                        // "slovo / a / b": the first slash ends the word, so several translations need the | sign.
                        const several = parts[1].replace(/\s+\/\s+https?:\/\/\S+$/i, '').includes('/');
                        return `${parts[0]} ${several ? '|' : '/'} ${several ? parts[1].replace(/\s+\/\s+(https?:\/\/\S+)$/i, ' | $1') : parts[1]}${record.extra ? ` <${record.extra}>` : ''}`;
                    }).join('\n');
                } else if (type === 'fill-blank' || type === 'word-bank') {
                    if (type === 'word-bank') {
                        activity.type = 'fill-blank'; settings.useWordBank = true;
                        settings.wordBank = lines().filter(line => line.startsWith('~')).flatMap(line => line.slice(1).split(/[,/]/)).map(word => word.trim()).filter(Boolean);
                        if (settings.wordBank.length > 100 || settings.wordBank.some(word => word.length > 2000)) throw Error('size');
                        activity.content = content.split('\n').filter(line => !line.trim().startsWith('~')).join('\n').trim();
                    }
                    // The full stop after a whole-sentence answer is not a part of the answer.
                    activity.content = activity.content.replace(/\[([^\[\]/]*\s[^\[\]/]*[^\s\[\]/.!?…])([.!?])\]([.!?]?)/g, (_, answer, sign, next) => `[${answer}]${next || sign}`);
                    const blanks = root.SlovaFillBlanks.parse(activity.content, '', settings);
                    if (!blanks.groups.length || blanks.groups.some(group => !group.length)) throw Error('gaps');
                } else if (type === 'one-of-many') {
                    settings.randomizeOptions = false;
                    // One native question per sentence; its options remain local to that sentence.
                    activity.questions = lines().map(line => {
                        const matches = [...line.matchAll(/\[([^\[\]]+)\]/g)];
                        if (matches.length !== 1) throw Error('dropdown');
                        const choices = matches[0][1].split('/').map(word => word.trim());
                        if (choices.length < 2 || choices.some(word => !word) || new Set(choices).size !== choices.length) throw Error('dropdown');
                        return question('', [line.replace(matches[0][0], '___'), ...mixChoices(line, choices)].join('\n'), choices[0]);
                    });
                    activity.content = '';
                } else if (type === 'multiple-choice') {
                    // A '?' after an option starts the next question.
                    const groups = [];
                    lines().forEach(line => { const last = groups.at(-1); if (!last || (line.startsWith('?') && last.some(text => !text.startsWith('?')))) groups.push([line]); else last.push(line); });
                    if (groups.length > 1) {
                        activity.questions = groups.map(group => {
                            const choices = group.filter(line => !line.startsWith('?')).map(line => ({ text: line.replace(/^\*/, '').trim(), correct: line.startsWith('*') }));
                            if (choices.length < 2 || choices.some(option => !option.text) || !choices.some(option => option.correct) || new Set(choices.map(option => option.text)).size !== choices.length) throw Error('choice');
                            const right = choices.filter(option => option.correct);
                            if (right.length > 1) settings.multipleAnswers = true;
                            return question(group.filter(line => line.startsWith('?')).map(line => line.slice(1).trim()).join(' '), choices.map(option => option.text).join('\n'), right.map(option => option.text).join(' / '));
                        });
                        activity.content = '';
                    } else {
                    const rows = lines();
                    const firstOption = rows.findIndex(line => line.startsWith('*'));
                    if (firstOption < 0) throw Error('choice');
                    const questionText = firstOption > 0 ? rows.shift() : '';
                    // A question is introduced by '?' so unmarked wrong options can appear first.
                    const explicit = lines().filter(line => line.startsWith('?'));
                    const optionLines = explicit.length ? lines().filter(line => !line.startsWith('?')) : rows;
                    const optionsList = optionLines.map(line => ({ text: line.replace(/^\*/, '').trim(), correct: line.startsWith('*') }));
                    if (optionsList.length < 2 || optionsList.some(option => !option.text) || new Set(optionsList.map(option => option.text)).size !== optionsList.length) throw Error('choice');
                    if (optionsList.length > 100 || optionsList.some(option => option.text.length > 500)) throw Error('size');
                    const correct = optionsList.filter(option => option.correct);
                    activity.content = optionsList.map(option => option.text).join('\n');
                    settings.options = optionsList;
                    settings.multipleAnswers = correct.length > 1;
                    if (!settings.description && (explicit.length || questionText)) settings.description = explicit.length ? explicit.map(line => line.slice(1)).join('\n') : questionText;
                    activity.answer = correct.map(option => option.text).join(' / ');
                    }
                } else if (type === 'true-false') {
                    const labels = title[1] ? title.slice(1).join(' | ').split('/').map(label => label.trim()) : ['true', 'false'];
                    if (labels.length < 2 || labels.length > 3 || labels.some(label => !label || label.length > 500) || new Set(labels.map(key)).size !== labels.length) throw Error('boolean');
                    settings.choiceLabels = labels;
                    settings.allowNotStated = labels.length === 3;
                    activity.questions = lines().map(line => {
                        const parts = line.split(/\s+\|\s+|\s+\/\s+(?=[^/]+$)/);
                        if (parts.length < 2) throw Error('boolean');
                        const answer = parts.pop().trim(), statement = parts.join(' / ').trim();
                        let index = labels.findIndex(label => key(label) === key(answer));
                        if (index < 0 && /^(true|правда|верно|так|да)$/i.test(answer)) index = 0;
                        if (index < 0 && /^(false|неправда|неверно|ні|нет)$/i.test(answer)) index = 1;
                        if (index < 0 || !statement) throw Error('boolean');
                        return question('', statement, ['true', 'false', 'not-stated'][index]);
                    });
                    activity.content = '';
                } else if (type === 'table') {
                    const firstRow = title[1] || lines()[0];
                    const delimiter = splitCells(firstRow, '/').length > 1 ? '/' : ',';
                    const rows = lines().map(line => splitCells(line, delimiter));
                    if (title[1]) rows.unshift(splitCells(title.slice(1).join(' | '), delimiter));
                    if (rows[0].length < 2 || rows.some(row => row.length !== rows[0].length)) throw Error('table');
                    activity.content = rows.map(row => row.join(' / ')).join('\n');
                    const table = root.SlovaTable.parse(activity.content, '', settings);
                    if (!table.blankCount || table.groups.some(group => !group.length)) throw Error('gaps');
                } else if (type === 'match') {
                    activity.content = lines().map(line => {
                        const parts = pair(line); if (!parts || parts.some(part => part.includes('='))) throw Error('pair');
                        return parts.join(' = ');
                    }).join('\n');
                    const pairs = activity.content.split('\n').map(line => line.split(' = '));
                    if (new Set(pairs.map(parts => parts[1])).size !== pairs.length) throw Error('duplicate');
                } else if (type === 'drag-words') {
                    const items = records(content);
                    const format = root.SlovaExerciseFormat;
                    const gaps = items.every(item => !item.extra) && format.dragGaps(content);
                    if (gaps) {
                        if (gaps.answers.length > 100) throw Error('limit');
                        activity.answer = gaps.answers.join(' / ');
                    } else {
                        activity.questions = items.map(item => {
                            const itemGaps = format.dragGaps(item.text);
                            if (!itemGaps && (item.text.split(/\s+/).length < 2 || item.text.includes('/'))) throw Error('words');
                            if (itemGaps?.answers.length > 100) throw Error('limit');
                            return question(item.extra, item.text, format.sequenceAnswer(type, item.text));
                        });
                        activity.content = '';
                    }
                } else if (type === 'word-letters') {
                    const words = root.SlovaExerciseFormat.letterWords(content);
                    if (words.some(item => [...item.word.replace(/\s/g, '')].length < 2 || /[\[\]<>/]/.test(item.word))) throw Error('words');
                    if (words.length > 100) throw Error('limit');
                    activity.type = 'drag-words'; settings.letters = true;
                } else if (type === 'find-error') {
                    const marks = [...content.matchAll(/\[([^\[\]]*)\]/g)].map(match => match[1].split('/').map(word => word.trim()));
                    if (!marks.length || marks.some(parts => parts.length !== 2 || parts.some(part => !part) || parts[0] === parts[1])) throw Error('mistakes');
                    if (root.SlovaExerciseFormat.findErrors.spec(activity).expected.size !== marks.length) throw Error('mistakes');
                } else if (type === 'link-button') {
                    const [address, ...caption] = lines();
                    if (!/^https?:\/\/[^\s/]+\.[^\s]+$/i.test(address)) throw Error('url');
                    activity.content = address;
                    activity.prompt = title[0].trim();
                    if (caption.length) settings.buttonText = caption.join(' ');
                } else if (type === 'sentence-order') {
                    if (lines().some(line => line.startsWith('~'))) throw Error('distractors');
                    if (lines().length < 2) throw Error('words');
                    activity.answer = lines().map((_, index) => index + 1).join(' / ');
                } else if (type === 'columns') {
                    if(content.includes('[')||content.includes(':')){
                        const parsed=root.SlovaExerciseFormat.parseColumns(content);
                        if(parsed.invalidLines.length||!parsed.cards.length)throw Error('columns');
                        if(parsed.cards.length>100)throw Error('limit');
                        activity.content=content;
                    }else{
                        const groups = content.split(/\n\s*\n/).map(group => group.split('\n').map(line => line.trim()).filter(Boolean));
                        if (groups.length < 2 || groups.some(group => group.length < 2)) throw Error('columns');
                        activity.content = groups.flatMap(([category, ...words]) => words.map(word => `${category}: ${word}`)).join('\n');
                        if(activity.content.split('\n').length>100)throw Error('limit');
                    }
                } else if (type === 'flashcards') {
                    activity.content = records(content).map(record => {
                        if(!record.extra){const bracket=record.text.match(/^(.+?)\s+\[(.+)\]$/);if(bracket){record.text=bracket[1];record.extra=bracket[2];}}
                        if (!record.text || !record.extra || /[|]/.test(record.text + record.extra)) throw Error('cards');
                        return `${record.text} | ${record.extra.replace(/\n/g, ' ')}`;
                    }).join('\n');
                } else if (type === 'open-answer') {
                    activity.content = content.split('\n').map(line => line.replace(/^\?/, '• ')).join('\n');
                } else if (type === 'image' && /^Obrázok \d+-\d+$/.test(content)) {
                    // Without the picture the block becomes a reminder that students do not see.
                    activity.type = 'text';
                    Object.assign(settings, { note: true, noteColor: '#e4ae16', studentVisible: false });
                } else if (['image', 'video', 'audio'].includes(type)) {
                    let url;
                    try { url = new URL(content); } catch { throw Error('url'); }
                    if (!['https:', 'http:'].includes(url.protocol)) throw Error('url');
                }
                if (activity.questions?.length > 100 || recordsSafeLength(activity) > 100) throw Error('limit');
                if (activity.prompt.length > 500 || activity.content.length > 20000 || activity.answer.length > 2000 || Object.values(settings).some(value => typeof value === 'string' && value.length > 2000) || activity.questions?.some(q => q.prompt.length > 500 || q.content.length > 20000 || q.answer.length > 2000)) throw Error('size');
                if (title.length > 1 && !['text', 'true-false', 'table'].includes(type)) throw Error('metadata');
                stream.push({ part, activity, line: raw.line, kind: type, numbers });
            } catch (error) { errors.push({ ...issue(error.message === 'Invalid URL' ? 'url' : error.message, raw.line, raw.name), ...(numbers.length ? { part, numbers } : {}) }); }
        }
        // The AI was asked to write some blocks again: what stands after #End: replaces the earlier blocks with the same number.
        if (plan.size) for (let turn = 1; turn <= part; turn++) {
            const late = stream.filter(item => item.part === turn), again = new Set(late.flatMap(item => item.numbers || []));
            const old = item => item.part < turn && item.numbers?.length && item.numbers.every(number => again.has(number));
            stream = stream.filter(item => item.part !== turn);
            late.filter(item => item.activity).forEach(item => {
                const number = item.numbers[0];
                let place = stream.findIndex(other => old(other) && other.numbers[0] === number);
                if (place < 0 && number) place = stream.findLastIndex(other => other.numbers?.[0] <= number) + 1 || -1;
                stream.splice(place < 0 ? stream.length : place, 0, item);
            });
            stream = stream.filter(item => !old(item)); errors = errors.filter(item => !old(item)); pictures = pictures.filter(item => !old(item));
        }
        return outcome();
    }
    function recordsSafeLength(activity) {
        return ['vocabulary', 'flashcards', 'columns', 'match'].includes(activity.type) ? activity.content.split('\n').length : 0;
    }
    root.SlovaLessonImport = { parse, kinds, records, splitCells, lessonText };
    if (typeof module !== 'undefined') module.exports = root.SlovaLessonImport;
})(typeof window !== 'undefined' ? window : globalThis);
