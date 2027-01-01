function tides(g){
const {c,box,txt,disc,line,button,save,load,sound,track}=g;
const W='#fff8de',G='#ffd782',A='#7af1d7',D='#0a2238',P='#102d46f5',R='#ff947f',Z=['风铃浅海','珊瑚海峡','月影暗湾','流金群岛','极光之渊'],C=['#308ca7','#ce746b','#575587','#bc7c46','#397981'],M=['墨须兽','蟹钳卫','雷眼灵','赤礁怪','雾海妖'],B=['古贝王','烬甲王','万瞳守卫','熔潮君','深海之心'],sin=Math.sin,cos=Math.cos;
let s=load('tides3',{n:0,k:0,u:[0,0,0]}),m='home',overlay='',l=0,z=0,q=0,t=0,h,e,H,E,a,d,p,f,r,w=0,busy=false,fx=[],id;
const write=()=>save('tides3',s),zone=n=>Math.floor((n-1)/6),next=()=>Math.min(30,s.n+1),cost=i=>2+s.u[i],name=n=>n%6?M[(n-1)%6]:B[zone(n)],lv=()=>1+s.n;
function go(x){m=x;overlay='';track(x=='fight'?l:0)}
function key(x,y,b,h,str,fill=P,col=W,size=17,on=true){
box(x,y,b,h,13,fill,on?col+'55':'#345268',1.5);txt(str,x+b/2,y+h/2,size,on?col:'#7290a0');
if(on&&!busy&&button(x,y,b,h)){busy=true;sound(540,.07,'sine',740);return true}}
function shape(color,...v){c.fillStyle=color;c.beginPath();c.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.closePath();c.fill()}
function sky(){
let grad=c.createLinearGradient(0,0,0,480);['#112944',C[z],z==2?'#bc93b5':'#ffd5a6','#278394','#123b59','#081d34'].forEach((x,i)=>grad.addColorStop([0,.37,.55,.56,.76,1][i],x));c.fillStyle=grad;c.fillRect(0,0,960,480);
for(let i=0;i<72;i++)disc(i*311%959,i*53%192,1+sin(t+i)*.6,'#fff6dc99');
for(let j=3;j>=0;j--)disc(704,168,77+j*23,j?'#ffeec212':'#fff4cb');
for(let j=0;j<18;j++)box((j*163+t*(3+j%4))%1100-140,123+j*29%120,55+j%6*19,3+j%4,4,'#fff5cf3b');
for(let j=0;j<9;j++){
let x=j*139-90,y=172+(j*61)%77;
shape('#25455e',x-110,268,x-30,y+24,x,y,x+50,y+29,x+85,268);
shape('#153449',x-80,268,x-22,y+44,x+3,y+8,x+14,y+53,x+60,268);
if(j%3==1){box(x-6,y-57,12,72,2,D);box(x-8,y-62,16,9,2,G);shape(D,x-13,y-63,x,y-78,x+13,y-63);disc(x,y-57,15,'#fff2a733')}}
for(let i=0;i<170;i++){let x=(i*211+sin(t+i)*10)%970,y=273+i*37%204;line(x,y,x+9+i%38,y,Math.abs(x-690)<15+(y-269)*.48?'#ffdd8c88':'#90ebe54a',1+i%3)}
for(let j=0;j<4;j++){let x=478+j*42+sin(t*.4)*26,y=122+sin(j*8+t*.7)*21;for(let i of [-1,1])line(x,y,x+11*i,y-5-sin(t*2+j)*4,D,2)}
}
function ship(x,y,k){
c.save();c.translate(x,y+4*sin(t*2));c.scale(k,k);c.rotate(.026*sin(t*2));
for(let i=0;i<20;i++)disc(i*15-161,5+sin(i+t*3)*4,7+i%8,'#a4f8ef99');
line(-33,-10,-33,-171,D,6);shape(R,-33,-171,-101,-162,-84,-153,-98,-144,-33,-149);
line(-32,-151,100,-23,D,2);shape('#f0ce92',-40,-146,-122,-59,-41,-70);shape(W,-26,-151,2,-131,67,-55,-25,-62);
shape('#77ddb8',-19,-127,43,-69,-19,-74);disc(1,-91,12,D);shape(G,1,-107,7,-91,1,-75,-5,-91);
shape(D,-158,-49,-81,-36,95,-36,159,-70,132,-14,91,3,-107,3);
shape('#964e40',-144,-42,-78,-29,99,-29,147,-59,120,-17,-111,-11);
line(-126,-18,123,-24,G,4);for(let j=-3;j<=3;j++)disc(j*30,-20,5,G);
shape(A,76,-71,7,-90,34,-70,10,-63,74,-59);shape(D,58,-79,92,-79,111,-34,49,-34);
disc(75,-97,24,D);shape('#ffca64',48,-99,60,-122,89,-122,105,-99);
disc(84,-94,16,'#fcbb87');disc(92,-97,3,D);shape(R,48,-83,97,-86,95,-72,52,-68);
line(93,-51,120,-65,G,8);shape(W,113,-66,148,-113,124,-61);c.restore()}
function beast(x,y){
c.save();c.translate(x,y+9*sin(t*2));let b=l%6==0,k=b?1.15:.91,j=b?[A,R,'#cfb0ff',G,'#c1f2ff'][z]:[A,G,R,'#cda2ff','#7ccfff'][(l-1)%6];
c.scale(k,k);c.rotate(.04*sin(t*2));disc(0,0,93,j+'23');
if(b)for(let i=0;i<6+z;i++){let u=t*.72+6.283*i/(6+z);disc(cos(u)*96,sin(u)*90,6,j);disc(cos(u)*96,sin(u)*90,3,W)}
for(let i of [-1,1]){c.save();c.scale(i,1);
for(let n=0;n<3;n++){let v=49+n*24;shape('#152640',22,n*18,v+32,13,v+60,-17+n*32+sin(t*4+n)*9,v+36,40+n*14,29,70);disc(v+33,24+n*13,5,j)}
shape(j,37,-39,103,-80-l%3*9,85,-15,30,8);c.restore()}
disc(0,0,69,D);shape('#34536a',-61,-25,0,-77,61,-25,0,-9);
for(let i of [-1,1]){shape(j,11*i,0,52*i,-15,39*i,12,20*i,16);disc(30*i,3,5,D)}
if(b)shape(G,-38,-62,-54,-100,-18,-84,0,-120,19,-84,54,-100,38,-62);
shape(j,0,-58,14,-37,0,-21,-14,-37);disc(0,38,15,'#040f21');shape(W,-10,30,0,30,-5,41);c.restore()}
function start(n){
l=n;z=zone(n);h=H=112+s.n*4+12*s.u[0];e=E=Math.floor((62+9*l)*(l%6?1:1.58));a=16+s.n+2*s.u[1];d=11+Math.floor(l*1.35);p=1;f=2;r=w=0;fx=[];go('fight')}
function intent(){return l%6?[0,1,2,0][(r+l-1)%4]:+['1012','2101','01211','12012','10121'][z][r%[4,4,5,5,5][z]]}
function hit(){return Math.floor(d*[1,2,.6][intent()]*(l%6?1:1+z*.06))}
function act(i){
let loss=hit(),atk=i==2?3*a:i==0?Math.floor(a*(intent()==2?.4:1)):0,heal=0;
if(i==1){atk=intent()==1?Math.floor(loss*.6):0;loss=Math.ceil(loss*.22)}
if(i==3){f--;heal=Math.min(H-h,Math.floor(H*.37)+9*s.u[2])}
p=Math.min(5,p+[1,2,-3,0][i]);e=Math.max(0,e-atk);if(!e)loss=0;
h=Math.max(0,h+heal-loss);fx=[atk,loss,heal];id=i;w=.84;
sound(i==2?750:255,.28,i==2?'sawtooth':'triangle',i==3?790:110)}
function finish(){
r++;if(e&&!h){sound(220,.6,'triangle',85);go('lose')}
else if(!e){
q=l>s.n?(l%6?3:6):1;s.k+=q;s.n=Math.max(l,s.n);write();go(l==30?'end':'win');sound(417,.56,'triangle',1010)}}
function bar(x,n,v,max,col){
box(x,14,260,62,14,P);txt(n,x+15,35,17,col,'left');txt(v+' / '+max,x+246,35,15,W,'right');
box(x+14,53,232,9,4,D);if(v>0)box(x+14,53,232*v/max,9,4,col)}
function title(t1,t2){txt(t1,480,125,35,G);txt(t2,480,173,18,W)}
function board(){box(192,65,576,350,24,P,'#ffe1a865',2)}
function map(){z=zone(next());go('map')}
function home(){
ship(676,329,1.39);box(65,66,395,338,33,'#0c203fcf','#f5d5ab44',2);
txt('✦   星 帆 纪 事    /    远 航 篇   ✦',262,109,16,A);
txt('潮汐旅团',264,176,67,'#071423','center',900);txt('潮汐旅团',262,171,67,G,'center',900);
txt(s.n?'已点亮 '+s.n+' / 30 座灯塔    ·    Lv.'+lv():'和帆歌、栗子一起，找回三十束灯火',262,232,17,W);
if(key(106,266,312,59,s.n?'继续航行':'启航',G,D,24))map();
if(key(106,339,147,45,'航海手记',P,W))overlay='help';
if(key(265,339,153,45,'船坞休整',P,A))go('camp')}
function chart(){
if(key(28,20,94,44,'主页'))go('home');
if(key(705,20,172,44,'船坞  ·  '+s.k+' 贝',P,G))go('camp');
box(314,18,332,52,15,P);txt((z+1)+' / 5     '+Z[z],480,44,23,W);
if(key(247,20,52,46,'‹',P,G,28,z>0))z--;
if(key(661,20,39,46,'›',P,G,28,z<4))z++;
let X=i=>109+148*i,Y=i=>216+54*sin(i*2.3+z);
for(let i=0;i<5;i++)line(X(i),Y(i),X(i+1),Y(i+1),W,3);
for(let i=0;i<6;i++){
let n=z*6+i+1,x=X(i),y=Y(i),open=n<=next(),v=n<=s.n?A:open?G:'#7892a4';
if(n==next())disc(x,y,51+sin(t*4)*5,'#ffdb7f55');
disc(x,y,42,D);disc(x,y,37,v);disc(x,y,32,P);
txt(n,x,y,27,v);box(x-68,y+47,136,36,10,D);txt((n<=s.n?'✓ ':i==5?'王 · ':'')+(open?name(n):'未解锁'),x,y+65,16,v);
if(!busy&&open&&button(x-62,y-44,124,127)){start(n);busy=true;return}}
box(232,393,496,54,14,P);txt('点选航标进入战斗   ·   重访可得 1 贝   ·   自动存档',480,420,17,W)}
function camp(){
ship(214,311,1.06);box(384,42,535,390,24,P,'#ffda9270',2);txt('船坞休整',421,87,29,G,'left');txt(s.k+' 星贝',869,87,20,A,'right');
txt('新航程自动补满生命与补给',421,129,16,W,'left');
for(let i=0;i<3;i++){let y=153+66*i,u=s.u[i];txt(['船体   生命 +12','锻刃   攻击 +2','鲸歌   治疗 +9'][i],421,y+23,17,W,'left');txt('Lv.'+u,661,y+23,17,A);
if(key(715,y,165,48,u>=9?'已满级':'强化  '+cost(i)+' 贝',D,G,17,u<9&&s.k>=cost(i))){s.k-=cost(i);s.u[i]++;write();sound(650,.26,'sine',990)}}
if(key(415,361,461,48,'返回海图',G,D))map()}
function battle(){
let v=w?1-w/.84:0,hit1=sin(Math.PI*Math.min(1,v*2)),hit2=sin(Math.PI*Math.max(0,v*2-1)),attack=fx[0]?hit1:0,reply=fx[1]?hit2:0;
ship(215+attack*55-reply*24,305,1.04);beast(742+attack*26-reply*49,225);
bar(30,'帆歌  Lv.'+lv(),h,H,A);bar(600,(l%6?'':'领主 · ')+name(l),e,E,R);
box(313,14,265,62,12,P);txt(Z[z]+'  ·  '+l,445,33,15,G);txt('第 '+(1+r)+' 回合',445,56,16,W);
box(345,122,270,95,15,'#0b223aed');
txt('敌方行动',480,143,15,W);
txt(['撕咬','狂潮','硬壳'][intent()]+'  ·  '+hit()+' 伤害',480,169,22,R);
txt(['稳住阵脚，积蓄潮能','建议回流反击','硬壳减伤六成，雷矛可破'][intent()],480,198,15,A);
box(349,239,262,49,15,P);txt('潮能',396,263,17,G);
for(let j=0;j<5;j++){let x=449+32*j;shape(j<p?G:'#365473',x,249,x+11,263,x,277,x-11,263)}
if(w){
for(let i=0;i<3;i++){
let u=i==1?hit2:hit1,x=i?202:750,y=223-67*u;
if(fx[i]&&u>.01){
let col=i==0?G:i==1?R:A;
for(let j=0;j<11;j++){let a0=j*.58+t;disc(x+95*u*cos(a0),220+79*u*sin(a0),2+4*u,col)}
box(x-58,y-25,116,50,12,P);txt((i==2?'+':'−')+fx[i],x,y,30,col)}
}
if(id==2&&attack>.1)for(let j=0;j<5;j++)line(654+j*21,110,723+j*23,291,A,7*attack)
}
if(key(824,18,65,48,'暂停',P,W,16))overlay='pause';
box(23,345,914,117,19,'#082039f5');
for(let i=0;i<4;i++){
let x=35+224*i,on=!w&&(i!=2||p>=3)&&(i!=3||f&&h<H),col=[W,A,G,'#ffa58a'][i],desc=['攻击 '+a+'   ·   潮能 +1','减伤 78%   ·   潮能 +2','穿甲 '+3*a+'   ·   潮能 −3','治疗 '+(Math.floor(H*.37)+9*s.u[2])+'   ·   剩 '+f+' 次'][i];
box(x,357,213,91,14,on?'#234965':'#132c40',on?col:'#40526a',1.6);
txt(['潮 刃','回 流','雷 矛','鲸 歌'][i],x+106,385,23,on?col:'#71879a');
txt(desc,x+106,422,15,on?W:'#71879a');
if(on&&!busy&&button(x,357,213,91)){busy=true;act(i)}}}
function result(){
ship(162,338,.92);board();
let won=m!='lose';
title(!won?'风浪未歇':m=='end'?'群星归航':l%6?'灯塔重燃':'海域平定',l+'  ·  '+name(l)+(won?'     星贝 +'+q:'     船员已安全返航'));
txt(!won?'狂潮来时先回流，硬壳出现用雷矛':m=='end'?'三十座灯塔再次亮起，船队驶回故乡。':'海图已更新，船员恢复全部生命与补给。',480,223,18,A);
if(key(262,265,436,55,!won?'再战一次':m=='end'?'返回主页':'下一航标',G,D,20)){
if(m=='end')go('home');else start(won?l+1:l)}
if(key(262,337,207,48,'海图'))map();if(key(489,337,209,48,'船坞休整',D,A))go('camp')}
function help(){
board();txt('航海手记',480,112,29,G);
['每回合先看敌方行动，选择一个招式。','潮刃积蓄潮能，雷矛消耗 3 点并无视硬壳。','回流抵挡 78% 伤害，对狂潮还会发动反击。','鲸歌先治疗再受击，每场仅能使用两次。','首胜提升等级，星贝可在船坞永久强化船队。'].forEach((v,i)=>txt(v,480,167+35*i,18,W));
if(key(343,341,274,48,'知道了',G,D))overlay=m=='fight'?'pause':''}
function pause(){
board();txt('抛锚休息',480,116,30,G);
if(key(270,166,420,55,'继续战斗',G,D,20))overlay='';
if(key(270,239,200,53,'航海手记'))overlay='help';
if(key(490,239,200,53,'重新挑战'))start(l);
if(key(270,310,420,52,'返回海图'))map()}
z=zone(next());track(0);
return(dt,time)=>{
t=time;busy=!!overlay;
if(!overlay&&m=='fight'&&w){w=Math.max(0,w-dt);if(!w){busy=true;finish()}}
sky();
if(m=='home')home();else if(m=='map')chart();else if(m=='camp')camp();else if(m=='fight')battle();else result();
if(overlay){c.fillStyle='#01121c99';c.fillRect(0,0,960,480);busy=false;if(overlay=='help')help();else pause()}
}
}
