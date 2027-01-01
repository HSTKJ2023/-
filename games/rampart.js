function rampart(g){
const {c,box,txt,disc,line,button,load,save,sound,track}=g;
const K='#10282e',Q='#173b3e',W='#fff1ca',Y='#f7c670',G='#78dfc6',R='#f19176',F=Math.floor,A=Math.abs;
const titles=['雾河镇','赤岩渡','杉林谷','玄武岭','断桥关','日冕城'],jobs=['扫清敌军','占领金旗','守住城门','击破统领','王旗之战'];
const kinds=['盾卫','游骑','长弓','统领'],stats=[[9,4,2,1],[7,4,3,1],[5,3,2,3],[13,4,2,1]],D=load('war4',{n:0,k:0,h:0,s:0,rec:null});
let m=0,b=null,t=0,selected=null,pending=[],clock=0,flash=[],msg='',spent=false;
const pos=i=>[77+i%8*78,94+F(i/8)*64],dist=(i,j)=>A(i%8-j%8)+A(F(i/8)-F(j/8)),at=i=>b.u.find(x=>x.i===i&&x.hp>0),alive=z=>b.u.filter(x=>x.hp>0&&x.z===z);
const name=l=>titles[F(l/5)]+' · '+jobs[l%5],write=()=>save('war4',D);
function store(){D.rec=JSON.parse(JSON.stringify(b));write()}
function buttonAt(x,y,w,h,s,f=Q,col=W){box(x,y,w,h,9,f,'#ffffe032');txt(s,x+w/2,y+h/2,18,col);if(!spent&&button(x,y,w,h)){spent=true;sound(372,.09,'triangle',484);return true}}
function shape(color,...v){c.beginPath();c.fillStyle=color;c.moveTo(v[0],v[1]);for(let j=2;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);c.closePath();c.fill()}
function flag(x,y,z,v){line(x,y,x,y-55*z,Y,z*3);disc(x,y-56*z,4*z,Y);shape(v,x,y-53*z,x+33*z,y-49*z+3*Math.sin(4*t),x+24*z,y-37*z,x+33*z,y-26*z,x,y-31*z);disc(x+11*z,y-42*z,4*z,W)}
function pine(x,y,v,k){box(x-v*2,y-v*6,v*4,8*v,0,'#573d2b');for(let i=0;i<3;i++){let h=y-v*(4+i*9),w=v*(15-i*2);shape(k,x-w,h,x,h-20*v,x+w,h);shape('#ffedb844',x-w,h,x,h-20*v,x-2*v,h)}}
function piece(x,y,k,z,size=1){
 let dark=z?'#702938':'#104551',mid=z?'#ca4d47':'#298880',light=z?'#ff946f':'#79ebce';
 c.save();c.translate(x,y);c.scale(size,size);c.beginPath();c.ellipse(1,10,26,10,0,0,Math.PI*2);c.fillStyle='#11222877';c.fill();
 box(-21,1,42,12,5,dark);box(-20,0,40,8,4,mid,Y);shape(dark,-16,1,-8,-17,8,-17,16,1);shape(mid,0,-14,10,-11,15,0,-9,0);
 if(k===1){shape(dark,-18,0,-14,-22,0,-37,14,-38,12,-30,22,-19,16,-12,6,-16,10,-1);shape(light,-14,-2,-9,-23,4,-34,10,-25,18,-20,16,-16,3,-20,-2,-3);line(-7,-2,7,-20,Y,2);disc(9,-25,2,K)}
 else{box(-14,-30,28,21,7,mid,Y,1);box(-14,-22,28,6,2,K);box(-10,-21,7,2,1,W);box(4,-21,7,2,1,W);
 if(k===0||k===3){shape(light,-10,-18,9,-18,11,-8,0,2,-11,-8);shape(dark,0,-18,9,-18,11,-8,0,2);line(0,-13,0,-6,Y,3);line(-3,-10,3,-10,Y,2);line(17,-1,19,-31,W,2);shape(Y,15,-29,20,-38,23,-28)}
 if(k===2){shape(dark,-19,-26,0,-41,18,-26);shape(light,-19,-26,0,-41,-6,-26);c.beginPath();c.strokeStyle=Y;c.lineWidth=3;c.arc(6,-14,19,-1.4,1.4);c.stroke();line(9,-32,9,4,W);line(0,-14,28,-14,Y,2)}
 if(k===3){shape(Y,-15,-27,-18,-43,-6,-35,0,-46,7,-35,17,-43,14,-27);disc(0,-33,4,dark)}else if(k===0)box(-3,-36,6,18,3,Y)}
 c.restore()
}
function backdrop(){
 let grad=c.createLinearGradient(0,0,0,470);grad.addColorStop(0,'#78938d');grad.addColorStop(.46,'#e7b972');grad.addColorStop(1,'#123b39');box(0,0,960,480,0,grad);disc(272,160,100,'#ffdf91');
 for(let n=0;n<3;n++)for(let j=-2;j<9;j++){let x=j*170+36*n,y=145+83*n+54*Math.sin(j*8+n);shape(['#657565','#375e58','#213f40'][n],x-180,480,x-130,y+90,x-40,y+49,x,y,x+190,480)}
 for(let j=0;j<33;j++){let x=j*31;pine(x,480,1.5+Math.sin(j*36)*1.3,K)}
}
function start(l){
 let v=F(l/5),mode=l%5;
 b={l,mode,turn:1,limit:mode===2?5+(v>2?1:0):mode===1?9:15,flag:23,keep:24,u:[],terrain:[],round:0};
 let spawn=(i,k,z)=>{let hp=stats[k][0]+(z?F(v/1.6):D.h+(v===0?3:0));b.u.push({i,k,z,hp,max:hp,move:0,done:false,guard:false})};
 spawn(17,3,0);spawn(9,1,0);spawn(25,0,0);spawn(33,2,0);
 if(v>=2)spawn(16,2,0);
 let lineup=[[6,0],[30,1],[38,2],[14,2],[46,0],[7,1]];
 for(let j=0;j<3+Math.min(2,F((v+mode*.55)/2));j++){let [i,k]=lineup[j];spawn(i,(k+l)%3,1)}
 if(mode>=3)spawn(31,3,1);
 for(let i=0;i<48;i++){
  let a=(i*31+l*41+F(i/8)*17)%23;
  let tile=at(i)||i===23||i===24?0:(a<3&&i%8>=2&&i%8<=5&&![2,3].includes(F(i/8)))?2:a<8?1:0;
  b.terrain.push(tile)
 }
 resume()
}
function resume(){m=1;pending=[];selected=null;msg='点选青色棋子';track(b.l+1);flash=[];store()}
function reachable(u){
 let a=[u.i];for(let i=0;i<stats[u.k][2];i++){let q=a.slice();for(let p of q)for(let j of [p+1,p-1,p+8,p-8])if(j>=0&&j<48&&dist(j,p)===1&&!a.includes(j)&&b.terrain[j]!==2&&!at(j))a.push(j)}
 return a
}
function damage(u,e){return Math.max(1,stats[u.k][1]+(u.z?(b.l>=23?1:0):D.s)+(u.k===1&&e.k===2?2:0)-(e.guard?2:0)-(b.terrain[e.i]===1?1:0))}
function strike(u,e){let n=damage(u,e);e.hp-=n;u.done=true;flash.push({i:e.i,n,d:.82});sound(155,.21,'triangle',43)}
function check(){
 let win=!alive(1).length||b.mode===1&&at(b.flag)?.z===0||b.mode>=3&&!alive(1).some(x=>x.k===3);
 let lost=!alive(0).length||b.mode===2&&at(b.keep)?.z===1||!alive(0).some(x=>x.k===3);
 if(b.turn>b.limit){if(b.mode===2)win=true;else lost=true}
 if(win||lost){m=lost?5:4;track(0);selected=null;D.rec=null;if(!lost&&D.n===b.l){D.k++;D.n++}write();sound(lost?274:466,.4,'sine',lost?75:880);return true}
 return false
}
function enemyTurn(){selected=null;b.round=1;pending=alive(1).slice();clock=.1;msg='敌军正在行动';for(let x of pending)x.guard=false}
function think(){
 if(!pending.length){b.round=0;b.turn++;if(check())return;for(let x of alive(0)){x.done=false;x.move=0;x.guard=false}msg='我方回合';store();return}
 let u=pending.shift(),best=-1e4,go=u.i,target=null;
 for(let i of reachable(u)){
  let d=b.mode===2?dist(i,b.keep):Math.min(...alive(0).map(e=>dist(i,e.i)));
  let score=-d*3+(b.terrain[i]===1?1:0)+(b.mode===2&&i===b.keep?300:0),fav=null,atk=0;
  for(let e of alive(0))if(dist(e.i,i)<=stats[u.k][3]){
   let n=damage(u,e),v=12+n*1.5+(e.hp<=n?6:0)+(e.k===3?1:0);if(v>atk){atk=v;fav=e}
  }
  if(u.k===3&&b.mode===4)score-=dist(i,31)*1.7;
  if(score+atk>best){best=score+atk;go=i;target=fav}
 }
 u.i=go;if(target)strike(u,target);else if(u.k===0)u.guard=true;check()
}
function act(i){
 let e=at(i),u=selected;if(e&&!e.z){if(e.done){msg='该部队已行动';return}selected=e;msg=e.move?'可攻击红圈或坚守':'选亮格前进，或点敌攻击';sound(361);return}
 if(!u)return;
 if(!e&&!u.move&&reachable(u).includes(i)){u.i=i;u.move=1;sound(288,.1,'triangle',430);msg='移动后可攻击或坚守';if(!alive(1).some(x=>dist(x.i,i)<=stats[u.k][3]))u.done=true}
 else if(e&&e.z&&dist(i,u.i)<=stats[u.k][3]){strike(u,e);msg=e.hp<=0?'敌军溃散':'命中敌军'}
 else {msg='目标不在范围内';return}
 if(u.done)selected=null;if(!check())store()
}
function board(dt){
 box(0,0,960,480,0,'#071e24bb');box(26,49,647,415,13,'#302c29',Y,2);let glow=selected&&!selected.move?reachable(selected):[];
 for(let i=0;i<48;i++){
  let [x,y]=pos(i),e=at(i),floor=b.terrain[i],can=glow.includes(i)&&!e,enemy=e&&e.z&&selected&&dist(i,selected.i)<=stats[selected.k][3];
  box(x-38,y-31,76,63,5,'#343a35');
  box(x-38,y-33,76,60,5,selected&&e===selected?'#ffe19a':can?'#81cfb4':floor===2?'#36586a':floor===1?'#799276':(F(i/8)+i)%2?'#ccb687':'#bfa576',enemy?'#d63731':can?'#defff2':null,3);
  if(floor===2){shape('#577484',x-30,y+10,x-6,y-25,x+12,y-7,x+20,y-16,x+33,y+12);shape('#abc6bc',x-20,y-4,x-6,y-25,x+8,y-9,x-8,y-13)}
  if(floor===1){pine(x-25,y-3,.61,'#274b40');pine(x+25,y+5,.73,'#294a42')}
  if((i===b.flag&&b.mode===1)||(i===b.keep&&b.mode===2)){disc(x,y,24,'#ffcd3b92');flag(x-11,y+16,.82,i===b.keep?Q:'#ec9830')}
  if(can)disc(x,y,6,'#2b685f');
  if(e){c.globalAlpha=e.done&&!e.z?.57:1;piece(x,y+2,e.k,e.z,.79);box(x-24,y+15,48,8,3,K);box(x-23,y+16,46*e.hp/e.max,6,3,e.z?'#e74f44':'#62f0c0');c.globalAlpha=1;
   if(enemy){disc(x+25,y-17,13,'#ac2929');txt('−'+damage(selected,e),x+25,y-17,13,W)}
   if(e.guard)txt('守',x-25,y-16,15,K)
  }
 }
 for(let v of flash){let [x,y]=pos(v.i);txt('−'+v.n,x,y-37+(v.d-.82)*24,28,'#ff3030','center',900);v.d-=dt}flash=flash.filter(v=>v.d>0);
 txt(name(b.l),34,26,22,W,'left');txt('回合 '+Math.min(b.limit,b.turn)+' / '+b.limit,492,26,17,Y);txt(b.round?'敌方':'我方',620,26,17,b.round?R:G);
 box(689,50,246,414,14,K,'#eec98f7a');
 txt('第 '+(b.l+1)+' 阵',710,84,23,Y,'left');let obj=['消灭全部红军','移动至金旗格','守住我方青旗','击破红方统领','击破红方统领'][b.mode];txt(obj,812,133,23,W);txt(b.mode===2?'撑过 '+b.limit+' 个回合':'统领阵亡则战败',812,163,16,R);line(711,188,912,188,'#678282');
 if(selected){let u=selected;piece(746,234,u.k,0,.9);txt(kinds[u.k]+'  '+u.hp+'/'+u.max,845,222,19,G);txt('攻 '+(stats[u.k][1]+D.s)+'  移 '+stats[u.k][2]+'  射 '+stats[u.k][3],845,251,15,W)}
 else{txt('我方 '+alive(0).length+'   /   敌方 '+alive(1).length,812,232,19,W)}
 txt(msg,812,289,16,Y);
 if(b.round){if(buttonAt(713,348,198,66,'快速结算',Q,W)){for(let i=0;i<10&&m===1&&b.round;i++)think()}return}
 if(buttonAt(815,62,94,42,'暂停')){m=2;return}
 if(buttonAt(707,318,210,51,selected?'坚守 · 减伤 2':'查看规则',Q,G)){
  if(selected){selected.guard=true;selected.done=true;selected=null;msg='坚守至下回合';store()}else m=6;return
 }
 if(buttonAt(707,382,210,59,'结束回合',Y,K)){enemyTurn();return}
 for(let i=0;i<48;i++){let [x,y]=pos(i);if(button(x-38,y-33,76,62)){act(i);break}}
}
return(dt,T)=>{
 spent=false;t=T;backdrop();
 if(m===0){
  flag(223,252,3.28,'#bf4245');piece(255,334,3,0,4.25);piece(122,368,1,0,2.57);piece(393,363,2,0,2.55);
  box(484,42,406,399,18,K,'#e3c783');txt('六  境    ·    三  十  阵',687,94,18,Y);
  txt('烽火列阵',687,159,60,W,'center',900);line(539,213,835,213,Y);txt(D.n===30?'六境平定':name(D.rec?D.rec.l:D.n),687,250,19,G);
  if(buttonAt(530,288,314,60,D.rec?'继续战局':D.n===30?'再入沙场':'领军出征',Y,K)){if(D.rec){b=JSON.parse(JSON.stringify(D.rec));resume()}else start(Math.min(D.n,29));return}
  if(buttonAt(530,362,152,54,'战图 · 整备'))m=3;
  if(buttonAt(692,362,152,54,'兵书'))m=7;return
 }
 if(m===1){if(b.round){clock-=dt;if(clock<=0){clock=.55;think()}}if(m===1)board(dt);return}
 box(0,0,960,480,0,'#0d2328d9');
 if(m===3){
  txt('行 军 图',63,54,29,Y,'left');txt('另选战役将替换续战记录',379,54,16,W);
  if(buttonAt(764,23,108,51,'返回'))m=0;
  for(let j=0;j<6;j++){txt(titles[j],116,119+j*54,19,W);for(let i=0;i<5;i++){let n=j*5+i,x=185+i*90,y=96+j*54;box(x,y,80,46,8,n<D.n?Q:n===D.n?Y:K);txt((n+1)+(i===4?'  ⚑':''),x+40,y+23,19,n<D.n?G:n===D.n?K:'#6e7d78');if(n<=D.n&&!spent&&button(x,y,80,46)){start(n);return}}}
  box(665,97,238,316,16,K,'#fbd67788');txt('军令  '+D.k,784,139,25,Y);txt('首次过关获得 1 枚',784,175,16,W);
  for(let j=0;j<2;j++){let k=j?'s':'h',n=D[k],lim=j?3:5,cost=j?4:2;let ok=n<lim&&D.k>=cost;
   if(buttonAt(682,212+86*j,203,51,(j?'磨刃':'锻甲')+'    '+n+' / '+lim,ok?Y:Q,ok?K:W)&&ok){D[k]++;D.k-=cost;write()}
   txt((j?'全军攻击':'初始生命')+' ＋1   /   '+cost+' 枚',784,281+86*j,15,G)}
  return
 }
 if(m===6||m===7){
  box(106,32,742,416,20,K,'#ffd47a88');txt('兵书 · 行动与地形',480,81,27,Y);
  ['青色是我方。点棋子，再点亮格移动。红圈数字为预计伤害。','先移动再攻击，或直接攻击。移动后没有攻击目标会自动待命。','盾卫移动 2 格，游骑移动 3 格并克制长弓，长弓射程 3 格。','山石不可通行。树林减伤 1，坚守减伤 2。弓箭可越障。','青方统领阵亡即败。按右侧目标取胜，注意回合上限。','点击结束回合后敌军行动。战图中可用军令强化下一局。'].forEach((v,i)=>txt(v,480,135+i*37,18,W));
  if(buttonAt(358,373,244,50,'合上兵书',Y,K))m=m===6?1:0;return
 }
 box(246,63,466,356,24,K,Y);txt(m===2?'暂歇':m===4?b.l===29?'六境平定':'此阵告捷':'整军再战',480,132,42,Y);txt(name(b.l)+'    ·    第 '+Math.min(b.turn,b.limit)+' 回合',480,200,19,W);
 if(buttonAt(298,248,362,58,m===2?'继续':m===4&&b.l<29?'下一阵':'重开本阵',Y,K)){if(m===2)m=1;else start(m===4&&b.l<29?b.l+1:b.l);return}
 if(buttonAt(298,323,172,54,'战图 · 整备'))m=3;
 if(buttonAt(482,323,178,54,'回到营地')){m=0;track(0)}
}
}