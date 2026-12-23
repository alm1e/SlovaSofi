(function(root){
    'use strict';
    // Detect compact dark dots in horizontal runs; no text or image leaves the browser.
    function detect(image){
        const {width:w,height:h,data}=image;
        if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>1800000||data.length!==w*h*4)return [];
        const gaps=findGaps(image,darkInk(image)),shared=(a,b)=>Math.min(a.x+a.w,b.x+b.w)>Math.max(a.x,b.x)&&Math.min(a.y+a.h,b.y+b.h)>Math.max(a.y,b.y);
        // Pale dots on tinted paper are only visible against the paper around them.
        for(const pale of findGaps(image,paleInk(image))){
            const same=gaps.filter(gap=>shared(gap.mask,pale.mask));
            if(same.some(gap=>gap.mask.w*1.3>=pale.mask.w))continue;
            same.forEach(gap=>gaps.splice(gaps.indexOf(gap),1));gaps.push(pale);
        }
        return gaps.sort((a,b)=>a.y-b.y||a.x-b.x).slice(0,100);
    }
    function darkInk({width:w,height:h,data}){
        const pixels=new Uint8Array(w*h);
        for(let i=0;i<pixels.length;i++){const p=i*4,r=data[p],g=data[p+1],b=data[p+2];pixels[i]=data[p+3]>180&&Math.max(r,g,b)<145&&Math.max(r,g,b)-Math.min(r,g,b)<70?1:0;}
        return pixels;
    }
    function paleInk({width:w,height:h,data}){
        const pixels=new Uint8Array(w*h),size=24;
        for(let top=0;top<h;top+=size)for(let left=0;left<w;left+=size){
            const bottom=Math.min(h,top+size),right=Math.min(w,left+size);let limit=0,paper;
            // The first round averages the block, the second only its lighter part: the paper itself.
            for(let round=0;round<2;round++){
                const sum=[0,0,0];let count=0;
                for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){const p=(y*w+x)*4,light=data[p]+data[p+1]+data[p+2];if(light<limit)continue;sum[0]+=data[p];sum[1]+=data[p+1];sum[2]+=data[p+2];count++;}
                paper=sum.map(value=>value/count);limit=paper[0]+paper[1]+paper[2]-1;
            }
            if(Math.max(...paper)<150)continue;
            for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){const p=(y*w+x)*4;if(data[p+3]>180&&data[p]<paper[0]*.78&&data[p+1]<paper[1]*.78&&data[p+2]<paper[2]*.78)pixels[y*w+x]=1;}
        }
        return pixels;
    }
    function findGaps({width:w,height:h,data},pixels){
        const queue=new Int32Array(w*h),components=[];
        for(let start=0;start<pixels.length;start++){
            if(pixels[start]!==1)continue;
            let head=0,tail=1,minX=w,minY=h,maxX=0,maxY=0;queue[0]=start;pixels[start]=2;
            while(head<tail){
                const i=queue[head++],x=i%w,y=Math.floor(i/w);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
                for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
                    const nx=x+dx,ny=y+dy;if(nx<0||nx>=w||ny<0||ny>=h)continue;
                    const next=ny*w+nx;if(pixels[next]===1){pixels[next]=2;queue[tail++]=next;}
                }
            }
            if(tail>=2)components.push({x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1,area:tail});
            if(components.length>30000)return [];
        }
        const maxDot=Math.max(5,Math.min(16,w*.015));
        const dots=components.filter(c=>c.w<=maxDot&&c.h<=maxDot&&c.w/c.h>.45&&c.w/c.h<2.1&&c.area/(c.w*c.h)>(Math.max(c.w,c.h)>4?.6:.35));
        const gaps=[],found=[],norm=(n,size)=>Math.round(n/size*10000)/10;
        // Printed size from the line around the gap. Ascenders, capitals and digits are about .72em tall,
        // plain lowercase about .52em; when only one height is visible the other gaps on the page decide.
        function printedSize(run,baseline,dotH){
            const centre=(run[0].x+run.at(-1).x+run.at(-1).w)/2;
            const heights=components.filter(c=>c.h>=dotH*2.7&&c.h<=dotH*20&&c.w<=c.h*2&&Math.abs(c.y+c.h-baseline)<=Math.max(dotH*.8,c.h*.12))
                .sort((a,b)=>Math.abs(a.x+a.w/2-centre)-Math.abs(b.x+b.w/2-centre)).slice(0,8).map(c=>c.h).sort((a,b)=>a-b);
            if(!heights.length)return null;
            const low=heights[0],high=Math.max(...heights.filter(value=>value<=low*1.65));
            return high/low>=1.2?{size:high/.72}:{height:high,lowercase:heights.length>1};
        }
        // Free paper around the dots, so a longer answer does not have to be squeezed.
        function freeRoom(run,baseline,font){
            const left=run[0].x,right=run.at(-1).x+run.at(-1).w,gap=font*.18;let from=Math.max(0,left-font*4),to=Math.min(w,right+font*4);
            for(const c of components){
                if(c.y>baseline+font*.2||c.y+c.h<baseline-font*.7)continue;
                if(c.x+c.w<=left)from=Math.max(from,Math.min(left,c.x+c.w+gap));
                else if(c.x>=right)to=Math.min(to,Math.max(right,c.x-gap));
            }
            return [from,to];
        }
        // The dot of "?" or "!" next to a gap belongs to that sign.
        const underSign=dot=>components.some(c=>c.h>=dot.h*2&&c.h<=dot.h*12&&c.x<dot.x+dot.w&&c.x+c.w>dot.x&&c.y+c.h<=dot.y&&dot.y-c.y-c.h<=dot.h*3);
        // A letter or a dash between two dots means that they belong to different places: "3. k....ša".
        const large=components.filter(c=>Math.max(c.w,c.h)>=4);
        const divided=(a,b)=>large.some(c=>c.x>=a.x+a.w-1&&c.x+c.w<=b.x+1&&c.y+c.h>=b.y-b.h*4&&c.y<=b.y+b.h&&Math.max(c.w,c.h)>=Math.max(a.h,b.h)*2);
        const middle=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)],stepsOf=run=>run.slice(1).map((dot,i)=>dot.x-run[i].x);
        // Clean paper between the dots; drawings and photographs have none.
        function onPaper(run){
            const light=run.slice(1).map((dot,i)=>{const prev=run[i],x=Math.round((prev.x+prev.w+dot.x-1)/2),y=Math.round(dot.y+dot.h/2-.5),p=(y*w+x)*4;return [data[p],data[p+1],data[p+2]];});
            const usual=[0,1,2].map(i=>middle(light.map(color=>color[i])));
            const ink=middle(run.map(dot=>{const p=(Math.round(dot.y+dot.h/2-.5)*w+Math.round(dot.x+dot.w/2-.5))*4;return data[p]+data[p+1]+data[p+2];}));
            return usual[0]+usual[1]+usual[2]-ink>90&&light.filter(color=>color.every((value,i)=>Math.abs(value-usual[i])<40)).length>=light.length*.6;
        }
        // An example is already written there, or the "dots" are parts of letters or of a drawing.
        function occupied(run,baseline,font,color){
            const left=run[0].x,right=run.at(-1).x+run.at(-1).w,top=Math.max(0,Math.round(baseline-font*.6)),bottom=Math.min(...run.map(dot=>dot.y))-2;let used=0;
            for(let x=left;x<right;x++)for(let y=top;y<bottom;y++){const p=(y*w+x)*4;if(Math.abs(data[p]-color[0])+Math.abs(data[p+1]-color[1])+Math.abs(data[p+2]-color[2])>130){used++;break;}}
            return used>(right-left)*.2;
        }
        function finish(run){
            // The full stop of a number or a sentence stands further away than the dots of the gap.
            if(run.length>3){const steps=stepsOf(run),usual=middle(steps);if(steps.at(-1)>usual*1.6)run=run.slice(0,-1);if(steps[0]>usual*1.6)run=run.slice(1);}
            if(run.length>2){const steps=stepsOf(run),usual=middle(steps);if(steps.filter(step=>Math.abs(step-usual)<=Math.max(1.5,usual*.35)).length<steps.length*.7)return;}
            if(run.length>1&&!onPaper(run))return;
            if(run.length&&underSign(run.at(-1)))run=run.slice(0,-1);
            if(run.length&&underSign(run[0]))run=run.slice(1);
            if(run.length<2||run.length>150)return;
            const first=run[0],last=run.at(-1),dotH=Math.max(...run.map(d=>d.h)),x=first.x,right=last.x+last.w,bottom=Math.max(...run.map(d=>d.y+d.h));
            // A long line of dots is a gap even far from its text; a few dots must stand on the line of a letter close by.
            const long=run.length>=8,reach=c=>long?w*.5:Math.max(60,c.h*4),level=c=>run.length<3?Math.max(dotH,c.h*.12):Math.max(dotH*2.5,c.h*.25);
            const neighbours=components.filter(c=>c.h>=dotH*2.7&&c.h<=dotH*20&&c.w>dotH*.7&&Math.abs(c.y+c.h-bottom)<level(c)&&((c.x+c.w<=x&&x-c.x-c.w<reach(c))||(c.x>=right&&c.x-right<reach(c))));
            if(!neighbours.length)return;
            neighbours.sort((a,b)=>Math.min(Math.abs(a.x+a.w-x),Math.abs(a.x-right))-Math.min(Math.abs(b.x+b.w-x),Math.abs(b.x-right)));
            const letterH=neighbours.slice(0,4).map(c=>c.h).sort((a,b)=>a-b),printed=printedSize(run,bottom,dotH)||{size:letterH[Math.floor(letterH.length/2)]*1.35};
            const samples=[];
            for(const sy of [first.y-3,bottom+3])for(const sx of [x,(x+right)/2,right]){const p=(Math.max(0,Math.min(h-1,Math.round(sy)))*w+Math.max(0,Math.min(w-1,Math.round(sx))))*4;samples.push([data[p],data[p+1],data[p+2]]);}
            samples.sort((a,b)=>a.reduce((s,n)=>s+n,0)-b.reduce((s,n)=>s+n,0));const paper=samples[Math.floor(samples.length*.66)],color='#'+paper.map(n=>n.toString(16).padStart(2,'0')).join('');
            if(occupied(run,bottom,printed.size||printed.height/.72,paper))return;
            found.push({run,bottom,printed,mask:{x:norm(Math.max(0,x-1),w),y:norm(Math.max(0,Math.min(...run.map(d=>d.y))-1),h),w:Math.min(500,norm(Math.min(w-x+1,right-x+2),w)),h:norm(Math.min(dotH+2,h-Math.max(0,Math.min(...run.map(d=>d.y))-1)),h),color}});
        }
        function place({run,bottom,printed,mask},usual){
            let font=printed.size;
            if(!font){
                const tall=printed.height/.72,small=printed.height/.52;
                font=usual?(Math.abs(tall-usual)<=Math.abs(small-usual)?tall:small):printed.lowercase?small:tall;
            }
            const left=run[0].x,right=run.at(-1).x+run.at(-1).w,room=freeRoom(run,bottom,font);
            const from=Math.max(room[0],left-font*.6),to=Math.min(room[1],right+font*.6),top=Math.max(0,bottom-font*.88),height=Math.min(h-top,font*1.15);
            const gap={x:norm(from,w),y:norm(top,h),w:Math.max(20,Math.min(500,norm(to-from,w))),h:Math.max(10,Math.min(200,norm(height,h))),font:Math.max(6,Math.min(100,norm(font,w))),mask,room:room.map(x=>norm(x,w))};
            gap.w=Math.min(gap.w,1000-gap.x);gap.h=Math.min(gap.h,1000-gap.y);
            if(gap.w>=20&&gap.h>=10&&mask.w<=500&&mask.h<=200)gaps.push(gap);
        }
        // Follow the dots from left to right, so that a slightly tilted scan stays one line.
        let open=[];
        for(const dot of dots.sort((a,b)=>a.x-b.x||a.y-b.y)){
            open=open.filter(run=>{if(dot.x-run.at(-1).x<=maxDot*6)return true;finish(run);return false;});
            let best=null,nearest=Infinity;
            for(const run of open){
                const prev=run.at(-1),wide=Math.max(prev.w,dot.w),step=dot.x-prev.x;
                if(step>=nearest||step<wide*1.3||step>wide*6||Math.abs(dot.y+dot.h/2-prev.y-prev.h/2)>Math.max(1.5,dot.h*.4)||Math.max(prev.h,dot.h)/Math.min(prev.h,dot.h)>2.2||divided(prev,dot))continue;
                best=run;nearest=step;
            }
            if(best)best.push(dot);else open.push([dot]);
        }
        open.forEach(finish);
        const sizes=found.map(item=>item.printed.size).filter(Boolean).sort((a,b)=>a-b);
        found.forEach(item=>place(item,sizes[Math.floor(sizes.length/2)]));
        return gaps;
    }
    root.SlovaPhotoGapDetector={detect};
    if(typeof module!=='undefined')module.exports=root.SlovaPhotoGapDetector;
})(typeof window!=='undefined'?window:globalThis);
