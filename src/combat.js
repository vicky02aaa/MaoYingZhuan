'use strict';
const BASE_HP=1500,ultimateRates={normal:.25};
const cap=(v,l,h)=>Math.max(l,Math.min(h,v)), names=['夜无痕','白藏锋'];
// 前摇、有效、收招、伤害、受击硬直、距离、招式名。以 60 Hz 为准。
const moves={
 j1:[4,3,9,36,15,46,'探爪'],j2:[4,3,10,42,18,53,'翻掌'],j3:[4,3,10,38,17,58,'扫月'],
 j4:[5,4,11,47,20,57,'腾膝'],j5:[7,4,16,82,27,68,'破风'],
 breach:[9,4,15,48,19,46,'裂门靠'],
 rush:[4,4,11,41,24,68,'逐影'],wheel:[4,3,2,30,16,56,'回环踢'],heel:[2,4,15,52,23,64,'回环踢·落'],
 dive:[4,6,10,56,22,52,'坠星'],
 lift:[6,4,13,55,32,54,'挑空'],air:[3,4,9,40,21,53,'空击'],low:[6,4,13,52,24,50,'扫堂'],
 shot:[9,1,17,30,14,0,'远招'],pierce:[9,5,22,108,24,68,'穿灯'],snow:[12,5,20,115,26,91,'听雪'],
 rise:[7,9,21,92,29,55,'掠月'],fan:[9,7,19,94,27,69,'挑帘'],back:[3,5,12,52,16,43,'归影'],
 counter:[0,15,22,0,0,0,'藏锋'],moon:[16,9,29,390,68,410,'月缺'],storm:[18,12,29,370,78,310,'雪满庭']
};
// 四套独立节奏。每段依次为准备帧、有效帧、收势帧、伤害、硬直、触及距离、名称。
const styles=[
 {title:'影渡 · 贴身快攻',tip:'墨羽疾射，直线贯穿全场',stride:[3,4,3,5,6],shot:[7,1,20,30,10,0,'墨羽']},
 {title:'听雪 · 长袖控距',tip:'雪轮落空后折返，二次封路',stride:[1,1,1.5,1,2],
 j1:[4,3,10,36,17,62,'拂雪'],j2:[5,3,11,42,19,69,'卷帘'],j3:[5,3,11,38,20,73,'牵云'],j4:[5,3,11,47,21,74,'展扇'],j5:[7,4,15,82,27,89,'霜潮'],shot:[9,1,20,30,10,0,'回雪轮']},
 {title:'灶火 · 近身重压',tip:'炉星三路散射，近身多枚重叠增伤',stride:[3,4,5,4,2],
 j1:[6,4,11,46,19,44,'架锤'],j2:[5,3,10,39,20,49,'顶肘'],j3:[7,4,12,54,21,53,'撞钟'],j4:[5,3,11,41,22,55,'托炉'],j5:[10,5,19,94,29,84,'撼地'],shot:[10,1,21,28,11,0,'炉星']},
 {title:'鸣川 · 挑空追击',tip:'电梭挂标，延迟落雷。门派技可追标',stride:[4,4,5,5,3],
 j1:[3,3,9,30,16,53,'点足'],j2:[4,3,10,35,18,57,'弦踢'],j3:[4,4,10,43,18,62,'升雷'],j4:[3,4,11,45,19,65,'凌空'],j5:[6,5,15,79,26,75,'坠电'],shot:[11,1,24,19,9,0,'引雷梭']}
];
for(let k=1;k<4;k++){
 const name=['','双袖回澜','连环撞','双飞电'][k];
 for(const a of ['wheel','heel']){
  styles[k][a]=moves[a].slice();
  styles[k][a][6]=name+(a==='heel'?'·落':'');
  styles[k][a][5]=styles[k][a==='wheel'?'j3':'j4'][5]
 }
}
// 保留旧动作数据，按下防御不再触发反击。
[[3,4,12,62,22,67,'返影爪'],[4,4,15,54,24,94,'卷雪引'],[5,5,18,90,27,76,'震炉掌'],[3,4,14,58,32,70,'逆雷踢']].forEach((m,i)=>styles[i].riposte=m);
moves.riposte=styles[0].riposte;
const linkFrames=180,skillCooldown=360;
const openers=['pierce','snow','palm','zip'];
const arts=[
 [[4,4,12,68,26,74,'折影返爪'],[5,3,21,74,32,35,'翻肩换位'],'绕背返爪','背投','低弹快追'],
 [[5,5,12,51,31,132,'雪线回牵'],[7,3,20,60,35,42,'流袖缠摔'],'牵回身前','近身绊摔','长距回弹'],
 [[8,5,18,97,32,97,'崩炉劲'],[9,4,23,105,38,37,'扛鼎投'],'震飞撞墙','举高远投','滞墙再落'],
 [[4,5,10,58,34,83,'逐雷升脚'],[6,3,18,64,35,36,'天轮抛'],'浮空追打','挑抛','高弹追空']
];
arts.forEach(([second,grab],i)=>Object.assign(styles[i],{second,grab}));
Object.assign(moves,{second:arts[0][0],grab:arts[0][1]});
const moveOf=(k,a)=>styles[k]?.[a]||moves[a];
const chainText=k=>[1,2,3,4,5].map(i=>moveOf(k,'j'+i)[6]).join(' → ');

const pads=[[53,168,254],[264,376,198],[472,587,254]], specials=['pierce','snow','rise','fan','back','counter'];
// 末速接近奔跑速度。连续冲刺共用闪避保护的冷却。
const stride=[11,11,11,11,11,10.5,10,9.5,9,8,6,5];
const airborne=['air','air2','air3'];
Object.assign(moves,{air2:[4,4,10,34,21,60,'穿云膝'],air3:[4,4,11,38,22,66,'回身踢']});
// 起手保持灵敏，第二至第五段增加蓄势，命中硬直同步放宽。
for(let k=0;k<4;k++)for(let i=1;i<=5;i++){
 const m=moveOf(k,'j'+i);if(i>1)m[0]+=7;if(i<5)m[4]+=8
}
const extraSkills=[[5,6,15,83,25,65,'掠影步'],[8,6,18,78,26,125,'霜缚'],[10,6,20,111,32,100,'熔震'],[6,5,16,85,32,72,'雷旋']];
extraSkills.forEach((m,k)=>styles[k].extra=m);moves.extra=extraSkills[0];
// 两边各自保存四位猫侠的门派技。局内只读已确认的配置。
let equipped=[[3,1,0,2],[3,1,0,2]];
// 每个角色独立计时，同名状态刷新时保留下一次跳伤的节奏。
const statesInfo={
 wind:['风压','#83ffce'],cold:['寒气','#8adaff'],burning:['灼烧','#ff9c48'],
 bleeding:['流血','#ff7384'],weak:['易伤','#ffb9ed'],root:['定身','#ddbbff'],
 shock:['麻痹','#ffe17e'],seal:['封气','#ffaf95'],pull:['牵引','#75dcff'],
 ambush:['伏击','#d5adff'],daze:['震眩','#ffd27b']
};
const awakenedDamage=(p,n,a)=>p.awake||p.boost&&p.a===a?Math.round(n*1.3):n;
function applyState(p,id,time,dot=0,owner=null){
 const prev=p.states[id];
 p.states[id]={time,total:time,interval:prev?.interval||60,dot,empowered:!!owner?.awake,carry:0}
}
function bindRoot(o,frames){
 const left=o.states.root?.time||0;
 const duration=Math.round(frames*controlScale(o));
 if(duration>left)applyState(o,'root',duration)
}
function controlScale(p){
 const scale=[1,.7,.45][p.controlDebt];
 p.controlDebt=Math.min(2,p.controlDebt+1);p.controlClock=240;
 return scale
}
// 万境场延长交锋，保留原场地和试炼的伤害曲线。
function paceRate(g){if(g.run)return .49;return !g.mode?.28:g.t<1800?.20:g.t<3300?.30:.52}
function paceDamage(g,n){return g.stage&&!g.trial&&n>0?Math.max(1,Math.round(n*paceRate(g))):n}
function tickStates(g,p){
 if(p.controlClock&&!--p.controlClock)p.controlDebt=0;
 for(const [id,v] of Object.entries(p.states)){
   if(v.dot&&!v.sealedDose&&!--v.interval){
     v.interval=60;
     if(p.life&&!p.phaseTime&&!p.inv){
       let dot=paceDamage(g,v.dot);
       if(v.empowered){const extra=dot*15+v.carry,bonus=Math.round(extra/100);v.carry=extra-100*bonus;dot+=bonus}
       p.life=Math.max(0,p.life-dot);
       g.fx('tickDamage',p.x,p.y-51,p.d,id,'−'+dot,24)
     }
   }
   if(!--v.time){delete p.states[id];if(id==='cold')p.rime=0}
 }
}
const scrolls=[
 ['风障','移速+30%',6,4,28,12,42,22,168],
 ['牵丝','拉回硬直',8,8,4,18,52,26,295],
 ['地涌','减伤20%',6,7,18,14,68,32,216],
 ['疾行','移速+20%',6,4,6,14,39,21,84],
 ['天罚','锁地震眩',7,24,5,19,104,28,39],
 ['焚城','灼烧缓速',8,13,14,17,61,23,226],
 ['霜翎','逐击冰封',7,6,13,17,19,10,148],
 ['弦月','命中流血',6,10,32,10,44,13,314]
];
scrolls.forEach(([title,tip,cd,...m],n)=>moves['scroll'+n]=[...m,title]);
// 共用装备编号与冷却，秘籍不生成攻击判定框。
scrolls.push(['归元诀','立即回两豆',22],['镜返式','时缓背袭',12],['虚影步','虚化闪避',14],['金刚身','五秒霸体',18]);
scrolls.push(['截脉指','封去一豆',12],['飞燕环','三刃护身',15],['归墟阵','牵引聚敌',16],['移形诀','闪身绕背',9]);
moves.drainPalm=[0,1,0,34,15,0,'截脉'];
moves.swallowWing=[0,1,0,18,9,0,'飞燕'];
moves.vortexEnd=[0,1,0,42,20,0,'归墟'];
const bookInfo=[
 '丹霞阁 · 立即获得 2 豆，上限 6 豆。满豆时不消耗冷却。',
 '明镜台 · 0.6 秒内抵消首次普通攻击或技能，时缓后瞬身背袭。抓投和奥义可破。',
 '无相宗 · 无敌 1.5 秒。前 0.25 秒避开攻击触发时缓，延至 3 秒，移速提升 40%。',
 '铁衣门 · 5 秒内受伤但免疫普通硬直和击飞。冻结、抓投和奥义可破。',
 '点星门 · 向前打出封印，命中扣对方 1 豆。可格挡或跳过，封锁回气 2 秒。',
 '燕回庄 · 三枚环刃随身 3 秒，近敌每隔 0.5 秒最多触发一枚，末刃踉跄。',
 '沧澜宗 · 前方布阵牵引 2 秒，阵内减速，收阵震起定身。起跳或冲刺可脱身。',
 '幻影阁 · 距离 240 内闪至敌后，否则前移 150。首段普攻强化，无无敌帧，墙边落在身前。'
];
const schoolNotes={0:'震退并减速敌人，自身移速 +30%，持续 3 秒。',2:'岩浪末击易伤，自身普通受击减伤 20%，持续 3 秒。',3:'突进雷印，自身移速 +20%，持续 3 秒。',5:'命中灼烧且减速 30%，持续 3 秒。',7:'任一斩命中流血 3 秒，重复命中刷新。'};
Object.assign(statesInfo,{gust:['疾风','#87f5dc'],stone:['岩甲','#ffd28b'],fleet:['迅行','#9ddfff'],scorch:['灼缓','#ff9851']});
function schoolDot(o,a,p){
 if(a==='scroll5'){applyState(o,'burning',180,12,p);applyState(o,'scorch',180)}
 if(a==='scroll7')applyState(o,'bleeding',180,8,p)
}
const describeBook=n=>schoolNotes[n]??(n>=8?bookInfo[n-8]:n===6?'命中一、二、三段分别冻结 1.5、2.25、3 秒，可替身。':scrolls[n][1]);
moves.mirrorHit=[0,1,0,68,30,0,'镜返'];
// 每次出招锁定当时的觉醒状态，防止中途退觉漏判或重复发射。
const characterSkill=a=>specials.includes(a)||a==='second'||a==='extra';
const strikeSlot={j1:0,j2:1,j3:2,j4:3,j5:4,lift:5,air:6,air2:7,air3:8,dive:9};
const normalRank={j1:1,j2:2,j3:3,j4:4,j5:5,air:1,air2:2,air3:3,dive:5,heel:5,wheel:3,rush:2,low:2,lift:3,breach:3};
function punchDamage(a,n){const rank=normalRank[a];return rank?Math.round(n*(rank===5?120:110)/100):n}
const skillDamage=(a,n,field)=>characterSkill(a)||field?.fromSkill?Math.round(n*110/100):n;
const isTechnique=a=>specials.includes(a)||a==='second'||a==='extra'||a.startsWith('scroll');
const boostedMoves=new Map();
const startBeans=2,awakeSpeed=1.25;
const awakeRun=p=>p.awake?1+.36*(p.awake/900)**1.5:1;
const awakeCD=(p,n)=>p.awake?Math.ceil(n*.8):n;
// 下段占用普通连段中的同一拍。只取时序，保留实际招式的伤害、硬直与攻击距离。
// Each direction is sampled only on the accepted key edge.
function monkGrab(p,a){
 return p.kind===9&&p.a===a&&p.nine?.a===a&&((a==='second'&&p.nine.row===2)||(a==='extra'&&p.nine.row===1))
}
const nineBooks = {2:[
 [[7,5,17,77,28,86,'开炉冲拳'],[5,11,14,27,23,84,'烈焰连打'],[11,6,23,91,37,146,'焚天重炮']],
 [[7,6,14,62,30,93,'炎龙升拳'],[6,6,14,55,30,103,'腾炎追拳'],[9,7,22,81,35,118,'火龙冲霄']],
 [[9,5,15,48,25,105,'熔火踏地'],[9,6,17,52,30,137,'地脉喷发'],[12,7,24,77,36,149,'熔岩爆炉']]
],3:[
 [[5,5,13,56,25,88,'奔雷突'],[5,5,13,46,26,113,'闪雷穿身'],[8,6,19,74,33,179,'千雷贯杀']],
 [[6,6,14,51,30,92,'雷鸣升击'],[5,6,13,45,27,99,'逐电追星'],[10,6,20,71,33,126,'九霄雷落']],
 [[7,5,15,38,22,48,'地走雷'],[8,6,15,39,26,213,'雷网束缚'],[11,7,22,59,32,155,'万雷天牢']]
],0:[
 [[6,5,12,57,26,96,'逐影突袭'],[6,5,14,46,28,108,'双影穿杀'],[9,6,18,72,33,126,'百影绝杀']],
 [[7,5,13,53,27,95,'残月升刃'],[5,6,12,42,28,98,'踏影追魂'],[8,7,19,69,35,115,'天月乱舞']],
 [[8,5,14,41,25,113,'潜影遁形'],[5,5,13,45,27,126,'移形换影'],[11,6,21,59,34,126,'万影归墟']]
],1:[
 [[8,5,13,52,26,211,'流袖穿云'],[7,6,14,46,28,237,'回雪牵魂'],[11,5,20,79,36,285,'长虹贯月']],
 [[7,6,14,48,28,133,'飞雪升华'],[6,8,12,43,29,113,'凌空回旋'],[9,7,20,67,33,146,'九天飞雪']],
 [[9,5,13,40,24,176,'缠丝落地'],[8,6,15,39,28,163,'千丝束缚'],[12,6,22,56,32,147,'镜湖封阵']]
],9:[
 [[10,5,14,64,32,76,'金刚踏步'],[5,11,14,28,25,79,'罗汉连拳'],[11,5,21,81,35,125,'大力金刚掌']],
 [[7,5,13,58,30,96,'升龙禅掌'],[6,6,14,49,31,86,'腾空伏虎'],[7,6,24,89,39,74,'天佛镇魔']],
 [[10,5,16,39,32,207,'擒龙手'],[6,4,27,76,33,54,'锁身摔投'],[12,6,22,69,34,126,'须弥震地']]
],7:[
 [[8,5,14,51,25,157,'冰棱突刺'],[7,5,14,47,26,223,'飞雪穿心'],[11,6,20,74,36,285,'极寒贯穿']],
 [[9,6,15,48,26,181,'霜柱升华'],[6,6,14,42,25,108,'冰镜追魂'],[12,7,21,63,32,173,'千雪天降']],
 [[7,6,13,38,22,143,'寒霜蔓延'],[9,5,14,36,24,110,'冰莲陷阱'],[13,7,22,55,31,153,'永冻领域']]
],8:[
 [[5,5,11,49,24,95,'毒牙突刺'],[6,5,13,46,27,117,'蛇影穿身'],[9,6,19,71,34,148,'万毒噬心']],
 [[7,5,13,35,22,103,'飞燕毒针'],[6,6,13,45,26,114,'幻身追杀'],[10,7,19,54,32,132,'夜叉千针']],
 [[8,5,14,38,21,107,'潜影布毒'],[8,6,14,41,28,186,'蛇缚毒阵'],[11,6,21,49,31,138,'腐骨毒沼']]
],4:[
 [[5,5,10,42,24,88,'绯影双切'],[6,6,12,45,27,114,'乱蝶穿花'],[8,6,17,62,31,138,'绯月千刃']],
 [[6,5,12,47,26,82,'月轮升舞'],[5,7,12,39,27,93,'空月连环'],[7,7,18,68,34,106,'满月坠华']],
 [[7,5,12,44,24,81,'蝶步潜袭'],[6,6,13,42,26,103,'回旋绞杀'],[10,6,20,61,36,135,'血莲绽放']]
],6:[
 [[10,5,16,79,30,109,'鬼铠冲撞'],[11,5,16,68,29,148,'修罗横断'],[13,6,24,94,39,175,'鬼神破军']],
 [[9,5,15,72,31,103,'裂空重挑'],[10,6,16,62,32,110,'腾空斩岳'],[12,7,24,91,40,137,'天崩鬼斩']],
 [[12,5,17,62,27,106,'震地踏'],[10,6,18,58,31,93,'铁壁镇压'],[14,6,26,85,38,151,'地狱崩山']]
],5:[
 [[8,5,13,70,29,133,'拔刀一闪'],[6,5,15,49,30,91,'穿云过隙'],[9,5,19,66,35,125,'无明绝剑']],
 [[6,5,14,54,28,100,'逆袈裟'],[5,6,13,43,29,118,'踏空追月'],[8,6,20,71,32,115,'天翔龙闪']],
 [[12,4,16,59,30,125,'伏身居合'],[7,5,15,48,28,112,'回身断水'],[10,5,22,78,36,159,'一线断空']]
]};
function nineStart(g,p,b,stage){
 const row=b.u?1:b.s?2:0, a=[openers[p.kind],'second','extra'][stage];
 g.start(p,a);
 const m=nineBooks[p.kind][row][stage].slice();
 m[5]=Math.round(m[5]*(p.boost?1.28:1.12));
 p.nine={row,stage,a,m,borrow:b.x===Math.sign(g.p[1-p.i].x-p.x)&&!!b.x};
 if(p.kind===7||p.kind===8)p.nine.aim=cap(forwardAim(g,p,m[5]),Math.max(14,p.x-m[5]),Math.min(g.width-14,p.x+m[5]));
 p.phase2=p.phase3=0;
 p.cd=stage===2?awakeCD(p,skillCooldown):0;p.ninePending=stage!==2;
 if(!manual(g,p))p.d=Math.sign(g.p[1-p.i].x-p.x)||p.d;
 if(p.kind===2||p.kind===3){
   p.nine.stock=p.meter;
   if(stage===2&&p.kind===2)m[5]+=p.meter*[10,7,17][row];
   if(p.kind===3&&stage===2&&row===1)p.nine.aim=cap(forwardAim(g,p,m[5]),Math.max(14,p.x-315),Math.min(g.width-14,p.x+315))
 }
 if(p.kind===9){
   if(!stage&&row===2){p.stance=!p.stance;p.channel=1;m[5]+=p.stance?44:0}
   if(stage===2){p.nine.spend=Math.min(p.meter,3);m[5]+=p.nine.spend*[9,5,14][row]}
 }
 if(row===2&&!stage&&p.kind===5)p.channel=1;
 if(p.kind===6&&row===2&&!stage){p.stance=!p.stance;g.note(p,p.stance?'守势':'攻势')}
 g.note(p,(p.kind===9?(p.stance?'柔·':'刚·'):'')+'正天地'[row]+'一二三'[stage]+' · '+m[6]);
 return true
}
function nineMotion(g,p,o,f){
 const {row,stage,m}=p.nine,d=p.d;
 if(row===2&&!stage&&f>=0)p.channel=0;
 if(f!==1)return 0;
 const from=p.x,sign=manual(g,p)?d:Math.sign(o.x-from)||d;
 const reach=m[5]+(p.bladeForm===2?45:0)+(stage===2?p.meter*10:0);
 const clamp=x=>cap(x,14,g.width-14);
 let left=from,right=clamp(from+sign*reach),rise=66,below=12;
 if(row===1){
   rise=[135,128,171][stage];below=42;
   const step=stage===1?Math.min(reach,Math.max(0,Math.abs(o.x-from)-26)):stage===2?40:22;
   p.x=clamp(from+sign*step);
   if(stage===1)p.y=Math.max(65,p.y-cap(p.y-o.y,0,75));
   p.ground=false;p.vy=[-5,-3,-7][stage];p.jumps=Math.max(1,p.jumps);
   right=clamp(p.x+sign*(stage===1?64:reach-step))
 }else if(!stage){
   if(p.returnCut){right=clamp(from+sign*Math.min(300,Math.abs(o.x-from)+52));p.x=right;p.veil=5}
   else p.x=clamp(from-sign*25)
 }else if(stage===1){
   left=clamp(from-sign*reach);p.x=clamp(from-sign*37);below=62;
 }else{
   if(!o.ground&&o.stun&&o.y<p.y)rise=98;
   left=clamp(from-sign*reach*.38);below=p.ground?22:145;
   if(!p.ground)p.vy=13
 }
 p.d=sign;p.vx=0;
 p.cut={from:left,end:right,stage,dir:sign,still:p.bladeForm===2,rise,below,row};
 if(p.bladeForm===1)roninRift(g,p,left,right,stage,11);
 if(g.sound)g.sound('hero5');
 return 0
}
function nineHit(p,o,d){
 const {row,stage}=p.nine;
 if(row===1){
   o.ground=false;o.vy=[-8,-4,-12][stage];o.vx=stage===2?6*d:d;o.fall=false;
   if(stage!==1)o.lifts++;
 }else if(row===2){
   o.vx=stage===1?cap((p.x-o.x)*.19,-12,12):stage===2?d*11:0;
   o.vy=stage===2?13:0;o.fall=stage===2;
   if(stage===2&&p.bladeForm===2&&!o.bounced)o.rebound=2
 }
 if(stage===2&&p.meter){
   if(row===1)o.vx+=p.meter*2*d;
   if(row===2)applyState(o,'weak',30*p.meter);
   if(!row)o.stun+=p.meter*2;
   p.meter=0
 }
}
function activeMove(p){
 if(p.nine&&p.a===p.nine.a)return p.nine.m;
 const move=combatMove(p.kind,p.a,p.boost);
 if(!move||!p.lowBeat||p.beatMove!==p.a)return move;
 const beat=combatMove(p.kind,'j'+p.lowBeat,p.boost);
 return [...beat.slice(0,3),...move.slice(3)]
}
function combatMove(k,a,boost){
 if(airborne.includes(a)){
   const j=combatMove(k,'j'+(airborne.indexOf(a)+1),boost);
   return [...j.slice(0,3),...moves[a].slice(3)]
 }
 const base=moveOf(k,a);
 if(!boost||!base)return base;
 const key=k+':'+a;
 if(boostedMoves.has(key))return boostedMoves.get(key);
 const m=base.slice();
 if(k===6&&/^(j[1-5]|lift|low)$/.test(a))m[5]+=22;
 if(k===4&&/^j[1-5]$/.test(a))m[5]+=16;
 if(a==='shot')m[2]=Math.round((m[0]+m[1]+m[2])/awakeSpeed)-m[0]-m[1];
 else if(/^j[1-5]$/.test(a)){
   m[0]=Math.max(1,Math.round((m[0]+7)/awakeSpeed)-7);
   m[2]=Math.round(m[2]/awakeSpeed)
 }else if(isTechnique(a)){
   m[5]=Math.round(m[5]*1.15)
 }
 boostedMoves.set(key,m);return m
}
moves.burn=[0,1,0,10,2,0,'余火'];
moves.dashSeal=[0,1,0,36,12,0,'雷印'];
const moonX=t=>314*(1-Math.abs(t-16)/16);
const finishers=['moon','storm','blaze','thunder'];
// 预警、攻击判定和场景特效共用同一范围。
function field(p,o){
 const id=finishers.indexOf(p.a);
 if(id===0&&p.aspect===1)return [p.x-423,p.y-264,846,325];
 if(id===0&&p.aspect===2)return [p.x-(p.d>0?70:705),p.y-147,775,200];
 if(id===1&&p.aspect===2)return [p.x-455,p.y-340,910,400];
 if(id===9&&p.aspect===1)return [p.x-(p.d>0?95:650),p.y-202,745,254];
 if(id===9&&p.aspect===2)return [p.x-485,p.y-315,970,382];
 if(id===7&&p.aspect===2)return [p.x-405,p.y-348,810,403];
 if(id===8&&p.aspect===2)return [p.x-(p.d>0?115:655),p.y-168,770,210];
 if(id===4&&p.aspect===2)return [p.x-431,p.y-318,862,403];
 if(id===6&&p.aspect===2)return [p.x-465,p.y-215,930,277];
 if(id===5&&p.bladeForm===2)return [p.x-(p.d>0?22:710),p.y-125,732,152];
 if(id===2&&p.aspect===1)return [p.x-(p.d>0?98:670),p.y-195,768,248];
 if(id===2&&p.aspect===2)return [p.x-480,p.y-226,960,300];
 if(id===3&&p.aspect===2)return [p.x-(p.d>0?137:693),p.y-245,830,305];
 if(id===3&&p.aspect===1&&o.mark)return [o.x-146,0,292,360];
 if(id===3&&o.mark)return [o.x-65,0,130,320];
 const reach=[550,500,495,560,530,565,500,515,535,490][id];
 const rear=[110,500,495,120,255,110,325,515,280,340][id];
 return [p.x-(p.d===1?rear:reach),p.y-260,reach+rear,405]
}
const links=['j1','j2','j3','j4','heel','rush'];
const follow={j1:'j2',rush:'j2',j2:'j3',j3:'j4',j4:'j5',heel:'j5'};
const breakRange=52;
function actor(i,kind,x){
 return {plates:3,forge:0,fracture:0,clash:0,rime:0,thaw:0,shards:0,snowStep:false,meter:0,stance:false,charge:0,channel:0,veil:0,states:{},controlDebt:0,controlClock:0,strike:0,phaseTime:0,perfect:false,iron:0,mirror:0,restore:0,ice:0,i,kind,x,y:310,d:i?-1:1,life:BASE_HP,maxHP:BASE_HP,scroll:equipped[i][kind],power:0,phase3:0,qi:100,empty:0,gasTick:0,beans:startBeans,extraCD:0,duoCD:0,kickOff:0,guard:100,vx:0,vy:0,ground:true,jumps:0,airDash:false,walk:0,
 a:'',f:0,hit:false,cancel:0,stun:0,block:0,hold:false,parry:0,lock:0,regen:0,inv:0,cd:0,dash:0,dc:0,dd:1,slip:0,dodgeCD:0,dodge:false,
 pursue:0,pin:0,phase2:0,toss:0,rebound:0,bounced:false,escapeCD:0,reply:0,landing:0,guardAge:0,runFrame:0,prevMove:'',prevF:0,closeFrames:0,broken:0,chain:0,damage:0,lifts:0,combo:0,sum:0,show:0,skip:-1,down:0,tech:0,buf:[],keys:{},trail:[],flash:0,wasHit:0,evaded:false,wall:0}
}
// 猫侠的受击半宽 12。中心限位、墙反、投射物及墙面均以同一条内沿为准。
const wallInset=2;
// 位置与攻击方向分开。仅保存角色姿态，不存待执行的输入。
const faceDefault=()=>Array.from({length:5},(_,i)=>[0,1].map(()=>({mode:[2,0,0,1,1][i],basic:true,skill:true,air:true,turn:false})));
let faceConfig=faceDefault();
try{const v=JSON.parse(localStorage.getItem('maoFacing10'));if(v?.length===5&&v.every(row=>row.length===2&&row.every(x=>[0,1,2].includes(x.mode))))faceConfig=v}catch{}
function faceGroup(g){return g.run?4:g.rows?3:g.mode}
function faceRule(g,p){return faceConfig[faceGroup(g)][p.i]}
function manual(g,p){return (!p.i||g.mode===2)&&faceRule(g,p).mode!==0}
function forwardAim(g,p,range=145){
 const o=g.p[1-p.i];if(!manual(g,p))return o.x;
 if(faceRule(g,p).mode===1){
 const z=g.forwardTarget?.(p,p.d)||o;
 if((z.x-p.x)*p.d>=0)return z.x
 }
 return cap(p.x+range*p.d,14,g.width-14)
}
function soulCopy(p){
 const data={power:p.power||0,awake:p.awake||0};
 if(p.awake)for(const key of ['school','meter','stance','snow','plates','rime','armor','bladeForm','aspect','fury','snowCD','forge','shards'])if(p[key]!=null)data[key]=p[key];
 return data
}
function soulLoad(p,data){
 if(!data)return;
 p.power=cap(Number(data.power)||0,0,100);p.awake=cap(Math.floor(Number(data.awake)||0),0,900);
 if(p.awake){p.power=0;
 for(const key of Object.keys(soulCopy(p)))if(!['power','awake'].includes(key)&&Object.hasOwn(data,key)&&(typeof data[key]==='boolean'||Number.isFinite(data[key])&&data[key]>=0&&data[key]<=900))p[key]=data[key];
 p.drawAt=0
 }
}
class Arena{
 get wallLeft(){return wallInset+12}
 get wallRight(){return this.width-wallInset-12}

 constructor(mode=0,kinds=[0,1],flat=false){
 this.width=640;this.mode=mode;this.kinds=kinds;this.flat=flat;this.wins=[0,0];this.round=1;this.dummy=0;this.lab=null;this.tryBlock=null;this.seed=19;this.reset();
 }
 reset(){
 this.p=this.kinds.map((k,i)=>actor(i,k,i?416:224));this.finalCut=null;this.t=0;this.left=5400;this.slow=0;this.slowOwner=null;this.reversal=null;this.freeze=0;this.seed=19;this.fields=[];this.shots=[];this.effects=[];this.shake=0;this.end=null;this.intro=this.mode?55:0;this.ai={};this.plan=0;this.feed=[];this.aiHold=0;if(this.stage)useStage(this,this.mapId,this.chaos);
 }
 next(){
 const carry=!this.end.match&&this.p.map(p=>[p,p.bench].filter(Boolean).map(o=>[o.kind,soulCopy(o)]));
 if(!carry){this.round=1;this.wins=[0,0]}else this.round++;
 this.reset();
 if(carry)this.p.forEach((p,i)=>{for(const o of [p,p.bench])if(o)soulLoad(o,carry[i].find(x=>x[0]===o.kind)?.[1])})
 }
 rand(){this.seed=(this.seed*1664525+1013904223)>>>0;return this.seed/4294967296}
 fx(type,x,y,d,color,txt='',n=20){this.effects.push({type,x,y,d,color,txt,n,max:n});if(this.sound)this.sound(type)}
 input(i,key,held={}){
 let p=this.p[i];if(this.end||this.intro||this.drop||this.finalCut)return;
 if(!i)this.feed=[...this.feed.slice(-6),{key,dir:held.u?'↑':held.s?'↓':held.l?'←':held.r?'→':'',t:this.t}];
 // 只传递到当前模拟步。停帧内除了即时替身，输入不跨帧。
 const cmd={key,side:!!(held.r||held.l),u:!!held.u,s:!!held.s,x:+!!held.r- +!!held.l,frame:this.t};
 if(key==='wake'){this.action(p,cmd);return}
 if(key==='escape'){if(p.stun||p.down||p.ice||p.toss||p.states.root){
 const cd=p.escapeCD;this.action(p,cmd);if(!cd&&p.escapeCD&&manual(this,p))p.facing=p.d=cmd.x||p.d
 }return}
 if(this.freeze||this.slow||p.stun&&!p.down||p.block||p.down&&key!=='k')return;
 if(p.down&&key==='k'&&p.down>=14){p.down=p.stun=0;p.inv=Math.max(p.inv,18);this.fx('notice',p.x,p.y-62,p.d,p.kind,'受身');return}
 if(this.reversal?.actor===p)return;
 if(!manual(this,p))return this.action(p,cmd);
 const opt=faceRule(this,p),old=p.d,a=p.a,oldF=p.f,dash=p.dash,dc=p.dc;
 const canTurn=(p.ground||opt.air)&&(!a||(key==='j'?opt.basic:opt.skill));
 const dir=canTurn&&cmd.x||p.facing||old;
 p.d=dir;
 this.action(p,cmd);
 if(p.a!==a||p.f!==oldF||p.dash!==dash||p.dc!==dc||!a&&!dash){
 p.facing=dir;p.d=dir
 }else p.d=old
 }
 think(){
 const [a,b]=this.p,dx=a.x-b.x,d=Math.abs(dx),dy=a.y-b.y;
 if(!this.mode&&this.drill==='defend'){
   const n=this.practice=(this.practice||0)+1;
   if(n===1)this.fx('notice',b.x,b.y-58,b.d,b.kind,'准备',32);
   if(n===46)this.fx('notice',b.x,b.y-58,b.d,b.kind,'出招',16);
   if(n===60)this.input(1,'j');
   if(n>=192&&!a.a&&!b.a&&!a.stun&&!b.stun&&!a.down&&!b.down&&a.ground&&b.ground){
     this.practice=0;a.x=300;b.x=338;a.life=a.maxHP;b.life=b.maxHP;a.escapeCD=0;a.beans=startBeans
   }
   return {j:n>=60&&n<138}
 }
 if(!this.mode){
   if(this.dummy===4&&b.stun&&b.chain>=2&&b.beans&&!b.escapeCD)this.input(1,'escape');
   if(this.dummy===3||this.dummy===5){
     if(this.tryBlock==null||a.a&&a.a!==this.readMove)this.tryBlock=this.rand()<.5;
     this.readMove=a.a;
     return {s:!!this.tryBlock&&!b.stun}
   }
   return {s:this.dummy===1}
 }
 if(this.mode===2)return {};
 if(--this.plan<=0){
 const tier=this.tier??2;this.plan=[24,15,8,6,4][tier]+Math.floor(this.rand()*[17,12,9,8,4][tier]);this.ai={};let k=this.ai,r=this.rand();
 const press=key=>{
   if(key==='i'&&nineBooks[b.kind]){const stage=b.phase3?2:b.phase2?1:0;
     const reach=nineBooks[b.kind].map(row=>row[stage][5]);
     const edge=a.x<55||a.x>this.width-55;
     k.u=dy< -22||(!a.ground&&dy<0)||(!edge&&r<.23&&d<reach[1]);
     k.s=!k.u&&(a.hold||dy>23||d>reach[0]&&reach[2]>reach[0]||d<95&&r>(edge?.53:.73));
     if(b.kind===9&&b.phase2&&(a.stun||!a.ground))k.s=false;
     if(b.kind===9&&b.phase3&&a.ground)k.u=false}
   this.input(1,key,k)
 };
 if(a.a&&finishers.includes(a.a)&&b.scroll===10&&!b.extraCD&&!b.a&&!b.stun&&r<.65){press('extra');return k}
 if(b.stun&&b.beans&&!b.escapeCD&&(b.chain>=3||b.life<b.maxHP*.2&&b.chain>=2)&&r<.62){k[dx>0?'l':'r']=true;press('escape');return k}
 if(!b.stun&&!b.a&&!b.cd&&a.stun&&dy< -12&&dy> -95&&d<90){press('i');return k}
 if(!this.run&&tier>=3&&!b.a&&!b.stun&&!b.cd&&d<115&&a.a&&a.f>this.timeline(a).last&&r<.78){press('i');return k}
 if(this.stage&&navigate(this,b,a,k,press))return k;
 if(!b.stun&&!b.phase2&&!b.phase3&&r<[.64,.37,.11,.045,.025][tier]){if(d<110)k.s=true;return k}
 if(tier<2&&!b.stun)r=this.rand();
 if(b.phase2||b.phase3)press('i');
 else if(a.hold&&d<42&&r>.64){k.s=true;press('uShot')}
 else if(!b.stun&&!b.a&&b.beans>=4&&d<88&&Math.abs(dy)<40&&!a.hold&&!a.inv&&(a.stun||a.life<=a.maxHP*(b.awake?.30:.25)))press('o')
 else if(a.hold&&b.ground&&!b.a&&d<breakRange&&r<.55){k[dx>0?'r':'l']=true;press('j')}
 else if(b.stun){if(r<.4)press('k')}
 else if(b.a&&b.hit&&b.cancel){if(b.a==='lift')press('k');else if(b.a==='air')press('i');else press('j')}
 else if(a.a&&guardTier(this,a)>=2&&d<98&&!b.a&&b.qi>=12&&!b.dc&&r<.55){k[dx>0?'l':'r']=true;press('lDash')}
 else if(a.a&&d<80&&r<([.55,.5,.42,.32,.22][tier])){k.s=true}
 else if(tier>2&&!b.a&&d<=[0,0,0,140,195][tier]&&Math.abs(dy)<53&&r<(tier===4?.75:.49)){
   if(b.beans>=4&&!a.phaseTime&&d<=95)press('o');else if(tier===4&&d<=48&&r<.56)press('j');else if(!b.cd)press('i');else if(d<54)press('j');else if(!b.dc&&b.qi>=dashPrice(b)){k[dx>0?'r':'l']=true;press('lDash')}else press('uShot')
 }
 else if(!b.a&&!b.cd&&d>48&&d<Math.min(148,nineBooks[b.kind][0][0][5]+25)&&Math.abs(dy)<48&&r<.49)press('i')
 else if(d>48){
 k[dx>0?'r':'l']=true;
 if(dy < -40&&b.ground)press('k');
 else if(r<.26&&Math.abs(dy)<65)press('uShot');else if(r>.78&&d>95&&b.qi>=35)press('lDash')
 }else if(dy>46&&b.ground&&b.y<310){k.s=true;press('k')}
 else if(b.beans>=4&&!a.phaseTime)press('o');
 else if(a.a&&r<.15){k.s=true}
 else if(r<.22&&!b.extraCD)press('extra');else if(r<.43&&!b.cd)press('i')
 else {if(r>.78)k.u=true;press('j')}
 }
 return this.ai
 }
 start(p,a){
 p.nine=null;p.shotLink=0;
 const previous=p.lowBeat&&p.beatMove===p.a?p.lowBeat:/^j[1-4]$/.test(p.a)?Number(p.a[1]):0;
 const chasing=p.a==='low'&&p.lowLink&&(a==='lift'||a===lowArts[p.kind][2]);
 p.lowBeat=a==='low'||chasing?Math.min(5,previous+1):0;p.beatMove=p.lowBeat?a:'';
 Object.assign(p,{reboundDive:false,lowLink:false,skyAt:undefined,skyAim:undefined,skyBox:null,reply:0,prevBoost:p.boost,lane:0,boost:!!p.awake,prevMove:p.a,prevF:p.f,a,f:0,hit:false,cancel:0,inv:0,hold:false,parry:0,walk:0,dash:0,slip:0});
 if(finishers.includes(a)&&this.sound)this.sound('seal'+p.kind);
 if(specials.includes(a)){p.cd=awakeCD(p,skillCooldown);p.phase2=p.phase3=0;p.earned=false;p.soulRoom=24}
 if(a.startsWith('scroll')){
   // 起手锁定落点，留给对手走位时间。
   p.sealX=forwardAim(this,p);
   const buff={scroll0:'gust',scroll2:'stone',scroll3:'fleet'}[a];
   if(buff)applyState(p,buff,180);
   p.originX=p.x;p.impact=null;
   p.chill=0;p.bladeHits=0;p.chillScale=0;p.extraCD=awakeCD(p,scrolls[p.scroll][2]*60);p.extraEarned=false;
   this.fx('notice',p.x,p.y-61,p.d,p.kind,scrolls[p.scroll][0],22)
 }
 if(a==='extra'){
   const o=this.p[1-p.i];p.phase3=0;if(!manual(this,p))p.d=Math.sign(o.x-p.x)||p.d;
   if(!nineBooks[p.kind])this.fx('notice',p.x,p.y-61,p.d,p.kind,extraSkills[p.kind][6],22)
 }
 if(a==='second'){
   const o=this.p[1-p.i];p.phase2=0;
   if(!p.kind&&!nineBooks[0]&&Math.abs(o.x-p.x)<148){
     this.fx('dash',p.x,p.y,p.d,0,'',10);
     const to=o.x+p.d*38;
     if(to>=14&&to<=(this.width-14))p.x=to
   }
   if(!manual(this,p))p.d=Math.sign(o.x-p.x)||p.d;
   if(!nineBooks[p.kind])this.fx('notice',p.x,p.y-63,p.d,p.kind,arts[p.kind][0][6],22)
 }
 if(finishers.includes(a)){p.beans=Math.max(0,p.beans-4);p.ultPaid=false}
 }
 timeline(p){
   const chase=p.floorChase||0;
   if(!p.a)return {phase:p.down?'倒地':p.stun?'硬直':p.dash?'冲刺':!p.ground?(p.vy<0?'上升':'下落'):p.hold?'格挡':'待机',total:0,window:0,chase};
   const [start,active,recovery]=activeMove(p),last=start+active;
   return {start,last,chase,total:last+recovery,phase:p.f<=start?'前摇':p.f<=last?'生效':'后摇',window:p.cancel}
 }
 canJumpLink(p){return !!(p.cancel&&p.ground&&['j3','j4'].includes(p.a)&&!p.states.root)}
 canNineLink(p){
   const o=this.p[1-p.i];
   return !!(p.nine&&p.a===p.nine.a&&p.nine.stage<2&&p.cancel&&p.hit&&(p.phase2||p.phase3)&&!p.stun&&o.stun&&!o.toss&&!o.inv&&!o.down)
 }
 canDashLink(p){
  return !!(p.cancel&&!p.evaded&&(this.canNineLink(p)||links.includes(p.a)||p.a==='riposte'&&p.kind<2||['air','air2'].includes(p.a)))
 }
 action(p,b){
 const k=b.key,a=p.a;
 if(k==='extra'&&p.scroll===11&&(p.ice||p.toss))return true;
 if(k==='escape'){
   if(!p.beans||p.ultLock||p.escapeCD||!p.life||p.a||!(p.stun||p.ice||p.toss||p.down||p.states.root))return true;
   const foe=this.p[1-p.i],side=foe.d||1;
   let x=foe.x-48*side;
   if(x<14||x>(this.width-14))x=foe.x+60*side;
   if(b.x||b.s||b.u)x=p.x+(b.x||0)*166;
   x=cap(x,this.wallLeft,this.wallRight);
   if(!b.s&&!b.u&&Math.abs(x-foe.x)<31)x=cap(foe.x+(foe.x<this.width/2?58:-58),this.wallLeft,this.wallRight);
   let y=b.u?Math.max(42,p.y-106):b.x||b.s?p.y:foe.y;
   for(const [l,r,h,type] of this.tiles||[])if(type==='rock'&&x>=l-10&&x<=r+10&&y>h)y=h;
   cleanseSoul(p);
   this.fx('decoy',p.x,p.y,p.d,p.kind,'',26);
   Object.assign(p,{x,y,d:Math.sign(foe.x-x)||p.d,vx:0,vy:b.u?-3:0,ground:y===310,jumps:y===310?0:1,
    a:'',ice:0,fall:false,stun:0,chain:0,lifts:0,damage:0,wasHit:0,flash:0,inv:36,escapeCD:900,beans:p.beans-1,
    buf:[],floorPending:false,floorUsed:false,floorChase:0,pin:0,toss:0,rebound:0,bounced:false,mark:0,hold:false,reply:0,airDash:false,skip:-1,trail:[]});
   delete p.states.root;p.controlDebt=p.controlClock=0;
   foe.pursue=foe.floorChase=foe.cancel=0;foe.combo=foe.sum=foe.show=0;
   this.fx('notice',x,p.y-62,p.d,p.kind,'替身',26);this.shake=3;return true
 }
 if(p.block||p.stun||p.down)return false;
 const o=this.p[1-p.i],dx=o.x-p.x,dist=Math.abs(dx),inDash=p.dash>0;
 if((!manual(this,p)||dx*p.d>=0)&&k==='j'&&p.floorChase&&p.ground&&o.floorUsed&&o.stun&&!o.inv&&dist<128&&(!a||a==='dive'||monkGrab(p,a))){
   p.floorChase=0;if(!manual(this,p))p.d=Math.sign(dx)||p.d;p.vx=p.d*Math.max(0,dist-34)*.3;
   this.start(p,'lift');return true
 }
 if((!manual(this,p)||dx*p.d>=0)&&k==='j'&&p.pursue&&o.stun&&o.bounced&&dist<155&&(!a||['j5','second','grab'].includes(a))){
   p.pursue=0;if(!manual(this,p))p.d=Math.sign(dx)||p.d;
   p.vx=p.d*Math.max(0,dist-40)*.31;
   if(p.kind===3){
     p.ground=false;p.jumps=1;p.vy=cap((o.y-p.y)/5+o.vy,-12,-3);
     this.start(p,'air')
   }else this.start(p,p.kind===0?'rush':'j3');
   return true
 }
 // A fresh press may resume a chain on a confirmed normal, projectile or dash.
 const resumed=!!(p.cancel&&(links.includes(a)||airborne.includes(a)||a==='rush'||a==='shot'&&p.shotLink));
 if(k==='i'&&p.kind===9&&o.toss)return false;
 if(k==='i'&&p.phase3&&(!inDash||stride.length-p.dash>=3)&&(!a||a==='second'||resumed)&&!(p.kind===9&&a==='second'&&p.nine?.row===2&&!p.hit&&p.f<24)){
   if(nineBooks[p.kind])return nineStart(this,p,b,2);
   this.start(p,'extra');return true
 }
 if(k==='i'&&p.phase2&&(!inDash||stride.length-p.dash>=3)&&(!a||a===openers[p.kind]||resumed)){
   if(nineBooks[p.kind])return nineStart(this,p,b,1);
   this.start(p,'second');return true
 }
 if(k==='uShot'&&b.s&&(!manual(this,p)||dx*p.d>=0)&&dist<=moveOf(p.kind,'grab')[5]+12&&p.ground&&!inDash&&!a){if(!manual(this,p))p.d=Math.sign(dx)||p.d;this.start(p,'grab');return true}
 if(a==='low'&&p.lowLink&&p.cancel&&k==='j'&&p.ground&&o.stun&&!o.inv&&!o.down){
   if(!manual(this,p))p.d=Math.sign(dx)||p.d;
   this.start(p,b.u?'lift':lowArts[p.kind][2]);return true
 }
 if(k==='i'&&(p.phase2||p.phase3||p.ninePending))return false;
 const basic=links.includes(a)||a==='riposte'&&p.kind<2;
 // 空挥仅开放普攻派生，不允许无代价冲刺取消。
 const whiff=links.includes(a)&&!p.hit&&p.f>this.timeline(p).last;

 if(a&&!(k==='lDash'&&p.f>this.timeline(p).last&&(melee(a)||tierOf(a)===1))&&!((whiff||links.includes(a)&&p.hit)&&k==='j')&&!(p.cancel&&(
    (this.canNineLink(p)&&k==='j')||(p.shotLink&&a==='shot'&&k==='i')||
    ((p.kind===9&&p.vault||p.elementStep||p.twinStep)&&a==='rush'&&k==='i')||(basic&&['j','i','extra','uShot'].includes(k))||
    (a==='breach'&&k==='j'&&p.f>=moves.breach[0]+5)||
    (['j','k'].includes(k)&&(a==='lift'||(p.kind===5&&p.windLink&&p.cancel)||(a==='riposte'||a==='second'||a==='grab'||a==='rush'&&p.elementStep)&&p.kind===3)&&o.stun&&!o.ground&&!o.toss)||
    (airborne.includes(a)&&['j','i'].includes(k))||
    (k==='k'&&!b.s&&this.canJumpLink(p))||(k==='lDash'&&this.canDashLink(p)))))return false;
 if((k==='i'&&p.cd)||(k==='extra'&&p.extraCD)||(k==='o'&&p.beans<4))return true;
 if(inDash){
   if(k==='lDash'||k!=='j'&&stride.length-p.dash<2)return false;
   if(!manual(this,p)&&k!=='k'&&dist>1)p.d=Math.sign(dx)
 }
 if(p.states.root&&(k==='k'||k==='lDash'))return true;
 if(k==='k'){
 if(b.s&&p.ground){
 if(p.y<310){p.skip=(this.tiles||pads).findIndex(q=>q[2]===p.y&&q[0]<=p.x&&p.x<=q[1]);if(this.tiles?.[p.skip]?.[3]==="rock")return true;p.coyote=0;p.ground=false;p.y+=2;p.vy=1}
 return true
 }
 let wall=!p.ground&&(p.x<=30||p.x>=this.width-30)?p.x<this.width/2?1:-1:0;
 if(wall&&p.jumps<2){p.vx=wall*12;p.wall=wall;p.vy=-10;p.jumps=2;p.kickOff=9;
  this.fx('dash',p.x,p.y-12,wall,p.kind,'',14);this.fx('notice',p.x,p.y-52,wall,p.kind,'蹬墙',18)}
 else {if(p.coyote)p.jumps=0;p.coyote=0;if(p.jumps>=(p.awake?3:2))return false;p.vy=p.jumps?-8.52:-9.55;if(p.ground&&this.stage){p.vx+=p.ride||0;p.vy+=p.rise||0}p.jumps++;if(p.jumps===3)this.fx('notice',p.x,p.y-45,p.d,p.kind,'踏云',16)}
 if(inDash){if(!p.kickOff)p.vx=p.dd*3.8;p.dash=0;p.inv=0}
 p.ground=false;p.a='';p.cancel=0;p.hold=false;p.slip=0;this.fx('dust',p.x,p.y,p.d,p.kind,'',12);return true
 }
 if(k==='lDash'){
 if(p.dc||(!p.ground&&p.airDash))return false;
 

 if(p.qi<dashPrice(p))return true;
 if(!manual(this,p)||dx*p.d>=0){
 if((p.kind===2||p.kind===3)&&elementStride(this,p,o,b))return true;
 if(p.kind<2&&twinStride(this,p,o,b))return true;
 if(p.kind===9&&vaultPalm(this,p,o,b))return true;
 if(p.kind===8&&shadowStep(this,p,o,b))return true;
 if(p.kind===6&&ironStep(this,p,b))return true;
 if(p.kind===4&&moonStep(this,p,o,b))return true;}
 if(!p.ground)p.airDash=true;
 p.qi-=dashPrice(p);p.gasTick=0;if(!p.qi)p.empty=90;
 if(a)p.evaded=true;
 p.snowStep=p.kind===7&&b.u&&p.meter>0;
 if(p.snowStep){
   if(crimsonArt(this,p,'snowWake'))this.fields.push({p,kind:7,aspect:p.awake?p.school:0,heroField:'frostwall',x:p.x,y:p.y,wait:12,r:32,life:51,age:0,d:p.d});
   p.meter--;p.ground=false;p.jumps=Math.max(p.jumps,1);p.airDash=true;
   this.fx('notice',p.x,p.y-66,p.d,7,'雪渡',18)
 }
 p.a='';p.cancel=0;p.dash=stride.length;p.dd=b.x||p.d;p.dc=stride.length;
 p.nearMiss=false;p.dodge=!p.dodgeCD;if(p.dodge)p.dodgeCD=30;
 p.inv=0;p.hold=false;p.slip=0;p.vx=0;
 this.fx('dash',p.x,p.y,p.dd,p.kind,'',13);return true
 }
 if(k==='j'){
   if(this.canNineLink(p))if(!manual(this,p))p.d=Math.sign(dx)||p.d;
   let next;
   if(a==='lift'||(p.kind===5&&p.windLink&&p.cancel)||(a==='riposte'||a==='second'||a==='grab'||a==='rush'&&p.elementStep)&&p.kind===3){
     p.ground=false;p.jumps=1;p.vy=-9;p.vx=p.d*Math.max(0,dist-35)*.2;
     this.fx('dust',p.x,p.y,p.d,p.kind,'',12);next='air'
   }else if(!p.ground)next=b.s||a==='air3'?'dive':a==='air'?'air2':a==='air2'?'air3':'air';
   else if(a==='riposte'&&!b.u)next='j1';
   else if(b.u||b.s)next=b.u?'lift':'low';
   else if(inDash||p.slip)next='rush';
   // 只有起手可出裂门靠。朝向取自对手方位，左右输入均可。
   else if(!a&&b.side&&p.closeFrames&&dist<=64&&(!manual(this,p)||dx*p.d>=0)){
     if(!manual(this,p))p.d=Math.sign(dx)||p.d;next='breach'
   }
   else if(a==='j2'&&b.x===p.d)next='wheel';
   else next=follow[a]||'j1';
   this.start(p,next);
   p.reboundDive=next==='dive'&&a==='air3'&&!!b.u;
   if(next==='lift'||next==='low')this.fx('notice',p.x,p.y-69,p.d,p.kind,moveOf(p.kind,next)[6],18);
   return true
 }
 if(k==='extra'&&p.scroll>=8){
   const n=p.scroll;
   if(n===8&&p.beans>=6){this.fx('notice',p.x,p.y-66,p.d,p.kind,'豆已满',25);return true}
   p.extraCD=awakeCD(p,scrolls[n][2]*60);
   if(n===8){p.beans=Math.min(6,p.beans+2);p.restore=36}
   if(n===9)p.mirror=36;
   if(n===10){p.phaseTime=90;p.perfect=false}
   if(n===11){if(this.run&&!p.i)p.guard=100;else p.iron=300}
   if(n>=12){
     const e={p,n,x:p.x,y:p.y,d:p.d,age:0,blades:3,delay:0};
     if(n===14)e.x=cap(p.x+p.d*125,20,(this.width-20));
     if(n===15){
       applyState(p,"ambush",90);
       const d=Math.sign(o.x-p.x)||p.d;
       const behind=o.x+42*d;
       p.x=cap(dist<=240?(behind<14||behind>(this.width-14)?o.x-d*42:behind):p.x+d*150,14,(this.width-14));
       p.d=Math.sign(o.x-p.x)||d;p.vx=0;e.end=p.x
     }
     this.fields.push(e)
   }
   this.fx('notice',p.x,p.y-66,p.d,p.kind,scrolls[n][0],30);
   if(this.sound)this.sound('scroll'+[1,7,0,2,4,6,5,3][n-8]);
   return true
 }
 if(k==='extra'){this.start(p,'scroll'+p.scroll);return true}
 if(k==='uShot'){
   if(p.qi<15)return true;
   p.qi-=15;p.gasTick=0;if(!p.qi)p.empty=90;
   this.start(p,'shot');p.lane=b.u?1:b.s?-1:0;
   if(p.lane)this.fx('notice',p.x,p.y-68,p.d,p.kind,branches[p.kind][p.lane>0?2:3],20);
   return true
 }
 if(k==='i'&&nineBooks[p.kind])return nineStart(this,p,b,0);
 if(k==='i'&&p.kind>=4){
   this.start(p,b.u?'up'+p.kind:b.s?'down'+p.kind:openers[p.kind]);return true
 }
 if(k==='i'){this.start(p,b.u?p.kind?'fan':'rise':b.s?p.kind?'counter':'back':p.kind?'snow':'pierce');return true}
 if(k==='o'){this.start(p,finishers[p.kind]);return true}
 return false
 }
 step(p,o,k){
 if(this.reversal?.actor===p){p.buf=[];return}
 const x=p.kickOff?p.wall:+!!k.r- +!!k.l,wasGround=p.ground;
 if(p.landing)p.landing--;
 for(const f of ['floorChase','pursue','kickOff','reply','stun','broken','block','slip','dodgeCD','dc','lock','inv','regen','show','flash','tech','down','wasHit'])if(p[f])p[f]--;
 // 点按与长按都必须完成整段收招，不能借下一发提前取消。
 const finished=p.a&&p.f>=this.timeline(p).total;
 const fired=finished&&p.a==='shot';
 if(finished){
   
   if(p.a==='wheel')this.start(p,'heel');
   else {p.a='';p.cancel=0}
 }
 if(!p.stun&&!p.down&&!p.a&&!p.dash&&!p.block&&!p.hold&&!p.ice&&!p.toss){
 if(manual(this,p)){
 const dir=(p.ground||faceRule(this,p).air)?x:0;
 p.d=p.facing=dir||p.facing||p.d
 }else if(Math.abs(o.x-p.x)>1)p.d=Math.sign(o.x-p.x)
 }
 if(!p.broken&&p.guard===0&&!p.block)p.guard=50;
 if(!p.stun&&!p.down){p.grabbed=false;p.chain=p.damage=p.lifts=p.rebound=0;p.bounced=false;p.floorUsed=p.floorPending=false;o.floorChase=0;o.evaded=false}
 if(p.hold&&!k.s){p.lock=12;p.hold=false;p.parry=0}
 if(p.down===1)p.inv=Math.max(p.inv,19);
 if(fired&&k.uShot&&!k.s&&!p.a&&!p.dash&&p.qi>=15)
   this.action(p,{key:'uShot',x:0,u:k.u});
 const free=!p.stun&&!p.down&&!p.dash&&!p.a&&!p.block;
 if(free&&k.s&&p.ground){p.hold=true}
 else if(!p.block){p.hold=false;p.parry=0}
 if(p.hold)p.regen=45;else if(!p.regen)p.guard=Math.min(100,p.guard+1);
 p.guardAge=p.hold||p.block?p.guardAge+1:0;
 p.walk=free&&!p.hold&&!p.states.root?x:0;
 p.runFrame=p.walk?(p.runFrame+1)%16:0;
 const slow=Math.max(p.states.scorch?.30:0,p.states.cold?[.40,.25,.40,.55][p.rime||0]:p.states.wind?.35:p.states.pull?.30:0);
 let speed=p.walk*(p.states.gust?1.30:p.states.fleet?1.20:1)*awakeRun(p)*(1-slow*(p.iron?.5:1))*(p.phaseTime&&p.perfect?1.4:1)*(p.ground?4.55:3.95);
 if(p.cancel)p.cancel--;
 if(p.dash){
   const n=stride.length-p.dash;
   speed=p.dd*stride[n];
   if(p.snowStep){speed*=1.22;p.vy=n<5?-7:1}
   else if(!p.ground)p.vy=-.56;
   if(p.dodge&&n>=2&&n<=5)p.inv=1;
   if(!--p.dash){p.slip=4;if(manual(this,p)&&faceRule(this,p).turn)p.facing=p.d=Math.sign(o.x-p.x)||p.d}
 }
 if(p.a){
 let a=p.a,m=activeMove(p);
 if(p.kind===2&&a==='palm'&&!p.nine?.row&&p.f===4&&k.i&&p.charge<35){
   p.charge++;p.f--;
   if(p.charge===10||p.charge===35)this.fx('notice',p.x,p.y-72,p.d,2,p.charge===35?'满炉':'聚焰',15);
   if(p.charge===20)this.fx('notice',p.x,p.y-72,p.d,2,'炉心 · 破防',20)
 }
 if(p.kind>=4&&a===openers[p.kind]&&!p.nine?.row&&roster[p.kind].hold&&p.f===4&&k.i&&p.charge<45){
   p.charge++;p.f--
 }
 p.f++;
 if(a==='second'&&monkGrab(p,a)&&p.f===24&&!p.phase3)p.phase3=linkFrames;
 let f=p.f-m[0];
 // 命中立即开放续段，未命中完整打完有效帧再开放，避免提前截掉判定。
 if(f===m[1]){
   if(a===openers[p.kind]&&!p.phase2)p.phase2=linkFrames;
   if(a==='second'&&!p.phase3&&!monkGrab(p,a)&&!(p.kind===9&&o.toss))p.phase3=linkFrames
 }
 if((a==='scroll2'&&(f===7||f===13))||(a==='scroll7'&&f===17)||(a==='scroll6'&&(f===6||f===11)))p.hit=false;
 if(a==='scroll5'&&f===14)this.fields.push({p,x:p.x,y:p.y,r:m[5],age:0});
 if(f===1&&a.startsWith('scroll')&&this.sound)this.sound(a);
 if(a==='scroll7'&&p.f<=8)speed=-p.d*8;
 if(a==='scroll3'&&f>0&&f<=6)speed=p.d*34;
 if(a==='extra'&&p.kind>=2&&p.kind<4&&f<=1){
   const gap=(o.x-p.x)*p.d;
   speed=p.d*Math.min(20,Math.max(0,gap-32));
   if(p.kind===0&&f<1)p.inv=2
 }
 if(a==='extra'&&!p.kind&&f>1&&f<=4)speed=p.d*13;
 if(a==='extra'&&p.kind===3&&!p.nine&&f===1){p.vy=-6;p.ground=false;p.jumps=1}
 if(a==='riposte'&&f<=1)speed=p.d*Math.min([12,4,6,9][p.kind],Math.max(0,(o.x-p.x)*p.d-34));
 if(a==='rush'&&f<=m[1]&&(!p.lowBeat||f>=-4)){
   speed=p.d*Math.min(f<=1?23:8,Math.max(0,(o.x-p.x)*p.d-27))
 }
 if(a==='low'&&f>=-3&&f<=1&&p.ground)speed=p.d*Math.min(lowArts[p.kind][5],Math.max(0,(o.x-p.x)*p.d-32));
 if(p.prevMove==='low'&&a!=='low'&&a===lowArts[p.kind][2]&&a!=='rush'&&f<=1)speed=p.d*Math.min(9,Math.max(0,(o.x-p.x)*p.d-33));
 if(a==='breach'&&f>=-2&&f<=2)speed=p.d*Math.min(4.8,Math.max(0,(o.x-p.x)*p.d-35));
 if(a==='wheel'||a==='heel')speed=p.d*(f<=m[1]?1.85:0);
 if(airborne.includes(a)&&!p.ground) speed=p.d*Math.min(3,Math.max(0,(o.x-p.x)*p.d-34));
 if(a==='dive'&&f>=0&&!p.ground){p.vy=12;speed=p.d*2.4}
 if(a==='dive'&&!p.ground&&f===m[1]&&!p.hit)p.f--;
 if(f===1){
 if(finishers.includes(a)){p.skyAt=this.t;p.skyBox=field(p,o);p.skyAim=cap(o.x,p.skyBox[0],p.skyBox[0]+p.skyBox[2])}
 if(a==='shot'){
   p.shotId=(p.shotId||0)+1;
   // 出手时锁定直线，之后可跳开。投射物只在碰撞或飞出擂台时消失。
   const v=p.kind>=4?roster[p.kind].velocity:[12.8,8.9,9.1,10.2][p.kind],x0=p.x+20*p.d,y0=p.y-30;
   const near=closeShotTarget(this,p);
   const ranged=near||(manual(this,p)?{x:p.x+220*p.d,y:p.y}:o);
   const limit=near?v*1.45:4.8;
   const vy=cap((ranged.y-p.y)*v/Math.max(near?16:40,Math.abs(ranged.x-x0)),-limit,limit);
   const duration=Math.max(4,Math.abs(ranged.x-x0)/v);
   const lane=p.lane||0,empowered=lane===1&&p.kind===5&&p.meter>0;
   if(empowered){p.meter--;this.fx('notice',p.x,p.y-72,p.d,5,'剑意 · 裂空',20)}
   this.shots.push(forgeRange(this,p,ranged,{owner:p,shotId:p.shotId,source:p.kind,x:x0,y:lane<0?Math.min(298,p.y-10):y0,v:p.d*v,vy:lane<0?0:vy,age:0,duration,trail:[],lane,mudra:p.kind===9&&p.boost,empowered,blizzard:p.kind===7&&p.boost,blood:p.kind===4&&p.boost}))
 }
 if(a==='rise'||a==='fan'){p.vy=-6;p.ground=false;p.jumps=1}
 if(this.sound)this.sound(({j1:'claw',j2:'turn',j3:'sweep',j4:'knee',j5:'finish',breach:'crush',wheel:'turn',heel:'finish',dive:'finish',rush:'finish',shot:'wave'})[a]||'swish')}
 if(f>0&&f<=m[1]){
 if(a==='pierce')speed=17*p.d;
 if(a==='back')speed=-10*p.d;
 if(['j1','j2','lift','j3','j4','j5'].includes(a))
    speed=(styles[p.kind].stride[+a[1]-1]||2.2)*p.d;
 if(a==='rise')speed=p.d*2.2
 }
 }
 if((p.kind===2||p.kind===3)&&p.a){
   const f=p.f-activeMove(p)[0],gap=(o.x-p.x)*p.d,fire=p.kind===2;
   if(p.a==='palm'&&f>=-2&&f<=3)speed=p.d*cap(gap-38,0,p.charge>=20?22:12);
   if(fire&&p.a==='rush'&&p.elementStep&&f<=4)speed=p.d*cap(gap-38,0,29);
   if(/^j[1-5]$/.test(p.a)&&p.ground&&f>=-2&&f<=1){
     const n=+p.a[1]-1;speed=p.d*cap(gap-36,0,(fire?[6,7,10,6,8]:[9,6,10,11,9])[n])
   }
 }
 if(p.kind<2&&p.a){
   const f=p.f-activeMove(p)[0],gap=(o.x-p.x)*p.d;
   if(/^j[1-5]$/.test(p.a)&&f>=-2&&f<=1&&p.ground){
     const n=+p.a[1]-1;
     speed=p.d*cap(gap-(p.kind?55:32),0,(p.kind?[3,4,3,5,6]:[7,9,6,10,9])[n])
   }
   if(p.a==='pierce'&&f>=-3&&f<=0)speed=p.d*cap(gap-43,0,p.aspect===2?31:19);
   if(p.a==='snow'&&f>=-4&&f<1)speed=p.d*cap(gap-82,0,12);
   if(p.a==='second'&&f>=-3&&f<=0)speed=p.d*cap(gap-(p.kind?68:34),0,p.kind?12:20)
 }
 const motionTarget=p.a&&manual(this,p)&&(o.x-p.x)*p.d<0&&!p.hit?{...o,x:p.x+p.d*430,y:p.y,mark:0,stun:0,rime:0}:o;
 if((p.kind===2||p.kind===3)&&p.a&&p.nine?.a===p.a)speed=elementMotion(this,p,motionTarget,p.f-activeMove(p)[0]);
 if(p.kind<2&&p.nine?.a===p.a&&p.a)speed=moonMotion(this,p,motionTarget,p.f-activeMove(p)[0],k);
 if(p.kind>=4)speed=heroMotion(this,p,motionTarget,speed);
 if(p.kind===4&&!p.a&&!p.dash&&p.fury&&!p.awake)speed*=1.18;
 // 有效帧内踏步追身，空挥不吸附，不改变原有攻击盒。
 if(/^j[1-5]$/.test(p.a)&&speed*p.d>0&&p.ground&&Math.abs(o.y-p.y)<44&&!p.hit){
   const gap=(o.x-p.x)*p.d;
   if(gap>40&&gap<moveOf(p.kind,p.a)[5]+16)speed+=p.d*Math.min([0,1,1.4,1.8,2,3][normalRank[p.a]],(gap-40)*.22)
 }
 // 普攻随目标跟进，给前伸的手脚留出空间，避免两人重叠。
 if(['j1','j2','j3','j4','j5','wheel','heel','rush'].includes(p.a)&&speed*p.d>0)
   speed=p.d*Math.min(Math.abs(speed),Math.max(0,(o.x-p.x)*p.d-40));
 if(p.awake&&(p.a||p.dash||Math.abs(speed)+Math.abs(p.vx)>1||Math.abs(p.vy)>2)){
  if(!(this.t%2))p.trail.unshift({x:p.x,y:p.y,t:12,d:p.d,dash:p.dash,a:p.a,f:p.f,echo:true,walk:p.walk,ground:p.ground,vy:p.vy})
 }else if(p.dash||p.a==='moon'||p.a==='pierce'||p.a==='rush'&&p.f<8){p.trail.unshift({x:p.x,y:p.y,t:6,d:p.d,dash:p.dash,a:p.a,f:p.f})}
 p.trail=p.trail.filter(t=>--t.t>0);
 if(p.ice&&p.stun)return;
 if(p.pin&&p.stun){p.pin--;return}
 const old=p.y;
 if(this.relic&&this.mapId===5&&p.ground&&!p.stun&&!p.a&&!p.hold){p.glide=speed?speed*.68:(p.glide||0)*.83;if(!speed)speed=p.glide}else p.glide=0;
 const proposed=p.x+speed+p.vx;
 p.x=cap(proposed,this.wallLeft,this.wallRight);
 if(proposed!==p.x&&!p.rebound){
  if(Math.abs(p.vx)>4||p.dash===1)this.fx('dust',p.x,p.y,p.d,p.kind,'',10);
  p.vx=0
 }
 // 只有被击飞并触墙才反弹。一次连段限一次，触发后给出追击时间。
 if(p.rebound&&!p.bounced&&p.stun&&!p.inv&&((p.x===this.wallLeft&&p.vx<0)||(p.x===this.wallRight&&p.vx>0))){
   const type=p.rebound-1,d=p.x===this.wallLeft?1:-1;
   o.pursue=22;p.pin=type===2?6:0;p.rebound=0;p.bounced=true;p.fall=false;p.ground=false;
   p.vx=d*[9,16,5,8][type];p.vy=[-4,-5,-6,-8][type];p.stun=[30,34,40,38][type];
   this.shake=6;this.fx('wallBurst',p.x,p.y-28,d,type,arts[type][4],30)
 }else p.vx*=p.rebound ? .91 : .76;
 p.vy+=.56;p.y+=p.vy;p.ground=false;
 const land=y=>{p.y=y;p.ground=true;p.vy=0;p.jumps=0;p.airDash=false;p.wall=p.kickOff=0;p.skip=-1};
 if(this.stage)touchDown(this,p,old,land);else if(!this.flat)pads.forEach(([l,r,h],i)=>{if(p.skip!==i&&p.x>=l&&p.x<=r&&old<=h&&p.y>=h)land(h)});
 if(p.y>=310)land(310);if(p.y<59){p.y=59;p.vy=0}
 if(p.y<150&&p.vy<0&&p.y<110)p.vy=Math.max(p.vy,-3);
 if(this.stage){if(p.ground)p.coyote=0;else if(wasGround&&!p.jumps&&p.skip===-1)p.coyote=6;p.ride=p.rise=0}
 if(!p.ground&&p.jumps===0)p.jumps=1;
 if(!wasGround&&p.ground){p.landing=5;if(!p.fall){this.fx('dust',p.x,p.y,p.d,p.kind,'',9);this.effects.at(-1).landed=true}}
 if(!wasGround&&p.ground&&p.a==='dive'){this.shake=5;this.fx('dust',p.x,p.y,p.d,p.kind,'',14);this.effects.at(-1).slamFloor=true}
 if(p.ground&&p.fall&&p.floorPending&&!p.inv&&p.stun&&p.chain<12){
   p.floorPending=false;p.floorUsed=true;p.ground=false;p.fall=false;p.vy=-7;p.vx*=.3;p.stun=23;
   o.floorChase=18;this.fx('notice',p.x,p.y-52,p.d,p.kind,'弹地',16)
 }
 if(p.ground&&p.fall){p.fall=false;p.down=18;p.stun=0;
}
 }
 box(p){
 if(!p.a)return null;
 let m=activeMove(p),a=p.a;if(this.timeline(p).phase!=='生效'||!m[5])return null;
 if(a==='grab'){
   const o=this.p[1-p.i];
   if(!p.ground||!o.ground||o.stun||o.dash||Math.abs(o.y-p.y)>12)return null
 }
 if(finishers.includes(a))return p.skyBox||field(p,this.p[1-p.i]);
 const t=p.f-m[0];
 if(a==='scroll7')return [p.x+p.d*moonX(t)*m[5]/314-22,p.y-83,44,90];
 if(a==='scroll4')return [p.sealX-m[5],0,m[5]*2,315];
 if(a==='scroll5'){const r=t*m[5]/14;return [p.x-r,p.y-25,r*2,30]}
 if(a==='scroll6')return [p.x+(p.d<0?-m[5]:-9),p.y-196,m[5]+9,187];
 if(a==='scroll0')return t<25?null: [p.x-m[5],p.y-109,m[5]*2,116];
 if(a==='scroll3')return [p.x-m[5],p.y-64,m[5]*2,75];
 if(a==='scroll2'){
 const w=m[5]/3,i=Math.floor((t-1)/6);
 return [p.x+p.d*w*i-(p.d<0?w:0),p.y-110,w,117]
 }
 if((p.kind===2||p.kind===3)&&/^j[1-5]$/.test(a)){
   const i=+a[1]-1,fire=p.kind===2,h=(fire?[54,63,62,81,36]:[59,64,86,104,99])[i];
   const r=m[5]+(fire?9:7),rear=fire&&i===4?r:11;
   return [p.x-(p.d>0?rear:r),p.y-h,r+rear,h+5]
 }
 if(p.kind<2&&/^j[1-5]$/.test(a)){
   const i=+a[1]-1,silk=p.kind===1,h=(silk?[53,74,61,78,62]:[59,51,65,81,58])[i];
   const back=i===3?(silk?36:43):8,r=m[5]+(silk?14:5);
   return [p.x-(p.d>0?back:r),p.y-h,r+back,h+4]
 }
 if(p.kind===9&&/^j[1-5]$/.test(a)){
   const n=+a[1]-1,h=[58,65,56,83,68][n],reach=Math.max(m[5],[61,76,62,65,96][n]);
   return [p.x-(p.d>0?8:reach),p.y-h,reach+8,h+4]
 }
 if((p.kind===7||p.kind===8)&&/^j[1-5]$/.test(a)){
   const n=+a[1]-1,fan=p.kind===7,h=(fan?[56,63,89,67,81]:[50,78,55,62,76])[n];
   const back=n===3?(fan?49:36):9;
   return [p.x-(p.d>0?back:m[5]),p.y-h,back+m[5],h+5]
 }
 if((p.kind===4||p.kind===6)&&/^j[1-5]$/.test(a)){
   const i=+a[1]-1,fan=p.aspect===2,blade=p.kind===4;
   const h=(blade?[60,52,77,58,82]:[61,76,59,82,68])[i];
   const back=fan?(blade?[8,42,9,58,24]:[18,23,39,24,78])[i]:9;
   return [p.x-(p.d>0?back:m[5]),p.y-h,back+m[5],h+6]
 }
 if(p.kind===5&&/^j[1-5]$/.test(a)){
   const i=Number(a[1])-1,high=[53,45,78,62,52][i]+(p.bladeForm===2?13:0);
   const back=p.bladeForm===1&&i===3?48:8;
   return [p.x-(p.d>0?back:m[5]),p.y-high,back+m[5],high+2]
 }
 if(p.kind===5&&p.cut&&[openers[5],'second','extra','down5'].includes(a)){
   const {from,end,rise,below}=p.cut;
   if(rise)return [Math.min(from,end)-14,p.y-rise,Math.abs(end-from)+28,rise+below];
   return [Math.min(from,end)-18,p.y-92,Math.abs(end-from)+36,111]
 }
 if((p.kind===2||p.kind===3)&&p.nine?.a===a){
   const {stage:s,row:r,aim}=p.nine,R=m[5],back=r===2&&s===2?R:14;
   if(p.kind===3&&r===1&&s===2)return [aim-R*.55,p.y-205,R*1.1,327];
   const h=r===1?136:p.kind===2&&s===2&&this.p[1-p.i].stun?114:r===2&&s!==1?52:87;
   return [p.x-(p.d>0?back:R),p.y-h,R+back,h+(r===1?115:22)]
 }
 if(p.kind<2&&p.nine?.a===a){
   const {row:r,stage:s}=p.nine,R=m[5],wide=s===2&&r||s===1&&r===1;
   const h=r===1?139:r===2?58:83,back=wide?R:17;
   return [p.x-(p.d>0?back:R),p.y-h,R+back,h+(r===1?113:25)]
 }
 if(p.kind===9&&p.nine?.a===a){
   const {row:r,stage:s}=p.nine,R=m[5],back=r===2&&s===2?R:12;
   if(s===2&&r===1&&this.p[1-p.i].ground)return null;
   if(s===1&&r===2&&!p.ground)return null;
   const h=r===1?125:r===2&&s===2?62:77;
   return [p.x-(p.d>0?back:R),p.y-h,back+R,h+(r===1?100:22)]
 }
 if(p.nine&&p.a===p.nine.a&&(p.kind===7||p.kind===8)){
   const {row:r,stage:s}=p.nine,R=m[5],ice=p.kind===7;
   if(ice&&r===1&&!s)return [p.nine.aim-38,p.y-151,76,174];
   const back=r===2&&s===2||r===1&&s===2&&ice?R:20;
   const top=r===1?134:r===2?61:79,low=r===1?104:r===2?54:19;
   return [p.x-(p.d>0?back:R),p.y-top,R+back,top+low]
 }
 if(p.nine&&p.a===p.nine.a&&(p.kind===4||p.kind===6)){
   const {row:r,stage:s}=p.nine,wide=r===2&&(s!==0||p.kind===6)||p.kind===4&&s===2;
   const front=m[5],back=wide?front:19,h=r===1?[134,119,99][s]:r===2&&!s?56:82;
   return [p.x-(p.d>0?back:front),p.y-h,front+back,h+(r===1&&s===2?139:r===2?67:22)]
 }
 if(p.kind===6&&a==='extra')return [p.x-m[5],p.y-95,m[5]*2,135];
 if(p.kind===7&&(a==='up7'||a==='extra'))return [p.x-m[5],p.y-119,m[5]*2,160];
 if(p.kind===9&&a==='up9')return [p.x-m[5],p.y-105,m[5]*2,130];
 if(p.kind===4&&a==='second')return [p.x-m[5],p.y-99,m[5]*2,111];
 if(p.kind>=4&&(a===openers[p.kind]||a==='second'||a==='extra'||a==='up'+p.kind||a==='down'+p.kind)){
   const r=m[5]+(a===openers[p.kind]?p.charge:0),back=a==='extra'?r*.65:18;
   return [p.x-(p.d>0?back:r),p.y-105,r+back,119]
 }
 if(a==='extra'&&p.kind!==1)return [p.x-m[5],p.y-80,m[5]*2,104];
 if(a==='second'&&p.kind===3)return [p.x+(p.d<0?-m[5]:-8),p.y-100,m[5]+8,110];
 if(p.kind===2&&a==='j5'||p.kind===9&&a==='low')return [p.x-m[5],p.y-33,m[5]*2,34];
 if(p.kind===3&&['j4','j5'].includes(a))return [p.x+(p.d>0?-10:-m[5]),p.y-97,m[5]+10,102];
 let h=['lift','rise','fan'].includes(a)?112:a==='low'?lowArts[p.kind][4]:a==='storm'?89:55;
 return [p.x+(p.d>0?-8:-m[5]),p.y-h,m[5]+8,h+(a==='dive'?32:airborne.includes(a)?25:0)]
 }
 hurt(p){return [p.x-12,p.y-51,24,51]}
 contact(p,b){let [x,y,w,h]=this.hurt(p);return b&&b[0]<=x+w&&b[0]+b[2]>=x&&b[1]<=y+h&&b[1]+b[3]>=y}
 hit(p,o,a,dir,def,source=p.kind,bolt){
 const m=p.nine&&p.a===a&&source===p.kind?activeMove(p):combatMove(source,a,p.boost&&p.a===a),base=p.nine&&p.a===a?m:moveOf(source,a),tempo=p.lowBeat&&a===p.beatMove&&p.a===a?moveOf(source,'j'+p.lowBeat):base,heavy=base[3]>=55,fx=()=>{this.freeze=Math.max(this.freeze,airborne.includes(a)?(moveOf(source,'j'+(airborne.indexOf(a)+1))[3]>=55?4:2):tempo[3]>=100?6:tempo[3]>=55?4:2)};
 if(def==='counter'){rewardGuard(o);this.start(o,'snow');o.f=10;this.fx('parry',o.x,o.y-30,o.d,o.kind,'藏锋');fx();return}
 // 正面防御可被裂门靠击破。门派反击和无敌仍然有效。
 if((p.kind===9&&a==='extra'&&p.nine?.row===0&&(p.aspect===1||!p.stance&&p.meter>=3)||a==='breach'||p.kind===2&&a==='palm'&&p.charge>=20||p.kind===2&&a==='extra'&&p.nine?.row===0&&p.meter===3||p.kind===5&&p.bladeForm===2&&a==='art5'&&p.charge>=27||p.kind===6&&a===openers[6]&&p.charge>=25)&&def==='guard'){
   if(p.kind===2&&a==='extra')p.meter=0;
   if(p.kind===9&&a==='extra')p.meter=Math.max(0,p.meter-p.nine.spend);
   Object.assign(o,{hold:false,block:0,parry:0,guard:0,regen:48,broken:34,stun:34,
     buf:[],lock:34,wasHit:12,vx:dir*1.15,flash:3});
   p.cancel=10;
   this.shake=5;this.freeze=5;
   this.fx('break',o.x-dir*10,o.y-29,dir,p.kind,'破防',31);
   return
 }
 if(def==='guard'){
 if(o.guardAge>0&&o.guardAge<=3&&!o.block){o.qi=Math.min(100,o.qi+10);this.fx('notice',o.x,o.y-62,o.d,o.kind,'精准格挡 +10气',24)}
 if(o.kind===9&&o.guard>(heavy?25:10))sealGain(this,o,1);
 if(a==='scroll2'&&p.f>m[0]+12)o.guard-=20;
 const pressure=source===9&&!p.stance&&/^(j[1-5]|rush|art9)$/.test(a)?(p.aspect===1?9:5):0;
 o.guard-=(heavy?25:10)+pressure-(this.trial&&o.i===0&&this.trial.has('counter')?4:0);o.block=8;o.parry=0;o.vx=dir*1.8;
 if(o.guard<=0){o.guard=50;o.block=0;o.hold=false;o.stun=36;this.fx('parry',o.x,o.y-28,o.d,o.kind,'破防')}
 else this.fx('guard',o.x,o.y-28,o.d,o.kind,'格挡');
 fx();return
 }
 const fin=finishers.indexOf(a);
 if(fin>=0){
   this.fx('ultimate',o.x,o.y-30,dir,fin,m[6],48);
   this.freeze=Math.max(this.freeze,3)
 }
 let dam=directDamage.call(this,p,o,a,source,bolt,m,fin);
 if(fin>=0){
   const ratio=o.crown?(p.boost?[.1,.05,.035,.025]:[.08,.04,.025,.015])[this.run.d]:p.boost?.30:.25;
   if(p.ultPaid)return;
   p.ultPaid=true;o.ultLock=1;
   dam=Math.ceil(o.maxHP*ratio);
   if(o.crown)dam=Math.min(dam,Math.round([530,820,1030,1320][this.run.d]*(1+this.strength)*(p.boost?1.25:1)));
   if((!o.crown||o.crown.phase===o.crown.phases)&&o.life>0&&o.life<=o.maxHP*ratio&&dam>=o.life)
     this.finalCut={frames:18,kind:p.kind,dir,side:p.i};
   if(this.trial&&p.i===0&&this.trial.has("finish"))p.qi=Math.min(100,p.qi+20);
   dam=Math.min(dam,o.life)
 }
 if(a==='grab'||monkGrab(p,a))o.grabbed=true;
 o.recoilRank=0;o.chain++;o.damage+=dam;
 p.combo=o.chain;p.sum=o.damage;p.show=80;
 if(a!=='shot'&&p.a===a)p.cancel=10;
 if(a==='shot'&&p.a==='shot'&&bolt?.shotId&&bolt.shotId===p.shotId&&source===p.kind){p.shotLink=1;p.cancel=8}
 gains(p,o,a,bolt,dam);







 Object.assign(o,{phase3:0,pursue:0,pin:0,rebound:0,toss:0,phase2:0,reply:0,a:'',dash:0,slip:0,hold:false,block:0,stun:Math.max(o.broken,m[4]),life:Math.max(0,o.life-dam),flash:4,wasHit:10,cancel:0});
 o.vx=dir*(a==='j5'?9:m[3]>90?7:a==='lift'||a==='heel'?1.45:.85);
 if(fin>=0){
   o.fall=false;o.block=0;o.vx=dir*([9,.4,13,2][fin]??9);o.vy=([-4,-1,-7,-3][fin]??-5);o.ground=false
 }
 if(a==='riposte'){
   if(p.kind===1)o.vx=-dir*4;
   if(p.kind===2){o.vx=dir*10;o.vy=-4;o.ground=false;o.fall=true}
   if(p.kind===3){o.vy=-8.4;o.ground=false;o.lifts++}
   this.fx('notice',p.x,p.y-66,dir,p.kind,m[6],24)
 }
 if(p.kind===0&&a==='j4'){o.vy=-3.25;o.ground=false;o.vx=dir*1.55}
 if(p.kind===1&&a==='j3')o.vx=-dir*2.8;
 if(p.kind===1&&a==='j5'){o.vx=dir*11;o.vy=-4;o.ground=false}
 if(p.kind===2&&a==='j4'){o.vy=-2.5;o.ground=false}
 if(p.kind===2&&a==='j5'){o.vy=-3;o.ground=false;o.vx=dir*4;o.fall=true}
 if(p.kind===3&&(a==='j3'||a==='j4')){o.vy=a==='j3'?-5:-2;o.ground=false}
 if(p.kind===3&&a==='j5'){const edge=(dir>0?(this.width-14)-o.x:o.x-14)<80;o.vy=edge?-2:9;o.vx=dir*(edge?14:4);o.fall=true}
 if(p.kind===0&&a==='j5'&&!o.ground)o.vy=2.4;
 if(['lift','rise','fan'].includes(a)){o.lifts++;o.vy=-8.4;o.ground=false}
 if(airborne.includes(a)){
   const decay=cap(o.chain-6,0,5);
   o.ground=false;o.stun=Math.max(o.broken,24-decay*2);o.vy=-5.2+decay*.48;o.vx=dir*1.3;
   if(!p.ground)p.vy=-5.2+cap((o.y-p.y)/8,-3,3)
 }
 if(a==='dive'){
   if(p.reboundDive&&!o.ground&&!o.floorUsed&&!o.floorPending&&p.qi>=15&&o.chain<10&&o.lifts<3){
    o.floorPending=true;p.qi-=15;p.gasTick=0;if(!p.qi)p.empty=90;
    o.stun=Math.max(o.stun,32)
   }
   p.reboundDive=false;o.vy=o.ground?-2:14;o.ground=false;o.fall=true;o.vx=dir*3}
 if(a==='extra'&&!((p.kind===2||p.kind===3)&&p.nine)){
   o.fall=false;
   if(p.kind===0)o.vx=Math.sign(o.x-p.x)*5;
   if(p.kind===1)o.vx=-dir*6;
   if(p.kind===2){o.vx=Math.sign(o.x-p.x)*13;o.vy=-5;o.ground=false;o.fall=true;if(!o.bounced)o.rebound=3}
   if(p.kind===3){o.vy=-8;o.ground=false;o.lifts++}
 }
 if(a.startsWith('scroll'))this.fx('notice',o.x,o.y-47,dir,p.kind,'✦',14);
 if(a==='scroll0')applyState(o,'wind',120);
 if(a==='scroll1')o.stun=Math.max(o.stun,Math.round(39*controlScale(o)));
 if(a==='scroll2'&&p.f>m[0]+12)applyState(o,'weak',120);
 if(a==='scroll4'||a==='dashSeal'){
   const duration=Math.round((a==='scroll4'?48:36)*controlScale(o));
   o.stun=duration;applyState(o,a==='scroll4'?'daze':'shock',duration);
   if(a==='scroll4'){o.vy=12;o.ground=false;o.fall=false}
 }
 schoolDot(o,a,p);
 if(a==='mirrorHit')o.stun=Math.round(40*controlScale(o));
 if(a==='drainPalm')applyState(o,'seal',120);
 if(a==='swallowWing'&&p.lastWing)o.stun=Math.round(23*controlScale(o));
 if(a==='vortexEnd')applyState(o,'root',Math.round(36*controlScale(o)));

 if(a==='scroll5'){o.vx=Math.sign(o.x-p.x)*9;o.vy=-4;o.ground=false;o.fall=true}
 const breakIce=source===7&&a==='extra'&&p.nine?.row===0&&o.ice&&o.rime;
 const shattered=breakIce||source===7&&o.ice>0&&o.rime>0&&['low','j5'].includes(a);
 if(breakIce||o.ice&&!(source===7&&frostFrames[a])){
   if(o.rime){
     meltSnow(o);
     if(shattered){
       o.rime=0;delete o.states.cold;this.freeze=Math.max(this.freeze,7);
       this.fx('notice',o.x,o.y-69,dir,7,'碎月 · 破冰',24)
     }
   }
   o.ice=0
 }
 if(a==='scroll6'){
   p.chill=(p.chill||0)+1;o.vx=0;o.vy=0;
   if(!p.chillScale)p.chillScale=controlScale(o);
   o.ice=o.stun=Math.round(45*(1+Math.min(3,p.chill))*p.chillScale);
   this.fx('notice',o.x,o.y-68,dir,p.kind,'凝霜 '+o.ice/60+'秒',25)
 }
 if(a==='scroll7'){o.vx=dir*4;o.vy=-1;o.ground=false}
 if(a==='scroll3')this.fields.push({p,target:o,age:0});
 if(a==='drainPalm'&&o.beans){o.beans--;this.fx('notice',o.x,o.y-65,dir,p.kind,'截脉 −1豆',32)}
 if(a==='vortexEnd'){o.vy=-6;o.ground=false;o.lifts++}
 if(a==='mirrorHit'){o.vx=dir*10;o.vy=-3;o.ground=false}
 if(a==='dashSeal'){o.vy=-4;o.ground=false;this.shake=5;this.fx('notice',o.x,o.y-58,dir,p.kind,'雷破',20)}
 if(a.startsWith('scroll')&&![1,4].includes(p.scroll)){
   this.freeze=Math.max(this.freeze,a==='scroll6'?2:5);
   if(this.sound)this.sound(a);
   this.shake=Math.max(this.shake,4);
   p.impact={x:o.x,y:o.y-28,f:p.f}
 }
 if(a==='scroll0'){o.vx=(Math.sign(o.x-p.x)||dir)*15;o.vy=-3;o.ground=false}
 if(a==='scroll1'){o.vx=-dir*Math.min(76,Math.max(0,Math.abs(o.x-p.x)-34)*.245)}
 if(a==='scroll2'){
   if(p.f>m[0]+12){o.vy=-8.4;o.ground=false;o.lifts++;o.vx=dir}
   else {o.vx=dir*21}
 }
 if(a==='scroll3')o.vx=(Math.sign(o.x-p.x)||dir)*4;
 if(a===openers[p.kind]&&p.a===a)p.phase2=linkFrames;
 if(a==='second'&&p.a===a&&!monkGrab(p,a)&&!(p.kind===9&&p.nine?.row===1))p.phase3=linkFrames;
 if(a==='grab'){
   p.cancel=0;o.toss=9;o.vx=o.vy=0;o.fall=false;o.block=0;o.parry=0;
   this.fx('notice',p.x,p.y-55,dir,p.kind,m[6],25)
 }
 if(a==='second'&&!((p.kind===2||p.kind===3)&&p.nine)){
   o.ground=false;o.vx=dir*[12,-7,18,6,1,2,4,-4,-7,2][p.kind];o.vy=[-3,-2,-4,-8,-3,-7,-3,-2,-2,-6][p.kind];
   if(p.kind===3){o.lifts++;o.vx=dir*1.4}
   if(p.kind===2)o.fall=false
 }
 if(p.kind<4&&!o.bounced&&(a==='j5'||a==='second'&&!p.nine&&p.kind<3&&p.kind!==1))o.rebound=p.kind+1;
 branchImpact(p,o,a,dir,source,bolt);
 if(this.relic&&o.life)fracture(this,p,o,a,fin>=0,heavy);
 if(!breakIce&&source===7&&frostFrames[a])snowBind(this,p,o,a,bolt);
 if(p.kind===4&&source===4)moonHit(this,p,o,a,dam,bolt);
 if(p.kind>=4&&source===p.kind)heroImpact(this,p,o,a,dir,bolt,shattered);
 if(a==='low')lowImpact(this,p,o,dir);
 if(a==='shot'&&bolt?.ox!=null)rangedImpact(this,p,o,bolt,dir);
 if(fin<0&&o.lifts===2&&o.vy<0)o.vy=Math.max(-8,o.vy*.85);
 if(fin<0&&(o.lifts>=3||o.chain>=12)){
   o.ice=o.toss=0;o.inv=60;o.vy=4;o.fall=true;o.stun=50;
   o.floorPending=false;o.rebound=0;delete o.states.root;
   p.floorChase=p.pursue=p.cancel=0;this.fx('notice',o.x,o.y-65,o.d,o.kind,'脱离',18)
 }
 const impact=fin>=0?8:monkGrab(p,a)||a==='grab'?5:a==='extra'?4.5:heavy?3.4:1.1;
 this.shake=Math.max(this.shake,impact);fx();
 if(fin>=0)this.freeze=Math.min(this.freeze,3);
 const element={scroll0:'wind',scroll2:'weak',scroll3:'shock',dashSeal:'shock',scroll4:'daze',scroll5:'burning',burn:'burning',scroll6:'cold',scroll7:'bleeding',mirrorHit:'ambush',drainPalm:'seal',vortexEnd:'pull'}[a];
 this.fx(heavy?'heavy':'hit',o.x-dir*8,o.y-31,dir,p.kind,'−'+dam,23);
 const rank=a==='low'?lowArts[source][6]:normalRank[a];
 if(rank){
  this.shake=Math.max(this.shake,[0,1.7,2,2.7,3.2,5.4][rank]);
  if(this.sound){this.sound('impact'+rank);if(strikeSlot[a]!=null)this.sound('accent'+source+strikeSlot[a])}
  o.recoilDir=dir*o.d;o.recoilRank=rank
 }
 Object.assign(this.effects.at(-1),{move:a,rangeLane:a==='shot'&&bolt?bolt.lane:undefined,comboSlot:strikeSlot[a],lowStrike:a==='low',rank:rank||(a==='shot'?4:0),element,finishing:a==='extra'||a==='j5'||fin>=0})
 }
 tick(keys=[{},{}]){
 if(this.end)return;
 if(!this.mode&&this.dummy===0){const bot=this.p[1];bot.hold=false;bot.block=bot.guardAge=bot.parry=0}
 if(this.drop){fallThrough(this);return}
 if(this.finalCut){
   if(--this.finalCut.frames>0)return;
   if(this.finalCut.result){this.end=this.finalCut.result;this.finalCut=null;return}
   this.finalCut=null
 }
 this.t++;this.effects=this.effects.filter(e=>--e.n>0);this.shake*=.78;
 if(this.intro){this.intro--;return}
 // 独立资源时钟按 60Hz 对战时间计，暂停和开场均不计时。
 for(const p of this.p){

   tickStates(this,p);
   if(p.kind===6)oniClock(p);
   if(p.bench?.kind===6)oniClock(p.bench);
   if(p.ice===1&&this.freeze)meltSnow(p);
   if(p.ice&&this.freeze){p.ice--;p.stun=Math.max(0,p.stun-1)}
   for(const key of ['thaw','shards','veil','phase2','phase3','strike','phaseTime','iron','mirror','restore','escapeCD','extraCD','cd','duoCD'])if(p[key])p[key]--;
   if(nineBooks[p.kind]&&p.ninePending&&!p.phase2&&!p.phase3&&(!p.nine||!p.a||p.stun)){p.cd=awakeCD(p,skillCooldown);p.ninePending=false}
   if(p.bench)for(const key of ['cd','extraCD'])if(p.bench[key])p.bench[key]--;
   if(p.empty)p.empty--;
   else if(!p.states.seal&&p.qi<100&&!p.dash){
     p.gasTick+=(p.awake?8:p.i===0&&this.trial?.has('breath')?6:5);
     if(p.gasTick>=25){p.gasTick-=25;p.qi++}
   }
   if(p.awake&&!this.king?.change&&!this.king?.dead&&!--p.awake)p.fadeAt=this.t;
   if(p.ultLock&&!p.stun&&!p.toss&&!p.down&&!p.ice)p.ultLock=0;
 }
 // 时缓只降战斗逻辑速率，秘籍时长及冷却继续按 60 Hz 计。
 if(this.slow>0&&--this.slow%4!==0){for(const p of this.p)p.buf=[];return}
 if(this.freeze){this.freeze--;for(const p of this.p)p.buf=[];return}
 if(this.events)this.partyTick();if(this.stage){terrainTick(this);mechanism(this)}
 let [l,r]=this.p,other=p=>p===l?r:l;
 // 双方按同一帧开始的位置判断贴身，避免后更新的一方提前看到对手跳起。
 // 后退起手允许短暂容错，超过实际攻击范围则失效。
 const level=l.ground&&r.ground&&Math.abs(l.y-r.y)<=18;
 for(const p of this.p)p.closeFrames=!level?0:Math.abs(l.x-r.x)<=breakRange?5:Math.max(0,p.closeFrames-1);
 const ai=this.think();this.step(l,r,keys[0]);this.step(r,l,this.mode===2||(!this.mode&&this.dummy===2)?keys[1]:ai);
 // 抓取过程在双方移动完成后统一结算，避免左右玩家先后顺序影响投掷。
 for(const target of this.p)if(target.toss){
   const owner=other(target),k=owner.kind,d=owner.d;
   if(owner.kind===9&&owner.a==='second'&&owner.nine?.row===1&&target.stun&&!target.inv){target.x=cap(owner.x+d*32,14,this.width-14);target.y=owner.y-15;target.vx=0;target.vy=-4;target.ground=false;if(!--target.toss)owner.phase3=linkFrames;continue}
   if(owner.kind===9&&owner.a==='extra'&&monkGrab(owner,'extra')&&target.stun&&!target.inv){
     target.x=cap(owner.x+d*30,14,this.width-14);target.y=owner.y-5-target.toss*4;target.ground=false;target.vx=target.vy=0;
     if(!--target.toss){target.vy=17;target.fall=true;target.floorPending=!target.floorUsed;target.stun=33;owner.vy=13;this.shake=7}
     continue
   }
   if(owner.a!=='grab'&&!(k===9&&owner.a==='second')||!target.stun||target.inv){target.toss=0;continue}
   const t=(10-target.toss)/9;
   target.x=cap(owner.x+d*(k===0||k===9?34-68*t:32-16*Math.sin(t*Math.PI)),14,(this.width-14));
   target.y=owner.y-[48,22,62,40,55,28,72,50,31,84][k]*Math.sin(t*2.8);
   target.ground=false;target.vx=target.vy=0;
   if(!--target.toss){
     target.vx=d*[-10,2,18,1.5,5,8,14,4,3,-10][k];target.vy=[-4,-3,-4,-8,-5,-4,-3,-6,-3,-7][k];
     target.fall=k===2||k===6||k===9;target.stun=32;
     if(!target.bounced&&k<3)target.rebound=k+1;
     if(k===9&&owner.a==='second'){
       target.vx=-d*2;target.vy=12;target.fall=true;target.floorPending=!target.floorUsed;
       owner.phase3=linkFrames;owner.d=Math.sign(target.x-owner.x)||-d
     }
     if(k===0)owner.d=-d;
     if(k===3)owner.cancel=7
   }
 }
 if(!l.toss&&!r.toss&&Math.abs(l.x-r.x)<25&&Math.abs(l.y-r.y)<44&&!this.p.some(p=>p.dash||p.a==='pierce'||p.a==='scroll3'||p.a==='moon')){
 const d=Math.sign(r.x-l.x)||1,mid=(r.x+l.x)/2;
 l.x=cap(mid-d*12.5,14,(this.width-14));r.x=cap(mid+d*12.5,14,(this.width-14))
 }
 let hits=[];
 const add=(p,a,d,source=p.kind,bolt)=>{
 let o=other(p);
  if(!bolt&&manual(this,p)&&(o.x-p.x)*p.d<0&&(/^(j[1-5]|grab|breach|wheel|heel|lift|low|air[23]?|rush)$/.test(a)||finishers.includes(a)))return false;
  if(finishers.includes(a)&&!o.phaseTime){hits.push([p,o,a,Math.sign(o.x-p.x)||d,'',source,bolt]);return true}
  if(this.reversal?.actor===o)return true;
 if(tierOf(a,bolt)<2&&o.kind>=4&&o.channel>0&&(o.a==='down'+o.kind||o.nine?.row===2&&(o.a==='art5'||o.a==='art9'))&&!monkGrab(p,a)&&a!=='grab'&&!finishers.includes(a)){
   if(o.kind===9){
     const precise=o.f<=7;sealGain(this,o,precise?3:1);
     o.d=Math.sign(p.x-o.x)||o.d;
     if(precise){
       if(Math.abs(p.x-o.x)<190&&Math.abs(p.y-o.y)<65)o.x=cap(p.x-o.d*39,14,this.width-14);
       this.slow=10;this.slowOwner=o;o.inv=6;this.note(o,'明镜 · 三印')}
   }
   if(o.kind===5){
     o.returnCut=true;o.meter=Math.min(3,o.meter+1);o.inv=5;
     this.slow=9;this.slowOwner=o
   }
   rewardGuard(o);o.channel=0;o.f=activeMove(o)[0];o.hit=false;this.fx('parry',o.x,o.y-38,o.d,o.kind,'截势');return true
 }
 if(o.phaseTime){
   if(!o.perfect&&o.phaseTime>75){
     rewardGuard(o);o.perfect=true;o.phaseTime+=90;
     this.slow=12;this.slowOwner=o;
     this.fx('notice',o.x,o.y-74,o.d,o.kind,'完美虚化',38)
   }
   return true
 }
 if(o.kind===5&&o.dash&&o.inv&&o.dodge&&!o.nearMiss&&a!=='grab'&&!finishers.includes(a)){
   o.nearMiss=true;o.meter=Math.min(3,o.meter+1);this.fx('notice',o.x,o.y-64,o.d,5,'擦身 · 剑意',23)
 }
 if(o.inv||o.down||o.veil||o.grabbed&&(a==='grab'||monkGrab(p,a)))return false;
 const pierce=monkGrab(p,a)||a==='grab'||finishers.includes(a);
 if(o.mirror&&!pierce&&guardTier(this,p)<4&&guardTier(this,o)<4){
   rewardGuard(o);o.mirror=0;this.fx('parry',o.x,o.y-30,o.d,o.kind,'镜返');
   this.slow=12;this.slowOwner=o;
   this.reversal={actor:o,target:p,face:p.d};
   Object.assign(o,{a:'',dash:0,hold:false,block:0,cancel:0,vx:0,buf:[]});
   return true
 }
 if(finishers.includes(a))d=Math.sign(o.x-p.x)||d;
 let front=o.d===-d,def=front&&o.a==='counter'&&o.f<=15?'counter':front&&(o.hold||o.block)?'guard':'';
 if(a==='grab'||monkGrab(p,a))def='';hits.push([p,o,a,d,def,source,bolt]);return true
 };
 if(this.run)this.sweep();
 for(let p of this.p)if(!p.hit&&this.contact(other(p),this.box(p)))p.hit=add(p,p.a,p.a==='scroll7'&&p.f>26?-p.d:p.d);
 for(const o of this.p)if(o.ice){
   if(o.ice===1)meltSnow(o);
   o.ice=o.stun?o.ice-1:0
 }
 this.fields=this.fields.filter(e=>{
   const o=other(e.p);e.age++;
   if(e.heroField){
     if(e.storm){
       if(e.heroField==='groundVolt'&&e.cast.marked)return false;
       if(e.kind!==e.p.kind||!e.p.life||!stormTick(this,e))return false;
       if(e.age>=e.wait&&this.contact(o,[e.x-e.r,e.y-e.h,e.r*2,e.h+6])&&add(e.p,e.heroField,e.d,e.kind,e))return false;
       return e.age<e.life
     }
     if(e.moon){
       if(e.kind!==e.p.kind||!e.p.life)return false;
       if(e.moon==='shadow')return e.age<e.life;
       if(e.age>=e.wait&&this.contact(o,[e.x-e.r,e.y-e.h,2*e.r,e.h+10])&&add(e.p,e.heroField,Math.sign(o.x-e.x)||e.d,e.kind,e))return false;
       return e.age<e.life
     }
     if(e.mist){
       if(e.kind!==e.p.kind)return false;
       if(e.needle){
         e.x+=e.d*12;e.y+=e.dy;
         if(this.contact(o,[e.x-10,e.y-6,20,12])&&!e.group.hit&&add(e.p,'needle',e.d,8,e)){e.group.hit=true;return false}
         return e.age<e.life&&e.x>0&&e.x<this.width
       }
       if(e.zone){
         if(e.age>=e.wait&&(e.age-e.wait)%36===0&&Math.abs(o.x-e.x)<e.r&&Math.abs(o.y-e.y)<62&&!o.down&&!o.inv&&!o.veil&&!o.phaseTime&&!o.hold&&!o.block){
           if(e.kind===7)snowMark(o,1);else venom(e.p,o)
         }
         return e.age<e.life
       }
     }
     if(e.heroField==='fault'){
       if(e.p.kind!==6)return false;
       if(e.age>=e.wait&&this.contact(o,[e.x-e.r,e.y-34,e.r*2,39])&&add(e.p,'fault',e.d,6,e))return false;
       return e.age<e.life
     }
     if(e.heroField==='quakePalm'||e.heroField==='echoPalm'){
       if(e.p.kind!==9)return false;
       if(e.age>=e.wait&&this.contact(o,palmBox(e))&&add(e.p,e.heroField,e.d,9,e))return false;
       return e.age<e.life
     }
     if((e.heroField==='rift'?this.contact(o,[e.x-e.r,e.y-92,e.r*2,111]):Math.abs(o.x-e.x)<e.r&&Math.abs(o.y-e.y)<73)&&e.age>=e.wait){
       if(add(e.p,e.heroField,Math.sign(o.x-e.x)||e.d,e.kind,e))return false
     }
     return e.age<e.life
   }
   if(e.n===12){
     e.x+=e.d*10;
     if(this.contact(o,[e.x-12,e.y-45,24,30])&&add(e.p,'drainPalm',e.d))return false;
     return e.age<23&&e.x>0&&e.x<this.width
   }
   if(e.n===13){
     e.x=e.p.x;e.y=e.p.y;
     if(--e.delay<=0&&Math.hypot(o.x-e.x,o.y-e.y)<=72&&add(e.p,'swallowWing',Math.sign(o.x-e.x)||e.d)){
       e.delay=30;e.blades--;e.p.lastWing=!e.blades
     }
     return e.blades>0&&e.age<180
   }
   if(e.n===14){
     const dx=e.x-o.x;
     if(Math.abs(dx)<114&&Math.abs(o.y-e.y)<20&&o.ground&&!o.dash&&!o.inv&&!o.down&&!o.phaseTime&&!o.iron&&!o.ice&&!o.toss){
       applyState(o,"pull",2);o.vx=cap(dx*.12,-3,3);
       if(e.age===120&&Math.abs(dx)<=56)add(e.p,'vortexEnd',Math.sign(o.x-e.p.x)||e.d)
     }
     return e.age<120
   }
   if(e.n===15)return e.age<18;
   if(e.target){
     if(e.age===24&&o===e.target)add(e.p,'dashSeal',Math.sign(o.x-e.p.x)||1);
     return e.age<24
   }
   if(e.age%30===0&&Math.abs(o.x-e.x)<=e.r&&Math.abs(o.y-e.y)<21)add(e.p,'burn',Math.sign(o.x-e.x)||1);
   return e.age<90
 });
 this.shots=this.shots.filter(s=>{
 if(s.mode)return advanceRange(this,s,add);
 // 轨迹在出手时定下，反弹后重新计时。保留八帧真实轨迹供绘制。
 if(s.trail){
   s.trail.unshift([s.x,s.y]);if(s.trail.length>8)s.trail.pop();
   const u=Math.min(1,(s.age+1)/s.duration),arc=Math.sin(Math.PI*u);
   let offset=0,scale=1;
   switch(s.source){
    case 3:offset=[0,-8,0,8][s.age%4]*arc;break;
    case 4:offset=19*Math.sin(u*2*Math.PI)*arc;break;
    case 5:scale=s.age<5?.24:1.65;break;
    case 6:offset=24*Math.min(1,s.age/4)-16*Math.abs(Math.sin(s.age*.34));break;
    case 7:offset=-Math.min(86,s.duration*2.8)*arc;break;
    case 8:offset=16*arc;scale=1.25-.5*Math.cos(2*Math.PI*u);break;
    case 9:scale=.62+Math.min(1,s.age/24);break;
   }
   if(s.lane===1){offset=-Math.min([62,72,84,54,76,48,88,98,58,70][s.source],s.duration*2.3)*arc;scale=1}
   if(s.lane===-1){offset=-(s.source===6?13:4)*Math.abs(Math.sin(s.age*.4));scale=1}
   s.y+=offset-(s.offset||0);s.offset=offset;s.x+=s.v*scale;s.y+=s.vy*scale
 }else{s.x+=s.v;s.y+=s.vy}
 s.age++;
 const wall=other(s.owner);
 const shield=this.fields.find(e=>e.heroField==='frostwall'&&e.p===wall&&Math.abs(s.x-e.x)<37&&Math.abs(s.y-e.y+36)<48);
 if(shield&&!(s.source===9&&!s.lane)){shield.life=0;shield.wait=999;this.fx('guard',s.x,s.y,wall.d,wall.kind,'碎冰');return false}
 if(wall.a==='scroll0'&&wall.f>4&&wall.f<=32&&Math.abs(s.x-wall.x)<=168&&Math.abs(s.y-wall.y+50)<60){
   s.owner=wall;s.v*=-1;s.vy*=-1;s.back=false;s.age=0;s.offset=0;s.duration=Math.max(4,Math.abs(other(wall).x-s.x)/Math.abs(s.v));
   this.fx('parry',s.x,s.y,wall.d,wall.kind,'返风')
 }
 if(s.source===1){
   if(!s.back&&(s.x<=5||s.x>=(this.width-5)||s.age>=70)){s.x=cap(s.x,wallInset,this.width-wallInset);s.back=true;s.v*=-1}
   if(s.back){
     const dx=s.owner.x-s.x,dy=s.owner.y-30-s.y;
     if(Math.hypot(dx,dy)<16||s.age>152)return false;
     s.v=cap(dx,-10,10);s.vy=cap(dy,-5,5)
   }
 }
 const radius=1.12*(s.blizzard?(s.lane===1?42:s.lane===-1?20:19):s.mudra?monkRadius(s):s.lane===1?(s.empowered?45:32):s.lane===-1?14:s.source===9?Math.min(33,12+s.age*.85):[8,12,9,10,17,19,14,11,12][s.source]);
 const w=s.blizzard?18:s.source===9?radius:s.source===4?19:11;
 if(s.x<wallInset||s.x>this.width-wallInset){
  this.fx('dust',cap(s.x,wallInset,this.width-wallInset),s.y,Math.sign(s.v),s.source,'',9);return false
 }
 return s.y>=-100&&s.y<311&&!(this.contact(other(s.owner),[s.x-w,s.y-radius,w*2,radius*2])&&add(s.owner,'shot',Math.sign(s.v),s.source,s))
 });
 if(this.events)this.events=this.events.filter(e=>{
   if(--e.wait>0)return true;
   const o=other(e.p);
   if((e.echo||e.kind!==1)&&Math.abs(o.x-e.x)<=e.radius&&Math.abs(o.y-e.y)<(e.kind===3?140:64))
     add(e.p,e.arc?'spark':e.echo?'echo':'aidHit',e.dir,e.kind);
   return false
 });
 if(this.reversal&&!this.slow){
   const {actor:p,target:o,face}=this.reversal;this.reversal=null;
   if(p.life&&o.life&&!p.stun&&!p.down){
     const start=p.x;
     // 靠墙时只挪出背袭所需的身位，防止穿出场地。
     o.x=cap(o.x,face>0?52:14,face<0?this.width-52:(this.width-14));
     p.x=o.x-face*38;p.y=o.y;p.ground=o.ground;p.vy=0;p.d=face;
     p.strike=14;
     this.fields.push({n:15,p,x:start,y:p.y,d:face,age:0,end:p.x});
     this.fx('notice',p.x,p.y-70,face,p.kind,'镜返 · 破影',25);
     if(!o.inv&&!o.down&&!o.phaseTime)hits.push([p,o,'mirrorHit',face,'',p.kind])
   }
 }
 oniCross(this,hits);
 for(const h of hits){
   const [p,o,a,d,def,source]=h;
   const priority=guardTier(this,o)>tierOf(a,h[6]);
   const steel=oniGuard(o)&&!o.iron;
   if(priority||!(this.run&&!o.i)&&!monkGrab(p,a)&&(o.iron||o.kind===9&&o.aspect===1&&o.nine?.a===o.a&&o.nine.row===0&&o.f<=activeMove(o)[0]+2||o.kind===9&&(o.meter===6&&['art9','extra','j5'].includes(o.a)||o.aspect===1&&o.vault&&o.a==='rush'&&o.f<=5)||steel)&&!def&&!(source===7&&frostFrames[a])&&a!=='scroll6'&&a!=='grab'&&!finishers.includes(a)){
     if(steel&&!priority)crackPlate(this,o,false);
     // 单独结算伤害，完全跳过位移、冰封、拉扯和断招。
     const impactMove=p.nine?.a===a&&p.a===a?activeMove(p):combatMove(source,a,p.a===a&&p.boost);
     let dmg=directDamage.call(this,p,o,a,source,h[6],impactMove);
     if(steel&&!priority)dmg=Math.max(1,Math.round(dmg*.65));
     o.life=Math.max(0,o.life-dmg);o.flash=3;gains(p,o,a,h[6],dmg);




      if(!priority&&a==='scroll3')this.fields.push({p,target:o,age:0});
      if(!priority&&a==='scroll0')applyState(o,'wind',120);
     schoolDot(o,a,p);
     if(p.a===a)p.cancel=10;
     this.fx('guard',o.x,o.y-31,d,o.kind,'霸体 −'+dmg,17);
     continue
   }
   if(finishers.includes(a)&&finishers.includes(o.a)&&!o.ultPaid){
     // 双方都已开大，先到的伤害不能取消另一方未完成的出招。
     const cast={};for(const key of ['a','f','hit','boost','skyAt','skyAim','skyBox','x','y','vx','vy','d','stun','ice','toss','down','fall','ground','cancel','aspect','bladeForm'])cast[key]=o[key];
     this.hit(...h);
     if(o.life)Object.assign(o,cast)
   }else this.hit(...h)
 }
 if(this.stage){interact(this);for(const p of this.p)solid(this,p,p.origin);track(this)}
 if(this.rows)for(let p of this.p)if(!p.life&&p.bench.life)this.switchIn(p,true);
 if(this.mode){
 if((this.left!==Infinity&&--this.left<=0)||!l.life||!r.life){
 const diff=l.life+(this.rows?l.bench.life:0)-r.life-(this.rows?r.bench.life:0),win=!diff?-1:diff>0?0:1;if(win>=0)this.wins[win]++;
 const result={win,match:this.wins.includes(2)};if(this.finalCut)this.finalCut.result=result;else this.end=result
 }
 }else for(let p of this.p)if(!p.life&&!p.stun&&!p.down){p.life=p.maxHP;p.inv=18;p.states={}}
 }
}

// 远招在出手帧采样落点。每次施放共用一个命中标志，分裂、回卷、余辉不重复结算。
const rangedArts=[
 ['穿云墨鸦','群鸦逆袭','缚影钉','墨鸦命中回防御槽','鸦群上冲，制造空追','影钉伏地，定身易伤'],
 ['回雪双轮','霜柱回旋','逆潮寒江','轮刃落空折返','旋流卷向中心','冰潮往返，拉回减速'],
 ['赤炉散焰','熔星坠','爆炎地脉','近中距三束灼烧','陨火砸落后震飞','火脉逐段引爆'],
 ['霹雳引','九霄雷狱','走电脉冲','锁点落雷，留下雷标','雷标加宽对空雷柱','地电推进，削减气力'],
 ['绯刃合月','逆樱升','落花血阵','双刃夹击叠樱痕','花瓣升空并回绯印','血阵牵引，追加樱痕'],
 ['一线居合','天隙斩','水面残切','延迟拔刀，斩过整线','消耗剑意扩宽纵斩','贴地横切，施加易伤'],
 ['裂土破军','拔山震','陷阵崩','地裂突进，震退','岩柱拔地，高浮空','塌陷后将敌人震倒'],
 ['雪凰飞','冰瀑天幕','霜莲径','冰凰越障，冻结','冰瀑封空，加一层霜','霜莲留场，冻结减速'],
 ['钩魂锁','穿心蛛网','伏蛇阵','链镰回拉并施毒','蛛网拦截，牵引滞空','毒阵埋伏，定身'],
 ['推山佛掌','千手托天','镇岳法印','巨掌渐大，守势回拉','佛掌托起并积印','落印定身，回防御槽']
];
function closeShotTarget(g,p){
 if(p.i&&g.mode!==2)return null;
 const pool=!p.i&&g.run&&g.targets?g.targets():[g.p[1-p.i]];
 let best=null,limit=220;
 for(const t of pool){
  if(!t||t.life<=0||t.arrive>0||(t.x-p.x)*p.d<0)continue;
  const dist=Math.hypot(t.x-p.x,t.y-p.y);
  if(dist<=limit){best=t;limit=dist}
 }
 return best
}
function forgeRange(g,p,o,s){
 const k=s.source,l=s.lane,d=p.d,x=p.x,y=p.y;
 const lock=cap((o.x-x)*d,24,Math.min(680,g.width));
 const aim=cap(x+d*lock,14,g.width-14);
 const floor=(g.tiles||[]).filter(([a,b,h,,on])=>on&&aim>=a&&aim<=b&&Math.abs(o.y-h)<5).map(v=>v[2])[0]??310;
 Object.assign(s,{soul:p.boost,schoolAtCast:p.school,retreat:p.kind===1&&p.twinStep,ox:x,oy:y,dir:d,aim,base:floor,top:Math.max(32,Math.min(o.y-85,floor-142)),targetY:o.y-28});
 if(!l&&![3,4,5,6,8].includes(k)){
   if(p.boost){s.v*=[1.22,1.06,1.13,1,1,1,1,1.04,1,1.14][k];s.vy*=Math.abs(s.v)/([12.8,8.9,9.1][k]||roster[k].velocity)}
   return s
 }
 const mode=l>0?['ravens','spiral','meteor','storm','petals','split','spire','falls','web','lift'][k]:
 l<0?['pin','tide','fuse','wire','bloom','shear','sink','lotus','snake','seal'][k]:
 [null,null,null,'bolt','pincer','draw','fault',null,'hook'][k];
 const wait=l>0?[8,10,15,13,8,7,12,11,9,9][k]:l<0?[12,3,6,4,13,8,16,10,12,14][k]:[0,0,0,5,5,5,2,0,1][k];
 const width=l>0?[30,51,45,o.mark?62:31,47,s.empowered?62:26,42,52,55,43][k]:l<0?[31,35,43,35,52,22,63,55,45,66][k]:[0,0,0,25,18,14,39,0,14][k];
 const span=({pin:62,tide:46,fuse:41,wire:36,bloom:16,sink:9,lotus:51,snake:72,seal:14,fault:46,hook:32,pincer:11,web:25,storm:10,falls:13,draw:4,shear:5})[mode]||9;
 Object.assign(s,{aspect:p.aspect,mode,wait:p.boost?Math.floor(wait*.8):wait,span,width:width*(p.boost?1.28:1.12),age:0,boxes:[],spent:0});
 if(k===5){
   s.bladeForm=p.bladeForm||0;
   if(s.bladeForm===1){s.wait=Math.max(2,wait-2);if(!l)s.span=12}
   if(s.bladeForm===2){s.wait+=4;if(l>0)s.width+=18}
 }
 return s
}
function advanceRange(g,s,add){
 if(s.spent)return --s.spent>0;
 const {mode:m,base:B,aim:X,ox:O,oy:Y,dir:d,width:w,top:T}=s;
 const f=++s.age-s.wait,t=cap(f/s.span,0,1),h=B-T;
 if(f>s.span)return false;
 const boxes=s.boxes=[],box=(x,y,rx,ry)=>boxes.push([x-rx,y-ry,rx*2,ry*2]);
 const strip=(x1,x2,y,r)=>box((x1+x2)/2,y,Math.abs(x1-x2)/2,r);
 const lineEnd=cap(O+d*660,12,g.width-12);
 const front=a=>O+d*a;
 switch(m){
 case 'draw':
   if(s.bladeForm===1)box(front(24+(lineEnd-O)*d*t),Y-29,42,20);
   else strip(O,lineEnd,Y-29,s.bladeForm===2?38:17);break;
 case 'shear':strip(O,lineEnd,Y-9,10);break;
 case 'bolt':box(X,s.targetY-32,w,59);break;
 case 'pincer':for(const side of [-1,1])box(X+side*(1-t)*Math.min(110,g.width-X,X),s.targetY+side*31*(1-t),w,18);break;
 case 'hook':box(front(20+Math.min(f<0?0:f*22,686)),Y-29+(s.targetY-Y+29)*Math.min(1,t*1.9),w,16);break;
 case 'fault':case 'wire':case 'tide':case 'fuse':{
  const travel=m==='tide'?Math.min(520,Math.abs(X-O)+80)*(1-Math.abs(2*t-1)):t*(m==='wire'?785:714);
  const x=front(16+(m==='fuse'?Math.floor(travel/61)*61:travel));
  const high=m==='fault'?49:m==='fuse'?33:m==='wire'?14:24;
  box(x,Y-high/2,w,high/2);break
 }
 case 'ravens':case 'lift':case 'spire':case 'petals':case 'spiral':{
  const rise=m==='spire'?Math.min(1,t*2):m==='lift'?Math.sqrt(t):t;
  const u=m==='spiral'?Math.sin(t*6.28)*19:m==='ravens'?d*(t-.5)*28:0;
  const H=m==='spire'?Math.max(31,h*rise):m==='spiral'?85:62;
  box(X+u,m==='spire'?B-H/2:B-26-(h-42)*rise,w,H/2);break
 }
 case 'falls':case 'meteor':{
  const y=T+(h-19)*Math.min(1,t*(m==='falls'?1.55:1.15));
  box(X,y,w,m==='falls'?52:39);break
 }
 case 'web':box(X,B-h*.49,w,h*.49);break;
 case 'split':case 'storm':box(X,(B+T)/2,w,h/2);break;
 default:box(X,B-12,w,m==='seal'?23:m==='sink'?20:15)
 }
 s.x=boxes[0][0]+boxes[0][2]/2;s.y=boxes[0][1]+boxes[0][3]/2;
 if(f<0)return true;
 const o=g.p[1-s.owner.i];
 if(!f&&g.sound)g.sound(s.source>=4?'hero'+s.source:'shot');
 if(['draw','hook','wire','tide','shear','fault','fuse'].includes(m)){
  const barrier=g.fields.find(e=>e.p===o&&e.heroField==='frostwall'&&e.life&&boxes.some(([x,y,b,h])=>x<e.x+28&&x+b>e.x-28&&y+h>e.y-76&&y<e.y));
  if(barrier&&(barrier.x-o.x)*d<=10){barrier.life=0;barrier.wait=999;g.fx('guard',barrier.x,barrier.y-32,d,o.kind,'碎冰',16);return false}
 }
 if(boxes.some(b=>g.contact(o,b))&&add(s.owner,'shot',d,s.source,s)){
  s.spent=8;return true
 }
 return true
}
function rangedImpact(g,p,o,s,d){
 const k=s.source,m=s.mode;
 if(m==='pin'||m==='snake')applyState(o,'root',m==='pin'?34:43);
 if(m==='tide'||m==='web'||m==='hook'||m==='bloom')o.vx=-d*(m==='hook'?14:8);
 if(m==='spiral')o.vx=cap((s.aim-o.x)*.5,-8,8);
 if(m==='wire')o.qi=Math.max(0,o.qi-12);
 if(m==='meteor'||m==='spire'||m==='lift')o.vy=-8.6;
 if(m==='petals'&&p.kind===4)p.meter=Math.min(3,p.meter+1);
 if(m==='bloom'&&o.states.bleeding)o.states.bleeding.petals=Math.min(3,(o.states.bleeding.petals||1)+1);
 if(m==='fault')o.vx=12*d;
 if(m==='sink'){o.vy=-2;o.ground=false;o.fall=true}
 if(k===4&&s.aspect===2){if(m==='petals'){o.vy=-9;o.ground=false}else o.vx=-d*11}
 if(k===6&&s.aspect===2)applyState(o,'root',22);
 if(k===6&&s.aspect===1&&m==='fault')ironWave(g,p,o.x+d*79,53,16);
 if(m==='falls')snowMark(o,1);
 if(m==='lift'&&p.kind===9)sealGain(g,p,1);
 if(m==='seal')p.guard=Math.min(100,p.guard+15);
 if(k===5){
   if(m==='split'&&s.empowered){o.ground=false;o.vy=-7;o.lifts++}
   if(m==='shear'&&p.i===0&&g.trial?.has('iaiTide'))o.vx=-d*11;
   if(s.bladeForm===1&&m!=='split')roninRift(g,p,o.x-28,o.x+28,1,12);
   if(s.bladeForm===2&&m==='draw'){o.vx=13*d;if(!o.bounced)o.rebound=2}
   if(s.bladeForm===2&&m==='shear'){o.vy=-4;o.ground=false;o.fall=true}
 }
 if(k===0&&!s.lane)p.guard=Math.min(100,p.guard+8);
 if(k===1&&s.back)o.vx=-d*7;
 g.shake=Math.max(g.shake,([2,2,3,4,3,4,5,3,2,5][k]));
 if(g.sound)g.sound('impact'+[2,2,3,4,3,4,5,3,2,5][k])
}

// 低位起手：招名、命中效果、点按追击、前摇、判定高度、踏步、冲击等级
const lowArts=[
 ['伏影穿心','钉影定身，获得伏击','rush',5,25,10,3],
 ['回澜卷袖','寒流拉近，回复防御','j3',7,40,2,3],
 ['赤炉崩火','砸地燃烧，弹起追挑','lift',9,44,4,5],
 ['惊雷滑铲','滑步挂雷，削气追踢','wheel',5,22,14,3],
 ['绯樱剪','双刀聚敌，叠两层樱痕','j3',6,36,8,4],
 ['燕返藏锋','蓄一剑意，满层挑飞','rush',5,24,12,4],
 ['鬼门撼地','巨刃崩飞，近墙反弹','rush',10,48,3,5],
 ['踏雪凝莲','积霜再冻，冻后碎冰','j3',7,38,4,3],
 ['钩月缠足','链镰回拖，毒缚定身','j2',7,28,1,3],
 ['伏魔震岳','双侧震地，定身积印','lift',8,35,3,5]
];
function lowImpact(g,p,o,d){
 const k=p.kind,scale=(p.kind===0||p.kind===8||p.kind===7&&o.rime>=2&&!o.thaw)?controlScale(o):1,pull=()=>o.vx=-d*cap((Math.abs(o.x-p.x)-32)*.26,0,16);
 const launch=(v,x)=>{o.vy=-v;o.vx=d*x;o.ground=false;o.lifts++};
 o.fall=false;p.lowLink=true;p.cancel=14;
 switch(k){
 case 0:applyState(o,'root',Math.round(35*scale));applyState(p,'ambush',64);o.vx=0;break;
 case 1:pull();p.guard=Math.min(100,p.guard+12);break;
 case 2:launch(4.8,.25);break;
 case 3:o.qi=Math.max(0,o.qi-10);o.vx=0;break;
 case 4:pull();break;
 case 5:if(p.meter===3)launch(5.3,2);else o.vx=0;p.meter=Math.min(3,p.meter+1);break;
 case 6:launch(4.5,7);if(!o.bounced&&Math.abs(o.x-(d>0?g.wallRight:g.wallLeft))<62)o.rebound=3;break;
 case 7:if(o.shards)launch(5,.8);else if(o.rime>=2&&!o.thaw){o.ice=Math.round(38*scale);o.stun=Math.max(o.stun,o.ice);o.vx=0;g.fx('notice',o.x,o.y-68,d,7,'凝莲',18)}else pull();break;
 case 8:pull();applyState(o,'root',Math.round(40*scale));break;
 case 9:o.vx=0;p.guard=Math.min(100,p.guard+8);break
 }
}

// v0.7.8 斗魂觉醒
function tierOf(a,bolt){
 if(!a)return 0;
 if(finishers.includes(a))return 4;
 if(a.startsWith('scroll')||['mirrorHit','drainPalm','duo'].includes(a))return 2;
 return isTechnique(a)||bolt?.fromSkill?1:0
}
function dashPrice(p){return !p.ground||tierOf(p.a)===1?15:12}
function guardTier(g,p){return p.a&&(finishers.includes(p.a)||p.f<=g.timeline(p).last)?tierOf(p.a):0}
function addBean(p){p.beans=Math.min(6,p.beans+1)}
function chargeSoul(p,v){if(!p.awake)p.power=Math.min(100,Math.round((p.power+v)*100)/100)}
function rewardGuard(p){addBean(p);chargeSoul(p,5);p.qi=Math.min(100,p.qi+10)}
function melee(a){return !!normalRank[a]||/^(j[1-5]|air[123]?|low|lift|dive|rush|heel|breach|wheel|riposte|up\d|down\d)$/.test(a)}
function gains(p,o,a,bolt,dam){
 if(dam<=0)return;
 const tier=tierOf(a,bolt),basic=melee(a);
 if(tier===1||tier===2&&a.startsWith('scroll')){
   const key=tier===2?'extraEarned':'earned';
   if(!p[key]){p[key]=true;addBean(p)}
 }
 p.qi=Math.min(100,p.qi+(tier===1?5:basic?3:0));
 const value=tier===1?Math.min(4,(p.soulRoom??24)):tier===2?6:basic?2.4:a==='shot'?3:0;
 if(tier===1)p.soulRoom=(p.soulRoom??24)-value;
 chargeSoul(p,value+(tier!==4?Math.min(dam,o.life)*.054:0));chargeSoul(o,dam*.02)
}
function tuneHit(p,a,n,bolt){
 const t=tierOf(a,bolt);
 return Math.round(n*(a==='shot'?1.10:t===1?1.15:t===2?1.18:melee(a)?1.12:1))
}
function cleanseSoul(p){
 Object.assign(p,{down:0,stun:0,ice:0,toss:0,fall:false,block:0,hold:false,broken:0,pin:0,grabbed:false,rebound:0,chain:0,lifts:0,damage:0,lock:0,dash:0,channel:0,tagging:0,buf:[],controlDebt:0,controlClock:0,slip:0});
 for(const id of ['root','pull','cold','wind','seal'])delete p.states[id]
}
function soulBurst(g,p,o){
 const caught=p.toss||p.grabbed;
 cleanseSoul(p);
 Object.assign(p,{a:'',cancel:0,inv:30,vx:0,vy:0,f:0,burstAt:g.t,burstX:p.x,burstY:p.y-32});
 if(g.reversal?.target===p)g.reversal=null;
 if(p.ninePending)p.cd=awakeCD(p,skillCooldown);
 p.boost=false;p.ninePending=false;p.nine=null;p.phase2=p.phase3=0;
 if(caught&&!finishers.includes(o.a))o.a='';
 if(Math.hypot(o.x-p.x,o.y-p.y)<=180&&!finishers.includes(o.a)&&!o.phaseTime&&o.life){
   Object.assign(o,{a:'',dash:0,block:0,hold:false,toss:0,ice:0,down:0,fall:true,stun:22,ground:false,vy:-6.4,vx:(Math.sign(o.x-p.x)||p.d)*10,buf:[]})
 }
 g.shake=5;g.fx('parry',p.x,p.y-32,p.d,p.kind,'觉醒',22)
}

function directDamage(p,o,a,source,bolt,m,fin=-1){
 let dam=Math.floor((a==="scroll2"&&p.f<=m[0]+12?12:m[3])*Math.max(fin>=0 ? .75 : .35,.9**o.chain));
 if(source===2&&p.kind===2&&a==='extra'&&p.nine)dam+=p.meter*[14,10,7][p.nine.row];
 if(source===2&&p.kind===2&&a==='palm')dam+=Math.floor(p.charge*1.25);
 if(source>=4&&p.kind===source)dam=heroDamage(p,o,a,dam);
 if(bolt?.empowered)dam+=26;
 if(o.states.weak)dam=Math.floor(dam*1.12);
 if(p.states.ambush&&/^j[1-5]$/.test(a)){dam=Math.floor(dam*1.25);delete p.states.ambush}
 if(fin<0)dam=paceDamage(this,o.states.stone?Math.round(dam*.8):dam);
 if(this.trial)dam=this.trial.damage(p,o,a,dam);
 if(fin<0)dam=tuneHit(p,a,awakenedDamage(p,punchDamage(a,skillDamage(a,dam,bolt)),a),bolt);
 return dam
}
