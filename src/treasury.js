'use strict';
// 编号 0–149 为历史武学。新奖励按触发条件、效果、品质组合。
const ranks90='普通 精良 稀有 史诗 传说 神话 天命'.split(' '),tints90=['#e1e7ee','#83ecab','#85c7ff','#cd9afa','#ffcf62','#ff7665','#fff0a5'];
const groups90='根骨 普攻 远招 九式 奥义 觉醒 身法 元素 召唤 神兵 专属 突破'.split(' ');
const trigger90=['破甲','回春','聚气','追刃','御身','牵引','霜封','雷弧','燃印','追魂','凝神','乱舞','血刃','飞星','震退','归元','共鸣','固守'];
const effect90=['削防并增伤','治疗','恢复气','追斩近敌','恢复格挡','吸附群敌','冻结','弹射雷击','点燃','斩杀残血小兵','积攒觉醒','残影齐攻','吸血斩','飞剑贯穿','震飞周围小兵','缩短技能冷却','额外元素附印','恢复格挡值'];
const bases90=['强身散','固元丹','洗髓丹','龙血丹','金刚不坏','九转还魂丹','天命之躯','玉髓丹'];
const hp90=[50,70,100,150,220,250,0,120];
const styles90=['斩','破','流','疾','极'];
const archive90=[];
for(let [group,n] of [8,7,7,9,5,5,4,8,5,7,10,6].entries()){
 for(let j=0;j<n;j++)for(let i=0;i<5;i++){
 const id=150+archive90.length,kind=group===10?j:(group*3+j*7+i*5)%10;
 let fx=(j*5+i+group*2)%18,rank=(i*3+j*2+group)%7;
 const paths=['苍龙','绯月','断岳','流云','逐日','惊鸿','天狼','焚天','雷鸣','霜华'];
 let title=paths[j]+' · '+trigger90[fx];
 const when=['常驻','普攻','远招','技能','奥义','觉醒攻击','冲刺','元素命中','灵兽','神兵','本命招式','连击'][group];
 let gap=[0,3,2,2,1,3,1,3,1,1,2,5][group]+(j%3);
 if([4,6,8,9].includes(group))gap=1;
 let info=when+'每 '+gap+' 次 · '+effect90[fx];
 if(group===0){
 rank=i===0?Math.min(j,6):rank;title=i===0?bases90[j]:['','锋芒','磐石','会心','吐纳'][i]+' · '+bases90[j];
 info=i===0?'最大气血 '+(j===6?'+10%':'+'+hp90[j]+(j===4?' · 减伤 3%':'')):['','增伤 '+(4+j)+'%','减伤 '+(2+j*.5)+'%','暴击率 +'+(4+j)+'%','每秒回气 '+(2+j)][i]
 }
 if(group===7){title=elements[j]+'印 · '+trigger90[fx];info=elements[j]+'印 · '+info}
 if(group===8)title=['玄狐','白虎','朱雀','苍鹰','雪狼'][j]+' · '+trigger90[fx];
 if(group===9)title=['照夜','饮血','断川','飞虹','浮生','龙渊','太阿'][j]+' · '+trigger90[fx];
 if(group===3)info+=[' · 扇形斩',' · 分身',' · 突进',' · 烈风',' · 落雷'][i];
 if(group===2)info+=[' · 穿透',' · 弹射',' · 两翼',' · 追踪',' · 冰针'][i];
 if(group===8||group===9)info='每 '+(3+j*.5)+' 秒 · '+effect90[fx];
 if(group===10){title=names[j]+' · '+styles90[i]+trigger90[fx];info=names[j]+'专属 · '+info}
 if(group===11&&i===0){title=['无尽连城','一气化三清','万剑朝宗','以血为刃','死而后生','乾坤倒转'][j];info=['第三式命中有 35% 重置技能（间隔 8 秒）','每 5 秒双分身追击','每十击落下剑雨','每损失 10% 血额外增伤 5%','额外复活一次并积满觉醒','完美防反释放环形冲击'][j];rank=4+j%3}
 archive90.push({id,group,j,i,kind,rank,title,fx,gap,info})
 }
}
const relic90=id=>archive90[id-150],hpCard=id=>id>=150&&id<190&&(id-150)%5===0;
function reward90(r){
 let seed=(r.seed+731*r.w+983*r.cards.length+71*(r.rolls||0)+91*(r.bans?.length||0))>>>0;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const own=r.cards.map(relic90).filter(Boolean);
 const pool=archive90.filter(a=>(!hpCard(a.id)||fateHP(r,a)>r.max)&&!r.cards.includes(a.id)&&!r.bans?.includes(a.id)&&(a.group!==10||a.kind===r.h));
 const res=[];
 function take(fn,min=0){
 let options=pool.filter(a=>fn(a)&&!res.includes(a.id)&&a.rank>=min);
 if(!options.length)options=pool.filter(a=>!res.includes(a.id));
 let weights=options.map(a=>[42,27,16,9,4,1.5,.5][a.rank]*Math.pow(1+r.w*.006+Math.min(.16,(r.lv-1)*.018)+r.d*.07+(r.prize||0)*.18,a.rank)*(a.kind===r.h?1.4:1));
 let roll=random()*weights.reduce((u,v)=>u+v,0);
 res.push(options[weights.findIndex(x=>(roll-=x)<=0)]?.id??options[0].id)
 }
 const need=(!r.opening&&r.w<=3&&!own.some(a=>hpCard(a.id)))||(r.noHP||0)>=3||r.life<r.max*.38;
 take(a=>need?hpCard(a.id):a.group===0||a.fx===1);
 take(a=>a.group!==0&&(own.some(v=>v.kind===a.kind)||a.kind===r.h||a.group===10),r.prize?2:0);
 take(a=>a.group>0&&!res.some(x=>relic90(x).group===a.group),r.prize===2?4:r.prize?3:0);
 if(r.locked!=null&&!res.includes(r.locked))res[2]=r.locked;
 return res
}
function fateHP(r,a){return Math.max(r.max,Math.min([2400,2200,2500,2800][r.d],r.max+(a.j===6?Math.floor(r.max*.10):hp90[a.j])))}
function learn90(r,id){
 const a=relic90(id);r.noHP=r.choices.some(hpCard)?0:(r.noHP||0)+1;delete r.locked;
 if(hpCard(id)){
 const inc=fateHP(r,a)-r.max;r.max+=inc;r.life=Math.min(r.max,r.life+Math.ceil(inc/2));
 }
 if(a?.group===11&&!a.i&&a.j===4)r.revive++;
}
function equip90(g){
 g.boons=g.run.cards.map(relic90).filter(Boolean);g.armor=0;g.strength=0;g.crit=0;g.breath=0;g.rules90=[];
 for(const a of g.boons){
 if(!a.group){
 if(a.i===1)g.strength+=(4+a.j)/100;
 if(a.i===2)g.armor+=.02+a.j*.005;
 if(a.i===3)g.crit+=(4+a.j)/100;
 if(a.i===4)g.breath+=2+a.j;
 if(!a.i&&a.j===4)g.armor+=.03
 }
 if(a.group===11&&!a.i)g.rules90.push(a.j)
 }
 g.armor=Math.min([.30,.25,.20,.15][g.run.d],g.armor+(g.run.items.includes(1)?.12:0));g.strength=Math.min(.5,g.strength);g.crit=Math.min(.35,g.crit);g.icd={};
 g.counts=Array(12).fill(0);g.echoes=[];g.blades=[]
}
function activate90(g,a,o){
 const p=g.p[0],v=12+a.rank*6+a.j*2,h=g.targets(),t=g.age;
 if(t<(g.icd[a.fx]||0))return;
 g.icd[a.fx]=t+[25,60,35,40,40,55,90,55,75,36,65,85,75,60,65,120,50,45][a.fx];
 if(a.group===3){
 if(a.i===0)for(let z of h)if((z.x-p.x)*p.d>0&&Math.abs(z.x-p.x)<138)g.ray(p.x,p.y-53,z,22);
 if(a.i===1)echo90(g,o,17);
 if(a.i===2){p.vx=p.d*5;g.damage(o,35)}
 if(a.i===3)for(let z of h)if(z.enemy&&Math.abs(z.x-p.x)<140){z.vy=-6;z.stun=17}
 if(a.i===4)g.ray(o.x,80,o,49,'#b0d9ff')
 }
 if(a.group===2){
 const other=h.filter(z=>z!==o);
 if(a.i===0)for(let z of other)if((z.x-o.x)*p.d>0)g.ray(o.x,o.y-23,z,21);
 if(a.i===1)for(let z of other.slice(0,2))g.ray(o.x,o.y-30,z,26);
 if(a.i===2)for(let side of [-1,1])g.ray(p.x,p.y-38,other.find(z=>(z.x-p.x)*side>0),28);
 if(a.i===3)g.ray(p.x,p.y-55,g.nearest(p.x),36);
 if(a.i===4){g.damage(o,30);if(!o.crown)o.ice=18}
 }
 if(a.group===7){o.jMark=a.j;o.jMarkUntil=t+180}
 switch(a.fx){
 case 0:o.guard=Math.max(0,o.guard-v);g.damage(o,v);break;
 case 1:g.heal(v);break;
 case 2:p.qi=Math.min(100,p.qi+Math.ceil(v/3));break;
 case 3:g.ray(p.x,p.y-30,g.nearest(p.x),Math.round(v*1.76));break;
 case 4:p.guard=Math.min(100,p.guard+v);break;
 case 5:for(const z of h)if(!z.crown&&!z.rank90)z.x+=Math.sign(p.x-z.x)*Math.min(v*2,Math.abs(z.x-p.x));break;
 case 6:if(!o.crown&&!o.rank90)o.ice=Math.max(o.ice,v);else fracture(g,9);break;
 case 7:for(const z of h.slice(0,3))g.ray(o.x,o.y-40,z,v,'#83dfff');break;
 case 8:o.dot=t+v*4;break;
 case 9:g.damage(o,o.enemy&&!o.rank90&&o.life<o.maxHP*.32?o.life:v);break;
 case 10:chargeSoul(p,v*.24);break;
 case 11:echo90(g,o,v);break;
 case 12:g.damage(o,v);g.heal(Math.floor(v*.05));break;
 case 13:for(const z of h)if((z.x-p.x)*p.d>0)g.ray(p.x,p.y-34,z,v,'#ffd581');break;
 case 14:for(const z of h)if(z.enemy&&Math.abs(z.x-p.x)<145){z.vy=-5;z.vx=Math.sign(z.x-p.x)*5;g.damage(z,v)}break;
 case 15:p.cd=Math.max(0,p.cd-v);break;
 case 16:o.jMark=a.kind%8;o.jMarkUntil=t+240;g.damage(o,v);break;
 case 17:p.guard=Math.min(100,p.guard+v)
 }
}
function echo90(g,o,n){
 const p=g.p[0];for(const side of [-1,1]){g.echoes.push({x:o.x+side*41,y:o.y,d:-side,t:14});g.ray(o.x+side*45,o.y-40,o,n,'#74dadd')}
}
function onStrike90(g,o,action,n){
 const p=g.p[0],skill=tierOf(action)===1;
 const bonus=Math.min(.5,g.strength+(g.rules90.includes(3)?.5*(1-p.life/p.maxHP):0))+(g.rand()<g.crit?.35:0);
 if(bonus)g.damage(o,n*bonus);
 const events=[melee(action)?1:action==='shot'?2:skill?3:finishers.includes(action)?4:11,11];
 if(p.awake)events.push(5);if(skill)events.push(10);if(g.affinity.length)events.push(7);
 for(const e of new Set(events)){
 g.counts[e]++;
 for(const a of g.boons)if(a.group===e&&!(e===11&&!a.i)&&g.counts[e]%a.gap===0)activate90(g,a,o)
 }
 if(g.rules90.includes(0)&&skill&&p.nine?.stage===2&&g.rand()<.35&&g.age>=(g.icd.reset||0)){p.cd=0;g.icd.reset=g.age+480}
 if(g.rules90.includes(2)&&g.count%10===0)for(const z of g.targets())g.ray(z.x-43,90,z,83)
}
function pets90(g,p){
 const t=g.age;
 for(let kind of [8,9])if(g.boons.some(b=>b.group===kind)){
 c.save();c.translate(p.x-p.d*(kind===8?42:23),p.y-(kind===8?48:76)+Math.sin(t*.065)*5);c.scale(p.d,1);
 c.strokeStyle='#1a1420';c.lineWidth=1.5;c.beginPath();
 if(kind===8){c.fillStyle='#65e1dd';c.moveTo(-14,-13);for(let [x,y] of [[-4,-8],[4,-8],[13,-13],[8,4],[0,10],[-8,5]])c.lineTo(x,y);c.closePath();c.fill();c.stroke();c.fillStyle='#1c3041';c.fillRect(-6,-1,4,2);c.fillRect(3,-1,4,2)}
 else{c.rotate(-.45+Math.sin(t*.1)*.1);c.fillStyle='#ffe19f';c.moveTo(-10,-3);c.lineTo(14,0);c.lineTo(-10,3);c.closePath();c.fill();c.stroke();c.fillRect(-9,-6,2,12)}
 c.restore()
 }
}
function passives90(g){
 const p=g.p[0],t=g.age,o=g.nearest(p.x);
 if(!o)return;
 if(t%60===0)p.qi=Math.min(100,p.qi+g.breath);
 g.echoes=g.echoes.filter(a=>--a.t>0);
 for(const a of g.boons){
 if(a.group===6&&p.dash&&!g.lastDash)activate90(g,a,o);
 if([8,9].includes(a.group)&&t%(180+a.j*30)===0){g.ray(p.x,p.y-50,o,Math.round((25+a.rank*8)*.90));activate90(g,a,o)}
 }
 g.lastDash=p.dash;
 if(g.rules90.includes(1)&&t%300===0)echo90(g,o,61)
}

const chapters90=[[15],[20],[12,24,35],[10,20,30,40,50]];
const enemies90=[[],[6,9,13,18],[6,9,11,14,17,20,23,28,33],[6,8,11,13,16,19,21,23,26,29,31,34,37,43,48]];
const masters90=[[],[10,15,20],[10,15,22,30,35],[10,15,20,25,30,35,40,50]];
function length90(r){return r.d?chapters90[r.d].at(-1):roads[r.m][1]}
function chapter90(r){return r.d?1+chapters90[r.d].findIndex(x=>x>=r.w):1}
function power90(r){
 const atk=r.cards.filter(i=>relic90(i)?.group!==0).length;
 return Math.min(1.9,1+.15*(Math.sqrt(r.max/1000)-1)+.3*Math.log2(1+(r.output||0)/130)+.15*Math.min(1,(r.revive+r.items.length)/5)+.15*Math.min(1,atk/24)+.1*r.items.length/4+.1*schools.filter((_,i)=>levelJ(r,i)>=5).length/4+.05*Math.min(1,r.cards.filter(i=>relic90(i)?.group===8).length/2))
}
const affix90='狂暴 坚韧 吸血 雷铠 寒霜 烈焰 分身 巨化 迅捷 统御 荆棘 不屈'.split(' ');
function enemyRoll90(g){
 const r=g.run;
 if(!r.d||!g.elite)return;
 g.affixes=Array.from({length:r.d+(r.d===3&&r.w>34?1:0)},(_,i)=>(r.seed+r.w+i*5)%12);
 g.leaders=1+(r.d>=2&&r.w>=11?1:0)+(r.d===3&&r.w>=31?1:0);
 g.rating=power90(r);g.title='精英 '+g.leaders+' · '+g.affixes.map(i=>affix90[i]).join(' ');
}
function mark90(g,o){
 o.rank90=true;
 const r=g.run;
 o.maxHP=o.life=Math.round((535+r.w*15)*[1,.968,1.265,1.24][r.d]*g.rating*(g.affixes.includes(7)?1.15:1)/Math.sqrt(g.leaders));
 o.giant=g.affixes.includes(7)
}
function elite90(g){
 if(!g.affixes)return;
 const t=g.age,f=g.affixes,p=g.p[0];
 for(const z of g.targets())if(z.rank90){
 if(f.includes(1))z.stun=Math.min(z.stun,12);
 if(f.includes(8)&&!z.stun&&Math.abs(z.x-p.x)>80)z.x+=Math.sign(p.x-z.x)*.65;
 if(f.includes(3)&&t%240===0)g.danger(p.x,40,75,6,52);
 if(f.includes(4)&&t%330===0)g.danger(p.x,31,44,4,55);
 if(f.includes(5)&&t%220===0)g.danger(p.x,38,45,5,50);
 if(f.includes(6)&&t%270===0){g.echoes.push({x:p.x+50,y:p.y,d:-1,t:30});g.danger(p.x,43,54,-1,36)}
 if(f.includes(10)&&t%250===0)g.danger(z.x,94,76,-1,63);
 if(f.includes(9)&&t%100===0)for(const m of g.mobs)m.wait=Math.max(12,m.wait-28)
 }
}
