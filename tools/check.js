function smokeTest(engine,script,idx,name){
 let pending,words=[],events={},reported=[],storage={},area={width:820,height:410,left:0,top:0};
 let check=(ok,m)=>{if(!ok)throw new Error(name+' '+m)},noop=()=>{},grad={addColorStop:noop};
 let context=new Proxy({createLinearGradient:()=>grad,createRadialGradient:()=>grad,measureText:s=>({width:16*String(s).length}),fillText:(v,x,y)=>{check(Number.isFinite(x+y),'invalid text position');words.push(v)}},{get(a,k){return k in a?a[k]:noop}});
 let el={getContext:()=>context,addEventListener:(k,f)=>events[k]=f,getBoundingClientRect:()=>area,setPointerCapture:noop};
 let win={addEventListener:noop,devicePixelRatio:2,webkit:{messageHandlers:{stage:{postMessage:m=>reported.push(m)}}}};
 const build=new Function('canvas','window','document','requestAnimationFrame','localStorage',engine+'\n'+script+'\nplayIsle(canvas,'+name+','+idx+')');
 build(el,win,{createElement:()=>({...el}),addEventListener:noop},f=>pending=f,{setItem:(k,v)=>storage[k]=v,getItem:k=>storage[k]??null});
 let tick=0,render=()=>{words=[];pending((++tick)*16.667)},press=(x,y)=>{let e={pointerId:45,preventDefault:noop,clientX:x*area.width/960,clientY:y*area.height/480};events.pointerdown(e);render();events.pointerup(e);render()};
 render();let title=['烬刃行','云海航线','潮汐旅团','烽火列阵','星灯档案'][idx];
 let seen=()=>words.some(s=>String(s).replace(/\s/g,'')===title);
 check(seen(),'title missing');
 press(931,28);check(words.includes('原声放映室'),'sound settings did not open');press(390,314);check(reported.some(v=>v.key==='muted'),'save bridge');press(390,314);press(415,387);
 check(seen(),'return from settings');press(...[[661,319],[657,306],[256,300],[662,317],[225,315]][idx]);
 check(!seen(),'start button failed');
 for(let i=0;i<130;i++)render();
 check(words.length>1,'blank scene');
 if(idx===0||idx===1){press(841,32);check(words.includes(idx===0?'继续':'继续航行'),'pause failed');press(461,282)}
 if(idx===3){press(155,222);press(311,222);press(800,407);for(let i=0;i<190;i++)render();check(words.some(w=>String(w).includes('回合 2')),'round did not advance')}
 check(reported.some(v=>Number.isInteger(v.cue)),'no audio cue');
 return name+'   PASS   '+tick+' frames';
}
const fs=require('node:fs');
const runtime=fs.readFileSync('app/engine.js','utf8');
for(const [i,name] of ['ember','skywake','tides','rampart','lumen'].entries()){
 console.log(smokeTest(runtime,fs.readFileSync('games/'+name+'.js','utf8'),i,name))
}
