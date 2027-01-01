function lumen(g){
const {c,box,txt,disc,line,button,save,load,sound,track}=g;
const gold='#ffda8f',ice='#a0ebe3',ink='#0b1930',w='#fffaeb',key='lumen3',
D=[
['雾港','三座归航灯塔同时熄灭。','三塔各有电池，电量充足。','风暴在熄灯七分钟后才登陆。','三塔日志都有同一道静默令。','只有天文台可以发出静默令。','命令从哪里发出？','渡船','天文台','气象站',1],
['空台','记录显示，发令者是当晚的值守员。','今夜值守的只有林舟、阿澄和小禾。','发令者独自留在天文台。','熄灯时，小禾在东塔换电池。','林舟一直在渡船上。','是谁让三塔熄灯？','阿澄','小禾','林舟',0],
['船影','阿澄留下纸条，叫我找出失控的船。','纸上标着两个词，东侧、无人。','一号和三号在东侧，二号在西侧。','一号上有人，二号和三号都无人。','海面上的船只有这三艘。','哪艘船失控了？','一号','二号','三号',2],
['暗礁','失控的补给艇只会追逐亮光。','阿澄熄灯，是怕它撞上岛边的礁石。','用浮灯能引它走北、东、西三条航道。','北侧结了冰。','东侧渔网还没收。','浮灯放在哪一侧？','北侧','西侧','东侧',1],
['回信','补给艇绕过礁石，平安抵港。','阿澄仍在天文台等我们的回信。','平安用一声长音，求救用两声。','每封信都要加一声短音。','短音必须摆在最后。','向阿澄报平安吧。','短、长','长、长、短','长、短',2]
],names=['星光回声','寻双星','重燃星灯','校准罗盘','修复底片','档案推理'],rules=['记住闪光顺序，再依次点亮。','翻开两颗相同的星，配齐所有双星。','点一格会翻转十字五格。点亮所有星。','点一格，它和下邻格顺时针转九十度。','点两格互换，从左到右逐行排成升序。','对照本卷五条线索，选择答案。'];
let U=load(key,0),M=0,L,d,j,n,N,A,B,Q,I,F,H,R,V,K,lastBeat;
function turn(a){
// B records the parity of each switch, so reversing the remaining odd switches always solves the board.
if(j==2)B[a]^=1;
for(let b=0;b<N;b++)if(j==2?Math.abs(a%n-b%n)+Math.abs((a/n|0)-(b/n|0))<=1:b==a||b==a+n)A[b]=(A[b]+1)%(j==2?2:4)
}
function start(l){
lastBeat=-1;L=l;j=l%6;d=l/6|0;M=1;track(d+1);I=F=H=R=0;V=K=-1;
n=j==1?4:d<2?3:4;N=j==1&&d<2?8:n*n;
let s=1327+l,r=a=>(s=s*16807%2147483647)%a;
A=Array.from({length:N},(_,i)=>i);B=A.map(()=>0);Q=Array.from({length:d+3},()=>r(N));
for(let i=N-1;i;i--){let a=r(i+1),x=A[a];A[a]=A[i];A[i]=x}
if(j==1)A=A.map(i=>i%(N/2));
if(j==2||j==3){
let p=A;A=B.map(()=>j==2?1:0);
for(let i of p.slice(0,3+d))for(let k=j==2?1:1+r(3);k;k--)turn(i);
if(A.every(x=>x==(j==2?1:0)))turn(0)
}
if(j==4&&A.every((x,i)=>x==i))A.reverse()
}
function win(){M=4;sound(560,.5,'sine',980);if(U<=L)save(key,U=L+1)}
function bad(){R=1.2;sound(190,.2,'triangle',90)}
function btn(x,y,a,z,label,on=false){box(x,y,a,z,12,on?gold:'#112944',on?'#fff5c4':'#467083');txt(label,x+a/2,y+z/2,19,on?ink:w);return button(x,y,a,z)}
function star(x,y,r,col){
c.beginPath();
for(let i=0;i<8;i++){let a=i*Math.PI/4,p=i%2?r*.31:r;c.lineTo(x+Math.cos(a)*p,y+Math.sin(a)*p)}
c.closePath();c.fillStyle=col;c.fill()
}
function scene(t){
let z=c.createLinearGradient(0,0,0,475);['#070e26','#163958','#436486','#cf9085'].forEach((q,i)=>z.addColorStop(i/3,q));box(0,0,960,480,0,z);
for(let i=1;i<125;i++){c.globalAlpha=.64+.32*Math.sin(t*2+i);disc(i*367%964,i*i*53%311,i%7?1:2,w)}c.globalAlpha=1;
let p=[[492,94],[464,60],[520,36],[587,72],[626,42],[700,71]];
for(let i=0;i<p.length;i++){if(i)line(...p[i-1],...p[i],'#81c8cb5e',1.5);star(...p[i],6+2*Math.cos(t+i),ice)}
let u=t%10;
if(u<1){let x=402+u*260,y=16+u*125;c.globalAlpha=Math.sin(u*Math.PI);line(x-52,y-25,x,y,'#ffefdf8a',2);disc(x,y,2,w);c.globalAlpha=1}
for(let r=150;r>38;r-=11)disc(769,105,r,'#ffde9a08');disc(769,105,40,gold);disc(756,96,36,'#1d3956');
for(let i=0;i<20;i++){let x=i*56,y=244+41*Math.cos(4*i);c.beginPath();c.moveTo(x-150,366);c.lineTo(x,y);c.lineTo(x+125,366);c.fillStyle='#243e5b';c.fill()}
for(let i=0;i<55;i++){let x=i*18,y=310+24*Math.sin(i*.49)+8*Math.cos(i*6);box(x,y,21,360-y,0,'#16334f');for(let q=0;q<i%4;q++)box(x+5*q,y+7,2,4,0,'#e9b7977c')}
box(0,350,960,130,0,'#102b48');
for(let i=0;i<95;i++){let x=i*143%987+8*Math.sin(i+t),y=354+i*37%125;line(x,y,x+6+i%38,y,x>700&&x<800?'#edb78380':'#6cc1d72c',2)}
if(M==1||M==4||!M){let h=c.createLinearGradient(0,0,M?472:542,0);h.addColorStop(0,'#07152adb');h.addColorStop(.67,'#07152a99');h.addColorStop(1,'#07152a00');box(0,0,555,480,0,h)}
c.save();if(M==1||M==4){c.translate(-177,168);c.scale(.55,.55)}
for(let i=0;i<12;i++){let x=556+i*16;line(x,423+7*Math.sin(t+i),x+10,423+7*Math.sin(t+i),'#ffd78f45',2)}
for(let i=0;i<6;i++){let x=786+i*23,y=298-14*Math.sin(i)-i*6;line(x,y,x,346,ink,5);for(let k=0;k<4;k++){c.beginPath();c.moveTo(x,y-11+k*8);c.lineTo(x-8-k*3,y+14+k*10);c.lineTo(x+8+k*3,y+14+k*10);c.fillStyle=ink;c.fill()}}

for(let i=0;i<50;i++){let x=500+i*10,h=42+12*Math.sin(i/3)+i;box(x,412-h,12,h,4,ink)}
box(553,245,196,129,3,ink);
for(let i=0;i<6;i++){let x=569+i*29;box(x,277,13,45,6,'#31526a');box(x+3,281,7,34,4,i%3?gold:ice)}
c.save();c.beginPath();c.rect(545,107,210,124);c.clip();
disc(650,231,96,ink);disc(655,232,91,'#286178');
for(let a of [90,68,36]){c.beginPath();c.ellipse(655,232,a,90,0,Math.PI,2*Math.PI);c.strokeStyle='#80b7b7';c.lineWidth=2;c.stroke()}
c.restore();
line(650,226,599,129,ink,36);line(650,226,599,129,'#427388',25);line(576,136,615,116,gold,8);
box(543,229,216,30,4,ink);line(545,234,756,234,gold,3);box(552,258,200,10,3,'#244d63');box(552,324,200,49,0,ink);
line(531,339,779,339,'#44617a',2);
for(let i=0;i<=16;i++)line(531+i*15.5,338,531+i*15.5,359,'#44617a',2);
box(530,355,252,13,2,'#1c3852');line(534,355,778,355,gold,1);
c.restore()
}
return(dt,t)=>{
scene(t);R-=dt;
if(!M){
txt('夜  航  局     /     第  07  号  悬  案',241,85,16,ice);
line(140,196,222,196,'#ffda8f88');star(241,196,7,gold);line(260,196,342,196,'#ffda8f88');txt('星灯档案',241,155,68,w,'center',900);txt('三盏灯同时熄灭。谁想让岛沉入黑夜？',241,225,18,w);
if(btn(88,281,307,58,U?U==30?'全卷归档  ·  重访':'继续调查  ›':'登岛调查  ›',true))U==30?M=2:start(U);
if(btn(88,354,147,51,'五卷选关'))M=2;
if(btn(248,354,147,51,'调查指南'))M=3;return
}
if(M==2||M==3){
box(42,22,833,436,23,'#09182df7','#47687b');
if(btn(64,42,94,42,'‹ 返回'))M=0;
txt(M==2?'夜航卷宗    '+U+' / 30':'调查指南',465,64,28,gold);
if(M==2)D.forEach((a,y)=>{
txt('卷 '+(y+1)+'   '+a[0],145,132+y*68,21,w);
for(let x=0;x<6;x++){let i=y*6+x;if(btn(244+x*100,107+y*68,87,50,i<=U?''+(i+1):'–',i<U)&&i<=U)start(i)}
});else ['每卷五道机关，各修复一条证词。最后一步需还原真相。',...rules,'卡住时点提示查看下一步。通关后自动保存，可随时重访。'].forEach((s,i)=>txt(s,84,125+i*40,20,i==0||i==7?gold:w,'left'));return
}
let a=D[d],wasSolved=M==4;
if(btn(52,22,96,44,'‹ 首页')){M=0;return}
txt('卷 '+(d+1)+'   '+a[0]+'　 /　 '+(L+1)+' · 30',270,45,18,ice);
txt(names[j],55,110,34,gold,'left');
txt(a[j+1],55,162,17,w,'left');txt(rules[j],55,208,16,ice,'left');
F+=dt;let beat=F/.79-.5,b=Math.floor(beat),play=j==0&&b<Q.length;
if(play&&b>=0&&lastBeat!=b){sound(330+27*Q[b],.35,'sine');lastBeat=b}
txt(R>0?j==1?'两颗星不同，再找一对。':j==0?'顺序不对，重新输入或点重播。':'再想想，线索就在眼前。':j==0?play?'观察闪光  '+Math.max(0,b+1)+' / '+Q.length:'轮到你了  '+I+' / '+Q.length:j==3?'让全部指针指向正上方。':H?'金色标出了下一步。':'',55,247,17,gold,'left');
if(M==1){
if(btn(52,401,96,51,'选关')){M=2;return}
if(btn(159,401,96,51,j?'重试':'重播')){start(L);return}
if(btn(266,401,103,51,H?'收起':'提示',!!H))H=!H
}
box(404,28,478,424,24,'#091b33eb','#71a7b8',2);
if(j==5){
for(let i=1;i<=5;i++)txt(i+'   '+a[i],431,61+i*43,18,w,'left');
for(let i=0;i<3;i++)if(btn(423+149*i,333,141,73,a[i+7],H&&i==a[10])&&M==1)i==a[10]?win():bad()
}else{
if(K>=0&&R<=0)V=K=-1;
let h= j==0?Q[I]:j==1?V<0?B.indexOf(0):A.findIndex((x,i)=>i!=V&&x==A[V]):j==2?B.indexOf(1):j==3?A.findIndex(x=>x):V<0?A.findIndex((x,i)=>x!=i):A[V];
let m=390/n;
for(let i=0;i<N;i++){
let x=643+(i%n-(n-1)/2)*m,y=240+((i/n|0)-(N/n-1)/2)*m,k=m-10,
lit=j==0?play?i==Q[b]&&beat-b<.72:R>-.36&&V==i:i==V||i==K||(j==1?B[i]:j==2?A[i]:j==3?A[i]==0:A[i]==i);
box(x-k/2,y-k/2,k,k,18,lit?'#38848d':'#132f4c',H&&i==h&&!play?gold:lit?ice:'#426078',H&&i==h&&!play?5:2);
if(j==3){disc(x,y,33,lit?'#ffda8f1a':'#39708552');c.save();c.translate(x,y);c.rotate(A[i]*Math.PI/2);line(0,-22,0,23,w,4);for(let q of [-1,1])line(0,-22,q*13,-8,gold,5);c.restore()}
else if(j==4||j==1&&lit)txt(j==4?A[i]+1+'':'日月金木水火土星'[A[i]],x,y,lit?39:33,lit?gold:ice);
else {if(lit)disc(x,y,30,'#ffda8f22');star(x,y,lit?28+Math.sin(t*6):17,lit?gold:ice);if(!lit)star(x,y,11,'#132f4c')}
if(play||K>=0||M!=1||!button(x-k/2,y-k/2,k,k))continue;
sound(330+27*i);
if(!j){if(Q[I]==i){V=i;R=-.01;if(++I==Q.length)win()}else{I=0;V=-1;bad()}}
else if(j==1){
if(B[i]||i==V)continue;
if(V<0)V=i;else if(A[i]==A[V]){B[i]=B[V]=1;V=-1;if(B.every(Boolean))win()}else{K=i;bad()}
}else if(j<4){turn(i);if(A.every(q=>q==(j==2?1:0)))win()}
else if(V<0)V=i;else{let tmp=A[i];A[i]=A[V];A[V]=tmp;V=-1;if(A.every((x,p)=>x==p))win()}
}
}
if(M==4){
box(403,27,480,426,24,'#09182df5');
for(let i=0;i<9;i++){let u=t*1.4+i*3;star(463+45*i,76+10*Math.sin(u),5+3*Math.cos(u),i%2?ice:gold)}
txt(L==29?'归航灯再次亮起':j==5?'真相已归档':'证词已修复',643,132,32,gold);
txt(L==29?'雾散了。阿澄在塔顶向你挥手。':j==5?a[7+a[10]]:a[j+1],643,213,19,w);
if(btn(510,302,266,62,L==29?'全卷归档':'继续调查  ›',true)&&wasSolved)L==29?M=0:start(L+1)
}
}
}
