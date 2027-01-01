function skywake(g){
const {c,box,txt,disc,line,button,track,load,save,sound}=g,pi=Math.PI,S=Math.sin,C=Math.cos,R=Math.random;
const W='#fff9df',K='#0b2341',T='#7ce7e6',Y='#ffd269',O='#ff7456';
const zones=['气象港','暮色峡湾','霜镜群礁','雷鸣外海','晨风列岛','白昼之门'];
const colors=[['#1667a3','#68d7e5','#fff1bc','#2780a5'],['#4d376f','#ed8391','#ffdaa6','#885779'],['#4264ad','#82dbfb','#f9fef8','#418dba'],['#172347','#425692','#ff9e84','#22315e'],['#34757e','#7fdac6','#fbe8a0','#206575'],['#343078','#e38894','#ffe7a4','#584a7a']];
let D=load('pilot',{n:0,k:0,star:[],best:[],h:0,b:0,hull:0}),L=Math.min(29,D.n),m=0,p,foes,shots,red,dust,coins,age,emitted,points,boss,goal,swirl,fire,rank,t=0,delay=0,finger=null;
const name=()=>zones[Math.floor(L/5)]+'   /   0'+(L%5+1),write=()=>save('pilot',D),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function poly(fill,...q){c.fillStyle=fill;c.beginPath();c.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1]);c.closePath();c.fill()}
function key(x,y,w,h,msg,fill=K,ink=W){box(x,y,w,h,11,fill,'#ffffff44');txt(msg,x+w/2,y+h/2,18,ink);return button(x,y,w,h)}
function sky(z){
 let a=colors[z],b=c.createLinearGradient(0,0,0,445);a.slice(0,3).forEach((v,i)=>b.addColorStop(i*.5,v));box(0,0,960,480,0,b);
 const sunX=730-23*z;for(let i=4;i>=0;i--)disc(sunX,178,70+i*19,i?'#fff6c116':W);
 for(let i=0;i<23;i++){const s=.36+i%7*.14,x=1090-((i*297+t*(9+s*13))%1320),y=74+((i*113)%268),v=i%2?'#fffcee66':'#ffffff52';c.save();c.translate(x,y);c.scale(s,s);box(-105,-5,220,16,8,v);disc(-31,-8,25,v);disc(2,-18,37,v);disc(38,-9,22,v);line(-80,22,63,22,v,2);c.restore()}
 box(0,357,960,123,0,a[3]);for(let i=0;i<44;i++){let x=(i*159+1140-((t*33)%1140))%1140-60,y=359+(i*53)%122;line(x,y,x+20+(i%6)*9,y,'#b7ffff68',1+i%2)}
 for(let i=0;i<6;i++){let x=1130-((i*259+t*38)%1510),y=362+i%3*17;poly('#19395580',x-168,y,x-40,y-54-i%3*28,x-10,y-24,x+13,y-45,x+139,y);poly('#497a9285',x-40,y-54-i%3*28,x-10,y-24,x+13,y-45,x+139,y,x+3,y)}
 for(let i=0;i<3;i++){let x=1150-(t*92+i*494)%1480,y=440+17*S(i*6+t);poly('#132c4f',x-128,490,x-51,y+4,x-25,y-35,x+56,y-39,x+97,y+15,x+143,490);box(x-39,y-43,100,8,4,'#6695a0');line(x,y-43,x,y-123,W,3);for(let j=0;j<3;j++){let ang=t*.7+2*pi*j/3;line(x,y-123,x+37*C(ang),y-123+37*S(ang),W,3)}disc(x,y-123,4,O)}
}
function ship(x,y,k,flip=1,type=0){
 c.save();c.translate(x,y);c.scale(k*flip,k);let hostile=flip<0,f=hostile?['#fb5b49','#bb80ff',Y,'#f46339'][type]:[T,Y,'#fe8761'][D.hull],a=hostile?'#4d3659':'#174774';
 let j=5*Math.sin(t*51);poly('#68ffed66',-19,-6,-52-j,-1,-18,7);poly(W,-19,-3,-41-j,0,-18,3);
 let b=type===3?37:26;
 for(let sign of [-1,1]){c.save();c.scale(1,sign);poly(K,-18,1,-26,b+2,-15,b+1,14,2);poly(f,-13,3,-24,b,-15,b,13,3);poly(a,-9,11,-16,b,11,4);poly(W,-19,6,-25,17,-15,13,-9,3);box(-16,13,23,3,1,K);box(-9,13,12,1,0,W);c.restore()}
 poly(K,-27,-8,3,-10,34,0,3,10,-27,8,-18,0);poly(hostile?f:W,-22,-6,7,-8,32,0,2,6,-19,5,-14,0);poly(a,-16,4,7,2,29,0,0,8,-17,6);poly(K,-7,-5,7,-5,17,0,-2,1);poly('#9df8ff',-4,-4,7,-4,11,-2,0,-1);poly(f,-18,-4,-6,-3,-15,2,-24,3);if(!hostile)disc(0,0,3,'#ffffff');
 if(type===3){for(let s of [-1,1]){box(-21,s*23-4,35,8,2,'#412b4d',Y);disc(14,s*23,4,Y)}disc(0,0,8,K);disc(0,0,5,Y)}c.restore()
}
function burst(x,y,f,n=13){for(let i=0;i<n;i++){let h=R()*pi*2,v=R()*175+35;dust.push({x,y,a:v*C(h),b:v*S(h),life:R()*.4+.15,f})}}
function start(l){
 L=l;m=1;track(l+1);p={x:132,y:236,hp:6+D.h+(D.hull===1?2:0),inv:1,charge:1};p.max=p.hp;
 shots=[];red=[];dust=[];coins=[];foes=[];age=emitted=points=swirl=fire=0;delay=.5;goal=15+Math.floor(L*.58);boss=L%5===4;finger=null;sound(360,.35,'triangle',760)
}
function finish(win){
 m=win?3:4;track(0);sound(win?540:245,.55,'triangle',win?1080:70);
 if(win){rank=1+(p.hp>=p.max*.45?1:0)+(p.hp>=p.max*.85?1:0);let first=D.n===L;D.k+=Math.max(0,rank-(D.star[L]||0))+(first?2:1);D.best[L]=Math.max(D.best[L]||0,points);D.star[L]=Math.max(D.star[L]||0,rank);if(first)D.n++;write()}
}
function take(){if(p.inv>0)return;p.inv=1.2;p.hp--;burst(p.x,p.y,O);sound(130,.27,'triangle',46)}
function squad(){
 let big=emitted===goal,type=big?3:((emitted+L*3)%7===0?2:(emitted+L)%3===1?1:0),y=big?240:94+((L*91+emitted*127)%309);
 let hp=big?112+L*6:type===2?7+Math.floor(L/6):3+Math.floor(L/9);
 foes.push({x:1010,y,y0:y,t:0,hp,max:hp,type,r:big?59:type===2?26:19,cd:.8+R()*.7,v:big?90:type===2?94:140+L*2.9+R()*52,hit:0});
 emitted++;delay=(type===2?1.55:1.12)-L*.012
}
function play(dt){
 if(button(811,6,75,54)){m=2;finger=null;return}
 if(button(804,341,147,135)&&p.charge>=1){p.charge=0;swirl=.56;p.inv=Math.max(1,p.inv);red=[];for(const e of foes){e.hp-=e.type===3?24:10;burst(e.x,e.y,T)}sound(245,.52,'triangle',1300)}
 let cur=g.points.find(o=>finger&&o.id===finger.id);
 if(!cur){finger=null;cur=g.points.find(o=>o.y>52&&(o.x<794||o.y<326));if(cur)finger={...cur}}
 if(cur){let gain=D.hull===2?1.75:1.36;p.x=clamp(p.x+(cur.x-finger.x)*gain,32,780);p.y=clamp(p.y+(cur.y-finger.y)*gain,68,444);finger={...cur}}
 age+=dt;delay-=dt;p.inv-=dt;p.charge=Math.min(1,p.charge+dt/(D.hull===2?6:9));swirl-=dt;fire-=dt;
 if(fire<=0){fire=.145-D.b*.007;let target=foes.filter(e=>e.x>p.x).sort((a,b)=>Math.abs(a.y-p.y)-Math.abs(b.y-p.y))[0],dy=target?clamp((target.y-p.y)*2,-145,145):0;
 for(let i of [-1,1])shots.push({x:p.x+18,y:p.y+i*8,dx:560,dy:dy+i*12,dmg:1+D.b*.18});if(D.hull===0&&D.b>=2)shots.push({x:p.x+25,y:p.y,dx:590,dy:0,dmg:1});}
 if(delay<=0&&(emitted<goal||(emitted===goal&&boss&&!foes.length)))squad();
 for(let b of shots){b.x+=b.dx*dt;b.y+=b.dy*dt;for(let e of foes){if(e.hp>0&&Math.hypot(b.x-e.x,b.y-e.y)<e.r+5){e.hp-=b.dmg;e.hit=.09;b.x=1200;burst(e.x-16,e.y,Y,2);break}}}
 shots=shots.filter(o=>o.x<990);
 for(let e of foes){
  e.t+=dt;e.hit-=dt;e.cd-=dt;
  let big=e.type===3;e.x=big?Math.max(734,e.x-e.v*dt):e.x-e.v*dt;e.y=e.y0+S(e.t*(big?1.25:e.type===1?2.5:1.7))*(big?143:e.type===1?61:22);
  if(e.hp<=0){burst(e.x,e.y,O,24);points+=big?1500:100+e.type*65;if(!big&&R()<.30)coins.push({x:e.x,y:e.y,kind:R()<.45?1:0});sound(125,.09,'triangle',40);continue}
  if(e.x<936&&e.x>90&&e.cd<=0){
   e.cd=big?.96-L*.007:e.type===2?1.45:2.6;
   let h=Math.atan2(p.y-e.y,p.x-e.x),spread=big?2:e.type===2?1:0;
   for(let j=-spread;j<=spread;j++){let ang=h+j*.21,v=(big?154:132)+L*2.5;red.push({x:e.x-12,y:e.y,dx:v*C(ang),dy:v*S(ang)})}
  }
  if(Math.hypot(e.x-p.x,e.y-p.y)<e.r+11){take();if(!big)e.x=-50}
 }
 foes=foes.filter(e=>e.x>-35&&e.hp>0);
 for(let b of red){b.x+=b.dx*dt;b.y+=b.dy*dt;if(Math.hypot(b.x-p.x,b.y-p.y)<14){take();b.x=-44}}
 red=red.filter(b=>b.x>0&&b.y>25&&b.y<490&&b.x<980);
 for(let b of coins){b.x-=174*dt;if(Math.hypot(b.x-p.x,b.y-p.y)<44){if(b.kind)p.hp=Math.min(p.max,p.hp+2);else p.charge=Math.min(1,p.charge+.46);b.x=-90;points+=75;sound(630,.12,'sine',970)}}
 coins=coins.filter(b=>b.x>0);
 for(let b of dust){b.x+=b.a*dt;b.y+=b.b*dt;b.life-=dt}dust=dust.filter(b=>b.life>0);
 if(p.hp<=0)finish(false);else if(emitted>=goal+(boss?1:0)&&!foes.length&&age>2)finish(true)
}
function hud(){
 for(let o of shots){line(o.x-23,o.y,o.x,o.y,'#194876',6);line(o.x-19,o.y,o.x,o.y,T,4);disc(o.x,o.y,3,W)}
 for(let e of foes){ship(e.x,e.y,e.type===3?2.1:e.type===2?1.13:.82,-1,e.type);if(e.hit>0)disc(e.x,e.y,e.r,'#ffffff88');if(e.type===3){box(337,60,306,12,5,K);box(340,63,300*Math.max(0,e.hp/e.max),6,3,O)}}
 for(let z of red){disc(z.x,z.y,9,'#8c2548');disc(z.x,z.y,6,O);disc(z.x-1,z.y-1,3,W)}
 for(let v of coins){disc(v.x,v.y,17,K);disc(v.x,v.y,14,v.kind?'#7dffc8':Y);txt(v.kind?'+':'ϟ',v.x,v.y,23,K)}
 for(let b of dust){c.globalAlpha=Math.min(1,b.life*3);line(b.x,b.y,b.x+b.a*.048,b.y+b.b*.048,b.f,3)}c.globalAlpha=1;
 if(swirl>0){c.strokeStyle=W;c.globalAlpha=swirl;c.lineWidth=16;c.beginPath();c.arc(p.x,p.y,(.56-swirl)*1900,0,pi*2);c.stroke();c.globalAlpha=1}
 if(p.inv>0)disc(p.x,p.y,32,'#00eaff52');ship(p.x,p.y,1,1,D.hull);disc(p.x,p.y,3,K);
 box(14,11,874,40,12,'#071e36e3');txt('航甲',48,31,16,T);for(let j=0;j<p.max;j++)box(79+j*11,23,8,16,3,j<p.hp?T:'#415a76');
 txt(name(),330,31,18,W);box(444,26,164,9,4,'#57718b');box(444,26,164*clamp((emitted-foes.length)/(goal+Number(boss)),0,1),9,4,Y);
 txt(String(points).padStart(6,'0'),709,31,21,W);txt('Ⅱ',847,30,23,W);
 disc(875,404,50,'#0d2545e0');c.strokeStyle=p.charge===1?Y:T;c.lineWidth=5;c.beginPath();c.arc(875,404,45,-pi/2,-pi/2+pi*2*p.charge);c.stroke();
 txt(p.charge===1?'脉冲':Math.floor(p.charge*100)+'%',875,404,21,p.charge===1?Y:T);
 if(age<4&&L===0){box(240,388,480,52,11,K);txt('拖动移位，自动开火。点脉冲清除敌弹。',480,414,19,W)}
}
return(dt,Tm)=>{
 t=Tm;sky(Math.floor(L/5));
 if(m===0){
  for(let i=0;i<3;i++){let y=214+i*71;line(0,y+40,380,y,'#ecffff7d',2+i*2)}
  c.save();c.translate(264,236+S(t*1.7)*12);c.rotate(-.24);ship(0,0,5.5,1,D.hull);c.restore();
  box(491,40,406,400,26,'#082442ed','#b3f5f6aa');txt('S K Y W A K E    /    0 7',694,88,16,T);txt('云海航线',694,151,59,W,'center',900);line(529,202,860,202,'#8cbccb');txt('第 '+(L+1)+' 航段     '+name(),694,239,19,W);
  if(key(529,277,330,66,D.n===30?'重返云海':D.n?'继续飞行':'出发',Y,K))start(L);
  if(key(529,358,161,56,'航图 · 机库','#2b5274'))m=5;
  if(key(700,358,159,56,'飞行手册','#2b5274'))m=6;
  return
 }
 if(m===1){play(dt);hud();return}
 box(0,0,960,480,0,'#091831b8');
 if(m===5){
  box(29,23,562,436,23,K);txt('航线图',60,63,27,W,'left');txt('已飞越  '+D.n+' / 30',545,63,17,T,'right');
  for(let j=0;j<6;j++){txt(zones[j],98,129+j*54,17,W);for(let i=0;i<5;i++){
   let u=166+i*80,v=106+j*54,n=5*j+i;box(u,v,70,45,8,n>D.n?'#1b3450':n===D.n?Y:'#275573');
   txt(n+1,u+35,v+17,18,n>D.n?'#70849c':n===D.n?K:W);if(D.star[n])txt('★'.repeat(D.star[n]),u+35,v+35,11,Y);
   if(n<=D.n&&button(u,v,70,45)){start(n);return}
  }}
  box(606,23,287,436,23,K);txt('机库',634,63,26,W,'left');txt('零件  '+D.k,863,63,17,Y,'right');
  for(let i=0;i<3;i++){let y=95+i*58;box(625,y,249,51,9,D.hull===i?'#406491':'#152f51');ship(661,y+25,.74,1,i);txt(['燕式 · Ⅱ级三炮','鲸式 · 装甲＋2','鸢式 · 快充'][i],704,y+25,16,W,'left');if(button(625,y,249,51)){D.hull=i;write();sound(580)}}
  for(let i=0;i<2;i++){let f=i?'b':'h',k=D[f],price=3+k*2;if(key(625,278+i*54,249,47,(i?'火力':'护甲')+'  '+k+' / 5     '+(k===5?'满级':price+' 零件'),k<5&&price<=D.k?T:'#243d59',k<5&&price<=D.k?K:W)&&k<5&&price<=D.k){D.k-=price;D[f]++;write();sound(880)}}
  if(key(625,390,249,50,'返航',Y,K))m=0;return
 }
 box(229,54,502,372,24,K,'#76b4cf');
 if(m===6){
  txt('飞行手册',480,104,32,Y);
  ['按住任意位置拖动移位，机头会自动开火。','躲开红弹，拾取绿色维修和金色充能。','点脉冲可清除敌弹并对全屏敌机造成伤害。','每五段拦截一艘旗舰。剩余航甲决定星级。','在机库更换战机，消耗零件升级护甲和火力。'].forEach((v,i)=>txt(v,480,159+i*37,17,W));if(key(348,351,264,52,'明白',Y,K))m=0;return
 }
 txt(m===2?'空中待命':m===3?L===29?'穿越白昼之门':'安全抵达':'迫降维修',480,117,36,W);
 txt(name()+'     '+points+' 分',480,174,19,T);txt(m===3?'★'.repeat(rank)+'☆'.repeat(3-rank):m===4?'换一架战机试试':'航行暂停',480,219,26,Y);
 if(key(298,266,364,56,m===2?'继续航行':m===3&&L<29?'下个航段':'再次挑战',Y,K)){if(m===2)m=1;else start(m===3&&L<29?L+1:L)}
 if(key(298,339,176,54,'航图 · 机库','#23476c')){m=5;track(0)}
 if(key(485,339,177,54,'返回港口','#23476c')){m=0;track(0)}
}
}