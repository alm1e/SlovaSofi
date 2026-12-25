    window.qaRunStudentImprovements=async()=>{
        qaButton.remove();
        const results=[];const assert=(ok,message)=>{if(!ok)throw Error(message);};
        const run=async(name,fn)=>{try{await fn();results.push('PASS '+name);}catch(error){results.push('FAIL '+name+': '+error.message);}};
        await run('Assigned lesson covers appear in the list and in the opened lesson',async()=>{
            qaReset();
            const coverUrl=new URL('wide.svg',location.href).href;
            const showList=()=>{
                openedLesson=null;selectedLessonId='';selectedClassId='';selectedLessonUnit='A1';
                lessons=[{id:qaLesson.id,title:qaLesson.title,unit:'A1',coverUrl:qaLesson.coverUrl}];render();
                return pageContent.querySelector('[data-open-lesson-card]');
            };
            const fallback=showList();
            assert(!fallback.querySelector('img')&&fallback.querySelector('.lesson-symbol'),'Default icon missing');
            qaLesson.coverUrl=coverUrl;
            try{
                const card=showList(),image=card.querySelector('.lesson-cover');
                image.scrollIntoView({block:'nearest',behavior:'instant'});
                const deadline=performance.now()+4000;
                while(!image.complete&&performance.now()<deadline)await new Promise(requestAnimationFrame);
                assert(image.naturalWidth>0&&image.src===coverUrl&&image.width===image.height,'Lesson list cover does not fit');
                card.click();await new Promise(requestAnimationFrame);
                const hero=pageContent.querySelector('.student-lesson-hero .lesson-cover');
                assert(hero?.src===coverUrl&&hero.width===hero.height,'Cover missing in the lesson header');
                assert(document.documentElement.scrollWidth<=document.documentElement.clientWidth+1,'Lesson cover widens page');
            }finally{delete qaLesson.coverUrl;selectedLessonUnit='';}
        });
        await run('Student sections are visible on desktop and accessible from the normal drawer on mobile',()=>{
            qaReset();const button=pageContent.querySelector('[data-toggle-student-sections]'),panel=pageContent.querySelector('.student-sections-panel');
            if(innerWidth<=700){
                button.click();assert(panel.classList.contains('is-open'),'Drawer not open');
                pageContent.querySelector('[data-close-student-sections]').click();assert(!panel.classList.contains('is-open'),'Drawer not closed');
            }else{
                const main=pageContent.querySelector('.student-workspace-main').getBoundingClientRect();
                assert(panel.getBoundingClientRect().left>=main.right,'Sections not beside the lesson');
            }
            assert(!pageContent.querySelector('[data-tools-sections], [data-tools-present]'),'Extra workspace controls');
        });
        await run('Saved status explicitly confirms server storage',()=>{qaReset();updateSaveStatus('saved');const status=pageContent.querySelector('[data-draft-save-status]');assert(/сервер|server/.test(status.textContent),'Ambiguous saved status');assert(status.dataset.saveState==='saved','Wrong status');});
        await run('Pending answer distinguishes local backup from failure',()=>{qaReset('open-answer');backupFailed=false;updateSaveStatus('error');const status=pageContent.querySelector('[data-draft-save-status]');assert(/устройств|device/.test(status.textContent),'Local backup missing');assert(status.querySelector('[data-retry-answer-save]'),'No retry');backupFailed=true;updateSaveStatus('error');assert(/недоступна|unavailable/.test(status.textContent),'Backup failure missing');backupFailed=false;updateSaveStatus('saved');});
        await run('Dialogue gaps accept a drop, keep duplicate words available and save the exact fields',async()=>{
            qaReset('fill-blank');
            const activity=openedLesson.sections[0].activities[0];
            Object.assign(activity,{content:'**ZUZANA:** Pozri! ___ z Nemecka.\n**JOHANNA:** Píše môj ___. Tu sú aj ___!\nNa fotke sú ___. Aj tam sú ___.',blankCount:5,wordBank:['list','brat','fotky','rodičia','rodičia']});
            render();
            const card=pageContent.querySelector('[data-activity-type="fill-blank"]');
            const fields=[...card.querySelectorAll('[data-blank-answer]')],bank=card.querySelector('[data-gap-bank]');
            const ending=fields[2].closest('.gap-with-punctuation');
            assert(ending?.textContent==='!','Punctuation was detached from the gap');
            assert(ending.getBoundingClientRect().width<=fields[2].getBoundingClientRect().width+20,'The inline gap pushes the following text away');
            const word=text=>bank.querySelector(`[data-gap-word="${text}"]:enabled`);
            function drag(source,target){
                const dataTransfer=new DataTransfer();
                source.dispatchEvent(new DragEvent('dragstart',{bubbles:true,cancelable:true,dataTransfer}));
                target?.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer}));
                source.dispatchEvent(new DragEvent('dragend',{bubbles:true,dataTransfer}));
            }
            drag(word('list'),null);fields[0].click();assert(fields[0].value==='','Cancelled drag filled a gap');
            drag(word('list'),fields[0]);assert(fields[0].value==='list','Dropped word did not enter the sentence');
            drag(fields[0],bank);assert(!fields[0].value&&word('list'),'Moving back did not return the word');
            const before=qaRequests.length;
            word('list').click();fields[0].click();
            word('brat').click();fields[1].click();
            drag(word('fotky'),fields[2]);
            drag(word('rodičia'),fields[3]);assert(word('rodičia'),'A second copy of the word was disabled');
            drag(word('rodičia'),fields[4]);
            await flushDraftSaves();
            const last=qaRequests.slice(before).filter(request=>request.action==='submit').at(-1);
            assert(JSON.stringify(last?.response)===JSON.stringify(['list','brat','fotky','rodičia','rodičia']),'The saved answer did not match the filled gaps');
        });
        await run('Welcome banner and counters are shown and translated on the first page',async()=>{
            qaReset();const before=language;
            try{
                openedLesson=null;selectedLessonId='';activeView='classes';const headings=new Set();
                for(const code of ['ua','ru','en','sk','kk']){
                    language=code;render();await new Promise(requestAnimationFrame);
                    const hero=pageContent.querySelector('.student-home > .profile-hero'),cards=[...pageContent.querySelectorAll('.profile-stats .stat-card')];
                    assert(hero&&cards.length===3,'Banner or counters are missing: '+code);
                    assert(pageContent.querySelectorAll('h1').length===1&&!/undefined|\{name\}/.test(hero.textContent),'Broken greeting: '+code);
                    assert(hero.querySelector('p').textContent===user.email,'Account e-mail is missing: '+code);
                    assert(cards[1].querySelector('strong').textContent===String(lessons.length),'Wrong number of lessons');
                    assert(new Set(cards.map(card=>Math.round(card.getBoundingClientRect().top))).size===1,'Counters are not in one row: '+code);
                    assert(cards.every(card=>card.scrollWidth<=card.clientWidth+1||getComputedStyle(card).overflow==='hidden'),'Counter text is cut off: '+code);
                    assert(document.documentElement.scrollWidth<=document.documentElement.clientWidth+1,'Banner widens the page: '+code);
                    if(code==='sk'||code==='kk')assert(!pageContent.textContent.includes('No homework'),'Homework is not translated: '+code);
                    headings.add(hero.querySelector('h1').textContent);
                }
                assert(headings.size===5,'Greeting is not translated');
            }finally{language=before;qaReset();}
        });
        await run('Cancellation rules open on the first page in every language without overflow',async()=>{
            qaReset();const before=language,rules=()=>pageContent.querySelector('[data-cancellation-rules]');
            assert(!rules(),'Rules appear inside a lesson');
            try{
                openedLesson=null;selectedLessonId='';activeView='classes';render();
                assert(rules()&&!rules().open,'Rules are missing or open at first');
                rules().querySelector('summary').click();
                await new Promise(resolve=>setTimeout(resolve,50));
                const titles=new Set();
                for(const code of ['ua','ru','en','sk','kk'])for(const open of [true,false]){
                    language=code;rules().open=open;await new Promise(resolve=>setTimeout(resolve,20));render();await new Promise(requestAnimationFrame);
                    const box=rules().getBoundingClientRect();
                    assert(rules().open===open,'Redrawing the page changed the rules');
                    titles.add(rules().querySelector('h2').textContent);
                    assert(rules().querySelectorAll('.rules-step').length===4&&!/undefined|\*/.test(rules().textContent),'Broken rules text: '+code);
                    assert(document.documentElement.scrollWidth<=document.documentElement.clientWidth+1,'Rules widen the page: '+code);
                    for(const el of rules().querySelectorAll('h2,h3 *,h4,p,.rules-pill,.rules-ticket span,.rules-brief li')){
                        const part=el.getBoundingClientRect();
                        assert(!el.checkVisibility()||part.right<=box.right+1&&(getComputedStyle(el).display==='inline'||el.scrollWidth<=el.clientWidth+1),'Rules text is cut off: '+code+' '+el.textContent);
                    }
                    if(open)await new Promise(resolve=>setTimeout(resolve,20));
                }
                assert(titles.size===5,'Rules title is not translated');
            }finally{language=before;if(rules())rules().open=false;await new Promise(resolve=>setTimeout(resolve,20));qaReset();}
        });
        await run('No student horizontal overflow and section toggle fits',()=>{qaReset('open-answer');const width=document.documentElement.clientWidth;assert(document.documentElement.scrollWidth<=width+1,'Page overflow');const toggle=pageContent.querySelector('[data-toggle-student-sections]');if(innerWidth<=700)assert(toggle.getBoundingClientRect().height>=44,'Small touch control');});
        draftSaveTimers.forEach(clearTimeout);draftSaveTimers.clear();pendingDrafts.clear();return results;
    };
