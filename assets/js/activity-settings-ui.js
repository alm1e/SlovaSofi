(function(root){
    // Row editors for lesson blocks: one compact line per answer, pair, column or sentence.
    const copies={
        ru:{add:'Добавить строку',remove:'Удалить',move:'Переместить строку: перетащите или нажмите ↑ ↓',correct:'Правильный ответ',hints:'Подсказки (по одной в строке)',transcript:'Расшифровка аудио',showTranscript:'Показать расшифровку',marker:'Нажмите на изображение, чтобы добавить метку',spot:'Метка',audio:'Произношение (URL аудио)',plays:'Число прослушиваний (0 — без ограничения)',transcriptAfter:'Показать расшифровку после ответов',translation:'Перевод',word:'Слово',option:'Вариант ответа',left:'Слово',right:'Пара',front:'Лицевая сторона',back:'Обратная сторона',column:'Название колонки',columnWords:'Слова для колонки через /',addColumn:'Добавить колонку',sentence:'Часть текста',addSentence:'Добавить часть',letters:'Слово, которое соберёт ученик',clue:'Подсказка (необязательно)',addWord:'Добавить слово',addOption:'Добавить вариант',addPair:'Добавить пару',addCard:'Добавить карточку',addSpot:'Добавить метку',choiceHelp:'Отметьте галочкой правильный ответ или несколько.',orderHelp:'Напишите части в правильном порядке. Ученик увидит их перемешанными.',lettersHelp:'Слово рассыплется на буквы, ученик соберёт его заново.'},
        ua:{add:'Додати рядок',remove:'Видалити',move:'Перемістити рядок: перетягніть або натисніть ↑ ↓',correct:'Правильна відповідь',hints:'Підказки (кожна з нового рядка)',transcript:'Розшифрування аудіо',showTranscript:'Показати розшифрування',marker:'Натисніть зображення, щоб додати мітку',spot:'Мітка',audio:'Вимова (URL аудіо)',plays:'Кількість прослуховувань (0 — без обмежень)',transcriptAfter:'Показати розшифрування після відповідей',translation:'Переклад',word:'Слово',option:'Варіант відповіді',left:'Слово',right:'Пара',front:'Лицьовий бік',back:'Зворотний бік',column:'Назва колонки',columnWords:'Слова для колонки через /',addColumn:'Додати колонку',sentence:'Частина тексту',addSentence:'Додати частину',letters:'Слово, яке складе учень',clue:'Підказка (необов’язково)',addWord:'Додати слово',addOption:'Додати варіант',addPair:'Додати пару',addCard:'Додати картку',addSpot:'Додати мітку',choiceHelp:'Позначте галочкою правильну відповідь або кілька.',orderHelp:'Напишіть частини в правильному порядку. Учень побачить їх перемішаними.',lettersHelp:'Слово розсиплеться на літери, учень складе його знову.'},
        en:{add:'Add row',remove:'Remove',move:'Move row: drag it or press ↑ ↓',correct:'Correct answer',hints:'Hints (one per line)',transcript:'Audio transcript',showTranscript:'Show transcript',marker:'Click the image to add a marker',spot:'Marker',audio:'Pronunciation (audio URL)',plays:'Listening limit (0 for unlimited)',transcriptAfter:'Show transcript after answers',translation:'Translation',word:'Word',option:'Answer option',left:'Word',right:'Match',front:'Front',back:'Back',column:'Column name',columnWords:'Words for the column, separated by /',addColumn:'Add column',sentence:'Part of the text',addSentence:'Add part',letters:'Word the student will build',clue:'Clue (optional)',addWord:'Add word',addOption:'Add option',addPair:'Add pair',addCard:'Add card',addSpot:'Add marker',choiceHelp:'Tick the correct answer, or several.',orderHelp:'Write the parts in the correct order. Students see them shuffled.',lettersHelp:'The word splits into letters and the student builds it again.'},
        sk:{add:'Pridať riadok',remove:'Odstrániť',move:'Presunúť riadok: potiahnite ho alebo stlačte ↑ ↓',correct:'Správna odpoveď',hints:'Pomôcky (každá na nový riadok)',transcript:'Prepis zvuku',showTranscript:'Zobraziť prepis',marker:'Kliknite na obrázok a pridajte značku',spot:'Značka',audio:'Výslovnosť (URL zvuku)',plays:'Počet vypočutí (0 — bez obmedzenia)',transcriptAfter:'Zobraziť prepis po odpovediach',translation:'Preklad',word:'Slovo',option:'Možnosť odpovede',left:'Slovo',right:'Dvojica',front:'Predná strana',back:'Zadná strana',column:'Názov stĺpca',columnWords:'Slová do stĺpca oddelené /',addColumn:'Pridať stĺpec',sentence:'Časť textu',addSentence:'Pridať časť',letters:'Slovo, ktoré žiak zloží',clue:'Pomôcka (nepovinné)',addWord:'Pridať slovo',addOption:'Pridať možnosť',addPair:'Pridať dvojicu',addCard:'Pridať kartičku',addSpot:'Pridať značku',choiceHelp:'Označte správnu odpoveď alebo viac odpovedí.',orderHelp:'Napíšte časti v správnom poradí. Žiak ich uvidí premiešané.',lettersHelp:'Slovo sa rozpadne na písmená a žiak ho znova zloží.'},
        kk:{add:'Жол қосу',remove:'Жою',move:'Жолды жылжыту: сүйреңіз немесе ↑ ↓ басыңыз',correct:'Дұрыс жауап',hints:'Кеңестер (әрқайсысы жаңа жолда)',transcript:'Аудио мәтіні',showTranscript:'Мәтінді көрсету',marker:'Белгі қосу үшін суретті басыңыз',spot:'Белгі',audio:'Айтылуы (аудио URL)',plays:'Тыңдау саны (0 — шектеусіз)',transcriptAfter:'Жауаптардан кейін мәтінді көрсету',translation:'Аударма',word:'Сөз',option:'Жауап нұсқасы',left:'Сөз',right:'Жұбы',front:'Алдыңғы беті',back:'Артқы беті',column:'Баған атауы',columnWords:'Баған сөздері / арқылы',addColumn:'Баған қосу',sentence:'Мәтін бөлігі',addSentence:'Бөлік қосу',letters:'Оқушы құрастыратын сөз',clue:'Кеңес (міндетті емес)',addWord:'Сөз қосу',addOption:'Нұсқа қосу',addPair:'Жұп қосу',addCard:'Карточка қосу',addSpot:'Белгі қосу',choiceHelp:'Дұрыс жауапты немесе бірнешеуін белгілеңіз.',orderHelp:'Бөліктерді дұрыс ретпен жазыңыз. Оқушы оларды араласқан күйде көреді.',lettersHelp:'Сөз әріптерге бөлінеді, оқушы оны қайта құрастырады.'}
    };
    const rowKinds={'multiple-choice':'choice','one-of-many':'choice',match:'pairs',vocabulary:'words','phrase-list':'words',flashcards:'cards','order-items':'sequence','sentence-order':'sequence',columns:'columns','word-letters':'letters'};
    const supported=[...Object.keys(rowKinds),'fill-blank','picture-gaps','table','open-answer','find-error','audio','listening-questions','interactive-image'];

    // One grip per row works with a mouse, a finger and the arrow keys.
    function sortable(list,rowSelector,gripSelector,onMove){
        let drag=null;
        const rows=()=>[...list.children].filter(row=>row.matches(rowSelector));
        const clear=()=>rows().forEach(row=>row.classList.remove('is-row-target','is-row-dragging'));
        list.addEventListener('pointerdown',event=>{
            const grip=event.target.closest(gripSelector);if(!grip||event.button!==0)return;
            const row=grip.closest(rowSelector);if(row?.parentElement!==list)return;
            event.preventDefault();grip.focus({preventScroll:true});
            drag={id:event.pointerId,from:rows().indexOf(row),to:-1,row};
            grip.setPointerCapture(event.pointerId);
        });
        list.addEventListener('pointermove',event=>{
            if(drag?.id!==event.pointerId)return;
            const items=rows();clear();drag.row.classList.add('is-row-dragging');
            drag.to=items.findIndex(row=>event.clientY<row.getBoundingClientRect().bottom);
            if(drag.to<0)drag.to=items.length-1;
            if(drag.to!==drag.from)items[drag.to].classList.add('is-row-target');
        });
        const finish=event=>{
            if(drag?.id!==event.pointerId)return;
            const {from,to}=drag;drag=null;clear();
            if(event.type==='pointerup'&&to>=0&&to!==from)onMove(from,to);
        };
        ['pointerup','pointercancel','lostpointercapture'].forEach(name=>list.addEventListener(name,finish));
        list.addEventListener('keydown',event=>{
            const grip=event.target.closest(gripSelector),step={ArrowUp:-1,ArrowDown:1}[event.key];
            if(!grip||!step)return;
            const from=rows().indexOf(grip.closest(rowSelector)),to=from+step;
            event.preventDefault();if(from<0||to<0||to>=rows().length)return;
            onMove(from,to);rows()[to]?.querySelector(gripSelector)?.focus();
        });
    }

    function readRows(kind,activity){
        const format=root.SlovaExerciseFormat,prepared=kind==='letters'?activity:format?.prepare(activity)||activity;
        const lines=String(prepared.content||'').split('\n').filter(line=>line.trim());
        if(kind==='choice')return prepared.settings?.options?.map(row=>({...row}))||lines.map(text=>({text,correct:String(prepared.answer||'').split(/\s*\/\s*/).includes(text)}));
        if(kind==='pairs')return prepared.settings?.pairs?.map(row=>({text:row.left||row.text||'',answer:row.right||row.answer||''}))||lines.map(line=>{const [text,...parts]=line.split('=');return {text:text.trim(),answer:parts.join('=').trim()};});
        if(kind==='words')return prepared.settings?.words?.map(row=>({...row,text:row.word,answer:row.translation,audio:row.audio||''}))||lines.map(line=>{const parts=line.split(/\s+[\/|]\s+/);return {text:parts[0],answer:parts.slice(1).join(' / ')};});
        if(kind==='cards')return (format?.cardsFor(activity)||[]).map(row=>({text:row.front,answer:row.back}));
        if(kind==='sequence')return lines.map(text=>({text:text.trim()}));
        if(kind==='letters')return (format?.letterWords(activity.content)||[]).map(row=>({text:row.word,answer:row.clue}));
        // Columns: the name is written once, its words share one field.
        const written=String(activity.content||'').split('\n').filter(line=>line.trim()).map(line=>line.match(/^(.*?):\s*\[(.*)\]\s*$/));
        if(written.length&&written.every(Boolean))return written.map(match=>({text:match[1].trim(),answer:match[2].trim()}));
        const cards=prepared.settings?.cards?.length?prepared.settings.cards:format?.parseColumns(prepared.content)?.cards||[],groups=new Map();
        cards.forEach(card=>{if(!groups.has(card.category))groups.set(card.category,[]);groups.get(card.category).push(String(card.text).replace(/\\/g,'\\\\').replace(/\//g,'\\/'));});
        return [...groups].map(([text,words])=>({text,answer:words.join(' / ')}));
    }

    function bind(host,activity,changed,language='en',nested=false){
        if(host.querySelector('[data-visual-settings]'))return;
        const t=copies[language]||copies.en,type=root.SlovaExerciseFormat?.kind?.(activity)||activity.type;
        if(!supported.includes(type))return;
        const panel=document.createElement('section');panel.dataset.visualSettings='';panel.className='visual-activity-settings';
        const settings=()=>activity.settings||(activity.settings={});
        const emit=()=>changed();
        const field=(label,value,onInput,kind='text',compact=false)=>{
            const wrapper=document.createElement('label');wrapper.className='form-field'+(compact?' is-compact':'');
            const input=document.createElement(kind==='textarea'?'textarea':'input');if(kind!=='textarea')input.type=kind;
            if(compact){input.setAttribute('aria-label',label);if(kind==='checkbox')wrapper.title=label;else input.placeholder=label;}
            else{const span=document.createElement('span');span.textContent=label;wrapper.append(span);}
            if(kind==='checkbox')input.checked=!!value;else input.value=value??'';
            input.addEventListener(kind==='checkbox'?'change':'input',()=>{onInput(kind==='checkbox'?input.checked:input.value);emit();});wrapper.append(input);return wrapper;
        };
        const button=(label,className,onClick)=>{const item=document.createElement('button');item.type='button';item.className=className;item.textContent=label;item.onclick=onClick;return item;};
        const removeButton=onClick=>{const item=button('×','mini-action row-remove',onClick);item.setAttribute('aria-label',t.remove);item.title=t.remove;return item;};
        const kind=rowKinds[type];
        // Inline dropdown sentences have their own editor; keep their sentence intact.
        if(kind&&!(type==='one-of-many'&&root.SlovaExerciseFormat?.dropdown(activity.content))&&!activity.questions?.length){
            const words={choice:[t.option,'',t.addOption,t.choiceHelp],pairs:[t.left,t.right,t.addPair],words:[t.word,t.translation,t.addWord],cards:[t.front,t.back,t.addCard],sequence:[t.sentence,'',t.addSentence,t.orderHelp],columns:[t.column,t.columnWords,t.addColumn],letters:[t.letters,t.clue,t.addWord,t.lettersHelp]}[kind];
            let rows=readRows(kind,activity);
            if(!rows.length&&kind==='columns')rows=[{text:'',answer:''},{text:'',answer:''}];
            const media=new Map((settings().cards||[]).filter(card=>card.media).map(card=>[`${card.category}\n${card.text}`,card.media]));
            if(words[3]){const help=document.createElement('p');help.className='hint';help.textContent=words[3];panel.append(help);}
            const list=document.createElement('div');list.className=`visual-setting-rows is-${kind}`;panel.append(list);
            const save=()=>{
                const valid=rows.filter(row=>String(row.text||'').trim());
                if(kind==='choice'){
                    activity.content=rows.map(row=>row.correct?`[${row.text}]`:row.text).join('\n');
                    activity.answer=valid.filter(row=>row.correct).map(row=>row.text).join(' / ');
                    settings().options=valid.map(row=>({...row}));settings().multipleAnswers=valid.filter(row=>row.correct).length>1;
                }else if(kind==='words'){
                    settings().words=rows.map(row=>({...row,word:row.text||'',translation:row.answer||'',audio:row.audio||''}));activity.content='';
                }else if(kind==='cards'){
                    activity.content=rows.map(row=>`${row.text||''} [${row.answer||''}]`).join('\n');delete settings().cards;
                }else if(kind==='pairs'){
                    activity.content=rows.map(row=>`${row.text||''} = ${row.answer||''}`).join('\n');delete settings().pairs;
                }else if(kind==='columns'){
                    activity.content=rows.filter(row=>row.text.trim()||row.answer.trim()).map(row=>`${row.text.replace(/[:\[\]]/g,' ').trim()}: [${row.answer.replace(/[\[\]]/g,' ').trim()}]`).join('\n');
                    delete settings().categories;delete settings().columnsInvalid;delete settings().cards;
                    // Pictures attached to cards in older lessons stay with their words.
                    if(media.size)settings().cards=root.SlovaExerciseFormat.parseColumns(activity.content).cards.map(card=>{const image=media.get(`${card.category}\n${card.text}`);return image?{...card,media:image}:card;});
                }else if(kind==='letters'){
                    activity.content=valid.map(row=>row.text.replace(/[\[\]]/g,'').trim()+(row.answer?.trim()?` [${row.answer.replace(/[\[\]]/g,'').trim()}]`:'')).join('\n');activity.answer='';
                }else{activity.content=rows.map(row=>row.text).join('\n');activity.answer=activity.content;settings().answerFromContent=true;}
                emit();
            };
            const draw=()=>{
                list.replaceChildren();rows.forEach((row,index)=>{
                    const item=document.createElement('div');item.className='visual-setting-row';
                    if(rows.length>1){const grip=button('⠿','row-grip',null);grip.setAttribute('aria-label',`${t.move} ${index+1}`);grip.title=t.move;item.append(grip);}
                    if(kind==='choice')item.append(field(t.correct,row.correct,value=>{row.correct=value;save();},'checkbox',true));
                    item.append(field(words[0],row.text,value=>{row.text=value;save();},'text',kind!=='columns'));
                    if(words[1])item.append(field(words[1],row.answer,value=>{row.answer=value;save();},'text',kind!=='columns'));
                    if(kind==='words')item.append(field(t.audio,row.audio,value=>{row.audio=value;save();},'url',true));
                    item.append(removeButton(()=>{rows.splice(index,1);save();draw();}));list.append(item);
                });
            };
            sortable(list,'.visual-setting-row','.row-grip',(from,to)=>{rows.splice(to,0,...rows.splice(from,1));save();draw();});
            panel.append(button(`＋ ${words[2]}`,'button secondary small',()=>{rows.push({text:'',answer:'',correct:false});draw();save();list.lastElementChild?.querySelector('input:not([type=checkbox])')?.focus();}));draw();
            const source=host.querySelector('textarea[data-field="content"]');if(source){source.hidden=true;source.previousElementSibling?.matches('label')&&(source.previousElementSibling.hidden=true);}
        }
        if(type==='listening-questions'){
            panel.append(field(t.plays,settings().maxPlays||0,value=>settings().maxPlays=Math.max(0,Math.min(100,Math.floor(Number(value)||0))),'number'));
            panel.append(field(t.transcriptAfter,settings().transcriptAfterSubmit===true,value=>settings().transcriptAfterSubmit=value,'checkbox'));
        }
        if(['audio','listening-questions'].includes(type)){
            panel.append(field(t.transcript,settings().transcript,value=>settings().transcript=value,'textarea'));
            panel.append(field(t.showTranscript,settings().hideTranscript===false,value=>settings().hideTranscript=!value,'checkbox'));
        }
        if(!nested&&['fill-blank','picture-gaps','table','open-answer','find-error'].includes(type)){
            const box=document.createElement('details');box.className='activity-hints-settings';const title=document.createElement('summary');title.textContent=t.hints;
            const hints=field(t.hints,(settings().hints||[]).join('\n'),value=>settings().hints=value.split('\n').map(line=>line.trim()).filter(Boolean),'textarea',true);
            box.append(title,hints);panel.append(box);
        }
        if(type==='interactive-image'){
            const image=document.createElement('img');image.className='settings-hotspot-image';
            const valid=root.slovaGallery?.parse(activity.content)?.[0];if(valid)image.src=valid.url;image.alt=t.marker;image.tabIndex=0;image.setAttribute('role','button');image.setAttribute('aria-label',t.marker);
            const hint=document.createElement('p');hint.textContent=t.marker;panel.append(hint,image);
            host.querySelector('textarea[data-field="content"]')?.addEventListener('input',()=>{const next=root.slovaGallery?.parse(activity.content)?.[0];if(next)image.src=next.url;else image.removeAttribute('src');});
            const list=document.createElement('div');list.className='visual-setting-rows';panel.append(list);
            const spots=settings().hotspots||(settings().hotspots=[]);
            const draw=()=>{list.replaceChildren();spots.forEach((spot,index)=>{const row=document.createElement('div');row.className='visual-setting-row';row.append(field(`${t.spot} ${index+1}`,spot.word,value=>spot.word=value,'text',true),field(t.translation,spot.translation,value=>spot.translation=value,'text',true));for(const axis of ['x','y'])row.append(field(axis+' %',spot[axis],value=>spot[axis]=Math.min(100,Math.max(0,Number(value)||0)),'number',true));row.append(removeButton(()=>{spots.splice(index,1);emit();draw();}));list.append(row);});};
            const add=(x=50,y=50)=>{spots.push({x:Math.round(x*10)/10,y:Math.round(y*10)/10,word:'',translation:''});draw();emit();list.lastElementChild?.querySelector('input')?.focus();};
            image.onclick=event=>{const rect=image.getBoundingClientRect();add((event.clientX-rect.left)/rect.width*100,(event.clientY-rect.top)/rect.height*100);};
            image.onkeydown=event=>{if(['Enter',' '].includes(event.key)){event.preventDefault();add();}};
            panel.append(button(`＋ ${t.addSpot}`,'button secondary small',()=>add()));draw();
        }
        if(panel.childElementCount)host.append(panel);
    }
    root.SlovaActivitySettingsUI={bind,sortable};
})(typeof window!=='undefined'?window:globalThis);
