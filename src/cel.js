'use strict';
// 角色局部坐标以双脚之间为原点，正方向朝向对手。所有线条以世界单位计。
const celInk='#141424', gold60='#ffcf79';
const designs=[
 // 毛色、暗部、头发、衣料、亮面、体宽、重心、前倾、步幅、尾巴长度
 ['#625a69','#383343','#262237','#222136','#49425a',.9,4,6,16,31],
 ['#fff6ed','#c4c6df','#f2fdff','#1c405e','#56a4ae',.93,-1,0,10,36],
 ['#ffae59','#bd5935','#9b3528','#562333','#b6392b',1.17,2,3,12,25],
 ['#b29ed6','#635884','#3b295e','#272046','#6b46a2',.88,1,3,18,35],
 ['#fff5f1','#dfadc7','#fff6fc','#41182e','#c0214a',.86,0,3,15,38],
 ['#716e80','#393448','#202537','#192842','#316181',.98,3,4,18,26],
 ['#c4afaa','#75616a','#3c2634','#311f31','#9b3436',1.27,1,2,10,24],
 ['#fffaff','#bad0ee','#d9f5ff','#325991','#78bcd9',.87,-2,-1,9,41],
 ['#a391bb','#5b436e','#402452','#241c36','#65328e',.88,5,6,17,34],
 ['#ffc273','#c77943','#ae5228','#603239','#da7526',1.1,3,1,12,29]
];
const celPaths=new Map();
function shape60(fill,d,edge=celInk,w=.83){
 let path=celPaths.get(d);
 if(!path){path=new Path2D(d);celPaths.set(d,path)}
 if(fill){c.fillStyle=fill;c.fill(path)}
 if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(path)}
}
function oval60(x,y,w,h,k,a=0){
 c.fillStyle=k;c.beginPath();c.ellipse(x,y,w,h,a,0,rad);c.fill()
}
function stroke60(k,w,...v){skyStroke(v,k,w)}
function face60(k,accent,expression,t,wind=0){
 const [fur,shade,hair,base,light]=designs[k],female=[4,7,8].includes(k),bright=[1,4,7].includes(k);
 const blink=expression==='hurt'||(t+k*17)%217<4;
 c.save();c.lineJoin='round';c.lineCap='round';
 for(const d of [-1,1]){
  c.save();c.scale(d,1);c.translate(5,-5);c.rotate(.07*Math.sin(t*.095+k)+wind*.008);
  shape60(fur,'M-5 2 Q-2 -5 4 -9 Q6 -5 4 4Z');
  shape60('#e9919b','M-2 0L3 -6L3 2Z',null);
  shape60(shade,'M-1 -1L2 -2L1 0L4 2L0 3Z',null);c.restore()
 }
 shape60(fur,'M-9 -1Q-10 -10 1 -9Q10 -9 9 0L10 3L8 3L9 5Q6 5 4 8Q1 10 -5 6L-10 5L-8 3L-11 3Z');
 shape60(shade,'M-9 -3L6 -7L9 -2L3 -3L0 1L-3 -1L-5 4L0 8L-9 5L-7 3L-10 3Z',null);
 shape60('#fff3df','M-4 4Q0 1 3 3Q8 2 8 4L4 8Q1 9 -4 4',null);
 if(k===2||k===6||k===9)for(let i=0;i<3;i++)stroke60('#693338',1,-9,1+i*1.7,-6,2+i*1.35);
 for(const d of [-1,1]){
  c.save();c.translate(d===1?6:-1,1);c.scale(-d*(d===1?.73:1),1);
  c.rotate(expression==='attack'?-.34:expression==='guard'?-.24:-.1);
  if(!blink){
    shape60('#fffce9','M-3 -1Q0 -2 3 -2Q2 3 0 2Q-2 2 -3 -1Z',celInk,.42);
    oval60(.5,-.1,1.6,2,accent);oval60(.7,-.4,.72,1.53,celInk);oval60(.1,-.9,.52,.5,'white')
  }
  shape60(celInk,'M-3 0Q0 -2 4 -3L2 -1.2L4 -1.6Q2 -0.3 -3 0',null);c.restore()
 }
 shape60('#662e40','M2 3L4.6 3L3 4.2Z',null);
 if(expression==='attack')oval60(3,5.7,1.5,.85,'#8b3541');
 else stroke60('#552e3d',.53,1,5.1,3,5.5,4.6,5.2);
 if(k!==9&&k!==6){
   shape60(hair,female?'M-8 6Q-14 -7 -5 -9Q1 -13 8 -7L10 -3L6 -5L8 -1Q4 -3 3 -6Q3 -2 0 0L0 -4L-5 1L-5 10L-9 5L-10 9Z':'M-9 4L-12 -4L-9 -3L-10 -8L-4 -7L-4 -12L1 -9L6 -11L5 -8L11 -6L6 -5L9 -2L2 -4L0 -1L-1 -4L-6 1L-6 5Z',celInk,.66);
   shape60(bright?'#9c98be':'#736787','M-9 -2L-5 -6L-6 -3L-1 -7L-6 -1L-7 4Z',null);
   stroke60('#ffffff96',.8,-6,-6,-3,-7,-2,-6)
 }
 if(k===8||k===0)shape60(base,'M-7 2L1 4L9 2L8 6L3 9L-6 6Z');
 if(k===4||k===7||k===8){
   c.save();c.translate(-8,-3);
   for(let j=0;j<5;j++){c.rotate(rad/5);oval60(0,-2,1.15,2.1,accent)}
   oval60(0,0,1.3,1.3,gold60);stroke60(gold60,.53,0,3,wind*.12,10);oval60(wind*.12,11,.85,1.5,accent);c.restore()
 }
 if(k===5){
   shape60('#724027','M-16 0L-1 -12L17 -2L5 0Z');
   shape60('#d0944f','M-16 -1L-1 -12L16 -3L-3 -4Z',null);
   for(let j=-3;j<4;j++)stroke60('#fbd888',.45,-1,-11,j*4,-2.5);
   stroke60(gold60,.8,-16,0,17,-2)
 }
 if(k===6){
  shape60(light,'M-11 6L-11 -5L-6 -10L5 -10L11 -5L10 0L4 -2L-7 -1Z');
  shape60(gold60,'M-14 -14Q-3 0 14 -15Q11 -6 1 -3L0 -1L-3 -4Q-10 -5 -14 -14Z');
  shape60(base,'M-6 3L4 5L10 3L7 9L0 9Z')
 }
 if(k===9){for(let j=-1;j<=1;j++)stroke60('#913722',1.15,2+j*3,-7,2+j*2,-4);oval60(2,-3,1,1,gold60)}
 c.restore()
}
function celPortrait(k,flip){
 return layer(180,180,()=>{
  const a=display.wash?mineral[k]:scar[k];grad(0,180,display.wash?'#f5ebcd':a,display.wash?'#697a70':'#1e1930');c.translate(90,95);c.scale(flip?-6:6,6);
  shape60(designs[k][3],'M-20 16Q-8 2 0 5L17 13L19 20Z');
  shape60(a,'M-14 6L6 10L10 6L5 13Z');face60(k,a,'idle',30)
 }).toDataURL()
}
// 双节肢体逆解。朝向、膝肘弯曲与实际落脚点独立。
function link60(x,y,X,Y,w,base,light,trim,bend){
 const dx=X-x,dy=Y-y,len=Math.max(.1,Math.hypot(dx,dy));
 const bow=bend*Math.sqrt(Math.max(0,1-(len/28)**2));
 const mx=(x+X)/2+dy/len*bow,my=(y+Y)/2-dx/len*bow;
 stroke60(celInk,w+1.8,x,y,mx,my,X,Y);
 stroke60(base,w,x,y,mx,my,X,Y);
 stroke60(light,w*.53,x-1,y,mx-1,my,X-1,Y);
 stroke60(trim,w+.3,mx*.32+X*.68,my*.32+Y*.68,mx*.21+X*.79,my*.21+Y*.79)
}
function weapon60(k,a,t,p,q,hand){
 if(k===9||k===2||k===3){
  if(k===2){shape60('#882c29','M-4 -5L5 -5L8 -2L7 4L-4 5Z');stroke60(gold60,1.4,0,-4,0,4)}
  else if(k===9){for(let j=0;j<4;j++)oval60(1+j*.9,-2+j,2.4,.78,'#ffce88')}
  return
 }
 if(k===7){
  for(let j=-5;j<=5;j++){
   c.save();c.rotate(j*.2);shape60(j%2?'#f6ffff':'#92e7fa','M0 0L23 -2.8L25 0L23 2.8Z','#374777',.47);
   stroke60('#569cc9',.64,17,-2,17,2);c.restore()
  }return
 }
 if(k===8){
  const length=15+q*34;
  for(let i=0;i<length;i+=4)skyRing(i,Math.sin(i*.14+t*.12)*2,2.9,1.4,'#c5b8e7',1);
  c.translate(length,0);shape60('#dacaf5','M-3 -5Q16 -13 17 10L10 3L4 0L-3 0Z');stroke60(a,1.5,3,-4,11,-3,15,3);return
 }
 const L=[17,39,0,0,26,46,49][k],w=k===6?5.5:1.9;
 c.save();c.scale(L/40,w/2);shape60('#e5eafa','M3 -2L31 -2L43 -5L37 0L28 2L3 2Z',celInk,.86);
 shape60(a,'M3 -1.6L33 -1.6L41 -4L29 0L3 0Z',null);
 stroke60('#fff',.7,5,1,30,.8,38,-2);c.restore();
 stroke60(celInk,3,-7,0,5,0);stroke60(gold60,1.7,4,-4,4,4);stroke60(a,1.6,-8,0,-5,0)
}
function celActor(p,t,ghost,alt){
 const k=p.kind,[fur,shade,hair,base,light,width,rest,tilt,stride,tail]=display.wash?washClothes(k,ghost):designs[k],a=p.a||'',m=combatMove(k,a,p.boost);
 const accent=alt?'#eab14b':display.wash?mineral[k]:scar[k],trim=p.awake?'#fff8ab':accent,beat=strikePose(p,m),cast=skillMotion(p,m);
 const f=m?p.f-m[0]:0,run=p.walk||p.dash,air=!p.ground,guard=p.hold||p.block,hurt=p.stun||p.wasHit;
 const phase=t*(.105+k*.004)+k,cycle=p.runFrame*rad/16,pace=run?Math.sin(cycle):0;
 const smooth=u=>u*u*(3-2*u);
 const q=m?smooth(cap((f+3)/4,0,1))*smooth(cap(1-(f-m[1])/Math.max(1,m[2]),0,1)):0;
 const wind=m?Math.sin(Math.PI*cap(p.f/Math.max(m[0],1),0,1)):0;
 const shift=beat||cast,reach=shift?shift.x:0;
 const lean=hurt?-8:guard?-3:p.dash?15:run?9:tilt+reach*.58-4*wind;
 const sheathe=k===5&&(a==='art5'||a==='down5')&&f<=0;
 const y=(sheathe?5:0)-24+rest+(air?-3:run?Math.abs(pace)*3:Math.sin(phase)*1.1)+(shift?.y||0)*.55+(p.landing?3:0);
 const gust=lean*.6+Math.sin(phase)*3+q*6;
 c.save();c.translate(p.x,p.y);c.scale(p.d,1);c.lineCap='round';c.lineJoin='round';
 if(ghost)c.globalAlpha*=display.wash?.38:.25;if(p.veil)c.globalAlpha*=.56;
 if(p.down||!p.life){c.translate(20,-9);c.rotate(-1.5)}
 else if(p.toss){c.translate(0,-28);c.rotate(p.toss*.55)}
 if(display.effects&&a==='duo'&&m&&f>0&&f<=m[1]){
   const r=bonds[p.bond][3];skyRing(r*.45,-28,r*.55,28,trim,3)
 }
 if(p.awake&&display.effects){glow(0,-30,58,accent+'99');skySeal(0,-28,36,t*.048,accent,8)}
 if(!ghost&&m){
  strikeTrail(p,m,beat);branchArt(p,m);skillArt(p,m,cast);
  if(display.effects&&p.f===4&&p.charge&&a===openers[k])skyRing(0,-28,36-p.charge*.52,31,trim,2);
  if(display.effects&&f>0&&f<=m[1]+2&&!beat&&!finishers.includes(a)&&a!=='shot'&&a!=='low'&&a!=='lift'){
   const r=Math.min(m[5],160);
   if(a==='grab')skyRing(r*.68,-29,r*.6,17,accent,2);
   else if(k===9)for(let j=1;j<4;j++)skyRing(r*.25*j,-29,7+j*2,17+j*3,accent,2);
   else if(r&&![4,5].includes(k)&&!a.startsWith('scroll'))strokeArc(5,-56,r*.95,-49,r,-15,accent,3);
   if(k<4&&a.startsWith('scroll')&&p.scroll<4)school60(p,phase,f,r);
  }
 }
 // 尾根固定于骨盆，末端延迟摆动。
 for(const [color,w] of [[celInk,5.8],[shade,4.3],[fur,2.4]]){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(0,y);
  c.bezierCurveTo(-16,y+23,-tail-8,y+6-gust,-tail,y-8+Math.sin(phase-1)*8-gust);c.stroke()
 }
 const kick=(k===3&&beat)||['dive','heel','wheel','low'].includes(a);
 for(const d of [-1,1]){
  const extend=kick&&d===1?q:0;
  const x=d*([13,8,12,14,10,15,12,7,14,13][k]*width+pace*stride+q*(k===5?10:5)+p.dash*1.1)+extend*23;
  const Y= -3-(air?d===1?6:13:run?Math.max(0,Math.cos(cycle)*d)*10:0)-extend*(a==='low'?3:beat? [14,25,38,31,15][beat.i]:17);
  link60(lean*.24,y,x,Y,6*width,base,d===1?light:'#43354b',trim,7);
  stroke60(celInk,5,x-1,Y,x+5,Y+.3);stroke60('#eee0c1',.8,x-2,Y+2,x+7,Y+2)
 }
 c.translate(lean*.24,y);c.rotate(lean*.024);
 // 长发、衣裾与飘带。
 if([1,4,7,8].includes(k)){
   c.save();c.translate(-5,-24);c.rotate(.35+gust*.037);
   shape60(hair,'M-5 -2Q-10 15 -26 24L-14 19L-19 25Q-7 22 1 5L0 16Q5 8 3 0Z');
   shape60(shade,'M1 1Q-7 17 -17 21L-10 19L-14 23Q0 13 1 1Z',null);c.restore()
 }
 if([0,3,4,5,8].includes(k)){
   c.save();c.translate(-4,-17);c.rotate(gust*.028);
   shape60(accent,'M3 3Q-13 -7 -26 0L-42 -5L-35 2L-46 4Q-32 8 -24 5Q-11 1 -3 8Z');
   shape60('#ffffff75','M-4 1L-14 -1L-26 2L-39 -2L-26 4L-14 1Z',null);c.restore()
 }
 if(k===3){
  shape60('#45397b','M-5 -14L-14 -23L-12 -16L-20 -20L-13 -12L-20 -10L-7 -8Z');
  stroke60('#dbb8ff',1,-15,-17,-8,-13,-14,-12,-5,-10)
 }
 if(k===4||k===7||k===1){
  c.save();c.rotate(.03*gust);
  shape60(k===4?'#a41137':light,'M-6 -4Q-13 11 -26 14L-18 15L-23 19Q-6 15 -1 2Z');
  stroke60(gold60,.65,-7,1,-15,12,-22,14);c.restore()
 }
 if(k===5){stroke60(celInk,4,4,-3,-32,-14);stroke60('#445679',2,4,-3,-32,-14);stroke60(gold60,3,-32,-14,-30,-13)}
 if(k===6){
  shape60('#711931','M-6 -17Q-22 -14 -27 15L-23 12L-24 17L-10 14L1 -3Z');
  stroke60(gold60,.8,-12,-10,-20,11,-24,14)
 }
 const queen=k===4&&(p.awake||p.boost&&a);
 if(queen)crimsonWings(t,q,hurt);
 const arm=(d)=>{
   const punch=[2,3,9].includes(k)&&beat;
   const leading=punch&&beat.i%2?-1:1;
   const lead=d===leading||k===4,hit=lead?q:q*.18;
   let angle=beat?beat.a:cast?cast.rot:(a==='dive'?1:-.35);
   if(k===4&&d<0)angle=-angle+.28;
   if(a==='shot')angle=p.lane===1?-.7:p.lane===-1?.42:0;
   let dx=guard?12+d*3:hurt?-9+d*9:run?d*pace*13+4:d*((d===1?[14,10,13,12,13,9,17,15,13,12][k]:[14,9,8,11,16,8,9,7,13,6][k])+hit*9)+hit*(k===9?9:2)-wind*10;
   let dy=guard?-21+d*5:hurt?-14:run?-5-d*pace*6:-5+d*2+(1-q)*(d===1?[0,-4,-9,-7,1,1,-4,-3,-1,-10][k]:[1,-5,-6,-8,0,0,-6,-8,-2,-10][k])+hit*(Math.sin(angle)*13-10)-wind*11+Math.cos(phase+d);
   if(punch&&d===leading){dx+=q*(d<0?48:9);dy-=q*(beat.i===2?10:2)}
   if(a==='grab'){dx+=(d<0?33:5)*q;dy-=q*(12+d*5)}
   if(k===4){
     const lead=beat&&beat.i%2?-1:1;
     if(d<0)dx+=q*(lead<0||a==='extra'?48:12);
     if(beat&&beat.i<4&&d!==lead){dx-=q*14;dy+=q*9}
     if(a==='second'){dx=Math.cos(angle+d*1.4)*23;dy=-10+Math.sin(angle+d*1.4)*15}
     if(a==='extra'){dy=-12+d*13*q;angle=-d*.75}
   }
   if(air&&!a){dx-=8;dy-=d*4}
   if(p.dash){dx-=14;dy-=3}
   if(sheathe){dx=d>0?8:2;dy=-5}
   if(k===5&&p.cut&&f>0){angle=[-.09,-.48,.67][p.cut.stage];dx=d>0?14+9*q:-13;dy=-10+q*angle*14}
   link60(d*6,-14,dx,dy,(k===7||k===1?8:5)*width,base,light,trim,-d*7);
   oval60(dx,dy,3.3,3.2,celInk);oval60(dx,dy,2.6,2.6,fur);
   if(lead){
    c.save();c.translate(dx,dy);
    const ready=[.63,-.78,0,0,d<0?2.8:.69,2.89,-1.06,-.21,.46,0][k];
    const follow=m?Math.sin(cap((f-m[1])/8,0,1)*Math.PI)*.27:0;
    c.rotate(ready+(angle-ready)*q-wind*.7+follow+(guard?-1.25:0)+.055*Math.sin(phase));
    if(queen)c.scale(1.48,1.35);if(!sheathe)weapon60(k,trim,t,p,q,d);c.restore()
   }
 };
 arm(-1);if(display.wash)robe(k,gust,accent);
 c.save();c.scale(width,1);
 if([1,4,5,7,8,9].includes(k)){
  shape60(base,'M-7 -3L-15 18L-6 14L-4 19L2 6L10 15L13 12L6 -3Z');
  shape60(light,'M-7 -2L-12 15L-5 11L-1 0L10 12L5 -3Z',null)
 }
 shape60(base,'M-8 -16L-3 -19L5 -19L9 -15L5 -4L8 3L-7 3L-6 -5Z');
 shape60(light,'M-6 -17L5 -16L6 -10L2 -3L-4 -7Z',null);
 shape60(k===9?'#fff2cb':trim,'M-7 -16L-4 -18L7 -6L4 -5Z',null);
 stroke60(gold60,1,6,-15,-2,-4);stroke60(celInk,5,-7,-2,7,-2);stroke60(trim,2.6,-7,-2,7,-2);oval60(2,-2,2,2,gold60);
 if(k===6||k===2)for(let j=0;j<3;j++){
   c.translate(0,3);shape60(light,'M-13 -20L-4 -21L-2 -16L-14 -14Z');stroke60(gold60,.75,-13,-15,-4,-17)
 }
 if(k===4){
   shape60('#ed3462','M-6 -2L-14 -7L-12 2L-6 0L-11 8L-5 5Z');
   stroke60(gold60,.8,-6,2,-9,11,-5,9,1,1);
   for(let i=0;i<4;i++)oval60(-6+i,3+i,1,.5,'#ffeae9',i)
 }
 if(k===7||k===1){
   shape60(k===7?'#dbfaff':'#f3edda','M-6 -14L-4 -18L6 -8L5 -4Z');
   shape60(light,'M-5 0L5 0L10 17L-5 21L-8 17Z');
   stroke60('#faf7dd',1,-7,15,-4,18,9,15)
 }
 if(k===0||k===8)for(let j=0;j<3;j++)stroke60('#acabcb',.65,-5,-9+j,3,-13+j);
 if(k===6)for(let j=0;j<3;j++){stroke60(celInk,3,-7,-10+j*4,6,-10+j*4);stroke60(gold60,.72,-6,-9+j*4,5,-9+j*4)}
 if(k===9)for(let j=-5;j<=5;j++){oval60(j*1.42,-9-j*j*.32,2,2,celInk);oval60(j*1.42,-9-j*j*.32,1.52,1.52,j%3?'#9b5039':gold60)}
 c.restore();
 c.save();c.translate(1,-25);c.rotate(-lean*.012+(hurt?-.4:wind*.14));face60(k,trim,hurt?'hurt':guard?'guard':q>.5?'attack':'idle',t,gust);c.restore();
 arm(1);if(k===5)swordKnot(p,t);
 if(k===4&&(p.fury||queen)&&display.effects){
   for(let j=0;j<8;j++)petal(Math.sin(t*.07+j*3)*31,16-((t+j*14)%57),j+t*.1,.76,'#ff4583')
 }
 if(p.flash&&display.flash)glow(1,-14,31,'#fff8e6ac');
 c.restore()
}
function school60(p,t,f,r){
 if(p.scroll===0)burstRing(0,-30,27+f*7,.78,false);
 if(p.scroll===1)for(let n=0;n<3;n++)strokeArc(10,-32,r*.55,-78+43*n,r,-29,'#88f6ec',2);
 if(p.scroll===2)for(let j=0;j<6;j++)poly(j%2?'#ffb95a':'#fff0bc',j*14,-1,18+j*14,-48-23*Math.sin(j*.62),16+j*14,-1);
 if(p.scroll===3)for(let n=0;n<4;n++)strokeArc(-80,-46+n*11,3,-50+n*9,54,-29,'#baafff',3)
}

// 血翼分成肩胛、翼膜和三枚飞羽。受击时收拢，蓄势时随重心抬升。
function crimsonWings(t,q,hurt){
 for(const d of [-1,1]){
  c.save();c.translate(0,-15);c.scale(d*(d>0?.68:1),1);
  c.rotate((hurt?.54:0)+Math.sin(t*.14)*.16+q*.35);
  shape60('#631332','M-3 5Q-18 -16 -48 -22Q-39 -16 -36 -9L-48 -13L-32 0L-40 1L-22 8L-24 14L-2 8Z','#ea3874',1);
  for(let j=0;j<3;j++){
   c.save();c.translate(-3-j*2,j*3);c.rotate(-j*.23);c.scale(1-.13*j,1-.11*j);
   shape60('#cb1649','M0 3Q-19 -19 -48 -22Q-20 -9 -15 2L-24 -4L-13 5Z','#ff537e',.6);
   shape60('#ff96ad','M-9 -3Q-28 -21 -45 -21Q-25 -15 -9 -3Z',null);c.restore()
  }
  c.restore()
 }
}
function funeralMoon(p,o,t,f,q){
 c.save();const x=p.i?505:135;
 if(f<0){
   c.beginPath();c.moveTo(0,86);c.lineTo(640,62);c.lineTo(640,168);c.lineTo(0,192);c.closePath();c.clip();
   rect(0,60,640,140,'#320b24');
   for(let j=0;j<17;j++)stroke60(j%3?'#9b1548':'#ff5277',j%4+1,0,82+j*7,640,48+j*7);
   c.translate(x+(p.i?1:-1)*(1-q)*97,155);c.scale(p.i?-8:8,8);face60(4,'#ff2863','attack',t,7)
 }else{
   const u=cap(f/9,0,1);
   for(let n=0;n<8;n++){
    const a=n*rad/8+.37,r=174*(1-u)+48;
    ribbon57([o.x+Math.cos(a)*r,o.y-35+Math.sin(a)*r,o.x,o.y-35],'#ff185d',3);
   }
   for(let n=0;n<44;n++)petal(o.x+Math.sin(n*3.4+t*.04)*(30+n*3),o.y-44+Math.cos(n*2.7+t*.09)*118,n+t*.12,1+n%3*.3,n%3?'#ff4991':'#fff1de')
 }
 c.restore()
}
