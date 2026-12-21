'use strict';
// 持久化只保留关卡边界、成长、时间。所有掉落由局内种子派生。
const roads=[
 ['踏雪寻踪',10,'逐境行侠，逢五会首领'],
 ['烽烟连营',12,'群敌围攻，每波多两名伏兵'],
 ['问鼎十殿',10,'连战十位境主，每战回复更多'],
 ['孤城夜守',15,'守住灯台，拦截破阵者'],
 ['无常幻境',12,'逐波轮换禁疗、疾行和雷雨']
],ranks=['初游','侠客','修罗','绝境'],
lords=['青篁客','绯樱使','楼外楼','断岳君','雪狱主','烬心王','震霄子','幽市判','伏龙僧','覆海侯'],
rites=['穿林箭','落樱环','幻影伏兵','断岳震','冰牢','焚地','追雷','饮魂','金钟罩','卷潮'],
guards='刀客 轻骑 弩手 铁卫 斧卫 刺客 术士 巫医 枪兵 狂徒 影卫 雷师'.split(' '),
schools='追风 铁衣 飞剑 焚心 凝霜 惊雷 万毒 驭灵 明镜 破军'.split(' '),
finalArts='风卷残云 金身不灭 万剑归宗 业火燎原 千里冰封 紫电连城 蚀骨迷烟 百鬼夜行 日月同辉 霸王卸甲'.split(' '),
artsDesc=['牵引群敌','周期获得霸体','飞剑追加齐射','全屏点燃','群体冻结','落雷连锁','瘴气扩散','灵兽双击','周期回复奥义豆','对残血敌人追斩'],
elements='风 土 金 火 冰 雷 毒 水'.split(' '),
mix={'03':'火旋风','47':'冰狱','57':'感电','37':'蒸腾','34':'融化','16':'瘴土','25':'磁暴','06':'毒雾','45':'碎冰','12':'碎甲'},
traits='强攻 健体 调息 轻身 贯气 会心 续命 破阵 凝神 返照 追击 余韵 传功 变招 越界'.split(' '),
bonus=['招式增伤 8%','气血上限 +180 并恢复同量','每秒回气 3','冲刺冷却加快','技能冷却加快','每五击追加 55 伤害','过关多恢复 90','对杂兵增伤 35%','每击多积攒 2 觉醒','三成血以下每秒恢复 6','每三击追打最近目标','元素印记延长 2 秒','借用对应侠客的远招，每六击触发','技能衍生环形冲击','每八击免去技能冷却'],
treasure='照夜剑 玄甲印 归元玉 灵狐铃'.split(' '),
medals=['初试锋芒','破境斩将','三脉合流','问鼎江湖','十境皆破'];
const jKey='mao.jianghu.812.',jMemory={};
let jDisk=true,jSlot=0,jMode=0,jRank=1,jHero=0;
function getJ(k){if(!jDisk&&k in jMemory)return structuredClone(jMemory[k]);try{return JSON.parse(localStorage.getItem(jKey+k))||jMemory[k]}catch{return jMemory[k]}}
function putJ(k,v){jMemory[k]=structuredClone(v);try{localStorage.setItem(jKey+k,JSON.stringify(v))}catch{jDisk=false}}
function journal(){return getJ('book')||{seen:[],boss:[],loot:[],won:[],stars:[]}}
function enterJ(group,id){const b=journal();if(!b[group].includes(id)){b[group].push(id);putJ('book',b)}}
function newPath(m,d,h,seed=Date.now()>>>0){
 return {version:812,m,d,h,seed,w:1,ms:0,life:1800,max:1800,beans:2,power:0,xp:0,lv:1,kills:0,lamp:100,cards:[],items:[],phase:'fight',choices:[],reroll:2,revive:journal().won.length?1:0}
}
function timeJ(r){return Math.floor(r.ms/60000)+':'+String(Math.floor(r.ms/1000)%60).padStart(2,'0')}
function cardJ(id){return schools[Math.floor(id/15)]+' · '+traits[id%15]}
function levelJ(r,k){return r.cards.filter(i=>Math.floor(i/15)===k).length}
function offerJ(r){
 let g=r.seed+r.w*317+r.cards.length*193+r.reroll*701;
 const rnd=()=>((g=(Math.imul(g,1664525)+1013904223)>>>0)/4294967296);
 const pool=Array.from({length:150},(_,i)=>i).filter(i=>!r.cards.includes(i)).map(i=>{
 let k=Math.floor(i/15),n=levelJ(r,k);
 return [i,rnd()+Math.min(n,3)*.12+(r.life<r.max*.4&&[1,6,9].includes(i%15)?.48:0)+(k===r.h?.1:0)]
 }).sort((a,b)=>b[1]-a[1]);
 const ids=[];for(let [i] of pool)if(!ids.some(x=>x%15===i%15)&&ids.length<3)ids.push(i);
 return ids
}
function gainJ(r,id){
 r.cards.push(id);enterJ('seen',id);
 if(id%15===1){r.max+=180;r.life+=180}
 if(levelJ(r,Math.floor(id/15))===3)enterJ('stars',2);
}
class Expedition extends Duel{
 constructor(r){
 const i=r.m===2?r.w-1:(r.seed%10+r.w-1)%10;
 super(1,[r.h,i],false);
 this.run=r;this.seed=(r.seed+r.w*831)>>>0;this.zone=i;this.tier=Math.min(4,r.d+1+(r.w>=7?1:0));
 this.boss=r.m===2||r.w===roads[r.m][1]||r.w%5===0;
 this.elite=!this.boss&&r.w%3===0;
 this.left=Infinity;this.intro=42;this.age=0;this.phase=1;this.mobs=[];this.runes=[];this.lines=[];this.count=0;this.nextCast=155;
 this.mods=traits.map((_,k)=>r.cards.filter(x=>x%15===k).length);
 this.paths=schools.map((_,k)=>levelJ(r,k));this.fused=this.paths.map(n=>n>=3);
 this.affinity=r.cards.map(i=>Math.floor(i/15)%8);
 this.loot=treasure.map((_,k)=>r.items.includes(k));
 useStage(this,i+1,true);
 const [p,b]=this.p;
 Object.assign(p,{maxHP:r.max,life:r.life,beans:r.beans,power:r.power});
 b.maxHP=b.life=Math.round((this.boss?1680:this.elite?1350:990)*[1.76,1.46,1.49,1.22,1.53][r.m]*(1+r.w*.074)*[.77,1,1.2,1.38][r.d]);
 this.title=this.boss?lords[i]:this.elite?'精英 · '+names[i]:names[i];
 this.lampX=this.width/2-160;
 for(let n=0;n<(r.m===2?0:r.m===1?4:r.m===3?3:2);n++)this.spawn(n);
 }
 spawn(n){
 let k=(this.run.w*2+n+this.zone)%12,x=this.width/2+(n%2?-1:1)*(148+n*23);
 let m=Object.assign(actor(1,k%10,x),fighter(k%10)),hp=Math.round((k===3?420:180)*(1+this.run.d*.18+this.run.w*.038));
 this.mobs.push(Object.assign(m,{job:k,life:hp,maxHP:hp,wait:70+n*37,enemy:true}))
 }
 start(p,a){super.start(p,a);if(!p.i)this.swing=(this.swing||0)+1}
 damage(o,n){
 if(o.life<=0||o.inv||o.phaseTime||this.finalCut)return;
 o.life=Math.max(0,o.life-Math.round(n));o.flash=5;
 if(o.enemy&&!o.life){this.defeated=(this.defeated||0)+1;this.fx('hit',o.x,o.y-24,1,2,'破阵');if(this.rand()<.3)this.heal(32)}
 }
 heal(n){let p=this.p[0];if(p.life&&!(this.run.m===4&&this.run.w%3===1))p.life=Math.min(p.maxHP,p.life+n)}
 targets(){return [...this.mobs,this.p[1]].filter(o=>o.life>0)}
 nearest(x){return this.targets().sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0]}
 ray(x,y,o,n,color='#ffdc83'){
 if(!o)return;
 this.lines.push({x,y,u:o.x,v:o.y-27,t:10,color});this.damage(o,n)
 }
 proc(o,a,n){
 const p=this.p[0],m=this.mods,t=++this.count;
 this.damage(o,n*(m[0]*.08+(o.enemy?m[7]*.35:0))+(t%5?0:m[5]*55));
 p.power=Math.min(100,p.power+m[8]*2);
 if(t%3===0&&m[10])this.ray(p.x,p.y-28,this.nearest(p.x),32*m[10]);
 if(t%8===0&&m[14])p.cd=0;
 if(m[12]&&t%6===0)for(let id of this.run.cards)if(id%15===12){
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
 const hp=o.life;super.hit(p,o,a,...rest);
 if(hp<=o.life)return;
 if(!p.i)this.proc(o,a,hp-o.life);
 else if(o.life&&this.loot[1])o.life+=Math.floor((hp-o.life)*.18)
 }
 sweep(){
 const p=this.p[0],box=this.box(p);
 if(!p.a&&!p.stun&&!p.dash&&!this.moving){
 const target=this.nearest(p.x);if(target&&Math.abs(target.x-p.x)<105)p.d=Math.sign(target.x-p.x)||p.d
 }
 for(const o of this.mobs)if(o.life){
 const cut=box&&this.contact(o,box)&&o.lastSwing!==this.swing;
 if(cut){
 o.lastSwing=this.swing;const n=Math.round(activeMove(p)[3]*.8)||30;
 this.damage(o,n);this.proc(o,p.a,n);o.stun=18;p.qi=Math.min(100,p.qi+3);this.fx('hit',o.x,o.y-28,p.d,p.kind)
 }
 for(const s of this.shots)if(s.owner===p&&this.contact(o,[s.x-16,s.y-15,32,30])){
 s.touched??=new Set();if(s.touched.has(o))continue;s.touched.add(o);this.damage(o,66);this.proc(o,'shot',66);o.stun=12
 }
 }
 }
 danger(x,r,atk,k,delay=48){this.runes.push({x,r,atk,k,t:delay,max:delay})}
 cast(){
 let [p,b]=this.p,i=this.zone,h=this.phase===2;
 this.nextCast=this.age+(h?185:280);
 let x=p.x;this.fx('hit',b.x,b.y-56,b.d,b.kind,rites[i],34);
 if(i===2&&this.mobs.length<5)this.spawn(this.age%4);
 if(i===8)b.iron=110;
 if(i===9)p.vx=Math.sign(b.x-x)*7;
 for(let n=0;n<(i===1?3:i===6?4:h?2:1);n++)
 this.danger(i===3?b.x:x+(i===1?n-1:n)*(i===0?b.d:1)*68,i===3?140:i===0?24:44,64+(h?22:0),i,52+n*(i===6?16:7))
 }

 advance(){
 const [p,b]=this.p,r=this.run,m=this.mods,f=this.fused,t=++this.age;
 this.lines=this.lines.filter(a=>--a.t>0);
 if(b.life<=b.maxHP*.5&&this.boss&&this.phase===1){
 this.phase=2;this.nextCast=t+25;this.tier=Math.min(4,this.tier+1);this.fx('hit',b.x,b.y-40,b.d,b.kind,'破境',40)
 }
 if(this.boss&&t>=this.nextCast)this.cast();
 if(r.m===4&&r.w%3===0&&t%130===0)this.danger(p.x,36,48,6);
 if(t%60===0){
 p.qi=Math.min(100,p.qi+3*m[2]);if(p.life<p.maxHP*.3)this.heal(6*m[9]);
 if(this.loot[2])this.heal(12);
 if(this.loot[0]||f[2])this.ray(p.x,p.y-40,this.nearest(p.x),f[2]?65:28);
 if(this.loot[3]||f[7])this.ray(p.x-30*p.d,p.y-54,this.nearest(p.x),f[7]?62:31,'#61eed9');
 if(t%240===0&&f[1])p.iron=120;
 if(t%360===0&&f[8])p.beans=Math.min(6,p.beans+1)
 }
 if(t%2===0){p.cd=Math.max(0,p.cd-m[4]);p.dc=Math.max(0,p.dc-m[3])}
 for(const o of this.targets()){
 if(t%30===0&&o.dot>t)this.damage(o,16);
 if(t%150===0){
 if(f[0])o.x+=Math.sign(p.x-o.x)*Math.min(78,Math.abs(p.x-o.x));
 if(f[3])o.dot=t+100;if(f[4])o.ice=32;
 if(f[5])this.ray(o.x,0,o,48,'#a8eaff');
 if(f[6]){o.dot=t+180;this.damage(o,23)}
 if(f[9]&&o.life<o.maxHP*.28)this.damage(o,115)
 }
 }
 this.mobs=this.mobs.filter(o=>o.life>0);
 for(let o of this.mobs){
 if(o.flash)o.flash--;if(o.ice){o.ice--;continue}if(o.stun){o.stun--;continue}
 let k=o.job,raid=r.m===3&&k%2===0,x=raid?this.lampX:p.x,
 dist=Math.abs(x-o.x),reach=[34,30,210,37,44,35,142,120,65,32,41,168][k];
 o.d=Math.sign(x-o.x)||o.d;o.walk+=.16;
 if(o.a&&++o.f>17)o.a='';
 if(dist>reach&&!o.a)o.x+=o.d*[.96,1.65,.86,.65,.77,1.8,.86,.62,.88,1.4,1.15,.8][k]*(r.m===4&&r.w%3===2?1.5:1);
 if(--o.wait<=0&&dist<=reach&&t>=(this.turn||0)){
 this.turn=t+27;o.wait=95+Math.floor(this.rand()*55);o.a='j1';o.f=0;
 if(raid)r.lamp=Math.max(0,r.lamp-3);
 else if(k===7)b.life=Math.min(b.maxHP,b.life+55);
 else this.danger(reach>90?p.x:o.x+o.d*18,reach>90?31:reach,20+k*2,k===11?6:-1,reach>90?46:23)
 }
 }
 this.runes=this.runes.filter(a=>{
 if(--a.t>0)return true;
 const {x,k,atk}=a;this.fx('hit',x,282,1,b.kind,'',18);
 if(Math.abs(x-p.x)>a.r+9||p.inv||p.phaseTime||p.dodge||p.y<(k===6?0:243)||guardTier(this,p)>=4)return false;
 if(p.parry){p.beans=Math.min(6,p.beans+1);p.parry=0;return false}
 const n=Math.round(atk*[.6,.86,1,1.24][r.d]*(p.hold?.18:1)*(this.loot[1]?.82:1));
 p.life=Math.max(0,p.life-n);p.flash=4;chargeSoul(p,n*.02);
 if(!p.hold&&!p.iron&&!guardTier(this,p)){
 p.stun=Math.max(p.stun,7);if(k===4)p.ice=40;if(k===3)p.vy=-6;
 if(k===5&&a.max!==20)this.danger(x,38,35,5,20);
 if(k===7)b.life=Math.min(b.maxHP,b.life+n);
 if(k===9)p.vx=Math.sign(b.x-x)*8
 }
 return false
 })
 }
 tick(keys){
 this.moving=keys?.[0]?.l||keys?.[0]?.r;super.tick(keys);
 if(!this.end&&!this.freeze&&!this.drop&&!this.intro&&!this.finalCut)this.advance();
 }
 paintWorld(){
 const [p,b]=this.p;c.save();c.textAlign='center';c.font='bold 10px sans-serif';
 const sign=(x,y,s,col)=>{c.fillStyle='#0b2029df';c.fillRect(x-22,y-10,44,14);c.fillStyle=col;c.fillText(s,x,y)};
 if(this.run.m===3){sign(this.lampX,230,'灯 '+this.run.lamp,'#ffe6a0');c.fillStyle='#e89443';c.fillRect(this.lampX-4,241,8,69)}
 for(const a of this.runes){
 c.fillStyle='#fb4b3638';c.fillRect(a.x-a.r,a.k===6?50:240,a.r*2,a.k===6?260:70);
 c.fillStyle='#ff5328';c.fillRect(a.x-a.r,307,a.r*2*(1-a.t/a.max),4)
 }
 for(let o of this.mobs){
 c.save();c.translate(o.x,o.y);c.scale(.78,.78);c.translate(-o.x,-o.y);cat(o,this.t,false,true);c.restore();
 sign(o.x,o.y-61,guards[o.job],'#ffc493');c.fillStyle='#802b2a';c.fillRect(o.x-21,o.y-56,42,3);c.fillStyle='#ffac73';c.fillRect(o.x-21,o.y-56,42*o.life/o.maxHP,3)
 }
 for(const o of this.targets())if(o.jMarkUntil>this.age)sign(o.x,o.y-82,elements[o.jMark]+'印','#8ce9ec');
 if(this.boss){
 c.save();c.translate(b.x,b.y-38);c.rotate(this.t*.015);
 c.strokeStyle=this.phase===2?'#ff503d':'#d99534';c.lineWidth=1.6;
 for(let n=0;n<6;n++){c.rotate(Math.PI/3);c.beginPath();c.arc(0,0,44+this.phase*2,.12,.85);c.stroke();c.fillStyle=c.strokeStyle;c.fillRect(43,-2,4,4)}
 c.restore();sign(b.x,b.y-103,this.phase===2?'破境':rites[this.zone],'#ffc15a')
 }
 if(this.loot[3]||this.fused[7]){c.save();c.translate(p.x-p.d*30,p.y-52+Math.sin(this.age/9)*5);c.fillStyle='#168577';c.beginPath();c.moveTo(-11,-12);for(let [x,y] of [[-3,-6],[3,-6],[11,-12],[8,3],[0,9],[-8,3]])c.lineTo(x,y);c.fill();c.fillStyle='white';c.fillRect(-5,-2,3,3);c.fillRect(2,-2,3,3);c.restore()}
 for(const l of this.lines){c.strokeStyle=l.color;c.lineWidth=2;c.beginPath();c.moveTo(l.x,l.y);c.lineTo(l.u,l.v);c.stroke()}
 c.restore()
 }
}
function jStatus(r){return roads[r.m][0]+'　'+r.w+'/'+roads[r.m][1]+' 境　'+timeJ(r)+'　Lv.'+r.lv+'　阅历 '+r.xp+'/100'}
function saveJ(){const r=G.run;if(r&&r.phase!=='over')putJ(jSlot,r)}
function launchJ(r){
 squads=null;trial=null;debug=false;clearReplay();G=new Expedition(r);G.sound=sound;heads();closePanel();saveJ();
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
 if(r.revive){r.revive--;p.life=Math.floor(p.maxHP*.35);p.inv=120;G.finalCut=null;saveJ();return}
 return finishJ(false,'惜败 · 卷土重来')
 }
 if(b.life||G.finalCut)return;
 enterJ('stars',0);
 if(G.boss){enterJ('boss',G.zone);enterJ('stars',1);if(journal().boss.length===10)enterJ('stars',4)}
 r.kills+=1+(G.defeated||0);r.xp+=14*(G.defeated||0);r.xp+=G.boss?125:G.elite?95:72;
 if(r.w===roads[r.m][1])return finishJ(true,'通关 · '+roads[r.m][0]);
 const pool=treasure.map((_,i)=>i).filter(i=>!r.items.includes(i));
 r.found=-1;if(pool.length&&(G.boss||G.elite||G.rand()<.28)){r.found=pool[Math.floor(G.rand()*pool.length)];r.items.push(r.found);enterJ('loot',r.found)}
 r.life=Math.min(r.max,p.life+(r.m===2?610:405)+90*G.mods[6]);r.power=p.power;r.beans=p.beans;
 r.remaining=1+Math.floor(r.xp/100);r.lv+=r.remaining-1;r.xp%=100;r.phase='pick';r.choices=offerJ(r);saveJ();pickJ()
}
function pickJ(){
 const r=G.run;
 dialog('jPick','破境 · 参悟武学','<section class="jh"><p>'+jStatus(r)+'　气血 '+r.life+' / '+r.max+(r.found>=0?'　拾得 '+treasure[r.found]:'')+'</p><div class="jCards">'+r.choices.map((id,i)=>{
 let k=Math.floor(id/15),n=levelJ(r,k);
 return button('<small>0'+(i+1)+'　'+elements[k%8]+'系　·　'+names[k]+'</small><strong>'+cardJ(id)+'</strong><span>'+bonus[id%15]+'</span><small>'+Math.min(n+1,3)+' / 3　'+finalArts[k]+'<br>'+artsDesc[k]+'</small>','jhPick'+i,n===2?'evolve':'')
 }).join('')+'</div><p>按 1 / 2 / 3 选择　·　同脉三式自动融合　·　还可参悟 '+r.remaining+' 次</p></section>'+row(r.reroll?button('重抽 × '+r.reroll,'jhRoll'):'',button('存档退出','jhExit')))
}
function pauseJ(){
 const r=G.run;if(r.phase==='pick')return pickJ();if(r.phase==='over')return hubJ();
 saveJ();dialog('jPause','行囊 · '+G.stage.name,'<section class="jh"><p>'+jStatus(r)+'　'+G.title+'　'+(G.boss?rites[G.zone]:'击破主将即可过关')+'</p><p>'+r.cards.map(cardJ).join('　')+'</p><p>'+r.items.map(i=>treasure[i]).join('　')+'　'+finalArts.filter((_,k)=>G.fused[k]).join('　')+'</p><p>自动保存到本波起点，续玩时重打本波。'+(jDisk?'':'本地存储不可用，仅当前页面有效。')+'</p></section>'+row(button('继续','jhResume','primary'),button('存档退出','jhExit')))
}

function hubJ(){
 const b=journal(),slot=getJ(jSlot);
 const group=(arr,which,tag)=>row(...arr.map((z,i)=>button(z,'jh'+tag+i,i===which?'selected':'')));
 dialog('jHub','江湖破境　·　择路','<section class="jh">'+group(roads.map(z=>z[0]),jMode,'Mode')+
 '<p>'+roads[jMode][2]+'　·　'+roads[jMode][1]+' 波　·　目标约 10 分钟，20 分钟结算</p>'+
 '<div class="jHeroes">'+names.map((z,i)=>button('<img src="'+avatars[0][i]+'">'+z,'jhHero'+i,i===jHero?'selected':'')).join('')+'</div>'+
 group(ranks,jRank,'Rank')+group([0,1,2].map(i=>'卷 '+(i+1)+' · '+(getJ(i)?'有记录':'空')),jSlot,'Slot')+
 '<p>'+(slot?names[slot.h]+'　'+jStatus(slot):'过关自动存档　·　暂停不计时　·　击破主将过关')+(b.won.length?'　已解锁还魂一次':'　首通解锁还魂')+'</p></section>'+
 row(button('启程','jhNew','primary'),slot?button('续行','jhLoad')+button('清卷','jhDel'):'',button('江湖志','jhBook'),button('导出','jhExport'),button('导入','jhImport'),button('离开','jhHome')))
}
function handleJ(s){
 let r=G.run,id=+s.slice(-1);
 if(s==='trial'||s==='jhHub')return r&&r.phase!=='over'?pauseJ():hubJ();
 if(s==='jhHome'||s==='jhExit'){if(r)saveJ();newGame(0);if(s==='jhExit')hubJ();return}
 if(s==='jhPause'||s==='select')return pauseJ();
 if(s==='jhResume')return closePanel();
 if(s==='jhExport')return packJ();
 if(s==='jhImport')return readJ();
 if(s==='jhApply'&&jPending){jPending.slots.forEach((v,i)=>putJ(i,v));putJ('book',jPending.book);jPending=null;return hubJ()}
 if(s==='jhLoad')return launchJ(getJ(jSlot));
 if(s==='jhRoll'&&r.reroll>0){r.reroll--;r.choices=offerJ(r);saveJ();return pickJ()}
 if(s.startsWith('jhPick')&&r.phase==='pick'){
 gainJ(r,r.choices[id]);
 if(--r.remaining){r.choices=offerJ(r);saveJ();return pickJ()}
 r.w++;r.phase='fight';return launchJ(r)
 }
 if(s==='jhBook'){
 const b=journal();
 return dialog('jBook','江湖志 · 永久记录','<section class="jh"><p>'+medals.map((z,i)=>(b.stars.includes(i)?'◆':'◇')+z).join('　')+'</p><p>境主　'+lords.map((z,i)=>b.boss.includes(i)?z+'·'+rites[i]:'未遇').join('　')+'</p><p>奇珍　'+b.loot.map(i=>treasure[i]+' · '+['飞剑','减伤','疗愈','召灵'][i]).join('　')+'</p><p>通关　'+b.won.map(i=>roads[i][0]).join('　')+'</p><p>武学 '+b.seen.length+'/150　'+b.seen.map(cardJ).join('　')+'</p></section>'+row(button('返回','jhHub')))
 }
 if((s==='jhNew'||s==='jhDel')&&getJ(jSlot))return dialog('jConfirm','确认'+(s==='jhNew'?'覆盖':'清除')+'卷 '+(jSlot+1)+'？',row(button('取消','jhHub'),button('确认',s==='jhNew'?'jhStart':'jhClear')));
 if(s==='jhNew'||s==='jhStart')return launchJ(newPath(jMode,jRank,jHero));
 if(s==='jhClear')putJ(jSlot,null);
 if(s.startsWith('jhSlot'))jSlot=id;if(s.startsWith('jhHero'))jHero=id;if(s.startsWith('jhMode'))jMode=id;if(s.startsWith('jhRank'))jRank=id;
 hubJ()
}
function clockJ(ms){
 const r=G.run;if(!r||r.phase==='over'||paused&&panel!=='jPick')return;
 let old=r.ms;r.ms+=Math.max(0,ms);
 if(r.ms>=1200000){r.ms=1200000;return finishJ(false,'时限已至 · 本局结算')}
 if(Math.floor(old/5000)!==Math.floor(r.ms/5000))saveJ()
}
window.addEventListener('pagehide',()=>{if(G.run)saveJ()});

function packJ(){
 const data={version:812,slots:[0,1,2].map(i=>getJ(i)||null),book:journal()};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='MaoYing-812.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function verifyJ(data){
 const int=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max,
 list=(a,max)=>Array.isArray(a)&&a.length<=max&&new Set(a).size===a.length&&a.every(i=>int(i,max-1));
 if(data?.version!==812||data.slots?.length!==3||!Array.isArray(data.slots))return false;
 for(const [k,n] of Object.entries({seen:150,boss:10,loot:4,won:5,stars:5}))if(!list(data.book?.[k],n))return false;
 return data.slots.every(r=>r===null||r?.version===812&&int(r.m,4)&&int(r.h,9)&&int(r.d,3)&&int(r.w,roads[r.m][1],1)&&int(r.seed,4294967295)&&Number.isFinite(r.ms)&&r.ms>=0&&r.ms<1200000&&int(r.life,r.max,1)&&int(r.max,4000,1800)&&int(r.beans,6)&&Number.isFinite(r.power)&&r.power>=0&&r.power<=100&&int(r.xp,99)&&int(r.lv,100,1)&&int(r.kills,10000)&&int(r.lamp,100)&&int(r.reroll,2)&&int(r.revive,1)&&list(r.cards,150)&&list(r.items,4)&&(r.phase==='fight'||r.phase==='pick'&&list(r.choices,150)&&r.choices.length===3&&r.choices.every(i=>!r.cards.includes(i))&&int(r.remaining,100,1)&&int(r.found,3,-1)))
}
let jPending;
function readJ(){
 const input=document.createElement('input');input.type='file';input.accept='.json';
 input.onchange=async()=>{
 try{
 const file=input.files[0];if(!file||file.size>80000)throw Error();
 const data=JSON.parse(await file.text());if(!verifyJ(data))throw Error();
 if(panel!=='jHub')return;
 jPending=data;dialog('jImport','导入将覆盖三卷及江湖志',row(button('取消','jhHub'),button('导入 '+data.slots.filter(Boolean).length+' 卷','jhApply')))
 }catch{dialog('jImport','存档无效，原记录已保留',row(button('返回','jhHub')))}
 };input.click()
}
