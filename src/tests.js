'use strict';
function runChecks(){
 let result={};
 const check=(name,run)=>{try{let v=run();result[name]={pass:!!v,detail:v?'ok':'unexpected result'}}catch(e){result[name]={pass:false,detail:String(e)}}};
 const pair=(m=0)=>{let g=new Arena(m);g.intro=0;g.p[0].x=300;g.p[1].x=335;return g};
 const sim=(g,n,map={},keys=[{},{}],i=0)=>{for(let t=0;t<n;t++){if(map[t])g.input(i,map[t]==='lift'?'j':map[t],{u:map[t]==='lift'});g.tick(keys)}return g};
 check('ready',()=>document.querySelector('canvas').width===640*display.quality&&canvas.height===360*display.quality&&G.p.length===2);
 for(let i=0;i<=1;i++){
 let test=i?'P2':'P1';
 check(test+' three hits',()=>sim(pair(2),43,{0:'j',9:'j',18:'j'},[{},{}],i).p[1-i].life===1397);
 check(test+' juggle',()=>sim(pair(2),66,{0:'j',9:'j',18:'lift',32:'k',37:'j',46:'i'},[{},{}],i).p[i].combo===5);
 }
 check('whiff',()=>sim(new Arena(),30,{0:'j'}).p[1].life===1500);
 check('movement',()=>sim(new Arena(),10,{},[{r:true},{}]).p[0].x>250);
 check('trade',()=>{let g=pair(2);g.input(1,'j');sim(g,8,{0:'j'});return g.p.every(p=>p.life===1464)});
 check('guard',()=>sim(pair(2),9,{0:'j'},[{}, {s:true}]).p[1].guard===90);
 check('ordinary guard',()=>{let g=sim(pair(2),4,{0:'j'});sim(g,3,{},[{}, {s:true}]);return g.p[1].qi===100&&g.p[0].stun===0&&!g.p[1].reply&&g.p[1].guard===90});
 check('behind',()=>{let g=pair(2);g.p[1].hold=true;g.p[1].d=1;return sim(g,9,{0:'j'},[{}, {s:true}]).p[1].life===1464});
 check('protection',()=>[0,1].every(v=>{let g=pair();g.p[1].chain=v?0:11;g.p[1].lifts=v?2:0;g.hit(...g.p,v?'lift':'j1',1,'');return g.p[1].inv>0}));
 check('platform',()=>{let g=new Arena(),p=g.p[0];p.x=103;sim(g,37,{0:'k'});if(p.y!==254)return false;g.input(0,'k',{s:true});sim(g,27);g.input(0,'k',{s:true});sim(g,2,{},[{s:true},{}]);return p.y===310});
 check('projectile',()=>sim(new Arena(),58,{0:'uShot'}).p[1].life===1470);
 check('cooldown',()=>sim(pair(),40,{0:'i',36:'i'}).p[0].cd===321&&sim(new Arena(),40,{0:'i',36:'i'}).p[0].cd===321);
 check('ultimate',()=>{let g=pair();g.p[0].beans=4;sim(g,25,{0:'o'});return g.p[1].life===1125&&!g.p[0].beans});
 check('round and restart',()=>{let g=pair(2);g.p[1].life=1;g.wins=[1,0];sim(g,10,{0:'j'});if(!g.end?.match||g.end.win!==0)return false;g.next();return !g.end&&!g.wins[0]&&g.p.every(p=>p.life===1500&&p.qi===100&&p.beans===2&&!p.buf.length)&&g.left===5400});
 check('time draw',()=>{let g=pair(2);g.left=1;g.tick();return g.end.win===-1});
 check('cpu win and finite',()=>{let g=new Arena(1);sim(g,7000);return g.end?.win===1&&g.p.every(p=>[p.x,p.y,p.vy,p.life].every(Number.isFinite))});
 // 手感回归：左右两侧、两种投射物和输入时机。
 for(let i=0;i<2;i++){
   const title='P'+(i+1);
   const at=(distance=38)=>{
     const g=pair(2);
     g.p[0].x=320-distance/2;g.p[1].x=320+distance/2;
     return g
   };
   const keys=k=>i?[{},k]:[k,{}];
   const forward=i?{l:true}:{r:true};
   check(title+' five taps at multiple cadences',()=>[4,7,9,13,16].every(gap=>{
     let g=at(),p=g.p[i],seen=[];
     for(let t=0;t<105;t++){
       if(t%gap===0&&t/gap<5)g.input(i,'j');
       g.tick();
       if(p.a&&seen.at(-1)!==p.a)seen.push(p.a)
     }
     return seen.join(',')==='j1,j2,j3,j4,j5'&&p.combo===5&&p.sum===(i?190:200)
   }));
   check(title+' five at wall',()=>{let g=at();g.p[i].x=i?52:588;g.p[1-i].x=i?14:626;
     return sim(g,85,{0:'j',12:'j',24:'j',36:'j',48:'j'},keys({}),i).p[i].combo===5
   });
   check(title+' all flat shot distances',()=>{
     for(let d=25;d<=612;d++){
       let g=sim(at(d),83,{0:'uShot'},keys({}),i);
       if(g.p[1-i].life!==1470||g.shots.length)return false
     }
     return true
   });
   check(title+' shot clears when dodged',()=>{let g=at(612),o=g.p[1-i];o.inv=200;sim(g,175,{0:'uShot'},keys({}),i);return !g.shots.length&&o.life===1500});
   check(title+' shot from platform',()=>{let g=at(500);g.p[i].y=254;sim(g,80,{0:'uShot'},keys({}),i);return g.p[1-i].life===1470});
   check(title+' shot holds course',()=>{let g=sim(at(612),18,{0:'uShot'},keys({}),i);g.p[1-i].y=160;g.tick();return g.shots[0].vy===0});
   for(let side of ['l','r']){
     for(let swap of [false,true]){
       const setup=()=>{
         const g=at();if(swap)[g.p[0].x,g.p[1].x]=[g.p[1].x,g.p[0].x];
         const held=keys({});held[1-i].s=true;
         sim(g,8,{},held);g.input(i,'j',{[side]:true});return [g,held]
       };
       check(title+' breach '+side+(swap?' reversed':''),()=>{
         let [g,h]=setup(),p=g.p[i],o=g.p[1-i];
         sim(g,13,{},h);
         return p.a==='breach'&&p.d===Math.sign(o.x-p.x)&&o.broken===34&&o.guard===0&&o.life===1500&&!o.hold&&g.effects.some(e=>e.type==='break')
       });
       check(title+' breach into five '+side+(swap?' reversed':''),()=>{
         let [g,h]=setup();sim(g,130,{16:'j',29:'j',42:'j',55:'j',68:'j'},h,i);
         return g.p[i].combo===5&&g.p[1-i].life===(i?1310:1300)
       });
     }
   }
   check(title+' guard recovers',()=>{let g=at(),h=keys({});h[1-i].s=true;g.input(i,'j',forward);sim(g,52,{},h);return g.p[1-i].hold&&g.p[1-i].guard===50&&!g.p[1-i].broken});
   check(title+' distant attack cannot break guard',()=>{let g=at(58),h=keys({});h[1-i].s=true;g.input(i,'j',forward);sim(g,12,{},h);return g.p[i].a==='j1'&&!g.p[1-i].broken&&g.p[1-i].guard===90});
   check(title+' no side input keeps guard',()=>{let g=at(),h=keys({});h[1-i].s=true;h[i].j=true;sim(g,36,{0:'j'},h,i);return g.p[1-i].guard===90&&g.p[1-i].life===1500});
   check(title+' backstep grace',()=>{let g=at(),h=keys(i?{r:true}:{l:true});h[1-i].s=true;sim(g,5,{},h);g.input(i,'j',h[i]);sim(g,12,{},h);return g.p[1-i].broken>0});
   check(title+' lower input priority',()=>{let g=at();g.input(i,'j',{...forward,s:true});g.tick();return g.p[i].a==='low'});
   check(title+' upper input priority',()=>{let g=at();g.input(i,'j',{...forward,u:true});g.tick();return g.p[i].a==='lift'});
   check(title+' guard break misses jump',()=>{let g=at();g.input(i,'j',forward);g.input(1-i,'k');sim(g,17);return g.p[1-i].life===1500});
   check(title+' held whiff once',()=>{
     let g=at(612),h=keys({j:true}),seen=new Set();g.input(i,'j');
     for(let t=0;t<90;t++){g.tick(h);if(g.p[i].a)seen.add(g.p[i].a)}
     return [...seen].join()==='j1'&&!g.p[i].combo&&g.p[1-i].life===1500
   });
   check(title+' press during stun',()=>{
     let g=at();g.p[i].stun=21;sim(g,120,{0:'j'},keys({j:true}),i);return g.p[1-i].life===1500
   });
   check(title+' release cancels pending attack',()=>{
     let g=at();g.p[i].stun=21;sim(g,13,{0:'j'},keys({j:true}),i);sim(g,70);return g.p[1-i].life===1500
   });
   check(title+' landing anchor',()=>{
     let g=at(192),p=g.p[i];sim(g,36,{0:'k'},keys({}),i);return p.ground&&p.y===310&&p.landing>0
   });
   check(title+' held J attacks once',()=>{let p=sim(at(),120,{0:'j'},keys({j:true}),i).p[i];return p.combo===1&&p.sum===36&&!p.a});
   check(title+' forward finisher',()=>{let g=sim(at(),18,{0:'j',9:'j'},keys({}),i);g.input(i,'j',forward);sim(g,30);return g.p[i].a==='heel'&&g.p[i].combo===4&&g.p[i].sum===134});
   check(title+' ranged at 480',()=>sim(at(480),85,{0:'uShot'},keys({}),i).p[1-i].life===1470);
   check(title+' projectile reaches 560',()=>{let g=sim(at(560),85,{0:'uShot'},keys({}),i);return !g.shots.length&&g.p[1-i].life===1470});
   check(title+' buffered dash J',()=>[0,1,4,9,12,14].every(delay=>{
     let g=at(192);g.input(i,'lDash');sim(g,delay);g.input(i,'j');sim(g,110,{15:'j',27:'j',39:'j',51:'j'},keys({}),i);
     return g.p[i].combo===5&&g.p[i].sum===(i?195:205)
   }));
   check(title+' simultaneous J dash reverse order',()=>{
     let g=at(192);g.input(i,'j');g.input(i,'lDash');sim(g,22);return g.p[1-i].life===1459
   });
   check(title+' dash cross and turn',()=>{let g=at();sim(g,16,{0:'lDash',6:'j'},keys({}),i);return g.p[i].d===(i?1:-1)&&g.p[1-i].life===1459});
   check(title+' no idle frame between dashes',()=>{
     let g=at(480),p=g.p[i],start=p.x,prev=start,n=0;
     for(let t=0;t<24;t++){
       if(t===0||t===7)g.input(i,'lDash',forward);
       g.tick();if(Math.abs(p.x-prev)<4)return false;
       if(p.inv)n++;prev=p.x
     }
     return n===4&&Math.abs(prev-start)===stride.reduce((v,x)=>v+x,0)*2
   });
   check(title+' dash jump',()=>{let p=sim(at(192),6,{0:'lDash',3:'k'},keys({}),i).p[i];return !p.dash&&!p.ground&&p.jumps===1&&p.y<290});
   check(title+' single air dash',()=>{let p=sim(at(480),23,{0:'k',4:'lDash',17:'lDash'},keys({}),i).p[i];return !p.ground&&p.airDash&&!p.dash});
   check(title+' cancel into dash chain',()=>{let p=sim(at(),90,{0:'j',9:'j',25:'lDash',27:'j',38:'j',55:'j'},keys({}),i).p[i];return p.combo===5&&p.sum===160});
   check(title+' air finisher',()=>{let g=sim(at(),46,{0:'j',9:'j',18:'lift',32:'k',37:'j'},keys({}),i);g.input(i,'j',{s:true});for(let t=0;t<22&&g.p[i].combo<5;t++)g.tick();return g.p[i].combo===5&&g.p[1-i].fall&&g.p[i].sum===182});
   check(title+' J into shot',()=>sim(at(),28,{0:'j',8:'uShot'},keys({}),i).p[i].combo===2);
   check(title+' J into skill',()=>sim(at(),32,{0:'j',8:'i'},keys({}),i).p[i].combo===2);
   check(title+' whiff cannot dash cancel',()=>{let p=sim(at(192),11,{0:'j',6:'lDash'},keys({}),i).p[i];return p.a==='j1'&&!p.dash});
 }
 check('ultimate impact only',()=>{
   let g=new Arena();g.p[0].x=14;g.p[1].x=626;g.p[0].beans=4;sim(g,21,{0:'o'});
   let h=pair();h.p[0].beans=4;sim(h,21,{0:'o'});
   return !g.effects.some(e=>e.type==='ultimate')&&h.effects.some(e=>e.type==='ultimate')
 });
 return result
}
