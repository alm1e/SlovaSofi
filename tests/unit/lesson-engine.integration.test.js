const SCRIPTS = require("node:path").join(__dirname, "../../assets/js");
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),test=require('node:test');
const {stripTypeScriptTypes}=require('node:module');
const id=n=>`${String(n).padStart(8,'0')}-1111-4111-8111-111111111111`;
function engine(activities){
    const userId=id(101),memberId=id(102),classId=id(103),lessonId=id(104),revision='2026-10-23T10:00:00Z';
    const lesson={id:lessonId,title:'Test',unit:'A1',activities,updated_at:revision};
    let saved=null,writes=0,clock=0,beforeWrite=null,handler;const categories=[],group={id:classId,name:'Class',teacher_id:id(105),archived_at:null};
    const tables=()=>({lesson_categories:categories,profiles:{role:'student'},class_students:[{id:memberId,class_id:classId,teacher_classes:group}],class_lesson_assignments:[{class_id:classId,lesson_id:lessonId,teacher_lessons:lesson}],student_lesson_progress:saved?[saved]:[],calendar_events:[]});
    const client={auth:{getUser:async()=>({data:{user:{id:userId}},error:null})},from(table){const chain={};for(const op of ['select','eq','in','gte','order'])chain[op]=()=>chain;chain.maybeSingle=async()=>{const data=tables()[table];return{data:structuredClone(Array.isArray(data)?data[0]||null:data),error:null};};chain.then=(resolve,reject)=>Promise.resolve({data:tables()[table],error:null}).then(resolve,reject);
        // Like the database: an update touches the row only when every filter still matches, a second insert is refused.
        chain.insert=row=>({select:async()=>{beforeWrite?.();if(saved)return{data:null,error:{code:'23505'}};saved=structuredClone({...row,updated_at:`t${++clock}`});writes++;return{data:[{}],error:null};}});
        chain.update=row=>{const filters={},step={eq(key,value){filters[key]=value;return step;},select:async()=>{beforeWrite?.();if(!saved||Object.entries(filters).some(([key,value])=>saved[key]!==value))return{data:[],error:null};saved=structuredClone({...saved,...row,updated_at:`t${++clock}`});writes++;return{data:[{}],error:null};}};return step;};
        return chain;}};
    const ctx=vm.createContext({SlovaPhotoAnnotations:require('../../assets/js/photo-annotations.js'),SlovaExerciseFormat:require("../../assets/js/exercise-format.js"),URL,Request,Response,crypto:require('node:crypto').webcrypto,createClient:()=>client,console,setTimeout,SlovaTable:require('../../assets/js/table.js'),SlovaFillBlanks:require('../../assets/js/fill-blanks.js'),Deno:{env:{get:key=>({APP_URL:'https://school.example',SUPABASE_URL:'https://db.example',SUPABASE_ANON_KEY:'test',SUPABASE_SERVICE_ROLE_KEY:'test'})[key]},serve:fn=>{handler=fn;}}});
    const path=process.env.LESSON_ENGINE_TEST_SOURCE||`${SCRIPTS}/../../supabase/functions/student-lessons/index.ts`;
    vm.runInContext(stripTypeScriptTypes(fs.readFileSync(path,'utf8').replace(/^import .*;\r?\n/gm,'')),ctx);
    async function request(payload){const response=await handler(new Request('https://db.example/functions/v1/student-lessons',{method:'POST',headers:{Origin:'https://school.example',Authorization:'Bearer test'},body:JSON.stringify({lessonId,...payload})}));return{status:response.status,body:await response.json()};}
    const write=(index,response,action='submit',extra={})=>request({action,activityIndex:index,activityId:activities[index].id,lessonRevision:revision,response,...extra});
    return{ctx,lesson,categories,group,revision,userId,classId,lessonId,request,write,seedProgress(answers){saved={student_id:memberId,class_id:classId,lesson_id:lessonId,answers,completed_at:new Date().toISOString(),updated_at:`t${++clock}`};},meanwhile(change,always=false){beforeWrite=()=>{if(!always)beforeWrite=null;change(saved);if(saved)saved.updated_at=`t${++clock}`;};},get saved(){return saved;},get writes(){return writes;}};
}
test('literal numeric choices take precedence over legacy indices and remain stable in the editor',async()=>{
    const e=engine([{id:id(1),type:'multiple-choice',prompt:'Choose 1',content:'1\n2\n3',answer:'1'},{id:id(2),type:'multiple-choice',prompt:'Legacy index',content:'dom\nauto\nškola',answer:'1'}]);
    assert.equal((await e.write(0,'1')).body.correct,true);
    assert.equal((await e.write(0,'2')).body.correct,false);
    assert.equal((await e.write(1,'auto')).body.correct,true);
    assert.equal(require('../../assets/js/exercise-format.js').editorContent(e.lesson.activities[0]),'[1]\n2\n3');
});
test('alternative order solutions remain private while the server accepts them',async()=>{
    const a={id:id(1),type:'drag-words',prompt:'Build',content:'Ja som doma',answer:'Ja / som / doma',settings:{acceptedOrders:[['Doma','som','ja']]}};
    const e=engine([a]),loaded=await e.request({action:'load'});
    assert.equal('acceptedOrders' in loaded.body.lesson.sections[0].activities[0],false);
    assert.equal((await e.write(0,['Doma','som','ja'])).body.correct,true);
});
test('drag words keep one shared bank for inline gaps and grade only their positions', async () => {
    const activity = {
        id: id(1), type: 'drag-words', prompt: 'Doplňte', answer: 'old answer',
        content: '[Ja] bývam v Bratislave.\nMÁRIA:\n[Volám sa] Mária. A ty sa [voláš]?\nAj [Ja].',
        settings: { caseSensitive: true, distractors: ['doma'] }
    };
    const e = engine([activity]);
    const loaded = await e.request({ action: 'load' });
    const published = loaded.body.lesson.sections[0].activities[0];
    assert.deepEqual(published.gapParts, ['', ' bývam v Bratislave.\nMÁRIA:\n', ' Mária. A ty sa ', '?\nAj ', '.']);
    assert.deepEqual(published.wordBank.sort(), ['Ja', 'Ja', 'Volám sa', 'doma', 'voláš'].sort());
    assert.equal(published.questions, undefined);
    assert.equal(published.answer, undefined);

    const draft = ['Ja', '', 'voláš', ''];
    assert.equal((await e.write(0, draft, 'save-draft')).status, 200);
    const reloaded = await e.request({ action: 'load' });
    assert.deepEqual(reloaded.body.lesson.progress['b' + activity.id].response, draft);
    assert.equal((await e.write(0, ['Ja', 'voláš', 'Volám sa', 'Ja'])).body.correct, false);
    assert.equal((await e.write(0, ['ja', 'Volám sa', 'voláš', 'Ja'])).body.correct, true);
    const correct = await e.write(0, ['Ja', 'Volám sa', 'voláš', 'Ja']);
    assert.equal(correct.body.correct, true);
    assert.equal(correct.body.completed, true);
    assert.equal(correct.body.blankResults, undefined);
});
test('endpoint saves open answers with attachments and flashcard ratings, then restores them',async()=>{
    const a=[{id:id(1),type:'open-answer',prompt:'Write',content:'',answer:''},{id:id(2),type:'flashcards',prompt:'Cards',content:'dom: house',answer:''}];
    const e=engine(a),response={text:'Volám sa Anna',attachments:['https://example.com/file.pdf']};
    assert.equal((await e.write(0,response,'save-draft')).status,200);
    const submitted=await e.write(0,response);assert.equal(submitted.status,200);assert.equal(submitted.body.reviewRequired,true);
    assert.equal((await e.write(1,['know','repeat'],'save-draft')).status,200);
    const loaded=await e.request({action:'load'});assert.equal(loaded.status,200);assert.equal(loaded.body.lesson.revision,e.revision);
    assert.deepEqual(loaded.body.lesson.progress['b'+id(1)].response,response);
    assert.deepEqual(loaded.body.lesson.progress['b'+id(2)].response,['know','repeat']);
});
test('DOPLŇTE loads the legacy word list as tokens and retains saved gap responses', async () => {
    const answers = ['Dobrý', 'Dobrý.', 'voláš', 'a vy', 'Volám sa', 'Teší', 'mňa', 'Dobrý', 'Dobrý večer.', 'Volám sa', 'Koľko máš rokov'];
    const activity = {
        id: id(1), type: 'fill-blank', prompt: 'DOPLŇTE.', answer: '',
        content: [
            `[highlight=#11e83c][color=#34724d]**${answers.join(', ')}**[/color][/highlight]`,
            '🔹 **Dialóg 1**',
            '**MÁRIA:** [Dobrý] deň.',
            '**ZUZANA:** [Dobrý.] Ako sa [voláš]?',
            '**MÁRIA:** Volám sa Mária Nová, [a vy]?',
            '**ZUZANA:** [Volám sa] Zuzana Šoltýsová.',
            '**MÁRIA:** [Teší] ma.',
            '**ZUZANA:** Aj [mňa].',
            '🔹 **Dialóg 2**',
            '**MICHAL:** [Dobrý] večer.',
            '**JANA:** [Dobrý večer.] Ako sa voláš?',
            '**MICHAL:** [Volám sa] Michal.',
            '**JANA:** [Koľko máš rokov], Miško?'
        ].join('\n')
    };
    const e = engine([activity]);
    const key = 'b' + activity.id;
    const draft = answers.map((value, index) => index === 0 || index === 2 ? value : '');
    assert.equal((await e.write(0, draft, 'save-draft')).status, 200);

    const loaded = await e.request({action: 'load'});
    assert.equal(loaded.status, 200);
    const exercise = loaded.body.lesson.sections[0].activities[0];
    assert.ok(exercise.content.startsWith('🔹 **Dialóg 1**\n**MÁRIA:** ___ deň.'));
    assert.equal(exercise.blankCount, answers.length);
    assert.deepEqual([...exercise.wordBank].sort(), [...answers].sort());
    assert.deepEqual(loaded.body.lesson.progress[key].response, draft);
    assert.equal((await e.write(0, answers)).body.correct, true);
});
test('new activity types load and pronunciation recordings enforce ownership',async()=>{
    const a=['pronunciation-recording','listening-questions','find-error','interactive-image'].map((type,i)=>({id:id(i+1),type,prompt:type,content:'https://example.com/media',answer:'',settings:{errors:[{index:0,correction:'Ja'}],hotspots:[{x:25,y:50,word:'dom'}]}}));
    const e=engine(a),loaded=await e.request({action:'load'});
    assert.equal(loaded.body.lesson.sections[0].activities.length,4);
    const path=`${e.userId}/${e.classId}/${e.lessonId}/${id(201)}.webm`;
    assert.equal((await e.write(0,path,'save-draft')).status,200);
    assert.equal((await e.write(0,path)).body.reviewRequired,true);
    assert.equal((await e.write(0,`${id(999)}/${e.classId}/${e.lessonId}/${id(201)}.webm`)).status,400);
});
test('activity identity survives index changes and stale or legacy writes are rejected',async()=>{
    const a=[{id:id(1),type:'true-false',prompt:'First',content:'First',answer:'true'},{id:id(2),type:'true-false',prompt:'Second',content:'Second',answer:'false'}];
    const e=engine(a);
    const moved=await e.request({action:'submit',activityIndex:0,activityId:id(2),lessonRevision:e.revision,response:'false'});
    assert.equal(moved.status,200);assert.equal(moved.body.answers['b'+id(2)].correct,true);
    const writes=e.writes;
    for(const extra of [{lessonRevision:'old',activityId:id(1)},{lessonRevision:e.revision,activityId:id(999)},{lessonRevision:e.revision}])assert.equal((await e.request({action:'submit',activityIndex:0,response:'true',...extra})).status,409);
    assert.equal(e.writes,writes);
});
test('technical settings preserve locked words, multiple answers, and grouped listening questions',async()=>{
    const a=[{id:id(1),type:'drag-words',prompt:'Sentence',content:'Ja som',answer:'Ja / som',settings:{lockedWords:['Ja']}},{id:id(2),type:'multiple-choice',prompt:'Choose',content:'',answer:'',settings:{multipleAnswers:true,options:[{text:'dom',correct:true},{text:'škola',correct:true},{text:'auto',correct:false}]}},{id:id(3),type:'listening-questions',prompt:'Listen',content:'https://example.com/audio.mp3',answer:'',questions:[{id:'q1',prompt:'Choose',content:'dom\nauto',answer:'dom'}]}];
    const e=engine(a),loaded=await e.request({action:'load'});
    assert.deepEqual(loaded.body.lesson.sections[0].activities[0].settings.lockedWords,['Ja']);
    assert.equal((await e.write(0,['Ja','som'])).body.correct,true);
    assert.equal((await e.write(1,['dom','škola'])).body.correct,true);
    const grouped=await e.write(2,'dom','submit',{questionId:'q1'});assert.equal(grouped.status,200);assert.equal(grouped.body.correct,true);assert.ok(grouped.body.answers['b'+id(3)+'.qq1']);
});
test('progress serialization preserves teacher reviews while saving another activity',()=>{
    const e=engine([]),review=e.ctx.publicProgress({a:{response:'x',correct:null,teacher_feedback:'Good',teacher_correction:'corrected',teacher_score:'8'}}).a;
    assert.equal(review.teacher_feedback,'Good');assert.equal(review.teacher_correction,'corrected');assert.equal(review.teacher_score,'8');
});

test('category tasks expose the choices without exposing the correct category for each word',()=>{
    const e=engine([]),safe=e.ctx.safeActivity({type:'columns',content:'Fruit: apple\nVegetable: carrot',prompt:'Sort',answer:''});
    assert.equal(safe.items.length,2);assert.equal('category' in safe.items[0],false);assert.equal(safe.categories.length,2);
});

test('simple authoring grades source sequences, bracket dropdowns, tables and translated cards without separate answers',async()=>{
    const activities=[
        {id:id(1),type:'drag-words',prompt:'Build',content:'Ja každý_deň čítam knihu.',answer:''},
        {id:id(2),type:'sentence-order',prompt:'Order',content:'Ráno vstávam.\nPotom raňajkujem.\nIdem do školy.',answer:''},
        {id:id(3),type:'one-of-many',prompt:'Choose',content:'Ja [bývam/bývaš] v [Bratislave/Košiciach].',answer:''},
        {id:id(4),type:'table',prompt:'Table',content:'Meno / Mesto\nAnna / [Bratislava/Košice]',answer:''},
        {id:id(5),type:'flashcards',prompt:'Cards',content:'auto [машина]\ndom [дом]',answer:''}
    ];
    const e=engine(activities),loaded=await e.request({action:'load'}),publicItems=loaded.body.lesson.sections[0].activities;
    assert.equal(loaded.status,200);assert.equal(publicItems[0].gradable,true);
    assert.notDeepEqual(publicItems[0].tokens,['Ja','každý deň','čítam','knihu.']);
    assert.notDeepEqual(publicItems[1].items.map(item=>item.text),activities[1].content.split('\n'));
    assert.equal(publicItems[2].options[0].text,'Ja ___ v ___.');
    assert.equal(publicItems[2].choicesByBlank.length,2);assert.equal('answers' in publicItems[2],false);
    assert.equal((await e.write(0,['Ja','každý deň','čítam','knihu.'])).body.correct,true);
    assert.equal((await e.write(0,['knihu.','Ja','každý deň','čítam'])).body.correct,false);
    assert.equal((await e.write(1,activities[1].content.split('\n'))).body.correct,true);
    assert.equal((await e.write(2,['bývam','Bratislave'])).body.correct,true);
    assert.equal((await e.write(2,['bývaš','Bratislave'])).body.correct,false);
    assert.equal((await e.write(3,['Košice'])).body.correct,true);
    assert.equal(publicItems[4].cards.length,2);assert.ok(publicItems[4].cards.some(card=>card.front==='auto'&&card.back==='машина'));
    assert.equal((await e.write(4,['know','repeat'],'save-draft')).status,200);
});

test('all bracket solutions grade on the server and stay out of student statements and prompts',async()=>{
    const activities=[
        {id:id(1),type:'multiple-choice',prompt:'Choose',content:'[apple]\n[pear]\ncarrot',answer:''},
        {id:id(2),type:'true-false',prompt:'Evaluate',content:'A statement [false]',answer:''},
        {id:id(3),type:'match',prompt:'Match',content:'auto [car]\ndom [house]',answer:''},
        {id:id(4),type:'columns',prompt:'Sort',content:'apple [Fruit]\ncarrot [Vegetable]',answer:''},
        {id:id(5),type:'find-error',prompt:'Correct',content:'Ja [bývať/bývam] tu.',answer:''},
        {id:id(6),type:'open-answer',prompt:'Write',content:'Where? [Private sample answer]',answer:''},
        {id:id(7),type:'multiple-choice',prompt:'Grouped',content:'',answer:'',questions:[{id:'q1',prompt:'Fruit',content:'[apple]\n[pear]\ncarrot',answer:''},{id:'q2',prompt:'City',content:'[Bratislava]\nLondon',answer:''}]}
    ];
    const e=engine(activities),loaded=await e.request({action:'load'}),items=loaded.body.lesson.sections[0].activities;
    assert.equal(loaded.status,200);assert.equal(items[0].multipleAnswers,true);assert.equal(items[1].content,'A statement');
    assert.equal(items[4].content,'Ja bývať tu.');assert.equal(items[5].content,'Where?');
    assert.doesNotMatch(JSON.stringify(loaded.body),/Private sample answer|\[false\]|bývam/);
    assert.equal((await e.write(0,['apple','pear'])).body.correct,true);
    assert.equal((await e.write(0,['apple','carrot'])).body.correct,false);
    assert.equal((await e.write(1,'false')).body.correct,true);
    assert.equal((await e.write(2,['car','house'])).body.correct,true);
    assert.equal((await e.write(3,['Fruit','Vegetable'])).body.correct,true);
    assert.equal((await e.write(4,JSON.stringify({index:1,correction:'bývam'}))).body.correct,true);
    assert.equal(items[6].questions[0].multipleAnswers,true);
    assert.equal((await e.write(6,['apple','pear'],'submit',{questionId:'q1'})).body.correct,true);
    assert.equal((await e.write(6,'Bratislava','submit',{questionId:'q2'})).body.correct,true);
});

test('table headers and independent cell feedback survive submit and reload without exposing expected answers',async()=>{
    const activity={id:id(1),type:'table',prompt:'Fill',content:'Anna / [Bratislava]\nPeter / [Košice]',answer:'',settings:{tableHeaders:['Name','City']}};
    const e=engine([activity]),loaded=await e.request({action:'load'}),table=loaded.body.lesson.sections[0].activities[0];
    assert.deepEqual(table.headers,['Name','City']);assert.equal(table.headerRow,false);assert.doesNotMatch(JSON.stringify(table),/Bratislava|Košice/);
    const partial=await e.write(0,['Bratislava','wrong']);assert.equal(partial.status,200);assert.equal(partial.body.correct,false);assert.deepEqual(partial.body.blankResults,[true,false]);
    const reloaded=await e.request({action:'load'});assert.deepEqual(reloaded.body.lesson.progress['b'+id(1)].blankResults,[true,false]);
    const complete=await e.write(0,['Bratislava','Košice']);assert.equal(complete.body.correct,true);assert.deepEqual(complete.body.blankResults,[true,true]);assert.equal(complete.body.completed,true);
});

test('category lists reach students as individual cards and grade every placement after reloading',async()=>{
    const activity={id:id(1),type:'columns',prompt:'Sort',content:'Ovocie: [jablko/hruška/banán]\nZelenina: [mrkva/uhorka]',answer:''};
    const e=engine([activity]),loaded=await e.request({action:'load'}),safe=loaded.body.lesson.sections[0].activities[0];
    assert.equal(safe.items.length,5);assert.deepEqual(safe.items.map(item=>item.text),['jablko','hruška','banán','mrkva','uhorka']);assert.deepEqual(safe.categories,['Ovocie','Zelenina']);
    assert.equal(safe.items.some(item=>'category' in item),false);assert.equal(safe.gradable,true);
    const wrong=await e.write(0,['Ovocie','Zelenina','Ovocie','Zelenina','Zelenina']);assert.equal(wrong.body.correct,false);
    const answers=['Ovocie','Ovocie','Ovocie','Zelenina','Zelenina'];assert.equal((await e.write(0,answers)).body.correct,true);
    const reloaded=await e.request({action:'load'});assert.deepEqual(reloaded.body.lesson.progress['b'+id(1)].response,answers);
});

test('creation-help examples grade through the actual endpoint, including named table columns and grouped listening options',async()=>{
    const help=require('../../assets/js/activity-authoring.js'),types=['drag-words','fill-blank','multiple-choice','sentence-order','one-of-many','true-false','table','match','columns','listening-questions'];
    const activities=types.map((type,index)=>{const activity={id:id(index+1),type,prompt:'Example',content:type==='listening-questions'?'https://test.invalid/audio.mp3':'',answer:''};assert.equal(help.applyExample(activity,'en'),true);return activity;});
    const e=engine(activities),loaded=await e.request({action:'load'});assert.equal(loaded.status,200);assert.equal(loaded.body.lesson.sections[0].activities.length,types.length);
    const responses=[['Ja'],['bývam','má'],'Bratislava',['Ráno vstávam.','Potom raňajkujem.','Idem do školy.'],['bývam','má'],'false',['Bratislava','slovenčina','Košice','angličtina'],['car','house'],['Ovocie','Ovocie','Ovocie','Zelenina','Zelenina','Zelenina'],'Bratislava'];
    for(let index=0;index<activities.length;index++){
        const result=await e.write(index,responses[index],'submit',types[index]==='listening-questions'?{questionId:activities[index].questions[0].id}:{});
        assert.equal(result.status,200,types[index]);assert.equal(result.body.correct,true,types[index]);
    }
    assert.deepEqual(loaded.body.lesson.sections[0].activities[6].headers,['Meno','Mesto','Jazyk']);
});

test('error-finding events grade each word, record misclicks and retries, and reload complete independent results',async()=>{
    const activity={id:id(1),type:'find-error',prompt:'Read',content:'Ja [bad/CORRECTONE] tu.\nTy [bad/CORRECTTWO] tu.',answer:''},e=engine([activity]);
    const send=(kind,index,value,eventId=`${kind}-${index}-${value||''}`)=>e.write(0,undefined,'find-error-event',{errorEvent:{id:eventId,kind,index,...(value?{value}:{})}});
    const loaded=await e.request({action:'load'});assert.equal(loaded.body.lesson.sections[0].activities[0].errorCount,2);assert.doesNotMatch(JSON.stringify(loaded.body),/CORRECTONE|CORRECTTWO/);
    const misclick=await send('select',0);assert.equal(misclick.status,200);assert.equal(misclick.body.errorState.selected[0],false);
    const found=await send('select',1);assert.equal(found.body.errorState.selected[1],true);assert.doesNotMatch(JSON.stringify(found.body),/CORRECTONE|CORRECTTWO/);
    const first=await send('correction',1,'CORRECTONE');assert.equal(first.body.errorState.fixes[1].correct,true);assert.equal(first.body.correct,false);
    const before=e.writes;assert.equal((await send('correction',4,'CORRECTTWO')).status,400);assert.equal(e.writes,before);
    await send('select',4);const wrong=await send('correction',4,'wrong','retry-id');assert.equal(wrong.body.errorState.fixes[1].correct,true);assert.equal(wrong.body.errorState.fixes[4].correct,false);
    const retried=await send('correction',4,'wrong','retry-id');assert.equal(retried.body.errorState.fixes[4].wrongAttempts,1);
    const done=await send('correction',4,'CORRECTTWO');assert.equal(done.body.correct,true);assert.equal(done.body.completed,true);assert.equal(done.body.errorState.selected[0],false);assert.equal(done.body.errorState.fixes[4].attempts,2);
    const reloaded=await e.request({action:'load'}),state=JSON.parse(reloaded.body.lesson.progress['b'+id(1)].response);assert.equal(state.fixes[1].correct,true);assert.equal(state.fixes[4].correct,true);assert.equal(state.selected[0],false);assert.equal(state.fixes[4].wrongAttempts,1);
});

test('error drafts cannot forge selections or checks and event writes enforce activity identity and revision',async()=>{
    const activity={id:id(1),type:'find-error',prompt:'Read',content:'Ja [bad/good] tu.',answer:''},e=engine([activity]);
    const select={id:'select',kind:'select',index:1};await e.write(0,undefined,'find-error-event',{errorEvent:select});
    const draft=await e.write(0,JSON.stringify({version:2,selected:{0:true,1:true},complete:true,fixes:{1:{text:'good',checkedText:'good',correct:true}},drafts:{1:'good'}}),'save-draft');
    assert.equal(draft.status,200);assert.equal(draft.body.errorState.complete,false);assert.equal(draft.body.errorState.fixes[1].text,'good');assert.equal(draft.body.errorState.fixes[1].correct,null);assert.equal(draft.body.errorState.selected[0],undefined);
    const before=e.writes;assert.equal((await e.write(0,JSON.stringify({version:2,complete:true}))).status,400);
    assert.equal((await e.write(0,undefined,'find-error-event',{lessonRevision:'old',errorEvent:select})).status,409);assert.equal(e.writes,before);
    const other=engine([{id:id(1),type:'open-answer',content:'Write',prompt:'Write',answer:''}]);assert.equal((await other.write(0,undefined,'find-error-event',{errorEvent:select})).status,400);
});

test('legacy single-word answers migrate as partial work when a text contains multiple errors',async()=>{
    const activity={id:id(1),type:'find-error',prompt:'Read',content:'Ja [bad/good] tu.\nTy [bad/better] tu.',answer:''},e=engine([activity]);
    const legacy=await e.write(0,JSON.stringify({index:1,correction:'good'}));assert.equal(legacy.body.correct,false);
    e.saved.answers['b'+id(1)]={...e.saved.answers['b'+id(1)],response:JSON.stringify({index:1,correction:'good'}),correct:true};e.saved.completed_at='2026-10-23T12:00:00Z';
    const loaded=await e.request({action:'load'}),entry=loaded.body.lesson.progress['b'+id(1)],state=JSON.parse(entry.response);assert.equal(entry.correct,false);assert.equal(state.fixes[1].correct,true);assert.equal(state.selected[4],undefined);assert.equal(loaded.body.lesson.completed,false);
});

test('grouped error texts save their word checks separately and complete only after both texts are corrected',async()=>{
    const activity={id:id(1),type:'find-error',prompt:'Read',content:'',questions:[{id:'q1',content:'Ja [bad/good] tu.'},{id:'q2',content:'Ona [bad/better] tu.'}]},e=engine([activity]);
    const send=(questionId,kind,value)=>e.write(0,undefined,'find-error-event',{questionId,errorEvent:{id:`${questionId}-${kind}`,kind,index:1,...(value?{value}:{})}});
    const loaded=await e.request({action:'load'});assert.equal(loaded.body.lesson.sections[0].activities[0].questions.length,2);
    await send('q1','select');const first=await send('q1','correction','good');assert.equal(first.body.correct,true);assert.equal(first.body.completed,false);
    await send('q2','select');const second=await send('q2','correction','better');assert.equal(second.body.completed,true);
    const reloaded=await e.request({action:'load'}),progress=reloaded.body.lesson.progress;
    assert.equal(JSON.parse(progress['b'+id(1)+'.qq1'].response).fixes[1].text,'good');
    assert.equal(JSON.parse(progress['b'+id(1)+'.qq2'].response).fixes[1].text,'better');
});

test('imported lessons load and grade through the real engine without leaking private notes or gap answers',async()=>{
    require('../../assets/js/table.js'); require('../../assets/js/fill-blanks.js');
    const {parse}=require('../../assets/js/lesson-import.js');
    const result=parse('#TeacherNote: Secret\nNever send this to a student.\n#GapFill: Gaps\n+Description\n++Helper\nJa [bývam/žijem] tu.\n#DropDown: Choose\nOna [má/majú] knihu.\n#MultipleChoice: Fruit\n?Choose fruit\n*apple\n*pear\ncarrot\n#TrueFalse: Evaluate | Right / Wrong / Depends\nA. / Depends\n#Unscramble: Sentence\nI go to school.\n#Table: Table\nA / B\nx / [y/z]');
    assert.deepEqual(result.errors,[]);
    const activities=result.activities,e=engine(activities),loaded=await e.request({action:'load'});
    assert.equal(loaded.status,200);
    const publicActivities=loaded.body.lesson.sections[0].activities;
    assert.equal(publicActivities.length,6);
    assert.doesNotMatch(JSON.stringify(loaded.body),/Never send|bývam|žijem/);
    assert.equal(publicActivities[0].settings.description,'Description');
    assert.equal(publicActivities[0].settings.helperText,'Helper');
    assert.equal(publicActivities[1].questions[0].options[0].text,'Ona ___ knihu.');
    assert.deepEqual(publicActivities[3].questions[0].choiceLabels,['Right','Wrong','Depends']);
    assert.equal((await e.write(1,['žijem'])).body.correct,true);
    assert.equal((await e.write(2,['má'],'submit',{questionId:activities[2].questions[0].id})).body.correct,true);
    assert.equal((await e.write(3,['apple','pear'])).body.correct,true);
    assert.equal((await e.write(3,['apple','carrot'])).body.correct,false);
    assert.equal((await e.write(4,'not-stated','submit',{questionId:activities[4].questions[0].id})).body.correct,true);
    assert.equal((await e.write(5,['I','go','to','school.'],'submit',{questionId:activities[5].questions[0].id})).body.correct,true);
    assert.equal((await e.write(6,['z'])).body.correct,true);
});

test('a late legacy write during rollout is merged by timestamp without affecting newly supported types',()=>{
    const e=engine([]),activities=[{id:id(1),legacyProgressIndex:0,type:'true-false',content:'',answer:'true',prompt:''},{id:id(2),type:'find-error',content:'',answer:'',prompt:''}];
    const result=e.ctx.canonicalProgress(activities,{['b'+id(1)]:{response:'old',correct:false,submitted_at:'2026-10-23T10:00:00Z'},a0:{response:'new',correct:true,submitted_at:'2026-10-23T10:01:00Z'}});
    assert.equal(result['b'+id(1)].response,'new');assert.equal(result.a0,undefined);assert.equal(result['b'+id(2)],undefined);
});

test('photo progress keeps historical answers while only enabled photos accept new drafts',async()=>{
 const url='https://school.example/photo.png',pen={type:'pen',color:'#e53935',width:4,points:[[20,30],[60,70]]};
 const annotations={[url]:[pen]},e=engine([
  {id:id(1),type:'image',content:url,answer:'',settings:{photoInteractive:true,imageAnnotations:annotations}},
  {id:id(2),type:'multiple-choice',content:'yes\nno',answer:'yes'},
  {id:id(3),type:'image',content:url,answer:'',settings:{imageAnnotations:annotations}},
  {id:id(4),type:'image',content:url,answer:'',settings:{photoInteractive:false}}
 ]);
 const response=JSON.stringify(annotations);
 e.seedProgress({['b'+id(3)]:{response,correct:null,draft:true},['b'+id(4)]:{response:'{}',correct:null,draft:true}});
 let loaded=(await e.request({action:'load'})).body.lesson;
 assert.deepEqual(loaded.sections[0].activities[0].imageAnnotations,annotations);
 assert.equal(loaded.sections[0].activities[0].photoInteractive,true);
 assert.equal(loaded.sections[0].activities[2].photoInteractive,false);
 assert.equal(loaded.progressActivityCount,3);
 assert.equal(loaded.answeredCount,1);
 assert.equal((await e.write(2,response,'save-draft')).status,400);
 assert.equal((await e.write(0,response,'save-draft')).status,200);
 loaded=(await e.request({action:'load'})).body.lesson;
 assert.equal(loaded.progress['b'+id(1)].response,response);
 assert.equal(loaded.progressActivityCount,3);assert.equal(loaded.answeredCount,2);assert.equal(loaded.completed,false);
 assert.equal((await e.request({action:'list'})).body.lessons[0].answeredCount,2);
 const writes=e.writes;
 for(const invalid of [JSON.stringify({'https://other.example/photo.png':[pen]}),JSON.stringify({[url]:[{...pen,points:[[-1,0]]}]}),'x'.repeat(60001)])assert.equal((await e.write(0,invalid,'save-draft')).status,400);
 assert.equal(e.writes,writes);
 assert.equal((await e.write(0,'{}','save-draft')).status,200);
 loaded=(await e.request({action:'load'})).body.lesson;assert.equal(loaded.progress['b'+id(1)].response,'{}');assert.deepEqual(loaded.sections[0].activities[0].imageAnnotations,annotations);
 assert.equal(loaded.answeredCount,1);
 assert.equal(loaded.progress['b'+id(3)].response,response);
});

test('photo fields restore typed answers and reject forged fields or coordinates',async()=>{
 const url='https://school.example/photo.png',field={type:'field',id:'gap-1',x:250,y:100,w:80,h:35};
 const e=engine([{id:id(1),type:'image',content:url,answer:'',settings:{imageAnnotations:{[url]:[field]}}}]);
 let lesson=(await e.request({action:'load'})).body.lesson;assert.deepEqual(lesson.sections[0].activities[0].imageAnnotations[url][0],field);
 const answer=JSON.stringify({[url]:[{type:'field-answer',id:'gap-1',text:'á'}]});assert.equal((await e.write(0,answer,'save-draft')).status,200);
 lesson=(await e.request({action:'load'})).body.lesson;assert.equal(lesson.progress['b'+id(1)].response,answer);
 assert.equal(lesson.answeredCount,1);
 const writes=e.writes;
 for(const ops of [[field],[{type:'field-answer',id:'other-gap',text:'á'}],[{type:'field-answer',id:'gap-1',text:'a'.repeat(201)}]])assert.equal((await e.write(0,JSON.stringify({[url]:ops}),'save-draft')).status,400);
 assert.equal(e.writes,writes);assert.equal((await e.write(0,JSON.stringify({[url]:[]}),'save-draft')).status,200);
 e.lesson.activities[0].settings.photoInteractive=false;
 lesson=(await e.request({action:'load'})).body.lesson;
 assert.equal(lesson.progressActivityCount,0);
 assert.deepEqual(lesson.sections[0].activities[0].imageAnnotations,{[url]:[field]});
 assert.equal((await e.write(0,answer,'save-draft')).status,400);
});

test('students can type anywhere on an unprepared photo and reload the saved inline text',async()=>{
 const url='https://school.example/plain.png',e=engine([{id:id(1),type:'image',content:url,answer:'',settings:{photoInteractive:true}}]);
 const note={type:'input',id:'inline-1',x:100,y:200,w:100,h:40,text:'áno',font:32,mask:{x:100,y:230,w:100,h:5,color:'#ceccd0'}};
 const response=JSON.stringify({[url]:[note]});assert.equal((await e.write(0,response,'save-draft')).status,200);
 const loaded=(await e.request({action:'load'})).body.lesson;assert.equal(loaded.progress['b'+id(1)].response,response);
 assert.equal((await e.write(0,JSON.stringify({[url]:[{...note,text:'x'.repeat(201)}]}),'save-draft')).status,400);
});

test('note eye hides private text from pupils without changing answer revisions',async()=>{
 const block={id:id(501),type:'text',content:'PRIVATE NOTE',settings:{note:true}};const e=engine([block]);
 e.lesson.note_visibility={[block.id]:false};
 let state=await e.request({action:'note-state'});assert.equal(state.status,200);assert.equal(state.body.noteVisibility[block.id],false);assert(!JSON.stringify(state.body).includes('PRIVATE NOTE'));
 let loaded=await e.request({action:'load'});assert.equal(loaded.status,200);assert(!JSON.stringify(loaded.body).includes('PRIVATE NOTE'));assert.equal(loaded.body.lesson.revision,e.revision);
 e.lesson.note_visibility[block.id]=true;loaded=await e.request({action:'load'});assert(JSON.stringify(loaded.body).includes('PRIVATE NOTE'));
});

test('assigned course summaries include their uploaded category cover',async()=>{
 const e=engine([{id:id(601),type:'text',content:'Lesson'}]);e.categories.push({name:'A1',cover_url:'https://example.test/a1.png',lesson_order:[e.lessonId]});
 const result=await e.request({action:'list'});assert.equal(result.status,200);assert.equal(result.body.lessons[0].categoryCover,'https://example.test/a1.png');assert.equal(result.body.classes[0].lessons[0].categoryCover,'https://example.test/a1.png');
});

test('lesson covers are available in both assigned lists and lesson detail without changing progress', async () => {
    const activity = { id: id(602), type: 'open-answer', content: 'Write' };
    const e = engine([activity]);
    e.seedProgress({ ['b' + activity.id]: { response: 'Ahoj', correct: null, draft: false, submitted_at: e.revision } });
    const original = structuredClone(e.saved);
    const empty = await e.request({ action: 'list' });
    assert.equal(empty.body.lessons[0].coverUrl, '');
    const coverUrl = 'https://example.test/lesson-cover.png';
    e.lesson.cover_url = coverUrl;
    const listed = await e.request({ action: 'list' });
    const loaded = await e.request({ action: 'load' });
    assert.equal(listed.body.lessons[0].coverUrl, coverUrl);
    assert.equal(listed.body.classes[0].lessons[0].coverUrl, coverUrl);
    assert.equal(loaded.body.lesson.coverUrl, coverUrl);
    assert.equal(loaded.body.lesson.revision, e.revision);
    assert.equal(loaded.body.lesson.progress['b' + activity.id].response, 'Ahoj');
    assert.deepEqual(structuredClone(e.saved), original);
    assert.equal(e.writes, 0);
});

test('automatic sentence subitems grade and save independently without emoji tokens',async()=>{
 const block={id:id(801),type:'drag-words',content:'😊 Nech sa páči!\n📌 Dobrý deň.',answer:''};const e=engine([block]);
 const loaded=await e.request({action:'load'});const activity=loaded.body.lesson.sections[0].activities[0];assert.equal(activity.questions.length,2);
 assert(!activity.questions.some(q=>q.tokens.some(word=>/[😊📌]/u.test(word))));
 const first=await e.write(0,['Nech','sa','páči!'],'submit',{questionId:activity.questions[0].questionId});assert.equal(first.status,200);assert.equal(first.body.correct,true);
 const second=await e.write(0,['Dobrý','deň.'],'submit',{questionId:activity.questions[1].questionId});assert.equal(second.status,200);assert.equal(second.body.correct,true);assert.equal(Object.keys(e.saved.answers).filter(k=>k.includes('.q')).length,2);
});

test('legacy combined sentence answers remain available as separate subitem answers',async()=>{
 const block={id:id(901),type:'drag-words',content:'😊 Nech sa páči!\nDobrý deň.',answer:''};const e=engine([block]);
 e.seedProgress({['b'+block.id]:{response:['😊','Nech','sa','páči!','Dobrý','deň.'],correct:true,draft:false,submitted_at:'2026-11-19T10:00:00Z'}});
 const loaded=await e.request({action:'load'});assert.equal(loaded.status,200);const questions=loaded.body.lesson.sections[0].activities[0].questions;
 assert.deepEqual(loaded.body.lesson.progress['b'+block.id+'.q'+questions[0].questionId].response,['Nech','sa','páči!']);assert.deepEqual(loaded.body.lesson.progress['b'+block.id+'.q'+questions[1].questionId].response,['Dobrý','deň.']);
});

test('the letters block sends only shuffled letters and grades each word on its own',async()=>{
    const e=engine([{id:id(1),type:'drag-words',prompt:'Zlož slovo',content:'škola [school]\nauto',answer:'',settings:{letters:true}}]);
    const loaded=await e.request({action:'load'}),activity=loaded.body.lesson.sections[0].activities[0];
    assert.equal(activity.questions.length,2);
    assert.doesNotMatch(JSON.stringify(activity),/škola|"auto"/);
    assert.deepEqual([...activity.questions[0].tokens].sort(),[...'škola'].sort());
    const questionId=activity.questions[0].questionId;
    assert.equal((await e.write(0,[...'škola'],'submit',{questionId})).body.correct,true);
    assert.equal((await e.write(0,[...'alošk'],'submit',{questionId})).body.correct,false);
});
test('a link button and an essay reach the student without teacher-only settings',async()=>{
    const e=engine([
        {id:id(1),type:'link-button',prompt:'',content:'https://example.com/',settings:{buttonText:'Open',secret:'x'}},
        {id:id(2),type:'open-answer',prompt:'Essay',content:'![Dom](https://test.invalid/dom.png)\nOpíš dom [2 body]',answer:'model answer',settings:{essay:true}}
    ]);
    const [link,essay]=(await e.request({action:'load'})).body.lesson.sections[0].activities;
    assert.equal(link.content,'https://example.com/');assert.deepEqual(link.settings,{buttonText:'Open'});assert.notEqual(link.gradable,true);
    assert.equal(essay.settings.essay,true);assert.match(essay.content,/dom\.png/);assert.match(essay.content,/\[2 body\]/);
    assert.doesNotMatch(JSON.stringify([link,essay]),/secret|model answer/);
    assert.equal((await e.write(1,{text:'Dom je veľký.',attachments:[]})).status,200);
});
test('gaps with a word bank take cards only, an open answer is typed',async()=>{
    const e=engine([{id:id(1),type:'fill-blank',prompt:'A',content:'Ja [som] tu.',settings:{useWordBank:true}},{id:id(2),type:'fill-blank',prompt:'B',content:'Ja [som] tu.',settings:{useWordBank:false}}]);
    const [bank,open]=(await e.request({action:'load'})).body.lesson.sections[0].activities;
    assert.equal(bank.bankOnly,true);assert.deepEqual(bank.wordBank,['som']);
    assert.notEqual(open.bankOnly,true);assert.doesNotMatch(JSON.stringify(open),/som/);
    assert.equal((await e.write(1,['SOM'])).body.correct,true);
});
test('the student receives hints for every type that has them and a transcript only when the teacher shows it',async()=>{
    const listening=settings=>({type:'listening-questions',content:'https://school.example/a.mp3',answer:'',settings:{transcript:'secret text',...settings},questions:[{id:id(50),prompt:'Q',content:'[a]\nb',answer:''}]});
    const audio=settings=>({type:'audio',content:'https://school.example/a.mp3',answer:'',settings:{transcript:'secret text',...settings}});
    const e=engine([
        {type:'open-answer',content:'Q',answer:'',settings:{hints:['h1']}},{type:'find-error',content:'Ja [bývať/bývam].',answer:'',settings:{hints:['h2']}},{type:'table',content:'a / [b]',answer:'',settings:{hints:['h3']}},
        listening({}),listening({hideTranscript:false}),listening({transcriptAfterSubmit:true}),audio({}),audio({hideTranscript:false})
    ].map((activity,index)=>({...activity,id:id(index+1),prompt:'Task'})));
    const {body}=await e.request({action:'load'}),sent=body.lesson.sections[0].activities;
    assert.deepEqual(sent.slice(0,3).map(activity=>activity.settings.hints[0]),['h1','h2','h3']);
    assert.deepEqual(sent.slice(3).map(activity=>JSON.stringify(activity).includes('secret text')),[false,true,true,false,true]);
});

test('archiving a class closes its lessons and restoring it brings back the saved answers',async()=>{
    const e=engine([{id:id(1),type:'multiple-choice',prompt:'Choose',content:'1\n2',answer:'1'}]);
    assert.equal((await e.write(0,'1')).body.correct,true);
    const saved=structuredClone(e.saved);
    assert.ok(saved);
    e.group.archived_at='2026-12-25T10:00:00Z';
    assert.deepEqual((await e.request({action:'list'})).body.lessons,[]);
    assert.equal((await e.request({action:'load'})).status,404);
    assert.equal((await e.write(0,'2')).status,404);
    assert.deepEqual(structuredClone(e.saved),saved);
    e.group.archived_at=null;
    const restored=await e.request({action:'load'});
    assert.equal(restored.status,200);
    assert.ok(restored.body.lesson);
});

test('an answer is not lost when another tab or a teacher saves at the same moment',async()=>{
    const e=engine([{id:id(1),type:'open-answer',prompt:'Write'},{id:id(2),type:'open-answer',prompt:'Write more'}]),[first,second]=[`b${id(1)}`,`b${id(2)}`];
    e.seedProgress({[first]:{response:{text:'one',attachments:[]},correct:null,submitted_at:'2026-01-01'}});
    e.meanwhile(row=>{row.answers[first].teacher_feedback='Výborne';});
    const result=await e.write(1,'two');
    assert.equal(result.status,200);
    assert.equal(e.saved.answers[first].teacher_feedback,'Výborne');
    assert.equal(e.saved.answers[second].response.text,'two');
    assert.equal(result.body.answers[first].teacher_feedback,'Výborne');
});
test('two first answers of a lesson are both kept',async()=>{
    const e=engine([{id:id(1),type:'open-answer',prompt:'Write'},{id:id(2),type:'open-answer',prompt:'Write more'}]);
    e.meanwhile(()=>e.seedProgress({[`b${id(1)}`]:{response:{text:'one',attachments:[]},correct:null,submitted_at:'2026-01-01'}}));
    assert.equal((await e.write(1,'two')).status,200);
    assert.deepEqual(Object.keys(e.saved.answers).sort(),[`b${id(1)}`,`b${id(2)}`]);
});
test('an answer that keeps colliding is reported instead of overwriting',async()=>{
    const e=engine([{id:id(1),type:'open-answer',prompt:'Write'}]);e.seedProgress({});
    e.meanwhile(()=>{},true);
    assert.equal((await e.write(0,'mine')).status,500);
    assert.equal(Object.keys(e.saved.answers).length,0);
});
test('the lesson does not give away the order or the explanations before an answer',async()=>{
    const explained=[{text:'dom',correct:true,explanation:'Because dom is right'},{text:'auto',explanation:'Because auto is wrong'}];
    const e=engine([
        {id:id(1),type:'order-items',prompt:'Order',content:'prvý\ndruhý\ntretí\nštvrtý',settings:{items:['prvý','druhý','tretí','štvrtý'].map(text=>({text}))}},
        {id:id(2),type:'multiple-choice',prompt:'Choose',content:'dom\nauto',answer:'dom',settings:{options:explained,explanations:['Secret reason']}},
        {id:id(3),type:'true-false',prompt:'True?',content:'x',answer:'true',settings:{explanation:'Secret fact'}}]);
    const loaded=await e.request({action:'load'}),[order,choice,fact]=loaded.body.lesson.sections[0].activities;
    assert.deepEqual([...new Set(order.items.map(item=>item.sourceIndex))],[0]);
    assert.equal(order.settings?.items,undefined);
    assert.doesNotMatch(JSON.stringify([order,choice,fact]),/Secret|Because/);
    assert.match((await e.write(1,'auto')).body.feedback,/auto is wrong/);
    assert.match((await e.write(2,'false')).body.feedback,/Secret fact/);
});
