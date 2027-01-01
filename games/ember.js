function ember(g){
const {c,box,txt,disc,line,button,save,load,sound,track}=g;
let [N,A,H]=load('blade',[0,0,0]),L=Math.min(N,29),s=0,t=0,p,E,B,F,w,W,d,q,j,C=0;
const K='#191520',I='#ffeac1',R='#c23e28',Y='#ffb45b',f=Math.floor,m=Math.min,a=Math.abs,r=Math.random,sn=Math.sin,b=n=>['赤松渡','雁回岭','寒鸦寨','长风关','孤月台','烬天峰'][f(n/5)]+' · '+['初探','追风','伏击','夜袭','守将'][n%5],
P=(h,...u)=>{c.fillStyle=h;c.beginPath();for(let i=0;i<u.length;i+=2)c.lineTo(u[i],u[i+1]);c.closePath();c.fill()},
arc=(x,y,z,l,h,k,v)=>{c.beginPath();c.arc(x,y,z,l,h);c.strokeStyle=k;c.lineWidth=v;c.stroke()},
btn=(x,y,v,u,h,k=K)=>{box(x,y,v,u,5,k,'#dfa866',1.5);txt(h,x+v/2,y+u/2,20,I);return button(x,y,v,u)},
keep=()=>save('blade',[N,A,H]),hp=()=>100+H*9;
function sky(z){
let grad=c.createLinearGradient(0,0,0,400),i=f(L/5);
grad.addColorStop(0,['#662c45','#342e4e','#273344','#6a2429','#302241','#231722'][i]);grad.addColorStop(.59,['#ff8250','#ea7763','#b68f82','#ff6026','#c15869','#eb4323'][i]);grad.addColorStop(1,'#ffcc88');box(0,0,960,480,0,grad);
let X=265+280*(s===2)-z*.03;
for(let h=5;h>=0;h--)disc(X,183,92+h*11,h?'#ffd77415':'#ffe09b');
for(let h=0;h<28;h++){let u=(h*317+t*4)%1200-160,v=h*37%246;P('#ffd29a38',u,v,u+135,v-6,u+180,v-1)}
for(let h=0;h<4;h++){
let k=['#b6463b60','#69304877','#452039ad','#251c30'][h],u=[];
for(let i=-3;i<46;i++){let v=i+f(z*(h+1)/112),y=216+47*h+56*sn(v*.25+h*6+L)+28*sn(v*.6)+14*sn(v*3.4);u.push(i*28-z*(h+1)/4%28,y)}
P(k,-80,480,...u,1200,480)}
for(let i=0;i<7;i++){let u=(i*39+t*13)%1150-90,v=84+sn(i*4)*25;P(K,u-10,v-4,u,v,u+10,v-5,u,v+3)}
for(let i=0;i<3;i++){
let u=160+i*740-z*.49,y=194+24*sn(i*2+L),k='#362032';
box(u-34,y,68,135,0,k);
for(let l=0;l<4;l++){let v=y+l*29,r=45+l*8;
P(k,u-r,v-8,u-24,v-9,u,v-32,u+24,v-9,u+r,v-8,u+r-12,v+4,u-r+12,v+4);
for(let j=-2;j<3;j++)box(u+j*12-3,v+6,5,9,0,'#ee976782')}
P(k,u-3,y-22,u,y-62,u+3,y-22)}
for(let i=-1;i<6;i++){let u=i*253-z*.7%253,v=i%2?280:231;box(u,v,9,180,0,K);for(let n=0;n<7;n++){let l=12+n*6,y=v+n*15;P(K,u+4,y-28,u-l,y+8,u,y+2,u+l+6,y+5)}}
box(0,365,960,115,0,'#130f18');line(0,365,960,365,Y,3);
for(let i=0;i<42;i++){let u=i*28-z%28;P('#422735',u,367,u+37,367,u+12,375+i%6*4)}
for(let i=0;i<48;i++){let u=(i*137+t*31)%1050-40,v=373-(i*83+t*17)%335;P('#ffb462cf',u,v,u+7,v-3,u+2,v+2)}
}
function man(h,u,y,Z=1){
let i=h.V&&h.i===0?4:h.i,k=i?i===3?'#611b26':'#332130':K,v=i?'#e89251':'#fa4022',l=h.l||0,n=h.n||0,e=h.e||1,T=h.T||0,M=9*sn(t*16)*l;
c.save();c.translate(u,y);c.scale(Z*e,Z);if(h.b>0)k=I;
for(let z of [-1,1]){let j=z*(12+M);P(k,-10,-34,9,-32,j+5,0,j-6,0)}
P(k,-11,-61,11,-61,17,-39,27,-19,-27,-15,-16,-39);P('#ffffff26',-9,-59,10,-57,-2,-35,-8,-38);
P(v,3,-56,-24,-48,-55,-57+sn(t*7)*5,-76,-49+sn(t*6)*8,-53,-66+sn(t*7)*5,-24,-59);disc(1,-67,12,k);line(3,-67,11,-68,Y,2.6);
if(i){for(let j of [-1,1])P(v,j*10,-70,j*17,-88,j*2,-76);if(i===1)P(Y,-14,-72,2,-87,16,-72,2,-63);if(i===3)P(Y,-20,-61,1,-49,22,-61,14,-37,-9,-37)}
else{P('#271727',-30,-69,0,-90,32,-72);line(-29,-69,32,-72,Y,1.6)}
line(-13,-38,15,-42,v,4);line(5,-52,19,-42,k,10);
if(i===2)arc(-1,-43,32,-1.14,1.14,Y,3);
else{c.translate(17,-41);c.rotate(T? -1.55:n>0?.7-n*9:-.45);line(-18,0,2,0,Y,5);P(I,1,-2,68,-3,81,-6,67,2,1,4);if(n>0){arc(0,0,74,-1.4,.1,Y,6);arc(0,0,81,-.88,0,I,2)}}
c.restore()}
function wave(){
let C=2+f(L/10)+(w+L)%2;
if(w===W-1&&L%5===4)C=1+(L>12);
for(let h=0;h<C;h++){
let i=L%5===4&&w===W-1&&!h?3:L>=2&&h===C-1&&(L+w)%3?2:L&&((h+w+L)%3===1)?1:0,
V=(i===3?385:i===1?128:i===2?59:79)+L*(i===3?30:5.4);
E.push({x:d+(h&&L>=3&&(w+L)%3===1&&h===1?56:564+87*h),y:365,i,h:V,V,e:-1,T:0,D:.45+h*.3,n:0,b:0})}}
function start(){
s=2;track(L);w=d=q=j=C=0;W=(L<4?2:3)+L%3;p={x:154,y:365,e:1,h:hp(),v:0,D:0,n:0,b:0,c:0,i:0};E=[];B=[];F=[];wave()}
function spark(u,y){j=.12;sound(120,.11,'sawtooth',38);for(let i=0;i<12;i++)F.push([u,y,r()*470-235,-r()*350,.2+r()*.3])}
function hit(u,h){if(p.b<=0&&p.D<=0){p.h=Math.max(0,p.h-h);p.b=.72;p.x+=p.x>u?26:-26;spark(p.x,p.y-32)}}
function play(dt){
let g0=(x,y,r)=>g.points.some(z=>(x-z.x)**2+(y-z.y)**2<r*r),u=+g0(180,410,50)-g0(74,410,50);
if(button(807,12,75,45)){s=3;return}
p.b-=dt;p.n-=dt;p.D-=dt;p.c-=dt;
if(u&&p.D<=0)p.e=u;
if(button(667,300,96,84)&&p.y===365){p.v=-534;sound(245,.16,'sine',510)}
if(button(563,358,96,99)&&p.c<=0){p.D=.2;p.b=.34;p.c=1.45;sound(320,.18,'triangle',40)}
p.l=u;p.x=m(d+912,Math.max(d+38,p.x+(p.D>0?830*p.e:236*u)*dt));p.v+=1220*dt;p.y=m(365,p.y+p.v*dt);if(p.y===365)p.v=0;
if(g0(838,396,76)&&p.n<=-.1&&p.D<=0){
C=p.n<-.54?1:C%3+1;
let k=E.slice().sort((a1,a2)=>a(a1.x-p.x)-a(a2.x-p.x))[0];if(k&&a(k.x-p.x)<141)p.e=k.x>p.x?1:-1;
p.n=C===3?.24:.19;sound(C===3?230:540,.09,'triangle',71);
for(let h of E){let z=(h.x-p.x)*p.e;if(z>=-29&&z<(C===3?149:118)&&p.y>272-(h.i===3?50:0)){h.h-=(30+A*3)*(C===3?1.5:1);h.b=.13;h.x=m(d+913,Math.max(d+36,h.x+p.e*(h.i===3?3:10)));spark(h.x,h.y-47)}}
E=E.filter(h=>h.h>0)}
for(let h of E){
let i=h.i,U=i===3,V=i===2,b=h.x-p.x,y=a(b),e=U?146:95;
h.D-=dt;h.n-=dt;h.b-=dt;h.l=0;
if(h.T>0){h.T-=dt;if(h.T<=0){h.T=0;h.n=.2;h.D=U?.48:V?.78:1;
if(V||U)B.push([h.x,320,h.e*(235+L*3)]);
if(U&&L>=9)B.push([h.x,329,h.e*145]);if(U&&L>=14){B.push([h.x,328,-h.e*335]);h.x=m(d+915,Math.max(d+35,h.x+h.e*58))}
if(!V&&y<e+18&&-b*h.e>-24&&p.y>286)hit(h.x,U?26+f(L/3):14+f(L/2));sound(98,.12,'triangle',42)}}
else{h.e=b>0?-1:1;
if(y>(V?524:e-21)&&h.b<=0){h.x+=h.e*(85+L*1.9+(i===1?33:0))*dt;h.l=1}
else if(h.D<=0&&h.b<=0)h.T=U?.64:V?.71:.51-L*.004}}
for(let z of B){z[0]+=z[2]*dt;if(a(z[0]-p.x)<24&&p.y>311){hit(z[0],11+f(L*.52));z[0]=-1}}
B=B.filter(z=>z[0]>d&&z[0]<d+1000);
if(!E.length){B=[];q+=dt;if(q>.66){
if(w===W-1){if(N===L){N++;keep()}s=4;sound(430,.45,'triangle',870)}
else if(p.x-d>455){let u=m(321*dt,p.x-d-455);d+=u}
if(d>=(w+1)*384){d=(w+1)*384;w++;q=0;p.h=m(hp(),p.h+18);wave()}}}
if(p.h<=0)s=5;
j-=dt;c.save();c.translate(-d+(j>0?(r()-.5)*8:0),0);
for(let h of E){
let Z=h.i===3?1.7:1,y=365-103*Z;
if(h.i===3){txt(['赤鬃','残风','黑鸦','赤魇','白夜','魔烬'][f(L/5)],h.x,y-44,18,I)}
if(h.T){let z=h.i===3?164:h.i===2?540:110;box(h.x-(h.e<0?z:0),330,z,34,1,'#f940305e');txt('!',h.x,y-21,24,Y)}
man(h,h.x,h.y,Z);box(h.x-31*Z,y,62*Z,5,2,K);box(h.x-31*Z,y,h.h/h.V*62*Z,5,2,'#ff6540')}
if(p.D>0){for(let i=1;i<7;i++)line(p.x-p.e*22,p.y-i*10,p.x-p.e*(72+i%3*23),p.y-i*10,'#ffbd5eab',2)}
if(C===3&&p.n>0){c.save();c.translate(p.x,p.y-38);c.scale(p.e,.65);arc(0,0,135,-2,.7,'#f3432eae',12);arc(0,0,143,-1.4,.5,I,2);c.restore()}
man(p,p.x,p.y);for(let z of B){disc(z[0],z[1],9,R);line(z[0],z[1],z[0]-z[2]*.1,z[1],Y,4)}
F=F.filter(z=>(z[4]-=dt)>0);for(let z of F){z[0]+=z[2]*dt;z[1]+=z[3]*dt;z[3]+=800*dt;line(z[0],z[1],z[0]-z[2]*.05,z[1]-z[3]*.05,I,2)}c.restore();
box(37,18,229,39,7,K);box(46,27,Math.max(1,211*p.h/hp()),20,3,R);txt('气血   '+p.h+' / '+hp(),151,37,15,I);
box(315,15,329,43,7,K);txt(b(L)+'   '+(w+1)+' / '+W,480,37,19,I);box(807,12,75,45,6,K);txt('II',844,35,20,I);
if(L===0&&w===0&&p.x<300&&E.length&&E[0].x>350){box(319,103,322,40,7,K);txt('按住右键前进，近身长按「斩」',480,123,17,I)}
if(q>.1&&w<W-1){box(333,117,294,44,9,K);txt('向右赶路  ·  入阵恢复 18  →',480,139,18,I)}
for(let [x,y,z,k] of [[74,410,41,'◀'],[180,410,41,'▶'],[611,409,42,p.c>0?p.c.toFixed(1):'闪'],[715,350,39,'跃'],[838,396,59,'斩']]){
disc(x,y,z,k==='斩'?'#b42d1ceb':'#241726dc');arc(x,y,z-4,0,6.29,Y,1.8);txt(k,x,y,k==='斩'?36:22,I)}}
return(dt,T)=>{
t=T;sky(s===2?d:0);
if(s===2){play(m(.04,dt));return}
man({},247,365,2.56);
if(s===0){
let G=c.createLinearGradient(333,0,895,0);G.addColorStop(0,'#1e172100');G.addColorStop(.5,'#1e1721dc');G.addColorStop(1,'#1e1721f5');box(333,0,630,480,0,G);
txt('暮  山  六  境     /     三  十  刃  关',690,75,16,Y);
txt('烬 刃 行',676,146,77,I,'center',900);box(827,115,30,58,2,R);txt('独',842,130,18,I);txt('行',842,154,18,I);
line(510,207,865,207,'#c17344',1);P(Y,689,201,695,207,689,213,683,207);
txt('第 '+(L+1)+' 关    '+b(L),687,249,20,I);
if(btn(521,285,334,62,N===30?'再入江湖':N?'继续闯关':'拔刀启程',R))start();
if(btn(521,364,162,54,'选关 · 练功'))s=1;
if(btn(694,364,161,54,'招式图谱'))s=6;return}
box(0,0,960,480,0,'#100f18bd');
if(s===1){
txt('六境行卷',185,48,31,I);txt('每破一关，获一点修为',468,49,17,Y);if(btn(742,23,115,46,'返回'))s=0;
for(let i=0;i<30;i++){let u=250+i%5*127,v=90+f(i/5)*48;
if(i%5===0)txt(b(i).slice(0,3),172,v+19,19,I);
if(i<=N){if(btn(u,v,110,39,(i+1)+(i%5===4?' · 将':''),i===L?R:i<N?'#663330':K)){L=i;start()}}
else{box(u,v,110,39,4,'#2e2331');txt(i+1+'',u+55,v+20,17,'#796876')}}
let J=N-A-H;txt('修为  '+J,164,413,20,Y);
if(btn(248,386,287,53,'刀劲 '+A+'   伤害＋3',J&&A<15?R:K)&&J&&A<15){A++;keep();sound(660)}
if(btn(551,386,287,53,'心法 '+H+'   气血＋9',J&&H<15?R:K)&&J&&H<15){H++;keep();sound(640)}
return}
if(s===6){
txt('招 式 图 谱',480,73,32,Y);
['按住左右移动，扫清一阵后向右赶路。','按住「斩」连击，近身自动转向，第三刀重斩。','看到红色预警，点「跃」跳过攻击，或点「闪」穿敌。','闪避后有短暂无敌，每入下一阵恢复 18 点气血。','每五关迎战守将，可在选关页消耗修为练功。'].forEach((v,i)=>txt(v,480,142+i*44,20,I));
if(btn(370,373,220,57,'收卷',R))s=0;return}
box(233,90,494,296,13,K,'#d49860',2);
txt(s===3?'歇  刀':s===4?L===29?'六 境 通 明':'破  阵':'折  戟',480,151,39,Y);
txt(b(L)+'   /   '+(s===3?'第 '+(w+1)+' 阵':s===4?'已过关':'再战一回'),480,210,20,I);
if(btn(281,254,398,55,s===3?'继续':s===4&&L<29?'下一关':'重新挑战',R)){if(s===3)s=2;else{if(s===4&&L<29)L++;start()}}
if(btn(281,320,193,43,'选关 · 练功'))s=1;
if(btn(485,320,194,43,s===3?'重来':'回到山门')){if(s===3)start();else s=0}
}
}