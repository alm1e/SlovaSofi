// Runs isolated production UI fixtures in an installed Chromium browser.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),out=path.join(root,'artifacts/private-backups/browser-qa'+(process.env.QA_PORT?'-'+process.env.QA_PORT:''));// QA_PORT lets several runs with different QA_PAGES work at the same time.
fs.mkdirSync(out,{recursive:true});
for(const [name,width,height] of [['wide',1200,600],['tall',600,1200]])fs.writeFileSync(path.join(out,name+'.svg'),`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#f4d35e"/><circle cx="100" cy="100" r="60" fill="#168653"/></svg>`);
const read=name=>fs.readFileSync(path.join(root,name),'utf8'),write=(name,text)=>fs.writeFileSync(path.join(out,name),text),url=name=>pathToFileURL(path.join(out,name)).href;
// Test copies contain inline scripts, which the real pages forbid.
function isolate(name){return read(name).replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/,'').replace(/<script src="[^"]*(?:supabase|teacher-data)[^"]*"><\/script>/g,'').replaceAll('href="assets/',`href="${pathToFileURL(root).href}/assets/`).replaceAll('src="assets/',`src="${pathToFileURL(root).href}/assets/`);}
let teacher=read('assets/js/teacher.js');
const teacherStart='loadCurrentUser().catch((error) => {\n    console.error("Failed to load current user:", error);\n});';
if(!teacher.includes(teacherStart))throw Error('Teacher startup changed');
teacher=teacher.replace(teacherStart,'')+read('tests/browser/teacher-fixture.js');write('teacher-fixture.js',teacher);
let html=isolate('teacher.html').replace(/src="[^"]*\/assets\/js\/teacher.js"/,`src="${url('teacher-fixture.js')}"`);
html=html.replace('</body>','<pre id="qa-log"></pre></body>');
const child=html.replace('</body>',"<script>openLessonEditor(data.lessons[0],'qa-intro',0);</script></body>");
write('teacher-ui.js',read('tests/browser/teacher-ui.js').replace('__QA_CHILD_HTML__',JSON.stringify(child)).replace('__QA_PDF__',fs.readFileSync(path.join(root,'tests/browser/lesson.pdf')).toString('base64')));
write('teacher.html',html.replace('</body>',`<script src="${url('teacher-ui.js')}"></script></body>`));
function workspaceReport(testFunction) {
    return `<pre id="qa-report"></pre><script>
    window[${JSON.stringify(testFunction)}]().catch(error=>['FAIL '+error.message]).then(results=>{
        const failed=results.filter(result=>result.startsWith('FAIL')).length;
        document.querySelector('#qa-report').textContent=[...results,'TOTAL '+results.length+'; FAIL '+failed].join('\\n');
    });
    </script>`;
}
write('teacher-workspace.html',html.replace('</body>',`<script src="${pathToFileURL(path.join(root,'tests/browser/lesson-improvements.js')).href}"></script>${workspaceReport('qaRunLessonImprovements')}</body>`));
write('live-photo-ui.js',read('tests/browser/live-photo-ui.js'));
write('live-photo.html',html.replace('</body>',`<script src="${url('live-photo-ui.js')}"></script></body>`));
let student=read('assets/js/student.js');
const studentStart='start().catch((error) => {\n        console.error("Could not start the student dashboard.", error);\n        showError(text("loadError"), error);\n    });';
if(!student.includes(studentStart))throw Error('Student startup changed');
student=student.replace(studentStart,read('tests/browser/student-ui.js')+'\n'+read('tests/browser/student-improvements.js'));
const start=student.indexOf('    async function invokeLessonApi('),end=student.indexOf('    function responseForActivity(',start);
if(start<0||end<0)throw Error('Student requests changed');
student=student.slice(0,start)+`    async function invokeLessonApi(payload) {qaRequests.push(structuredClone(payload));if(payload.action==='load'){const lesson=structuredClone(qaLesson);let index=0;lesson.sections.forEach(section=>section.activities.forEach(activity=>{activity.index=index++;}));lesson.classId=payload.classId||'qa-class';return {lesson,className:'Тестовый класс'};}return {answers:payload.activityIndex!==undefined?{['a'+payload.activityIndex]:{response:payload.response,correct:null,draft:true}}:{},completed:false,correct:true,reviewRequired:typeof payload.response==='object'&&!Array.isArray(payload.response)};}\n`+student.slice(end);
write('student-fixture.js',student);
const studentHtml=isolate('student.html').replace(/src="[^"]*\/assets\/js\/student.js"/,`src="${url('student-fixture.js')}"`);
write('student.html',studentHtml);
write('student-workspace.html',studentHtml.replace('</body>',workspaceReport('qaRunStudentImprovements')+'</body>'));
const publicPages=Object.fromEntries(['index.html','login.html','reset-password.html','teacher-setup.html','join.html','privacy.html'].map(name=>[name,isolate(name)]));
write('public.html',`<meta charset="utf-8"><div id="qa-report"></div><script>
const pages=${JSON.stringify(publicPages).replace(/</g,'\\u003c')},results=[],report=document.querySelector('#qa-report');
(async()=>{for(const [name,html]of Object.entries(pages))for(const [width,height] of [[320,568],[360,800],[667,375],[768,1024],[1440,900],[2560,1440]]){
 const frame=document.createElement('iframe');frame.style='position:fixed;inset:0;width:'+width+'px;height:'+height+'px;border:0';
 const loaded=new Promise(r=>frame.onload=r);frame.srcdoc=html;document.body.append(frame);await loaded;
 await new Promise(r=>frame.contentWindow.requestAnimationFrame(()=>frame.contentWindow.requestAnimationFrame(r)));
 try{const d=frame.contentDocument;if(!d.querySelector('h1'))throw Error('Missing title');const checkOverflow=()=>{if(d.documentElement.scrollWidth>d.documentElement.clientWidth+1)throw Error('Horizontal overflow: '+[...d.body.querySelectorAll('*')].filter(el=>{const rect=el.getBoundingClientRect();return rect.width>0&&(rect.right>d.documentElement.clientWidth+1||rect.left< -1);}).slice(0,5).map(el=>el.tagName+'.'+el.className).join(', '));};checkOverflow();
 for(const lang of ['ua','ru','en','sk','kk']){d.querySelector('[data-lang="'+lang+'"]')?.click();if(d.body.textContent.includes('undefined'))throw Error('Missing translation');checkOverflow();}
 const toggle=d.querySelector('[data-theme-toggle]');if(toggle){const before=d.documentElement.dataset.theme;toggle.click();if(d.documentElement.dataset.theme===before)throw Error('Theme did not change');checkOverflow();}
 if(name==='index.html'){
   if(d.querySelector('a[href="#"]'))throw Error('Unlinked action');
   const booking=d.querySelector('#home a');
   if(d.querySelector('#teachers, .teacher-card, a[href="#teachers"]'))throw Error('Hidden teachers are visible');
   if(booking?.href!=='https://t.me/slovasofii')throw Error('Booking does not open the school contact');
   const bar=d.querySelector('.custom-nav'),toggle=d.querySelector('[data-language-toggle]'),menu=d.querySelector('#languageMenu'),account=d.querySelector('.nav-account');
   for(const lang of ['ua','ru','en','sk','kk']){
      toggle.click();if(menu.hidden||toggle.getAttribute('aria-expanded')!=='true')throw Error('Language menu did not open');
      const box=menu.getBoundingClientRect();if(box.left<0||box.right>width||box.bottom>height)throw Error('Language menu is off the screen');
      menu.querySelector('[data-lang="'+lang+'"]').click();if(!menu.hidden||d.activeElement!==toggle)throw Error('Choosing a language did not close the menu');
      const items=[...bar.querySelectorAll('.navbar-brand,.nav-button,.site-theme-toggle,.nav-account')].map(e=>e.getBoundingClientRect());
      if(items.some((r,i)=>i&&(r.left<items[i-1].right||Math.abs(r.top+r.height/2-items[0].top-items[0].height/2)>4)))throw Error('Header items overlap or wrap in '+lang);
      if(!account.innerText.trim()||account.scrollWidth>account.clientWidth+1)throw Error('Account button is cut in '+lang);
   }
   toggle.click();d.dispatchEvent(new frame.contentWindow.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
   if(!menu.hidden||d.activeElement!==toggle)throw Error('Escape did not close the language menu and restore focus');
   toggle.click();d.querySelector('h1').click();if(!menu.hidden)throw Error('A click outside did not close the language menu');
 }
 if(name==='reset-password.html'){
   d.querySelector('[data-lang="en"]').click();
   if(!d.querySelector('[data-lang="en"]').classList.contains('active')||!d.title.includes('Create a new password')||d.querySelector('h1').textContent!=='Reset link unavailable')throw Error('Reset page did not translate after a language change');
 }
 results.push('PASS '+name+' '+width);}catch(e){results.push('FAIL '+name+' '+width+' '+e.message);}finally{frame.remove();}
}report.innerText=results.join('\\n')+'\\nTOTAL '+results.length+'; FAIL '+results.filter(r=>r.startsWith('FAIL')).length;})();</script>`);
write('photo-ui.js',read('tests/browser/photo-ui.js'));
write('photo.html',`<!doctype html><html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="${pathToFileURL(root).href}/assets/css/photo-editor.css"><body style="margin:16px;font-family:sans-serif"><div id="photo-fixture"></div><script src="${pathToFileURL(root).href}/assets/js/photo-annotations.js"></script><script src="${pathToFileURL(root).href}/assets/js/photo-gap-detector.js"></script><script src="${pathToFileURL(root).href}/assets/js/photo-editor.js"></script><script src="photo-ui.js"></script></body></html>`);
const mobileFixtures=require('./mobile-block-fixtures.cjs')(root);
write('mobile-block-fixtures.js','window.MobileBlockFixtures='+JSON.stringify(mobileFixtures)+';');
for(const name of ['mobile-block-audit.js','mobile-teacher-ui.js'])write(name,read('tests/browser/'+name));
const mobileScripts=`<script src="${url('mobile-block-fixtures.js')}"></script><script src="${url('mobile-block-audit.js')}"></script>`;
write('mobile-teacher.html',html.replace('</body>',mobileScripts+`<script src="${url('mobile-teacher-ui.js')}"></script></body>`));
const mobileStudent=read('assets/js/student.js').replace(studentStart,read('tests/browser/mobile-student-ui.js'));
write('mobile-student-fixture.js',mobileStudent);
write('mobile-student.html',isolate('student.html').replace(/src="[^"]*\/assets\/js\/student.js"/,`src="${url('mobile-student-fixture.js')}"`).replace('</head>',mobileScripts+'</head>'));
const browser=process.env.QA_BROWSER||'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe';
const port=Number(process.env.QA_PORT||19346),proc=spawn(browser,['--headless=new','--no-first-run','--no-default-browser-check','--disable-gpu','--allow-file-access-from-files',`--remote-debugging-port=${port}`,`--user-data-dir=${path.join(out,'profile')}`],{stdio:'ignore',windowsHide:true});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
let seq=0,ws,pending=new Map();
async function send(method,params={}){const id=++seq;return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout: '+method));},15000);pending.set(id,{resolve:r=>{clearTimeout(timer);resolve(r);},reject:e=>{clearTimeout(timer);reject(e);}});ws.send(JSON.stringify({id,method,params}));});}
async function evaluate(expression){const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
const keepAlive=setInterval(()=>{},1000);
(async()=>{try{
 let tabs;for(let i=0;i<100;i++){try{tabs=await(await fetch(`http://127.0.0.1:${port}/json`)).json();if(tabs.some(tab=>tab.type==='page'))break;tabs=null;}catch{await delay(100);}}
 if(!tabs)throw Error('Browser did not start');
 ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 ws.onmessage=e=>{const r=JSON.parse(e.data),p=pending.get(r.id);if(p){pending.delete(r.id);r.error?p.reject(Error(r.error.message)):p.resolve(r.result);}};
 await send('Page.enable');
 // Without this a headless page has no focus and :focus-visible never matches.
 await send('Emulation.setFocusEmulationEnabled',{enabled:true});
 const reports=[];
 const workspaceSizes=[[320,568],[360,800],[390,844],[768,1024],[820,1180],[1024,768],[1180,820],[1366,768],[1920,1080],[2560,1440]];
 const workspaces=['teacher-workspace','student-workspace'].flatMap(name=>workspaceSizes.map(([width,height])=>[name,width,height]));
 for(const [name,width,height=900] of [['teacher',1280],['student',1280],['student',390],['public',1280],['photo',1280],['photo',390],...[320,390,768,1024,1280,1920].map(width=>['live-photo',width]),...['mobile-teacher','mobile-student'].flatMap(name=>[320,360,390,430,768].map(width=>[name,width])),...workspaces].filter(([name,width])=>(!process.env.QA_PAGES||process.env.QA_PAGES.split(',').includes(name))&&(!process.env.QA_WIDTHS||process.env.QA_WIDTHS.split(',').includes(String(width))))){
  const mobile=name.startsWith('mobile-') || (name.endsWith('-workspace') && width<=1180);
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});
  await send('Emulation.setTouchEmulationEnabled',{enabled:mobile,maxTouchPoints:1});
  await send('Page.navigate',{url:url(name+'.html')});
  if(name==='student'){for(let i=0;i<100;i++){if(await evaluate("!![...document.querySelectorAll('button')].find(b=>b.textContent.includes('QA'))"))break;await delay(100);}await evaluate("[...document.querySelectorAll('button')].find(b=>b.textContent.includes('QA')).click()");}
  let result='';for(let i=0;i<600;i++){result=await evaluate("document.body?.innerText||''");if(/TOTAL \d+; FAIL \d+/.test(result))break;await delay(100);}
  const report=await evaluate("document.querySelector('#qa-report')?.innerText||''");
  if(name==='photo'){const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,`photo-${width}.png`),Buffer.from(shot.data,'base64'));}
  if(name==='live-photo')for(const theme of ['light','dark']){
   await evaluate(`document.documentElement.dataset.theme='${theme}';document.querySelector('[data-live-photo-answer]')?.scrollIntoView({block:'start'});`);
   await delay(100);const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,`live-photo-${width}-${theme}.png`),Buffer.from(shot.data,'base64'));
  }
  if(name.startsWith('mobile-')&&width===390)for(const theme of ['light','dark'])for(const type of ['drag-words','image','table']){
   await evaluate(`(async()=>{document.querySelector('#qa-report').hidden=true;const blocks=MobileBlockFixtures.${name==='mobile-teacher'?'raw':'safe'};const index=blocks.findIndex(block=>block.type==='${type}');const target=await showMobileBlock(index,'${theme}');target.scrollIntoView({block:'start'});scrollBy(0,-90);})()`);
   await delay(50);const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,`${name}-${type}-${theme}.png`),Buffer.from(shot.data,'base64'));
  }
  const lines=(report||result).split('\n').filter(l=>/^(PASS |FAIL |TOTAL )/.test(l));reports.push({page:name,width,lines});console.log(name+' '+width,lines.filter(l=>/^(FAIL |TOTAL )/.test(l)).join('\n'));if(!lines.some(l=>l.startsWith('TOTAL')))throw Error(name+' checks did not finish: '+JSON.stringify(await evaluate('({state:document.readyState,progress:window.qaMobileProgress,errors:window.qaErrors})')));
 }
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(reports,null,2));
 if(reports.some(r=>r.lines.some(l=>l.startsWith('FAIL '))))process.exitCode=1;
}finally{clearInterval(keepAlive);ws?.close();proc.kill();}})().catch(e=>{console.error(e);process.exitCode=1;});
