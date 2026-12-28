(async function () {
 const out=document.getElementById('qa-log'); const results=[];
 const assert=(condition,message)=>{if(!condition)throw Error(message);};
 const original=structuredClone(data);
 const run=async(name,fn)=>{try{await fn();results.push('PASS '+name);}catch(e){results.push('FAIL '+name+' — '+e.message);}out.textContent=results.join('\n');};
 const reset=()=>{data=structuredClone(original);openLessonEditor(data.lessons[0], 'qa-intro',0);return pageContent.querySelector('.builder-block');};
 await run('Пустые места для букв и возврат плитки',()=>{
 const host=document.createElement('div');host.innerHTML=renderPreviewActivity({type:'drag-words',content:'a á a',answer:'a / á / a'},0);document.body.append(host);
 try {bindLessonPreviewActions(host);assert(!host.querySelector('.preview-answer-ghost'),'Показан правильный ответ');assert(host.querySelectorAll('.sequence-slot').length===3,'Нет мест для букв');const tile=host.querySelector('.preview-word');tile.click();assert(host.querySelectorAll('.sequence-slot').length===2,'Место не заполнено');tile.click();assert(host.querySelectorAll('.sequence-slot').length===3,'Место не восстановилось');}finally{host.remove();}
 });
 const studentsPage=async(role,fn)=>{
 const before={access:workspaceAccess,user:currentUser,data,view:activeView,filter:studentFilter,sort:studentSort,query:searchQuery,api:window.teacherWorkspaceApi};const calls=[];
 try{
  workspaceAccess={...workspaceAccess,role,permissions:{...workspaceAccess.permissions,manage_classes_students:true}};currentUser={id:'t1',email:'teacher@example.test',user_metadata:{first_name:'Teacher'}};
  const soon=new Date(Date.now()+864e5).toISOString(),group=(id,name,classScope,studentRecords)=>({id,name,course:'A1',classScope,teacherId:'t1',teacherName:'Teacher',studentRecords,students:studentRecords.map(r=>r.display_name)});
  data={...data,classes:[group('school','School class','school',[{id:'r1',display_name:'Anna',linked_user_id:'u1'},{id:'r2',display_name:'Nikita',linked_user_id:null}]),group('private','Private class','private',[{id:'r3',display_name:'Boris',linked_user_id:'u2'}])],
   studentDirectory:[{id:'u1',display_name:'Anna',student_scope:'school',email:'anna@example.test',registered:true,created_at:'2026-12-01T10:00:00Z'},{id:'u2',display_name:'Boris',student_scope:'school',email:'boris@example.test',registered:true,created_at:'2026-12-03T10:00:00Z'},{id:'u3',display_name:'Vera',student_scope:'school',email:'vera@example.test',registered:false,created_at:'2026-12-02T10:00:00Z'}],
   studentInvites:[{id:'i1',display_name:'Gleb',student_scope:'private',created_at:'2026-12-04T10:00:00Z',expires_at:soon}]};
  data.lessons.forEach(lesson=>{lesson.classIds=['school'];});const loaded=structuredClone(data);
  window.teacherWorkspaceApi={loadWorkspace:async()=>({data:structuredClone(loaded)}),listExistingStudents:async()=>[{id:'u3',displayName:'Vera',email:'vera@example.test'}],loadStudentProgress:async(client,ids)=>{calls.push(['progress',ids]);return[{student_id:'r1',lesson_id:data.lessons[0].id,completed_at:'2026-12-05T10:00:00Z'}];},
   inviteStudent:async(client,details)=>{calls.push(['invite',details]);return{link:'https://school.example/join.html#'+'a'.repeat(64),expiresAt:soon};},addExistingStudent:async(client,classId,id)=>{calls.push(['existing',classId,id]);},cancelStudentInvite:async(client,id)=>{calls.push(['cancel',id]);}};
  activeView='students';studentFilter='all';studentSort='name';searchQuery='';render();
  await fn({calls,names:()=>[...pageContent.querySelectorAll('.student-name')].map(el=>el.textContent).join(),press:selector=>{const el=document.querySelector(selector);assert(el,'Нет '+selector);el.click();},wait:()=>new Promise(r=>setTimeout(r,20)),
   set:(name,value)=>{const field=modalCard.querySelector('form').elements[name];field.value=value;(field.length&&!field.options?field[0]:field).dispatchEvent(new Event('change',{bubbles:true}));}});
 }finally{closeModal();workspaceAccess=before.access;currentUser=before.user;data=before.data;activeView=before.view;studentFilter=before.filter;studentSort=before.sort;searchQuery=before.query;window.teacherWorkspaceApi=before.api;}
 };
 await run('Ученики делятся на школьных, личных и без класса',()=>studentsPage('teacher',async({names,press})=>{
  assert(names()==='Anna,Boris,Gleb,Nikita,Vera','Все: '+names());
  press('[data-action="student-filter"][data-id="school"]');assert(names()==='Anna,Nikita,Vera','Школьные: '+names());
  press('[data-action="student-filter"][data-id="private"]');assert(names()==='Boris,Gleb','Личные: '+names());
  press('[data-action="student-filter"][data-id="none"]');assert(names()==='Gleb,Vera','Без класса: '+names());
  press('[data-action="student-filter"][data-id="all"]');const sort=pageContent.querySelector('[data-student-sort]');sort.value='date';sort.dispatchEvent(new Event('change',{bubbles:true}));assert(names().startsWith('Gleb,Boris,Vera,Anna'),'Новые: '+names());
 }));
 await run('Директору не предлагают личных учеников и личные отметки',()=>studentsPage('director',async({press})=>{
  assert(!pageContent.querySelector('[data-id="private"]')&&!pageContent.querySelector('[data-id="school"]'),'Лишние вкладки');press('[data-action="add-student"]');assert(!modalCard.querySelector('[name="scope"]')&&!modalCard.querySelector('[name="teacherId"]'),'Директор может выбрать личного ученика');
 }));
 await run('Ученика добавляют из раздела «Ученики» ссылкой и письмом',()=>studentsPage('teacher',async({calls,press,wait,set})=>{
  press('[data-action="add-student"]');const form=modalCard.querySelector('form'),send=()=>form.requestSubmit(),error=()=>modalCard.querySelector('[data-student-error]').textContent;
  assert(form.querySelector('[data-email-field]').hidden,'Почта видна для ссылки');send();assert(error(),'Пустое имя принято');
  form.elements.displayName.value='Dana';send();assert(error()&&!calls.length,'Не спросили, чей ученик');
  set('scope','private');assert(!form.querySelector('[data-personal-hint]').hidden,'Нет пояснения о директоре');send();await wait();
  assert(calls[0][1].method==='link'&&calls[0][1].scope==='private'&&!calls[0][1].classId,'Неверный запрос: '+JSON.stringify(calls[0]));
  assert(modalCard.querySelector('.student-link input').value.includes('/join.html#'),'Ссылка не показана');
  openStudentInvite();const second=modalCard.querySelector('form');second.elements.displayName.value='Dana';set('classId','school');assert(second.querySelector('[data-owner-field]').hidden,'Принадлежность решает класс');
  second.querySelector('[value="email"]').click();assert(!second.querySelector('[data-email-field]').hidden,'Нет поля почты');second.elements.email.value='wrong';second.requestSubmit();assert(calls.length===1,'Неверная почта отправлена');
  second.elements.email.value='Dana@Example.test';second.requestSubmit();await wait();assert(calls[1][1].email==='dana@example.test'&&calls[1][1].classId==='school'&&modalBackdrop.hidden,'Письмо: '+JSON.stringify(calls[1]));
 }));
 await run('Имя без аккаунта получает доступ в своём классе',()=>studentsPage('teacher',async({calls,press,wait})=>{
  press('[data-action="student-access"][data-id="row:r2"]');const form=modalCard.querySelector('form');assert(form.elements.displayName.value==='Nikita'&&form.elements.displayName.readOnly,'Имя не подставлено');form.requestSubmit();await wait();
  assert(calls[0][1].rosterId==='r2'&&calls[0][1].classId==='school','Не та строка: '+JSON.stringify(calls[0]));
 }));
 await run('Карточка ученика показывает данные, классы и прогресс',()=>studentsPage('teacher',async({calls,press,wait})=>{
  press('[data-open-student="u1"]');await wait();assert(modalCard.textContent.includes('anna@example.test')&&calls[0][1].join()==='r1','Нет данных');
  assert(modalCard.querySelector('progress').value===1&&modalCard.querySelector('.lessonDone'),'Нет прогресса');assert(!modalCard.querySelector('.student-access'),'Доступ уже есть');
  modalCard.querySelector('[data-free-class]').value='private';press('[data-join-class]');await wait();assert(calls.some(c=>c.join()==='existing,private,u1'),'Не добавлен в класс');
  press('[data-profile-class="school"]');assert(modalBackdrop.hidden&&activeView==='lessons'&&activeClassFilter==='school','Класс не открылся');activeClassFilter='';
  openStudentProfile('invite:i1');press('[data-cancel-invite]');await wait();assert(calls.at(-1).join()==='cancel,i1','Приглашение не отменено');
  openStudentProfile('u3');press('[data-access="email"]');await wait();assert(calls.at(-1)[1].studentUserId==='u3'&&calls.at(-1)[1].method==='email','Письмо не повторено');
 }));
 await run('В окне класса больше нельзя записать ученика только по имени',()=>studentsPage('teacher',async()=>{
  openClassEditor();assert(!modalCard.querySelector('[name="students"]'),'Осталось поле имён');openClassEditor(data.classes[0]);assert(!modalCard.querySelector('#addClassStudent')&&modalCard.querySelectorAll('[data-student-row]').length===2,'Редактор класса');
 }));
 await run('Администратор открывает принадлежность ученика из карточки',()=>studentsPage('admin',async({press})=>{
  openStudentProfile('u1');press('[data-profile-scope]');const form=modalCard.querySelector('#studentScopeForm');assert(!modalBackdrop.hidden&&form,'Окно не открылось');assert(form.elements.teacher.disabled,'Преподаватель доступен для школьного ученика');
  form.elements.scope.value='private';form.elements.scope.dispatchEvent(new Event('change',{bubbles:true}));assert(!form.elements.teacher.disabled,'Нет выбора преподавателя');assert([...form.elements.teacher.options].some(option=>option.value==='t1'),'Нет преподавателя');
  modalCard.querySelector('[data-close]').click();assert(modalBackdrop.hidden,'Окно не закрылось');
 }));
 await run('Перестановка уроков и открытие загрузки обложки',async()=>{
 const before={data,client:window.supabaseClient,view:activeView,unit:selectedLessonUnit,filter:activeClassFilter,query:searchQuery};const calls=[];
 try{reset();const first=structuredClone(data.lessons[0]),second={...structuredClone(first),id:'qa-second',title:'Second'};first.unit=second.unit='A1';data.lessons=[first,second];data.categoryPresentation={A1:{lesson_order:[first.id,second.id]}};window.supabaseClient={rpc:async(name,payload)=>{calls.push({name,payload});return{error:null};}};
 lessonWorkspaceMode='';activeView='lessons';selectedLessonUnit='A1';activeClassFilter='';searchQuery='';render();
 pageContent.querySelector('[data-lesson-step="1"]').click();await new Promise(r=>setTimeout(r,0));assert(calls[0]?.name==='set_category_order','Порядок не отправлен');assert(pageContent.querySelector('[data-sort-lesson]').dataset.sortLesson==='qa-second','Порядок не изменился');
 pageContent.querySelector('[data-category-cover]').click();assert(modalCard.querySelector('input[type="file"]'),'Нет загрузки обложки');closeModal();
 }finally{closeModal();data=before.data;window.supabaseClient=before.client;activeView=before.view;selectedLessonUnit=before.unit;activeClassFilter=before.filter;searchQuery=before.query;}
 });
 await run('Глазик заметки работает из урока без редактора',async()=>{
 const before={data,client:window.supabaseClient};try{reset();const lesson=data.lessons[0],block={id:'00000000-0000-4000-8000-000000000701',type:'text',content:'LIVE NOTE',settings:{note:true}};lesson.sections[0].activities=[block];lesson.note_visibility={};
 window.supabaseClient={rpc:async(name,payload)=>{assert(name==='set_note_visibility','Неверный запрос');assert(payload.target_block===block.id,'Не та заметка');return{data:{[block.id]:false},error:null};}};
 openLessonPreview(lesson.id);const eye=pageContent.querySelector('[data-note-visibility]');assert(eye,'Нет глазика в уроке');const summary=eye.closest('summary');assert(summary,'Глазик вне заголовка заметки');const er=eye.getBoundingClientRect(),sr=summary.getBoundingClientRect();assert(er.top>=sr.top-1&&er.bottom<=sr.bottom+1&&er.right<=sr.right+1,'Глазик съехал за заголовок');eye.click();await new Promise(r=>setTimeout(r,0));assert(pageContent.querySelector('[data-note-visibility]').getAttribute('aria-pressed')==='false','Заметка не скрылась');assert(pageContent.textContent.includes('LIVE NOTE'),'Заметка пропала у учителя');
 }finally{data=before.data;window.supabaseClient=before.client;}
 });
 await run('Директор управляет школой без личных классов и полномочий администратора',()=>{
 const before={access:workspaceAccess,user:currentUser,data,view:activeView,archive:classArchiveView};
 try{reset();workspaceAccess={...workspaceAccess,role:'director',permissions:{...workspaceAccess.permissions,manage_classes_students:true,view_assign_lessons:true,edit_lessons:true,view_classes_students:true,manage_teachers:false}};currentUser={id:'qa-director',email:'director@example.test'};activeView='classes';classArchiveView=false;lessonWorkspaceMode='';render();
 assert(pageContent.querySelector('[data-action="new-class"]'),'Нет создания школьного класса');assert(pageContent.querySelector('[data-action="invite-student"]'),'Нет добавления ученика');assert(pageContent.querySelector('[data-action="edit-class"]'),'Нет редактирования класса');
 openClassEditor();const scope=modalCard.querySelector('[name="classScope"]');assert(scope.disabled&&scope.value==='school','Директор может создавать личные классы');closeModal();
 activeView='students';render();assert(!pageContent.querySelector('[data-action="student-scope-edit"]'),'Доступна смена принадлежности ученика');assert(!pageContent.querySelector('[data-action="student-scope-view"][data-id="private"]'),'Доступна вкладка личных учеников');
 }finally{closeModal();workspaceAccess=before.access;currentUser=before.user;data=before.data;activeView=before.view;classArchiveView=before.archive;}
 });
 await run('Предложения автоматически образуют пункты 3.1 и 3.2 без смайлов в плитках',()=>{
 const block={type:'drag-words',prompt:'Перетащить слова',content:'😊 Nech sa páči!\n📌 Dobrý deň.'};
 const host=document.createElement('div');host.innerHTML=renderPreviewActivity(block,2);document.body.append(host);
 try{assert(host.querySelectorAll('.preview-question-activity').length===2,'Нет двух пунктов');assert(host.textContent.includes('3.1')&&host.textContent.includes('3.2'),'Нет нумерации');assert(![...host.querySelectorAll('.preview-word')].some(b=>/[😊📌]/u.test(b.textContent)),'Смайл попал в банк');assert(host.textContent.includes('😊')&&host.textContent.includes('📌'),'Смайлы пропали');reset();assert(!pageContent.querySelector('[data-word-gap-builder]'),'Лишняя кнопка осталась');}finally{host.remove();}
 });
 const select=(editor)=>{editor.focus();const r=document.createRange();r.selectNodeContents(editor);const s=getSelection();s.removeAllRanges();s.addRange(r);editor.dispatchEvent(new Event('keyup'));};
 const prepare=()=>{const root=reset();const source=root.querySelector('textarea[data-field="content"]');source.value='Проверка текста';source.dispatchEvent(new Event('input',{bubbles:true}));const editor=root.querySelector('.visual-rich-editor');select(editor);return {root,source,editor};};
 const click=(b)=>{b.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true}));b.click();};
 const formats={'**':'**Проверка текста**','*':'*Проверка текста*','[u]':'[u]Проверка текста[/u]','[s]':'[s]Проверка текста[/s]',list:'- Проверка текста',numbered:'1. Проверка текста',quote:'> Проверка текста','[info]':'[info]\nПроверка текста','[border]':'[border]Проверка текста[/border]','# ':'# Проверка текста','## ':'## Проверка текста','### ':'### Проверка текста','[align=left]':'[align=left]Проверка текста[/align]','[align=center]':'[align=center]Проверка текста[/align]','[align=right]':'[align=right]Проверка текста[/align]'};
 for(const [format,expected] of Object.entries(formats))await run('Формат '+format,()=>{const {root,source,editor}=prepare();click([...root.querySelectorAll('[data-rich-format]')].find(b=>b.dataset.richFormat===format));assert(source.value.trim()===expected || (format==='[align=left]' && source.value.trim()==='Проверка текста'),'Сохранено: '+source.value);assert(!editor.textContent.includes('[size='),'Код в поле');});
 for(const size of [12,14,16,18,20,24,28,32,36])await run('Размер '+size,()=>{const {root,source}=prepare();const input=root.querySelector('[data-rich-size]');input.value=String(size);input.dispatchEvent(new Event('change',{bubbles:true}));assert(source.value==='[size='+size+']Проверка текста[/size]',source.value);});
 for(const color of ['#34724d','#f4d35e','#f4778b','#4dabf7','#a855f7'])await run('Цвет '+color,()=>{const {root,source}=prepare();click(root.querySelector('[data-rich-color="'+color+'"]'));assert(source.value==='[color='+color+']Проверка текста[/color]',source.value);});
 await run('Подсветка',()=>{const {root,source}=prepare();const input=root.querySelector('[data-rich-highlight]');input.value='#fff19c';input.dispatchEvent(new Event('change',{bubbles:true}));assert(source.value==='[highlight=#fff19c]Проверка текста[/highlight]',source.value);});
 await run('Ссылка',()=>{const {root,source}=prepare();const prompt=window.prompt;window.prompt=()=> 'https://example.com/';try{click(root.querySelector('[data-rich-format="link"]'));assert(source.value==='[Проверка текста](https://example.com/)',source.value);}finally{window.prompt=prompt;}});
 await run('Стиль обычный/заголовки',()=>{const {root,source}=prepare();const input=root.querySelector('[data-rich-style]');for(const style of ['h1','h2','h3','normal']){input.value=style;input.dispatchEvent(new Event('change',{bubbles:true}));assert(source.value.startsWith(style==='normal'?'Проверка':'#'.repeat(Number(style[1]))+' '),source.value);}});
 await run('Повторная смена размера без служебных тегов',()=>{const {root,source}=prepare();const input=root.querySelector('[data-rich-size]');for(const size of ['18','24']){input.value=size;input.dispatchEvent(new Event('change',{bubbles:true}));}const html=SlovaActivityUI.renderRichText(source.value);assert(!/\[\/?size/.test(html),'В предпросмотре остались теги: '+source.value);});
 await run('Размер обычного текста сбрасывается',()=>{const {root,source}=prepare();const input=root.querySelector('[data-rich-size]');input.value='24';input.dispatchEvent(new Event('change',{bubbles:true}));input.value='';input.dispatchEvent(new Event('change',{bubbles:true}));assert(!source.value.includes('[size=24]'),'Остался размер 24');});
 await run('Сохранение и повторное открытие',async()=>{const {root,source}=prepare();click(root.querySelector('[data-rich-color="#4dabf7"]'));const expected=source.value;pageContent.querySelector('#lessonTitle').value='QA сохранён';pageContent.querySelector('button[type="submit"]').click();await Promise.resolve();await Promise.resolve();assert(data.lessons[0].sections[0].activities[0].content===expected,'Не сохранено');openLessonEditor(data.lessons[0],'qa-intro',0);assert(pageContent.querySelector('.visual-rich-editor').textContent.trim()==='Проверка текста','Код после повторного открытия');});
 await run('Дублирование и удаление блока',()=>{reset();pageContent.querySelector('[data-duplicate-block]').click();assert(draftSections[0].activities.length===2,'Копия не появилась');pageContent.querySelector('[data-remove-block]').click();assert(draftSections[0].activities.length===1,'Блок не удалён');});
 const twoLessons=()=>{data=structuredClone(original);lessonWorkspaceTab='lesson';const a=(prompt)=>({id:crypto.randomUUID(),type:'true-false',prompt,content:'Áno',answer:'true'});data.lessons=[{...data.lessons[0],sections:[{id:'one',title:'Первый',activities:[a('A'),a('B')]},{id:'two',title:'Второй',activities:[a('C')]}],homeworkSections:[]},{id:'other',title:'Другой урок',unit:'A2',classIds:[],activities:[{type:'true-false',prompt:'Старое',content:'Áno',answer:'true'}]}];openLessonEditor(data.lessons[0],'one');};
 const prompts=sections=>sections.map(section=>section.activities.map(item=>item.prompt).join('')).join('|');
 const choosePlace=value=>{const input=[...modalCard.querySelectorAll('[name="place"]')].find(item=>item.value.startsWith(value));input.checked=true;input.dispatchEvent(new Event('change',{bubbles:true}));};
 const chooseOther=()=>{modalCard.querySelector('[data-move-other="1"]').click();const select=modalCard.querySelector('#moveLesson');select.value='other';select.dispatchEvent(new Event('change',{bubbles:true}));};
 const settle=()=>new Promise(resolve=>setTimeout(resolve,40));
 await run('Перенос задания в другой раздел сохраняет его номер ответов',()=>{twoLessons();const id=draftSections[0].activities[0].id;pageContent.querySelector('[data-move-block="0"]').click();assert(modalCard.querySelector('[value="l:one"]').disabled,'Текущий раздел доступен');modalCard.querySelector('[type="submit"]').click();assert(modalCard.querySelector('.student-error').textContent,'Нет подсказки без выбора');choosePlace('l:two');modalCard.querySelector('[type="submit"]').click();assert(modalBackdrop.hidden&&prompts(draftSections)==='B|CA',prompts(draftSections));assert(draftSections[1].activities[1].id===id,'Номер изменился');restoreLessonEdit('undo');assert(prompts(draftSections)==='AB|C','Отмена не вернула задание');});
 await run('Перенос задания в домашнюю работу',()=>{twoLessons();pageContent.querySelector('[data-move-block="1"]').click();choosePlace('h:');modalCard.querySelector('[type="submit"]').click();assert(prompts(draftSections)==='A|C'&&prompts(draftHomeworkSections)==='B','Не в домашней работе');});
 await run('Копирование задания в другой урок',async()=>{twoLessons();const id=draftSections[0].activities[0].id;pageContent.querySelector('[data-move-block="0"]').click();chooseOther();choosePlace('l:');modalCard.querySelector('[data-move-copy]').click();await settle();const other=data.lessons.find(item=>item.id==='other');assert(modalBackdrop.hidden&&prompts(other.sections)==='СтароеA',prompts(other.sections||[]));assert(prompts(draftSections)==='AB|C','Исходное задание пропало');assert(other.sections[0].activities[1].id!==id,'Одинаковый номер');assert(other.sections[0].activities[0].legacyProgressIndex===0,'Старые ответы потеряют задание');});
 await run('Перенос задания в домашнюю работу другого урока',async()=>{twoLessons();pageContent.querySelector('[data-move-block="0"]').click();chooseOther();choosePlace('h:');modalCard.querySelector('[type="submit"]').click();await settle();const other=data.lessons.find(item=>item.id==='other');assert(prompts(other.homeworkSections)==='A'&&other.homeworkSections[0].id!=='homework-empty','Нет в домашней работе');assert(prompts(draftSections)==='B|C',prompts(draftSections));});
 await run('Ошибка сохранения не теряет задание',async()=>{twoLessons();const save=persistWorkspaceChange;persistWorkspaceChange=async previous=>{data=previous;return false;};try{pageContent.querySelector('[data-move-block="0"]').click();chooseOther();choosePlace('l:');modalCard.querySelector('[type="submit"]').click();await settle();assert(prompts(draftSections)==='AB|C','Задание пропало');assert(!modalBackdrop.hidden&&!modalCard.querySelector('form').inert,'Нельзя повторить');}finally{persistWorkspaceChange=save;closeModal();}});
 await run('Перетаскивание задания на раздел',()=>{twoLessons();const row=pageContent.querySelector('[data-select-section="two"]').closest('.lesson-section-row'),handle=pageContent.querySelector('.builder-block-drag');handle.setPointerCapture=()=>{};row.scrollIntoView({block:'center'});const from=handle.getBoundingClientRect(),to=row.getBoundingClientRect();const fire=(target,type,x,y)=>target.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:1,button:0,clientX:x,clientY:y}));const x=to.left+20,y=to.top+12;fire(handle,'pointerdown',from.left+5,from.top+5);fire(document,'pointermove',x,y);assert(row.classList.contains('is-drop-target')&&document.querySelector('.move-ghost'),'Раздел не подсвечен');fire(document,'pointerup',x,y);assert(prompts(draftSections)==='B|CA',prompts(draftSections));assert(!document.querySelector('.move-ghost'),'Осталась метка');});
 await run('Отмена перетаскивания ничего не меняет',()=>{twoLessons();const row=pageContent.querySelector('[data-select-section="two"]').closest('.lesson-section-row'),handle=pageContent.querySelector('.builder-block-drag');handle.setPointerCapture=()=>{};row.scrollIntoView({block:'center'});const to=row.getBoundingClientRect();const fire=(target,type,x,y)=>target.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:1,button:0,clientX:x,clientY:y}));fire(handle,'pointerdown',5,5);fire(document,'pointermove',to.left+20,to.top+12);fire(document,'pointercancel',to.left+20,to.top+12);assert(prompts(draftSections)==='AB|C'&&!document.querySelector('.move-ghost'),'Изменено');});
 for(const type of activityTypes)await run('Редактор/предпросмотр: '+type.id,()=>{data=structuredClone(original);const block=type.id==='text'?data.lessons[0].sections[0].activities[0]:data.lessons[0].sections[1].activities.find(b=>b.type===type.id);data.lessons[0].sections[0].activities=[structuredClone(block)];openLessonEditor(data.lessons[0],'qa-intro',0);assert(pageContent.querySelector('[data-builder-preview]'),'Нет предпросмотра');assert(pageContent.querySelector('[data-field="prompt"]'),'Нет инструкции');pageContent.querySelector('[data-toggle-block]').click();assert(!pageContent.querySelector('.builder-block.is-expanded'),'Не сворачивается');pageContent.querySelector('[data-toggle-block]').click();assert(pageContent.querySelector('.builder-block.is-expanded'),'Не открывается');});
 await run('Выбор нового блока',()=>{reset();assert(pageContent.querySelectorAll('[data-action="choose-activity"]').length===1,'Кнопка добавления должна быть одна');pageContent.querySelector('[data-action="choose-activity"]')?.click();assert(!modalBackdrop.hidden,'Не открылся выбор заданий');closeModal();});
 await run('Назначение готового урока классу',async()=>{reset();exitLessonWorkspace();data.lessons[0].sections=[structuredClone(original.lessons[0].sections[0])];openLessonAssignment('qa-lesson');const check=modalCard.querySelector('input[type="checkbox"]');assert(check,'Нет выбора класса');check.checked=true;modalCard.querySelector('[type="submit"]').click();await Promise.resolve();await Promise.resolve();assert(lessonClassIds(data.lessons[0]).includes('qa-class'),'Не назначен');});
 await run('Поиск и уровни',()=>{lessonWorkspaceMode='';data=structuredClone(original);activeView='lessons';selectedLessonUnit='A1';searchQuery='несуществующий урок';render();assert(!pageContent.querySelector('.course-lesson-row'),'Поиск не фильтрует');searchQuery='';selectedLessonUnit='';render();assert(pageContent.querySelectorAll('[data-unit-open]').length===4,'Не все уровни');});
 await run('Домашняя работа',()=>{reset();openLessonEditor(data.lessons[0],'qa-homework',0,'homework');assert(lessonWorkspaceTab==='homework','Не открылась');assert(pageContent.textContent.includes('Напишите о себе'),'Нет задания');});
 await run('Пять языков и две темы',()=>{reset();for(const lang of ['ua','en','ru','sk','kk']){setLanguage(lang);assert(!pageContent.textContent.includes('undefined'),'Пустые переводы');}for(const theme of ['light','dark']){setTheme(theme);assert((document.documentElement.dataset.theme || 'light')===theme,'Тема не переключена');}});

 for(const width of [360,390,768,1024,1440]) await run('Ширина экрана '+width,async()=>{
 const frame=document.createElement('iframe');frame.style='position:fixed;top:0;left:0;z-index:99998;height:900px;border:0;width:'+width+'px';
 const loaded=new Promise(resolve=>frame.onload=resolve);frame.srcdoc=__QA_CHILD_HTML__;document.body.append(frame);await loaded;
 await new Promise(resolve=>frame.contentWindow.requestAnimationFrame(()=>frame.contentWindow.requestAnimationFrame(resolve)));
 try{const doc=frame.contentDocument;assert(doc.querySelector('.visual-rich-editor'),'Нет редактора');
 const overflow=doc.documentElement.scrollWidth>doc.documentElement.clientWidth+1;
 const controls=[...doc.querySelectorAll('.rich-toolbar-options button,.rich-toolbar-options select')];
 const outside=controls.filter(el=>{const r=el.getBoundingClientRect(),p=el.closest('.rich-toolbar-group').getBoundingClientRect();return r.width>0 && r.height>0 && (r.right>p.right+1 || r.left<p.left-1);});
 assert(!overflow && !outside.length,'Ширина страницы '+doc.documentElement.scrollWidth+' / '+doc.documentElement.clientWidth+'; элементов за границей: '+outside.length+'; '+[...doc.querySelectorAll('main *,header *,form *')].filter(el=>{const r=el.getBoundingClientRect();return r.width && r.right>width+1;}).slice(0,8).map(el=>el.tagName+'.'+el.className).join(', '));
 const body=doc.body, sidebar=doc.getElementById('sidebar'), menu=doc.getElementById('menuToggle'), main=doc.querySelector('.main-area');
 assert(body.classList.contains('lesson-focus'),'Не включён режим урока');
 if(width<=700){
 assert(sidebar.inert,'Мобильное меню не скрыто');
 assert(Math.abs(main.getBoundingClientRect().left)<1,'Слева осталось пустое место');
 menu.click();assert(sidebar.classList.contains('open')&&!sidebar.inert,'Меню не открылось');
 assert(Math.abs(main.getBoundingClientRect().left)<1,'Открытие меню сдвинуло урок');
 doc.dispatchEvent(new frame.contentWindow.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert(sidebar.inert&&!sidebar.classList.contains('open'),'Escape не закрыл меню');
 assert(doc.activeElement===menu,'Фокус не вернулся на кнопку');
 menu.click();doc.getElementById('sidebarBackdrop').click();assert(sidebar.inert,'Фон не закрыл меню');
 }else{
 assert(!sidebar.inert,'Панель значков недоступна');
 assert(Math.abs(main.getBoundingClientRect().left-76)<1,'Неверная ширина панели значков');
 sidebar.querySelector('.nav-item').focus();
 assert(sidebar.matches(':focus-within'),'Навигация не раскрывается с клавиатуры');
 assert(Math.abs(main.getBoundingClientRect().left-76)<1,'Раскрытие панели сдвинуло урок');
 }
 doc.querySelector('[data-workspace-back]').click();assert(!body.classList.contains('lesson-focus'),'Не вышел из режима урока');
 assert(sidebar.inert===(width<=700),'Не восстановилась обычная навигация');

 }finally{frame.remove();}
 });

 await run('Заголовок сохраняет вид после размера и выравнивания',()=>{const {root,source}=prepare();click(root.querySelector('[data-rich-format="## "]'));const input=root.querySelector('[data-rich-size]');input.value='24';input.dispatchEvent(new Event('change',{bubbles:true}));click(root.querySelector('[data-rich-format="[align=center]"]'));assert(SlovaActivityUI.renderRichText(source.value).includes('<h2>'),'Заголовок потерян: '+source.value);});
 await run('Вставка простого текста без потери выделения',()=>{const {editor,source}=prepare();const transfer=new DataTransfer();transfer.setData('text/plain','Новый текст');editor.dispatchEvent(new ClipboardEvent('paste',{clipboardData:transfer,bubbles:true,cancelable:true}));assert(source.value==='Новый текст',source.value);});
 await run('Добавить пункт',()=>{const {root,source}=prepare();root.querySelector('[data-rich-add-item]').click();assert(source.value.startsWith('- '),'Нет пункта списка');});
 await run('Добавление и удаление раздела',()=>{reset();pageContent.querySelector('[data-add-section="lesson"]').click();assert(draftSections.length===3,'Раздел не добавлен');const id=activeLessonSectionId;pageContent.querySelector('[data-delete-section="'+id+'"]').click();assert(draftSections.length===2,'Раздел не удалён');});
 await run('Перестановка разделов',()=>{reset();pageContent.querySelector('[data-move-section-from="qa-intro"][data-move-section="1"]').click();assert(draftSections[1].id==='qa-intro','Порядок не изменился');});
 await run('Переименование раздела и переход вперёд/назад',()=>{reset();const input=pageContent.querySelector('[data-section-title]');input.value='Новое название';input.dispatchEvent(new Event('input',{bubbles:true}));assert(pageContent.querySelector('[data-section-label="qa-intro"]').textContent==='Новое название','Название не изменилось');pageContent.querySelector('[data-section-step="1"]').click();assert(activeLessonSectionId==='qa-types','Нет перехода вперёд');pageContent.querySelector('[data-section-step="-1"]').click();assert(activeLessonSectionId==='qa-intro','Нет перехода назад');});
 await run('Копирование последнего элемента',()=>{reset();pageContent.querySelector('[data-copy-activity]').click();assert(draftSections[0].activities.length===2,'Нет копии');assert(draftSections[0].activities[0].id!==draftSections[0].activities[1].id,'Повторный ID');});
 await run('Переход редактирование/урок',()=>{reset();pageContent.querySelector('[data-workspace-mode="preview"]').click();assert(lessonWorkspaceMode==='preview','Нет предпросмотра');pageContent.querySelector('[data-workspace-mode="edit"]').click();assert(lessonWorkspaceMode==='edit','Нет редактирования');});
 for(const type of activityTypes.filter(type=>type.id!=='order-items'))await run('Добавление через выбор: '+type.id,()=>{reset();selectedActivityCategory='all';activitySearch='';openActivityPicker();modalCard.querySelector('[data-add-activity="'+type.id+'"]').click();assert(draftSections[0].activities.at(-1).type===type.id,'Не добавлен блок');assert(modalBackdrop.hidden,'Выбор не закрылся');});
 await run('Отмена назначения урока',()=>{reset();exitLessonWorkspace();openLessonAssignment('qa-lesson');modalCard.querySelector('[data-close]').click();assert(modalBackdrop.hidden,'Диалог не закрылся');assert(!lessonClassIds(data.lessons[0]).length,'Изменились назначения');});
 await run('Выход к списку уроков',()=>{reset();pageContent.querySelector('[data-workspace-back]').click();assert(!lessonWorkspaceMode,'Не вышел');assert(pageContent.querySelector('.course-lesson-row, [data-unit-open]'),'Нет списка');});

 await run('Галерея: каждое фото во всю ширину и целиком',async()=>{const container=document.createElement('div');container.style='width:600px;max-width:100%';container.innerHTML=slovaGallery.html([{url:new URL('wide.svg',location.href).href,alt:'Широкое'},{url:new URL('tall.svg',location.href).href,alt:'Высокое'}]);document.body.append(container);try{const images=[...container.querySelectorAll('img')];await Promise.all(images.map(img=>img.decode()));const fits=image=>{const box=image.getBoundingClientRect(),room=container.getBoundingClientRect().width,limit=Math.min(room,Math.max(160,Math.round(image.naturalWidth*1.75)));return Math.abs(box.width-limit)<2&&Math.abs(box.width/box.height-image.naturalWidth/image.naturalHeight)<.02;};assert(fits(images[0]),'Фото не во всю ширину');assert(!images[1].getClientRects().length,'Видно второе фото');assert(getComputedStyle(images[0]).objectFit==='contain','Изображение обрезается');container.querySelector('[data-gallery-step="1"]').click();assert(container.querySelector('[data-gallery]').dataset.galleryIndex==='1','Стрелка не работает');assert(fits(images[1])&&!images[0].getClientRects().length,'Второе фото показано неверно');images[1].click();const box=document.querySelector('.slova-lightbox');assert(box&&!box.hidden,'Нет открытия');const image=box.querySelector('img');await image.decode();assert(image.src===images[1].src,'Потерян исходный файл');assert(getComputedStyle(image).objectFit==='contain','Фото обрезано при открытии');box.querySelector('[data-lightbox-step="-1"]').click();assert(box.querySelector('img').src===images[0].src,'Нет переключения');document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert(box.hidden,'Escape не закрыл');}finally{container.remove();}});
 await run('Лента фото: кнопка обрезки в одну строку',async()=>{for(const width of [240,300,390,620])for(const language of ['ru','ua','en','sk','kk']){const box=document.createElement('div');box.className='builder-block is-expanded';box.style.width=width+'px';box.innerHTML='<div></div>';document.body.append(box);try{const content=['wide.svg','tall.svg'].map(name=>'https://example.invalid/'+name).join('\n');SlovaImageTools.mount(box.firstElementChild,{language,content:()=>content,plainLines:true,sizes:true,size:()=>'full'});const buttons=[...box.querySelectorAll('[data-strip-crop]')];assert(buttons.length===2,'Нет кнопок');for(const button of buttons){const range=document.createRange();range.selectNodeContents(button);const text=range.getBoundingClientRect(),own=button.getBoundingClientRect(),card=button.closest('figure').getBoundingClientRect();assert(range.getClientRects().length===1,'Перенос: '+language+' '+width);assert(text.left>=own.left&&text.right<=own.right&&button.nextElementSibling.getBoundingClientRect().right<=card.right,'Не помещается: '+language+' '+width);}}finally{box.remove();}}});
 await run('Добавление уроков из класса: поиск, уровни, сохранение и права директора',async()=>{
  const before={data,currentUser,workspaceAccess,api:window.teacherWorkspaceApi,client:window.supabaseClient};
  try {
   currentUser={id:'qa-owner'};workspaceAccess={role:'teacher',permissions:{view_assign_lessons:true,view_classes_students:true,manage_classes_students:true,edit_lessons:false}};
   const ready=(id,title,unit,classIds=[])=>({id,title,unit,classIds,teacherId:'qa-owner',sections:[{id:'section-'+id,title:'Text',activities:[{type:'text',content:'Ready lesson'}]}],homeworkSections:[]});
   data={classes:[{id:'picker-class',name:'Пустой класс',teacherId:'qa-owner',students:[]}],categories:[],lessons:[ready('existing','Уже назначен','A1'),ready('new','Новый урок','B1',['other-class']),{...ready('draft','Незавершённый','A1'),sections:[{title:'Blank',activities:[{type:'fill-blank',content:''}]}]}]};
   lessonWorkspaceMode='';handleAction('class-lessons','picker-class');
   assert(pageContent.querySelector('[data-action="add-class-lessons"]'),'Нет кнопки в пустом классе');
   data.lessons[0].classIds=['picker-class'];
   let fail=true;const writes=[];window.supabaseClient={};window.teacherWorkspaceApi={assignLessonsToClass:async(...args)=>{writes.push(args);if(fail)throw Error('Test offline');}};
   pageContent.querySelector('[data-action="add-class-lessons"]').click();
   const form=modalCard.querySelector('#classLessonPickerForm'),search=form.querySelector('[data-picker-search]'),level=form.querySelector('[data-picker-unit]');
   assert(form.querySelector('input[value="existing"]').disabled,'Уже назначенный урок доступен повторно');assert(form.querySelector('input[value="draft"]').disabled,'Незавершённый урок доступен');
   const choice=form.querySelector('input[value="new"]');choice.checked=true;choice.dispatchEvent(new Event('change',{bubbles:true}));
   level.value='A1';level.dispatchEvent(new Event('change',{bubbles:true}));assert(!form.querySelector('input[value="new"]'),'Фильтр уровня не сработал');
   level.value='';level.dispatchEvent(new Event('change',{bubbles:true}));search.value='Новый';search.dispatchEvent(new Event('input',{bubbles:true}));
   assert(form.querySelectorAll('[data-picker-list] input').length===1,'Поиск не ограничил список');assert(form.querySelector('input[value="new"]').checked,'Потерян выбор после фильтрации');
   form.requestSubmit();await new Promise(resolve=>setTimeout(resolve,30));assert(!modalBackdrop.hidden,'При ошибке окно закрылось');assert(!data.lessons[1].classIds.includes('picker-class'),'Ошибка показана как успешное назначение');
   fail=false;form.requestSubmit();await new Promise(resolve=>setTimeout(resolve,30));assert(modalBackdrop.hidden,'Окно не закрылось после сохранения');
   assert(data.lessons[1].classIds.includes('picker-class')&&data.lessons[1].classIds.includes('other-class'),'Потеряно прежнее назначение');assert(writes.at(-1)[3].join(',')==='new','Добавлены лишние уроки');
   workspaceAccess={role:'director',permissions:{view_lessons:true,view_classes_students:true,edit_lessons:true}};render();assert(!pageContent.querySelector('[data-action="add-class-lessons"]'),'Директор видит назначение уроков');
  } finally {closeModal();data=before.data;currentUser=before.currentUser;workspaceAccess=before.workspaceAccess;window.teacherWorkspaceApi=before.api;window.supabaseClient=before.client;activeClassFilter='';}
 });
 await run('Архив классов: перемещение, восстановление и запрет директору',async()=>{
  const before={data,currentUser,workspaceAccess,api:window.teacherWorkspaceApi,client:window.supabaseClient};
  try {
   currentUser={id:'qa-owner'};workspaceAccess={role:'teacher',permissions:{manage_classes_students:true,view_classes_students:true,view_assign_lessons:true}};
   data={classes:[{id:'archive-test',teacherId:'qa-owner',name:'Архивный тест',course:'A1',students:['Ученик'],studentRecords:[{id:'same-student',display_name:'Ученик'}],archivedAt:null}],lessons:[{id:'assigned',classIds:['archive-test']}],categories:[]};
   let calls=0;window.supabaseClient={};window.teacherWorkspaceApi={setClassArchived:async(client,id,archived)=>{calls++;return archived?'2026-11-16T12:00:00Z':null;}};
   classArchiveView=false;lessonWorkspaceMode='';activeView='classes';searchQuery='';render();
   pageContent.querySelector('[data-action="archive-class"]').click();await new Promise(resolve=>setTimeout(resolve,20));
   assert(!pageContent.querySelector('[data-open-class-id="archive-test"]'),'Архивный класс остался среди активных');
   pageContent.querySelector('[data-action="class-archive-view"][data-id="archive"]').click();assert(pageContent.querySelector('[data-open-class-id="archive-test"]'),'Архивный класс не появился');
   assert(data.classes[0].studentRecords[0].id==='same-student'&&data.lessons[0].classIds.includes('archive-test'),'Потеряны ученики или назначения');
   pageContent.querySelector('[data-action="restore-class"]').click();await new Promise(resolve=>setTimeout(resolve,20));
   pageContent.querySelector('[data-action="class-archive-view"][data-id="active"]').click();assert(pageContent.querySelector('[data-open-class-id="archive-test"]'),'Класс не восстановился');
   workspaceAccess={role:'director',permissions:{view_classes_students:true,view_lessons:true,edit_lessons:true}};render();assert(!pageContent.querySelector('[data-action="archive-class"]'),'Директор видит действие архивирования');assert(calls===2,'Лишние запросы сохранения');
  } finally {data=before.data;currentUser=before.currentUser;workspaceAccess=before.workspaceAccess;window.teacherWorkspaceApi=before.api;window.supabaseClient=before.client;classArchiveView=false;activeClassFilter='';}
 });
 await run('Главная кнопка зелёная, второстепенные спокойные, в обеих темах',()=>{
  const container=document.createElement('section');container.innerHTML='<div class="toolbar"><button class="button">Основная</button><button class="button secondary">Категория</button><button class="button secondary small" aria-pressed="true">Активные</button><button class="button secondary small" aria-pressed="false">Архив</button><button class="button" disabled>Недоступно</button></div>';
  document.body.append(container);const previous=(document.documentElement.dataset.theme||'light');
  try {
   for(const theme of ['light','dark']){
    setTheme(theme);const buttons=[...container.querySelectorAll('button')];buttons.forEach(button=>{button.style.transition='none';});const styles=buttons.map(button=>getComputedStyle(button));
    assert([1,3].every(i=>styles[i].backgroundImage==='none')&&styles[2].backgroundImage===styles[0].backgroundImage,'Второстепенная кнопка не отличается от главной: '+theme);
    assert([0,2].every(i=>styles[i].color==='rgb(255, 255, 255)')&&[1,3].every(i=>styles[i].color===(theme==='light'?'rgb(17, 103, 68)':'rgb(143, 228, 183)')),'Нечитаемый текст: '+theme);
    assert(styles[0].backgroundImage.includes('19, 121, 79'),'Нет единого зелёного цвета: '+theme);
    assert(styles[2].boxShadow!==styles[3].boxShadow,'Не видна выбранная вкладка: '+theme);
    assert(Number(styles[4].opacity)<1&&styles[4].cursor==='not-allowed','Не видна блокировка кнопки: '+theme);
    buttons[1].focus();assert(getComputedStyle(buttons[1]).outlineStyle!=='none','Нет видимого фокуса: '+theme);
   }
  } finally {setTheme(previous);container.remove();}
 });
 await run('Зелёные кнопки публичного сайта и входа в двух темах',async()=>{
  const href=[...document.querySelectorAll('link[rel="stylesheet"]')].find(link=>link.href.includes('/assets/css/teacher.css')).href.replace('/teacher.css','/style.css');
  const frame=document.createElement('iframe');frame.style='position:fixed;left:-10000px;width:400px;height:200px';
  const loaded=new Promise(resolve=>{frame.onload=resolve;});frame.srcdoc='<link rel="stylesheet" href="'+href+'"><a class="btn-card-green-cta">Войти</a><a class="btn-custom-lg">Курсы</a>';document.body.append(frame);await loaded;
  try {for(const theme of ['light','dark']){frame.contentDocument.documentElement.dataset.theme=theme;for(const button of frame.contentDocument.querySelectorAll('a')){const style=frame.contentWindow.getComputedStyle(button);assert(style.backgroundImage.includes('19, 121, 79'),'Цвет публичной кнопки отличается: '+theme);assert(style.color==='rgb(255, 255, 255)','Нечитаемый текст публичной кнопки: '+theme);}}}finally{frame.remove();}
 });
 await run('Переключатель списков и меню «ещё» читаемы и работают с клавиатуры',()=>{
  const before={data,view:activeView,theme:(document.documentElement.dataset.theme||'light')};
  try{
   exitLessonWorkspace();activeView='classes';classArchiveView=false;searchQuery='';
   data={...data,classes:[{id:'menu-test',name:'Меню',course:'A1',students:['Ученик'],archivedAt:null}]};render();
   for(const theme of ['light','dark']){setTheme(theme);const [on,off]=[...pageContent.querySelectorAll('.segments button')].map(button=>getComputedStyle(button));assert(on.backgroundColor!==off.backgroundColor&&on.color!==off.color,'Не видна активная вкладка: '+theme);}
   const menu=pageContent.querySelector('.class-card .more-menu'),summary=menu.querySelector('summary');
   summary.click();assert(menu.open,'Меню не открылось');
   const list=menu.querySelector('.more-menu-list').getBoundingClientRect();assert(list.left>=0&&list.right<=innerWidth,'Меню выходит за экран');
   document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert(!menu.open&&document.activeElement===summary,'Escape не закрыл меню');
   summary.click();document.body.click();assert(!menu.open,'Щелчок мимо не закрыл меню');
  }finally{data=before.data;activeView=before.view;setTheme(before.theme);render();}
 });
 await run('Тему меняет только кнопка с луной и солнцем, выбор действует до 7:00 или 18:00',()=>{
  const root=document.documentElement,button=document.getElementById('themeToggle'),key='slovasofiTeacherTheme',saved=localStorage.getItem(key);
  const dark=()=>root.dataset.theme==='dark',page=()=>getComputedStyle(document.body).backgroundColor,bar=()=>document.querySelector('meta[name="theme-color"]').content;
  const clock=()=>{const hour=new Date().getHours();return hour<7||hour>=18;};
  try{
   closePopover();showUserMenu(document.querySelector('.profile-trigger'));
   assert(document.querySelector('.popover-panel')&&!document.querySelector('.popover-panel [data-look]'),'В профиле остался выбор темы');closePopover();
   setTheme('light');const menu=getComputedStyle(document.querySelector('.sidebar')).backgroundColor;
   assert(page()==='rgb(207, 223, 216)'&&menu==='rgb(20, 60, 54)'&&bar()==='#cfdfd8','Светлая тема — не тёмное меню с шалфеем: '+[page(),menu,bar()]);
   button.click();assert(dark()&&page()==='rgb(11, 22, 19)'&&bar()==='#0b1613','Кнопка не включила тёмную тему');
   const until=Number(localStorage.getItem(key).split(':')[1]);assert(until>Date.now()&&until<=Date.now()+86400000&&[7,18].includes(new Date(until).getHours()),'Неверный срок выбора: '+until);
   button.click();assert(!dark(),'Кнопка не вернула светлую тему');
   for(const old of [clock()?'light':'dark',(clock()?'light':'dark')+':'+(Date.now()-1000)]){localStorage.setItem(key,old);document.dispatchEvent(new Event('visibilitychange'));assert(dark()===clock(),'Тема не вернулась к времени суток: '+old);}
  }finally{closePopover();saved===null?localStorage.removeItem(key):localStorage.setItem(key,saved);document.dispatchEvent(new Event('visibilitychange'));}
 });
 await run('Журнал действий: дата, автор и безопасное отображение',async()=>{
  const ctx={api:{listAuditLog:async()=>[{id:1,action:'class.archived',entity_label:'<img src=x onerror=bad()>',actor_name:'Автор',created_at:'2026-11-16T10:00:00Z'}]},client:{},language:'ru',openModal,modalCard};
  await SlovaHistoryUI.openAudit(ctx);assert(modalCard.textContent.includes('Автор'),'Не показан автор');assert(modalCard.textContent.includes('архив'),'Нет названия действия');assert(!modalCard.querySelector('img'),'Журнал исполняет HTML');closeModal();
 });
 await run('История версий: просмотр и восстановление с проверкой ревизии',async()=>{
  const calls=[];let restored=false;const api={getLessonRevision:async()=> 'revision-2',listLessonVersions:async()=>[{id:'version-1',version_no:1,actor_name:'Учитель',created_at:'2026-11-16T10:00:00Z'}],getLessonVersion:async()=>({id:'version-1',version_no:1,snapshot:{title:'Прошлая версия',unit:'A1',activities:[{prompt:'Текст',content:'<script>bad()</script>',answer:'Answer'}]}}),restoreLessonVersion:async(...args)=>{calls.push(args);}};
  const ctx={api,client:{},language:'ru',openModal,modalCard,canRestore:true,showToast(){},onRestored:async id=>{restored=id==='lesson-id';closeModal();}};
  await SlovaHistoryUI.openVersions(ctx,'lesson-id');modalCard.querySelector('[data-view-version]').click();await new Promise(resolve=>setTimeout(resolve,10));assert(modalCard.textContent.includes('Прошлая версия'),'Не показано содержимое');assert(!modalCard.querySelector('script'),'Содержимое версии исполняется');modalCard.querySelector('[data-restore-version]').click();await new Promise(resolve=>setTimeout(resolve,10));assert(restored,'Не обновлён урок');assert(calls[0][1]==='version-1'&&calls[0][2]==='revision-2','Не проверяется ревизия перед восстановлением');
  ctx.canRestore=false;await SlovaHistoryUI.openVersions(ctx,'lesson-id');modalCard.querySelector('[data-view-version]').click();await new Promise(resolve=>setTimeout(resolve,10));assert(!modalCard.querySelector('[data-restore-version]'),'Восстановление доступно без права редактирования');closeModal();
 });
 await run('История версий не перезаписывает одновременно изменённый урок',async()=>{
  let restored=false;const api={getLessonRevision:async()=> 'old-revision',listLessonVersions:async()=>[{id:'v',version_no:1}],getLessonVersion:async()=>({version_no:1,snapshot:{title:'Old',activities:[]}}),restoreLessonVersion:async()=>{throw Error('lesson_changed');}};
  await SlovaHistoryUI.openVersions({api,client:{},language:'ru',openModal,modalCard,canRestore:true,showToast(){},onRestored:async()=>{restored=true;}},'lesson');modalCard.querySelector('[data-view-version]').click();await new Promise(resolve=>setTimeout(resolve,10));modalCard.querySelector('[data-restore-version]').click();await new Promise(resolve=>setTimeout(resolve,10));assert(!restored,'Конфликт выдан за успешное восстановление');assert(modalCard.textContent.includes('уже изменился'),'Нет сообщения о конфликте');closeModal();
 });
 await run('Поздний ответ журнала не меняет другое открытое окно',async()=>{
  let finish;const pending=new Promise(resolve=>{finish=resolve;});const opened=SlovaHistoryUI.openAudit({api:{listAuditLog:()=>pending},client:{},language:'ru',openModal,modalCard});closeModal();openModal('<h2 data-other-dialog>Другое окно</h2>');finish([{id:1,action:'lesson.updated'}]);await opened;assert(modalCard.querySelector('[data-other-dialog]'),'Поздний ответ затёр новое окно');closeModal();
 });
 await run('Последняя страница истории не возвращается к первым версиям',async()=>{
  let calls=0;const api={getLessonRevision:async()=> 'revision',listLessonVersions:async()=>{calls++;return calls===1?Array.from({length:50},(_,index)=>({id:'v'+index,version_no:50-index})):[];}};
  await SlovaHistoryUI.openVersions({api,client:{},language:'ru',openModal,modalCard,canRestore:false},'lesson');modalCard.querySelector('[data-version-more]').click();await new Promise(resolve=>setTimeout(resolve,10));assert(!modalCard.querySelector('[data-version-more]'),'Пустая страница предлагает загрузить начало повторно');assert(modalCard.querySelectorAll('[data-view-version]').length===50,'Версии продублированы');closeModal();
 });
 await run('Домашняя работа: срок, список сданных и комментарий учителя',async()=>{
  let tasks=[],writes=[],reviews=[];const client={rpc:async(name,args)=>{if(name==='list_homework')return{data:structuredClone(tasks),error:null};if(name==='review_homework'){reviews.push(args);tasks[0].submissions[0].state='reviewed';tasks[0].submissions[0].feedback=args.review_feedback;return{data:null,error:null};}throw Error(name);},from:()=>({insert:values=>({select:()=>({single:async()=>{writes.push(values);tasks=[{id:'task',...values,lesson_title:'Homework lesson',class_name:'Class',unit:'A1',submissions:[{student_id:'student',student_name:'Learner',state:'submitted',submitted_at:'2026-11-16T10:00:00Z'}]}];return{data:{id:'task'},error:null};}})})})};
  const ctx={client,language:'ru',classId:'class',className:'Class',openModal,modalCard,canAssign:true,canReview:true,lessons:[{id:'lesson',title:'Homework lesson',unit:'A1'}],hasHomework:()=>true,openAnswers(){}};
  try{await SlovaHomework.openTeacher(ctx);modalCard.querySelector('[data-homework-new]').click();const form=modalCard.querySelector('[data-homework-form]');form.elements.due.value='2026-12-01T18:30';form.elements.instructions.value='Read and answer';form.requestSubmit();await new Promise(resolve=>setTimeout(resolve,20));assert(writes.length===1&&writes[0].class_id==='class','Не назначено нужному классу');assert(writes[0].due_at===new Date('2026-12-01T18:30').toISOString(),'Потерян часовой пояс срока');modalCard.querySelector('[data-homework-review]').click();const review=modalCard.querySelector('[data-homework-review-form]');review.elements.feedback.value='Good work';review.requestSubmit();await new Promise(resolve=>setTimeout(resolve,20));assert(reviews[0].expected_submitted_at==='2026-11-16T10:00:00Z','Не проверяется версия сдачи');assert(modalCard.textContent.includes('Good work')&&modalCard.textContent.includes('Проверено'),'Не показан результат проверки');tasks[0].submissions[0].state='submitted';await SlovaHomework.openTeacher({...ctx,canAssign:false,canReview:false});assert(!modalCard.querySelector('[data-homework-new]')&&!modalCard.querySelector('[data-homework-review]'),'Директор может назначать или проверять');}finally{closeModal();}
 });
 await run('Пометки учителя сохраняются в настройках и возвращаются в редактор',async()=>{
  currentLanguage='ru';reset();const section=data.lessons[0].sections[0];section.activities=[{id:'qa-photo',type:'image',content:'https://school.example/photo.png',settings:{}}];openLessonEditor(data.lessons[0],'qa-intro',0);
  const toggle=pageContent.querySelector('[data-photo-interactive-toggle]');assert(toggle&&!toggle.checked,'Обычное фото стало заданием автоматически');
  const panel=pageContent.querySelector('[data-builder-preview]');
  const write=panel.querySelector('[data-photo-tool="input"]');
  assert(write&&write.getClientRects().length,'Кнопка ввода скрыта, когда фото только для просмотра учеником');
  toggle.click();assert(activeDraftSection().activities[0].settings.photoInteractive===true,'Не включилось написание на фото для ученика');toggle.click();
  assert(activeDraftSection().activities[0].settings.photoInteractive===false,'Не выключилось написание на фото');
  let image=panel.querySelector('img');image.src='wide.svg';await image.decode();
  write.click();
  const firstCanvas=panel.querySelector('canvas'),firstRect=firstCanvas.getBoundingClientRect();
  firstCanvas.dispatchEvent(new PointerEvent('pointerdown',{button:0,clientX:firstRect.left+firstRect.width*.5,clientY:firstRect.top+firstRect.height*.5,pointerId:1}));
  const input=panel.querySelector('[data-photo-field-answer]');
  assert(input&&!input.readOnly&&document.activeElement===input,'Ввод на фото не открывается');
  input.value='Slovenský text';input.dispatchEvent(new InputEvent('input',{bubbles:true}));
  assert(document.activeElement===input&&input.isConnected,'Сохранение текста прерывает ввод');
  assert(activeDraftSection().activities[0].settings.imageAnnotations['https://school.example/photo.png'][0].text==='Slovenský text','Текст на фото не попал в редактор');
  panel.querySelector('[data-photo-tool="text"]').click();panel.querySelector('[data-photo-caption]').value='Подпись учителя';const canvas=panel.querySelector('canvas'),rect=canvas.getBoundingClientRect();canvas.dispatchEvent(new PointerEvent('pointerdown',{button:0,clientX:rect.left+10,clientY:rect.top+20,pointerId:1}));
  const saved=activeDraftSection().activities[0].settings.imageAnnotations;assert(saved?.['https://school.example/photo.png']?.some(op=>op.text==='Подпись учителя'),'Настройки урока не обновились');
  assert(pageContent.querySelector('[data-builder-preview] [data-photo-editor]'),'Пометки не попали в предварительный просмотр');
  const student={id:'qa-member',name:'Learner'},activity=activeDraftSection().activities[0];liveProgressRows.set(student.id,{answers:{[activityProgressKey(activity,0)]:{response:JSON.stringify(saved),correct:null,draft:true}}});const liveMarkup=renderLiveAnswerPanel(student,activity,0);assert(liveMarkup.includes('data-photo-editor')&&!liveMarkup.includes('data-photo-editable'),'Ответ не показывается учителю как рисунок');
  openLessonEditor({...data.lessons[0],sections:[{...section,activities:[structuredClone(activity)]}]},'qa-intro',0);
  assert(pageContent.querySelector('[data-builder-preview] [data-photo-field-answer]')?.value==='Slovenský text','Текст не вернулся после открытия редактора');
  const reopenedPanel=pageContent.querySelector('[data-builder-preview]');
  reopenedPanel.querySelector('[data-photo-clear]').click();assert(activeDraftSection().activities[0].settings.imageAnnotations['https://school.example/photo.png'].length===0,'Очистка не сохранена');
 });
 await run('Учитель печатает прямо в фото в режиме урока и сохраняет без редактора',async()=>{
  const before={user:currentUser,api:window.teacherWorkspaceApi,client:window.supabaseClient};let fail=true;const writes=[];
  try{
   currentLanguage='ru';reset();data.lessons[0].sections[0].activities=[{id:'qa-direct-photo',type:'image',content:'https://school.example/photo.png',settings:{photoInteractive:true}}];
   currentUser={id:'qa-teacher'};window.supabaseClient={};window.teacherWorkspaceApi={saveWorkspace:async(client,user,snapshot)=>{if(fail)throw Error('Test offline');writes.push(snapshot);}};
   openLessonPreview(data.lessons[0].id);
   const host=pageContent.querySelector('[data-photo-live-index]');assert(host&&lessonWorkspaceMode==='preview','Нужно переключаться в редактор');const img=host.querySelector('img');img.src='wide.svg';await img.decode();const canvas=host.querySelector('canvas'),r=canvas.getBoundingClientRect();canvas.dispatchEvent(new PointerEvent('pointerdown',{button:0,pointerId:15,clientX:r.left+r.width*.4,clientY:r.top+r.height*.4}));
   const input=host.querySelector('[data-photo-field-answer]');assert(input&&document.activeElement===input,'Нет ввода на фото');input.value='í';input.dispatchEvent(new InputEvent('input',{bubbles:true}));host.querySelector('[data-save-photo-live]').click();await new Promise(resolve=>setTimeout(resolve,20));
   assert(host.querySelector('[data-photo-live-status]').textContent.includes('Не сохранено')&&input.value==='í','Сбой потерял ответ или выдан за успех');fail=false;host.querySelector('[data-save-photo-live]').click();await new Promise(resolve=>setTimeout(resolve,20));assert(writes.length===1&&writes[0].lessons[0].sections[0].activities[0].settings.imageAnnotations['https://school.example/photo.png'][0].text==='í','Текст не сохранён в урок');
   assert(host.querySelector('[data-photo-live-status]').textContent.includes('Сохранено')&&lessonWorkspaceMode==='preview','Не сохранилось в режиме урока');
  }finally{currentUser=before.user;window.teacherWorkspaceApi=before.api;window.supabaseClient=before.client;}
 });
 await run('Фотоответы приходят в основной снимок, считаются в прогрессе и восстанавливаются после переподключения',async()=>{
  const before={user:currentUser,api:window.teacherWorkspaceApi,client:window.supabaseClient};let onEvent,onStatus,rows=[];
  try{
   currentLanguage='ru';reset();const lesson=data.lessons[0];lesson.classIds=['qa-class'];lesson.sections=[{id:'qa-intro',title:'Photo',activities:[{id:'00000000-0000-4000-8000-000000000099',type:'image',content:'https://school.example/photo.png',settings:{photoInteractive:true}}]}];lesson.homeworkSections=[];
   data.classes[0].studentRecords=[{id:'qa-member',display_name:'First learner'},{id:'qa-member2',display_name:'Second learner'}];
   currentUser={id:'qa-teacher'};window.supabaseClient={removeChannel:async()=> 'ok'};window.teacherWorkspaceApi={loadLessonProgress:async()=>structuredClone(rows),subscribeLessonProgress:(client,id,event,status)=>{onEvent=event;onStatus=status;return {};}};
   openLessonPreview(lesson.id);await new Promise(resolve=>setTimeout(resolve,10));onStatus('SUBSCRIBED');await new Promise(resolve=>setTimeout(resolve,10));
   const ownHost=pageContent.querySelector('[data-photo-live-index]');assert(!ownHost.closest('details'),'Редактор скрыт в пометках учителя');const img=ownHost.querySelector('img');img.src='wide.svg';await img.decode();const canvas=ownHost.querySelector('canvas'),r=canvas.getBoundingClientRect();canvas.dispatchEvent(new PointerEvent('pointerdown',{button:0,pointerId:31,clientX:r.left+r.width*.6,clientY:r.top+r.height*.6}));const ownInput=ownHost.querySelector('[data-photo-field-answer]');const ownId=ownInput.dataset.photoFieldAnswer;ownInput.value='Teacher note';ownInput.dispatchEvent(new InputEvent('input',{bubbles:true}));
   const key='b'+lesson.sections[0].activities[0].id,url='https://school.example/photo.png';const response=word=>JSON.stringify({[url]:[{type:'input',id:'gap',x:100,y:100,w:100,h:40,text:word}]});
   const row={student_id:'qa-member',class_id:'qa-class',lesson_id:lesson.id,answers:{[key]:{response:response('áno'),correct:null,draft:true}}};onEvent({eventType:'UPDATE',new:row});
   let live=pageContent.querySelector('[data-live-photo-answer]');assert(live.querySelector('[data-photo-field-answer]').value==='áno','Слово не появилось на основной фотографии');assert(live.querySelector('[data-photo-field-answer]').readOnly,'Учитель меняет ответ ученика');assert(pageContent.querySelector('[data-live-student-id="qa-member"]').textContent.includes('1/1'),'Фото не учтено в счётчике');assert(pageContent.querySelector(`[data-photo-live-index] [data-photo-field-answer="${ownId}"]`).value==='Teacher note','Обновление потеряло несохранённые пометки учителя');assert(document.activeElement===pageContent.querySelector(`[data-photo-live-index] [data-photo-field-answer="${ownId}"]`),'Обновление прервало ввод учителя');assert(live.querySelector('.live-answer-response').textContent.includes('Пометки'),'Сохранённая фотография подписана как отсутствие ответа');
   pageContent.querySelector('[data-live-student-id="qa-member2"]').click();assert(!pageContent.querySelector('[data-live-photo-answer] [data-photo-field-answer="gap"]'),'Ответ одного ученика показан другому');pageContent.querySelector('[data-live-student-id="qa-member"]').click();assert(pageContent.querySelector('[data-live-photo-answer] [data-photo-field-answer]').value==='áno','Ответ потерялся после переключения');
   onStatus('CHANNEL_ERROR');rows=[{...row,answers:{[key]:{response:response('nové slovo'),correct:null,draft:true}}}];onStatus('SUBSCRIBED');await new Promise(resolve=>setTimeout(resolve,10));assert(pageContent.querySelector('[data-live-photo-answer] [data-photo-field-answer]').value==='nové slovo','Пропущенные ответы не загрузились после переподключения');
  }finally{stopLiveProgressSubscription();teacherPhotoDrafts.clear();currentUser=before.user;window.teacherWorkspaceApi=before.api;window.supabaseClient=before.client;}
 });
 await run('Одинаковые переводы в парах взаимозаменяемы, а счётчик учителя считает слова и карточки',()=>{
  reset();const lesson=data.lessons[0],ids=[1,2,3].map(n=>'00000000-0000-4000-8000-00000000007'+n);
  lesson.sections=[{id:'qa-intro',title:'Pairs',activities:[{id:ids[0],type:'match',prompt:'',content:'pes [zviera]\nmačka [zviera]\nruža [kvet]',answer:''},{id:ids[1],type:'drag-words',prompt:'',content:'pes\ndom',answer:'',settings:{letters:true}},{id:ids[2],type:'flashcards',prompt:'',content:'dom [дом]',answer:''}]}];lesson.homeworkSections=[];lesson.classIds=[];openLessonPreview(lesson.id);
  const card=pageContent.querySelector('[data-preview-activity="0"]');
  for(const [picks,right] of [[['1','0','2'],true],[['2','0','1'],false]]){card.querySelectorAll('[data-match-index]').forEach((select,index)=>{select.value=picks[index];select.dispatchEvent(new Event('change',{bubbles:true}));});assert(card.querySelector('[data-preview-result]').classList.contains(right?'correct':'incorrect'),'Неверная оценка пар '+picks);}
  const words=window.SlovaExerciseFormat.prepare(lesson.sections[0].activities[1]).questions;
  liveProgressRows=new Map([['qa',{answers:{...Object.fromEntries(words.map(word=>['b'+ids[1]+'.q'+word.id,{response:['x'],correct:false}])),['b'+ids[2]]:{response:['know'],correct:null,draft:true}}}]]);
  const progress=liveStudentAnswerProgress(lesson,'qa',lessonProgressIndexes(lesson));liveProgressRows=new Map();
  assert(progress.answered===3&&progress.total===4,'Счётчик учителя '+JSON.stringify(progress));
 });
 await run('Промпт копируется, а ответ чата целиком превращается в задания',async()=>{
  try{
   openLessonEditor(data.lessons[0],'qa-intro',0);openLessonTextImport();
   const modal=modalCard,source=modal.querySelector('#lessonImportSource'),wish=modal.querySelector('#lessonImportTopic');
   wish.value='только страницы 1–5';wish.dispatchEvent(new Event('input'));
   const prompt=modal.querySelector('#lessonImportPrompt').value;
   assert(prompt.includes('только страницы 1–5')&&!prompt.includes('undefined'),'Промпт собран неверно');
   const example=prompt.split('```')[1];
   source.value='Конечно, вот урок:\n```'+example+'```\nУдачи!';source.dispatchEvent(new Event('input'));
   modal.querySelector('[data-import-check]').click();
   assert(!modal.querySelector('[data-import-errors]').textContent,'Ошибки: '+modal.querySelector('[data-import-errors]').textContent);
   assert(!modal.querySelector('[data-import-append]').disabled,'Нельзя добавить');
   const preview=modal.querySelector('[data-import-preview]');
   assert(preview.querySelectorAll('.preview-activity').length>=20,'Показаны не все задания');
   assert(preview.querySelector('.sequence-letters')&&preview.querySelector('[data-find-errors]')&&preview.querySelector('.lesson-link-button'),'Буквы, ошибки или ссылка не показаны');
   assert(modal.scrollWidth<=modal.clientWidth+1,'Окно шире экрана');
  }finally{closeModal();}
 });
 await run('PDF читается в браузере: пропуски подсвечены, картинка вырезана на своё место, разделы и список работают',async()=>{
  const upload=uploadLessonImage,uploaded=[],wait=async(check,name)=>{for(let i=0;i<150;i++){if(check())return;await new Promise(r=>setTimeout(r,100));}throw Error('Не дождались: '+name);};
  try{
   currentLanguage='ru';reset();draftSections.splice(1);draftSections[0].activities=[];draftHomeworkSections.splice(0,9,{id:'hw',title:'Домашнее задание',activities:[]});
   uploadLessonImage=async file=>{uploaded.push(file);return 'https://school.example/'+uploaded.length+'.png';};
   openLessonTextImport();const modal=modalCard,$=s=>modal.querySelector(s),source=$('#lessonImportSource');
   source.value='#Plan:\n1 | 1 | Doplň sloveso | GapFill | 3\n2 | 1 | Obrázky | DragWords | 2\n3 | 2 | Vzor žena | Image | 0\n\n#Section: Rodina\n#GapFill: Moja rodina\n@1\n+Doplň sloveso byť:\nJa [som] doma a ty [si] v škole.\n#DragWords: Spojte slová s obrázkami\n@2\n{p1-1} [otec]\n{p1-2} [mama]\n#Homework: Domáca úloha\n#Writing: Napíš\nOpíš rodinu.\n#End:';
   source.dispatchEvent(new Event('input'));
   const bytes=Uint8Array.from(atob('__QA_PDF__'),c=>c.charCodeAt(0)),transfer=new DataTransfer();transfer.items.add(new File([bytes],'lekcia.pdf',{type:'application/pdf'}));
   $('[data-import-pdf]').open=true;const file=$('[data-import-pdf-file]');file.files=transfer.files;file.dispatchEvent(new Event('change',{bubbles:true}));
   await wait(()=>$('[data-pdf-view] canvas')||/Не удалось/.test($('[data-import-pdf-status]').textContent),'страница PDF');
   assert($('[data-pdf-view] canvas'),'PDF не открылся: '+$('[data-import-pdf-status]').textContent);
   assert(!$('.import-pdf-mark'),'Подсвечен перенесённый текст: '+$('[data-pdf-side]').textContent);
   assert([...modal.querySelectorAll('[data-pdf-go]')].map(b=>b.textContent).join()==='2,3','Страницы: '+$('[data-pdf-side]').textContent);
   const view=$('[data-pdf-view]'),canvas=$('[data-pdf-view] canvas'),image=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height),box={l:1e9,t:1e9,r:0,b:0};
   for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){const i=(y*canvas.width+x)*4,d=image.data;if(Math.abs(d[i]-244)<6&&Math.abs(d[i+1]-211)<6&&Math.abs(d[i+2]-94)<6){box.l=Math.min(box.l,x);box.t=Math.min(box.t,y);box.r=Math.max(box.r,x);box.b=Math.max(box.b,y);}}
   assert(box.r>box.l,'Картинка не нарисована');
   const area=canvas.getBoundingClientRect(),k=area.width/canvas.width,go=(type,x,y)=>view.dispatchEvent(new PointerEvent(type,{button:0,pointerId:5,bubbles:true,clientX:area.left+x*k,clientY:area.top+y*k}));
   go('pointerdown',box.l,box.t);go('pointermove',box.r,box.b);go('pointerup',box.r,box.b);
   assert(!$('[data-pdf-cut]').hidden&&$('[data-pdf-insert]').textContent.includes('1-1'),'Кнопка: '+$('[data-pdf-insert]').textContent);
   $('[data-pdf-insert]').click();await wait(()=>source.value.includes('https://school.example/1.png'),'картинка');
   assert(source.value.includes('![image.png](https://school.example/1.png) [otec]\n{p1-2} [mama]'),'Картинка не на месте');
   const cut=await createImageBitmap(uploaded[0]),probe=document.createElement('canvas');probe.width=cut.width;probe.height=cut.height;probe.getContext('2d').drawImage(cut,0,0);
   const corner=probe.getContext('2d').getImageData(12,12,1,1).data,middle=probe.getContext('2d').getImageData(cut.width>>1,cut.height>>1,1,1).data;
   assert(cut.width>=220&&Math.abs(corner[0]-244)<6&&Math.abs(middle[1]-134)<6,'Вырезано не то: '+[cut.width,cut.height,...corner,...middle]);
   $('[data-import-check]').click();
   const list=$('[data-import-list]').textContent;
   assert(list.includes('нет в уроке')&&list.includes('пунктов 2 из 3')&&/Страницы PDF, которых нет в списке: 3/.test(list)&&list.includes('Не вставлены картинки'),'Список: '+list);
   modal.querySelector('[data-pdf-go="2"]').click();await wait(()=>modal.querySelectorAll('.import-pdf-mark').length>=5,'подсветка');
   assert($('[data-pdf-side]').textContent.includes('kaviareň')&&modal.scrollWidth<=modal.clientWidth+1,'Нет списка пропущенного');
   const paper=$('[data-pdf-view] canvas').getBoundingClientRect(),drag=(type,x,y)=>view.dispatchEvent(new PointerEvent(type,{button:0,pointerId:6,bubbles:true,clientX:paper.left+paper.width*x,clientY:paper.top+paper.height*y}));
   source.setSelectionRange(source.value.length,source.value.length);drag('pointerdown',.05,.05);drag('pointermove',.95,.5);drag('pointerup',.95,.5);$('[data-pdf-insert]').click();await wait(()=>source.value.includes('/2.png'),'таблица');
   assert(!$('.import-pdf-mark')&&source.value.includes('#Image: Obrázok\nhttps://school.example/2.png')&&source.value.includes('{p1-2}'),'Текст вырезанной таблицы считается пропущенным');
   source.value=source.value.replace(/#Image: Obrázok\nhttps:\S+\s*/,'');source.dispatchEvent(new Event('input'));$('[data-import-check]').click();
   $('[data-import-append]').click();
   assert(draftSections.length===1&&draftSections[0].title==='Rodina'&&draftSections[0].activities.length===2&&draftHomeworkSections.length===1&&draftHomeworkSections[0].activities.length===1,'Разделы: '+JSON.stringify(draftSections.map(s=>[s.title,s.activities.length])));
   showLessonReadiness();assert(modalCard.textContent.includes('Стоит проверить')&&modalCard.textContent.includes('Не вставлены картинки'),'Проверка урока молчит');
  }finally{uploadLessonImage=upload;closeModal();clearTimeout(lessonDraftAutosaveTimer);}
 });
 await run('Одно задание изменили двое: оба варианта видны, выбор сохраняется, открытый урок обновляется',async()=>{
  const before={user:currentUser,api:window.teacherWorkspaceApi,client:window.supabaseClient};const calls=[];let answer;const pause=()=>new Promise(r=>setTimeout(r,60));
  try{
   currentLanguage='ru';reset();const lesson=data.lessons[0],id=lesson.id,Merge=window.SlovaLessonMerge;lessonWorkspaceMode='';editingLessonId=null;
   lesson.sections[0].activities=[{id:'00000000-0000-4000-8000-000000000101',type:'text',prompt:'Моё',content:'мой текст'},{id:'00000000-0000-4000-8000-000000000102',type:'text',prompt:'Два',content:'два'}];ensureActivityBlockIds([...lesson.sections,...(lesson.homeworkSections||[])]);lesson.activities=lesson.sections.flatMap(s=>s.activities);
   const theirs={id:'00000000-0000-4000-8000-000000000101',type:'text',prompt:'Чужое',content:'<b>чужой</b>'};
   currentUser={id:'qa-teacher'};window.supabaseClient={};
   window.teacherWorkspaceApi={acceptLesson:x=>calls.push(['accept',x]),acceptActivity:(x,block)=>calls.push(['activity',x,block.id]),newerLesson:async()=>null,
    saveWorkspace:async()=>{calls.push(['save',data.lessons[0].sections[0].activities[0].content]);const list=answer?[answer()]:[];answer=null;return list;}};
   const conflict=()=>{const mine=Merge.clone(Merge.body(data.lessons[0])),joined=Merge.clone(mine);joined.sections[0].activities[0]=theirs;joined.sections[0].activities[1].content='два, новое';return {id,title:lesson.title,mine,lesson:joined,conflicts:[{id:'00000000-0000-4000-8000-000000000101',title:'Моё',mine:mine.sections[0].activities[0],theirs}],fresh:true};};
   answer=conflict;await persistWorkspaceChange(structuredClone(data));
   assert(!modalBackdrop.hidden&&modalCard.querySelectorAll('.sync-versions pre').length===2&&modalCard.textContent.includes('<b>чужой</b>'),'Нет окна выбора');
   assert(data.lessons[0].sections[0].activities[1].content==='два, новое','Правка другого задания не показана');
   modalCard.querySelector('[data-sync-keep="mine"]').click();await pause();
   assert(modalBackdrop.hidden&&data.lessons[0].sections[0].activities[0].content==='мой текст'&&calls.at(-1)[1]==='мой текст'&&calls.some(c=>c[0]==='activity'),'Мой вариант не сохранён '+JSON.stringify(calls));
   answer=conflict;await persistWorkspaceChange(structuredClone(data));modalCard.querySelector('[data-sync-keep="theirs"]').click();await pause();
   assert(data.lessons[0].sections[0].activities[0].content===theirs.content,'Чужой вариант не взят');
   // An open lesson takes the newest version, but never over something already typed.
   const known=Merge.clone(Merge.body(data.lessons[0])),newest=Merge.clone(known);newest.sections[0].activities[1].content='самое новое';
   window.teacherWorkspaceApi.newerLesson=async()=>({known,lesson:Merge.clone(newest)});
   openLessonPreview(id);await pause();assert(pageContent.textContent.includes('самое новое'),'Просмотр показывает старый урок ');
   const second=Merge.clone(Merge.body(data.lessons[0])),later=Merge.clone(second);later.sections[0].activities[1].content='позже';window.teacherWorkspaceApi.newerLesson=async()=>({known:second,lesson:later});
   openLessonEditor(data.lessons[0],'qa-intro',0);draftSections[0].activities[0].content='печатаю';scheduleLessonDraftAutosave();await pause();
   assert(draftSections[0].activities[0].content==='печатаю'&&draftSections[0].activities[1].content==='самое новое','Набранное потеряно');
   clearTimeout(lessonDraftAutosaveTimer);
   openLessonEditor(data.lessons[0],'qa-intro',0);await pause();assert(draftSections[0].activities[1].content==='позже','Редактор открыл старый урок');
  }finally{closeModal();clearTimeout(lessonDraftAutosaveTimer);currentUser=before.user;window.teacherWorkspaceApi=before.api;window.supabaseClient=before.client;}
 });
 await run('Блок на нескольких языках: вкладки, карточка-правило и перевод',()=>{
  const site=localStorage.getItem('siteLanguage');localStorage.removeItem('lessonLanguage');localStorage.setItem('siteLanguage','ru');currentLanguage='ru';
  try{
   reset();draftSections[0].activities=[{id:crypto.randomUUID(),type:'text',prompt:'Заметка',content:'Правило є тут',answer:'',settings:{note:true,studentVisible:true}}];expandedActivityBlocks.add(draftSections[0].activities[0]);render();
   const box=()=>pageContent.querySelector('.builder-block'),$=s=>box().querySelector(s),block=()=>draftSections[0].activities[0],type=html=>{const field=$('.visual-rich-editor');field.innerHTML=html;field.dispatchEvent(new Event('input',{bubbles:true}));};
   $('[data-edit-language="ru"]').click();assert(block().content==='[ua]\nПравило є тут','Текст не стал украинской версией: '+block().content);
   assert(!$('.visual-rich-editor').textContent.trim(),'Новая версия не пустая');type('<h1>Правило</h1><p><b>stretn</b><i>em</i></p>');
   assert(block().content==='[ua]\nПравило є тут\n[ru]\n# Правило\n**stretn***em*','Версии: '+block().content);
   $('[data-rule-card]').click();assert(block().content.startsWith('[rule]\n[ua]')&&$('[data-builder-preview] .rule-card'),'Нет карточки: '+block().content);
   const visible=()=>[...$('[data-builder-preview]').querySelectorAll('[data-lesson-version]')].filter(x=>!x.hidden).map(x=>x.dataset.lessonVersion).join();
   assert(visible()==='ru','Показана версия '+visible());$('[data-builder-preview] [data-lesson-language="ua"]').click();assert(visible()==='ua','Кнопка языка не работает');
   $('[data-edit-language="ua"]').click();assert($('.visual-rich-editor').textContent.includes('Правило є тут'),'Не открылась украинская версия');
   $('[data-translation-answer]').value='```\n@1\n[en]\n# Rule\n[ru]\nчужое\n```';$('[data-translation-apply]').click();
   assert(block().content.endsWith('[en]\n# Rule')&&!block().content.includes('чужое'),'Перевод: '+block().content);assert($('[data-translation-status]').textContent.includes('1'),'Нет сообщения');
   $('[data-rule-card]').click();assert(block().content.startsWith('[ua]'),'Карточка не выключилась');
   draftSections[0].activities=[{id:crypto.randomUUID(),type:'text',prompt:'',content:'| Pád | Sg. |\n| --- | --- |\n| N | pes |',answer:'',settings:{note:true}}];expandedActivityBlocks.add(block());render();
   $('.visual-rich-editor').dispatchEvent(new Event('input',{bubbles:true}));assert(block().content==='| Pád | Sg. |\n| --- | --- |\n| N | pes |','Таблица: '+block().content);
   showLessonReadiness();assert(!modalCard.querySelector('[data-lesson-translation]'),'Словацкий текст просят перевести');closeModal();
   block().content='Правило ы';showLessonReadiness();const form=modalCard.querySelector('[data-lesson-translation]');assert(form,'Нет перевода урока');
   form.querySelector('[data-translation-answer]').value='@1\n[ua]\nПравило є\n[en]\nRule';form.querySelector('[data-translation-apply]').click();
   assert(modalBackdrop.hidden&&block().content==='[ua]\nПравило є\n[ru]\nПравило ы\n[en]\nRule','Урок: '+block().content);
  }finally{closeModal();clearTimeout(lessonDraftAutosaveTimer);localStorage.removeItem('lessonLanguage');site===null?localStorage.removeItem('siteLanguage'):localStorage.setItem('siteLanguage',site);}
 });
 await run('Язык фото и слова под фото',()=>{
  const site=localStorage.getItem('siteLanguage');localStorage.setItem('siteLanguage','ru');currentLanguage='ru';
  try{
   reset();draftSections[0].activities=[{id:crypto.randomUUID(),type:'image',prompt:'',content:'https://school.example/ua.png\nhttps://school.example/ru.png',answer:'',settings:{}}];expandedActivityBlocks.add(draftSections[0].activities[0]);render();
   const block=()=>draftSections[0].activities[0],$=s=>pageContent.querySelector('.builder-block '+s),pick=(n,v)=>{const field=$('[data-strip-language="'+n+'"]');field.value=v;field.dispatchEvent(new Event('change',{bubbles:true}));};
   pick(0,'ua');assert(block().content==='https://school.example/ua.png#lang=ua\nhttps://school.example/ru.png','Язык: '+block().content);assert($('[data-strip-language="0"]').value==='ua','Выбор не показан');
   const words=$('[data-photo-caption="en"]');words.value='cena — price';words.dispatchEvent(new Event('input',{bubbles:true}));assert(block().settings.description==='[en]\ncena — price','Слова: '+block().settings.description);
   const html=renderPreviewActivity(block(),0);assert(html.includes('data-picture-languages="ua"')&&html.includes('cena — price'),'Просмотр без версий');
  }finally{clearTimeout(lessonDraftAutosaveTimer);site===null?localStorage.removeItem('siteLanguage'):localStorage.setItem('siteLanguage',site);}
 });
 await run('Нет ошибок JavaScript при работе кнопок',()=>{assert(!window.qaErrors.length,window.qaErrors.join('; '));});
 clearTimeout(lessonDraftAutosaveTimer);
 lessonWorkspaceMode='';data=structuredClone(original);activeView='lessons';selectedLessonUnit='A1';searchQuery='';render();
 const report=document.createElement('div');report.id='qa-report';report.style='position:fixed;inset:20px;z-index:99999;background:#0f191e;color:#dff5e7;overflow:auto;padding:20px;white-space:pre-wrap;font-size:16px';report.textContent=results.join('\n')+'\nTOTAL '+results.length+'; FAIL '+results.filter(x=>x.startsWith('FAIL')).length;const lines=report.textContent.split('\n');report.textContent='';for(const line of lines){const p=document.createElement('p');p.textContent=line;p.style='margin:4px 0';report.append(p);}document.body.append(report);
})();
