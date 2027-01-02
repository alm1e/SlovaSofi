const SCRIPTS = require("node:path").join(__dirname, "../../assets/js");
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');
const source = fs.readFileSync(`${SCRIPTS}/teacher.js`, 'utf8');
function readFunction(name) {
    const marker = source.includes(`async function ${name}(`) ? `async function ${name}(` : `function ${name}(`;
    const start = source.indexOf(marker);
    assert.notEqual(start, -1);
    return source.slice(start, source.indexOf('\n}', start) + 2);
}
function savingContext() {
    const button = {disabled:false,isConnected:true};
    const ctx = vm.createContext({
        restoringLessonHistory:false,lessonUndoHistory:null,structuredClone, clearTimeout, crypto:require('node:crypto').webcrypto,
        FormData:class { get(key) {return {title:'Updated lesson',unit:'A1'}[key];} },
        hasPermission:()=>true, lessonDraftAutosaveTimer:0, lessonDraftAutosaveRevision:0,
        editingLessonId:'lesson', workspaceLessonId:'lesson', lessonWorkspaceMode:'edit',
        editorReturnToPreview:true, previewActivityEdit:{lessonId:'lesson'},
        lessonWorkspaceTab:'homework', activeLessonSectionId:'section-two', activeHomeworkSectionId:'homework-two',
        lessonFormDraft:{title:'Updated lesson',unit:'A1'}, monitorClassId:'class',currentUser:{id:'teacher'},
        draftSections:[{id:'section-one',activities:[]},{id:'section-two',activities:[{type:'text',content:'Saved content'}]}],
        draftHomeworkSections:[{id:'homework-one',activities:[]},{id:'homework-two',activities:[]}],
        data:{lessons:[{id:'other',title:'Other lesson'},{id:'lesson',title:'Old title',teacherId:'owner',classIds:['class']}]},
        LESSON_UNITS:['A1','B1'],window:{SlovaExerciseFormat:require('../../assets/js/exercise-format.js')},
        lessonClassIds:lesson=>lesson.classIds||[],persistWorkspaceChange:async()=>true,
        clearNewLessonDraft(){ctx.clearedNewDraft=true;}, stopLiveProgressSubscription(){ctx.stopped=true;},
        render(){ctx.rendered={mode:ctx.lessonWorkspaceMode,id:ctx.workspaceLessonId,tab:ctx.lessonWorkspaceTab};},
        scrollToFirstWorkspaceActivity(){ctx.scrolled=true;},refreshOpenLesson(){ctx.refreshed=true;},t:key=>key,lessonText:key=>key,showToast(message){ctx.toast=message;}
    });
    vm.runInContext(readFunction('lessonCategories')+readFunction('saveLesson'),ctx);
    ctx.save=()=>ctx.saveLesson({preventDefault(){},currentTarget:{querySelector:()=>button}});
    ctx.button=button;return ctx;
}
test('saving an existing lesson returns to its preview, preserving both sections and the homework tab',async()=>{
    const ctx=savingContext();await ctx.save();
    assert.deepEqual(ctx.rendered,{mode:'preview',id:'lesson',tab:'homework'});
    assert.equal(ctx.activeLessonSectionId,'section-two');assert.equal(ctx.activeHomeworkSectionId,'homework-two');
    assert.equal(ctx.data.lessons[1].title,'Updated lesson');assert.equal(ctx.data.lessons[1].teacherId,'owner');
    assert.equal(ctx.data.lessons[1].sections[1].activities[0].content,'Saved content');
    assert.equal(ctx.monitorClassId,'class');assert.equal(ctx.editingLessonId,null);assert.equal(ctx.previewActivityEdit,null);
    assert.equal(ctx.editorReturnToPreview,false);assert.equal(ctx.draftSections.length,0);assert.equal(ctx.scrolled,true);
    assert.equal(ctx.toast,'toast.lessonUpdated');assert.equal(ctx.clearedNewDraft,undefined);
});
test('creating a lesson opens the newly saved lesson and clears only the new-lesson draft',async()=>{
    const ctx=savingContext();ctx.editingLessonId=null;ctx.workspaceLessonId='';ctx.lessonWorkspaceTab='lesson';
    await ctx.save();const lesson=ctx.data.lessons.at(-1);
    assert.equal(ctx.workspaceLessonId,lesson.id);assert.equal(ctx.rendered.mode,'preview');assert.equal(ctx.rendered.tab,'lesson');
    assert.equal(ctx.data.lessons[1].title,'Old title');assert.equal(ctx.clearedNewDraft,true);
    assert.equal(ctx.monitorClassId,'');assert.equal(ctx.toast,'toast.lessonCreated');
});
test('a failed save stays in the editor with its draft and enabled save control',async()=>{
    const ctx=savingContext();ctx.persistWorkspaceChange=async previous=>{ctx.data=previous;return false;};await ctx.save();
    assert.equal(ctx.lessonWorkspaceMode,'edit');assert.equal(ctx.editingLessonId,'lesson');assert.equal(ctx.draftSections.length,2);
    assert.equal(ctx.button.disabled,false);assert.equal(ctx.rendered,undefined);assert.equal(ctx.scrolled,undefined);
});
test('a custom category is retained by both explicit saves and background lesson autosaves',async()=>{
    const ctx=savingContext();
    ctx.data.categories=['Conversation'];
    ctx.FormData=class {get(key){return {title:'Custom lesson',unit:'Conversation'}[key];}};
    await ctx.save();
    assert.equal(ctx.data.lessons[1].unit,'Conversation');
    const autosave=savingContext();
    autosave.data.categories=['Exam preparation'];
    autosave.pageContent={querySelector:selector=>({value:selector==='#lessonUnit'?'Exam preparation':'Autosaved lesson'})};
    autosave.setTimeout=callback=>{autosave.runAutosave=callback;return 1;};
    autosave.setLessonAutosaveStatus=status=>{autosave.autosaveStatus=status;};
    vm.runInContext(readFunction('scheduleLessonDraftAutosave'),autosave);
    autosave.scheduleLessonDraftAutosave();
    await autosave.runAutosave();
    assert.equal(autosave.data.lessons[1].unit,'Exam preparation');
    assert.equal(autosave.autosaveStatus,'saved');
});

function workspaceContext() {
    const section={id:'section',title:'Reading',activities:[]},homework={id:'homework',title:'Practice',activities:[]};
    const listener={addEventListener(){}};
    const ctx=vm.createContext({
        historyText:key=>key,
        lessonWorkspaceMode:'preview',workspaceLessonId:'lesson',lessonWorkspaceTab:'lesson',
        data:{lessons:[{id:'lesson',title:'Reading',unit:'A1',sections:[section],homeworkSections:[homework]}],classes:[]},
        activeLessonSectionId:'section',activeHomeworkSectionId:'homework',monitorClassId:'',selectedLiveStudentId:'',
        previewActivityEdit:null,lessonFormDraft:{title:'Reading',unit:'A1'},homeworkSourceLessonId:'__current__',
        editorReturnToPreview:false,liveMonitorOpen:false,currentLanguage:'en',draftSections:[section],draftHomeworkSections:[homework],
        LESSON_UNITS:['A1','B1'],editingLessonId:'lesson',
        pageContent:{innerHTML:'',querySelector:()=>listener,querySelectorAll:()=>[]},window:{SlovaLessonImportUI:{labels:()=>['Import']}},
        SlovaI18n:{locales:labels=>labels},hasPermission:()=>true,normalizeLessonSections:lesson=>lesson.sections,
        normalizePreviewHomeworkSections:lesson=>lesson.homeworkSections,ensureActivityBlockIds(){},
        activeWorkspaceSectionId:()=>ctx.lessonWorkspaceTab==='homework'?ctx.activeHomeworkSectionId:ctx.activeLessonSectionId,
        lessonProgressIndexes:()=>new Map(),renderLiveMonitor:()=>'<section class="live-monitor-bar">Answers</section>',
        lessonSectionText:key=>key,lessonText:key=>key,previewText:key=>key,t:key=>key,lessonClassNames:()=>'',emptyMessage:()=>'',
        renderActivityBlocks:()=>'',exitLessonWorkspace(){},saveLesson(){},scheduleLessonDraftAutosave(){},
        switchLessonWorkspaceMode(){},openActivityPicker(){},openLessonTextImport(){},enhanceSelects(){},bindLessonPreviewActions(){},
        bindLiveAnswerActions(){},syncLiveAnswerPanels(){},bindTrueFalseEditors(){},bindLessonNotes(){},bindBlankCardSettings(){},bindActivityBlockActions(){},bindActivityAuthoring(){}
    });
    vm.runInContext(readFunction('escapeHtml')+readFunction('lessonCategories')+readFunction('categoryText')+readFunction('acceptsLiveAnswer')+readFunction('previewQuestionActivity')+readFunction('renderLessonActivity')+readFunction('renderLessonWorkspace'),ctx);return ctx;
}
test('lesson modes use one toolbar and both modes show the sections in the same rail',()=>{
    const ctx=workspaceContext();ctx.renderLessonWorkspace();const html=ctx.pageContent.innerHTML;
    assert.match(html,/<div class="lesson-workspace-toolbar"><nav class="lesson-workspace-tabs"/);
    assert.match(html,/<aside class="lesson-workspace-rail">\s*<section class="lesson-sections-panel"/);
    assert.ok(html.indexOf('data-workspace-mode="edit"')<html.indexOf('<section class="live-monitor-bar">'));
    assert.equal((html.match(/aria-current="location"/g)||[]).length,1);
    assert.equal((html.match(/data-workspace-mode="edit"/g)||[]).length,1);
    ctx.lessonWorkspaceMode='edit';ctx.renderLessonWorkspace();
    assert.equal((ctx.pageContent.innerHTML.match(/data-workspace-mode="preview"/g)||[]).length,1);
    assert.match(ctx.pageContent.innerHTML,/<aside class="lesson-workspace-rail">\s*<section class="lesson-sections-panel"/);
    assert.doesNotMatch(ctx.pageContent.innerHTML,/class="live-monitor-bar"/);
});

test('grouped live answers retain their block identity when rendering the lesson',()=>{
    const ctx=workspaceContext(),activity={id:'block',type:'find-error',settings:{hints:['Keep']},questions:[{id:'q1',content:'Ja [bad/good] tu.'}]};
    ctx.data.lessons[0].sections[0].activities=[activity];ctx.data.classes=[{id:'class'}];ctx.monitorClassId='class';
    ctx.liveStudentsForGroup=()=>[];ctx.lessonProgressIndexes=()=>new Map([['section:0',0]]);
    ctx.liveAnswerActivityTypes=new Set(['find-error']);ctx.activityQuestionProgressId=question=>question.id;
    ctx.renderLiveAnswerPanel=(student,question,index,questionId)=>{ctx.liveQuestion={question,index,questionId};return '';};
    ctx.renderPreviewActivity=()=>'<article>Read</article>';ctx.renderLessonWorkspace();
    assert.equal(ctx.liveQuestion.question.id,'block');assert.equal(ctx.liveQuestion.questionId,'q1');
    assert.equal(ctx.liveQuestion.question.content,'Ja [bad/good] tu.');assert.equal(ctx.liveQuestion.question.settings.hints[0],'Keep');
});
