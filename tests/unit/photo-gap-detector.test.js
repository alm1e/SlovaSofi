const test=require('node:test'),assert=require('node:assert/strict'),{detect}=require('../../assets/js/photo-gap-detector.js');
function image(w=400,h=180){const data=new Uint8ClampedArray(w*h*4);for(let i=0;i<data.length;i+=4){data[i]=205;data[i+1]=202;data[i+2]=210;data[i+3]=255;}return {width:w,height:h,data};}
function rect(img,x,y,w,h,color=[25,25,25]){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const p=(j*img.width+i)*4;img.data.set([...color,255],p);}}
test('detects short and long dotted gaps beside text and samples the actual coloured paper',()=>{
 const img=image();rect(img,20,30,12,20);[44,52,60].forEach(x=>rect(img,x,47,3,3));rect(img,77,30,12,20);
 rect(img,180,90,12,22);[205,213,221,229,237,245].forEach(x=>rect(img,x,109,3,3));
 const gaps=detect(img);assert.equal(gaps.length,2);assert.ok(gaps[0].x<115&&gaps[0].x+gaps[0].w>150);assert.equal(gaps[0].mask.color,'#cdcad2');assert.ok(gaps[1].w>gaps[0].w);assert.ok(gaps.every(g=>g.font>6));
});
test('leaves the dot of a question mark alone and measures lowercase and tall letters alike',()=>{
 const img=image();rect(img,20,30,12,20);[44,52,60,68].forEach(x=>rect(img,x,47,3,3));rect(img,75,30,5,14);rect(img,76,47,3,3);
 rect(img,180,97,12,15);rect(img,196,97,10,15);[215,223,231].forEach(x=>rect(img,x,109,3,3));
 const [tall,small]=detect(img);assert.ok(tall.x+tall.w<187.5,'the gap reaches the question mark');assert.ok(tall.mask.x+tall.mask.w<185);
 assert.ok(Math.abs(tall.font-small.font)<8,`${tall.font} and ${small.font}`);
});
test('ignores blank images, coloured artwork, isolated punctuation and dots above letter stems',()=>{
 assert.deepEqual(detect(image()),[]);let img=image();rect(img,20,30,12,20);rect(img,45,47,3,3);assert.deepEqual(detect(img),[]);
 img=image();[44,52,60].forEach(x=>rect(img,x,47,3,3,[20,70,200]));rect(img,20,30,12,20);assert.deepEqual(detect(img),[]);
 img=image();[44,52,60].forEach(x=>{rect(img,x,20,3,3);rect(img,x,28,3,20);});assert.deepEqual(detect(img),[]);
});
test('bounds processing for malformed and excessive pixel buffers',()=>{
 assert.deepEqual(detect({width:10000,height:10000,data:[]}),[]);assert.deepEqual(detect({width:10,height:10,data:[]}),[]);
});
test('keeps the full stop of a list number and the letter after it out of the gap',()=>{
 const img=image();rect(img,20,30,12,20);rect(img,36,47,3,3);rect(img,43,30,6,20);[52,58,64,70].forEach(x=>rect(img,x,47,3,3));rect(img,77,30,12,20);
 rect(img,180,90,12,20);rect(img,196,107,3,3);[212,218,224,230,236].forEach(x=>rect(img,x,107,3,3));
 const gaps=detect(img);assert.equal(gaps.length,2);
 assert.ok(gaps[0].mask.x>49/.4&&gaps[0].x>=49/.4,'the gap covers the letter');assert.ok(gaps[1].mask.x>205/.4,'the gap starts at the number');
});
test('finds pale dots on tinted paper, long lines and tilted lines as one gap each',()=>{
 let img=image();rect(img,20,30,12,20,[90,60,40]);[44,52,60,68].forEach(x=>rect(img,x,47,3,3,[150,145,150]));let gaps=detect(img);assert.equal(gaps.length,1);assert.ok(gaps[0].mask.w>25/.4);
 img=image(900);rect(img,20,30,12,20);for(let i=0;i<60;i++)rect(img,60+i*13,47+Math.floor(i/12),3,3);gaps=detect(img);
 assert.equal(gaps.length,1);assert.equal(gaps[0].mask.w,500);assert.ok(gaps[0].x+gaps[0].w<=1000);
});
test('does not offer a gap where an example is already written or inside small letters',()=>{
 let img=image();rect(img,20,30,12,20);[44,52,60,68].forEach(x=>rect(img,x,47,3,3));rect(img,44,34,26,9,[30,60,170]);assert.deepEqual(detect(img),[]);
 img=image();rect(img,20,30,12,20);[40,54,71,82].forEach(x=>{rect(img,x,42,6,8);rect(img,x+2,43,3,5,[205,202,210]);});assert.deepEqual(detect(img),[]);
});
