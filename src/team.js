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
const fields=['aspect','bladeForm','rime','shards','school','plates','forge','maxHP','fury','furyUsed','meter','stance','kind','power','life','guard','extraCD','cd','awake','snow','armor','count','snowCD','bonus'];
function fighter(kind){return {school:0,plates:3,forge:0,fury:0,furyUsed:false,meter:0,stance:false,kind,power:0,life:BASE_HP,maxHP:BASE_HP,guard:100,extraCD:0,cd:0,awake:0,snow:0,armor:0,count:0,snowCD:0,bonus:0}}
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
  this.events.push({p,kind,x:cap(x,14,this.width-14),y,wait,radius,dir,echo})
 }
 switchIn(p,dead=false){
  if(this.reversal)this.reversal=null;
  this.fields=this.fields.filter(e=>e.target!==p);p.ice=0;this.fields=this.fields.filter(e=>e.p!==p||e.n!==13);
  this.fields=this.fields.filter(e=>!e.moon||e.p!==p);
  if(p.ninePending){p.cd=skillCooldown;p.ninePending=false}p.nine=null;
  let old=Object.fromEntries(fields.map(k=>[k,p[k]])),next=p.bench;
  const saved={beans:p.beans,qi:p.qi,empty:p.empty,gasTick:p.gasTick,duoCD:p.duoCD,escapeCD:p.escapeCD,x:p.x,y:p.y,d:p.d,ground:p.ground,jumps:p.jumps,airDash:p.airDash,combo:p.combo,sum:p.sum,show:p.show,buf:dead?[]:p.buf};
  Object.assign(p,actor(p.i,next.kind,p.x),saved,next,{aspect:next.aspect||0,bladeForm:next.bladeForm||0,drawAt:null,windLink:false,iaiFollow:false,cut:null,bench:old,swap:360,tagging:0,usedQ:true,inv:dead?24:0,mark:0,extra:false,turned:false});
  p.scroll=equipped[p.i][p.kind];if(p.awake){p.aspect=p.school||1;p.drawAt=this.t}
  if(p.bond==='02'&&p.crossed&&p.kind===2)p.bonus=1;
  p.crossed=false;
  if(!dead&&p.bond==='01')this.schedule(p,old.kind,p.x,p.y,9,67,p.d,true);
  this.note(p,(dead?'接替 · ':'换入 · ')+names[p.kind])
 }
 action(p,b){
  const k=b.key,o=this.p[1-p.i];
  if(k==='wake'){
    if(p.power<100||p.awake||p.ultLock||!p.life||finishers.includes(p.a)||this.end||this.finalCut)return false;
    soulBurst(this,p,o)
  }else if(p.tagging)return false;
  if(this.solo&&k!=='wake'&&teamKeys.includes(k))return true;
  if(p.kind===5&&k==='lDash'&&b.u&&p.cancel&&p.hit&&p.ground&&p.meter&&p.qi>=dashPrice(p)&&!p.stun&&!p.down&&!p.block&&!p.dc&&!p.states.root&&!p.dash&&o.stun&&!o.inv&&Math.abs(o.x-p.x)<=134&&['j1','j2','j3','j4','art5','second'].includes(p.a)){
    const form=p.awake?p.school:0,d=Math.sign(o.x-p.x)||p.d,from=p.x;
    const x=cap(o.x+d*32,this.wallLeft,this.wallRight);
    if(form!==2&&(x-o.x)*d<20)return false;
    p.meter--;p.qi-=dashPrice(p);p.gasTick=0;if(!p.qi)p.empty=90;
    p.dc=15;p.vx=0;
    if(form!==2){
      for(let j=0;j<4;j++)p.trail.push({x:from+(x-from)*j/4,y:p.y,d,t:12-j,a:p.a,f:p.f});
      p.x=x;p.d=-d
    }else p.d=d;
    this.start(p,form===2?'wheel':'rush');p.iaiFollow=true;
    if(form===1){p.inv=4;roninRift(this,p,from,x,1,10)}
    this.note(p,form===2?'剑意 · 崩鞘':'剑意 · 影渡');return true
  }
  if(!teamKeys.includes(k))return super.action(p,b);
  if(k!=='wake'&&(p.stun||p.down||p.block||p.dash||p.a&&!(k==='tag'&&p.a==='lift'&&p.cancel)))return false;
  if(k==='tag'){
   if(!p.swap&&!p.usedQ&&p.bench.life){p.tagging=6;p.a='';p.hold=false}
  }else if(k==='aid'){
   if(!p.assist&&!p.usedE){
    p.assist=720;p.usedE=true;let h=p.helper;
    if(h===1)p.wallTime=150;
    this.schedule(p,h,h===0?o.x+p.d*32:h===3?o.x:p.x+p.d*28,h===3||h===0?o.y:p.y,h===3?24:10,h===0?56:h===2?84:44,h===0?-p.d:p.d);
    this.note(p,names[h]+' · '+(['背袭','雪幕','震退','落雷'][h]||'协击'))
   }
  }else if(k==='wake'){
   if(p.power===100&&!p.awake){p.power=0;p.awake=900;
     p.cd=awakeCD(p,p.cd);p.extraCD=awakeCD(p,p.extraCD);
     if([0,2,3,8].includes(p.kind))p.meter=3;
     if(p.kind===2&&b.u)p.armor=1;
     if(p.kind===1)p.snow=2;
     if(crimsonNames[p.kind]){p.school=b.u?2:1;p.drawAt=this.t}
     if(p.kind===6){p.plates=p.meter=3;p.forge=p.fracture=0;p.inv=Math.max(8,p.inv)}
     if(p.kind===7){p.meter=3;p.inv=Math.max(p.inv,8)}
     if(p.kind===9){p.stance=!!b.u;p.meter=6;p.inv=Math.max(8,p.inv)}
     if(p.kind===5){p.school=b.u?2:1;p.meter=3;p.inv=Math.max(p.inv,8);p.drawAt=this.t}
     if(p.kind===4){p.fury=0;p.meter=3;p.inv=Math.max(8,p.inv);

     }this.note(p,crimsonNames[p.kind]?.[p.school]||(p.kind===5?(p.school===2?'断空流':'无影流'):'觉醒 · '+names[p.kind]))}
   else this.note(p,'觉醒未蓄满')
  }else if(p.bench.life&&!p.duoCD){
   p.duoCD=1500;this.start(p,'duo');this.note(p,bonds[p.bond][1])
  }else this.note(p,'合击未就绪')
  return true
 }
 start(p,a){
  const o=this.p[1-p.i];
  if(p.kind===2||p.kind===3){
   const list=p.kind===2?['palm','steam','quake','blaze']:['zip','cloud','bolt','thunder'];
   const n=['snow','fan','counter','storm'].indexOf(a);if(n>=0)a=list[n]
  }
  super.start(p,a);
  if(p.kind<4){p.elementStep=false;p.aspect=p.boost?(p.school||1):0;p.twinStep=false}
  if(p.kind>=4)heroStart(this,p,o,a);
  
  if(a==='palm'){p.charge=0;p.palmGuard=!!p.awake}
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
  if(p.a==='zip'&&!p.nine&&p.f<5)p.x=cap(p.x+cap(p.target-p.x-26*p.d,-40,40),14,this.width-14);
  if(!p.nine&&p.a==='pierce'&&(o.x-p.x)*p.before<0&&!p.crossed){p.crossed=true;p.bonus=1;p.meter=Math.min(3,p.meter+1)}
  if(p.ground){p.turned=false;p.canTurn=false;p.extra=false}
  if(p.kind===3&&p.extra&&p.airDash&&!p.dash&&!p.ground){p.airDash=false;p.extra=false}
  if(p.kind===3&&p.canTurn&&!p.ground&&(k.r||k.l)){
   p.vx=k.r?5:-5;p.turned=true;p.canTurn=false;if(p.awake){p.extra=true}
  }
  super.step(p,o,k);
  if(p.kind===2&&p.a==='shot'&&p.f===moveOf(2,'shot')[0]+1){
   const s=this.shots.at(-1);if(s?.owner===p&&!s.lane&&s.source===2){s.short=true;for(let dy of [-2.65,2.65])this.shots.push({...s,trail:[],vy:s.vy+dy})}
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
  if(melee(a)||a.startsWith('scroll')){
    const extra=b[2]*(a.startsWith('scroll')?.17:p.boost?.17:.09);
    if(p.d<0)b[0]-=extra;b[2]+=extra
  }
  if(a==='quake'){let w=activeMove(p)[5];return [p.x-w,p.y-60,w*2,72]}
  if(a==='steam'||a==='cloud')return [b[0],p.y-93,b[2],110];
  return b
 }
 hit(p,o,a,d,def,source=p.kind,bolt){
  if(finishers.includes(a)){if(o.phaseTime)return;def=''}
  if(a==='shot'&&o.wallTime){o.wallTime=0;this.note(o,'雪幕');return}
  if(a==='shot'&&source===2&&o.lastEmber&&this.t-o.lastEmber<12){
   if(o.emberHit&&!def&&o.life){let extra=Math.min(awakenedDamage(p,paceDamage(this,o.emberCount++===0?7:8)),o.life);o.life-=extra;o.damage+=extra;p.sum+=extra;this.fx('hit',o.x,o.y-23,d,2,'−'+extra,13)}
   return
  }
  if(a==='shot'&&source===2){o.lastEmber=this.t;o.emberCount=0;o.emberHit=!def}
  const armor=a!=='grab'&&(o.armor||o.palmGuard&&o.a==='palm')&&!def&&moves[a][3]<90&&!o.stun;
  const pose={a:o.a,f:o.f,stun:o.stun,vx:o.vx,vy:o.vy,fall:o.fall};
  super.hit(p,o,a,d,def,source,bolt);
  
  
  
  if(def){
   if(def==='guard'&&o.bond==='12')o.bench.guard=Math.min(100,o.bench.guard+4);
   if(o.kind===1&&def==='guard'&&!o.snowCD){o.snow=Math.min(2,o.snow+1);o.snowCD=60}
   return
  }
  o.tagging=0;
  if(armor&&!o.inv&&a!=='scroll6'&&!(source===7&&frostFrames[a])){Object.assign(o,pose);o.armor=0;o.palmGuard=false;this.note(o,'护身')}
  if(source===p.kind&&source<2&&['j1','j2','j3','j4','j5','pierce','snow','shot','second','extra','rush','riposte','rise','fan','low','lift'].includes(a)){
    const form=a==='shot'?(bolt?.schoolAtCast||0):p.aspect;
    if(!source){
      if(['j3','shot'].includes(a))p.meter=Math.min(3,p.meter+1);
      if(a==='j3'&&crimsonArt(this,p,'inkDrop'))p.meter=Math.min(3,p.meter+1);
      if(form===1&&(a==='j4'||a==='second'))this.schedule(p,0,o.x,o.y,11,55,-d,true);
      if(form===2&&a==='shot'){bindRoot(o,24);this.schedule(p,0,o.x,o.y,17,46,d,true)}
      if(a==='j2'||a==='j4')o.vx=d*.65;
      const price=crimsonArt(this,p,'inkEnd')?1:2;
      if(a==='extra'&&p.meter>=price){
        p.meter-=price;this.schedule(p,0,o.x+o.vx*3,o.y,13,70,d,true);this.note(p,'墨羽 · 追斩')
      }
    }else{
      if(['j3','riposte'].includes(a)||a==='shot'&&!bolt?.retreat&&(form===2||crimsonArt(this,p,'silkWheel')))p.snow=Math.min(2,p.snow+1);
      if(form===1&&['j2','j4','second','shot'].includes(a)){
        o.vx=-d*cap((Math.abs(o.x-p.x)-40)*.15,0,9);p.guard=Math.min(100,p.guard+5)
      }
      if(form===2&&['j5','extra','riposte'].includes(a)){
        o.vx=d*12;applyState(o,'wind',86);this.schedule(p,1,o.x+d*73,o.y,16,61,d,true)
      }
      if(a==='extra'&&p.snow){
        p.snow--;bindRoot(o,crimsonArt(this,p,'stillLake')?44:30);this.note(p,'雪意 · 缚足')
      }
    }
    if(a==='rush'&&p.twinStep){
      o.vx=d*.6;o.stun=Math.max(o.stun,24);
      if(crimsonArt(this,p,'inkRush')||crimsonArt(this,p,'silkRush'))p.qi=Math.min(100,p.qi+8)
    }
  }
  if(p.kind===0&&p.bonus&&source===0&&!p.awake&&!['echo','duo','aidHit','moon'].includes(a)){p.bonus=0;p.guard=Math.min(100,p.guard+5)}
  if(a==='groundVolt'&&!bolt.cast.marked){bolt.cast.marked=true;o.mark=300;p.meter=Math.min(3,p.meter+1)}
  if(a==='magma'&&bolt?.aspect===1)applyState(o,'burning',120,7,p);
  if(source===p.kind&&[2,3].includes(source)&&['j1','j2','j3','j4','j5','rush','shot','palm','steam','quake','zip','cloud','bolt','second','extra','air','air2','air3','lift','low','grab'].includes(a)){
    const form=a==='shot'?(bolt?.schoolAtCast||0):p.aspect;
    const gain=n=>p.meter=Math.min(3,p.meter+n);
    if((source===2||source===3)&&p.nine?.a===a&&p.a===a&&!bolt)elementStrike(this,p,o,d);
    if(source===2){
      if(['j3','palm','grab'].includes(a))gain(a==='palm'&&p.charge>=20?2:1);
      if(a==='j3'&&crimsonArt(this,p,'coal'))gain(1);
      if(['j1','j2','j3','j4'].includes(a))o.vx=d*.85;
      if(a==='rush'&&p.elementStep){
        o.vx=d*.4;o.stun=Math.max(o.stun,25);
        if(crimsonArt(this,p,'kiln'))p.qi=Math.min(100,p.qi+8)
      }
      if(form===1&&['j3','rush','palm','shot','extra'].includes(a)||a==='palm'&&p.charge>=20)applyState(o,'burning',180,9,p);
      if(form===2&&a==='j5')p.armor=1;
      if(a==='extra'&&!p.nine&&p.meter){
        const n=p.meter;p.meter=0;
        this.schedule(p,2,o.x,o.y,13,45+n*19,d,true);
        if(n===3&&crimsonArt(this,p,'cinder'))gain(1);
        this.note(p,'爆炉 ×'+n)
      }
    }else{
      if(['shot','j3','lift'].includes(a)){o.mark=300;gain(1)}
      if(a==='j3'&&crimsonArt(this,p,'boltSeal'))gain(1);
      if(a==='rush'&&p.elementStep){
        o.vx=d*.6;o.vy=-5;o.ground=false;o.stun=Math.max(o.stun,30);o.lifts++;
        if(crimsonArt(this,p,'spark'))p.qi=Math.min(100,p.qi+8)
      }
      if(form===1&&['j4','zip','rush','extra'].includes(a))this.schedule(p,3,o.x,o.y,16,53,d,true);
      if(form===2&&a==='air2')this.schedule(p,3,o.x,o.y,10,48,d,true);
      if(a==='extra'&&!p.nine&&p.meter>=2){p.meter-=2;this.schedule(p,3,o.x,o.y,24,78,d,true);this.note(p,'双印 · 霆落')}
      if(a==='air3'&&crimsonArt(this,p,'stormEye'))o.mark=300
    }
  }
  if(source===p.kind&&p.kind===2&&!['echo','aidHit'].includes(a)&&Math.abs(p.x-o.x)<70&&++p.count%3===0)p.armor=1;
  if(source===3&&a==='shot'){
   this.events.push({p,kind:3,arc:true,x:o.x,y:o.y,wait:22,radius:36,dir:d})
  }
  if(source===3&&a==='shot'||a==='echo'&&p.bond==='03')o.mark=300;
  if(p.kind===3&&!p.ground&&!p.turned&&source===p.kind)p.canTurn=true;
  if(a==='j2'&&p.kind===0&&p.aspect===1)this.schedule(p,0,p.x,p.y,14,90,d,true);
  if(source===p.kind&&p.kind<2&&p.nine?.a===a&&p.a===a&&!bolt&&!armor&&!o.inv)moonImpact(this,p,o,d);
  if(a==='silkTrap'){applyState(o,'root',Math.max(o.states.root?.time||0,Math.round(39*controlScale(o))));o.vx=0;this.note(p,'丝阵 · 缚足')}
  if(a==='snow'&&!p.nine&&p.snow&&p.aspect!==2){p.snow--;this.schedule(p,1,p.x,p.y,10,107,d,true);if(p.bond==='13'&&o.mark)o.mark+=120}
  if(a==='palm'&&p.bonus){const bonus=awakenedDamage(p,skillDamage(a,paceDamage(this,35)));o.life=Math.max(0,o.life-bonus);p.bonus=0;o.damage+=bonus;p.sum+=bonus}
  if((a==='steam'||a==='cloud')&&!o.inv){o.vy=-8;o.ground=false;if(++o.lifts>=3){o.inv=60;o.vy=4;o.fall=true;o.stun=50}}
  if(a==='quake'&&p.bond==='23'&&o.mark)o.vx=-d*6;
  if(source===p.kind&&!armor)formStrike(this,p,o,a,d,bolt);
  if(a==='aidHit')o.vx=d*5;
  if(a==='thunder')o.mark=0;
  if(a==='duo')this.fx('ultimate',o.x,o.y,d,p.kind,bonds[p.bond][1],30)
 }
 partyTick(){
  for(let p of this.p){
   for(let k of ['fury','swap','assist','wallTime','mark','snowCD'])if(p[k])p[k]--;
   for(let k of ['fury','snowCD'])if(p.bench[k])p.bench[k]--;
   if(!this.p[1-p.i].stun&&!p.tagging&&!this.events.some(e=>e.p===p)){p.usedQ=p.usedE=false}
   if(p.i&&this.mode===1&&(!this.run||!p.enemy&&!p.crown&&this.run.d>=2)&&p.power===100&&!p.awake&&(p.chain>=2||!p.a)&&this.t%9===0)this.input(1,'wake',{u:this.rand()<.5});
   if(this.rows&&p.i&&this.mode===1&&this.t%[170,100,53,41,30][this.tier??2]===0&&!p.a&&!p.stun){
    if(p.bench.life&&!p.duoCD)this.input(1,'duo');
    else if(p.bench.life&&!p.swap&&p.life<p.bench.life-160)this.input(1,'tag');
    else if(!p.assist)this.input(1,'aid')
   }
  }
  this.shots=this.shots.filter(s=>!s.short||s.age<27)
 }
}

// 单人模式复用猫侠判定，关闭替补、队伍指令和队伍计分。
class Duel extends Squad{
 constructor(mode,kinds,flat){
   super(mode,kinds.map(k=>[k,k,k]),flat);this.rows=null;this.solo=true;this.reset()
 }
}

// 旧四人编号固定。新角色的图鉴、招式和资源共用同一份配置。
const roster=[];
function registerHero(h){
 const k=names.length;
 roster[k]=h;names.push(h.name);
 const [first,second,last,up,down,grab,shot,fin]=h.moves.split(' ');
 const a='art'+k,u='up'+k,b='down'+k,z='sky'+k;
 openers.push(a);specials.push(a,u,b);finishers.push(z);
 const kit={title:h.name+' · '+h.title,tip:h.tip,stride:h.step};
 h.chain.split(' ').forEach((title,i)=>{
   const [wind,damage,reach]=h.combo[i];
   kit['j'+(i+1)]=[wind,4,i===4?16:11,damage,i===4?31:27,reach,title]
 });
 kit.shot=[h.wind,1,21,27,12,0,shot];
 kit.second=[h.wind-2,5,15,h.damage[1],30,h.reach[1],second];
 kit.grab=[6,4,19,k===9?97:68,36,k===9?55:38,grab];
 kit.extra=[h.wind,7,21,h.damage[2],30,h.reach[2],last];
 kit.wheel=[4,3,2,31,18,h.reach[1]*.65,h.chain.split(' ')[2]+'·转'];
 kit.heel=[3,4,15,51,24,70,h.chain.split(' ')[3]+'·落'];
 styles.push(kit);arts.push([kit.second,kit.grab,h.tip,grab,'追击']);extraSkills.push(kit.extra);
 moves[a]=[h.wind,6,19,h.damage[0],28,h.reach[0],first];
 moves[u]=[7,7,18,74,30,94,up];moves[b]=[k===5||k===9?22:7,6,20,73,32,h.reach[1],down];
 moves[z]=[20,9,35,h.ult,66,h.range,fin];
 for(const r of equipped)r.push(h.book);
 for(let j=0;j<k;j++)bonds[''+j+k]=['同心','山河照影','双侠并肩出击',215,115]
}
Object.assign(moves,{needle:[0,1,0,18,11,0,'飞针'],shade:[0,1,0,21,13,0,'毒影'],hail:[0,1,0,19,12,0,'落晶'],phantom:[0,1,0,22,12,0,'残影'],snare:[0,1,0,25,17,0,'毒阵'],frostwall:[0,1,0,26,14,0,'冰墙']});
statesInfo.poison=['中毒','#bcf876'];
function roninRift(g,p,from,end,stage,wait){
 const d=Math.sign(end-from)||p.d;
 g.fields.push({heroField:'rift',fromSkill:true,kind:5,p,x:(from+end)/2,y:p.y,r:Math.abs(end-from)/2+18,wait,life:wait+3,age:0,d,stage})
}
const crimsonUlt={2:['','焚天神拳','熔狱山崩'],3:['','麒麟雷阵','瞬狱连闪'],0:['','百影噬月','长夜一线'],1:['','回雪千重','镜湖月落'],4:['','血月葬花','万刃轮舞'],6:['','修罗裂地','八方镇岳'],7:['','冰宫雪葬','天镜碎星'],8:['','万蛊噬心','十方影杀'],9:['','须弥崩山','千手伏魔']};
const crimsonNames={2:['赤九','焚天武神','熔岩霸体'],3:['雷千绝','九霄雷神','瞬狱雷影'],0:['夜无痕','残月逐影','墨羽穿云'],1:['白藏锋','流袖回雪','镜心听澜'],4:['绯月姬','血月妖姬','千刃魔舞'],6:['鬼铠丸','修罗鬼神','不动明王'],7:['雪见','冰雪女帝','极寒神女'],8:['夜叉绫','万毒罗刹','幽影夜叉'],9:['玄藏','斗战金刚','千手明王']};
function crimsonArt(g,p,id){return p.i===0&&g.trial?.has(id)}
function ironWave(g,p,x,r,wait){
 g.fields.push({p,kind:6,heroField:'fault',x:cap(x,14,g.width-14),y:p.y,d:p.d,r,wait,life:wait+5,age:0})
}
function ironStep(g,p,b){
 if(!b.u||!p.ground||!p.meter)return false;
 p.meter--;p.qi-=dashPrice(p);p.gasTick=0;p.dc=stride.length;if(!p.qi)p.empty=90;
 if(p.awake&&p.school===2){
   p.vx=0;p.plates=Math.min(3,p.plates+1);p.forge=0;
   ironWave(g,p,p.x,92,12);g.start(p,'j1');g.note(p,'镇岳 · 铸甲')
 }else{
   g.start(p,'rush');p.vx=p.d*12;
   if(p.awake)ironWave(g,p,p.x+154*p.d,72,14);
   g.note(p,'鬼突')
 }
 return true
}
function venom(p,o,n=1){
 const layers=Math.min(3,(o.states.poison?.layers||0)+n);
 applyState(o,'poison',180,5+layers*3,p);o.states.poison.layers=layers
}
function shadowStep(g,p,o,b){
 if(!b.u||!p.meter||!o.states.poison||Math.abs(o.x-p.x)>238||Math.abs(o.y-p.y)>74)return false;
 const d=Math.sign(o.x-p.x)||p.d,back=p.awake&&p.school===2&&o.x+35*d>=14&&o.x+35*d<=g.width-14;
 p.meter--;p.qi-=dashPrice(p);p.gasTick=0;if(!p.qi)p.empty=90;p.dc=stride.length;
 g.fx('dash',p.x,p.y,d,8,'',12);p.d=back?-d:d;p.x=cap(o.x-p.d*35,14,g.width-14);p.vx=0;p.veil=9;
 g.start(p,'rush');g.note(p,back?'影袭 · 背刺':'寻毒');return true
}
Object.assign(moves,{magma:[0,1,0,25,15,0,'地火'],groundVolt:[0,1,0,31,18,0,'走雷'],skyVolt:[0,1,0,24,13,0,'追雷']});
function stormField(g,p,key,x,y,r,wait,life,h){
 const tile=(g.tiles||[]).findIndex(([l,b,t,,on])=>on&&x>=l&&x<=b&&Math.abs(y-t)<4);
 g.fields.push({heroField:key,storm:true,p,kind:p.kind,aspect:p.aspect,fromSkill:true,d:p.d,x:cap(x,14,g.width-14),y,r,h,wait,age:0,life,tile,left:g.tiles?.[tile]?.[0],cast:p.nine})
}
function stormTick(g,e){
 if(e.heroField==='skyVolt')return true;
 if(e.tile>=0){
   const tile=g.tiles?.[e.tile];if(!tile?.[4])return false;
   e.x+=tile[0]-e.left;e.left=tile[0];e.y=tile[2]
 }
 if(e.heroField==='groundVolt'){
   if(e.cast.marked)return false;
   e.x+=e.d*10;
   if(e.x<14||e.x>g.width-14)return false;
   if(e.tile>=0){const [l,b]=g.tiles[e.tile];if(e.x<l||e.x>b)return false}
   if(g.tiles?.some(([l,b,t,type,on])=>on&&type==='rock'&&e.x>=l&&e.x<=b&&e.y>t))return false
 }
 return true
}
function elementMotion(g,p,o,f){
 const {row:r,stage:s,m}=p.nine,fire=p.kind===2,d=p.d,x=p.x,y=p.y,gap=Math.abs(o.x-x);
 const step=n=>d*cap((o.x-x)*d-35,0,n),jump=v=>{p.ground=false;p.vy=v;p.jumps=Math.max(p.jumps,1)};
 if(fire&&!r&&s===1&&(f===5||f===9)){p.hit=false;if(g.sound)g.sound('swish')}
 if(f===1){
   if(g.sound)g.sound(fire?'crush':'swish');
   if(fire){
     if(r===1){
       if(s===1)p.y=Math.max(62,y-cap(y-o.y,0,89));
       jump([-6,-3,-9][s])
     }
     if(r===2){
       if(!p.ground)p.vy=13;
       const n=s===2?2+p.meter:s===1?3:1;
       for(let j=0;j<n;j++){
         const dist=s===2?(j%2?-1:1)*(65+Math.floor(j/2)*69):71+62*j;
         stormField(g,p,'magma',x+d*dist,y,39,12+j*5,18+j*5,s===1?119:71)
       }
     }
     if(!s&&!r&&p.charge>=35)stormField(g,p,'magma',x+d*92,y,65,14,20,83);
     if(p.aspect===2&&(!s||s===2))p.armor=1
   }else{
     if(r===2&&!s)stormField(g,p,'groundVolt',x,y,17,6,37,33);
     if(r===1&&!s)jump(-5);
     if(s===1&&r!==2){
       const locked=!!o.mark&&gap<=405&&Math.abs(o.y-y)<148;
       const behind=o.x+d*35,cross=(!r||p.aspect===2)&&behind>=14&&behind<=g.width-14;
       if(locked||gap<=143&&Math.abs(o.y-y)<84){
         p.x=cap(cross?behind:o.x-d*36,14,g.width-14);
         if(locked&&r){p.y=Math.max(62,y-cap(y-o.y,0,113))}
         g.fx('dash',x,y,d,3,'',10);p.d=Math.sign(o.x-p.x)||d;p.veil=3;
         if(p.aspect===2)g.schedule(p,3,x,y,10,91,d,true)
       }
       if(r)jump(-3)
     }
     if(s===2&&r===2)for(let j=-1;j<=1;j++)stormField(g,p,'skyVolt',x+j*117,y,49,17+5*Math.abs(j),28,151);
     if(s===2&&r===1)jump(10)
   }
 }
 if(f>m[1]||r===2)return 0;
 if(fire)return step(!s&&!r?(p.charge>=20?23:p.charge>=10?17:12):s===1&&r?17:8);
 if(!s&&!r)return step(24);
 return s===2&&!r?step(15):0
}
function elementStrike(g,p,o,d){
 const {row:r,stage:s}=p.nine,fire=p.kind===2;
 o.fall=false;o.rebound=0;
 if(r===1){
   o.vx=d*(s===2?3:1);o.vy=!s?-9:s===1?-4:fire?-12-p.meter:14;o.ground=false;
   if(!s||s===2&&fire)o.lifts++;
   if(s===2&&!fire)o.fall=true
 }else if(!r){
   o.vx=d*(s===2?(fire?14+p.meter*2:13):.65);
   if(s===2){o.ground=false;o.vy=-4;if(fire&&!o.bounced)o.rebound=3}
 }else{
   o.vx=0;
   if(fire&&s){o.vy=s===1?-7:-9;o.ground=false;o.lifts++}
   if(!fire&&s)bindRoot(o,s===1?34:52)
 }
 if(fire){
   if(p.aspect===1)applyState(o,'burning',180,9,p);
   if(s===2&&p.meter){
     const n=p.meter;p.meter=0;
     if(!r)g.schedule(p,2,o.x+d*61,o.y,13,56+n*15,d,true);
     if(n===3&&crimsonArt(g,p,'cinder'))p.meter=1;
     g.note(p,'爆炉 ×'+n)
   }
 }else{
   if(!s&&!p.nine.marked){p.nine.marked=true;o.mark=300;p.meter=Math.min(3,p.meter+1)}
   if(s===2&&r!==2&&o.mark){
     const n=Math.min(2,p.meter);o.mark=0;p.meter-=n;
     for(let j=0;j<n;j++)stormField(g,p,'skyVolt',o.x+d*(j+1)*26,o.y,79,11+j*8,17+j*8,142);
     if(n)g.note(p,'引雷 ×'+n)
   }
 }
}
function elementStride(g,p,o,b){
 const fire=p.kind===2,gap=Math.abs(o.x-p.x),d=Math.sign(o.x-p.x)||p.d;
 if(!b.u||!p.meter||!p.ground||p.evaded||Math.abs(o.y-p.y)>(fire?64:112))return false;
 if(fire?gap>222:!o.mark||gap>405)return false;
 const mode=p.awake?p.school:0;
 p.meter--;p.qi-=dashPrice(p);p.gasTick=0;if(!p.qi)p.empty=90;p.dc=24;p.evaded=true;
 p.vx=0;p.d=d;
 if(fire){
   if(mode===2)p.armor=1;
   g.start(p,'rush');g.note(p,'踏炉')
 }else{
   const cross=mode===2&&o.x+36*d>=14&&o.x+36*d<=g.width-14;
   const x=cap(o.x+(cross?d:-d)*36,14,g.width-14);
   for(let j=0;j<5;j++)p.trail.push({x:p.x+(x-p.x)*j/5,y:p.y,d,t:13-j,a:'zip',f:5});
   g.fx('dash',p.x,p.y,d,3,'',14);p.x=x;p.d=cross?-d:d;o.mark=0;
   if(!o.ground&&o.y<p.y-20){p.y=o.y;p.ground=false;p.jumps=1}
   g.start(p,'rush');g.note(p,cross?'闪雷 · 背袭':'闪雷 · 追标')
 }
 p.elementStep=true;return true
}
Object.assign(moves,{shadowBurst:[0,1,0,31,15,0,'影爆'],silkTrap:[0,1,0,24,16,0,'丝扣'],mirrorSilk:[0,1,0,26,14,0,'镜袖']});
function moonField(g,p,moon,x,y,r,wait,life,h=79){
 g.fields.push({p,kind:p.kind,moon,heroField:moon,fromSkill:true,x:cap(x,14,g.width-14),y,r,h,d:p.d,wait,life,age:0})
}
function moonMotion(g,p,o,f,k){
 const {row:r,stage:s,m}=p.nine,d=p.d,x=p.x,y=p.y,gap=Math.abs(o.x-x);
 const step=(n,dist)=>d*cap((o.x-x)*d-dist,0,n);
 const shadow=()=>g.fields.filter(e=>e.p===p&&e.moon==='shadow');
 const clamp=v=>cap(v,14,g.width-14);
 const leap=v=>{p.ground=false;p.jumps=Math.max(1,p.jumps);p.vy=v};
 if(!p.kind&&r===2&&!s&&f===-4)p.veil=7;
 if(f===1){
   const reach=p.aspect===2?295:195;
   if(!p.kind){
     const prior=shadow();
     if(!s){
       if(prior.length>=2)g.fields.splice(g.fields.indexOf(prior[0]),1);
       moonField(g,p,'shadow',x,y,64,0,390);
       if(!r||r===2){
         const dest=o.x+d*36;
         if(gap<=reach&&Math.abs(o.y-y)<84&&dest>=14&&dest<=g.width-14){
           p.x=dest;p.d=-d;p.nine.cross=true
         }else p.x=clamp(x+step(r?72:113,34));
       }else leap(-6)
     }else if(s===1){
       const last=prior.at(-1);
       if(r===2&&last){
         p.x=clamp(last.x);p.y=last.y;p.ground=false;p.vy=0;
         last.x=x;last.y=y;last.d=d;g.note(p,'换影')
       }else if(r===1){
         p.x=clamp(x+step(reach,34));p.y=Math.max(61,y-cap(y-o.y,0,98));leap(-3)
       }else{
         const dest=o.x+d*34;
         if(gap<=reach&&Math.abs(o.y-y)<92&&dest>=14&&dest<=g.width-14){p.x=dest;p.nine.cross=true}
         else p.x=clamp(x+step(134,34));
         if(!r)moonField(g,p,'shadowBurst',x,y,103,8,14)
       }
       p.d=Math.sign(o.x-p.x)||d
     }else if(r===2){
       for(const e of prior)Object.assign(e,{moon:'shadowBurst',heroField:'shadowBurst',age:0,wait:7,life:13,r:132,h:114})
     }else if(r===1){leap(-5);g.schedule(p,0,x,y,8,118,-d,true)}
     else{for(const side of [-1,1])g.schedule(p,0,x+side*45,y,side>0?8:15,97,side,true)}
     if(p.aspect===1&&s<2)for(const e of shadow())g.schedule(p,0,e.x,e.y,10,87,e.d,true);
     if(p.aspect===2&&!s)g.schedule(p,0,x+d*162,y,7,94,d,true);
     if(p.x!==x){g.fx('dash',x,y,d,0,'',11);p.veil=3}
   }else{
     if(r===1){
       if(!s)leap(-5);
       if(s===1){p.y=Math.max(62,y-cap(y-o.y,0,88));leap(-2)}
       if(s===2){leap(10);for(const j of [-1,0,1])moonField(g,p,'mirrorSilk',x+j*98,y+38,53,11+3*j,20,145)}
     }
     if(r===2){
       const aim=clamp(x+d*Math.min(gap,m[5]));
       if(s<2)moonField(g,p,'silkTrap',aim,y,s?78:53,s?17:24,119,54);
       else for(const j of [-1,0,1])moonField(g,p,'silkTrap',x+j*119,y,64,16+8*Math.abs(j),147,68);
       if(!s){
         p.x=clamp(x-d*(p.aspect===2?93:47));
         if(p.aspect===2){p.veil=7;moonField(g,p,'mirrorSilk',x,y,117,10,16)}
       }
     }
     if(!r&&s===1&&p.nine.borrow&&gap<=m[5]+125){p.x=clamp(x+step(135,55));g.fx('dash',x,y,d,1,'',10)}
   }
 }
 if(f>m[1])return 0;
 if(!p.kind)return r===1?step(9,31):!r&&s===2?step(15,30):0;
 if(r===1&&s===1&&f>0){p.vy=-.5;return (Number(!!k.r)-Number(!!k.l))*4}
 return !r&&!s?step(6,87):0
}
function moonImpact(g,p,o,d){
 const {row:r,stage:s}=p.nine;
 o.rebound=0;o.fall=false;
 if(!p.kind){
   if(p.nine.cross){p.meter=Math.min(3,p.meter+1);p.guard=Math.min(100,p.guard+5);g.note(p,'背袭 · 积影')}
   if(!r)o.vx=d*(s===2?10:1);
   if(r===2){o.vx=s===2?0:d*.35;if(s===2)applyState(o,'weak',95)}
 }else{
   if(r===2){bindRoot(o,s===2?46:20);o.vx=0;o.vy=0}
   if(!r&&s===2){o.vx=d*16;o.vy=-3;o.ground=false}
   if(!r&&s<2||p.aspect===1&&r===1&&s<2){
     o.vx=cap((p.x+d*50-o.x)*(s===1?.23:.12),-38,38);o.vy=0;
     if(!s)p.snow=Math.min(2,p.snow+1)
   }
 }
 if(r===1){
   o.ground=false;o.vx=d*.7;o.vy=[-9,-3,p.kind?13:-10][s];
   if(!s)o.lifts++;if(s===2&&p.kind)o.fall=true
 }
}
function twinStride(g,p,o,b){
 const silk=p.kind===1,stock=silk?'snow':'meter',gap=Math.abs(o.x-p.x);
 if(!b.u||!p.ground||!p[stock]||p.evaded||Math.abs(o.y-p.y)>74)return false;
 const d=Math.sign(o.x-p.x)||p.d,form=p.awake?p.school:0;
 const retreat=silk&&form===2;
 if(!retreat&&gap>(!silk&&form===2?338:silk?205:246))return false;
 const cross=!silk&&form!==2&&o.x+d*36>=14&&o.x+d*36<=g.width-14;
 const dest=retreat?cap(p.x-d*106,14,g.width-14):cap(o.x+(cross?d:-d)*(silk?62:36),14,g.width-14);
 if(retreat&&Math.abs(dest-p.x)<18)return false;
 p[stock]--;p.qi-=dashPrice(p);p.gasTick=0;if(!p.qi)p.empty=90;p.dc=22;p.evaded=true;
 const from=p.x;
 for(let j=0;j<4;j++)p.trail.push({x:from+(dest-from)*j/4,y:p.y,d,t:11-j,a:'rush',f:4});
 if(retreat||form===1&&!silk)g.schedule(p,p.kind,from,p.y,12,64,d,true);
 p.x=dest;p.vx=0;p.d=Math.sign(o.x-p.x)||d;
 g.start(p,retreat?'shot':'rush');p.twinStep=true;
 g.note(p,retreat?'镜退 · 雪轮':silk?'流袖 · 近身':cross?'逐影 · 背袭':'墨羽 · 正袭');return true
}
function vaultPalm(g,p,o,b){
 if(!b.u||!p.ground||!p.meter||p.evaded||Math.abs(o.y-p.y)>80)return false;
 p.meter--;p.qi-=dashPrice(p);p.gasTick=0;if(!p.qi)p.empty=90;
 p.dc=24;p.evaded=true;p.vx=0;p.d=Math.sign(o.x-p.x)||p.d;
 g.start(p,'rush');p.vault=true;
 g.fx('dash',p.x,p.y,p.d,9,'',14);g.note(p,'缩地掌 · 一印');return true
}
function heroStart(g,p,o,a){
 p.vault=false;
 if(crimsonNames[p.kind])p.aspect=p.boost?(p.school||1):0;
 if(p.kind===5){p.bladeForm=p.boost?(p.school||1):0;p.iaiFollow=false;p.windLink=false;p.drawOrigin=p.x}
 const k=p.kind;p.channel=0;p.cut=null;p.iai=false;p.returnCut=false;p.nearMiss=false;
 if(a===openers[k])p.charge=0;
 if(a==='down'+k){
   if(k===6||k===9){p.stance=!p.stance;g.note(p,k===6?(p.stance?'守势':'攻势'):(p.stance?'柔劲':'刚劲'))}
   if(k===5||k===9)p.channel=1;
   if(k===8)p.veil=22
 }
 if(k===6&&!nineBooks[k]&&a==='extra'&&p.ground){p.vy=-4.4;p.ground=false}
 if(k===7&&p.aspect===2&&a==='extra'&&o.rime)g.note(p,'天镜 · 碎晶');
 if(k===7&&!nineBooks[k]&&a==='second'&&p.ground){p.vy=-4;p.ground=false}
 
 if(a==='up'+k){p.vy=-7;p.ground=false;p.jumps=1}
 if(a===finishers[k])p.inv=9
}
function palmNineMotion(g,p,o,f){
 const {row:r,stage:s,m,spend}=p.nine,d=p.d;
 const gap=(o.x-p.x)*d,step=n=>d*cap(gap-34,0,n);
 if(!s&&r===2&&f>=0)p.channel=0;
 if(!r&&s===1&&(f===5||f===9)){p.hit=false;if(g.sound)g.sound('swish')}
 if(f===1){
   if(g.sound)g.sound('hero9');
   if(r===1&&s===0){p.vy=-4;p.ground=false;p.jumps=1}
   if(r===1&&s===1){p.ground=false;p.vy=-4;p.y=Math.max(62,p.y-cap(p.y-o.y,0,68))}
   if(s===2&&r===2){
     if(!p.ground)p.vy=14;
     for(const side of [-1,1])for(let i=1;i<=2;i++){
       const x=p.x+side*(m[5]+(i-1)*88);
       if(x>10&&x<g.width-10)g.fields.push({heroField:'quakePalm',kind:9,p,x,y:p.y,r:51+spend*4,wait:i*7,life:i*7+5,age:0,d:side,fromSkill:true})
     }
   }
 }
 if(f>m[1])return 0;
 if(!r&&!s){
   if(f<=1)p.trail.push({x:p.x,y:p.y,t:7,d,a:p.a,f:p.f});
   return step(f<=1?(p.aspect===1?31:26):12)
 }
 if(r===1)return step(s===1?16:9);
 if(s===1)return step(r===2?5:9);
 return r===0?step(7):0
}
function palmNineHit(g,p,o,d){
 const {row:r,stage:s,spend:n}=p.nine;
 const echo=(x,y,wait)=>g.fields.push({heroField:'echoPalm',kind:9,p,x:cap(x,14,g.width-14),y,r:46,wait,life:wait+4,age:0,d,fromSkill:true});
 o.fall=false;
 if(!s){
   sealGain(g,p,1);
   if(r===2){o.vx=cap((p.x+d*34-o.x)*.24,-54,54);o.vy=0;if(p.stance)p.guard=Math.min(100,p.guard+10)}
   if(!r)o.vx=p.stance?-d:d*.4
 }
 if(r===1&&s<2){
   o.ground=false;o.vy=s?-4:-9;o.vx=d*.5;
   if(!s)o.lifts++;
   else{p.vy=-3;o.toss=5;o.x=cap(p.x+d*35,14,g.width-14)}
 }
 if(s===1&&!r){o.vx=d*.25;o.vy=0;if(!p.nine.gained){sealGain(g,p,1);p.nine.gained=true}}
 if(monkGrab(p,p.a)){
   o.toss=r===1?6:9;o.ground=false;o.vx=o.vy=0;p.cancel=0;
   if(s===1)sealGain(g,p,crimsonArt(g,p,'holdFast')?2:1)
 }
 if(s===2){
   p.meter=Math.max(0,p.meter-n);
   if(!r){o.vx=d*(15+n*2);o.vy=-4;o.ground=false;if(!o.bounced)o.rebound=2}
   if(r===1)o.vy=0;
   if(r===2){o.ground=false;o.vy=-7-n;o.vx=d*3;o.lifts++}
   if(n===3&&crimsonArt(g,p,'bell'))sealGain(g,p,1);
   g.freeze=Math.max(g.freeze,6);g.shake=6
 }
 if(p.aspect===2&&!p.nine.echo&&!(r===1&&s===1)&&!monkGrab(p,p.a)){
   p.nine.echo=true;echo(o.x,o.y,12)
 }
}
function mistMotion(g,p,o,f){
 const {row:r,stage:s,aim,m}=p.nine,k=p.kind,d=p.d,ice=k===7;
 const clamp=x=>cap(x,14,g.width-14),gap=Math.abs(o.x-p.x);
 function field(heroField,x,y,r,wait,life,extra={}){
   g.fields.push({p,kind:k,aspect:p.aspect,heroField,x:clamp(x),y,r,wait,life,age:0,d,mist:true,fromSkill:true,...extra})
 }
 if(f===1){
   if(g.sound)g.sound('hero'+k);
   const x=p.x,y=p.y;
   if(ice){
     if(r===1&&s===1){
       field('frostwall',x,y,33,15,64);
       if(o.rime&&gap<335&&Math.abs(o.y-y)<142){p.x=clamp(o.x-d*47);p.y=Math.max(65,y-cap(y-o.y,0,93));p.veil=4}
       p.vy=-3;p.ground=false
     }
     if(r===1&&s===2)for(const j of [-1,0,1])field('hail',aim+j*68,y,36,12+4*(j+1),26);
     if(r===2&&!s)field('mistIce',x+d*94,y,65,20,77,{zone:true});
     if(r===2&&s===1)field('frostwall',aim,y,58,23,110+(crimsonArt(g,p,'mirrorWall')?60:0));
     if(r===2&&s===2)field('mistIce',x,y,m[5],12,133,{zone:true});
     if(!r&&s===1||p.aspect===1&&!s)field('frostwall',x+d*(s?151:75),y,39,16,79);
     if(p.aspect===2&&s===1)field('frostwall',x-d*54,y,35,19,77)
   }else{
     if(r===1&&s!==1){
       p.ground=false;p.vy=s?-3:-6;p.jumps=Math.max(1,p.jumps);
       const group={hit:false},n=s?4:2;
       for(let j=-n;j<=n;j++)field('needle',x+d*25,y-35,9,0,32,{needle:true,group,dy:j*2.2+(s?2:0)})
     }
     if((!r||r===1)&&s===1){
       field('shade',x,y,56,11,17);
       const behind=o.x+d*36;
       if(gap<(r?265:179)&&Math.abs(y-o.y)<105){
         if(behind>=14&&behind<=g.width-14){p.x=behind;p.d=-d}else p.x=clamp(o.x-d*34);
         p.veil=5;
         if(r){p.ground=false;p.y=Math.max(65,y-cap(y-o.y,0,76));p.vy=-2}
       }
     }
     if(r===2&&!s){field('snare',x,y,69,16,101,{clone:true});p.x=clamp(x-d*cap(105-gap,24,69));p.veil=7}
     if(r===2&&s===1)field('snare',aim,y,75,18,81);
     if(r===2&&s===2)field('snare',x,y,m[5],9,127,{zone:true});
     if(p.aspect===2&&s!==1)field('shade',aim,y,66,12,20)
   }
 }
 if(f>m[1])return 0;
 if(!r&&!s&&f>=-3)return d*Math.min(ice?5:13,Math.max(0,gap-36));
 if(!ice&&r===1&&s===1&&f>1)p.vy=-.5;
 return 0
}
function mistImpact(p,o,d){
 const {row:r,stage:s}=p.nine;
 if(p.kind===7){
   if(r===1&&!s){o.vy=-8;o.ground=false;o.fall=false;o.lifts++}
   if(o.ice)o.vx=o.vy=0;
   if(r===1&&s===2&&!o.ice){o.vy=10;o.fall=true}
 }else{
   if(r===2&&s===1){o.vx=cap((p.x-o.x)*.24,-16,16);o.vy=0;bindRoot(o,24)}
   if(s===1&&r!==2){o.vx=d;o.vy=r?-4:-2}
   if(s===2&&!r)applyState(o,'seal',120)
 }
 if(s===2)p.meter=0
}
function twinMotion(g,p,o,f){
 const {row:r,stage:s,m}=p.nine,d=p.d,moon=p.kind===4;
 const gap=Math.abs(o.x-p.x),step=n=>d*Math.min(n,Math.max(0,gap-33));
 const jump=v=>{p.ground=false;p.vy=v;p.jumps=Math.max(p.jumps,1)};
 if(f<1){
   if(moon&&r===2&&!s&&f===-3)p.veil=4;
   if(!moon&&r===1&&s===2&&f===-6&&p.ground)jump(-7);
   if(!moon&&!r&&!s&&f>=-5)return step(13);
   if(moon&&r===1&&s===1&&!p.ground)p.vy=-.45;
   return 0
 }
 if(f===1){
   if(g.sound)g.sound('hero'+p.kind);
   if(moon){
     if((r===2&&!s||!r&&s===1)&&gap<=159&&Math.abs(p.y-o.y)<87){
       const x=o.x+d*37;
       if(x>=14&&x<=g.width-14){
         g.fx('dash',p.x,p.y,d,4,'',10);p.x=x;p.d=-d
       }
     }
     if(r===1){
       if(s===1)p.y=Math.max(65,p.y-cap(p.y-o.y,0,64));
       jump([-6,-1,12][s])
     }
     if(p.aspect===2||!r&&!s||r===1&&s===1||!r&&s===2)
       bloodEcho(g,p,p.x+p.d*Math.min(62,m[5]/2),p.y,-p.d,9,59);
     if(p.aspect===1&&s===2&&o.states.bleeding)p.meter=Math.min(3,p.meter+1)
   }else{
     if(r===1)jump([-3,-7,15][s]);
     if(r===2&&!p.ground)p.vy=13;
     if(r===2&&s!==1||!r&&!s&&p.charge>=25||p.aspect===1&&s===2){
       const dir=r===2&&s===2?1:d;
       ironWave(g,p,p.x+dir*(m[5]+36),72,13);
       if(r===2&&s===2||p.aspect===2||!r&&crimsonArt(g,p,'riftBack'))ironWave(g,p,p.x-dir*(m[5]+36),72,13)
     }
   }
 }
 if(f>m[1])return 0;
 if(moon&&r===1&&s===1)p.vy=-.5;
 if(r===2)return !s&&moon&&f>1?step(9):0;
 return step(moon?(r===1?11:s===2?16:10):r===1?8:s===2?10:5)
}
function twinImpact(g,p,o,d){
 const {row:r,stage:s}=p.nine,moon=p.kind===4;
 const lift=(x,y)=>{o.vx=d*x;o.vy=y;o.ground=false;o.fall=false};
 if(moon){
   if(r===1){
     lift(1,[-8,-3,14][s]);if(!s)o.lifts++;
     if(s===2)o.fall=true
   }else if(r===2){
     o.vx=s===1?cap((p.x-o.x)*.22,-13,13):s===2?d*6:0;
     if(s===2){lift(3,-6);o.lifts++}
   }else if(s!==2)o.vx=d*1.3;
   if(p.aspect===1&&!s&&o.states.bleeding)o.states.bleeding.petals=Math.min(3,o.states.bleeding.petals+1)
 }else{
   if(!r){
     if(s===2){lift(20,-4);if(!o.bounced)o.rebound=2}
     else o.vx=d*(s?4:2)
   }else if(r===1){
     lift(2,[-10,-6,16][s]);if(s===2)o.fall=true;else if(!s)o.lifts++
   }else{
     o.vx=s===1?-d*3:d*2;o.vy=0;
     if(s===1){o.fall=false;applyState(o,'weak',90)}
     if(s===2){lift(4,-9);o.lifts++}
   }
 }
 if(s===2)p.meter=0
}
function heroMotion(g,p,o,speed){
 const k=p.kind,a=p.a;
 if(!a)return speed*roster[k].pace;
 const f=p.f-activeMove(p)[0];
 if(p.nine&&k===9)return palmNineMotion(g,p,o,f);
 if(p.nine&&(k===7||k===8))return mistMotion(g,p,o,f);
 if(p.nine&&(k===4||k===6))return twinMotion(g,p,o,f);
 if(p.nine?.row)return nineMotion(g,p,o,f);
 const plant=(heroField,x,r,wait,life)=>g.fields.push({heroField,aspect:p.aspect,fromSkill:characterSkill(a),x:cap(x,15,g.width-15),y:p.y,wait,r,life:life+(heroField==='frostwall'&&crimsonArt(g,p,'mirrorWall')?60:0),p,d:p.d,kind:k,age:0});
 if(a==='down'+k&&f>=0)p.channel=0;
 if(f===1){
   if(g.sound&&(/^(j[1-5]|art|up|down|sky|extra|second|grab|shot)/.test(a)))g.sound('hero'+k);
   if(k===4&&p.aspect===2&&['j2','j4','art4','extra'].includes(a))bloodEcho(g,p,p.x+p.d*68,p.y,-p.d,10,58);
   if(k===6&&p.aspect===1&&['second','up6'].includes(a))plant('fault',p.x+p.d*148,67,13,19);
   if(k===4&&p.boost&&a==='second')bloodEcho(g,p,p.x-p.d*62,p.y,p.d,16,98);
   if(k===4&&a===openers[k]){
     plant('phantom',p.x+p.d*46,76,12,21);p.veil=5;
     if(Math.abs(o.x-p.x)<(p.boost?190:132)){p.x=cap(o.x+p.d*34,14,g.width-14);p.d=Math.sign(o.x-p.x)||-p.d}
   }
   if(k===6){
     if(a==='extra')p.vy=14;
     const slam=a==='art6'&&p.charge>=25;
     if(slam||a==='extra'&&(p.meter===3||p.boost)||a==='j5'&&p.boost){
       if(p.aspect===2||slam&&crimsonArt(g,p,'riftBack'))plant('fault',p.x-p.d*91,83,14,20);
       const r=slam?73:86;
       plant('fault',p.x+p.d*((slam?183:106)+(p.boost?24:0)),r,15,21);
       g.fields.at(-1).y=p.y+(a==='extra'?Math.min(16,310-p.y):0)
     }
   }
   if(k===7&&p.aspect===1&&a==='second')plant('frostwall',p.x-p.d*72,36,17,84);
   if(k===7&&p.aspect===2&&a==='art7')plant('frostwall',p.x+p.d*162,30,10,29);
   if(k===7&&a==='second')plant('frostwall',p.x+p.d*83,41,14,95);
   if(k===7&&a==='down7')plant('frostwall',p.x+p.d*28,41,18,78);
   if(k===8&&p.aspect===1&&a===openers[k])plant('snare',p.x+p.d*201,61,24,112);
   if(k===8&&p.aspect===2&&a==='second'&&Math.abs(o.x-p.x)<182&&Math.abs(o.y-p.y)<70){
     const x=o.x+p.d*32;
     if(x>=14&&x<=g.width-14){g.fx('dash',p.x,p.y,p.d,8,'',12);p.x=x;p.d*=-1;p.veil=8}
   }
   if(k===8&&a===openers[k])plant('snare',p.x+p.d*91,76,17,144);
   if(k===8&&a==='down8'){p.x=cap(p.x-p.d*94,14,g.width-14);plant('snare',p.x+p.d*94,56,4,85)}
   if(k===5&&[openers[k],'second','extra','down5'].includes(a)&&(a!=='down5'||p.returnCut)){
     p.iai=a===openers[5]&&p.charge>=18&&p.charge<=26;
     if(p.iai){p.meter=Math.min(3,p.meter+1);g.note(p,'一闪 · 正时')}

     const stage=a==='second'||a==='down5'?1:a==='extra'?2:0;
     const from=p.x,dir=manual(g,p)?p.d:Math.sign(o.x-from)||p.d,gap=Math.abs(o.x-from);
     const still=p.bladeForm===2&&!p.returnCut;
     const max=(p.returnCut?300:[218+p.charge+16*p.meter,248,291][stage])+(p.boost?48:0),end=cap(from+dir*Math.min(max,gap+[72,91,106][stage]),14,g.width-14);
     const limit=still?cap(from+dir*([183+p.charge*2,148,290][stage]),14,g.width-14):end;
     p.cut={from,end:limit,dir,stage,still};p.d=dir;p.vx=0;
     if(still){
       if(stage===1){p.y=Math.max(64,p.y-12);p.vy=-3;p.ground=false}
       if(stage===2||p.iai)roninRift(g,p,limit,from,stage,18);
       return 0
     }
     // 出刀瞬间沿整条路径判定一次，在终点收刀，下一段重新朝向对手。
     for(let j=1;j<=4;j++)p.trail.push({x:from+(end-from)*j/5,y:p.y,t:11-j,d:dir,a,f:p.f});
     p.x=end;p.veil=p.iai||p.returnCut?6:3;
     if(p.iai||p.returnCut||p.boost||stage===2&&p.meter===3||stage===0&&p.i===0&&g.trial?.has('iaiMirror')){
       const lo=Math.min(from,end)-18,hi=Math.max(from,end)+18;
       g.fields.push({heroField:'rift',fromSkill:true,kind:5,p,x:(lo+hi)/2,y:p.y,r:(hi-lo)/2,wait:p.bladeForm===1?9:14,life:17,age:0,d:dir,stage})
     }
   }
   if(k===4&&a==='second')plant('phantom',p.x+p.d*68,86,9,16);
   if(k===9&&a==='extra')p.vy=12
   if(k===9&&a==='extra'&&p.aspect===1)plant('quakePalm',p.x+p.d*88,84,12,17);
   if(k===9&&a==='low')plant('quakePalm',p.x+p.d*116,46,8,12)
 }
 if(k===6&&a==='extra'&&f>=-5&&f<=2)speed=p.d*Math.min(11,Math.max(0,(o.x-p.x)*p.d-48));
 if(k===7&&f>=-3&&f<=5){
   if(a==='art7')speed=p.d*Math.min(p.boost?18:13,Math.max(0,(o.x-p.x)*p.d-42));
   if(a==='down7'&&f>0)speed=-p.d*15;
   if(a==='second'&&f>0)speed=-p.d*5;
   if(a==='extra')speed=p.d*Math.min(14,Math.max(0,(o.x-p.x)*p.d-46));
   if(Math.abs(speed)>6)p.trail.push({x:p.x,y:p.y,t:6,d:p.d,a,f:p.f})
 }
 if(k===9&&p.ground){
   const gap=(o.x-p.x)*p.d,step=(distance,limit)=>p.d*cap(gap-distance,0,limit);
   if(a==='rush'&&p.vault&&f<=4){
     if(f<=1)p.trail.push({x:p.x,y:p.y,t:7,d:p.d,a,f:p.f});
     return step(36,f<=1?46:24)
   }
   if(a==='art9'&&f>=-5&&f<=5)return step(40,p.aspect===1?24:19);
   if(a==='second'&&f>=-4&&f<1)return step(33,14);
   if(a==='grab'&&f>=-3&&f<1)return step(30,p.stance?10:6);
   if(/^j[1-5]$/.test(a)&&f>=-3&&f<=1&&Math.abs(o.y-p.y)<55){
     const n=+a[1]-1;
     return step(35,[7,6,8,9,11][n]+(p.aspect===1?3:0))
   }
 }
 if(k===5&&/^j[1-5]$/.test(a)){
   const n=Number(a[1])-1;
   const stop=cap((o.x-p.x)*p.d-29,0,16);
   if(f===0&&p.bladeForm===1&&n===3)roninRift(g,p,p.x,p.x+70*p.d,0,10);
   if(f<0&&f>=-3)return p.d*(p.bladeForm===2?[-1,0,-2,0,-3]:[-1,0,-1,1,-2])[n];
   if(f>=0&&f<=2)return p.d*Math.min(stop,(p.bladeForm===2?[3,3,4,4,10]:[6,4,6,8,14])[n]);
 }
 if(k===5&&p.cut){
   if(f===5&&!manual(g,p))p.d=Math.sign(o.x-p.x)||p.d;
   return 0
 }
 if(f>0&&f<=5){
   if(a===openers[k]&&k===6)speed=p.d*Math.min(15,Math.max(0,(o.x-p.x)*p.d-35));
   if(a==='extra'&&(k===4||k===9))speed=p.d*Math.min(20,Math.max(0,(o.x-p.x)*p.d-30))
 }
 return speed
}
function heroDamage(p,o,a,dam){
 const k=p.kind;
 if(k===4&&moonDirect(a)){
   const n=o.states.bleeding?.petals||0;
   if(a==='extra'&&p.nine?.row!==1&&o.states.bleeding)dam+=24+12*Math.max(0,n-1);
   if(a==='sky4'&&p.boost)dam+=42+14*n;
   if(p.fury)dam=Math.floor(dam*1.15)
 }
 if(k===5&&a===openers[5])dam+=p.meter*5+(p.iai?19:0);
 if(k===5&&a==='down5'&&p.returnCut)dam+=16;
 if(k===5&&a==='sky5'&&p.boost)dam+=46+p.meter*14;
 if(k===9&&a==='extra')dam+=(p.nine?.spend??Math.min(p.meter,3))*14;
 if(k===9&&!p.stance&&p.nine?.a===a)dam+=4;
 if(k===8&&o.states.poison){
   const v=o.states.poison;
   if(a==='extra'&&!p.nine?.row)dam+=Math.ceil(v.dot*(v.time<v.interval?0:1+Math.floor((v.time-v.interval)/60))*.75);
   if(a==='j5'&&p.aspect===1)dam+=v.layers*10
 }
 if(k===7&&a==='extra'&&!p.nine?.row&&o.ice)dam+=o.rime*16;
 if(k===7&&p.aspect===2&&o.rime&&['j5','low','extra'].includes(a))dam+=o.rime*11;
 if(k===7&&a==='extra'&&o.states.cold)dam+=14;
 if(k===7&&['low','j5'].includes(a)&&o.ice&&o.rime)dam+=16*o.rime;
 if(k!==9&&a==='extra')dam+=p.meter*[11,12,12,11,10,13][k-4];
 if(a===openers[k]&&roster[k].hold)dam+=Math.floor(p.charge*.8);
 if(k===6&&!p.stance&&/^j/.test(a))dam+=4;
 if(k===9&&!p.stance&&a==='grab')dam+=12;
 return dam
}
function heroImpact(g,p,o,a,d,bolt,shattered=false){
 const k=p.kind;
 if(k===6){
   if(!p.nine&&a==='second'){o.vx=-d*1.5;o.vy=-6;o.ground=false;o.lifts++}
   if(a==='fault'){o.vy=-5;o.ground=false;o.fall=true}
   if(['j5','art6','extra','fault'].includes(a)){
     g.freeze=Math.max(g.freeze,a==='fault'?4:a==='extra'||a==='art6'&&p.charge>=25?10:7);
     g.shake=Math.max(g.shake,a==='fault'?4:7);
     if(g.sound)g.sound('oniSteel')
   }
 }
 if(k===9){monkImpact(g,p,o,a,d,bolt);return}
 if(!bolt?.empowered&&['shot','second','grab','j3','j5',openers[k],'up'+k,'down'+k].includes(a))p.meter=Math.min(3,p.meter+(p.awake?2:1));
 if(a==='up'+k){o.vy=-8;o.ground=false;o.lifts++}
 if(a==='second'&&k===8)o.vx=-d*10;
 if(k===5){
   if(a==='sky5'&&p.boost)p.meter=0;
   if(a==='j2')o.vx=-d*1.3;
   if(a==='j4'){o.vx=d*.75;if(p.bladeForm===2){o.vy=-4;o.ground=false}}
   if(a==='j5'&&p.bladeForm===2&&!o.bounced){o.vx=16*d;o.rebound=2;o.vy=-3;o.ground=false}
   if(a==='second'&&p.bladeForm===2){o.vx=-d*4;o.vy=-9;o.lifts++}
   if(a==='second'&&p.bladeForm===1){o.vx=-d*2;o.stun=Math.max(o.stun,34)}
   if(a==='art5'&&p.bladeForm===2){o.vx=d*2;if(p.charge>=18)applyState(o,'weak',90)}
   if(p.iaiFollow&&a===p.a&&p.i===0&&g.trial?.has('iaiWind')){o.vy=-8;o.ground=false;o.lifts++;p.windLink=true}
 }
 if(k===4&&a==='second')o.vx=-d*8;
 if((k===4||k===9)&&['lift','low'].includes(a))p.meter=Math.min(3,p.meter+1);
 if(k===7&&a==='j3'&&crimsonArt(g,p,'hoar'))snowMark(o,1);
 if(k===8&&a==='j3'&&crimsonArt(g,p,'fang'))venom(p,o);
 if(k===7&&p.aspect===1&&['j1','j4'].includes(a))snowMark(o,1);
 if(k===7&&p.aspect===2&&shattered){p.meter=Math.min(3,p.meter+1);g.note(p,'碎晶 · 雪瓣')}
 if(k===8){
   const form=bolt?.aspect??p.aspect;
   if(['shot',openers[k],'snare','needle','shade','second','rush'].includes(a)||a==='extra'&&p.nine?.row||form===2&&['j2','j4'].includes(a))venom(p,o,form===1&&['shot','art8'].includes(a)?2:1);
   const reapply=a==='extra'&&!p.nine?.row&&o.states.poison&&crimsonArt(g,p,'sting');
   if((a==='extra'&&!p.nine?.row||a==='j5'&&form===1)&&o.states.poison){
     g.fx('notice',o.x,o.y-76,d,8,'蚀心 ×'+(o.states.poison.layers||1),24);delete o.states.poison
   }
   if(reapply)venom(p,o);
   if(a==='sky8'&&form===1){
     // The full ultimate budget is paid on impact. Keep the stacks for a later skill.
     venom(p,o,3);o.states.poison.sealedDose=true
   }
   if(a==='sky8'&&form===2){applyState(o,'seal',90);p.veil=18}
 }
 if(a==='snare')bindRoot(o,crimsonArt(g,p,'nightWeb')?42:30);

 if(k===9&&a==='grab')p.meter=Math.min(3,p.meter+1);
 if(a==='extra'){
   if(p.meter)g.note(p,roster[k].resource+' ×'+p.meter);

   if(k===5&&!p.nine?.row){o.vy=9;o.ground=false;o.fall=true;if(p.bladeForm===2&&!o.bounced){o.vx=17*d;o.vy=-3;o.rebound=2}}
   if(k===6&&!p.nine){o.vx=d*9;o.vy=-3;o.ground=false;o.fall=true;applyState(o,'weak',100)}

   if(k===8&&!p.nine)applyState(o,'seal',120)
   if(k===9){o.vx=d*9;o.fall=true;o.vy=-6;o.ground=false}
   if(!p.nine)p.meter=0
 }
 if(p.nine&&a===p.a&&!bolt){if(k===5)nineHit(p,o,d);else if(k===7||k===8)mistImpact(p,o,d);else twinImpact(g,p,o,d)}
}
registerHero({name:'绯月姬',title:'双刃幻影',resource:'绯印',tip:'地一绕背，天三留印，地三引爆，↑冲刺追击',color:'#ff5486',hair:'#f8dfed',fur:'#fff4ed',cloth:'#9b183d',width:9,rest:.58,lean:8,tempo:.17,pace:1.12,angles:[-.45,.45,-.7,.2,-.08],book:15,pitch:740,velocity:13,wind:6,step:[4,5,4,5,6],damage:[65,61,84],reach:[113,143,166],range:306,rear:150,ult:374,chain:'裁樱 追霞 飞花 燕剪 绯刃',combo:[[3,31,52],[10,33,57],[11,37,64],[10,40,60],[7,79,80]],moves:'花影步 乱樱舞 血月追命 樱吹雪 逆绯 绯轮摔 樱刃 红月千樱杀'});
registerHero({name:'无明斋',title:'纳刀浪客',resource:'剑意',tip:'九式 · 每段自由选方向，↑挑追、↓截势回拉、平按穿身',color:'#69e8ec',hair:'#253547',fur:'#384557',cloth:'#355579',width:10,rest:2.96,lean:14,tempo:.15,pace:1.32,angles:[.3,-.5,.08,-.8,-.1],book:9,pitch:930,velocity:16,wind:8,hold:true,step:[2,4,4,3,7],damage:[70,49,66],reach:[133,91,125],range:412,rear:40,ult:398,chain:'扣鞘 流川 逆袈裟 回雁 霁月',combo:[[5,36,73],[12,41,79],[12,45,83],[11,41,79],[9,88,102]],moves:'穿云拔刀 燕返穿刺 无念断空 风切 静心 鞘返 月牙 一刀两断'});
registerHero({name:'鬼铠丸',title:'修罗鬼神',resource:'鬼气',tip:'地一切攻守，地二架甲，长按正一破防，正三撞墙',color:'#ff7246',hair:'#762a19',fur:'#77707a',cloth:'#842521',width:15,rest:-1.97,lean:7,tempo:.08,pace:.84,angles:[-.36,.58,-.85,.15,.77],book:11,pitch:105,velocity:9,wind:10,hold:true,step:[4,2,5,3,7],damage:[85,57,70],reach:[113,130,143],range:265,rear:220,ult:410,chain:'撞钟 腰断 逆鳞 横扫 崩山',combo:[[7,46,64],[13,46,67],[14,51,70],[12,49,75],[11,95,98]],moves:'踏狱冲阵 逆刃挑月 断狱崩山 破军升斩 铁阵 折甲投 裂轮 修罗断界'});
registerHero({name:'雪见',title:'永夜雪姬',resource:'雪瓣',tip:'天一起柱，天二追霜，正三碎冰，地三持续叠霜',color:'#8aeaff',hair:'#e5fdff',fur:'#fff8fe',cloth:'#467cbe',width:11,rest:-1.45,lean:4,tempo:.115,pace:1.06,angles:[-.3,.11,-.6,.25,-.15],book:6,pitch:1120,velocity:11,wind:8,step:[5,3,6,2,7],damage:[52,48,61],reach:[152,100,156],range:268,rear:268,ult:365,chain:'探梅 回袖 踏雪 旋霜 碎月',combo:[[5,33,72],[11,36,80],[12,36,81],[12,41,86],[8,78,103]],moves:'穿雪流光 镜花冰屏 霜莲绽 天雪回旋 退月留霜 冰棺 飞雪扇 永夜雪葬'});
registerHero({name:'夜叉绫',title:'毒镰伏击',resource:'毒印',tip:'地一留影，地二牵引，正三结毒，地三续毒',color:'#c387ff',hair:'#57307b',fur:'#43325b',cloth:'#402257',width:9,rest:.8,lean:10,tempo:.2,pace:1.09,angles:[.45,-.6,.37,-.29,-.4],book:10,pitch:510,velocity:12,wind:7,step:[3,3,4,5,3],damage:[48,48,68],reach:[122,154,110],range:291,rear:195,ult:359,chain:'毒牙 挂月 绞丝 影舞 收镰',combo:[[4,31,59],[10,34,64],[12,38,77],[11,40,73],[7,81,94]],moves:'烟瘴 索魂 蚀心 逆镰 蝉蜕 缠身 毒针 百鬼夜行'});
registerHero({name:'玄藏',title:'伏魔行者',resource:'佛印',tip:'正一突进，天三空摔，地一换势防反，地二抓投，↑冲刺缩地',color:'#ffcb61',hair:'#da7e3b',fur:'#ffb85b',cloth:'#bc5c1a',width:14,rest:0,lean:12,tempo:.12,pace:1.07,angles:[.06,-.43,-.73,.09,.34],book:8,pitch:167,velocity:10,wind:6,step:[5,5,6,5,6],damage:[81,77,96],reach:[118,126,161],range:221,rear:190,ult:405,chain:'探山拳 穿云掌 贴山肘 撞钟膝 伏魔腿',combo:[[4,38,45],[11,40,51],[13,45,54],[11,44,56],[8,87,70]],moves:'韦驮踏山 金刚锁喉 大地崩拳 佛光普照 不动如山 大摔碑 金刚掌劲 千手镇世'});

const frostFrames={hail:24,shot:30,art7:48,second:54,frostwall:42,extra:72,up7:42,down7:48,sky7:180};
function snowMark(o,n){
 o.rime=Math.min(3,o.rime+n);
 applyState(o,'cold',Math.max(120+o.ice,o.states.cold?.time||0))
}
function meltSnow(o){
 if(o.rime){o.thaw=36;o.shards=18}
 applyState(o,'cold',120)
}
function snowBind(g,p,o,a,bolt){
 const ult=a==='sky7',old=o.rime;
 snowMark(o,ult?3:(bolt?.aspect??p.aspect)===1&&a==='shot'?2:1);
 if(!ult&&o.ice){o.stun=Math.max(o.stun,o.ice);return}
 if(!ult&&!bolt&&p.nine&&(a==='art7'&&p.nine.row||a==='second'&&p.nine.row===2))return;
 if(o.thaw&&!ult&&!o.ice){
   g.fx('notice',o.x,o.y-74,p.d,7,'消融 · 仅减速',18);return
 }
 const frames=ult?180:Math.round((frostFrames[a]+(a==='extra'?p.meter*10:0)+old*6)*controlScale(o));
 o.ice=Math.max(o.ice,frames);o.stun=Math.max(o.ice,o.stun);o.vx=o.vy=o.rebound=0;o.fall=false;
 o.thaw=0;applyState(o,'cold',o.ice+120);
 g.fx('notice',o.x,o.y-76,p.d,7,ult?'冰封 3 秒':'霜痕 ×'+o.rime,23)
}
// 上挑、下扫、对空远招、贴地远招。派生沿用普攻和远招的输入节奏。
const branches=[
 '掠影升爪 断足 潜鸦破空 墨燕掠地',
 '流云袖 卷雪 流霜轮 逆雪回澜',
 '升炉锤 裂灶 天火星 炉火燎原',
 '雷升踢 扫雷 迅雷梭 地走雷',
 '樱升 双刃剪 翔樱轮 血樱切',
 '挑月 袈裟扫 飞天剑气 斩水',
 '挑山甲 震岳 破城石 沉铁滚',
 '冰莲升 冰镜舞 流星雪 落霜径',
 '挂月 绊索 毒燕 伏蛇',
 '升龙佛掌 扫堂震地 千手托天 地藏伏魔'
].map(row=>row.split(' '));
for(let k=0;k<10;k++){
 const kit=styles[k],bonus=[13,15,18,13,24,10,19,12,17,30][k];
 const art=rangedArts[k];branches[k].splice(2,2,art[1],art[2]);kit.shot=kit.shot.slice();kit.shot[6]=art[0];kit.tip=art[3];
 for(let i=1;i<=5;i++){
   const a='j'+i,m=kit[a]=moveOf(k,a).slice();
   m[5]+=bonus;
   if(k===4||k===9)m[3]+=i===5?10:4
 }
 for(const [i,a] of ['lift','low'].entries()){
   const m=kit[a]=moves[a].slice();m[6]=branches[k][i];m[5]+=bonus+(i?25:16);
   if(a==='low'){
     const art=lowArts[k];m[0]=art[3];m[6]=branches[k][1]=art[0];
     m[2]=[12,13,16,12,14,13,18,13,14,16][k]
   }
   if(k===9||k===4)m[3]+=12
 }
 if(k===4||k===9){kit.shot[3]+=k===9?15:10;kit.shot[4]+=6}
}
function branchImpact(p,o,a,d,k,bolt){
 const high=a==='lift'||bolt?.lane===1,low=a==='low'||bolt?.lane===-1;
 const punch=/^j[1-5]$/.test(a);
 if(!high&&!low&&!punch&&a!=='shot')return;
 if(bolt?.lane===1&&!o.ice){o.vy=-6.6;o.ground=false;o.lifts++;o.stun=Math.max(o.stun,28)}
 if(bolt?.lane===-1){applyState(o,'wind',84);o.stun=Math.max(o.stun,21)}
 if(punch&&a!=='j5'&&a!=='j3')return;
 if(k===0&&(low||a==='j3'))applyState(o,'weak',85);
 if(k===1&&(high||low||a==='j5'))applyState(o,'cold',96);
 if(k===2&&(high||low||a==='j5'||a==='shot'))applyState(o,'burning',120,7,p);
 if(k===3&&(high||low||a==='j3'))o.mark=300;
 if(k===4){
   if(p.kind!==4&&a==='shot')applyState(o,'bleeding',120,7,p);
   if(a==='j5'||high||low)o.vx=-d*3
 }
 if(k===5&&low)applyState(o,'weak',96);
 if(k===6&&(high||low||a==='j5'||a==='shot')){applyState(o,'weak',120);o.stun+=6}
 if(k===7&&(a==='lift'||a==='low'&&!o.shards||a==='j3'))snowMark(o,1);
 if(k===8&&a!=='shot'&&(high||low||a==='j3'))venom(p,o);
 if(k===9){
   if(p.kind===9&&p.stance){o.vx=-d*8;p.guard=Math.min(100,p.guard+6)}
   else {o.vx=d*(high?2:a==='j3'?1:9);o.stun+=7}
   if(low)bindRoot(o,40);
   if(a==='j5'||a==='shot')applyState(o,'weak',100)
 }
}

// 绯月姬。印记挂在目标身上，分身仅作一次独立判定，不能触发新的分身。
const moonDirect=a=>/^(j[1-5]|air[23]?|dive|lift|low|shot|art4|up4|down4|second|extra|grab|rush|wheel|heel|sky4)$/.test(a);
function bloodEcho(g,p,x,y,d,wait,range){
 g.fields.push({p,kind:4,heroField:'phantom',fromSkill:characterSkill(p.a),x:cap(x,14,g.width-14),y,d,wait,r:range,life:wait+4,age:0})
}
function moonHit(g,p,o,a,amount,bolt){
 const blood=bolt?bolt.blood:p.boost;
 if(!moonDirect(a))return;
 const bleed=o.states.bleeding,stacks=bleed?.petals||0;
 const dance=(bolt?bolt.aspect:p.aspect)===2;
 if(a==='j5'&&stacks>=2&&blood&&!dance){
   bloodEcho(g,p,o.x,o.y,-p.d,18,85);delete o.states.bleeding;g.note(p,'绯印 · 迸裂')
 }
 if(a==='extra'&&stacks&&crimsonArt(g,p,'thorn'))bloodEcho(g,p,o.x,o.y,p.d,15,63);
 if(stacks&&p.life>0){
   const max=p.maxHP;
   const gain=Math.max(0,Math.min(max-p.life,Math.floor(amount*(blood&&!dance?.23:.13)),blood?22:13));
   if(gain){p.life+=gain;g.fx('notice',p.x,p.y-74,p.d,4,'汲血 +'+gain,19)}
 }
 if(a==='extra'&&p.nine?.row===1){
   if(bleed)applyState(o,'bleeding',150,4+3*stacks,p);
   if(bleed)o.states.bleeding.petals=stacks;
   return
 }
 if(a==='extra'&&p.nine?.row===2&&stacks)bloodEcho(g,p,o.x,o.y,p.d,11,62+stacks*18);
 if(a==='extra'||a==='sky4'){
   if(stacks)g.fx('notice',o.x,o.y-85,o.d,4,'葬花 ×'+stacks,24);
   delete o.states.bleeding;
   if(a==='sky4'||p.nine?.row===2)return
 }
 if(['shot','lift','low','j3','art4','second','extra'].includes(a)||blood&&a==='j1'){
   const n=a==='extra'?1:Math.min(3,stacks+(a==='low'||a==='j3'&&crimsonArt(g,p,'bud')?2:1));
   applyState(o,'bleeding',150,4+3*n,p);o.states.bleeding.petals=n
 }
 if(blood&&['j5','air3','shot','up4','down4'].includes(a))
   bloodEcho(g,p,o.x+p.d*38,o.y,-p.d,12,68)
 if(p.life<=p.maxHP*.35&&p.meter===3&&!p.awake&&!p.furyUsed){
   p.furyUsed=true;p.fury=240;g.note(p,'血月暴走')
 }
}
function moonStep(g,p,o,b){
 if(!b.u||p.kind!==4||!p.meter||!o.states.bleeding?.petals||Math.abs(o.x-p.x)>265||Math.abs(o.y-p.y)>76)return false;
 const d=Math.sign(o.x-p.x)||p.d;
 p.meter--;p.qi-=dashPrice(p);p.gasTick=0;p.dc=stride.length;p.evaded=true;if(!p.qi)p.empty=90;
 bloodEcho(g,p,p.x,p.y,d,8,66);
 const cross=p.awake&&p.school===2&&o.x+d*36>=14&&o.x+d*36<=g.width-14;
 p.x=cap(o.x+(cross?d:-d)*36,14,g.width-14);p.vx=0;p.d=cross?-d:d;
 g.start(p,'rush');g.note(p,'踏樱');return true
}

moves.rift=[0,1,0,28,13,0,'余切'];

// 明王的追掌锁定落点，给替身和走位留下窗口。
moves.echoPalm=[0,3,0,32,13,0,'千手回响'];
moves.quakePalm=[0,4,0,18,12,0,'地脉'];
function monkRadius(s){return (s.mudra?9:0)+(s.lane<0?14:s.lane>0?32:Math.min(33,12+s.age*.85))}
function palmBox(e){const h=e.heroField==='quakePalm'?24:86;return [e.x-e.r,e.y-h,2*e.r,h]}
function sealGain(g,p,n){
 const before=p.meter;p.meter=Math.min(6,before+n);
 if(before<6&&p.meter===6)g.note(p,'六印 · 金身')
}
function monkImpact(g,p,o,a,d,bolt){
 if(p.nine?.a===a&&p.a===a&&!bolt)return palmNineHit(g,p,o,d);
 if(a==='shot'){
   if(!(bolt?.lane??p.lane))sealGain(g,p,1);
   if(p.stance)o.vx=-d*cap((Math.abs(o.x-p.x)-42)*.055,0,10);
 }
 if(a==='rush'&&p.vault){
   o.vx=d*.4;o.stun=Math.max(o.stun,25);
   if(crimsonArt(g,p,'leap'))p.qi=Math.min(100,p.qi+8)
 }
 if(['j1','j2','j3','j4','art9'].includes(a)){
   const gap=Math.abs(o.x-p.x);
   o.vx=p.stance?-d*cap((gap-39)*.16,0,7):d*(a==='j4'?.35:1.1);
   o.stun=Math.max(o.stun,a==='art9'?32:21);
   if(p.stance&&a==='j2')p.guard=Math.min(100,p.guard+8)
 }
 if(a==='j5'&&!p.stance){o.vx=13*d;o.vy=-4;o.ground=false;o.fall=true}
 if(a==='grab'&&crimsonArt(g,p,'holdFast'))sealGain(g,p,1);
 if(p.aspect===2&&['rush','j2','j4','up9'].includes(a)){
   g.fields.push({heroField:'echoPalm',kind:9,p,x:o.x,y:o.y,r:38,wait:13,life:17,age:0,d})
 }
 if(['j3','j5','grab','lift','low','art9'].includes(a))sealGain(g,p,a==='j5'?2:1);
 if(a==='second'){
   o.toss=9;o.vx=o.vy=0;o.fall=false;p.cancel=0
 }
 if(a==='up9'){o.vx=12*Math.sign(o.x-p.x||d);o.vy=-8;o.ground=false;o.lifts++}
 if(a==='extra'){o.vx=d*4;o.fall=true;o.vy=-6;o.ground=false}
 if(a==='j5'||a==='extra'||a==='down9'||a==='art9'){
   g.freeze=Math.max(g.freeze,a==='extra'?9:6);g.shake=Math.max(g.shake,a==='extra'?7:5);
   if(g.sound)g.sound('crush');
   const spend=a==='extra'?Math.min(3,p.meter):0;
   if(spend===3||p.boost){
     g.fields.push({heroField:'echoPalm',fromSkill:characterSkill(a),kind:9,p,x:cap(o.x+o.vx*4,14,g.width-14),y:o.y,r:42,wait:11,life:14,age:0,d})
   }
   p.meter-=spend;
   if(spend===3&&crimsonArt(g,p,'bell'))sealGain(g,p,1)
 }
 if(a==='sky9'&&p.boost)p.meter=0
}

// 鬼铠丸。只有正在出手的重刃可以拼刀，收刀阶段不受护甲保护。
moves.fault=[0,6,0,42,17,0,'地裂'];
function oniClock(p){
 if(p.fracture)p.fracture--;
 if(p.clash)p.clash--;
 if(p.forge&&!--p.forge)p.plates=3
}
function oniGuard(p){
 if(p.kind!==6||!p.plates||!p.a||p.stun||p.ice||p.toss)return false;
 const m=activeMove(p);
 if(!m||p.f>m[0]+m[1])return false;
 if(p.nine?.row===2&&p.nine.stage===1||p.nine&&p.aspect===2)return true;
 if(p.aspect===2&&['j1','j2'].includes(p.a)||p.aspect===1&&p.a==='rush')return true;
 if(p.a==='art6')return p.stance||p.boost||p.charge>=25;
 return ['j5','extra'].includes(p.a)||p.boost&&['j3','second','up6'].includes(p.a)
}
function crackPlate(g,p,clash){
 p.plates--;p.fracture=22;p.meter=Math.min(3,p.meter+(clash?2:1));
 if(!p.plates)p.forge=crimsonArt(g,p,'forge')?210:360;
 if(p.awake&&p.school===2||crimsonArt(g,p,'anvil'))ironWave(g,p,p.x+p.d*49,62,14);
 if(clash)p.clash=20;
 g.freeze=Math.max(g.freeze,clash?9:4);g.shake=Math.max(g.shake,clash?6:3);
 if(g.sound)g.sound('oniSteel');
 g.fx('notice',p.x,p.y-78,p.d,6,!p.plates?'碎甲 · 重铸':clash?'拼刀 · 鬼气+2':'卸力 · 鬼气+1',26)
}
function oniCross(g,hits){
 const melee=hits.filter(([p,o,a,d,def,k])=>!def&&k===p.kind&&p.a===a&&/^(j[1-5]|air[23]?|low|lift|dive|art\d|up\d|second|extra)$/.test(a)&&!(k===7&&frostFrames[a]));
 if(melee.length!==2||melee[0][0]!==melee[1][1])return;
 const guards=melee.filter(h=>oniGuard(h[0]));
 if(!guards.length)return;
 for(const [p,o] of guards){
   crackPlate(g,p,true);
   const denied=melee.find(h=>h[1]===p);
   hits.splice(hits.indexOf(denied),1);
   if(guards.length===2){p.vx=-p.d*6;p.cancel=8}
 }
}

const soulNames=['幽月影皇','霜华剑仙','焚天炎王','九霄雷神','血月修罗','无我剑圣','鬼神降临','极寒雪姬','万毒幻姬','金刚明王'];
const soulTips=['双影延迟夹击','御剑牵引回气护身','重击燃烧积炉心','追雷标记与落雷','双刃追击与汲血','居合回斩与剑意','重击崩防与地裂','冰晶减速与叠霜','毒针蚀气与封印','法掌积印与牵引'];
// Each trait attaches to a confirmed direct hit. Secondary events never recursively proc.
function formStrike(g,p,o,a,d,bolt){
 if(o.inv||o.chain>=12||o.lifts>=3)return;
 const ranged=a==='shot',skill=p.nine?.a===a&&!bolt,normal=melee(a);
 if(!(ranged?bolt?.soul:p.boost)||!ranged&&!skill&&!normal)return;
 const alt=(ranged?bolt.schoolAtCast:p.school)===2;
 const last=skill&&p.nine.stage===2||a==='j5',heavy=last||ranged||a==='j3';
 const echo=(wait,r,at=o.x)=>g.schedule(p,p.kind,at,o.y,wait,r,-d,true);
 switch(p.kind){
 case 0:
   if(heavy)echo(alt?14:9,52,o.x-d*12);
   if(skill&&p.nine.stage===0)p.meter=Math.min(3,p.meter+1);
   break;
 case 1:
   if(!last&&!o.toss)o.vx=cap((p.x+d*38-o.x)*.18,-8,8);
   if(heavy){p.guard=Math.min(100,p.guard+(alt?10:6));if(alt)echo(11,68)}
   break;
 case 2:
   if(heavy||skill)applyState(o,'burning',alt?90:135,6,p);
   if(a==='j2'||ranged)p.meter=Math.min(3,p.meter+1);
   if(last&&alt)o.rebound=3;
   break;
 case 3:
   if(heavy||skill)o.mark=300;
   if(last||a==='j3'&&alt)g.events.push({p,kind:3,arc:true,x:o.x,y:o.y,wait:11,radius:62,dir:d});
   break;
 case 4:
   if(heavy&&!alt)p.life=Math.min(p.maxHP,p.life+9);
   if(a==='j3'||ranged||last)bloodEcho(g,p,o.x,o.y,-d,alt?8:13,69);
   break;
 case 5:
   if(a==='j2'||ranged)p.meter=Math.min(3,p.meter+1);
   if(last||skill&&p.nine.stage===1&&alt){roninRift(g,p,p.x,o.x+d*54,1,10);g.fields.at(-1).fromSkill=skill}
   break;
 case 6:
   o.guard=Math.max(0,o.guard-(heavy?12:4));
   if(last||ranged&&alt)ironWave(g,p,o.x,68,9);
   if(a==='j3'&&!alt)p.plates=Math.min(3,p.plates+1);
   break;
 case 7:
   if(a==='j2'||ranged)snowMark(o,1);
   if(skill||heavy)applyState(o,'cold',alt?110:75);
   break;
 case 8:
   if(heavy||skill)o.qi=Math.max(0,o.qi-(alt?7:4));
   if(last)applyState(o,'seal',72);
   break;
 case 9:
   if(a==='j2'||ranged)sealGain(g,p,1);
   if((skill||normal)&&!last&&!o.toss&&!o.grabbed)o.vx=cap((p.x+d*(alt?32:48)-o.x)*.22,-9,9);
   if(last&&!monkGrab(p,a))echo(12,80);
 }
}
