const SCRIPTS = require("node:path").join(__dirname, "../../assets/js");
const assert = require('node:assert/strict');
const test = require('node:test');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function page(siteLanguage, extra = {}) {
    const saved = { siteLanguage, ...extra };
    const localStorage = { getItem: name => saved[name] ?? null, setItem: (name, value) => { saved[name] = value; } };
    const context = vm.createContext({ console, URL, location: { href: 'https://site.test/' }, localStorage, Element: class {}, HTMLImageElement: class {} });
    context.window = context;
    context.document = { addEventListener() {} };
    for (const file of ['locales', 'lesson-languages', 'lesson-notes', 'activity-ui', 'image-gallery']) vm.runInContext(fs.readFileSync(path.join(SCRIPTS, file + '.js'), 'utf8'), context);
    return context;
}
const shown = html => [...html.matchAll(/data-lesson-version="(\w+)" lang="\w+" (hidden)?/g)].filter(match => !match[2]).map(match => match[1]);
const api = page('ru').SlovaLessonLanguages;
const plain = value => JSON.parse(JSON.stringify(value));

test('versions are read and written without losing text', () => {
    const source = 'Pre všetkých\n[uk]\nПравило\n\n- a\n[ru]\nПравило ы\n[en]\n';
    assert.deepEqual(plain(api.split(source)), { common: 'Pre všetkých', versions: [{ language: 'ua', content: 'Правило\n\n- a' }, { language: 'ru', content: 'Правило ы' }] });
    assert.equal(api.join(api.split(source)), 'Pre všetkých\n[ua]\nПравило\n\n- a\n[ru]\nПравило ы');
    assert.equal(api.join(api.split('Ja [som] doma\n[info] nie')), 'Ja [som] doma\n[info] nie');
});

test('the language of an explanation is recognised', () => {
    assert.equal(api.detect('Якщо чоловіча форма, жіноча'), 'ua');
    assert.equal(api.detect('Если мужская форма професcии'), 'ru');
    assert.equal(api.detect('Чтобы образовать'), 'ru');
    assert.equal(api.detect('Сөздердің соңғы әрпі'), 'kk');
    assert.equal(api.detect('Každé slovo má vo vete úlohu'), '');
});

test('the student sees the version in the language of the site', () => {
    const content = '[rule]\n[ua]\n# Дієслова\n[ru]\n# Глаголы\n[en]\n# Verbs';
    for (const [site, language] of [['ua', 'ua'], ['ru', 'ru'], ['en', 'en'], ['kk', 'ru'], ['sk', 'en']]) {
        const html = page(site).SlovaActivityUI.renderNote(content, 'Заметка', {});
        assert.deepEqual(shown(html), [language], site);
        assert.match(html, /rule-card/); assert.doesNotMatch(html, /\[rule\]|\[ua\]|Заметка/);
        assert.equal(/data-lesson-language-notice hidden/.test(html), ['ua', 'ru', 'en'].includes(site), site);
    }
    assert.deepEqual(shown(page('ua', { lessonLanguage: 'ua:en' }).SlovaActivityUI.renderNote(content, '', {})), ['en']);
    assert.deepEqual(shown(page('ru', { lessonLanguage: 'ua:en' }).SlovaActivityUI.renderNote(content, '', {})), ['ru']);
});

test('texts without versions look as before', () => {
    const ui = page('ru').SlovaActivityUI;
    assert.equal(ui.renderRichText('**Ahoj**\n| a | b |'), '<div class="activity-rich-text"><p><strong>Ahoj</strong></p><div class="preview-table-wrap"><table><tbody><tr><td>a</td><td>b</td></tr></tbody></table></div></div>');
    assert.match(ui.renderRichText('| Pád | Sg. |\n| --- | --- |\n| N | pes |'), /<tr><th>Pád<\/th><th>Sg\.<\/th><\/tr><tr><td>N<\/td>/);
    assert.equal(ui.photoFrame('<img>', { imageSize: 'small' }), '<div class="lesson-photo is-small"><img></div>');
    assert.match(ui.renderRichText('[ua]\n<script>x</script>'), /&lt;script&gt;/);
    assert.match(ui.renderRichText('**stretn***em*'), /<strong>stretn<\/strong><em>em<\/em>/);
});

test('photos in several languages and words under a photo', () => {
    const content = 'https://a.test/ua.png#lang=ua\nhttps://a.test/ru.png#lang=ru\nhttps://a.test/all.png';
    const ru = page('ru'), html = ru.slovaGallery.html(ru.slovaGallery.parse(content), 'x', 'y');
    assert.deepEqual(shown(html), ['ru']);
    assert.equal((html.match(/all\.png/g) || []).length, 2);
    assert.doesNotMatch(ru.slovaGallery.html(ru.slovaGallery.parse('https://a.test/1.png'), 'x', 'y'), /data-lesson/);
    const words = { description: '[ru]\ncena — цена\n[en]\ncena — price' };
    const frame = site => { const at = page(site); return at.SlovaActivityUI.photoFrame(at.slovaGallery.html(at.slovaGallery.parse('https://a.test/ua.png#lang=ua'), '', ''), words); };
    assert.deepEqual(shown(frame('ua')), ['ua', 'ua']);
    assert.deepEqual(shown(frame('en')), ['ua', 'en']);
    assert.match(frame('en'), /cena — price/);
    // Only a student without any words in their language is told so, and only once.
    const notices = html => (html.match(/data-lesson-language-notice >/g) || []).length;
    assert.deepEqual([notices(frame('ua')), notices(frame('en')), notices(frame('kk'))], [0, 0, 1]);
    assert.equal(ru.SlovaActivityUI.renderMetadata({ type: 'image', settings: words }), '');
    assert.equal(api.setPictureLanguage('https://a.test/1.png#lang=ua', ''), 'https://a.test/1.png');
});

test('blocks without a translation are found', () => {
    const text = (content, settings = {}) => ({ type: 'text', content, settings });
    assert.deepEqual(plain(api.missing(text('Якщо форма є'))), ['ru', 'en']);
    assert.deepEqual(plain(api.missing(text('[rule]\n[ua]\nє\n[ru]\nы'))), ['en']);
    assert.deepEqual(plain(api.missing(text('Každé slovo'))), []);
    assert.deepEqual(plain(api.missing(text('Заметка ы', { studentVisible: false }))), []);
});

test('the AI answer adds only what is missing', () => {
    const items = [{ id: 1, type: 'text', content: '[info]\nПравило є **mesto**' }, { id: 2, type: 'text', content: '[ua]\nє\n[ru]\nы' }];
    const wish = api.request(items);
    assert.match(wish, /@1 write: \[ru\] Russian, \[en\] English\nПравило є \*\*mesto\*\*/); assert.match(wish, /@2 write: \[en\] English/);
    const result = api.addAnswer(items, 'Here:\n```\n@1\n[ru]\nПравило **mesto**\n[en]\nRule **mesto**\n[ua]\nінше\n@2\n[ru]\nдругое\n[en]\nB\n```');
    assert.equal(result[0].content, '[info]\n[ua]\nПравило є **mesto**\n[ru]\nПравило **mesto**\n[en]\nRule **mesto**');
    assert.equal(result[1].content, '[ua]\nє\n[ru]\nы\n[en]\nB');
    assert.equal(api.addAnswer(items, 'nothing').length, 0);
    const mixed = [{ type: 'text', content: 'Наголос є\nУдарение на первый' }];
    assert.equal(api.addAnswer(mixed, '[ua]\nНаголос є\n[ru]\nУдарение\n[en]\nStress')[0].content, '[ua]\nНаголос є\n[ru]\nУдарение\n[en]\nStress');
});
