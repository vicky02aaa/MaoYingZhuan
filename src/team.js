'use strict';
names.push('赤九','雷千绝');
const bonds={
 '01':['阴阳双生','月照雪庭','换人留下影击',255,62],
 '02':['灯下炊烟','黑灶飞星','穿身后换人强化推掌',112,100],
 '03':['追影','过桥惊雷','影击附加雷标',165,139],
 '12':['雪里炭','暖雪','格挡为后备回防 4',154,85],
 '13':['冬雷','霜天引','雪意回斩延长雷标',63,208],
 '23':['鼓震','云炉','震地吸引带标敌人',130,140]
};
const bondKey=r=>r.slice(0,2).sort().join('');
const teamKeys=['tag','aid','duo','wake'];
Object.assign(moves,{
 palm:[7,5,17,114,25,72,'开炉'],steam:[7,6,17,91,31,58,'升烟'],quake:[9,5,19,97,26,90,'落灶'],
 zip:[5,5,16,98,24,60,'逐电'],cloud:[6,8,16,88,27,55,'叠云'],bolt:[5,12,14,91,23,60,'坠霆'],
 blaze:[20,10,32,420,72,268,'炉火照江'],thunder:[15,9,29,380,70,360,'惊蛰'],
 spark:[0,1,0,16,5,0,'落雷'],aidHit:[0,1,0,46,18,50,'援'],echo:[0,1,0,28,14,48,'影击'],duo:[11,6,30,260,36,120,'合击']
});
specials.push('palm','steam','quake','zip','cloud','bolt');
const fields=['kind','power','life','guard','extraCD','cd','awake','snow','armor','count','snowCD','bonus'];
function fighter(kind){return {kind,power:0,life:1000,guard:100,extraCD:0,cd:0,awake:0,snow:0,armor:0,count:0,snowCD:0,bonus:0}}
class Squad extends Arena{
 constructor(mode,rows,flat){
  super(mode,rows.map(r=>r[0]),flat);this.rows=rows.map(r=>r.slice());this.reset()
 }
 reset(){
  super.reset();if(!this.rows){
   if(this.solo){this.events=[];this.p.forEach(p=>Object.assign(p,fighter(p.kind),{bench:fighter(p.kind),helper:-1,bond:'',mark:0}))}
   return
  }
  this.events=[];
  this.p.forEach((p,i)=>{
   const r=this.rows[i];Object.assign(p,fighter(r[0]),{bench:fighter(r[1]),helper:r[2],bond:bondKey(r),swap:0,assist:0,tagging:0,wallTime:0,mark:0,usedQ:false,usedE:false})
  })
 }
 note(p,txt){this.fx('notice',p.x,p.y-57,p.d,p.kind,txt,36)}
 schedule(p,kind,x,y,wait,radius,dir,echo=false){
  this.events.push({p,kind,x:cap(x,14,626),y,wait,radius,dir,echo})
 }
 switchIn(p,dead=false){
  if(this.reversal)this.reversal=null;
  this.fields=this.fields.filter(e=>e.target!==p);p.ice=0;this.fields=this.fields.filter(e=>e.p!==p||e.n!==13);
  let old=Object.fromEntries(fields.map(k=>[k,p[k]])),next=p.bench;
  const saved={beans:p.beans,qi:p.qi,empty:p.empty,gasTick:p.gasTick,duoCD:p.duoCD,escapeCD:p.escapeCD,x:p.x,y:p.y,d:p.d,ground:p.ground,jumps:p.jumps,airDash:p.airDash,combo:p.combo,sum:p.sum,show:p.show,buf:dead?[]:p.buf};
  Object.assign(p,actor(p.i,next.kind,p.x),saved,next,{bench:old,swap:360,tagging:0,usedQ:true,inv:dead?24:0,mark:0,extra:false,turned:false});
  p.scroll=equipped[p.i][p.kind];
  if(p.bond==='02'&&p.crossed&&p.kind===2)p.bonus=1;
  p.crossed=false;
  if(!dead&&p.bond==='01')this.schedule(p,old.kind,p.x,p.y,9,67,p.d,true);
  this.note(p,(dead?'接替 · ':'换入 · ')+names[p.kind])
 }
 action(p,b){
  const k=b.key,o=this.p[1-p.i];
  if(p.tagging)return false;
  if(this.solo&&k!=='wake'&&teamKeys.includes(k))return true;
  if(!teamKeys.includes(k))return super.action(p,b);
  if(p.stun||p.down||p.block||p.dash||p.a&&!(k==='tag'&&p.a==='lift'&&p.cancel))return false;
  if(k==='tag'){
   if(!p.swap&&!p.usedQ&&p.bench.life){p.tagging=6;p.a='';p.hold=false}
  }else if(k==='aid'){
   if(!p.assist&&!p.usedE){
    p.assist=720;p.usedE=true;let h=p.helper;
    if(h===1)p.wallTime=150;
    this.schedule(p,h,h===0?o.x+p.d*32:h===3?o.x:p.x+p.d*28,h===3||h===0?o.y:p.y,h===3?24:10,h===0?56:h===2?84:44,h===0?-p.d:p.d);
    this.note(p,names[h]+' · '+['背袭','雪幕','震退','落雷'][h])
   }
  }else if(k==='wake'){
   if(p.power===100&&!p.awake){p.power=0;p.awake=480;this.note(p,'觉醒 · '+names[p.kind])}
   else this.note(p,'觉醒未蓄满')
  }else if(p.bench.life&&!p.duoCD){
   p.duoCD=1500;this.start(p,'duo');this.note(p,bonds[p.bond][1])
  }else this.note(p,'合击未就绪')
  return true
 }
 start(p,a){
  const o=this.p[1-p.i];
  if(p.kind>=2){
   const list=p.kind===2?['palm','steam','quake','blaze']:['zip','cloud','bolt','thunder'];
   const n=['snow','fan','counter','storm'].indexOf(a);if(n>=0)a=list[n]
  }
  super.start(p,a);
  if(['blaze','thunder'].includes(a))p.beans=0;
  if(a==='palm'&&p.awake)p.palmGuard=true;
  if(a==='pierce'){p.before=p.d;p.crossed=false}
  if(a==='zip')p.target=o.mark?o.x:p.x+p.d*42;
  if(a==='cloud'){p.vy=-10;p.ground=false}
  if(a==='bolt'&&!p.ground)p.vy=9
 }
 step(p,o,k){
  if(p.a!=='palm')p.palmGuard=false;
  if(p.tagging&&p.stun)p.tagging=0;
  if(p.tagging&&!--p.tagging)this.switchIn(p);
  if(p.tagging)k={};
  if(p.a==='zip'&&p.f<5)p.x=cap(p.x+cap(p.target-p.x-26*p.d,-40,40),14,626);
  if(p.a==='pierce'&&(o.x-p.x)*p.before<0&&!p.crossed){p.crossed=true;p.bonus=1}
  if(p.ground){p.turned=false;p.canTurn=false;p.extra=false}
  if(p.kind===3&&p.extra&&p.airDash&&!p.dash&&!p.ground){p.airDash=false;p.extra=false}
  if(p.kind===3&&p.canTurn&&!p.ground&&(k.r||k.l)){
   p.vx=k.r?5:-5;p.turned=true;p.canTurn=false;if(p.awake){p.extra=true}
  }
  super.step(p,o,k);
  if(p.kind===2&&p.a==='shot'&&p.f===moveOf(2,'shot')[0]+1){
   const s=this.shots.at(-1);if(s?.owner===p){s.short=true;for(let dy of [-2.65,2.65])this.shots.push({...s,vy:s.vy+dy})}
  }
 }
 box(p){
  const b=super.box(p);if(!b)return b;
  let o=this.p[1-p.i],a=p.a;
  if(a==='duo'){
   const [,,,w,h]=bonds[p.bond];
   if(p.bond==='03'&&Math.abs(o.x-p.x)>77&&o.y>p.y-18)return null;
   if(p.bond==='12'&&Math.abs(o.y-p.y)>35+Math.abs(o.x-p.x)*.45)return null;
   return ['02','13','23'].includes(p.bond)?[p.x-w,p.y-h,2*w,h+(p.bond==='23'?100:0)]:[p.x+(p.d<0?-w:0),p.y-h,w,h]
  }
  if(finishers.includes(a))return b;
  if(a==='quake'){let w=combatMove(p.kind,a,p.boost)[5];return [p.x-w,p.y-60,w*2,72]}
  if(a==='steam'||a==='cloud')return [b[0],p.y-93,b[2],110];
  return b
 }
 hit(p,o,a,d,def,source=p.kind){
  if(a==='shot'&&o.wallTime){o.wallTime=0;this.note(o,'雪幕');return}
  if(a==='shot'&&source===2&&o.lastEmber&&this.t-o.lastEmber<12){
   if(o.emberHit&&!def&&o.life){let extra=Math.min(o.emberCount++===0?7:8,o.life);o.life-=extra;o.damage+=extra;p.sum+=extra;this.fx('hit',o.x,o.y-23,d,2,'−'+extra,13)}
   return
  }
  if(a==='shot'&&source===2){o.lastEmber=this.t;o.emberCount=0;o.emberHit=!def}
  const armor=a!=='grab'&&(o.armor||o.palmGuard&&o.a==='palm')&&!def&&moves[a][3]<90&&!o.stun;
  const pose={a:o.a,f:o.f,stun:o.stun,vx:o.vx,vy:o.vy,fall:o.fall};
  super.hit(p,o,a,d,def,source);
  
  
  
  if(def){
   if(def==='guard'&&o.bond==='12')o.bench.guard=Math.min(100,o.bench.guard+4);
   if(o.kind===1&&def==='guard'&&!o.snowCD){o.snow=Math.min(2,o.snow+1);o.snowCD=60}
   return
  }
  o.tagging=0;
  if(armor&&!o.inv&&a!=='scroll6'){Object.assign(o,pose);o.armor=0;o.palmGuard=false;this.note(o,'护身')}
  if(p.kind===0&&p.bonus&&source===0&&!p.awake&&!['echo','duo','aidHit','moon'].includes(a)){p.bonus=0;p.guard=Math.min(100,p.guard+5)}
  if(source===p.kind&&p.kind===2&&!['echo','aidHit'].includes(a)&&Math.abs(p.x-o.x)<70&&++p.count%3===0)p.armor=1;
  if(source===3&&a==='shot'){
   this.events.push({p,kind:3,arc:true,x:o.x,y:o.y,wait:22,radius:36,dir:d})
  }
  if(source===3&&a==='shot'||a==='echo'&&p.bond==='03')o.mark=300;
  if(p.kind===3&&!p.ground&&!p.turned&&source===p.kind)p.canTurn=true;
  if(a==='j2'&&p.kind===0&&p.awake)this.schedule(p,0,p.x,p.y,14,90,d,true);
  if(a==='snow'&&p.snow){p.snow--;this.schedule(p,1,p.x,p.y,10,107,d,true);if(p.bond==='13'&&o.mark)o.mark+=120}
  if(a==='palm'&&p.bonus){o.life=Math.max(0,o.life-35);p.bonus=0;o.damage+=35;p.sum+=35}
  if((a==='steam'||a==='cloud')&&!o.inv){o.vy=-8;o.ground=false;if(++o.lifts>=3){o.inv=60;o.vy=4;o.fall=true;o.stun=50}}
  if(a==='quake'&&p.bond==='23'&&o.mark)o.vx=-d*6;
  if(a==='aidHit')o.vx=d*5;
  if(a==='thunder')o.mark=0;
  if(a==='duo')this.fx('ultimate',o.x,o.y,d,p.kind,bonds[p.bond][1],30)
 }
 partyTick(){
  for(let p of this.p){
   for(let k of ['swap','assist','wallTime','mark','awake','snowCD'])if(p[k])p[k]--;
   for(let k of ['awake','snowCD'])if(p.bench[k])p.bench[k]--;
   if(!this.p[1-p.i].stun&&!p.tagging&&!this.events.some(e=>e.p===p)){p.usedQ=p.usedE=false}
   if(p.i&&this.mode===1&&p.power===100&&!p.awake&&!p.stun&&!p.a)this.input(1,'wake');
   if(this.rows&&p.i&&this.mode===1&&this.t%45===0&&!p.a&&!p.stun){
    if(p.bench.life&&!p.duoCD)this.input(1,'duo');
    else if(p.bench.life&&!p.swap&&p.life<p.bench.life-160)this.input(1,'tag');
    else if(!p.assist)this.input(1,'aid')
   }
  }
  this.shots=this.shots.filter(s=>!s.short||s.age<18)
 }
}

// 单人模式复用猫侠判定，关闭替补、队伍指令和队伍计分。
class Duel extends Squad{
 constructor(mode,kinds,flat){
   super(mode,kinds.map(k=>[k,k,k]),flat);this.rows=null;this.solo=true;this.reset()
 }
}
