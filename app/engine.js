function playIsle(canvas,scene,game) {
'use strict';
const c=canvas.getContext('2d',{alpha:false}),prefix='isle'+game+'_';
let active=new Map(), taps=[], a, muted=false, cue=0, stopped=false, ts=0, time=0, manual=-1, panel=false;
const channel=window.webkit?.messageHandlers?.stage;
function post(x){try{channel?.postMessage(x)}catch{}}
const record={...window.isleSave};
function load(key,d){try{const v=record[key]??localStorage.getItem(prefix+key);return v===null?d:JSON.parse(v)}catch{return d}}
function save(key,v){let s=JSON.stringify(v);record[key]=s;post({key,data:s});try{localStorage.setItem(prefix+key,s)}catch{}}
muted=load('muted',false);
function sync(){post({cue:manual<0?cue:manual, muted:muted||stopped})}
function track(n){
 if(game===0)n++;
 const boss=[5,5,6,5,6][game];
 let x= !n?0:n%boss===0?11:Math.min(10,Math.ceil(n/3));
 if(cue!==x){cue=x;sync()}
}
function sound(freq,duration=.1,type='sine',end){
 if(!a||muted||stopped)return;
 try{const osc=a.createOscillator(),h=a.createGain(),t=a.currentTime;
 osc.type=type;osc.frequency.value=Math.max(10,freq);
 if(end>0)osc.frequency.exponentialRampToValueAtTime(end,t+duration);
 h.gain.setValueAtTime(.0001,t);h.gain.exponentialRampToValueAtTime(type==='sine'?.085:.034,t+.008);h.gain.exponentialRampToValueAtTime(.0001,t+duration+.012);
 osc.connect(h);h.connect(a.destination);osc.start();osc.stop(t+duration+.02)}catch{}
}
function box(x,y,w,h,r,fill,edge,lw=1){
 if(w<=0||h<=0)return;
 r=Math.max(0,Math.min(r,w*.5,h*.5));
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
 if(fill){c.fillStyle=fill;c.fill()} if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}
}
function disc(x,y,r,f){if(r<=0)return;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=f;c.fill()}
function line(x,y,x2,y2,f,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.lineWidth=w;c.strokeStyle=f;c.stroke()}
function txt(v,x,y,s,f,align='center',wt=600){c.textAlign=align;c.textBaseline='middle';c.font=wt+' '+s+'px -apple-system,BlinkMacSystemFont,"PingFang SC",system-ui,sans-serif';c.fillStyle=f;c.fillText(String(v),x,y)}
const within=(p,x,y,w,h)=>p.x>=x&&p.x<x+w&&p.y>=y&&p.y<y+h;
const g={c,box,disc,line,txt,sound,save,load,track,taps:[],points:[],button(x,y,w,h){return g.taps.some(p=>within(p,x,y,w,h))},held(x,y,w,h){return g.points.some(p=>within(p,x,y,w,h))}};
function resize(){const b=canvas.getBoundingClientRect();let k=Math.max(1,Math.min(2.5,window.devicePixelRatio*b.width/960));canvas.width=Math.round(960*k);canvas.height=Math.round(480*k);c.setTransform(canvas.width/960,0,0,canvas.height/480,0,0);c.lineCap='round';c.lineJoin='round';active.clear();taps=[]}
function at(e){const r=canvas.getBoundingClientRect();return{x:960*(e.clientX-r.left)/r.width,y:480*(e.clientY-r.top)/r.height,id:e.pointerId}}
canvas.addEventListener('pointerdown',e=>{
 e.preventDefault();try{canvas.setPointerCapture(e.pointerId)}catch{}
 try{if(!a)a=new(window.AudioContext||window.webkitAudioContext)();if(a.state!=='running')a.resume()}catch{}
 const p=at(e);if(within(p,898,0,62,59)){panel=!panel;active.clear();taps=[];sound(610);return}
 if(panel){
 if(within(p,272,284,200,60)){muted=!muted;save('muted',muted)}
 if(within(p,488,284,200,60)){manual=-1;muted=false;save('muted',false)}
 for(let i=0;i<12;i++)if(within(p,272+i%6*71,156+Math.floor(i/6)*60,62,50)){manual=i;muted=false;save('muted',false)}
 if(within(p,334,358,292,56)||!within(p,227,55,506,375))panel=false;sync();sound(560);return
 }
 active.set(e.pointerId,p);taps.push(p)
});
canvas.addEventListener('pointermove',e=>{if(active.has(e.pointerId))active.set(e.pointerId,at(e))});
for(const key of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(key,e=>active.delete(e.pointerId));
window.addEventListener('resize',resize);
function suspend(v){stopped=v;active.clear();taps=[];ts=0;sync();if(v&&a)a.suspend().catch(()=>{})}
document.addEventListener('visibilitychange',()=>suspend(document.hidden));
window.islePause=suspend;
resize();const draw=scene(g);sync();
let still;
function frame(t){
 const dt=Math.min(1/24,ts?(t-ts)/1000:0);ts=t;
 if(!stopped){
 if(!panel){
 time+=dt;g.taps=taps;taps=[];g.points=[...active.values()];c.save();draw(dt,time);c.restore();still=null;
 }else{
 if(!still){still=document.createElement('canvas');still.width=canvas.width;still.height=canvas.height;still.getContext('2d').drawImage(canvas,0,0)}
 c.drawImage(still,0,0,960,480);box(0,0,960,480,0,'#020917b9');box(227,55,506,375,22,'#111f32','#657585');
 const mark=manual<0?cue:manual;txt('原声放映室',480,95,25,'#fff9e7');txt('曲目 '+String(mark+1).padStart(2,'0')+'   /   12      ·      '+(muted?'静音':manual<0?'随关卡切换':'单曲循环'),480,129,15,'#99cbd5');
 for(let i=0;i<12;i++){let x=272+i%6*71,y=156+Math.floor(i/6)*60;box(x,y,62,50,9,i===mark?'#ffda8a':'#273c55');txt(String(i+1).padStart(2,'0'),x+31,y+25,18,i===mark?'#182436':'#eef8ff')}
 for(let i=0;i<2;i++){box(272+i*216,284,200,60,12,'#26384b');txt(i?'跟随场景':muted?'打开声音':'静音',372+i*216,314,19,'#effafc')}
 box(334,358,292,56,12,'#b7e9df');txt('继续游戏',480,386,19,'#152a32');
 }
 c.save();disc(929,28,21,'#0b1728cc');if(panel){line(922,21,936,35,'#fff',2);line(936,21,922,35,'#fff',2)}else{for(let i=0;i<5;i++){let h=muted?1:2+Math.abs(Math.sin(i*2+time*4))*(i===2?8:5);line(919+i*5,28-h,919+i*5,28+h,muted?'#aaa':'#fff',2.7)}if(muted)line(920,19,938,37,'#fff',2)}c.restore();
 }
 requestAnimationFrame(frame)
}requestAnimationFrame(frame)
}