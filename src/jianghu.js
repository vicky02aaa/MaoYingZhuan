'use strict';
// 持久化只保留关卡边界、成长、时间。所有掉落由局内种子派生。
const roads=[
 ['踏雪寻踪',15,'五波清兵，再战精英'],
 ['烽烟连营',15,'每波增援五名小兵'],
 ['问鼎十殿',16,'六波备战，再闯十殿'],
 ['孤城夜守',15,'保护灯台，拦截破阵者'],
 ['无常幻境',15,'轮换减疗、疾行和雷雨']
],ranks=['休闲','普通','困难','修罗'],





lords=['青篁客','绯樱使','楼外楼','断岳君','雪狱主','烬心王','震霄子','幽市判','伏龙僧','覆海侯'],
rites=['穿林箭','落樱环','幻影伏兵','断岳震','冰牢','焚地','追雷','饮魂','金钟罩','卷潮'],
guards='草笠浪猫 山寨刀卒 竹枪小卒 醉拳野猫 黑巷盗猫 铁棍山贼 竹弓猎猫 飞石顽猫 火罐小妖 暗器盗猫 纸符小道 灯笼幽猫 爆竹小妖 药篓狸猫 铜锣猫卒 盗宝狸 玄甲刀卫 赤焰枪卫 断刃武徒 影步刺客'.split(' '),
schools='追风 铁衣 飞剑 焚心 凝霜 惊雷 万毒 驭灵 明镜 破军'.split(' '),
finalArts='风卷残云 固若金汤 万剑归宗 业火燎原 千里冰封 紫电连城 蚀骨迷烟 百鬼夜行 日月同辉 霸王卸甲'.split(' '),
artsDesc=['牵引群敌','周期恢复格挡','飞剑追加齐射','全屏点燃','群体冻结','落雷连锁','瘴气扩散','灵兽双击','周期回复奥义豆','对残血敌人追斩'],
elements='风 土 金 火 冰 雷 毒 水'.split(' '),
mix={'03':'火旋风','47':'冰狱','57':'感电','37':'蒸腾','34':'融化','16':'瘴土','25':'磁暴','06':'毒雾','45':'碎冰','12':'碎甲'},
traits='强攻 健体 调息 轻身 贯气 会心 续命 破阵 凝神 返照 追击 余韵 传功 变招 越界'.split(' '),
bonus=['招式增伤 8%','气血上限 +100，恢复增量的一半','每秒回气 3','冲刺冷却加快','技能冷却加快','每五击追加 55 伤害','过关多恢复 15','对杂兵增伤 35%','每击多积攒 2 觉醒','三成血以下每秒恢复 6','每三击追打最近目标','元素印记延长 2 秒','借用对应侠客的远招，每六击触发','技能衍生环形冲击','每八击免去技能冷却'],
treasure='照夜剑 玄甲印 归元玉 灵狐铃'.split(' '),
medals=['初试锋芒','破境斩将','五式合流','问鼎江湖','十境皆破'];
const jKey='mao.jianghu.812.',jMemory={};
let jDisk=true,jSlot=0,jMode=0,jRank=1,jHero=0;
// Keep the last readable snapshot. A null slot is a deliberate deletion.
function readableJ(k,v){
 if(v===null)return true;
 if(k==='book')return ['seen','boss','loot','won','stars'].every(n=>Array.isArray(v?.[n]));
 return v?.version===812&&Number.isInteger(v.h)&&v.h>=0&&v.h<10&&Number.isInteger(v.m)&&v.m>=0&&v.m<5&&Number.isInteger(v.d)&&v.d>=0&&v.d<4&&Number.isInteger(v.w)&&v.w>0&&Array.isArray(v.cards)&&Array.isArray(v.items)&&['fight','retry','pick'].includes(v.phase)&&(v.phase!=='pick'||Array.isArray(v.choices))&&validSnapJ(v)
}
function getJ(k){
 if(!jDisk&&k in jMemory)return structuredClone(jMemory[k]);
 for(const suffix of ['','.bak']){
  try{
   const raw=localStorage.getItem(jKey+k+suffix);
   if(raw===null)continue;
   const v=JSON.parse(raw);
   if(readableJ(k,v))return v
  }catch{}
 }
 return structuredClone(jMemory[k])
}
function putJ(k,v){
 jMemory[k]=structuredClone(v);
 const key=jKey+k;
 try{
  if(v!==null){
   const prev=localStorage.getItem(key);
   if(prev&&prev!=='null')try{if(readableJ(k,JSON.parse(prev)))localStorage.setItem(key+'.bak',prev)}catch{}
  }
  localStorage.setItem(key,JSON.stringify(v));
  if(v===null)localStorage.removeItem(key+'.bak')
 }catch{jDisk=false}
}
function journal(){return getJ('book')||{seen:[],boss:[],loot:[],won:[],stars:[]}}
function enterJ(group,id){const b=journal();if(!b[group].includes(id)){b[group].push(id);putJ('book',b)}}
function newPath(m,d,h,seed=Date.now()>>>0){
 return {version:812,m,d,h,seed,w:1,ms:0,elapsed:0,noHP:0,bans:[],rolls:0,life:1000,max:1000,beans:2,power:0,xp:0,lv:1,kills:0,lamp:100,cards:[],items:[],phase:'fight',choices:[],reroll:[3,5,9,14][d],format:900,revive:[2,1,1,0][d]}
}
function timeJ(r){return Math.floor((r.ms+(r.elapsed||0))/60000)+':'+String(Math.floor((r.ms+(r.elapsed||0))/1000)%60).padStart(2,'0')}
function cardJ(id){return relic90(id)?.title||schools[Math.floor(id/15)]+' · '+traits[id%15]}
function levelJ(r,k){return r.cards.filter(i=>(relic90(i)?.kind??Math.floor(i/15))===k).length}
function offerJ(r){return reward90(r)}









function gainJ(r,id){
 r.cards.push(id);enterJ('seen',id);
 learn90(r,id);
 if(id<150&&id%15===1){const v=Math.max(0,Math.min(100,[2400,2200,2500,2800][r.d]-r.max));r.max+=v;r.life+=Math.ceil(v/2)}
 if(levelJ(r,relic90(id)?.kind??Math.floor(id/15))===5)enterJ('stars',2);
}
class Expedition extends Duel{
 constructor(r){
 const i=r.m===2?(r.w+3)%10:(r.seed%10+r.w-1)%10;
 super(1,[r.h,i],false);
 this.run=r;this.seed=(r.seed+r.w*831)>>>0;this.zone=i;this.tier=r.d+1;


 this.left=Infinity;this.intro=42;this.age=0;this.phase=1;this.mobs=[];this.runes=[];this.lines=[];this.count=0;this.nextCast=155;
 this.mods=traits.map((_,k)=>r.cards.filter(x=>x<150&&x%15===k).length);
 this.paths=schools.map((_,k)=>levelJ(r,k));const order=[],levels=Array(10).fill(0);
 for(const id of r.cards){const k=relic90(id)?.kind??Math.floor(id/15);if(++levels[k]===5&&order.length<[5,4,3,3][r.d])order.push(k)}
 this.fused=this.paths.map((n,i)=>order.includes(i));this.sparks=[];
 this.affinity=r.cards.map(i=>{let a=relic90(i);return a?.group===7?a.j:(a?.kind??Math.floor(i/15))%8});equip90(this);
 this.loot=treasure.map((_,k)=>r.items.includes(k));
 useStage(this,i+1,true);
 const [p,b]=this.p;
 Object.defineProperty(p,'iron',{configurable:true,get:()=>0,set(){}});
 Object.assign(p,{maxHP:r.max,life:r.life,beans:r.beans,power:r.power});

 soulLoad(p,r.soul);this.woke=!!p.awake;
 this.left=Infinity;this.intro=this.run.w===1?60:18;this.p[0].x=this.width/2-48;
 this.boss=r.d?masters90[r.d].includes(r.w):r.w>=7&&(r.m===2||r.w===length90(r)||r.w===10);
 this.elite=!this.boss&&(r.d?enemies90[r.d]:[6,9,13]).includes(r.w);
 this.command=this.boss||this.elite;
 this.title=this.boss?lords[i]:this.elite?'精英 · '+names[i]:'清剿小兵';
 this.lampX=this.width/2-160;
 enemyRoll90(this);this.groups=0;
 this.batches=r.d?[0,2+r.w%3,3+r.w%3,3+r.w%2][r.d]:0;
 this.batchSize=r.d?[0,8,9,8][r.d]+(r.m===1?1:0):0;
 this.total=this.command?(this.elite?2+(this.leaders||1):1):r.d?this.batches*this.batchSize:[5,7,9,10,12,0,28,34,0,0,42,49,0,56,60][r.w-1]+[0,5,0,2,1][r.m];
 this.sent=0;this.defeated=0;this.turn=88;this.drops=[];this.chainJ=r.streak||0;this.chainTime=210;this.attempts=0;this.blocks=0;
 if(this.command){
 b.maxHP=b.life=Math.round((this.elite?756:r.w===roads[r.m][1]?2330:1490)*[1,1.14,1.36,1.58][r.d]);
 this.sent++;if(this.elite){
 this.spawn(1);this.spawn(2);
 if(this.leaders){
 mark90(this,b);for(let n=1;n<this.leaders;n++){this.spawn(n+2);let z=this.mobs.at(-1);z.job=15+n;z.x=b.x-n*100;mark90(this,z)}
 }}
 if(r.w===length90(r)){
 if(!r.prepared&&r.phase==='fight'&&!r.snap){
 r.life=p.life=Math.min(r.max,p.life+Math.ceil(r.max*[1,.30,.15,0][r.d]));
 if(r.checkpoint)r.checkpoint.life=r.life
 }
 r.prepared=true;throne(this)
 }
 }else this.batch();
 if(r.snap&&r.phase==='fight'){this.restoreJ(r.snap);if(this.king&&r.snap.royal){const h=this.king,s=r.snap.royal;Object.assign(h,{phase:s[0],guard:s[1],broken:s[2],serial:s[3],wait:72});h.layer=Math.ceil(this.p[1].life/h.unit);h.phase=this.phase=Math.min(h.phases,h.phase)}}
 }
 spawn(n){
 const r=this.run,k=this.elite?n-1:(r.w>=4&&n%6===5?16+(n+r.w)%4:(n*3+r.w+this.zone)%(r.w<3?8:16));
 const p=this.p[0],side=(n%3?1:-1)*(p.x>this.width*.65?-1:1);
 let x=p.x+side*(106+(n*47)%161);
 if(this.elite)x=p.x+(n===1?-100:58);
 else if(r.m===1&&r.w===1)x=p.x+(n%2?-1:1)*(104+Math.floor(n/2)*31);
 if(x<28||x>this.width-28)x=p.x-side*(100+n%5*30);
 const u=Object.assign(actor(1,0,cap(x,20,this.width-20)),fighter(0));
 const hp=Math.round((k>=16?189:93+k%5*8)*(1+r.d*.15+r.w*.009)*[1.03,1.08,1.12,1.15][r.d]);
 this.mobs.push(Object.assign(u,{enemy:true,job:k,life:hp,maxHP:hp,wait:68+n%6*18-r.d*9,arrive:22,bench:fighter(0),helper:-1,bond:'',mark:0}));
 this.sent++
 }
 batch(){
 this.groups++;const r=this.run,n=this.batchSize?Math.min(this.batchSize,this.total-this.sent):Math.min(this.total-this.sent,(r.m===1?10:7)+(r.w>7?2:0)-(this.p[0].life<r.max*.25?2:0));
 for(let j=0;j<n;j++)this.spawn(this.sent);
 this.promote()
 }
 promote(){
 const p=this.p[0];
 this.mobs.sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x));
 this.p[1]=this.mobs.shift();this.kinds[1]=this.p[1].kind;
 this.wins=[0,0];this.end=null;this.ai={};this.plan=0
 }
 hurt(p){return p.crown?[p.x-42,p.y-(p.crown.broken?113:161),84,p.crown.broken?113:161]:super.hurt(p)}
 forwardTarget(p,d){
 const soft=faceRule(this,p).mode===1;
 const score=o=>Math.abs(o.x-p.x)+Math.abs(o.y-p.y)*.7-(soft?((o===this.focus&&o.stun?65:0)+(o.wind?38:0)+(o.rank90?55:0)):0);
 return this.targets().filter(o=>(o.x-p.x)*d>=0).sort((a,b)=>score(a)-score(b))[0]
 }
 input(i,key,held={}){
 if(!i&&this.king?.lock&&key!=='wake')return;
 const [p,b]=this.p;
 if(!i&&this.run.d>=2&&!this.intro&&!this.end&&['k','uShot','o','j','lDash','i','escape'].includes(key))this.observe(key,held);
 if(i||!manual(this,p)||this.freeze||this.slow||this.intro||p.stun||p.down||p.ice||p.toss||this.end||!b.enemy||!['uShot','o','i','j','extra'].includes(key))return super.input(i,key,held);
 const dir=(+!!held.r- +!!held.l)||p.facing||p.d,z=this.forwardTarget(p,dir),old=this.swing;
 const idx=this.mobs.indexOf(z);
 if(idx>=0){this.mobs[idx]=b;this.p[1]=z}
 super.input(i,key,held);
 if(idx>=0&&old===this.swing){this.p[1]=b;this.mobs[idx]=z}
 else if(z&&old!==this.swing)this.focus=z
 }
 step(p,o,k){if(!p.crown)return super.step(p,o,k);p.a='';p.stun=p.toss=p.down=p.ice=p.inv=p.vx=p.vy=0;p.y=310;p.ground=true}
 observe(key,held){
 const d=this.run.d,b=this.p[1];if(!this.command||b.enemy||d<2)return;
 const habit=this.habit??={};
 for(const k of Object.keys(habit))habit[k]*=.86;
 habit[key]=(habit[key]||0)+1;
 if(held.l||held.r)habit.side=held.l?-1:1;
 if(this.readAt>this.age||this.rand()>((this.boss?[.4,.7]:[.30,.55])[d-2]))return;
 // 只记录敌人形成的应对意图，不暂存玩家指令。
 this.intent={type:({k:'air',j:'close',i:'evade',o:'evade',escape:'turn',lDash:'catch',uShot:'rush'})[key],at:this.age+(d===3?6:11)};
 this.readAt=this.age+(this.boss?[120,60]:[150,90])[d-2]
 }
 think(){
 const [p,o]=this.p,r=this.run;
 if(this.king||o.enemy||this.age<58)return {};
 const i=this.intent,dx=p.x-o.x,dist=Math.abs(dx);
 if(i&&this.age>=i.at&&!o.stun&&!o.down&&!o.a){
 this.intent=null;
 if(this.age-i.at<32){
 const keys={[dx>0?'r':'l']:true};
 if(i.type==='evade'&&!o.dc&&o.qi>=12)this.input(1,'lDash',keys);
 else if(i.type==='rush'&&dist>90)this.input(1,o.dc?'uShot':'lDash',keys);
 else if(dist<105)this.input(1,i.type==='catch'?'uShot':!o.cd?'i':'j',{...keys,u:i.type==='air',s:i.type==='catch'});
 this.plan=4;return this.ai=keys
 }}
 if(o.show&&o.combo>=4&&!o.a&&!o.stun)return {};if(this.age<(this.restUntil||0)&&!o.stun&&!o.a)return {};
 if(!o.a&&!o.stun&&this.plan<=1&&this.rand()>[.35,.60,.85,.98][r.d]){
 this.restUntil=this.age+[36,22,12,6][r.d];return {}
 }
 return super.think()
 }
 collect(o){
 if(o.paid)return;
 o.paid=true;this.defeated++;
 const p=this.p[0];this.chainJ=this.age<(this.chainTime||0)?this.chainJ+1:1;this.chainTime=this.age+320;
 this.drops.push({x:o.x,y:o.y-27,t:24});
 p.qi=Math.min(100,p.qi+2);if(this.defeated%3===0)this.heal(20);
 if(o.enemy){if(this.sparks.length>=16)this.sparks.shift();this.sparks.push({n:'blunt-hit',x:o.x,y:o.y,t:0,z:.84,d:o.d,ink:true})}
 if(o.job===15){mobFlash(this,o,o.x);this.heal(65);chargeSoul(p,10)}
 this.fx('hit',o.x,o.y-24,1,2,'',10)
 }
 reap(){
 const [p,b]=this.p;
 this.mobs=this.mobs.filter(o=>{if(o.life>0)return true;this.collect(o);return false});
 if(this.king&&!b.life&&this.king.dead<77){this.end=null;this.wins=[0,0];return}
  if(b.life>0||this.finalCut||!p.life)return;
 this.collect(b);if(!this.mobs.length)this.wasBoss=this.boss;this.boss=false;
 if(this.mobs.length)this.promote();
 else if(this.sent<this.total){this.batch();this.turn=this.age+78}
 else this.cleared=true
 }
 troop(){
 const p=this.p[0],r=this.run,t=this.age,all=this.targets(),limit=all.length<=4?1:all.length<=12?2:3;
 for(const d of this.drops){d.x+=(p.x-d.x)*.16;d.y+=(p.y-23-d.y)*.16;d.t--}
 this.drops=this.drops.filter(d=>d.t>0);
 let active=this.runes.filter(a=>a.src).length;
 for(const o of all){
 if(!o.enemy)continue;
 if(o.followThrough)o.followThrough--;if(o.arrive>0){o.arrive--;continue}
 if(o!==this.p[1]){
 if(o.flash)o.flash--;if(o.ice){o.ice--;continue}
 if(o.stun)o.stun--;
 if(o.vy||o.y<310){o.y+=o.vy;o.vy+=.45;if(o.y>=310){o.y=310;o.vy=0}}
 if(o.vx){o.x=cap(o.x+o.vx,18,this.width-18);o.vx*=.76}
 }
 if(o.stun||o.down||o.ice||o.y<309)continue;
 const k=o.job,raid=r.m===3&&k%4===0,x=raid?this.lampX:p.x,dist=Math.abs(x-o.x),
 reach=[34,38,61,33,29,47,182,152,165,136,174,52,38,98,98,0,45,67,46,34][k];
 o.d=Math.sign(x-o.x)||o.d;o.walk+=.13;if(o.wind)o.wind--;
 if(!o.wind){
 let dir=dist>reach-5?o.d:dist<19?-o.d:0;
 if(r.d&&reach<100&&!raid&&all.length>2&&o!==this.p[1]&&k%3===1){
 const flank=cap(x+(this.p[1].x>x?-1:1)*(reach-9),22,this.width-22);
 dir=Math.abs(flank-o.x)>7?Math.sign(flank-o.x):0
 }
 if(reach>100&&dist<65&&r.d>=2)dir=-o.d;
 if(k===15&&dist<90)dir=-o.d;
 if(k===4||k===19)dir=dist<78&&t%180<48?-o.d:dir;
 if(reach>100&&o.wait>60&&dist>70)dir=o.d;
 const pace=[.82,.98,.73,.91,1.32,.66,.68,.84,.71,1.04,.7,.79,1.19,.9,.79,.92,.79,1,1.1,1.46][k];
 let spread=0;for(const a of all)if(a!==o&&Math.abs(o.x-a.x)<23)spread+=Math.sign(o.x-a.x||1)*.58;
 o.x=cap(o.x+dir*pace*(r.m===4&&r.w%3===2?1.18:1)+spread,20,this.width-20)
 }
 if(--o.wait>0||t<this.turn||active>=limit||dist>reach||p.stun||p.down||p.life<r.max*.25&&t%160<90||k===15)continue;
 o.wait=[222,182,152,119][r.d]+Math.floor(this.rand()*85);
 this.turn=t+[70,51,36,23][r.d];this.attempts++;
 if(k===13||k===14){mobFlash(this,o,o.x);for(const z of all)if(z.enemy){if(k===13)z.life=Math.min(z.maxHP,z.life+16);else z.wait=Math.max(30,z.wait-25)}this.fx('notice',o.x,o.y-40,1,2,k===13?'回春':'鼓舞');continue}
 o.wind=o.drawTime=k===12?90:reach>100?48:k===5?60:30;
 const target=reach>100||raid?x:o.x+o.d*reach*.58;
 this.danger(target,k===12?58:reach>100?26:reach*.78,o.rank90?65:k>=16?18:8+k%5,-1,o.wind);
 Object.assign(this.runes.at(-1),{src:o,raid});active++
 }
 }
 snapJ(){
 const p=this.p[0],units=[this.p[1],...this.mobs].filter(o=>o.life>0).map(o=>[o.job??-1,o.life,o.maxHP,o.x,Math.max(0,o.wait||0),o.rank90?1:0,o.lastStand?1:0]);
 return {soul:soulCopy(p),face:p.facing||p.d,royal:this.king?[this.king.phase,this.king.guard,this.king.broken,this.king.serial]:null,groups:this.groups,affixes:this.affixes||[],age:this.age,sent:this.sent,dead:this.defeated,phase:this.phase,units,hero:[p.life,p.x,p.qi,p.beans,p.power,p.cd,p.escapeCD,p.extraCD],seed:this.seed}
 }
 restoreJ(s){
 const [p,b]=this.p;
 this.intro=0;this.age=s.age;this.sent=s.sent;this.defeated=s.dead;this.phase=s.phase;this.seed=s.seed;
 this.groups=s.groups||1;if(s.affixes?.length)this.affixes=s.affixes.slice();
 this.turn=this.age+100;this.nextCast=this.age+155;
 [p.life,p.x,p.qi,p.beans,p.power,p.cd,p.escapeCD,p.extraCD]=s.hero;
 soulLoad(p,s.soul);this.woke=!!p.awake;if(Math.abs(s.face)===1)p.d=p.facing=s.face;
 this.mobs=[];
 for(let [job,life,maxHP,x,wait,rank90,lastStand] of s.units){
 let o=job<0?b:Object.assign(actor(1,0,x),fighter(0),{enemy:true,job,bench:fighter(0),helper:-1,bond:'',mark:0});
 this.mobs.push(Object.assign(o,{life,maxHP,x,wait,rank90,lastStand,giant:rank90&&this.affixes?.includes(7)}))
 }
 this.p[1]=this.mobs.shift();this.kinds[1]=this.p[1].kind;this.boss=this.boss&&!this.p[1].enemy
 }










 start(p,a){super.start(p,a);if(!p.i)this.swing=(this.swing||0)+1}
 damage(o,n){
 if(o.crown?.change||o.life<=0||o.inv||o.phaseTime||this.finalCut)return;
 if(this.run.d===3&&!o.crown)n*=1.2;if(this.run.d&&this.boons.length>8)n*=Math.max(.28,1/(1+(this.boons.length-8)*[0,.019,.033,.038][this.run.d]));
 o.life=Math.max(0,o.life-Math.round(n*(o.crown?.broken?1+o.crown.expose:1)*(o.crown?[.48,.72,.96,1][this.run.d]:1)));o.flash=5;

 }
 heal(n){
 const p=this.p[0],r=this.run;
 if(this.boss||this.king||!p.life||this.age<(this.noHeal||0))return;
 const second=Math.floor(this.age/60);
 if(second!==this.healPeriod){this.healPeriod=second;this.allowance=Math.ceil(r.max*[.02,.01,.007,.004][r.d])}
 const add=Math.min(p.maxHP-p.life,this.allowance,Math.ceil(n*(r.m===4&&r.w%3===1?.5:1)));
 p.life+=add;this.allowance-=add
 }
 targets(){return [...this.mobs,this.p[1]].filter(o=>o.life>0)}
 nearest(x){return this.targets().sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0]}
 ray(x,y,o,n,color='#ffdc83'){
 if(!o)return;
 this.lines.push({x,y,u:o.x,v:o.y-27,t:10,color});this.damage(o,n)
 }
 proc(o,a,n){
 if(o.crown&&o.crown.change)return;
 const p=this.p[0],m=this.mods,t=++this.count;
 onStrike90(this,o,a,n);
 this.damage(o,n*(m[0]*.08+(o.enemy?m[7]*.35:0))+(t%5?0:m[5]*55));
 p.power=Math.min(100,p.power+m[8]*2);
 if(t%3===0&&m[10])this.ray(p.x,p.y-28,this.nearest(p.x),32*m[10]);
 if(t%8===0&&m[14])p.cd=0;
 if(m[12]&&t%6===0)for(let id of this.run.cards)if(id<150&&id%15===12){
 const source=Math.floor(id/15),v=this.nearest(p.x);if(v)this.shots.push({owner:p,x:p.x,y:p.y-26,v:Math.sign(v.x-p.x||1)*6,vy:0,source,age:0,borrow:true,duration:85,trail:[],lane:0,shotId:p.shotId=(p.shotId||0)+1})
 }
 if(m[13]&&tierOf(a)===1){for(let z of this.targets())if(Math.abs(z.x-o.x)<110)this.ray(o.x,o.y-50,z,23*m[13],'#77dfde')}
 if(!this.affinity.length)return;
 const e=this.affinity[(t-1)%this.affinity.length],key=[e,o.jMark].sort().join(''),rx=o.jMarkUntil>this.age&&mix[key];
 o.jMark=e;o.jMarkUntil=this.age+180+m[11]*120;
 if(e===0)o.x=Math.max(18,Math.min(this.width-18,o.x+12*p.d));
 if(e===1)p.guard=Math.min(100,p.guard+10);
 if(e===2)this.damage(o,18);
 if(e===3||e===6)o.dot=this.age+(e===3?90:180);
 if(e===4)o.stun=Math.max(o.stun,10);
 if(e===5)this.ray(o.x,o.y-54,this.nearest(o.x),21,'#bbeaff');
 if(e===7)this.heal(9);
 if(rx){
 this.fx('hit',o.x,o.y-35,p.d,p.kind,rx,28);
 if(['47','45'].includes(key))o.ice=45;
 if(['16','06'].includes(key))o.dot=this.age+300;
 if(key==='12')o.guard=0;
 if(key==='37')this.heal(36);
 if(key==='25')o.x=(o.x+p.x)/2;
 for(const z of this.targets())if(z===o||['03','57','06'].includes(key))this.ray(o.x,o.y-60,z,key==='34'?105:44);
 o.jMarkUntil=0
 }
 }
 hit(p,o,a,...rest){
 if(o.crown?.change)return;
 const hp=o.life;super.hit(p,o,a,...rest);
 if(!p.i&&o.crown&&hp>o.life){
 if(finishers.includes(a)){
 const limit=Math.ceil(o.maxHP*(p.boost?[.10,.05,.035,.025]:[.08,.04,.025,.015])[this.run.d]);
 o.life=Math.max(o.life,hp-limit)
 }else{
 const rate=[.50,.72,.96,1][this.run.d]*(o.crown.broken?1+o.crown.expose:1);
 o.life=Math.max(0,hp-Math.max(1,Math.round((hp-o.life)*rate)))
 }
 fracture(this,finishers.includes(a)?60:tierOf(a)===2?35:tierOf(a)===1?18:a==='shot'?5:a==='j5'?15:4);
 o.inv=o.toss=o.stun=0
 }
 if(p.i&&hp>o.life){
 const rate=(o.chain>=3?.32:o.chain>=2?.58:1)*[1.05,1.10,1.15,1.20][this.run.d]*(1-this.armor)*(this.affixes?.includes(0)&&p.life<p.maxHP*.4?1.4:1);
 o.life=Math.max(0,hp-Math.ceil((hp-o.life)*rate));
 if(this.affixes?.includes(2))p.life=Math.min(p.maxHP,p.life+Math.round((hp-o.life)*.14))
 }
 if(p.i&&rest[1]==='counter'&&this.rules90.includes(5))for(const z of this.targets())this.ray(o.x,o.y-32,z,98);
 if(hp<=o.life)return;
 if(!p.i){this.relax=this.age+70;if(!o.crown||!finishers.includes(a))this.proc(o,a,hp-o.life);if(o.enemy&&!finishers.includes(a))this.damage(o,(hp-o.life)*.63)}

 }
 sweep(){
 const p=this.p[0],box=this.box(p);
 if(!manual(this,p)&&!p.a&&!p.stun&&!p.dash&&!this.moving){
 const target=this.nearest(p.x);if(target&&Math.abs(target.x-p.x)<105)p.d=Math.sign(target.x-p.x)||p.d
 }
 for(const o of this.mobs)if(o.life){
 const cut=box&&(!manual(this,p)||(o.x-p.x)*p.d>=0||/^(slam|spin|wheel|scroll)/.test(p.a))&&(this.contact(o,box)||finishers.includes(p.a)||p.a==='slam'&&Math.abs(o.x-p.x)<112)&&o.lastSwing!==this.swing;
 if(cut){
 o.lastSwing=this.swing;const n=finishers.includes(p.a)?o.maxHP:Math.round(activeMove(p)[3]*.85)||30;
 this.damage(o,n);this.proc(o,p.a,n);o.stun=24;o.vx=p.d*2;o.vy=p.keys?.u||this.upJ||tierOf(p.a)===1?-4:0;
 if(this.paidSwing!==this.swing){this.paidSwing=this.swing;p.qi=Math.min(100,p.qi+3);chargeSoul(p,2)}
 p.combo=(p.show?p.combo:0)+1;p.sum=(p.show?p.sum:0)+n;p.show=85;this.relax=this.age+65;this.fx('hit',o.x,o.y-28,p.d,p.kind)
 }
 for(const s of this.shots)if(s.owner===p&&(s.mode?s.age>=s.wait&&s.boxes.some(b=>this.contact(o,b)):this.contact(o,[s.x-16,s.y-15,32,30]))){
 s.touched??=new Set();if(s.touched.has(o))continue;s.touched.add(o);this.damage(o,66);this.proc(o,'shot',66);o.stun=12
 }
 }
 }
 danger(x,r,atk,k,delay=48){this.runes.push({x,r,atk,k,t:delay,max:delay})}
 cast(){
 let [p,b]=this.p,i=this.zone,h=this.phase===2;
 this.nextCast=this.age+(h?185:280);
 let x=p.x;this.fx('hit',b.x,b.y-56,b.d,b.kind,rites[i],34);
 if(i===2)this.danger(b.x,70,52,2,72);
 if(i===8)b.iron=110;
 if(i===9)p.vx=Math.sign(b.x-x)*7;
 for(let n=0;n<(i===1?3:i===6?4:h?2:1);n++)
 this.danger(i===3?b.x:x+(i===1?n-1:n)*(i===0?b.d:1)*68,i===3?140:i===0?24:44,64+(h?22:0),i,52+n*(i===6?16:7))
 }

 advance(){
 const [p,b]=this.p,r=this.run,m=this.mods,f=this.fused,t=++this.age;
 if(this.king)emperorTick(this);if(this.king?.lock)return;if(!this.king?.change)passives90(this);elite90(this);
 if(r.d>1&&this.elite&&b.rank90&&t%(r.d===3?122:166)===70)this.danger(p.x,42,90,6,54);
 this.lines=this.lines.filter(a=>--a.t>0);
 if(!this.king&&b.life<=b.maxHP*.5&&this.boss&&this.phase===1){
 this.phase=2;this.nextCast=t+25;this.tier=Math.min(4,this.tier+1);this.fx('hit',b.x,b.y-40,b.d,b.kind,'破境',40)
 }
 if(!this.king&&this.boss&&t>=this.nextCast)this.cast();
 if(!this.king&&r.m===4&&r.w>5&&!this.elite&&r.w%3===0&&t%210===0)this.danger(p.x,36,48,6);
 if(t%60===0){
 p.qi=Math.min(100,p.qi+3*m[2]);if(p.life<p.maxHP*.3)this.heal(6*m[9]);
 if(this.loot[2])this.heal(12);
 if(this.loot[0]||f[2])this.ray(p.x,p.y-40,this.nearest(p.x),f[2]?65:28);
 if(this.loot[3]||f[7])this.ray(p.x-30*p.d,p.y-54,this.nearest(p.x),f[7]?62:31,'#61eed9');
 if(t%240===0&&f[1])p.guard=Math.min(100,p.guard+35);
 if(t%360===0&&f[8])p.beans=Math.min(6,p.beans+1)
 }
 if(t%3===0){p.cd=Math.max(0,p.cd-Math.min(1,m[4]));p.dc=Math.max(0,p.dc-Math.min(1,m[3]))}
 for(const o of this.targets()){
 if(t%30===0&&o.dot>t)this.damage(o,16);
 if(t%150===0){
 if(f[0]&&!o.crown)o.x+=Math.sign(p.x-o.x)*Math.min(78,Math.abs(p.x-o.x));
 if(f[3])o.dot=t+100;if(f[4]&&!o.crown)o.ice=32;
 if(f[5])this.ray(o.x,0,o,48,'#a8eaff');
 if(f[6]){o.dot=t+180;this.damage(o,23)}
 if(f[9]&&o.life<o.maxHP*.28)this.damage(o,115)
 }
 }
 this.troop();this.sparks=this.sparks.filter(e=>++e.t<42);














 this.runes=this.runes.filter(a=>{
 if(a.src&&(!a.src.life||a.src.stun||a.src.ice))return false;
 if(--a.t>0)return true;
 if(a.src){a.src.followThrough=15;mobFlash(this,a.src,a.x)}if(a.raid){r.lamp=Math.max(0,r.lamp-2);return false}
 if(a.src?.job===12)this.damage(a.src,999);
 const {x,k,atk}=a;this.fx('hit',x,282,1,b.kind,'',18);
 if(Math.abs(x-p.x)>a.r+9||p.inv||p.phaseTime||p.dodge||p.y<(k===6?0:243)||guardTier(this,p)>=4)return false;
 if(p.parry){p.beans=Math.min(6,p.beans+1);p.parry=0;return false}
 const n=Math.round(atk*(a.src?[1.03,1.08,1.12,1.16][r.d]:1)*(1-this.armor)*[1,1.24,1.8,2.25][r.d]*[.6,.86,1,1.24][r.d]*(p.hold?.18:1));
 p.life=Math.max(0,p.life-n);p.flash=4;chargeSoul(p,n*.02);
 if(!p.hold&&!p.iron&&!guardTier(this,p)&&!a.src){
 p.stun=Math.max(p.stun,7);if(k===4)p.ice=40;if(k===3)p.vy=-6;
 if(k===5&&a.max!==20)this.danger(x,38,35,5,20);
 if(k===7)b.life=Math.min(b.maxHP,b.life+n);
 if(k===9)p.vx=Math.sign(b.x-x)*8
 }
 return false
 })
 }
 tick(keys){
 this.moving=keys?.[0]?.l||keys?.[0]?.r;this.upJ=keys?.[0]?.u;
 const [p,b]=this.p,down=p.down,ox=b.x,prior=p.life;super.tick(keys);
 if(p.life<prior)this.noHeal=this.age+60*(1+this.run.d);
 if(this.king){
 const h=this.king,gate=fateGate(h);
 if(gate&&b.life<=b.maxHP*gate){b.life=Math.floor(b.maxHP*gate);this.end=null;this.finalCut=null;this.wins=[0,0]}
 b.y=310;b.x=ox;b.vx=b.vy=b.toss=b.down=b.stun=0;
 if(!b.life){this.end=null;this.finalCut=null;this.wins=[0,0];if(this.freeze)this.freeze=0}
 }
 if(down&&!p.down)p.inv=Math.max(p.inv,45);
 if(p.awake&&!this.woke){this.woke=true;for(const o of this.mobs)if(Math.abs(o.x-p.x)<200){o.vx=Math.sign(o.x-p.x)*10;o.vy=-6;o.stun=25;this.damage(o,55)}}
 if(!p.awake)this.woke=false;
 if(!this.end&&!this.freeze&&!this.drop&&!this.intro&&!this.finalCut)this.advance();
 if(this.boss)p.life=Math.min(prior,p.life);
 if(this.king){
 b.life=Math.max(b.life,Math.floor(b.maxHP*fateGate(this.king)));
 }
 if(this.affixes?.includes(11))for(let z of [b,...this.mobs])if(z.rank90&&!z.life&&!z.lastStand){z.life=Math.ceil(z.maxHP*.1);z.lastStand=true;this.finalCut=null;this.end=null;this.wins=[0,0]}
 this.reap();
 }
 paintWorld(){
 const [p,b]=this.p;c.save();c.textAlign='center';c.font='bold 10px sans-serif';
 const sign=(x,y,s,col)=>{c.fillStyle='#0b2029df';c.fillRect(x-22,y-10,44,14);c.fillStyle=col;c.fillText(s,x,y)};
 if(!this.king&&this.run.m===3){sign(this.lampX,230,'灯 '+this.run.lamp,'#ffe6a0');c.fillStyle='#e89443';c.fillRect(this.lampX-4,241,8,69)}
 for(const a of this.runes){
 c.fillStyle='#fb4b3638';c.fillRect(a.x-a.r,a.k===6?50:240,a.r*2,a.k===6?260:70);
 c.fillStyle='#ff5328';c.fillRect(a.x-a.r,307,a.r*2*(1-a.t/a.max),4)
 }
 for(const o of this.targets())if(o.enemy){
 if(o!==b)littleCat(o,this.t);
 c.fillStyle='#302432';c.fillRect(o.x-14,o.y-(o.giant?79:61),28,3);c.fillStyle=o.job>=16?'#ff8c60':'#ffce82';c.fillRect(o.x-14,o.y-(o.giant?79:59),28*o.life/o.maxHP,2)
 if(o.rank90)sign(o.x,o.y-89,'精英 · '+(this.affixes?.length?affix90[this.affixes[0]]:'护卫'),'#ffbc50');
 }
 for(const d of this.drops){c.fillStyle='#ffe47b';c.beginPath();c.arc(d.x,d.y,3,0,7);c.fill()}
 if(this.chainJ>=5&&this.age<this.chainTime){c.save();c.font='bold 14px serif';c.fillStyle='#15262e';c.fillRect(p.x-50,p.y-103,100,22);c.fillStyle='#ffcf76';c.fillText(this.chainJ+'  '+(this.chainJ>=100?'天下无双':this.chainJ>=50?'一骑当千':this.chainJ>=30?'横扫千军':this.chainJ>=20?'所向披靡':this.chainJ>=10?'势如破竹':'连斩'),p.x,p.y-87);c.restore()}



 for(const o of this.targets())if(o.jMarkUntil>this.age)sign(o.x,o.y-82,elements[o.jMark]+'印','#8ce9ec');
 if(this.boss&&!this.king){
 c.save();c.translate(b.x,b.y-38);c.rotate(this.t*.015);
 c.strokeStyle=this.phase===2?'#ff503d':'#d99534';c.lineWidth=1.6;
 for(let n=0;n<6;n++){c.rotate(Math.PI/3);c.beginPath();c.arc(0,0,44+this.phase*2,.12,.85);c.stroke();c.fillStyle=c.strokeStyle;c.fillRect(43,-2,4,4)}
 c.restore();sign(b.x,b.y-103,this.phase===2?'破境':rites[this.zone],'#ffc15a')
 }
 if(this.loot[3]||this.fused[7]){c.save();c.translate(p.x-p.d*30,p.y-52+Math.sin(this.age/9)*5);c.fillStyle='#168577';c.beginPath();c.moveTo(-11,-12);for(let [x,y] of [[-3,-6],[3,-6],[11,-12],[8,3],[0,9],[-8,3]])c.lineTo(x,y);c.fill();c.fillStyle='white';c.fillRect(-5,-2,3,3);c.fillRect(2,-2,3,3);c.restore()}
 for(const l of this.lines){c.strokeStyle=l.color;c.lineWidth=2;c.beginPath();c.moveTo(l.x,l.y);c.lineTo(l.u,l.v);c.stroke()}
 pets90(this,p);
 for(const e of this.echoes){c.save();c.globalAlpha=.47;cat({...p,x:e.x,y:e.y,d:e.d,a:'j3',f:6},this.t,true);c.restore()}
 if(display.effects)legionFx(this);
 if(this.king)imperialEffects(this);
 c.restore()
 }
}
function jStatus(r){return (r.d>=2?chapter90(r)+'章 · ':'')+roads[r.m][0]+'　'+r.w+'/'+length90(r)+' 境　'+timeJ(r)+'　Lv.'+r.lv+'　阅历 '+r.xp+'/100'}
function saveJ(){
 const r=G.run;if(!r||r.phase==='over')return;
 if(r.phase==='fight'&&G.p[0].life&&G.targets().length&&!G.finalCut&&!G.drop)r.snap=G.snapJ();
 if(r.phase!=='fight')delete r.snap;
 r.saved=Date.now();putJ(jSlot,r);G.savedAt=performance.now()
}
function launchJ(r){
 if(r.phase==='pick')r.remaining=1;
 if(!r.format){r.format=818;r.max=Math.min(4400,r.max+400);r.life=Math.min(r.max,r.life+400);if(!r.d)r.revive=2}
 if(r.format!==900){r.format=900;r.bans=[];r.noHP=r.rolls=r.elapsed=0;if(r.d)delete r.snap}
 if(!r.fate){r.fate=1;if((r.elapsed||0)+r.ms>=1200000)r.legacyClock=true;if(r.snap?.royal){const u=r.snap.units[0],total=fateTotal(r);u[1]=Math.max(1,Math.ceil(total*u[1]/u[2]));u[2]=total;r.prepared=true}}
 if(!r.checkpoint)r.checkpoint={life:r.life,beans:r.beans,power:r.power,lamp:r.lamp};
  squads=null;trial=null;debug=false;clearReplay();G=new Expedition(r);G.sound=sound;heads();closePanel();saveJ();
 if(r.phase==='retry')return retryJ();
 if(r.phase==='pick')pickJ()
}
function finishJ(win,msg){
 const r=G.run;r.phase='over';G.end=null;
 if(win){enterJ('won',r.m);enterJ('stars',3)}
 putJ(jSlot,null);
 dialog('jEnd',msg,'<div class="jh"><p>'+jStatus(r)+'　击破 '+r.kills+' 人</p><p>'+r.cards.map(cardJ).join('　')+'</p></div>'+row(button('重返江湖','jhHub','primary'),button('回训练场','jhHome')))
}
function checkJ(){
 let r=G.run,[p,b]=G.p;G.end=null;
 if(r.phase!=='fight')return;
 if(!r.lamp)return finishJ(false,'孤灯已熄');
 if(!p.life){
 if(G.king){if(!r.d&&!r.retried){r.retried=true;r.phase='retry';delete r.snap;saveJ();return retryJ()}return finishJ(false,'帝阙折戟 · 卷土重来')}
 if(!G.boss&&r.revive){r.revive--;p.life=Math.floor(p.maxHP*.5);p.inv=180;if(G.rules90.includes(4))p.power=100;G.finalCut=null;saveJ();return}
 if(!r.d){r.phase='retry';saveJ();return retryJ()}return finishJ(false,'惜败 · 卷土重来')
 }
 if(!G.cleared||G.finalCut)return;G.boss=!!G.wasBoss;delete r.snap;delete r.checkpoint;
 enterJ('stars',0);
 if(G.boss){enterJ('boss',G.zone);enterJ('stars',1);if(journal().boss.length===10)enterJ('stars',4)}
 r.streak=G.chainJ;r.kills+=G.defeated;r.xp+=[65,40,17,14][r.d];
 r.output=Math.min(600,(r.output||0)*.5+(.5*G.defeated*130*60)/Math.max(60,G.age));r.prize=G.boss?2:G.elite?1:0;
 if(r.w===length90(r))return finishJ(true,'通关 · '+roads[r.m][0]);
 const pool=treasure.map((_,i)=>i).filter(i=>!r.items.includes(i));
 r.found=-1;if(pool.length&&(G.boss||G.elite||G.rand()<.28)){r.found=pool[Math.floor(G.rand()*pool.length)];r.items.push(r.found);enterJ('loot',r.found)}
 r.life=Math.min(r.max,p.life+Math.ceil(r.max*[.30,.15,.08,.05][r.d])+15*Math.min(1,G.mods[6]));r.power=p.power;r.soul=soulCopy(p);r.beans=p.beans;
 r.remaining=1;r.lv+=Math.floor(r.xp/100);r.xp%=100;r.phase='pick';r.choices=offerJ(r);saveJ();pickJ()
}
function pickJ(){
 const r=G.run;
 const cards=r.choices.map((id,i)=>{
 const a=relic90(id),k=a?.kind??Math.floor(id/15),n=levelJ(r,k),color=tints90[a?.rank||0];
 const preview=hpCard(id)?'　'+r.max+' → '+fateHP(r,a):'';
 return '<article style="--rare:'+color+'">'+button('<small>0'+(i+1)+'　'+ranks90[a?.rank||0]+' · '+(a?groups90[a.group]:'旧传')+'</small><strong>'+cardJ(id)+'</strong><span>'+(a?.info||bonus[id%15])+preview+'</span><small>'+schools[k]+'　'+Math.min(n+1,5)+'/5　'+finalArts[k]+'<br>'+artsDesc[k]+'</small>','jhPick'+i,n===4?'evolve':'')+
 '<div>'+button(r.locked===id?'解锁':'锁定','jhLock'+i)+(r.bans.length<25?button('禁用','jhBan'+i):'')+'</div></article>'
 }).join('');
 dialog('jPick',r.opening?'开局赠礼 · 免费选一式':r.prize===2?'境主遗珍':r.prize?'精英秘藏':'参悟武学','<section class="jh"><p>'+jStatus(r)+'　气血 '+r.life+' / '+r.max+(r.found>=0?'　获得 '+treasure[r.found]:'')+'</p><div class="jCards">'+cards+'</div><p>按 1 / 2 / 3 选择　·　同脉五式融合，最多 '+[5,4,3,3][r.d]+' 脉　·　本关仅选一次　·　禁用仅本局有效</p></section>'+row(r.reroll?button('重抽 × '+r.reroll,'jhRoll'):'',button('保存并退出','jhExit')))



}
function pauseJ(){
 const r=G.run;if(r.phase==='pick')return pickJ();if(r.phase==='over')return hubJ();
 saveJ();dialog('jPause','已暂停　·　存档 '+(jSlot+1),'<section class="jh"><p>'+jStatus(r)+'　'+G.title+(G.boss?'　禁疗 · 禁止复活':'　剩余复活 '+r.revive+' 次')+'</p><p>'+r.cards.map(cardJ).join('　')+'</p><p>'+r.items.map(i=>treasure[i]).join('　')+'　'+finalArts.filter((_,k)=>G.fused[k]).join('　')+'</p><p id="savedJ">'+(jDisk?'已自动保存 · 续玩时重置瞬时动作和飞行道具':'本地存储不可用，仅当前页面有效。')+'</p></section>'+row(button('继续游戏','jhResume','primary'),button('保存游戏','jhSave'),button('游戏设置','jhSettings'),button('保存并退出','jhExit'),button('放弃本局','jhGive')))
}
function retryJ(){
 dialog('jRetry','再来一次？', '<p>保留本关前的武学、装备和累计用时。</p>'+row(button('重试本关','jhRetry','primary'),button('保存并退出','jhExit')))
}
function validSnapJ(r){
 const s=r.snap,num=v=>Number.isFinite(v)&&v>=0&&v<1e10;
 if(r.streak!=null&&!num(r.streak)||r.saved!=null&&!Number.isFinite(r.saved)||r.checkpoint&&!['life','beans','power','lamp'].every(k=>num(r.checkpoint[k])))return false;
 for(const v of [s?.soul,r.soul])if(v&&(!num(v.power)||v.power>100||!Number.isInteger(v.awake)||v.awake<0||v.awake>900))return false;
 if(!s)return true;
 return (!s.royal||Array.isArray(s.royal)&&s.royal.length===4&&s.royal.every(num)&&[1,2,3,4,5].includes(s.royal[0]))&&(!s.affixes||Array.isArray(s.affixes)&&s.affixes.every(i=>num(i)&&i<12))&&[s.age,s.sent,s.dead,s.phase,s.seed].every(num)&&Number.isInteger(s.sent)&&s.sent<=130&&s.dead>=0&&Array.isArray(s.units)&&s.units.length>0&&s.units.length<=15&&s.units.length+s.dead===s.sent&&s.units.every((u,i)=>Array.isArray(u)&&[5,7].includes(u.length)&&Number.isInteger(u[0])&&u[0]>=(i?0:-1)&&u[0]<20&&u.slice(1).every(num)&&u[1]>0&&u[1]<=u[2])&&Array.isArray(s.hero)&&s.hero.length===8&&s.hero.every(num)&&s.hero[0]>0&&s.hero[0]<=r.max&&s.hero[3]<=6
}
function slotText(r){
 const hp=r.snap?.hero[0]??r.life;
 return names[r.h]+'　Lv.'+r.lv+'　'+ranks[r.d]+'<br>'+roads[r.m][0]+' · 第 '+r.w+'/'+length90(r)+' 关　'+timeJ(r)+'<br>气血 '+Math.round(hp/r.max*100)+'%　'+(r.saved?new Date(r.saved).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'历史记录')
}
function hubJ(){
 const slots=[0,1,2].map(getJ),last=slots.reduce((best,r,i)=>r&&(best<0||(r.saved||0)>(slots[best].saved||0))?i:best,-1);
 const group=(arr,which,tag)=>row(...arr.map((z,i)=>button(z,'jh'+tag+i,i===which?'selected':'')));
 const cards=slots.map((r,i)=>'<article class="'+(last===i?'recent':'')+'"><b>存档 '+(i+1)+(last===i?'　·　最近游玩':'')+'</b>'+
 (r?'<div><img src="'+avatars[0][r.h]+'">'+slotText(r)+'</div>'+button('继续游戏','jhPlay'+i,'primary')+button('详情','jhInfo'+i)+button('删除','jhDel'+i):
 '<div>暂无存档<br>使用上方所选角色与模式<br>自动保存进度</div>'+button('＋ 开始新游戏','jhEmpty'+i))+'</article>').join('');
 dialog('jHub','江湖冒险　·　模式设置','<section class="jh jHub">'+group(roads.map(z=>z[0]),jMode,'Mode')+
 '<p>'+['轻松割草','进阶试炼','三章远征','五章死斗'][jRank]+' · '+length90({m:jMode,d:jRank})+' 关　整局上限 20 分钟　初始气血 '+1000+'　复活 × '+[2,1,1,0][jRank]+'</p>'+
  '<div class="jHeroes">'+names.map((z,i)=>button('<img src="'+avatars[0][i]+'">'+z,'jhHero'+i,i===jHero?'selected':'')).join('')+'</div>'+
 group(['休闲 · 推荐','普通','困难','修罗'],jRank,'Rank')+
 '<h3>我的存档　<small>新游戏优先使用空位，继续游戏沿用已存设置</small></h3><div class="jSlots">'+cards+'</div></section>'+
 row(last>=0?button('继续上次冒险','jhPlay'+last,'primary'):'',button('新的冒险','jhNew',last<0?'primary':''),button('江湖志','jhBook'),button('导入存档','jhImport'),button('导出存档','jhExport'),button('返回','jhHome')))
}
function beginJ(){
 const r=newPath(jMode,jRank,jHero);r.phase='pick';r.opening=true;r.remaining=1;r.found=-1;r.choices=offerJ(r);launchJ(r)
}












function handleJ(s){
 let r=G.run,id=+s.slice(-1);
 if(s==='trial'||s==='jhHub')return r&&r.phase!=='over'?(r.phase==='retry'?retryJ():pauseJ()):hubJ();
 if(s==='jhRetry'){Object.assign(r,r.checkpoint);r.phase='fight';delete r.snap;return launchJ(r)}
 if(s==='jhSave'){saveJ();$('savedJ').textContent=jDisk?'游戏已保存 · '+new Date().toLocaleTimeString():'仅本页可用';return}
 if(s==='jhSettings')return settings(0);
 if(s==='jhGive')return dialog('jGive','放弃本局并删除当前进度？',row(button('取消','jhPause'),button('确认放弃','jhAbandon')));
 if(s==='jhAbandon')return finishJ(false,'已放弃冒险');
 if(/^jhPlay[012]$/.test(s)){jSlot=id;return launchJ(getJ(id))}
 if(/^jhEmpty[012]$/.test(s)){jSlot=id;if(!getJ(id))return beginJ();return hubJ()}
 if(/^jhInfo[012]$/.test(s)){let v=getJ(id);return dialog('jInfo','存档 '+(id+1)+' · 详情','<p>'+slotText(v)+'</p><p>'+v.cards.map(cardJ).join('　')+'</p><p>'+v.items.map(i=>treasure[i]).join('　')+'</p>'+row(button('继续游戏','jhPlay'+id,'primary'),button('返回','jhHub')))}
 if(s==='jhNew'){jSlot=[0,1,2].find(i=>!getJ(i))??0;if(!getJ(jSlot))return beginJ();return dialog('jFull','存档已满，请选择要替换的位置',row(...[0,1,2].map(i=>button('存档 '+(i+1),'jhReplace'+i)),button('取消','jhHub')))}
 if(/^jh(Del|Replace)[012]$/.test(s)){jSlot=id;const del=s.startsWith('jhDel');return dialog('jConfirm','确认'+(del?'删除':'覆盖')+'存档 '+(id+1)+'？','<p>'+slotText(getJ(id))+'</p>'+row(button('取消','jhHub'),button('确认',del?'jhClear':'jhStart')))}
 if(s==='jhStart')return beginJ();
 if(s==='jhHome'||s==='jhExit'){if(r)saveJ();newGame(0);if(s==='jhExit')hubJ();return}
 if(s==='jhPause'||s==='select')return pauseJ();
 if(s==='jhResume')return closePanel();
 if(s==='jhExport')return packJ();
 if(s==='jhImport')return readJ();
 if(s==='jhApply'&&jPending){jPending.slots.forEach((v,i)=>putJ(i,v));putJ('book',jPending.book);jPending=null;return hubJ()}
 if(/^jh(Lock|Ban)[012]$/.test(s)&&r.phase==='pick'){
 const card=r.choices[id];if(s.startsWith('jhLock'))r.locked=r.locked===card?null:card;
 else if(r.bans.length<25){r.bans.push(card);if(r.locked===card)delete r.locked;
 const alt=reward90(r).find(x=>!r.choices.includes(x));if(alt!=null)r.choices[id]=alt
 }
 saveJ();return pickJ()
 }
 if(s==='jhRoll'&&r.phase==='pick'&&r.reroll>0){r.reroll--;r.rolls++;r.choices=offerJ(r);saveJ();return pickJ()}
 if(s.startsWith('jhPick')&&r.phase==='pick'){
 gainJ(r,r.choices[id]);
 r.remaining=0;
 if(r.opening)delete r.opening;else{
 if(r.d>=2&&chapters90[r.d].includes(r.w)){r.elapsed=(r.elapsed||0)+r.ms;r.ms=0;r.lamp=100;r.reroll+=2;r.break90=true}
 r.w++
 }
 delete r.checkpoint;r.phase='fight';launchJ(r);
 if(r.break90){delete r.break90;saveJ();dialog('jPause','章节完成 · 已保存','<p>下一章 '+chapter90(r)+'　新增两次重抽，整局累计计时。</p>'+row(button('继续','jhResume'),button('保存并退出','jhExit')))}
 return
 }
 if(s==='jhBook'){
 const b=journal();
 return dialog('jBook','江湖志 · 永久记录','<section class="jh"><p>'+medals.map((z,i)=>(b.stars.includes(i)?'◆':'◇')+z).join('　')+'</p><p>境主　'+lords.map((z,i)=>b.boss.includes(i)?z+'·'+rites[i]:'未遇').join('　')+'</p><p>奇珍　'+b.loot.map(i=>treasure[i]+' · '+['飞剑','减伤','疗愈','召灵'][i]).join('　')+'</p><p>通关　'+b.won.map(i=>roads[i][0]).join('　')+'</p><p>武学 '+b.seen.length+' 项　'+b.seen.map(cardJ).join('　')+'</p></section>'+row(button('返回','jhHub')))
 }


 if(s==='jhClear')putJ(jSlot,null);
 if(s.startsWith('jhSlot'))jSlot=id;if(s.startsWith('jhHero'))jHero=id;if(s.startsWith('jhMode'))jMode=id;if(s.startsWith('jhRank'))jRank=id;
 hubJ()
}
function clockJ(ms){
 const r=G.run;if(!r||r.phase==='over'||paused&&panel!=='jPick')return;
 let old=r.ms;r.ms+=Math.max(0,ms);
 if(r.ms+(r.legacyClock?0:r.elapsed||0)>=1200000){r.ms=Math.max(0,1200000-(r.legacyClock?0:r.elapsed||0));return finishJ(false,'时限已至 · 本局结算')}
 if(Math.floor(old/5000)!==Math.floor(r.ms/5000))saveJ()
}
window.addEventListener('pagehide',()=>{if(G.run)saveJ()});

function packJ(){
 const data={version:812,slots:[0,1,2].map(i=>getJ(i)||null),book:journal()};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='MaoYing-818.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function verifyJ(data){
 const int=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max,
 list=(a,max)=>Array.isArray(a)&&a.length<=max&&new Set(a).size===a.length&&a.every(i=>int(i,max-1));
 if(data?.version!==812||data.slots?.length!==3||!Array.isArray(data.slots))return false;
 for(const [k,n] of Object.entries({seen:555,boss:10,loot:4,won:5,stars:5}))if(!list(data.book?.[k],n))return false;
 return data.slots.every(r=>r===null||r?.version===812&&int(r.m,4)&&int(r.h,9)&&int(r.d,3)&&int(r.w,length90(r),1)&&int(r.seed,4294967295)&&Number.isFinite(r.ms)&&r.ms>=0&&r.ms<1200000&&int(r.life,r.max,1)&&int(r.max,20000,1000)&&int(r.beans,6)&&Number.isFinite(r.power)&&r.power>=0&&r.power<=100&&int(r.xp,99)&&int(r.lv,100,1)&&int(r.kills,10000)&&int(r.lamp,100)&&int(r.reroll,50)&&int(r.revive,6)&&(!r.bans||list(r.bans,555))&&(r.locked==null||int(r.locked,554))&&validSnapJ(r)&&list(r.cards,555)&&list(r.items,4)&&(['fight','retry'].includes(r.phase)||r.phase==='pick'&&list(r.choices,555)&&r.choices.length===3&&r.choices.every(i=>!r.cards.includes(i))&&int(r.remaining,100,1)&&int(r.found,3,-1)))
}
let jPending;
function readJ(){
 const input=document.createElement('input');input.type='file';input.accept='.json';
 input.onchange=async()=>{
 try{
 const file=input.files[0];if(!file||file.size>80000)throw Error();
 const data=JSON.parse(await file.text());if(!verifyJ(data))throw Error();
 if(panel!=='jHub')return;
 jPending=data;dialog('jImport','导入将覆盖三个存档及江湖志',row(button('取消','jhHub'),button('导入 '+data.slots.filter(Boolean).length+' 个存档','jhApply')))
 }catch{dialog('jImport','存档无效，原记录已保留',row(button('返回','jhHub')))}
 };input.click()
}

// 小兵按职业独立绘制，脚底为世界坐标锚点。
function littleCat(o,t){
 const k=o.job,d=o.d||1,s=Math.sin(o.walk||0),wind=o.wind?1-o.wind/(o.drawTime||48):0,
 strike=(o.followThrough||0)/15,a=o.wind?Math.min(1,wind*2):0,
 heavy=[5,12,16,17].includes(k),sneak=[4,9,19].includes(k),rush=Math.sin(strike*Math.PI*.68),
 breath=Math.sin(t*.074+k*2),gold='#ffc267',light='#fff3c6';
 const ink='#262231',paper='#fff1cd',fur=['#df995a','#e6c8a0','#707b85','#efe5d8','#665769'][k%5],
 robe=['#688576','#b84e32','#317e7c','#906638','#47516b','#96503c','#507842','#bd832c','#b14732','#613d74','#5b85a4','#72c2ba','#e34c38','#728742','#be8b30','#ecb437','#435769','#bf3d32','#735142','#45436e'][k];
 c.save();c.translate(o.x,o.y-(k===11?6+Math.sin(t/14)*3:0));c.scale(d,1);
 c.lineJoin=c.lineCap='round';c.strokeStyle=ink;c.lineWidth=1.35;
 function poly(col,...v){c.beginPath();c.moveTo(v[0],v[1]);for(let j=2;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);c.closePath();c.fillStyle=col;c.fill();c.stroke()}
 function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill();c.stroke()}
 function line(col,w,...v){c.beginPath();c.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.strokeStyle=col;c.lineWidth=w;c.stroke();c.lineWidth=1.35;c.strokeStyle=ink}
 c.scale([1,.99,.94,1.07,.9,1.24,.94,.8,1.12,.89,.95,.95,.9,1.07,1.04,.83,1.26,1.12,1,.96][k],k===7||k===15?.86:heavy?1.13:1.04);
 if(o.giant)c.scale(1.25,1.25); if(o.arrive){c.globalAlpha=1-o.arrive/30;c.translate(0,-o.arrive*.6)}
 if(o.stun)c.rotate(o.y<305?-.8:-.31);
 else c.rotate((sneak?.17:0)-a*(heavy?.28:.12)+rush*(k===2||k===17?.34:.23)+(k===3?.14*breath:0));
 if(o.rank90){for(let j=0;j<6;j++){const u=(t+j*10)%60;c.fillStyle=j%2?'#fe673c':'#ffcb50';c.fillRect(Math.sin(j*2.6+u/28)*20,-u*.89,2,4)}}
 if(k===11){c.globalAlpha*=.87;for(let i=0;i<3;i++)dot(-15-i*4,-18-6*i+breath*2,2,'#7afaf1')}
 if(k===19||k===1||k===17||k===4)for(let j=0;j<2;j++)poly(k===19?'#914fd0':k===4?'#56587a':'#da4528',-4,-22,-17,-24+j*3,-34+6*j,-31+8*j+breath*4,-20,-19+j*4,-6,-17);
 if(k===6){line(ink,7,-14,-12,-8,-28);for(let i=0;i<3;i++){line(gold,1,-12,-18,-9+4*i,-39);line(light,2,-9+4*i,-39,-11+4*i,-36)}}
 if(k===13){poly('#906139',-22,-24,-7,-24,-9,-6,-20,-6);for(let i=0;i<4;i++){line(gold,1,-21,-22+i*4,-9,-22+i*4);poly('#69a254',-15,-23,-24+5*i,-35-i%2*4,-12,-26)}}
 if(k===8||k===12){line('#6c3c22',2,-14,-19,-17,-33,-21,-35);dot(-21,-35,3+breath,'#ff7927');dot(-21,-35,1,light)}
 if(k===15){dot(-12,-16,11,'#d99731');line(gold,3,-16,-25,-8,-25);dot(-14,-13,4,light)}
 
 line(ink,5,-6,-10,-14,-8,-19,-12+s*2,-19,-16+s*2);line(fur,2.8,-6,-10,-14,-8,-19,-12+s*2,-19,-16+s*2);
 for(let side of [-1,1]){
 const x=side*6+s*4+side*rush*4,y=-2-Math.max(0,side*s*3);
 line(ink,5,side*4,-10,x,y,x+3,y);line(robe,2,side*4,-9,x,y-2)
 }
 c.translate(0,o.stun?2:Math.abs(s)*1.5+breath*.55+2*a);
 if([3,8].includes(k)){dot(-10,-15,k===15?10:7,k===8?'#d44e2e':'#cb944f');line(paper,2,-15,-18,-6,-18)}
 if(k===12)for(let j=0;j<3;j++)poly('#e75532',-16+j*4,-12,-17+j*4,-27,-13+j*4,-27,-12+j*4,-12);
 poly(robe,-6,-23,6,-23,11,-5,-10,-5);line('#ffdd92',1.7,-5,-22,4,-12,7,-20);line(ink,3,-8,-10,8,-10);
 if(k===16||k===17)for(let j=0;j<3;j++)line('#d7a96a',1,-7,-17+j*4,7,-17+j*4);
 if(k===2){poly('#17615b',-6,-22,-17,-21,-20,-6,-6,-9);line('#e5c385',2,-16,-19,-16,-10)}
 if(k===8){poly('#aa311d',-20,-9,-21,-23,-17,-27,-11,-27,-7,-25,-8,-9);line(light,2,-20,-20,-9,-20);line(ink,2,-19,-15,-9,-15)}
 if(k===9){for(let i=0;i<3;i++){line(ink,4,-10+i*4,-15,-20+i*4,-27);line('#b5b7ee',1.3,-10+i*4,-16,-20+i*4,-27)}}
 if(k===12){for(let i=0;i<3;i++){line(ink,6,-12-i*4,-9,-11-i*4,-29);line('#f46542',4,-12-i*4,-9,-11-i*4,-29);line(gold,1,-12-i*4,-27,-12-i*4,-25)}}
 if(heavy||k===18||k===1)for(let side of [-1,1]){poly('#423b45',side*4,-24,side*12,-24,side*16,-16,side*5,-18);line(gold,1.5,side*6,-20,side*15,-18)}
 if(k===10||k===11)poly(robe,-8,-19,-16,-3,-4,-6,1,-3,7,-7,13,-4,7,-19);
 poly(o.flash?'white':fur,-10,-30,-11,-40,-4,-35,4,-35,11,-40,10,-28,8,-22,0,-20,-9,-23);
 poly(paper,-5,-26,2,-25,9,-27,7,-23,1,-22);
 line(ink,1.9,-4,-30,-1,-29,0,-28);line(ink,1.9,6,-29,9,-30);
 if(k===2){
 poly('#183e40',-14,-24,-14,-36,-8,-40,1,-41,11,-36,12,-31,1,-32,-9,-30,-9,-22);
 poly('#66bab0',-6,-39,-10,-49,-3,-47,1,-41);line('#edc077',2,-13,-33,12,-33)
 }
 else if(k===1){poly('#d74629',-16,-31,-12,-36,-3,-39,10,-38,13,-31,2,-32);line(gold,1,-10,-33,10,-33);dot(-14,-31,3,'#e84429')}
 else if(k===4||k===9||k===19){
 const trim=k===4?'#ad78bd':k===9?'#c6c2ff':'#ff6589';
 poly('#242039',-14,-23,-14,-42,-5,-37,3,-39,12,-43,12,-29,2,-32,-9,-28,-7,-20);
 line(trim,1.5,-10,-31,3,-34,11,-32);
 if(k===19)poly('#b75193',-7,-34,-23,-47,-15,-36,-29,-39,-13,-30);
 if(k===9)dot(-5,-36,3,gold)
 }
 else if(k===7){poly('#b27d47',-16,-34,-11,-43,3,-42,12,-35,10,-32,-10,-30);line(light,2,-13,-33,9,-35)}
 else if(k===15){poly('#982a28',-11,-30,-8,-37,-4,-38,10,-34,12,-31);dot(0,-35,3,gold)}
 else if(k===0||k===13){poly('#d5a357',-20,-30,-2,-45,19,-31,3,-29);for(let j=-2;j<3;j++)line('#805035',1,-2,-43,j*8,-31);line(light,1,-17,-31,15,-31)}
 else if(k===10){poly('#303b55',-12,-32,-8,-41,-10,-46,8,-46,7,-38,13,-33);line(gold,2,-7,-39,7,-39);poly(gold,-2,-38,5,-38,4,-26,-1,-26);line('#c83421',1,0,-34,3,-33,1,-30)}
 else if(k===16||k===17){poly('#252636',-14,-24,-10,-38,0,-43,11,-39,15,-25,8,-30,-9,-30);line(gold,2,-12,-31,12,-31);poly(k===17?'#ff562e':gold,-2,-32,-14,-46,-3,-40,1,-34,13,-47,10,-38,3,-32)}
 else if(k===6){line('#883723',2,-10,-32,11,-33);poly('#f3eee0',-7,-31,-18,-47,-10,-44,-5,-36)}
 else if(k===18){for(let i=0;i<3;i++)line(light,2,-10,-35+i*3,9,-31+i*3)}
 else if(k===3){line(ink,2,-15,-29,-7,-32,4,-31,12,-29);line('#ac3720',2,-7,-26,0,-25)}
 else if(k===11){poly('#73ece0',-14,-30,-6,-41,1,-47,6,-39,13,-31);line(light,1,-11,-30,11,-30)}
 else if(k===5||k===14){poly('#62514b',-13,-30,-12,-36,0,-41,12,-36,13,-30);line(gold,2,-12,-31,11,-31);dot(0,-35,2,gold)}
 else line(robe,4,-15,-31-s*2,-8,-33,9,-33);
 dot(8,-29,1,sneak?'#ff4f46':light);
 if(k!==11&&k!==10){
 line(ink,1,-5,-25,-13,-26);line(ink,1,-5,-24,-12,-22);line(ink,1,7,-25,14,-26);line(ink,1,7,-24,13,-23);
 poly(ink,0,-27,5,-27,3,-25);
 }
 if([4,9,19].includes(k))poly(robe,-10,-27,10,-27,5,-20,-5,-20);
 if(k===4||k===19)poly('#bfa5e8',-7,-15,-24,-23,-20,-17,-8,-12);
 if(k===3){dot(-9,-15,4,'#ae4321');dot(-10,-20,3,'#ea7626')}
 c.save();c.translate(9-a*4+rush*([2,17,3].includes(k)?12:5),-15-3*a);
 c.rotate(Math.sin(t*.09+k)*.075-a*([2,17].includes(k)?.16:k===6?.02:heavy?1.26:.84)+rush*(k===6?.06:k===2||k===17?.32:.89));
 if([0,1,4,16,18,19].includes(k)){
 const len=[23,25,0,0,14][k]||(k===16?32:k===18?13:21);line(ink,4,-3,3,4,-3);line(gold,2,-1,-7,6,3);poly(k===0?'#d79b51':'#e0edef',1,-1,len,-14,len-4,k===1||k===16?1:-5,2,2);line('#e3b45a',2,1,-5,5,3);
 }else if([2,5,17].includes(k)){line('#663927',3,-10,6,24,-9);if(k===5){line(ink,6,14,-5,28,-11);line(gold,2,21,-6,19,-11)}if(k!==5)poly('#d3e9e9',20,-11,32,-13,23,-6);if(k!==5){poly(k===17?"#ff4821":"#bc231c",22,-10,15,-1,19,-3,14,3,23,-5);line(gold,1,20,-10,22,-6)}}
 else if(k===7){line(paper,1,0,0,12*Math.cos(t*.2),-12*Math.sin(t*.2));dot(12*Math.cos(t*.2),-12*Math.sin(t*.2),3,"#929493")}
 else if(k===6){line(gold,1,-6*a,-2,18,-2);line('#b88a4b',2,2,-13,10,-2,2,10);line(paper,1,2,-13,2,10)}
 else if(k===9){c.save();c.translate(8,-3);c.rotate(t*.085);for(let j=0;j<4;j++){c.rotate(Math.PI/2);poly('#e4d6ff',-3,0,-2,-11,3,-4,3,1)}dot(0,0,2,ink);c.restore()}
 else if(k===13){line('#754637',2,1,10,6,-19);dot(6,-19,4,'#a8ffab')}
 else if(k===11){line(ink,2,0,4,4,-16,12,-19);line(gold,1,12,-19,12,-12);dot(12,-6,7,'#75fffa');line('#327a78',2,7,-11,17,-11);line(gold,2,12,0,12,6)}
 else if(k===14){dot(6,-4,11,'#ce9137');dot(6,-4,8,gold);dot(6,-4,4,'#7e3721');line('#ead4b0',2,-4,4,14,-10)}
 else if(k===10)poly('#ffdb79',2,-9,9,-7,6,4,0,3);
 else dot(5,-2,4,k===3?'#992d20':robe);
 dot(1,0,3,fur);c.restore();
 if(o.wind){line('#ffca45',3,0,-53,0,-49);dot(0,-45,1.3,'#ffca45')}
 c.restore()
}
