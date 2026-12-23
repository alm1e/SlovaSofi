window.qaRunLessonImprovements=async function(){
 const results=[];const assert=(ok,message)=>{if(!ok)throw Error(message);};
 const run=async(name,fn)=>{try{await fn();results.push('PASS '+name);}catch(e){results.push('FAIL '+name+': '+e.message);}};
 const original=structuredClone(data);
 const reset=(activity={type:'text',prompt:'Text',content:'## Heading\nSome text'})=>{
   clearTimeout(lessonDraftAutosaveTimer);lessonUndoHistory=null;lessonUndoKey='';liveMonitorOpen=false;
   data=structuredClone(original);data.lessons[0].sections=[{id:'qa-intro',title:'Introduction',activities:[{...activity,id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'},{type:'text',id:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',content:'Second activity'}]}];
   data.lessons[0].classIds=['qa-class'];openLessonEditor(data.lessons[0],'qa-intro',0);return pageContent;
 };
 await run('Lesson cover can be uploaded, replaced and removed independently of the exercises',async()=>{
   reset();exitLessonWorkspace();
   const lesson=data.lessons[0], previousActivities=JSON.stringify(lesson.sections);
   lesson.classIds=[];
   const originalUser=currentUser,originalAccess=workspaceAccess,originalApi=window.teacherWorkspaceApi,originalClient=window.supabaseClient;
   const urls=[],images=[];
   const canvas=document.createElement('canvas');canvas.width=160;canvas.height=90;
   const ctx=canvas.getContext('2d');
   async function selectFile(color) {
     ctx.fillStyle=color;ctx.fillRect(0,0,160,90);ctx.fillStyle='white';ctx.fillRect(15,15,32,32);
     const blob=await new Promise(resolve=>canvas.toBlob(resolve));
     const files=new DataTransfer();files.items.add(new File([blob],'cover.png',{type:'image/png'}));
     const form=modalCard.querySelector('#lessonCoverForm');form.elements.cover.files=files.files;form.requestSubmit();
     const deadline=performance.now()+4000;
     while(form.isConnected&&!form.querySelector('[data-lesson-cover-status]').textContent&&performance.now()<deadline)await new Promise(requestAnimationFrame);
     assert(!form.isConnected,'Cover did not save: '+form.querySelector('[data-lesson-cover-status]').textContent);
   }
   const open=()=>pageContent.querySelector('[data-action="lesson-cover"]').click();
   const thumb=()=>pageContent.querySelector('.course-lesson-row .lesson-cover');
   try {
     currentUser={id:'qa-teacher'};workspaceAccess={...workspaceAccess,permissions:{...workspaceAccess.permissions,edit_lessons:true,view_assign_lessons:true}};
     window.supabaseClient={storage:{from:bucket=>({
       upload:async(path,blob)=>{assert(bucket==='lesson-images'&&blob.size>100,'Expected image upload');urls.push(URL.createObjectURL(blob));return {};},
       getPublicUrl:()=>({data:{publicUrl:urls.at(-1)}})
     })}};
     window.teacherWorkspaceApi={setLessonCover:async(_,id,url,expected)=>{
       assert(id===lesson.id&&expected===(lesson.coverUrl||''),'Wrong target or previous cover');images.push(url);return url;
     }};
     render();
     assert(!thumb()&&pageContent.querySelector('.course-lesson-row .lesson-symbol svg'),'Default icon missing');
     open();assert(modalCard.scrollWidth<=modalCard.clientWidth+1,'Cover dialog overflows');await selectFile('#168653');
     const firstCover=thumb();
     firstCover.scrollIntoView({block:'nearest',behavior:'instant'});
     const loadDeadline=performance.now()+4000;
     while(!firstCover.complete&&performance.now()<loadDeadline)await new Promise(requestAnimationFrame);
     assert(firstCover.naturalWidth>0&&firstCover.src===images[0]&&firstCover.width===firstCover.height,'First cover does not fit the row');
     assert(document.documentElement.scrollWidth<=document.documentElement.clientWidth+1,'Cover action overflows');
     open();assert(modalCard.querySelector('.lesson-cover').src===images[0],'Previously saved cover missing in dialog');
     await selectFile('#1465a5');assert(images[1]!==images[0]&&thumb().src===images[1],'Cover was not replaced');
     openLessonPreview(lesson.id);assert(pageContent.querySelector('.lesson-cover-heading .lesson-cover')?.src===images[1],'Cover missing in the teacher lesson');
     exitLessonWorkspace();open();modalCard.querySelector('[data-remove-lesson-cover]').click();
     await new Promise(requestAnimationFrame);
     assert(images[2]===''&&!thumb()&&pageContent.querySelector('.course-lesson-row .lesson-symbol svg'),'Removing the cover did not restore the icon');
     assert(JSON.stringify(lesson.sections)===previousActivities,'Cover changed lesson content');
     workspaceAccess.permissions.edit_lessons=false;render();
     assert(!pageContent.querySelector('[data-action="lesson-cover"]'),'A teacher without edit access can change the cover');
   } finally {
     closeModal();urls.forEach(url=>URL.revokeObjectURL(url));
     currentUser=originalUser;workspaceAccess=originalAccess;window.teacherWorkspaceApi=originalApi;window.supabaseClient=originalClient;
   }
 });
 await run('Lesson sections and homework are directly reachable from the same panel in both modes',()=>{
   reset();
   const lesson=data.lessons[0];
   lesson.sections.push({id:'qa-next',title:'Next section',activities:[{type:'text',content:'Second section content'}]});
   openLessonPreview(lesson.id);
   for(const mode of ['preview','edit']){
     pageContent.querySelector(`[data-workspace-mode="${mode}"]`).click();
     const panel=pageContent.querySelector('.lesson-sections-panel'),main=pageContent.querySelector('.lesson-workspace-main');
     const p=panel.getBoundingClientRect(),m=main.getBoundingClientRect();
     assert(panel.closest('.lesson-workspace-rail')&&p.width>0&&p.height>0,'Sections not visible');
     assert(innerWidth<=700?p.bottom<=m.top:p.left>=m.right,'Sections not in the expected position');
     assert(!pageContent.querySelector('[data-tools-sections]'),'Duplicate sections button');
     pageContent.querySelector('[data-select-section="qa-next"]').click();
     assert(pageContent.querySelector('[aria-current="location"]')?.dataset.selectSection==='qa-next','Selected section not marked');
     assert(pageContent.querySelector('.lesson-workspace-main').textContent.includes('Second section content'),'Section did not render');
     pageContent.querySelector('[data-select-section="qa-homework"]').click();
     assert(lessonWorkspaceTab==='homework'&&pageContent.querySelector('[aria-current="location"]')?.dataset.selectSection==='qa-homework','Homework not reachable');
     assert(pageContent.querySelector('[data-select-section="qa-intro"]'),'Lesson navigation disappeared on homework');
   }
 });
 await run('Right rail stays in reach while the lesson scrolls',()=>{
   reset();
   openLessonPreview(data.lessons[0].id);
   const rail=pageContent.querySelector('.lesson-workspace-rail');
   const monitor=rail.querySelector('#lessonLiveAnswers'),toggle=rail.querySelector('[data-toggle-live-monitor]');
   if(innerWidth<=700){
     assert(toggle.getClientRects().length&&!monitor.getClientRects().length,'Phone answers disclosure has wrong default');
     toggle.click();
     assert(monitor.getClientRects().length&&toggle.getAttribute('aria-expanded')==='true','Phone answers did not open');
     toggle.focus();toggle.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
     assert(!monitor.getClientRects().length&&document.activeElement===toggle,'Escape did not close phone answers');
   }else{
     assert(monitor.getClientRects().length&&!toggle.getClientRects().length,'Desktop answers are not visible');
     pageContent.querySelector('.lesson-workspace-main').style.minHeight='210vh';
     window.scrollTo({top:450,behavior:'instant'});
     const topbar=document.querySelector('.topbar').getBoundingClientRect();
     const box=rail.getBoundingClientRect();
     assert(box.top>=topbar.bottom-1&&box.top<=topbar.bottom+20&&box.bottom<=innerHeight+1,`Sticky rail overlaps the header or loses controls: rail ${box.top}–${box.bottom}, header ${topbar.bottom}, window ${innerHeight}, scroll ${scrollY}`);
     window.scrollTo({top:0,behavior:'instant'});
   }
 });
 await run('Undo and redo restore a deleted activity',()=>{
   reset();pageContent.querySelector('[data-remove-block]').click();assert(draftSections[0].activities.length===1,'Not deleted');
   pageContent.querySelector('[data-tools-undo]').click();assert(draftSections[0].activities.length===2,'Undo failed');pageContent.querySelector('[data-tools-redo]').click();assert(draftSections[0].activities.length===1,'Redo failed');
 });
 await run('Opening a lesson shows its title, sections and every activity',()=>{
   reset();openLessonPreview(data.lessons[0].id);
   assert(window.scrollY===0,'Lesson skipped its heading');
   assert(!pageContent.querySelector('[data-tools-present]'),'Presentation control remains');
   const cards=[...pageContent.querySelectorAll('.lesson-preview-list > .preview-activity')];
   assert(cards.length===2&&cards.every(card=>card.getClientRects().length),'Some activities are hidden');
 });
 await run('The pencil on activity 21 edits only that photo and keeps its position',async()=>{
   reset();
   const lesson=data.lessons[0], photoUrl='https://example.invalid/workspace-photo.png';
   lesson.sections[0].activities=[
     ...Array.from({length:19},(_,index)=>({type:'text',content:'Activity '+(index+1)})),
     {type:'open-answer',prompt:'Keep the practice answer'},
     {type:'image',prompt:'Original photo',content:photoUrl},
     {type:'text',prompt:'Keep this last activity',content:'Last activity'}
   ];
   openLessonPreview(lesson.id);
   const list=pageContent.querySelector('.lesson-preview-list');
   const practice=list.querySelector('[data-preview-activity="19"] [data-open-answer]');
   practice.value='Unsaved practice answer';
   const pencil=list.querySelector('[data-edit-preview-block="20"]');
   pencil.scrollIntoView({block:'center',behavior:'instant'});
   const card=list.querySelector('[data-preview-activity="20"]');
   const position=card.getBoundingClientRect().top;
   const pencilBox=pencil.getBoundingClientRect(),cardBox=card.getBoundingClientRect();
   assert(pencilBox.width>=44&&pencilBox.left>cardBox.left+cardBox.width/2&&pencilBox.right<=cardBox.right,'Pencil does not fit on the top right');
   pencil.click();
   const editor=list.querySelector('[data-inline-block-editor][data-block-index="20"]');
   assert(editor&&lessonWorkspaceMode==='preview','Pencil did not open the block in place');
   assert(Math.abs(editor.getBoundingClientRect().top-position)<=2,'Page jumped when opening the editor');
   assert(list.querySelector('[data-open-answer]')===practice&&practice.value==='Unsaved practice answer','Another exercise changed');
   assert(editor.querySelector('[data-pick-image]'),'Photo upload missing');
   const updatePrompt=value=>{
     const prompt=list.querySelector('[data-inline-block-editor] [data-field="prompt"]');
     prompt.value=value;prompt.dispatchEvent(new Event('input',{bubbles:true}));
   };
   updatePrompt('Cancel this edit');
   editor.querySelector('[data-photo-interactive-toggle]').click();
   editor.querySelector('[data-cancel-inline-activity]').click();
   assert(lesson.sections[0].activities[20].prompt==='Original photo'&&!lesson.sections[0].activities[20].settings?.photoInteractive,'Cancel changed the lesson');
   const restoredPencil=list.querySelector('[data-edit-preview-block="20"]');
   assert(document.activeElement===restoredPencil,'Cancel did not return focus to the pencil');
   restoredPencil.click();
   updatePrompt('Edited photo');
   const photoPanel=list.querySelector('[data-inline-block-editor] [data-builder-preview]');
   const image=photoPanel.querySelector('img');
   image.src='wide.svg';await image.decode();
   const write=photoPanel.querySelector('[data-photo-tool="input"]');
   assert(write.getClientRects().length&&!list.querySelector('[data-photo-interactive-toggle]').checked,'Teacher writing is unavailable until student answers are enabled');
   write.click();
   const canvas=photoPanel.querySelector('canvas'),box=canvas.getBoundingClientRect();
   canvas.dispatchEvent(new PointerEvent('pointerdown',{button:0,clientX:box.left+box.width*.4,clientY:box.top+box.height*.5,pointerId:1}));
   const annotation=photoPanel.querySelector('[data-photo-field-answer]');
   annotation.value='Ahoj';annotation.dispatchEvent(new InputEvent('input',{bubbles:true}));
   list.querySelector('[data-photo-interactive-toggle]').click();
   list.querySelector('[data-save-inline-activity]').click();
   await new Promise(requestAnimationFrame);
   const updated=lesson.sections[0].activities[20];
   assert(updated.prompt==='Edited photo'&&updated.settings.photoInteractive&&updated.content===photoUrl,'Wrong photo content saved');
   assert(updated.settings.imageAnnotations[photoUrl][0].text==='Ahoj','Inline photo annotation was not saved');
   assert(!list.querySelector('[data-inline-block-editor]')&&list.querySelector('[data-preview-activity="20"] h3').textContent.includes('Edited photo'),'Saved photo did not reappear');
   const restored=list.querySelector('[data-preview-activity="20"]');
   const restoredBox=restored.getBoundingClientRect();
   const headerBottom=document.querySelector('.topbar').getBoundingClientRect().bottom;
   assert(restoredBox.top<innerHeight&&restoredBox.bottom>headerBottom,'Saved activity is outside the viewport');
   assert(document.activeElement===restored.querySelector('[data-edit-preview-block]'),'Saving did not return focus to the pencil');
   assert(practice.isConnected&&practice.value==='Unsaved practice answer','Saving recreated another activity');
 });
 await run('Inline homework edit keeps its draft after a failed save and can retry',async()=>{
   reset();
   const lesson=data.lessons[0];
   lesson.homeworkSections[0].activities=[{type:'multiple-choice',prompt:'Homework question',content:'[dom]\nauto'}];
   openLessonPreview(lesson.id);
   pageContent.querySelector('[data-select-section="qa-homework"]').click();
   pageContent.querySelector('[data-edit-preview-block="0"]').click();
   assert(pageContent.querySelector('[data-inline-block-editor] [data-visual-settings]'),'Graphical editor missing');
   pageContent.querySelector('[data-inline-block-editor] [data-add-question]').click();
   assert(pageContent.querySelectorAll('[data-inline-block-editor] .activity-question-editor-item').length===2,'Question did not get added in place');
   const prompt=pageContent.querySelector('[data-inline-block-editor] [data-field="prompt"]');
   prompt.value='Edited homework';prompt.dispatchEvent(new Event('input',{bubbles:true}));
   const write=persistWorkspaceChange;
   try {
     persistWorkspaceChange=async previous=>{data=previous;render();return false;};
     pageContent.querySelector('[data-save-inline-activity]').click();
     await new Promise(requestAnimationFrame);
     assert(pageContent.querySelector('[data-inline-block-editor] [data-field="prompt"]').value==='Edited homework','Failed save lost the draft');
     assert(!pageContent.querySelector('[data-save-inline-activity]').disabled,'Retry is disabled');
     assert(data.lessons[0].homeworkSections[0].activities[0].prompt==='Homework question','Failed write changed the stored lesson');
   } finally {persistWorkspaceChange=write;}
   pageContent.querySelector('[data-save-inline-activity]').click();
   await new Promise(requestAnimationFrame);
   const saved=data.lessons[0].homeworkSections[0].activities[0];
   assert(saved.prompt==='Edited homework'&&saved.questions.length===2,'Homework did not save on retry');
   assert(data.lessons[0].sections[0].activities[0].prompt==='Text','Homework edit changed the main section');
 });
 await run('The pencil resumes the correct card when the full editor already has a draft',()=>{
   reset();
   draftSections[0].activities[1].prompt='Existing draft';
   switchLessonWorkspaceMode('preview');
   pageContent.querySelector('[data-edit-preview-block="1"]').click();
   const editor=pageContent.querySelector('#activityBlocks [data-block-index="1"].is-expanded');
   assert(editor&&editor.querySelector('[data-field="prompt"]').value==='Existing draft','Existing editor draft was discarded or wrong card expanded');
 });
 await run('Readiness explains the problem and opens its block',()=>{
   reset({type:'audio',content:''});pageContent.querySelector('[data-tools-validate]').click();assert(modalCard.querySelector('[data-readiness-go]'),'No issue link');modalCard.querySelector('[data-readiness-go]').click();assert(modalBackdrop.hidden,'Issue dialog still open');assert(pageContent.querySelector('.builder-block.is-expanded'),'Problem not expanded');
 });
 for(const type of ['multiple-choice','match','vocabulary','flashcards','columns','order-items'])await run('Graphical rows '+type,()=>{
   reset({type,content:'',settings:{}});const panel=pageContent.querySelector('[data-visual-settings]');assert(panel,'No settings panel');
   [...panel.querySelectorAll('button')].find(button=>/Добавить|Add row/.test(button.textContent))?.click();
   const row=panel.querySelector('.visual-setting-row');assert(row,'No row');const inputs=[...row.querySelectorAll('input')].filter(input=>input.type!=='checkbox');
   inputs[0].value='dom';inputs[0].dispatchEvent(new Event('input',{bubbles:true}));if(inputs[1]){inputs[1].value='house';inputs[1].dispatchEvent(new Event('input',{bubbles:true}));}
   const check=row.querySelector('[type="checkbox"]');if(check){check.checked=true;check.dispatchEvent(new Event('change',{bubbles:true}));}
   assert(JSON.stringify(draftSections[0].activities[0]).includes('dom'),'Change not stored');assert(pageContent.querySelector('[data-tools-undo]')?.disabled===false,'Graphical edit missing from history');
   while(panel.querySelector('.row-remove'))panel.querySelector('.row-remove').click();assert(!panel.querySelector('.visual-setting-row'),'Row not removed');
 });
 await run('Image markers can be added and edited without JSON',()=>{
   reset({type:'interactive-image',content:new URL('wide.svg',document.baseURI).href,settings:{}});
   const panel=pageContent.querySelector('[data-visual-settings]');[...panel.querySelectorAll('button')].find(b=>/Добавить|Add row/.test(b.textContent)).click();
   const input=panel.querySelector('.visual-setting-row input');input.value='dom';input.dispatchEvent(new Event('input',{bubbles:true}));assert(draftSections[0].activities[0].settings.hotspots[0].word==='dom','Marker not stored');
 });
 await run('Realtime updates keep lesson, input, media and scroll DOM intact',()=>{
   reset({type:'open-answer',prompt:'Answer',content:'Describe your day'});switchLessonWorkspaceMode('preview');
   monitorClassId='qa-class';selectedLiveStudentId='student-0';render();
   const workspace=pageContent.querySelector('.lesson-workspace'),panel=pageContent.querySelector('[data-live-progress-index]');assert(panel,'No live answer panel');
   const input=panel.querySelector('[data-live-review-feedback]');input.closest('details').open=true;input.value='Unsaved review';input.focus({preventScroll:true});
   const audio=document.createElement('audio');panel.querySelector('[data-recording-player]').append(audio);
   const activity=data.lessons[0].sections[0].activities[0],key=activityProgressKey(activity,0);
   liveProgressRows.set('student-0',{student_id:'student-0',class_id:'qa-class',lesson_id:data.lessons[0].id,answers:{[key]:{response:'New student answer',draft:true}}});
   scrollTo({top:150,behavior:'instant'});
   const y=window.scrollY;refreshLiveProgressView();assert(pageContent.querySelector('.lesson-workspace')===workspace,'Workspace replaced');assert(panel.querySelector('[data-live-review-feedback]')===input&&input.value==='Unsaved review','Review replaced');assert(document.activeElement===input,'Focus lost');assert(panel.querySelector('audio')===audio,'Audio replaced');assert(Math.abs(window.scrollY-y)<=1,'Scroll changed '+y+' → '+window.scrollY);
   const response=panel.closest('[data-preview-type]').querySelector('[data-open-answer]');
   assert(response.value==='New student answer'&&response.readOnly&&!panel.querySelector('.live-answer-response'),'Live response is not in the original field');
 });
 await run('Grouped realtime answers retain stable block and question identity',()=>{
   reset({type:'multiple-choice',content:'',questions:[{id:'first',content:'[dom]\nškola',answer:'dom'}]});switchLessonWorkspaceMode('preview');monitorClassId='qa-class';selectedLiveStudentId='student-0';render();
   const activity=data.lessons[0].sections[0].activities[0];const qid=activityQuestionProgressId(activity.questions[0],0,activity.questions);const key=`${activityProgressKey(activity,0)}.q${qid}`;
   liveProgressRows.set('student-0',{student_id:'student-0',class_id:'qa-class',lesson_id:data.lessons[0].id,answers:{[key]:{response:'dom',correct:true,draft:false}}});refreshLiveProgressView();
   const panel=pageContent.querySelector('[data-live-question-id]'),question=panel.closest('[data-question-index]');
   assert(question.querySelector('input:checked')?.value==='dom','Grouped answer missing from its option');
   assert(question.querySelector('.preview-solution').textContent.includes('dom')&&panel.classList.contains('is-correct'),'Grouped grade or solution missing');
 });
 await run('A/B subquestion prompts fit above the options and incomplete questions show guidance',()=>{
   const prompt='Kedy má Lucia párty? Ktorá z uvedených možností je správna podľa dlhšieho textu?';
   reset({type:'multiple-choice',prompt:'Vyber správnu odpoveď (A/B)',questions:[
     {prompt,content:'[Zajtra]\nBudúci týždeň po skončení vyučovania.'},
     {prompt:'Kedy má Lucia párty?',content:'Kedy má Lucia párty?'},
     {prompt:'',content:''}
   ]});
   const lesson=data.lessons[0],section=lesson.sections[0];
   section.activities.unshift(...Array.from({length:11},()=>({type:'text',content:'Reading'})));
   openLessonPreview(lesson.id);
   const rows=pageContent.querySelectorAll('.preview-question-activity'),row=rows[0];
   const question=row.querySelector('.preview-q-prompt'),badge=row.querySelector('.preview-q-badge'),options=row.querySelector('.preview-options');
   const q=question.getBoundingClientRect(),b=badge.getBoundingClientRect(),o=options.getBoundingClientRect();
   assert(badge.textContent==='12.1'&&q.left>b.right&&q.width>80&&o.top>=q.bottom,'Prompt overlaps the badge or options');
   assert(options.querySelectorAll('input').length===2&&o.right<=row.getBoundingClientRect().right+1,'A/B options do not fit');
   for(const incomplete of [...rows].slice(1))assert(incomplete.querySelector('.preview-choice-empty')&&!incomplete.querySelector('input'),'Incomplete question shows a fake option or an empty row');
 });
 await run('Legacy DOPLŇTE shows correct and saved answers in their own gaps',()=>{
   const heading='[highlight=#11e83c][color=#34724d]**Dobrý, voláš, Dobrý**[/color][/highlight]';
   reset({type:'fill-blank',prompt:'DOPLŇTE.',content:heading+'\n🔹 **Dialóg 1**\n**MÁRIA:** [Dobrý] deň.\n**ZUZANA:** Ako sa [voláš]? [Dobrý] večer.'});
   const lesson=data.lessons[0],activity=lesson.sections[0].activities[0];
   openLessonPreview(lesson.id);monitorClassId='qa-class';selectedLiveStudentId='student-0';render();
   const card=pageContent.querySelector('[data-preview-activity="0"]');
   const fields=[...card.querySelectorAll('[data-answer-index]')];
   assert(!card.querySelector('.gap-word-bank')&&!card.textContent.includes('Dobrý, voláš, Dobrý'),'The duplicate list is still at the top');
   assert(fields.length===3&&fields.map(field=>field.nextElementSibling.textContent.trim().split(' ').at(-1)).join('/')==='Dobrý/voláš/Dobrý','Solutions are out of order or detached from their gap');
   liveProgressRows.set('student-0',{
     student_id:'student-0',class_id:'qa-class',lesson_id:lesson.id,
     answers:{[activityProgressKey(activity,0)]:{response:['Dobrý','','Dobrý'],draft:true}}
   });
   refreshLiveProgressView();
   assert(fields.every(field=>field.readOnly)&&fields.map(field=>field.value).join('/')==='Dobrý//Dobrý','Restored draft is missing from its original fields');
   card.querySelector('[data-edit-preview-block]').click();
   assert(pageContent.querySelector('[data-inline-block-editor] [data-picture-bank]').checked,'Editor does not reflect the learner word bank');
   assert(pageContent.querySelector('[data-inline-block-editor] textarea[data-field="content"]').value.startsWith(heading),'Opening the editor rewrote the lesson');
 });
 await run('Switching students fills the original exercise controls without rebuilding the lesson',()=>{
   reset();
   const lesson=data.lessons[0],group=data.classes[0];
   group.students=['first learner','second learner','third learner'];
   const activities=[
     {type:'fill-blank',content:'Ja [som / bývam] [doma].',settings:{useWordBank:true,wordBank:['bývam','tam']}},
     {type:'table',content:'A | B\n[dom] | [škola]',settings:{cellOptions:{1:['škola','trieda']}}},
     {type:'one-of-many',content:'Ja [som/si] [tu/tam].'},
     {type:'drag-words',content:'Dobrý deň'},
     {type:'order-items',content:'One\nTwo'},
     {type:'match',content:'dom = house\nškola = school'},
     {type:'columns',content:'Nouns: dom\nVerbs: ísť'},
     {type:'find-error',content:'Ja [byvať/bývam] tu.'},
     {type:'open-answer',content:'Write',answer:'Ahoj'}
   ].map(activity=>({...activity,id:crypto.randomUUID()}));
   lesson.sections[0].activities=activities;
   openLessonPreview(lesson.id);selectedLiveStudentId='student-0';
   const responses=[
     [['som','doma'],['dom','škola'],['som','tu'],['Dobrý','deň'],['One','Two'],['house','school'],['Nouns','Verbs'],{index:1,correction:'bývam'},{text:'First text',attachments:['https://example.test/answer.txt']}],
     [['bývam',''],['auto','trieda'],['si','tam'],['deň'],['Two','One'],['school','house'],['Verbs','Nouns'],{index:1,correction:'býva'},{text:'Second text',attachments:[]}]
   ];
   responses.forEach((list,studentIndex)=>liveProgressRows.set('student-'+studentIndex,{
     student_id:'student-'+studentIndex,class_id:group.id,lesson_id:lesson.id,
     answers:Object.fromEntries(list.map((response,index)=>[activityProgressKey(activities[index],index),{response,correct:studentIndex===0,blankResults:[true,studentIndex===0]}]))
   }));
   render();
   const workspace=pageContent.querySelector('.lesson-workspace');
   const card=index=>workspace.querySelector(`[data-preview-activity="${index}"]`);
   const fill=card(0).querySelector('[data-answer-index="0"]'),table=card(1).querySelector('[data-table-answer-index="0"]');
   const pick=card(2).querySelector('[data-inline-choice]'),field=card(8).querySelector('[data-open-answer]');
   const review=card(8).querySelector('[data-live-review-feedback]');review.value='Unsaved first review';
   assert(fill.value==='som'&&fill.readOnly&&table.value==='dom'&&pick.value==='som','The first learner was not shown in the fields');
   const tokens=[...card(0).querySelectorAll('[data-gap-word]')];
   const usedWords=()=>tokens.filter(token=>token.hasAttribute('data-gap-used')).map(token=>token.dataset.gapWord).sort().join('/');
   assert(tokens.every(token=>token.disabled)&&usedWords()==='doma/som','Teacher word bank does not distinguish the placed words');
   assert(fill.nextElementSibling.textContent.includes('som / bývam')&&table.nextElementSibling.textContent.includes('dom'),'Cell solutions are missing');
   assert(card(8).querySelector('.preview-solution').textContent.includes('Ahoj')&&card(8).querySelector('.live-answer-attachments a'),'Open solution or attachment missing');
   const toggle=workspace.querySelector('[data-toggle-live-monitor]');
   if(toggle.getClientRects().length&&toggle.getAttribute('aria-expanded')==='false')toggle.click();
   const button=workspace.querySelector('[data-live-student-id="student-1"]');
   scrollTo({top:120,behavior:'instant'});
   const position=scrollY;button.focus({preventScroll:true});button.click();
   assert(workspace.isConnected,'Switching rebuilt the workspace');
   assert(document.activeElement===button,'Switching lost focus');
   assert(Math.abs(scrollY-position)<=1,'Switching scrolled '+position+' → '+scrollY);
   assert(fill.value==='bývam'&&card(0).querySelector('[data-answer-index="1"]').value==='','A partially answered exercise retained a previous answer');
   assert(usedWords()==='bývam','Word bank retained the previous learner’s selection');
   assert(table.value==='auto'&&card(1).querySelector('[data-table-answer-index="1"]').value==='trieda','Table values were not switched');
   assert(pick.value==='si'&&pick.disabled,'Dropdown value was not switched');
   assert(card(3).querySelector('[data-dropzone] .preview-word').textContent==='deň','Word answer was not moved into its slot');
   assert(card(4).querySelector('[data-order-list] li').textContent.trim().startsWith('Two'),'Order answer was not restored');
   assert(card(5).querySelector('select').selectedOptions[0].textContent==='school','Matching answer was not switched');
   assert(card(6).querySelector('.sorting-category .sorting-chip')?.textContent.includes('ísť'),'Category answer was not switched');
   assert(card(7).querySelector('[data-find-input]')?.value==='býva'&&card(7).querySelector('[data-find-input]').readOnly,'Error correction missing from its field');
   assert(field.value==='Second text'&&!card(8).querySelector('.live-answer-attachments'),'Written response or attachment remained from the first learner');
   assert(card(8).querySelector('[data-live-review-feedback]').value===''&&card(8).querySelector('[data-save-live-review]').dataset.reviewStudentId==='student-1','Review is still associated with the previous learner');
   assert(workspace.querySelector('[data-reset-lesson-progress]').dataset.resetLessonProgress==='student-1','Reset targets the wrong learner');
   assert(!workspace.querySelector('.live-answer-response'),'An answer is duplicated in a separate panel');
   workspace.querySelector('[data-live-student-id="student-2"]').click();
   assert(!fill.value&&!table.value&&!pick.value&&!field.value&&!card(7).querySelector('[data-find-input]'),'Unanswered exercises still show another learner’s answer');
   card(0).querySelector('[data-edit-preview-block]').click();
   const edit=workspace.querySelector('[data-inline-block-editor] [data-field="prompt"]');
   edit.value='Unsaved lesson instruction';edit.dispatchEvent(new Event('input',{bubbles:true}));
   button.click();
   assert(edit.isConnected&&edit.value==='Unsaved lesson instruction'&&table.value==='auto','Switching interrupted inline editing or stopped updating other exercises');
   assert(document.documentElement.scrollWidth<=document.documentElement.clientWidth+1,'Solutions widen the lesson');
 });
 await run('Graphical choices survive explicit lesson save and reopening',async()=>{
   reset({type:'multiple-choice',content:'[dom]\nškola',answer:'dom'});const panel=pageContent.querySelector('[data-visual-settings]'),input=panel.querySelector('.visual-setting-row input:not([type=checkbox])');input.value='auto';input.dispatchEvent(new Event('input',{bubbles:true}));
   const form=pageContent.querySelector('#lessonForm');await saveLesson({preventDefault(){},currentTarget:form});const saved=data.lessons[0];assert(saved.sections[0].activities[0].content.includes('auto'),'Saved choice missing');openLessonEditor(saved,'qa-intro',0);assert(pageContent.querySelector('[data-visual-settings] .visual-setting-row input:not([type=checkbox])').value==='auto','Saved choice not restored');
 });
 await run('No horizontal overflow or controls outside viewport',()=>{
   reset();const width=document.documentElement.clientWidth;assert(document.documentElement.scrollWidth<=width+1,'Document overflows '+document.documentElement.scrollWidth+'/'+width);
   const controls=[...pageContent.querySelectorAll('.lesson-tools button,.visual-setting-row input,.rich-toolbar-options button')].filter(el=>el.getBoundingClientRect().width);
   assert(controls.every(el=>{const rect=el.getBoundingClientRect();return rect.left>=-1&&rect.right<=width+1;}),'Control outside viewport');
 });
 clearTimeout(lessonDraftAutosaveTimer);return results;
};
