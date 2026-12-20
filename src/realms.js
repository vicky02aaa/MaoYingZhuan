'use strict';
// [左端,右端,高度,运动方式,振幅,相位]。所有位置均为世界坐标，物理帧独立于绘制。
const realms=[];
function useStage(g,id,chaos=false){
 g.depth=0;g.drop=null;g.cracks=0;g.fault=0;g.landed=0;g.hazard=null;g.sword=null;g.objectReady=0;
 g.stage=realms[id];g.mapId=id;g.chaos=chaos;g.width=g.stage.width;g.flat=false;
 g.relic=chaos&&id?{kind:relicTypes[id],x:g.width/2,cd:0,age:0,owner:-1}:null;
 g.props=chaos&&id?makeProps(g):[];
 g.signal=null;g.clock=0;g.broken={};g.cam={x:g.width/2,y:216,z:1};g.tiles=positions(g);
 g.p.forEach((p,i)=>p.x=g.width/2+(i?96:-96));track(g)
}
function positions(g){
 return (g.depth?lowerTiles(g):g.stage.layout).map(([l,r,h,type='wood',a=0,b=0],i)=>{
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
 if(realms.length){
  const scale=832/width;
  layout=layout.map(([l,r,h,type,a=0,b=0])=>[Math.round(l*scale),Math.round(r*scale),h,type,['swing','raft'].includes(type)?Math.round(a*scale):a,b]);
  width=832
 }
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
  const x=id===10?g.width*.52:id===7?g.p[Math.floor(t/360)%2].x:g.width/2;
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
  if(b.ground||b.jumps<(b.awake?3:2)&&b.vy>=-1)press('k');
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

// 十境按主题分配两处镜像机关。判定只在战斗帧内执行，双方争用时不偏向先更新的一方。
const propTypes=['','wind','spring','gate','bell','spring','bell','bell','gate','spring','wind'];
const propNames={wind:'风幡',spring:'灵泉',gate:'影门',bell:'震钟'};
function propHint(id){
 return {wind:'风幡 · 冲刺穿过，借风再冲',spring:'灵泉 · 驻守格挡，恢复气防',gate:'影门 · 冲刺过门，穿到对侧',bell:'震钟 · 普攻击钟，震退近敌'}[propTypes[id]]+" · 中场"+relicTypes[id]
}
function makeProps(g){
 const type=propTypes[g.mapId],x=Math.round(g.width*.25);
 return [x,g.width-x].map(x=>({x,type,cd:0,burst:0,hold:[0,0]}))
}
function interact(g){
 if(g.relic){triggerRelic(g);stageObjects(g)}
 for(const s of g.props){if(s.cd)s.cd--;if(s.burst)s.burst--}
 for(const s of g.props){
  if(s.cd)continue;
  const active=g.p.filter(p=>{
   const near=Math.abs(p.x-s.x)<27,ok=p.life>0&&!p.stun&&!p.down&&!p.ice&&!p.toss;
   if(s.type==='spring'){
    s.hold[p.i]=ok&&p.hold&&p.ground&&p.y===310&&near&&(p.qi<100||p.guard<100)?s.hold[p.i]+1:0;
    return s.hold[p.i]>=24
   }
   if(!ok)return false;
   if(s.type==='bell'){
    const box=g.box(p);
    return box&&/^(j[1-5]|low|lift|air[23]?|dive|rush|wheel|heel)$/.test(p.a)&&box[0]<=s.x+12&&box[0]+box[2]>=s.x-12&&box[1]<=294&&box[1]+box[3]>=265
   }
   return p.dash>0&&p.y>257&&Math.min(p.origin,p.x)<=s.x+8&&Math.max(p.origin,p.x)>=s.x-8
  });
  if(!active.length)continue;
  s.cd={wind:240,bell:360,spring:480,gate:360}[s.type];s.burst=24;s.hold=[0,0];
  for(const p of active){
   const o=g.p[1-p.i];
   if(s.type==='bell'&&active.length===1&&Math.hypot(o.x-s.x,o.y-310)<=158&&!o.iron&&!o.inv&&!o.phaseTime&&!o.down&&!o.ice&&!o.toss&&!o.hold){
    o.vx=16*(Math.sign(o.x-s.x)||p.d);o.vy=-4;o.ground=false;o.jumps=1
   }
   if(s.type==='spring'){p.qi=Math.min(100,p.qi+35);p.guard=Math.min(100,p.guard+25);p.empty=0}
   if(s.type==='wind'){p.dc=0;p.airDash=false;p.qi=Math.min(100,p.qi+20);p.empty=0;p.vx=p.dd*8}
   if(s.type==='gate'){
    const dest=g.props.find(q=>q!==s);
    dest.cd=s.cd;dest.burst=s.burst;
    p.x=dest.x+p.dd*18;p.vx=p.dd*4;p.dash=0;p.inv=0;p.d=Math.sign(o.x-p.x)||p.d
   }
   g.fx('notice',p.x,p.y-75,p.d,p.kind,{bell:'震钟',wind:'借风 · 再冲',gate:'移形',spring:'回气 · 固守'}[s.type],28)
  }
  if(g.sound)g.sound('env'+({bell:9,wind:1,gate:8,spring:5}[s.type]))
 }
}

// 乱斗中场机关，双方均可发动。出招判定必须实际覆盖地面开关。
const relicTypes=['','涌泉','净莲','弩机','弩机','净莲','涌泉','弩机','净莲','净莲','涌泉'];
function triggerRelic(g){
 const s=g.relic;
 if(s.cd)s.cd--;
 if(s.age){
  s.age++;
  if(s.kind==='弩机'&&s.age>24){
   s.bolt+=s.dir*12;
   const o=g.p[1-s.owner];
   if(o.life&&!o.inv&&!o.phaseTime&&!o.down&&!o.toss&&!o.ice&&g.contact(o,[s.bolt-10,277,20,10])){
    if(!o.hold&&!o.block&&!o.iron){o.vx=s.dir*13;o.vy=-4;o.ground=false}
    g.fx('guard',o.x,282,s.dir,o.kind,'弩机',14);s.age=0
   }
   if(s.bolt<0||s.bolt>g.width)s.age=0
  }else if(s.kind!=='弩机'&&s.age>30)s.age=0
 }
 if(s.cd)return;
 const users=g.p.filter(p=>{
   if(!p.life||p.stun||p.down||p.ice||p.toss||!['low','dive'].includes(p.a))return false;
   const b=g.box(p);
   return b&&b[0]<=s.x+16&&b[0]+b[2]>=s.x-16&&b[1]<=310&&b[1]+b[3]>=290
 });
 if(!users.length)return;
 s.cd=480;s.age=1;
 if(s.kind==='弩机'&&users.length===2){s.age=0;s.cd=60;return}
 for(const p of users){
   s.owner=p.i;s.dir=p.d;s.bolt=s.x;
   if(s.kind==='涌泉'){p.ground=false;p.vy=-14.32;p.jumps=1;p.airDash=false;p.dc=0}
   if(s.kind==='净莲'){
    for(const id of ['poison','bleeding','burning','scorch','cold','weak','wind','root'])delete p.states[id];
    p.rime=0;p.guard=Math.min(100,p.guard+30)
   }
   g.fx('notice',p.x,p.y-72,p.d,p.kind,s.kind,25)
 }
 if(g.sound)g.sound('env'+g.mapId)
}

// 下层的每条路线独立于上层平台，中央留出双方落地空间。
const depths=['','沉竹溪','落花潭','藏兵阁','埋剑冢','玄冰窟','丹炉底','雷池','长明巷','伏魔殿','龙渊'];
function lowerTiles(g){
 const n=g.mapId;
 return [
  [],
  [[40,237,233,'raft',37],[308,498,165,'swing',40],[609,762,216,'raft',32,182]],
  [[60,228,195,'sprout'],[244,388,245],[470,625,172,'mist'],[660,802,237]],
  [[32,202,250],[156,322,174,'fragile'],[521,676,174,'fragile'],[631,801,250]],
  [[91,251,148,'lift',35],[293,566,237,'fragile'],[652,796,181]],
  [[41,244,223,'ice'],[284,459,154,'ice'],[565,739,209,'ice']],
  [[86,278,221,'lift',48],[347,535,134,'mist'],[591,769,217,'lift',48,182]],
  [[51,238,223],[321,513,171,'swing',88],[595,779,223]],
  [[76,268,255,'mist'],[282,453,192,'raft',56],[488,621,134],[614,761,237,'sprout']],
  [[32,203,172],[230,378,231,'swing',17],[457,620,231,'swing',17,182],[633,802,172]],
  [[53,241,222,'raft',44],[308,539,198,'lift',62],[674,786,247,'fragile']]
 ][n]
}
function fracture(g,p,o,a,ult,heavy){
 if(g.mapId===10&&(a==='scroll4'||p.kind===3&&heavy)&&o.y>=295&&!g.hazard)
  g.hazard={kind:'雷',x:o.x,dir:p.d,t:0};
 if(g.depth||g.fault||!(ult||heavy||a==='j5'||a==='dive'))return;
 g.cracks+=ult?3:1;g.breach=o.x;
 if(g.cracks>=3)g.fault=ult?21:10;
 else g.fx('notice',o.x,246,p.d,p.kind,'地裂 '+g.cracks+'/3',25)
}
function stageObjects(g){
 if(g.landed)g.landed--;
 if(g.fault&&!--g.fault&&g.p.every(p=>p.life)&&!g.finalCut){
  g.drop=1;g.freeze=0;g.shake=0;
  for(const p of g.p)p.buf=[];
  if(g.sound){g.sound('heavy');g.sound('env'+g.mapId)}
 }
 if(g.objectReady)g.objectReady--;
 if(g.mapId===4&&!g.objectReady&&g.sword===null){
  for(const p of g.p)if(p.hold&&p.ground&&p.y===310&&Math.abs(p.x-260)<26&&!p.stun){
   g.sword=p.i;g.fx('notice',p.x,235,p.d,p.kind,'拔剑',22);break
  }
 }
 if(g.sword!==null&&!g.hazard){
  const p=g.p[g.sword];
  if(p.a==='j1'&&g.box(p)){
   g.hazard={kind:'剑',dir:p.d,x:p.x,t:0,side:p.i};g.objectReady=420;g.sword=null
  }
 }
 if(g.mapId===1&&!g.objectReady&&!g.hazard)for(const p of g.p){
  const b=g.box(p);
  if(b&&b[0]<=266&&b[0]+b[2]>=254&&b[1]+b[3]>160){
   g.hazard={kind:'竹',dir:p.d,x:260,t:0,side:p.i};g.objectReady=420;break
  }
 }
 const h=g.hazard;if(!h)return;
 h.t++;
 if(h.kind==='剑')h.x+=h.dir*11;
 for(const p of g.p){
  const d=(p.x-h.x)*h.dir;
  if(h.side===p.i||p.inv||p.phaseTime||p.down||p.toss||p.ice||!p.life||p.hold||p.iron||p.block)continue;
  if(h.kind==='竹'&&h.t===23&&d>=0&&d<155&&p.y>272||
     h.kind==='雷'&&h.t===20&&Math.abs(d)<116&&p.y>=306||
     h.kind==='剑'&&Math.abs(d)<17&&p.y>265){
   p.vx=(h.kind==='雷'?Math.sign(p.x-h.x)||1:h.dir)*13;p.vy=-5;p.ground=false;
   g.fx('heavy',p.x,p.y-24,h.dir,p.kind,h.kind,15);g.shake=4;
   if(h.kind==='剑')g.hazard=null
  }
 }
 if(h.t>36)g.hazard=null
}
function fallThrough(g){
 if(++g.drop<43)return;
 g.drop=null;g.depth=1;g.landed=32;g.signal=g.hazard=null;g.broken={};
 g.previous=g.tiles=positions(g);g.shots=[];g.fields=[];g.effects=[];
 const left=g.p[0].x<=g.p[1].x?0:1;
 for(const p of g.p){
  const x=416+(p.i===left?-76:76);
  Object.assign(p,{x,origin:x,y:310,d:x<416?1:-1,vx:0,vy:0,ground:true,skip:-1,ride:0,rise:0,jumps:0,airDash:false,fall:false,landing:8,trail:[],buf:[],pin:0,rebound:0});
  g.fx('dust',x,310,p.d,p.kind,'',19)
 }
 g.cam={x:416,y:233,z:1.03};g.shake=8;
 if(g.sound){g.sound('heavy');g.sound('env'+g.mapId)}
}
