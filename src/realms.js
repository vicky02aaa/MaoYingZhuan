'use strict';
// [左端,右端,高度,运动方式,振幅,相位]。所有位置均为世界坐标，物理帧独立于绘制。
const realms=[];
function useStage(g,id,chaos=false){
 g.stage=realms[id];g.mapId=id;g.chaos=chaos;g.width=g.stage.width;g.flat=false;
 g.signal=null;g.clock=0;g.broken={};g.cam={x:g.width/2,y:216,z:1};g.tiles=positions(g);
 g.p.forEach((p,i)=>p.x=g.width/2+(i?96:-96));track(g)
}
function positions(g){
 return g.stage.layout.map(([l,r,h,type='wood',a=0,b=0],i)=>{
  const t=g.clock+b,s=Math.sin(t/58),x=type==='raft'||type==='swing'?s*a:0;
  let y=type==='lift'?s*a:type==='swing'?a*.38*(1-Math.cos(s)):type==='ice'?4*Math.cos(t/36):0;
  const cycle=t%300,ttl=type==='mist'?205-cycle:type==='sprout'?cycle-105:1;
  return [l+x,r+x,h+y,type,!g.chaos||(!(g.broken[i]>g.clock)&&ttl>0),type==='mist'?ttl:type==='sprout'?300-cycle:999]
 })
}
function track(g){
 const [p,q]=g.p,m=g.cam,dx=Math.abs(p.x-q.x),dy=Math.abs(p.y-q.y),top=Math.min(p.y,q.y),foot=Math.max(p.y,q.y);
 const z=Math.min(1.09,540/(dx+90),203/(dy+93))*(g.effects.some(e=>e.type==='ultimate'&&e.n>10)?.94:1);
 m.z=Math.min(m.z+(z-m.z)*.12,548/(dx+40),219/(dy+76));
 const a=278/m.z,b=111/m.z;
 m.x=cap(m.x+((p.x+q.x)/2-m.x)*.14,Math.max(p.x,q.x)-a,Math.min(p.x,q.x)+a);
 m.y=cap(m.y+((top+foot)/2-72-m.y)*.13,foot-b,top-70+b)
}
function solid(g,p,prev,old=p.y){
 for(const [l,r,h,type] of g.tiles)if(type==='rock'&&old>h&&p.y>h&&Math.max(p.x,prev)>l-9&&Math.min(p.x,prev)<r+9){
  p.x=prev<=l?l-9:prev>=r?r+9:p.x<(l+r)/2?l-9:r+9;p.vx=0
 }
 p.x=cap(p.x,g.wallLeft,g.wallRight)
}
function terrainTick(g){
 const old=g.tiles;g.clock++;
 if(g.chaos)for(const p of g.p){
  const box=g.box(p);if(!box||moveOf(p.kind,p.a)[3]<55)continue;
  old.forEach(([l,r,h,type,on],i)=>{
   if(on&&type==='fragile'&&box[0]<r&&box[0]+box[2]>l&&box[1]<=h&&box[1]+box[3]>=h-6){
    g.broken[i]=g.clock+210;g.fx('dust',(l+r)/2,h,p.d,p.kind,'',22)
   }
  })
 }
 g.previous=old;g.tiles=positions(g);
 for(const p of g.p){
  p.origin=p.x;if(p.skip>=0&&p.y>g.tiles[p.skip][2]+10)p.skip=-1;p.coyote=Math.max(0,(p.coyote||0)-1);
  if(!p.ground)continue;
  const i=old.findIndex(([l,r,h,,on])=>on&&p.x>=l&&p.x<=r&&p.y===h);
  if(i<0)continue;
  const [l,,h,,on]=g.tiles[i];
  if(!on){p.ground=false;p.coyote=6;continue}
  p.ride=l-old[i][0];p.rise=h-p.y;p.x+=p.ride;p.y=h;solid(g,p,p.origin)
 }
}
function touchDown(g,p,old,land){
 solid(g,p,p.origin,old);let best=Infinity;
 g.tiles.forEach(([l,r,h,,on],i)=>{
  const before=g.previous[i];
  if(!on||i===p.skip||p.y<h||old>Math.max(h,before[2])||p.vy<0)return;
  const ratio=cap((before[2]-old)/Math.max(.001,p.y-old+before[2]-h),0,1);
  const x=p.origin+(p.x-p.origin)*ratio;
  if(p.x>=l&&p.x<=r||p.vy>10&&x>=l&&x<=r)best=Math.min(best,h)
 });
 if(best<Infinity)land(best)
}
function realm(name,width,note,layout,sky,hue,sun,hz){
 realms.push({name,width,note,layout,sky,hue,sun,hz,id:realms.length})
}
realm('映山台',760,'演武台 · 左右升降，中台往返',[[85,210,222,'lift',38],[311,449,249,'raft',62],[552,690,223,'lift',38,182]],'#839891','#263d3f','#c44d32',196)
realm('烟雨竹渡',810,'竹筏往返 · 潮涌右推',[[56,200,248,'swing',26],[226,352,190],[350,486,251,'raft',95],[505,621,208,'fragile'],[663,773,257]],'#8bafaa','#203d38','#bb5033',440)
realm('绯月樱庭',736,'花台聚散 · 花风左推',[[40,156,250],[172,284,204,'swing',39],[307,429,153,'sprout'],[467,580,197,'swing',39,182],[593,699,244]],'#895872','#412938','#ff9b8d',659)
realm('千重楼阁',884,'升梯碎瓦 · 中场震退',[[62,184,215,'lift',43],[227,349,163,'fragile'],[338,547,247],[563,687,183,'fragile'],[720,817,207,'lift',52,182]],'#b38b64','#373135','#e15a2c',330)
realm('断剑峰',848,'据守石台 · 重击震碎悬岩',[[88,155,260,'rock'],[174,304,201,'fragile'],[370,478,149],[526,657,202,'fragile'],[689,765,260,'rock']],'#83919c','#243540','#e27048',147)
realm('极寒雪境',778,'冰桥消融 · 霜区减速',[[38,186,241,'ice'],[201,329,188,'ice',0,93],[311,473,253,'mist'],[463,587,184,'ice',0,37],[614,740,237,'ice',0,98]],'#739eae','#244662','#fff3dc',880)
realm('焚天熔窟',832,'岩盘沉没 · 地面灼烧',[[53,210,253,'mist'],[219,343,205,'lift',35],[370,473,151,'sprout'],[505,604,216,'lift',39,171],[631,787,253,'mist',0,150]],'#382431','#341e27','#ff7924',73)
realm('雷鸣古刹',820,'雷痕示警 · 雷击前离开光柱',[[47,192,248],[235,346,185,'swing',42],[361,459,254,'sprout'],[483,584,185,'swing',42,182],[649,775,248]],'#323853','#191e37','#d9caff',55)
realm('幽影鬼市',888,'灯棚隐现 · 入阵潜影',[[49,211,250,'mist'],[228,337,196,'mist',0,100],[361,513,245,'raft',48],[532,650,177,'mist',0,200],[683,835,241,'mist',0,66]],'#261e3e','#211b2b','#ff704e',294)
realm('万佛悬寺',768,'钟声引渡 · 踏莲升空',[[62,156,245,'lift',27],[178,286,192],[328,440,256,'sprout'],[485,589,192],[605,711,234,'lift',27,180]],'#ce9e64','#523c30','#ffdc87',220)
realm('苍龙瀑布',912,'逆瀑登龙 · 水柱托举',[[74,218,217,'lift',49],[243,374,159,'fragile'],[287,425,254,'raft',52],[477,590,212,'ice'],[647,819,230,'swing',41]],'#729c90','#143e42','#a9efec',110)

// 仅乱斗产生环境判定。预警与命中取同一个事件的位置，画质不会改变触发时间。
function mechanism(g){
 const {id}=g.stage,t=g.clock;
 if(g.sound&&t%180===1)g.sound('env'+id);
 if(!g.chaos||!id)return;
 if(t%360===240){
  const x=id===10?475:id===9?384:id===6?413:id===7?g.p[Math.floor(t/360)%2].x:g.width/2;
  g.signal={x,r:id===10?53:41,life:60}
 }
 const s=g.signal;
 if(!s)return;
 if(--s.life===0){
  if(g.sound)g.sound('env'+id);
  for(const p of g.p){
   if(Math.abs(p.x-s.x)>s.r||p.inv||p.phaseTime||p.down||p.toss||p.ice||!p.life)continue;
   if(id===7){if(!p.iron&&!p.hold){p.stun=Math.max(15,p.stun);p.a='';p.vy=-4;p.ground=false}}
   if(id===6&&p.y>260)applyState(p,'burning',120,10);
   if(id===5&&p.ground)applyState(p,'cold',72);
   if(id===2||id===1)p.vx=(id===1?1:-1)*9;
   if(id===3||id===4){if(!p.iron&&p.ground)p.vx=p.x<s.x?-11:11}
   if(id===8)p.veil=Math.max(p.veil,18);
   if(id===9||id===10){p.vy=id===9?-10:-13;p.ground=false;p.jumps=1}
  }
 }
 if(s.life<-14)g.signal=null
}
// 依照目标、实体岩块和可达高度调整路线；持续追击可补第二跳。
function navigate(g,b,a,k,press){
 if(b.stun||b.down||b.a||b.ice||b.toss)return false;
 const dx=a.x-b.x,d=Math.abs(dx),dy=b.y-a.y,side=dx>0?'r':'l';
 const rock=g.tiles.find(([l,r,h,type])=>type==='rock'&&b.y>h&&(dx>0?b.x<=l&&l-b.x<59&&a.x>l:b.x>=r&&b.x-r<59&&a.x<r));
 if(rock||dy>43&&d<154){
  if(d>14)k[side]=true;
  if(b.ground||b.jumps<2&&b.vy>=-1)press('k');
  if(d<60&&dy<72&&!b.ground)press('j');
  return true
 }
 if(dy<-42&&b.ground&&b.y<310){
  const q=g.tiles.find(([l,r,h,,on])=>on&&b.y===h&&l<=b.x&&b.x<=r);
  if(q?.[3]==='rock')k[side]=true;
  else {k.s=true;press('k')}
  return true
 }
 return false
}
