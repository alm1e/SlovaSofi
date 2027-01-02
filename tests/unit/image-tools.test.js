const SCRIPTS = require("node:path").join(__dirname, "../../assets/js");
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const tools=require('../../assets/js/image-tools.js');
const format=require('../../assets/js/exercise-format.js');

test('photo addresses are found, replaced and removed without touching the rest of the text',()=>{
    const text='Pozri:\n![Dom](https://test.invalid/a.png)\nKoniec\n![Les](https://test.invalid/b.png)';
    assert.deepEqual([...tools.urls(text)],['https://test.invalid/a.png','https://test.invalid/b.png']);
    assert.equal(tools.replaceUrl(text,'https://test.invalid/a.png','https://test.invalid/c.webp'),text.replace('a.png','c.webp'));
    const left=tools.removeUrl(text,'https://test.invalid/a.png');
    assert.match(left,/Pozri:/);assert.match(left,/Koniec/);assert.match(left,/b\.png/);assert.doesNotMatch(left,/a\.png/);
});

test('answer fields stay on the same place of the picture after a crop, outside fields are dropped',()=>{
    const marks=[{id:'in',type:'input',x:500,y:500,w:200,h:100},{id:'out',type:'input',x:50,y:50,w:100,h:100}];
    const result=tools.cropMarks(marks,{x:.4,y:.4,w:.5,h:.5});
    assert.equal(result.length,1);assert.equal(result[0].id,'in');
    assert.ok(Math.abs(result[0].x-200)<1e-6);assert.ok(Math.abs(result[0].y-200)<1e-6);
    assert.ok(Math.abs(result[0].w-400)<1e-6);assert.ok(Math.abs(result[0].h-200)<1e-6);
});

test('the letters block gives one shuffled word per line and keeps composed Slovak letters whole',()=>{
    const activity={id:'x',type:'drag-words',content:'škola [school]\nňaňa',settings:{letters:true}};
    const prepared=format.prepare(activity);
    assert.equal(prepared.questions.length,2);assert.equal(prepared.settings.lettersReady,true);
    assert.equal(format.kind(prepared),'word-letters');
    assert.equal(new Set(prepared.questions.map(item=>item.id||item.questionId)).size,2);
    assert.deepEqual(format.letterWords('škola [school]')[0],{word:'škola',clue:'school'});
    assert.deepEqual(format.prepare(prepared),prepared,'a prepared block is not split again');
});

test('one category line holds many words',()=>{
    const {cards}=format.parseColumns('Zelenina: [mrkva/cibuľa]\nOvocie: [jablko]');
    assert.deepEqual(cards.map(({category,text})=>[category,text]),[['Zelenina','mrkva'],['Zelenina','cibuľa'],['Ovocie','jablko']]);
});

test('automatic photo captions are not titles, and the link button accepts only web addresses',()=>{
    const context=vm.createContext({window:{},URL});
    vm.runInContext(fs.readFileSync(`${SCRIPTS}/activity-ui.js`,'utf8'),context);
    const ui=context.window.SlovaActivityUI;
    for(const prompt of ['Картинка','Зображення',''])assert.equal(ui.photoTitle({prompt}),'');
    assert.equal(ui.photoTitle({prompt:'Moja rodina'}),'Moja rodina');
    assert.match(ui.renderLinkButton({content:'https://example.com',settings:{}},'ru'),/href="https:\/\/example\.com\//);
    for(const content of ['javascript:alert(1)','data:text/html,x','example',''])assert.doesNotMatch(ui.renderLinkButton({content},'ru'),/href/);
    assert.match(ui.countText('Dobrý deň, škola','ru'),/16.*3/);
});

test('a crop frame with a fixed shape is centred, keeps its shape and stays inside the picture',()=>{
    assert.deepEqual(tools.fitArea(200,100,1),{x:.25,y:0,w:.5,h:1});assert.deepEqual(tools.fitArea(100,200,1),{x:0,y:.25,w:1,h:.5});assert.deepEqual(tools.fitArea(300,200,1.5),{x:0,y:0,w:1,h:1});
    const slope=2,start={x:.25,y:0,w:.5,h:1};
    for(const corner of ['nw','ne','sw','se'])for(const [dx,dy] of [[.1,0],[-.3,.2],[2,2],[-2,-2],[0,-.4]]){
        const area=tools.resizeLocked(start,corner,dx,dy,slope,.05);
        assert.ok(Math.abs(area.h/area.w-slope)<1e-9);assert.ok(area.x>=-1e-9&&area.y>=-1e-9&&area.x+area.w<=1+1e-9&&area.y+area.h<=1+1e-9&&area.w>=.05-1e-9,JSON.stringify([corner,dx,dy,area]));
    }
});
