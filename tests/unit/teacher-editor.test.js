const SCRIPTS = require("node:path").join(__dirname, "../../assets/js");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");

const source = fs.readFileSync(path.join(SCRIPTS, "teacher.js"), "utf8");

function createEditorContext() {
    const context = vm.createContext({
        URL, Event, crypto: require("node:crypto").webcrypto,
        window: { location: { href: "https://example.test/teacher.html" }, addEventListener() {} },
        location: { href: "https://example.test/teacher.html" },
        document: { addEventListener() {} },
        localStorage: { getItem: () => "en" },
        currentLanguage: "en", lessonWorkspaceMode: "edit", t: (key) => key,
        liveStudentText: (key) => key,
        lessonSectionText: (key) => key, moveText: (key) => key,
        lessonDraft: { sections: [] },
        expandedActivityBlocks: { has: () => true },
        imageUploadMessages: { en: { chooseFile: "Choose file", galleryHint: "Gallery" } }
    });
    vm.runInContext(fs.readFileSync(`${SCRIPTS}/locales.js`, "utf8"), context);
    context.imageUploadMessages = context.SlovaI18n.locales(context.imageUploadMessages);
    vm.runInContext(fs.readFileSync(`${SCRIPTS}/lesson-notes.js`, "utf8"), context);
    vm.runInContext(fs.readFileSync(path.join(SCRIPTS, "activity-ui.js"), "utf8"), context);
    vm.runInContext(fs.readFileSync(path.join(SCRIPTS, "fill-blanks.js"), "utf8"), context);
    vm.runInContext(fs.readFileSync(path.join(SCRIPTS, "blank-cards.js"), "utf8"), context);
    vm.runInContext(fs.readFileSync(path.join(SCRIPTS, "table.js"), "utf8"), context);
    vm.runInContext(fs.readFileSync(path.join(SCRIPTS, "phrase-list.js"), "utf8"), context);
    vm.runInContext(fs.readFileSync(path.join(SCRIPTS, "image-gallery.js"), "utf8"), context);
    vm.runInContext(fs.readFileSync(path.join(SCRIPTS, "photo-annotations.js"), "utf8"), context);
    vm.runInContext(fs.readFileSync(path.join(SCRIPTS, "lesson-languages.js"), "utf8"), context);
    vm.runInContext(fs.readFileSync(path.join(SCRIPTS, "lesson-import-ui.js"), "utf8"), context);
    vm.runInContext(fs.readFileSync(`${SCRIPTS}/exercise-format.js`, "utf8"), context);
    vm.runInContext(fs.readFileSync(`${SCRIPTS}/flashcard-deck.js`, "utf8"), context);
    vm.runInContext(fs.readFileSync(`${SCRIPTS}/find-error-ui.js`, "utf8"), context);
    vm.runInContext(fs.readFileSync(`${SCRIPTS}/picture-gap-editor.js`, "utf8"), context);
    vm.runInContext(fs.readFileSync(`${SCRIPTS}/activity-authoring.js`, "utf8"), context);
    const liveTypesStart = source.indexOf("const liveAnswerActivityTypes =");
    vm.runInContext(source.slice(liveTypesStart, source.indexOf("\n]);", liveTypesStart) + 4), context);
    for (const name of ["activityTypes", "activityVariants", "activityQuestionLabels", "previewLabels"]) {
        const start = source.indexOf(`const ${name} =`);
        const end = source.indexOf(["activityTypes", "activityVariants"].includes(name) ? "\n];" : "\n});", start);
        vm.runInContext(source.slice(start, end + (["activityTypes", "activityVariants"].includes(name) ? 3 : 4)), context);
    }
    vm.runInContext("const MAX_ACTIVITY_QUESTIONS = 100; this.types = activityTypes;", context);
    for (const name of [
        "creationActivityTypes", "renderTrueFalseEditor", "moveTrueFalseQuestion", "escapeHtml", "activityQuestionText", "createActivityQuestionId", "ensureActivityQuestionIds",
        "addActivityQuestion", "renderActivityQuestionEditor", "activitySummary", "activityEditorMeta",
        "duplicateBlockButton", "previewText", "previewTokens", "previewLines", "previewMediaUrl",
        "previewFlashcardSideMarkup", "previewVideoEmbedUrl", "previewQuestionActivity", "renderPreviewActivity", "checkPreviewActivity",
        "renderSupplementaryPreview", "renderActivityBlocks", "renderActivityBlock", "previewActivityEditButton", "activityEditorIcon", "renderBuilderPreview", "renderPreviewPhotoMaterial", "teacherPhotoText", "formatLiveCorrectAnswer",
        "previewRichContent", "renderFillBlankEditor", "contentHint", "renderActivityAnswerField", "preventLessonInputSubmit", "contentPlaceholder", "activityTypeFor", "trueFalseRow", "trueFalseUnknown", "trueFalseText", "textBlockText", "renderTextMode", "renderLinkEditor",
        "richTextToolbar", "activityMetadataEditor", "activitySettingsField", "activityAuthoringContext", "refreshActivityAuthoring", "bindActivityAuthoring"
    ]) {
        const start = source.indexOf(`function ${name}(`);
        assert.notEqual(start, -1, `Missing function ${name}`);
        const end = source.indexOf("\n}", start) + 2;
        vm.runInContext(source.slice(start, end), context);
    }
    return context;
}

test("all 22 activity types have an expanded editor and student preview", () => {
    const editor = createEditorContext();
    assert.equal(editor.types.length, 22);
    for (const { id } of editor.types) {
        const block = { type: id, prompt: "Instruction", content: "one = two\nthree = four", answer: "one" };
        const before = JSON.stringify(block);
        const markup = editor.renderActivityBlocks([block]);
        assert.match(markup, /builder-block has-preview is-expanded/);
        assert.match(markup, /class="builder-block-editor"/);
        assert.match(markup, /class="builder-block-preview"/);
        assert.match(markup, /class="builder-preview-body"/);
        assert.match(markup, id === "image" ? /lesson-photo is-full|Photo annotations/ : /Practice answers here are not saved/);
        assert.equal(JSON.stringify(block), before, `${id}: preview changed draft`);
        assert.doesNotMatch(markup,/data-field="answer"|data-preview-field="answer"|data-preview-question-field="answer"/);
    }
});

test("collapsed blocks defer rendering their preview content", () => {
    const editor = createEditorContext();
    editor.expandedActivityBlocks.has = () => false;
    const markup = editor.renderActivityBlocks([{ type: "order-items", content: "one\ntwo" }]);
    assert.doesNotMatch(markup, /class="preview-order-list"/);
});

test("table preview uses slash columns, bracket answers and legacy gaps without changing the draft", () => {
    const editor = createEditorContext();
    const activity = {type:'table',prompt:'Fill',content:'Name / City\nAnna / [Bratislava]\nPeter / []\nEva / ___',answer:'Košice / Nitra'};
    const before = JSON.stringify(activity);
    const html = editor.renderActivityBlocks([activity]);
    for (const answer of ['Bratislava','Košice','Nitra']) assert.ok(html.includes(`data-correct-placeholder="${answer}"`));
    assert.equal((html.match(/data-table-answer-index=/g)||[]).length,3);
    assert.ok(html.includes('data-preview-settings='));
    assert.equal(JSON.stringify(activity),before);
});

test("picture gap editor creates a word bank and keeps the teacher answer hints", () => {
    const editor=createEditorContext();
    const activity={type:'fill-blank',prompt:'Flags',content:'![Image](https://example.com/us.png) [Amerika]\n![Image](https://example.com/de.png) []',answer:'Nemecko',settings:{gapLayout:'cards',useWordBank:true,wordBank:['Kanada']}};
    const before=JSON.stringify(activity),html=editor.renderActivityBlocks([activity]);
    assert.match(html,/gap-card-grid/);assert.match(html,/data-gap-word="Amerika"/);assert.match(html,/data-gap-word="Nemecko"/);assert.match(html,/data-gap-word="Kanada"/);
    assert.match(html,/placeholder="Amerika"/);assert.match(html,/data-picture-file/);
    assert.equal(JSON.stringify(activity),before);
});

test("all activity editors render in Slovak and Kazakh while preserving authored content", () => {
    for (const language of ['sk', 'kk']) {
        const editor = createEditorContext();
        editor.currentLanguage = language;
        for (const { id } of editor.types) {
            const block = { type: id, prompt: 'Slovenské zadanie', content: 'one = two\nthree = four', answer: 'one' };
            const before = JSON.stringify(block);
            const html = editor.renderActivityBlocks([block]);
            assert.match(html, /Slovenské zadanie/);
            assert.doesNotMatch(html, /undefined/);
            assert.match(html, id === 'image'
                ? (language === 'sk' ? /Poznámky v obrázku/ : /Фотосуреттегі белгілер/)
                : (language === 'sk' ? /Skúšobné odpovede sa tu neukladajú/ : /Сынақ жауаптары мұнда сақталмайды/));
            assert.equal(JSON.stringify(block), before);
        }
    }
});

test("true/false has one text field and one answer list per statement, and offers the third answer only on request", () => {
    const editor = createEditorContext();
    const single = {type:'true-false',prompt:'Choose',content:'Slon je malý [false]',answer:''};
    const original = JSON.stringify(single);
    const html = editor.renderActivityBlocks([single]);
    assert.match(html, /data-tf-text value="Slon je malý"/);
    assert.match(html, /<option value="false" selected>/);
    assert.doesNotMatch(html, /<option value="not-stated"|data-tf-drag/);
    assert.doesNotMatch(html, /data-tf-unknown checked/);
    assert.equal(JSON.stringify(single),original);
    const group = {type:'true-false',settings:{allowNotStated:true},questions:[{id:'q1',prompt:'Strom je vysoký',content:'',answer:'true'},{id:'q2',prompt:'Context',content:'Slimák je rýchly',answer:'false'}]};
    const rows = editor.renderActivityQuestionEditor(group);
    assert.match(rows, /data-tf-text value="Strom je vysoký"/);
    assert.match(rows, /data-tf-text value="Slimák je rýchly"/);
    assert.match(rows, /<small>Context<\/small>/);
    assert.match(rows, /data-tf-unknown checked/);
    assert.equal((rows.match(/<option value="not-stated"/g)||[]).length,2);
    assert.equal((rows.match(/data-tf-drag/g)||[]).length,2);
    // A saved "Not stated" answer turns the option on by itself.
    assert.match(editor.renderTrueFalseEditor({type:'true-false',content:'Text',answer:'not-stated'}),/data-tf-unknown checked/);
});

test("moving true/false statements preserves identity and correct answers", () => {
    const editor = createEditorContext();
    const first = {id:'existing-1',content:'One',answer:'true'};
    const second = {id:'existing-2',content:'Two',answer:'false'};
    const activity = {type:'true-false',questions:[first,second]};
    assert.equal(editor.moveTrueFalseQuestion(activity,0,1),true);
    assert.equal(activity.questions[1],first);
    assert.equal(activity.questions[0],second);
    assert.equal(editor.moveTrueFalseQuestion(activity,0,-1),false);
    assert.equal(activity.questions[0].answer,'false');
});

test("lesson vocabulary shows translations and audio without grading or technical settings", () => {
    const editor = createEditorContext();
    const html = editor.renderActivityBlocks([{ type: "vocabulary", content: "Ďakujem / Дякую\nProsím / Будь ласка" }]);
    assert.match(html, /phrase-row/);
    assert.match(html, /Ďakujem/);
    assert.match(html, /Дякую/);
    assert.match(html, /data-phrase-listen/);
    assert.doesNotMatch(html, /data-field="answer"|activity-advanced-settings|data-add-question/);
});

test("text groups remain editable while plain text has only the toolbar add action", () => {
    const editor = createEditorContext();
    assert.equal(editor.renderActivityQuestionEditor({ type: "text" }), "");
    const markup = editor.renderActivityBlocks([{ type: "text", questions: [{ id: "q1", content: "First" }] }]);
    assert.match(markup, /activity-question-editor-item/);
    assert.match(markup, /preview-question-list/);
    assert.match(markup, /First/);
});

test("listening question creation preserves its audio and renders radio options", () => {
    const editor = createEditorContext();
    const block = { type: "listening-questions", content: "https://example.test/audio.mp3" };
    assert.equal(editor.addActivityQuestion(block), 0);
    assert.equal(block.content, "https://example.test/audio.mp3");
    block.questions[0].content = "Yes\nNo";
    block.questions[0].answer = "Yes";
    const markup = editor.renderActivityBlocks([block]);
    assert.match(markup, /<audio[^>]+src="https:\/\/example.test\/audio.mp3"/);
    assert.match(markup, /type="radio"/);
    assert.match(markup, /textarea data-field="content"[^>]*>https:\/\/example.test\/audio.mp3/);
});

test("vocabulary, hotspots, error selection, and recording have dedicated previews", () => {
    const editor = createEditorContext();
    assert.match(editor.renderBuilderPreview({ type: "vocabulary", settings: { words: [{ word: "dom", translation: "house" }] } }, 0), /data-phrase-word="dom" data-phrase-translation="house"/);
    const image = editor.renderBuilderPreview({ type: "interactive-image", content: "https://example.test/image.png", settings: { hotspots: [{ x: 120, y: -5, word: "dom" }] } }, 0);
    assert.match(image, /left:100%;top:0%/);
    assert.match(image, /data-preview-hotspot="dom"/);
    assert.match(editor.renderBuilderPreview({ type: "find-error", content: "Incorrect word" }, 0), /data-find-word/);
    const recording = editor.renderBuilderPreview({ type: "pronunciation-recording", content: "Read this" }, 0);
    assert.match(recording, /disabled>Record pronunciation/);
    assert.match(recording, /visual preview/);
});

test("preview updates reflect changed content, answers, and structured settings", () => {
    const editor = createEditorContext();
    const block = { type: "multiple-choice", content: "First\nSecond", answer: "First" };
    const first = editor.renderBuilderPreview(block, 0);
    block.content = "New\nOther";
    block.answer = "Other";
    const updated = editor.renderBuilderPreview(block, 0);
    assert.notEqual(first, updated);
    assert.match(updated, /data-preview-answer="Other"/);
    assert.match(updated, /<span>New<\/span>/);
    assert.doesNotMatch(updated, /<span>First<\/span>/);
    const vocabulary = { type: "vocabulary", settings: { words: [] } };
    const empty = editor.renderBuilderPreview(vocabulary, 0);
    vocabulary.settings.words.push({ word: "novy", translation: "new" });
    assert.notEqual(editor.renderBuilderPreview(vocabulary, 0), empty);
});

test("structured preview values are escaped and unsafe image/audio schemes are rejected", () => {
    const editor = createEditorContext();
    const html = editor.renderBuilderPreview({ type: "vocabulary", settings: { words: [{ word: '<img src=x onerror="alert(1)">', translation: "<script>bad</script>", audio: "javascript:alert(1)" }] } }, 0);
    assert.doesNotMatch(html, /<img|<script|javascript:/);
    assert.match(html, /&lt;img/);
    const image = editor.renderBuilderPreview({ type: "interactive-image", content: "javascript:alert(1)" }, 0);
    assert.doesNotMatch(image, /<img/);
});

test("no activity shows technical settings any more", () => {
    const editor = createEditorContext();
    for (const { id } of editor.types) {
        const block = { type: id, content: "one", settings: { words: [{ word: "dom", translation: "house" }] } };
        const markup = editor.renderActivityBlocks([block]);
        assert.doesNotMatch(markup, /activity-advanced-settings|JSON|data-field="settings"/, id);
    }
});

test("blocks that share a stored type have their own names, editors and previews", () => {
    const editor = createEditorContext(), offered = editor.creationActivityTypes().map(type => type.id);
    assert.ok(offered.indexOf('word-letters') === offered.indexOf('drag-words') + 1);
    assert.ok(offered.indexOf('picture-gaps') === offered.indexOf('fill-blank') + 1);
    assert.equal(editor.activityTypeFor({type:'drag-words',settings:{letters:true}}).id,'word-letters');
    assert.equal(editor.activityTypeFor({type:'drag-words'}).id,'drag-words');
    const essay=editor.renderActivityBlocks([{type:'open-answer',prompt:'Essay',content:'![Dom](https://test.invalid/dom.png)\nOpíš dom.',settings:{essay:true}}]);
    assert.match(essay,/data-text-mode="essay" aria-pressed="true"/);assert.match(essay,/<img[^>]+dom\.png/);assert.match(essay,/data-text-counter/);
    const link=editor.renderBuilderPreview({type:'link-button',content:'https://example.com/a?b=1&c=2',settings:{buttonText:'<b>Go</b>'}},0);
    assert.match(link,/href="https:\/\/example.com\/a\?b=1&amp;c=2" target="_blank" rel="noopener noreferrer">&lt;b&gt;Go/);
    assert.doesNotMatch(editor.renderBuilderPreview({type:'link-button',content:'javascript:alert(1)'},0),/href=/);
});

test("an automatic photo caption is not shown as a heading, and the chosen size reaches the page", () => {
    const editor = createEditorContext(), photo = {type:'image',content:'https://test.invalid/a.png'};
    assert.doesNotMatch(editor.renderPreviewActivity({...photo,prompt:'Картинка'},0),/<h[34][^>]*>Картинка/);
    assert.match(editor.renderPreviewActivity({...photo,prompt:'Rodina'},0),/Rodina<\/h/);
    assert.match(editor.renderPreviewActivity({...photo,settings:{imageSize:'small'}},0),/lesson-photo is-small/);
    assert.match(editor.renderPreviewActivity(photo,0),/lesson-photo is-full/);
});

test('imported multi-answer choices and custom third true/false label remain usable in previews', () => {
    const editor=createEditorContext();
    const html=editor.renderPreviewActivity({type:'multiple-choice',prompt:'Fruit',content:'apple\npear\ncarrot',answer:'apple / pear',settings:{multipleAnswers:true,options:[{text:'apple',correct:true},{text:'pear',correct:true},{text:'carrot',correct:false}]}},0);
    assert.equal((html.match(/type="checkbox"/g)||[]).length,3);
    assert.equal((html.match(/preview-option is-correct-option/g)||[]).length,2);
    const boolean={type:'true-false',prompt:'Evaluate',content:'A statement',answer:'not-stated',settings:{allowNotStated:true,choiceLabels:['Right','Wrong','Depends']}};
    const preview=editor.renderPreviewActivity(boolean,0);
    assert.match(preview,/is-correct-option[^]*value="not-stated"[^]*Depends/);
    assert.match(editor.renderTrueFalseEditor(boolean),/<option value="not-stated" selected>Depends/);
    const result={},choices=[true,true,false].map(correct=>({correct,checked:correct,classList:{contains(){return this.owner.correct;}}}));
    choices.forEach(option=>{option.classList.owner=option;option.querySelector=()=>option;});
    const card={dataset:{previewAnswer:'apple / pear',previewType:'multiple-choice'},classList:{contains:()=>false},querySelector:selector=>selector==='[data-preview-result]'?result:null,querySelectorAll:selector=>selector==='.preview-option'?choices:[]};
    editor.checkPreviewActivity(card);assert.match(result.className,/correct/);assert.doesNotMatch(result.className,/incorrect/);
    choices[1].checked=false;editor.checkPreviewActivity(card);assert.match(result.className,/incorrect/);
});

test('metadata remains editable and is escaped in student-style previews', () => {
    const editor=createEditorContext(),activity={type:'fill-blank',prompt:'Fill',content:'I [am] here.',settings:{description:'<img src=x onerror=alert(1)>',helperText:'Hint'}};
    const html=editor.renderActivityBlocks([activity]);
    assert.match(html,/data-activity-meta="description"/);
    assert.match(html,/activity-description">&lt;img/);
    assert.doesNotMatch(html,/<img src=x/);
    assert.match(html,/class="activity-helper">Hint/);
    assert.doesNotMatch(editor.renderActivityBlocks([{...activity,settings:{}}]),/data-activity-meta|<details class="activity-metadata/);
});

test('simple editors and quick editors hide redundant answers and show usable examples',()=>{
    const editor=createEditorContext();
    for(const type of ['drag-words','order-items','sentence-order','flashcards']){
        const activity={type,content:type==='flashcards'?'auto [машина]\ndom [дом]':'Ja som tu.',answer:''};
        assert.doesNotMatch(editor.renderActivityBlocks([activity]),/data-field="answer"/);
        assert.doesNotMatch(editor.renderPreviewActivity(activity,0,true,true),/data-preview-field="answer"/);
        assert.ok(editor.contentHint(type));assert.ok(editor.contentPlaceholder(type));
    }
    const table={type:'table',content:'Anna / [Bratislava] / [Košice]',answer:''};
    const html=editor.renderActivityBlocks([table]);assert.doesNotMatch(html,/data-legacy-answer-field/);
    assert.match(html,/data-preview-reveal/);assert.match(html,/placeholder="\.\.\." data-correct-placeholder="Bratislava"/);
    assert.doesNotMatch(html,/ placeholder="Bratislava"/);
    const dropdown=editor.renderPreviewActivity({type:'one-of-many',content:'Ja [som/si] tu.',answer:''},0);
    assert.match(dropdown,/<select data-inline-choice/);assert.doesNotMatch(dropdown,/type="radio"/);
});
test('drag words preview puts spaces in the sentence and uses bracketed phrases as single cards', () => {
    const editor = createEditorContext();
    const html = editor.renderPreviewActivity({type: 'drag-words', content: '[Ja] bývam v Bratislave.\nAj ty sa [tak voláš]?', answer: ''}, 0, false, false, '', null, true);
    assert.equal((html.match(/data-gap-card-only/g) || []).length, 2);
    assert.match(html, /data-gap-word="Ja"/);
    assert.match(html, /data-gap-word="tak voláš"/);
    assert.match(html, /data-answer-index="0"[^>]+> bývam v Bratislave/);
    assert.match(html, /Aj ty sa <span[^>]+><input[^>]+data-answer-index="1"[^>]+>\?<\/span>/);
    assert.doesNotMatch(html, /data-dropzone|blank-correct|blank-incorrect/);
});

test('Enter cannot accidentally submit a lesson from an answer input, while textareas retain newlines',()=>{
    const editor=createEditorContext();let prevented=0;
    editor.preventLessonInputSubmit({key:'Enter',target:{matches:()=>true},preventDefault(){prevented++;}});
    editor.preventLessonInputSubmit({key:'Enter',target:{matches:()=>false},preventDefault(){prevented++;}});
    editor.preventLessonInputSubmit({key:'a',target:{matches:()=>true},preventDefault(){prevented++;}});
    assert.equal(prevented,1);
});

test('creation offers one ordering activity while legacy ordering remains renderable',()=>{
    const editor=createEditorContext(),offered=editor.creationActivityTypes();
    assert.equal(offered.filter(type=>['order-items','sentence-order'].includes(type.id)).length,1);
    assert.equal(offered.find(type=>type.id==='sentence-order').nameKey,'activity.order');
    for(const type of ['order-items','sentence-order'])assert.match(editor.renderPreviewActivity({type,content:'one\ntwo',answer:''},0),/preview-order-list/);
});

test('table preview has editable headings and grades each cell rather than only the full table',()=>{
    const editor=createEditorContext(),activity={type:'table',content:'Anna / [Bratislava]\nPeter / [Košice]',answer:'',settings:{tableHeaders:['Name','City']}};
    const html=editor.renderActivityBlocks([activity]);assert.match(html,/data-table-headers/);assert.match(html,/<th scope="col">Name<\/th>/);assert.match(html,/<th scope="col">City<\/th>/);
    const result={},inputs=['Bratislava','wrong'].map(value=>{const classes=new Set();return{value,attributes:{},classList:{toggle(name,on){if(on)classes.add(name);else classes.delete(name);},contains:name=>classes.has(name)},setAttribute(name,value){this.attributes[name]=value;}};});
    const card={dataset:{previewType:'table',previewContent:activity.content,previewSettings:JSON.stringify(activity.settings),previewAnswer:''},classList:{contains:()=>false},querySelector:selector=>selector==='[data-preview-result]'?result:null,querySelectorAll:()=>inputs};
    editor.checkPreviewActivity(card);assert.ok(inputs[0].classList.contains('blank-correct'));assert.ok(inputs[1].classList.contains('blank-incorrect'));assert.equal(inputs[1].attributes['aria-invalid'],'true');assert.match(result.className,/incorrect/);
});

test('category preview expands a list into individual draggable cards and keeps old bracket entries usable',()=>{
    const editor=createEditorContext();
    const html=editor.renderPreviewActivity({type:'columns',prompt:'Sort',content:'Ovocie: [mlieko/papier/škola]',answer:''},0);
    assert.equal((html.match(/data-column-index=/g)||[]).length,3);assert.match(html,/<span>mlieko<\/span>/);assert.match(html,/<span>papier<\/span>/);assert.match(html,/<span>škola<\/span>/);
    assert.match(html,/data-pair-correct="Ovocie"/);assert.doesNotMatch(html,/data-pair-correct="mlieko\/papier\/škola"/);
    const old=editor.renderPreviewActivity({type:'columns',content:'jablko [Ovocie]\nmrkva [Zelenina]',answer:''},0);assert.equal((old.match(/data-column-index=/g)||[]).length,2);
    assert.match(editor.contentPlaceholder('columns'),/Ovocie: \[jablko\/hruška\/banán\]/);
});

test('whole-text error correction has independent inputs even when grouped, with practical multiline authoring examples',()=>{
    const editor=createEditorContext();
    const html=editor.renderPreviewActivity({type:'find-error',prompt:'Read',questions:[{id:'q1',content:'Ja [bad/good] tu.'},{id:'q2',content:'Ona [bad/better] tu.'}]},0);
    assert.equal((html.match(/data-find-errors /g)||[]).length,2);
    assert.doesNotMatch(html,/data-check-activity-group/);
    assert.match(editor.contentHint('find-error'),/mistake \/ correction/);
    assert.equal(editor.contentPlaceholder('find-error').split('\n').length,3);
    assert.equal(editor.formatLiveCorrectAnswer({type:'find-error',content:'Ja [bývať/bývam] tu. Ona [ma/má] knihu.'}),'bývať → bývam\nma → má');
});

test('picture card changes synchronize the actual draft, source and preview in main, grouped and quick editors',()=>{
    for(const mode of ['main','grouped','quick']){
        const editor=createEditorContext(),activity={type:'fill-blank',content:'',settings:{hints:['Preserve']},...(mode==='grouped'?{questions:[{id:'q1',prompt:'Keep heading',content:'',answer:''}]}:{})};
        let hooks,autosaves=0,previews=0,sourceEvents=[];
        const source={value:'',dispatchEvent(event){sourceEvents.push(event.type);}},settings={value:''},preview={scrollTop:24};
        const fields={querySelector:()=>settings},block={dataset:{blockIndex:'0'},querySelector:selector=>selector==='[data-builder-preview]'?preview:null};
        const widget={querySelector:()=>source,closest(selector){return selector==='[data-block-index]'?(mode==='quick'?null:block):selector.startsWith('[data-question-index]')?(mode==='grouped'?{dataset:{questionIndex:'0'}}:null):fields;}};
        editor.activeDraftSection=()=>({activities:[activity]});editor.previewActivityEdit={draft:activity};editor.uploadLessonImage=async()=>'';
        editor.scheduleLessonDraftAutosave=()=>autosaves++;editor.renderBuilderPreview=()=>{previews++;return '<article>Preview</article>';};editor.bindLessonPreviewActions=()=>{};
        editor.window.SlovaPictureGapEditor.bind=(root,callbacks)=>{hooks=callbacks;};editor.bindActivityAuthoring({querySelectorAll:()=>[]});
        hooks.change(widget,{content:'![Image](https://test.invalid/flag.png) [Nemecko/Germany]',settings:{gapLayout:'cards',useWordBank:false}});
        const target=mode==='grouped'?activity.questions[0]:activity;
        assert.match(target.content,/\[Nemecko\/Germany\]/);assert.equal(target.answer,'');assert.equal(activity.settings.gapLayout,'cards');assert.equal(activity.settings.hints[0],'Preserve');assert.equal(activity.settings.useWordBank,false);
        assert.equal(source.value,target.content);assert.ok(sourceEvents.includes('slova-source-sync'));
        assert.equal(autosaves,mode==='quick'?0:1);assert.equal(previews,mode==='quick'?0:1);assert.equal(preview.scrollTop,24);
        if(mode==='grouped'){assert.equal(activity.content,'');assert.equal(target.id,'q1');assert.equal(target.prompt,'Keep heading');}
    }
});

test('creation and quick editors show help for every type and picture controls for grouped gap questions',()=>{
    const editor=createEditorContext();
    for(const {id} of editor.types){
        assert.match(editor.renderActivityBlocks([{type:id,content:'',prompt:'Create'}]),/data-authoring-help=/);
        assert.match(editor.renderPreviewActivity({type:id,content:'',prompt:'Edit'},0,true,true),/data-authoring-help=/);
    }
    for(const preview of [false,true]){
        const html=editor.renderActivityQuestionEditor({type:'fill-blank',settings:{},questions:[{id:'q1',content:'![Flag](https://test.invalid/flag.png) [Nemecko]'}]},preview);
        assert.match(html,/data-picture-gap-editor/);assert.match(html,/data-picture-answer/);assert.match(html,/value="Nemecko"/);
    }
});
