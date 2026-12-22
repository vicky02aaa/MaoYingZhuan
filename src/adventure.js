'use strict';

const trialStages=[
 [{name:'竹渡口',flat:false},{name:'溪石滩',flat:true}],
 [{name:'藏风台',flat:false},{name:'照水坳',flat:true}],
 [{name:'钟楼前',flat:true}]
];
const trialArts=[
 {id:'air',name:'扶摇',note:'空中追击与下砸伤害 +25%。',moves:['air','air2','air3','dive'],bonus:.25},
 {id:'shot',name:'鸣弦',note:'远招伤害 +30%。',moves:['shot'],bonus:.3},
 {id:'counter',name:'听钟',note:'正面格挡每击少消耗 4 点防御。'},
 {id:'low',name:'沉舟',note:'气血低于 30% 时，受到的伤害降低 12%。'},
 {id:'breath',name:'静息',note:'自然回气从每 6 帧 1 点加快到每 4 帧 1 点。'},
 {id:'scroll',name:'研卷',note:'门派技伤害 +25%。',moves:scrolls.map((_,i)=>'scroll'+i).concat('burn','dashSeal'),bonus:.25},
 {id:'finish',name:'藏锋入鞘',note:'奥义命中时返还 20 点气。'},
 {id:'heal',name:'回春法',note:'立即回复 32% 最大气血。'}
];
const crimsonArts={
 2:[{id:'coal',name:'添薪',note:'第三拳多积一层炉心。'},{id:'kiln',name:'余温',note:'踏炉命中回复8气。'},{id:'cinder',name:'不熄',note:'三式消耗三层炉心后返还一层。'}],
 3:[{id:'boltSeal',name:'引雷',note:'第三击多得一枚雷印。'},{id:'spark',name:'电走',note:'追标命中回复8气。'},{id:'stormEye',name:'回电',note:'第三段空中普攻命中重新挂标。'}],
 0:[{id:'inkDrop',name:'凝墨',note:'第三爪多积一羽。'},{id:'inkRush',name:'踏影',note:'逐影或正袭命中回复8气。'},{id:'inkEnd',name:'孤月',note:'第三式只需一羽即可追加追斩。'}],
 1:[{id:'silkWheel',name:'飞絮',note:'远招命中积一层雪意，镜心不重复。'},{id:'silkRush',name:'回风',note:'流袖近身命中回复8气。'},{id:'stillLake',name:'止水',note:'第三式消耗雪意后定身延至44帧。'}],
 9:[{id:'leap',name:'踏莲',note:'缩地命中回复8气。'},{id:'holdFast',name:'擒龙',note:'抓取命中额外获得一枚佛印。'},{id:'bell',name:'钟鸣',note:'三式花费三印后返还一印。'}],
 7:[{id:'hoar',name:'霜信',note:'第三扇额外叠一层霜。'},{id:'mirrorWall',name:'镜庭',note:'冰墙持续时间增加一秒。'},{id:'snowWake',name:'留白',note:'雪渡在起点留下一面短暂冰墙。'}],
 8:[{id:'fang',name:'青牙',note:'第三击多叠一层毒。'},{id:'nightWeb',name:'暗网',note:'毒阵触发时的定身延长十二帧。'},{id:'sting',name:'回蛰',note:'三式引爆毒层后补上一层毒。'}],
 4:[{id:'bud',name:'并蒂',note:'第三刀一次叠两瓣樱痕。'},{id:'dance',name:'轻红',note:'踏樱消耗降至10气。'},{id:'thorn',name:'花刺',note:'三段技收尾引爆樱痕后留下追斩。'}],
 6:[{id:'forge',name:'回炉',note:'碎甲后的重铸时间缩至3.5秒。'},{id:'anvil',name:'反震',note:'损失甲片时在前方留下震波。与明王共用。'},{id:'riftBack',name:'逆断',note:'蓄满25帧砸地时，身后也会地裂。与明王共用。'}]
};
const iaiArts=[
 {id:'iaiMirror',name:'返照',note:'穿云拔刀划过的路径会再斩一次，正时居合不重复生成。'},
 {id:'iaiTide',name:'回澜',note:'下段远招命中后向自身牵回目标，便于近身追击。'},
 {id:'iaiWind',name:'掠影',note:'剑意追斩命中时挑飞目标，允许按普攻追入空中。'}
];
function trialSample(items,count,random){
 const pool=items.slice();
 return Array.from({length:count},()=>pool.splice(Math.floor(random()*pool.length),1)[0]);
}

class TrialRun{
 constructor(hero,scroll,random=Math.random,rules=null){
   this.rules=rules;this.hero=hero;this.scroll=scroll;this.maxHP=rules?.hp1??BASE_HP;this.life=this.maxHP;this.depth=0;
   this.arts=[];this.path=[];this.phase='map';
   this.route=trialStages.map((stages,depth)=>trialSample(names.map((_,i)=>i).filter(kind=>kind!==hero),stages.length,random)
     .map((kind,index)=>({...stages[index],mapId:1+depth*4+index*2+kind%2,kind,life:Math.round([390,585,840][depth]*(rules?.hp2??BASE_HP)/BASE_HP),damage:[.24,.34,.42][depth]})));
   this.drafts=this.route.map(()=>trialSample(trialArts,trialArts.length,random).filter(a=>scroll<8||a.id!=='scroll'));
 }
 enter(index){
   if(this.phase!=='map'||!this.route[this.depth]?.[index])return null;
   const node=this.route[this.depth][index];
   this.path.push(node);this.phase='fight';
   const fight=new Duel(1,[this.hero,node.kind],node.flat);
   fight.trial=this;if(typeof realms!=='undefined')useStage(fight,node.mapId,false);
   fight.p[0].maxHP=this.maxHP;fight.p[0].life=this.life;
   fight.p[0].scroll=this.scroll;
   fight.p[1].life=fight.p[1].maxHP=node.life;
   fight.tier=this.rules?.tier??2;fight.left=this.rules?(this.rules.time||Infinity)*60:5400;
   return fight;
 }
 settle(fight){
   if(this.phase!=='fight'||fight.trial!==this||!fight.end)return;
   this.life=fight.p[0].life;
   this.won=this.life>0&&fight.p[1].life===0;
   if(!this.won||this.depth===this.route.length-1){this.phase='done';return}
   this.offer=this.drafts[this.depth].filter(art=>!this.arts.includes(art)).slice(0,3);
   if(this.depth===0&&crimsonArts[this.hero])this.offer=crimsonArts[this.hero].slice();
   if(this.hero===5&&this.depth===0)this.offer=iaiArts.slice();
   this.phase='reward';
 }
 choose(index){
   if(this.phase!=='reward'||!this.offer[index])return;
   const art=this.offer[index];
   this.arts.push(art);
   if(art.id==='heal')this.life=Math.min(this.maxHP,this.life+Math.round(this.maxHP*.32));
   this.depth++;
   this.phase='map';
 }
 has(id){return this.arts.some(art=>art.id===id)}
 damage(attacker,defender,move,value){
   if(attacker.i===0){
     const art=this.arts.find(item=>item.moves?.includes(move));
     if(art)return Math.floor(value*(1+art.bonus));
   }
   if(defender.i===0){
     const guard=defender.life<defender.maxHP*.3&&this.has('low') ? .88 : 1;
     return Math.max(1,Math.floor(value*this.path.at(-1).damage*guard));
   }
   return value;
 }
}
