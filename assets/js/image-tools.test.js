const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const tools=require('./image-tools.js');
const format=require('./exercise-format.js');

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
    vm.runInContext(fs.readFileSync(`${__dirname}/activity-ui.js`,'utf8'),context);
    const ui=context.window.SlovaActivityUI;
    for(const prompt of ['Картинка','Зображення',''])assert.equal(ui.photoTitle({prompt}),'');
    assert.equal(ui.photoTitle({prompt:'Moja rodina'}),'Moja rodina');
    assert.match(ui.renderLinkButton({content:'https://example.com',settings:{}},'ru'),/href="https:\/\/example\.com\//);
    for(const content of ['javascript:alert(1)','data:text/html,x','example',''])assert.doesNotMatch(ui.renderLinkButton({content},'ru'),/href/);
    assert.match(ui.countText('Dobrý deň, škola','ru'),/16.*3/);
});
