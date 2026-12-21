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
 crest11(k,accent,t,wind);c.restore()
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
 // 两段等长肢骨，由端点距离反解关节，接近伸直时保留软弯。
 const span=bend>0?31:24;
 const bow=(bend===-4&&dx<0?1:Math.sign(bend))*Math.min(bend>0?10:7,Math.sqrt(Math.max(1,span*span-len*len))*.46)*Math.min(1,len/6);
 const mx=(x+X)/2+dy/len*bow,my=(y+Y)/2-dx/len*bow;
 stroke60(celInk,w+1.8,x,y,mx,my,X,Y);
 stroke60(base,w,x,y,mx,my,X,Y);
 stroke60(light,w*.48,x-1,y,mx-1,my,X-1,Y);
 oval60(mx,my,w*.55,w*.54,base);
 stroke60(trim,1.05,mx-(Y-my)*.13,my+(X-mx)*.13,mx+(Y-my)*.13,my-(X-mx)*.13);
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
   c.save();c.rotate(j*(.105+.1*q));shape60(j%2?'#e1ffff':'#87baf4','M0 0L23 -2.8L25 0L23 2.8Z','#374777',.47);
   stroke60('#365fa4',1,18,-2,18,2);stroke60('#fff',.8,20,0,26+q*5,0);c.restore()
  }return
 }
 if(k===8){
  const length=15+q*34;
  for(let i=0;i<length;i+=4)skyRing(i,Math.sin(i*.14+t*.12)*2,2.9,1.4,'#c5b8e7',1);
  c.translate(length,0);shape60('#dacaf5','M-3 -5Q16 -13 17 10L10 3L4 0L-3 0Z');stroke60(a,1.5,3,-4,11,-3,15,3);return
 }
 if(k===6)return demonEdge(p.awake||p.boost&&p.a,q,p.charge>=25&&p.a==='art6');
 if(k===5){
  const heavy=p.a?p.bladeForm===2:p.awake&&p.school===2;
  c.save();if(heavy)c.scale(1.24,1.6);
  shape60('#fffbea','M4 -2Q33 -1 55 -9L50 -4Q28 3 4 1Z','#152136',1);
  stroke60(a,1.5,5,-1,27,-2,51,-7);
  stroke60('#182237',4,-12,0,5,0);stroke60('#f6bc61',2,3,-5,3,5);
  for(let i=0;i<4;i++)stroke60(a,1,-10+3*i,-1,-9+3*i,1);c.restore();return
 }
 const L=[17,39,0,0,26,46,49][k],w=k===6?5.5:1.9;
 c.save();c.scale(L/40,w/2);shape60('#e5eafa','M3 -2L31 -2L43 -5L37 0L28 2L3 2Z',celInk,.86);
 shape60(a,'M3 -1.6L33 -1.6L41 -4L29 0L3 0Z',null);
 stroke60('#fff',.7,5,1,30,.8,38,-2);c.restore();
 stroke60(celInk,3,-7,0,5,0);stroke60(gold60,1.7,4,-4,4,4);stroke60(a,1.6,-8,0,-5,0)
}
function celActor(p,t,ghost,alt){
 const k=p.kind,[fur,shade,hair,base,light,width,rest,tilt,stride,tail]=display.wash?washClothes(k,ghost):designs[k],a=p.a||'',m=activeMove(p);
 const school=k===5?(p.a?p.bladeForm:p.awake&&p.school):0;
 const accent=school===2?'#ffad4c':school===1?'#65fff1':alt?'#eab14b':display.wash?mineral[k]:scar[k],trim=school?accent:p.awake?'#fff8ab':accent,beat=strikePose(p,m),cast=skillMotion(p,m);
 const f=m?p.f-m[0]:0,run=p.walk||p.dash,air=!p.ground,guard=p.hold||p.block,hurt=p.stun||p.wasHit;
 const phase=t*(.105+k*.004)+k,cycle=p.runFrame*rad/16,pace=run?Math.sin(cycle):0;
 const smooth=u=>u*u*(3-2*u);
 const q=m?smooth(cap((f+3)/4,0,1))*smooth(cap(1-(f-m[1])/Math.max(1,m[2]),0,1)):0;
 const wind=m?Math.sin(Math.PI*cap(p.f/Math.max(m[0],1),0,1)):0;
 const shift=beat||cast,reach=shift?shift.x:0;
 const oni=k===6&&ironCuts[a],haul=oni&&f<=0?smooth(cap(p.f/Math.max(1,m[0]-3),0,1)):0;
 const ironAngle=oni&&a==='extra'?-1.9+2.93*q:oni?-.42+haul*(oni[0]+.42)*(1-q)+q* (oni[1]+.42):-.42;
 const frost=k===7&&fanSteps[a];
 const monk=k===9&&monkForms[a];
 const slot=strikeSlot[a],fist=slot>=5?aerialPose(p,m,slot,tilt):a==='low'?lowPose(p,m,tilt):a==='shot'?rangePose(p,m,tilt):beat&&fistPose(p,m,beat,tilt),form=fist?null:form654(p,m);
 const rig=rig11(p,m,t,cycle,air,run,hurt||guard||p.down||p.toss),R=rig.R;
 const lean0=fist?fist.lean:(form?.lean||0)+(oni?oni[2]*q-13*haul*(1-q):frost?frost[0]*q-wind*8:monk?monk[0]*q-10*wind:hurt?-8:guard?-3:p.dash?15:run?9:tilt+reach*.58-4*wind);
 const lean=cap(lean0+rig.turn+(p.awake?[9,-5,7,11,5,-8,-4,-6,10,2][k]*(1-q):0)+(k===5&&!a?(school===1?13:school===2?-6:4):0),-32,40),hip=lean*.24+rig.push;
 const sheathe=k===5&&(a==='art5'||a==='down5')&&f<=0;
 const y0=fist?-24+rest+fist.hip:(form?.y||0)+(oni?oni[3]*q+haul*5*(1-q):0)+(frost?frost[1]*q+wind*3:0)+(monk?monk[1]*q+4*wind:0)+(sheathe?5:0)-24+rest+(air?-3:run?Math.abs(pace)*3:Math.sin(phase)*1.1)+(shift?.y||0)*.55+(p.landing?3:0);
 const y=cap(y0+rig.lift,-39,-10);
 const gust=rig.wave*9+rig.snap*5+lean*.6+Math.sin(phase)*3+q*6;
 c.save();c.translate(p.x,p.y);c.scale(p.d,1);c.lineCap='round';c.lineJoin='round';
 if(ghost)c.globalAlpha*=display.wash?.38:.25;if(p.veil)c.globalAlpha*=.56;
 if(p.wasHit&&p.stun&&p.recoilRank&&!p.down&&!p.toss){const h=cap(p.wasHit/10,0,1);c.rotate(p.recoilDir*(.08+.048*p.recoilRank)*h*h)}
 if(p.down||!p.life){c.translate(20,-9);c.rotate(-1.5)}
 else if(p.toss){c.translate(0,-28);c.rotate(p.toss*.55)}
 if(display.effects&&a==='duo'&&m&&f>0&&f<=m[1]){
   const r=bonds[p.bond][3];skyRing(r*.45,-28,r*.55,28,trim,3)
 }
 // Local torso centre, after the facing transform. Keep weapon and ground effects independent.
 const chestX=hip+9*R[7]*Math.sin(lean*.024);
 const chestY=y-9*R[7]*Math.cos(lean*.024);
 if(!ghost&&display.effects)soulPulse(p,t);
 if((p.awake||p.boost&&a)&&!ghost)soulMantle(p,t,q,chestX,chestY);
 if(p.awake&&display.effects){glow(chestX,chestY,58,accent+'99');skySeal(chestX,chestY,36,t*.048,accent,8)}
 const path69=crimsonNames[k]&&(a?p.aspect:p.awake&&p.school);
 if(path69&&!ghost&&display.effects){
   c.save();c.translate(chestX,chestY);
   if(k===2){
     if(path69===1){
       for(const d of [-1,1])for(let j=0;j<5;j++){
         const x=22+j*5,h=32+12*Math.sin(t*.17+j*2)+q*18;
         c.save();c.scale(d,1);c.translate(x,21-j*5);
         poly('#c22a1bd4',-7,7,-3,-h*.6,3,-h,7,-h-13,6,-12,12,-21,7,6);
         poly('#ffad2c',-4,5,0,-h*.62,2,-h,5,2);
         stroke60('#fff291',1.6,0,0,2,-h*.52);c.restore()
       }
     }else{
       for(let j=0;j<8;j++){
         c.save();c.rotate(j*rad/8+.08*Math.sin(t*.08));
         poly('#341e29',-16,-39,-10,-52,9,-52,16,-39,10,-31,-10,-31);
         stroke60('#ff7331',2,-15,-39,-10,-51,9,-51,15,-39);
         stroke60('#ffbb55',1,-5,-50,3,-43,-2,-36);c.restore()
       }
     }
   }else if(k===3){
     const col=path69===2?'#e4a3ff':'#62eeff';
     if(path69===1)skyRing(0,0,44,44,col,1.5);
     for(let j=0;j<(path69===2?4:6);j++){
       c.save();c.rotate(j*rad/(path69===2?4:6)+t*(path69===2?.058:.018));
       const r=36+Math.sin(j*7+t*.38)*5;
       stroke60('#622de5',4,-14,-r,2,-r-17,-2,-r-6,15,-r-18);
       stroke60(col,1.6,-14,-r,2,-r-17,-2,-r-6,15,-r-18);
       if(path69===2)poly('#c768ffbb',-32,-28,10,-59,26,-54,2,-51);
       c.restore()
     }
   }else if(k===0){
     for(const d of [-1,1])for(let j=0;j<4;j++){
       c.save();c.globalAlpha*=d>0?.44:.86;c.scale(d,1);
       const a=path69===2?j*.47+t*.025:.28+j*.31+Math.sin(t*.11)*.1;
       c.rotate(a);c.translate(path69===2?44+q*14:17+j*4,-11);
       poly('#220f2d',-8,17,0,-16,13,-40-j*2,10,-5,5,8);
       poly(path69===2?'#bd92fc':'#ff664a',-5,14,4,-11,13,-40-j*2,7,-7);
       stroke60('#ffdbaf',1,0,6,9,-23);c.restore()
     }
   }else if(k===1){
     if(path69===2){
       for(let j=0;j<6;j++){
         c.save();c.rotate(t*.022+j*rad/6);
         poly('#214872',-12,-34,-8,-54,0,-63,8,-54,12,-34,0,-27);
         poly('#9ffbff',-10,-35,0,-60,0,-29);
         stroke60('#edffff',1,-10,-35,0,-60,10,-35,0,-29,-10,-35);c.restore()
       }
     }else for(const d of [-1,1]){
       c.save();c.scale(d,1);
       const h=16*Math.sin(t*.085);
       c.beginPath();c.moveTo(0,-14);c.bezierCurveTo(55,-68+h,69,16-h,26,24);c.quadraticCurveTo(46,5,68,20+h);c.quadraticCurveTo(48,10,21,32);c.bezierCurveTo(68,5-h,48,-46+h,0,0);
       c.fillStyle='#79dffbd9';c.fill();c.strokeStyle='#fffad7';c.lineWidth=1;c.stroke();c.restore()
     }
   }else if(k===7){
     if(path69===2){
       for(let j=0;j<6;j++){
         c.save();c.rotate(j*rad/6+t*.017);
         const r=39+5*Math.cos(t*.09)+q*10;
         poly('#376ed9',0,-r-20,7,-r,0,-r+10,-7,-r);
         poly('#acffff',0,-r-20,0,-r+9,-6,-r);
         stroke60('#ffffff',1,0,-r-18,5,-r,0,-r+9);c.restore()
       }
     }else{
       for(let j=-3;j<=3;j++)iceSpear(0,5,6,63-6*Math.abs(j)+q*9,j*.38);
       snowStar(0,0,44,t*.025)
     }
   }else if(k===8){
     const shade=path69===2;
     for(let j=0;j<(shade?4:3);j++){
       c.save();c.rotate(t*(shade?.063:-.029)+j*rad/(shade?4:3));
       if(shade){
         poly('#3e176a',-27,-31,3,-53,30,-37,4,-41);
         poly('#e0abff',-27,-31,3,-53,30,-37,3,-48);
         stroke60('#fff6fe',1,-25,-32,3,-52,24,-40)
       }else{
         c.beginPath();c.arc(0,0,37+4*q,-2,-.35);c.strokeStyle='#8cec6199';c.lineWidth=3;c.stroke();
         for(let i=0;i<5;i++){
           const u=-.35-i*.22,r=37+Math.sin(t*.09+i)*4+q*4;
           dot(r*Math.cos(u),r*Math.sin(u),4-i*.6,i?'#87e65b':'#edffbd')
         }
       }
       c.restore()
     }
   }else if(k===4&&path69===2){
     for(let j=0;j<6;j++){
       c.save();c.rotate(j*rad/6+t*.041);c.translate(37+12*q,0);
       poly('#520e48',-5,-9,5,-8,2,13,-6,23,-2,5);
       poly('#ff89bd',-3,-8,3,-7,1,11,-5,21,0,5);
       stroke60('#fff5c5',1,3,-7,1,11,-5,21);c.restore()
     }
   }else if(k===6&&path69===2){
     skyRing(0,0,41,41,'#ffce63',2);skyRing(0,0,38,38,'#fff4ba',.7);
     for(let j=0;j<8;j++){
       c.rotate(rad/8);poly('#482916',-6,-36,0,-51,6,-36,0,-30);
       poly(j<p.plates?'#fffbd8':'#e5aa45',-4,-36,0,-48,4,-36,0,-32)
     }
   }else if(k===6){
     for(const d of [-1,1]){
       c.save();c.scale(d,1);c.rotate(Math.sin(t*.1)*.07);
       poly('#741522',7,-4,30,-28,37,-52,44,-22,31,2,15,9);
       poly('#ff662a',10,-3,35,-28,37,-48,40,-22,28,1);
       stroke60('#ffe090',2,12,-3,32,-21,37,-43);c.restore()
     }
   }else if(k===9){
     const sun=path69===1;
     for(let j=0;j<(sun?8:12);j++){
       c.save();c.rotate(j*rad/(sun?8:12)+t*(sun?.026:-.014));
       if(sun){
         poly('#ab3519',-9,-37,0,-63-11*q,9,-37,0,-30);
         poly('#ffba34',-4,-38,0,-57-11*q,5,-38,0,-33)
       }else mudra(0,-50-13*q,.38,0);
       c.restore()
     }
   }else skyRing(0,-6,44+q*8,35,'#ff3267',2);
   c.restore()
 }
 if(k===6&&!ghost)ironDance(p,t,m,f,q,oni,chestX,chestY);
 if(k===7&&!ghost)winterDance(p,t,q,f,m,frost,chestX,chestY);
 if(k===2&&a==='palm'&&!ghost&&display.effects&&p.f===4){
   const hot=p.charge>=20;
   skyRing(chestX,chestY,24+p.charge*.6,24+p.charge*.6,hot?'#fff6a8':'#fd6433',2);
   glow(chestX+9,chestY,33,hot?'#ffbd2fa8':'#ff472a66')
 }
 if((k===2||k===3)&&!ghost&&display.effects&&m&&q>.12&&(/^j[1-5]$/.test(a)||p.elementStep&&a==='rush')){
   c.save();c.globalAlpha*=q;
   const r=m[5]*q;
   if(k===2){
     const h=a==='j5'?-9:-31;
     skyRing(r*.65,h,17*q,22*q,'#ffe288',2);
     for(let j=0;j<6;j++){
       const y=h+(j-3)*5;
       poly(j%2?'#ff5523':'#ffbd3d',r,y,4,y-5,12+j*2,y+3)
     }
   }else for(let j=-1;j<=1;j++){
     const y=-31+j*11;
     stroke60('#6330cd',4,0,y,r*.42,y-13,r*.56,y+3,r,y-19);
     stroke60('#b8ffff',1.7,0,y,r*.42,y-13,r*.56,y+3,r,y-19)
   }
   c.restore()
 }
 if(k<2&&!ghost&&display.effects&&m&&q>.12&&/^j[1-5]$/.test(a)){
   c.save();c.globalAlpha*=q*.82;
   const n=+a[1]-1,side=n%2?1:-1;
   if(k===0)for(let i=-1;i<=1;i++){
     const y=-31+i*7;
     poly(i?'#ff7654':'#fff1c9',14,y+side*19,m[5]*.62,y-4,m[5]+3,y-side*25,m[5]*.63,y+1)
   }else{
     c.beginPath();c.moveTo(3,-28);c.bezierCurveTo(31,-31-side*30,64,-22+side*36,m[5]+12,-34-side*14);
     c.lineWidth=7;c.strokeStyle='#81eaff';c.stroke();c.lineWidth=1.5;c.strokeStyle='#fff';c.stroke()
   }
   c.restore()
 }
 if(k===9&&!ghost)kingAura(p,t,q,wind,f,m,chestX,chestY);
 if(!ghost&&m){
  comboStroke(p,m,slot);
  if(beat&&(monk||frost))strikeTrail(p,m,beat);
  if(a==='low')lowArt(p,m);else if(!monk&&!frost&&!oni){strikeTrail(p,m,beat);branchArt(p,m);skillArt(p,m,cast)}
  if(display.effects&&p.f===4&&p.charge&&a===openers[k])skyRing(0,-28,36-p.charge*.52,31,trim,2);
  if(display.effects&&f>0&&f<=m[1]+2&&!beat&&!finishers.includes(a)&&a!=='shot'&&a!=='low'&&a!=='lift'){
   const r=Math.min(m[5],160);
   if(a==='grab')skyRing(r*.68,-29,r*.6,17,accent,2);
   else if(k===9&&monk){glow(18,-31,32,'#ffcf6877')}
   else if(r&&!characterSkill(a)&&![4,5,6,7].includes(k)&&!a.startsWith('scroll'))strokeArc(5,-56,r*.95,-49,r,-15,accent,3);
   if(k<4&&a.startsWith('scroll')&&p.scroll<4)school60(p,phase,f,r);
  }
 }
 // 尾根固定于骨盆，末端延迟摆动。
 if(!ghost&&display.effects&&m&&f>=0&&f<6&&p.ground&&rig.snap>.1){
   stamp659(comboAtlas,k,f,-12+hip,-5,46+R[1]*2,13+R[4],-.08,.55*rig.snap)
 }
 c.save();c.translate(hip,0);
 for(const [color,w] of [[celInk,5.8],[shade,4.3],[fur,2.4]]){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(0,y);
  c.bezierCurveTo(-16,y+23,-tail-8,y+6-gust,-tail,y-8+Math.sin(phase-1)*8-gust+rig.wave*8);c.stroke()
 }
 c.restore();
 const kick=(k===3&&beat)||['dive','heel','wheel','low'].includes(a);
 for(const d of [-1,1]){
  const extend=kick&&d===1?q:0;
  let x=d*([13,8,12,14,10,15,12,7,14,13][k]*width+(form?.step||0)+pace*stride+q*(k===5?10:k===6?13:5)+p.dash*1.1)+extend*23;
  let Y= -3-(form?.foot(d)||0)-(air?d===1?6:13:run?Math.max(0,Math.cos(cycle)*d)*10:0)-extend*(a==='low'?3:beat? [14,25,38,31,15][beat.i]:17);
  if(fist)[x,Y]=fist.foot(d,x,Y);
  if(rig.walk)Y-=Math.max(0,d*Math.cos(cycle))*R[9];
  if(air&&!m){x+=d*R[9]*.65;Y-=d<0?R[9]*.7:1}
  if(k===9&&a==='j5'&&d===1){
   const x1=hip+11+27*q,y1=y-6-8*q,x2=x1+5+33*q,y2=y1+15-23*q;
   stroke60(celInk,12,hip,y,x1,y1,x2,y2);
   stroke60(base,9,hip,y,x1,y1,x2,y2);
   stroke60(trim,2,hip,y-4,x1,y1-4,x2,y2-4);
   stroke60(celInk,7,x2,y2+4,x2+3,y2-5);continue
  }
  if(k===9&&a==='j4'&&d===1){
   const knee=24*q+8,ky=-14-22*q;
   stroke60(celInk,10,hip,y,knee,ky,knee-8,ky+14);
   stroke60(base,7,hip,y,knee,ky,knee-8,ky+14);
   stroke60(trim,2,knee-5,ky,knee+2,ky+1);continue
  }
  link60(hip,y,x,Y,6*width,base,d===1?light:'#43354b',trim,7);
  stroke60(celInk,5,x-1,Y,x+5,Y+.3);stroke60('#eee0c1',.8,x-2,Y+2,x+7,Y+2)
 }
 c.translate(hip,y);c.rotate(lean*.024);c.scale(1,R[7]);
 c.save();c.rotate(-rig.turn*.021);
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
 if(k===5){
  const wave=Math.sin(t*.13)*3;
  shape60('#14263e','M-3 -15L-19 -23L-35 -17L-22 -13L-47 -3L-21 -5L-31 7L-5 0Z');
  stroke60(accent,1.3,-9,-16,-26,-10,-43,-4+wave);
  if(school===1){
   for(let r=0;r<3;r++)stroke60(r===1?'#efffff':'#44dcca',2.3,-7,-15,-26,-22+wave+r*5,-58-r*5,-13-r*6+wave);
  }else if(school===2){
   for(let r=0;r<3;r++)shape60('#42221e','M-4 '+(-18+r*6)+'l-22 -9l4 9l14 6Z',accent,1);
   stroke60('#ffcf78',2,-5,-19,-21,-40,-16,-21)
  }
  stroke60(celInk,4,4,-3,-32,-14);stroke60('#445679',2,4,-3,-32,-14);stroke60(gold60,3,-32,-14,-30,-13)}
 if(k===6){
  shape60('#711931','M-6 -17Q-22 -14 -27 15L-23 12L-24 17L-10 14L1 -3Z');
  stroke60(gold60,.8,-12,-10,-20,11,-24,14)
 }
 c.restore();
 const queen=k===4&&(p.awake||p.boost&&a);
 if(queen&&path69!==2)crimsonWings(t,q,hurt);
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
   if(oni){
     const angleLocal=ironAngle-lean*.024,reach=13+q*14;
     dx=6+Math.cos(angleLocal)*(reach+(d<0?-10:0));
     dy=-14+Math.sin(angleLocal)*(reach+(d<0?-10:0));
     if(a==='shot')dy-=q*p.lane*14
   }
   if(frost){
    const sweep=frost[2]+(a==='shot'?-p.lane*.72:0);
    angle=sweep+frost[3]*(1-q);
    const turn=d>0?angle:angle+Math.PI+.38;
    dx=d*10+(Math.cos(turn)*(d>0?29:21)-d*10)*q-wind*d*12;
    dy=-12+Math.sin(turn)*q*24-wind*11
   }
   if(monk){
    const n=d===1?2:4;
    dx=(1-q)*(d*12-wind*15)+monk[n]*q;
    dy=(1-q)*(-12-wind*13)+monk[n+1]*q;
    if(a==='second'&&p.hit){const v=cap(f/10,0,1)*Math.PI;dx=24*Math.cos(v);dy=-16-26*Math.sin(v)}
    if(a==='shot')dy-=p.lane*q*18;
    angle=Math.atan2(dy+14,dx)
   }
   if(air&&!a){dx-=8;dy-=d*4}
   if(p.dash){dx-=14;dy-=3}
   if(sheathe){dx=d>0?8:2;dy=-5}
   if(k===5&&p.cut&&f>0){angle=p.cut.row===1?-.35-1.45*q:p.cut.row===2?.78-q*.65:(school===2?[.32,-1.25,-1.45+q*2.16]:[-.09,-.69,.78])[p.cut.stage];dx=d>0?17+13*q:-13;dy=-10+q*angle*15}
   if(fist)[dx,dy]=fist.wrist(d,dx,dy);
   if(form)[dx,dy,angle]=form.arm(d,dx,dy,angle);
   if(k===5&&sheathe){dx=d>0?-7:-14;dy=-4-Math.min(5,p.charge*.15);angle=2.93}
   if(k===5&&school===2&&d<0&&p.cut){dx=6;dy=-12}
   if(p.nine&&p.nine.a===a&&(k===4||k===6)){
     const {row:r,stage:s}=p.nine;
     if(k===4){
       const arc=d*(s===1?-1:1);
       dx+=arc*(14*q-7*wind);dy+=arc*9*q+(r===1?(s===2?15:-21)*q:r===2?9:0);
       angle+=arc*(1.3*q-.9*wind)+(r===1?(s===2?1:-1):0)
     }else{
       dx+=q*[8,12,16][s]-wind*10;
       dy+=r===1&&s<2?-22*q:r===2||s===2?19*q-17*wind:-8*wind;
       angle+=r===1&&s<2?1-2.3*q:r===2||s===2?2.1*q-1.3*wind:.74*q-.54*wind
     }
   }
   if((k===4||k===6)&&/^j[1-5]$/.test(a)){
     const n=+a[1]-1,swing=(n%2?-1:1)*d;
     if(k===4){
       dx+=swing*(q*9-wind*6);dy+=swing*[7,11,-13,9,-8][n]*q;
       angle+=swing*(q*(path69===2?1.12:.68)-wind*.86)
     }else{
       dx+=q*[5,3,9,4,11][n]-wind*7;
       dy-=wind*(n===4?19:9);angle+=q*[.31,-.55,.38,-.74,.91][n]-wind*.67
     }
   }
   if((k===2||k===3)&&p.nine?.a===a){
     const {row:r,stage:s}=p.nine;
     const beat=!r&&s===1&&k===2?Math.sin(f*.82)*d:0;
     dx+=beat*15+q*(k===2?15:12)-wind*9;
     dy+=(r===1?-25:r===2?19:-6)*q+d*beat*5;
     angle+=q*(r===1?-1.38:r===2?1.1:d*.41)-wind*.56
   }
   if(k<2&&p.nine?.a===a){
     const {row:r,stage:s}=p.nine;
     dx+=(k?17:12)*q-8*wind;
     dy+=(r===1?-22:r===2?12:-5)*q+d*(s===1?10:5);
     angle+=(k?.75:1.2)*(q-wind)*d+(r===1?-1.1:r===2?.6:0)*q
   }
   if(k===9&&p.nine?.a===a){
     const {row:r,stage:s}=p.nine,cycle=Math.sin(f*.78)*d;
     dx+=s===1&&!r?cycle*16:12*q-8*wind;
     dy+=r===1?(s===2?20*q-21*wind:-24*q):r===2?(s===2?21*q-15*wind:s===1?-17*q:4*q):cycle*4;
     angle+=r===1?-1.4*q:r===2?.8*q:d*wind
   }
   if(p.nine&&a===p.nine.a&&(k===7||k===8)){
     const {row:r,stage:s}=p.nine;
     dx+=q*(k===7?12:16)-wind*9;
     dy+=(r===1?-19:r===2?15:-3)*q+(k===8?d*9:0);
     angle+=(r===1?-1.24:r===2?.84:.22)*q+(k===7?d*.65:d*1.16)*(q-wind)+s*.12
   }
   if((k===7||k===8)&&/^j[1-5]$/.test(a)){
     const n=+a[1]-1;
     if(k===7){
       angle+=d*([.62,-.94,-1.12,1.25,.83][n]*q-wind*.33);
       dy+=q*[2,-6,-15,4,-9][n];dx+=d*7*q
     }else{
       const hand=(n%2?1:-1)*d;
       angle+=hand*(q*1.14-wind*.62);dx+=hand*q*10;dy+=hand*q*[5,-12,7,11,-7][n]
     }
   }
   if((k===2||k===3)&&/^j[1-5]$/.test(a)){
     const n=+a[1]-1,hand=(n%2?-1:1)*d;
     if(k===2){dx+=hand*(q*14-wind*10);dy+=q*[-4,3,-9,-18,16][n]-wind*6;angle+=hand*(q*.77-wind*.52)}
     else{dx+=d*q*[9,13,6,8,12][n];dy+=hand*q*[7,-4,-16,18,-15][n];angle+=hand*(1.21*q-.42*wind)}
   }
   if(k<2&&/^j[1-5]$/.test(a)){
     const n=+a[1]-1;
     dx+=q*(k?[6,10,3,12,10]:[9,-4,7,6,11])[n]*d;
     dy+=q*(k?[-3,-14,6,-12,-6]:[-2,6,-9,-16,5])[n]*d;
     angle+=d*(q*(k?[.7,-1,.64,-.9,.72]:[-1,.83,-.68,1.12,-.84])[n]-wind*.27)
   }
   const active=lead||oni||monk;
   const sx=d*6*R[5]+(active?rig.snap*3:0)+rig.twist*d*.6;
   const sy=-14-(active?rig.coil*3:0)+rig.settle*d*3;
   if(m&&!sheathe){
    dx+=(active?-1:1)*rig.coil*R[1]+rig.settle*5;
    dy-=(active?1:-.65)*R[2]*rig.coil+rig.settle*R[2]*d;
    if(k===4)dy+=d*rig.snap*6;
    if(k===7)dx-=d*rig.settle*13;
    if(k===9&&!lead)dx+=rig.coil*11
   }else if(rig.walk){dy+=d*Math.cos(cycle)*R[9]*.35;dx-=d*pace*4}
   if(!hurt&&!guard&&a){dx+=q*(dx>=sx?1:-1)*(p.awake?8:4);dy-=wind*3}
   const limit=Math.min(1,(34+R[5]*3+(p.awake?5:0))/Math.max(.01,Math.hypot(dx-sx,dy-sy)));
   dx=sx+(dx-sx)*limit;dy=sy+(dy-sy)*limit;
   if(k===9&&a==='j3'&&d===1&&q>.15){
     const ex=sx+24*q,ey=sy-8*q;
     stroke60(celInk,10,sx,sy,ex,ey,dx,dy);
     stroke60(base,7,sx,sy,ex,ey,dx,dy);
     stroke60(trim,2,ex-3,ey-3,ex+2,ey,ex-2,ey+4)
   }else link60(sx,sy,dx,dy,(k===7||k===1?8:5)*width,base,light,trim,d>0?-7:-4);
   oval60(dx,dy,3.3,3.2,celInk);oval60(dx,dy,2.6,2.6,fur);
   if(lead){
    c.save();c.translate(dx,dy);
    const ready=[.63,-.78,0,0,d<0?2.8:.69,2.89,-1.06,-.21,.46,0][k];
    const follow=m?Math.sin(cap((f-m[1])/8,0,1)*Math.PI)*.27:0;
    if(fist){const drawAngle=d<0?Math.PI-fist.angle:fist.angle;c.rotate(ready+(drawAngle-ready)*Math.max(q,wind*.74)-lean*.024*q)}
    else c.rotate(oni?ironAngle-lean*.024:ready+(angle-ready)*q-wind*.7+follow+(guard?-1.25:0)+.055*Math.sin(phase));
    if(!oni)c.rotate(R[3]*(rig.coil-rig.settle)*d);
    if(p.awake)c.scale(1.15+q*.09,1.1);
    if(k===7)c.scale(1+.35*q,1+.24*q);if(queen)c.scale(1.48,1.35);if(!ghost&&!sheathe)InkFX.weapon(p,d,q);if(!sheathe)weapon60(k,trim,t,p,q,d);c.restore()
   }
 };
 arm(-1);if(display.wash)robe(k,gust,accent);
 c.save();c.scale(width*R[5],1);
 if([1,4,5,7,8,9].includes(k)){
  shape60(base,'M-7 -3L-15 18L-6 14L-4 19L2 6L10 15L13 12L6 -3Z');
  shape60(light,'M-7 -2L-12 15L-5 11L-1 0L10 12L5 -3Z',null)
 }
 shape60(base,'M-8 -16L-3 -19L5 -19L9 -15L5 -4L8 3L-7 3L-6 -5Z');
 shape60(light,'M-6 -17L5 -16L6 -10L2 -3L-4 -7Z',null);
 shape60(k===9?'#fff2cb':trim,'M-7 -16L-4 -18L7 -6L4 -5Z',null);
 stroke60(gold60,1,6,-15,-2,-4);stroke60(celInk,5,-7,-2,7,-2);stroke60(trim,2.6,-7,-2,7,-2);oval60(2,-2,2,2,gold60);
 if(k===6||k===2)for(let j=0;j<(k===6?p.plates:3);j++){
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
 if(k===6)for(let j=0;j<p.plates;j++){stroke60(celInk,3,-7,-10+j*4,6,-10+j*4);stroke60(gold60,.72,-6,-9+j*4,5,-9+j*4)}
 if(k===9)for(let j=-5;j<=5;j++){oval60(j*1.42,-9-j*j*.32,2,2,celInk);oval60(j*1.42,-9-j*j*.32,1.52,1.52,j%3?'#9b5039':gold60)}
 if(p.awake){shape60('#1c2339','M-11 -16L0 -9L10 -17L6 -6L0 -2L-8 -8Z',soulInk[k],1.2);oval60(0,-7,2,3,'#ffefb1')}
 c.restore();
 c.save();c.translate(1+rig.snap*1.5,-25-rig.wave);c.scale(R[6],1/R[7]);c.rotate(-lean*.015+(hurt?-.4:wind*.14));face60(k,trim,hurt?'hurt':guard?'guard':q>.5?'attack':'idle',t,gust);if(p.awake){
    shape60(p.school===2?'#492339':'#132441',crowns[k],soulInk[k],1.3);
    poly('#fff4b0',0,-15,3,-11,0,-7,-3,-11)
  }c.restore();
 if(k===6){
  for(let j=0;j<p.plates;j++){
   c.save();c.translate(-11,-17+5*j);c.rotate(-.24);
   shape60('#6a1724','M-10 -3L1 -5L7 0L3 4L-13 4Z','#201725',1.4);
   stroke60('#ffc468',1,-11,3,4,3);oval60(-4,0,1,1,gold60);c.restore()
  }
  if(!p.plates)stroke60('#ff6f3a',1.6,-7,-14,1,-9,-2,-7,6,-3)
 }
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

// 躯干倾角、重心、左右手终点。膝击和过肩摔在骨架中单独解算。
const monkForms={
 j1:[15,2,41,-19,-4,-11],j2:[22,3,8,-19,43,-24],j3:[27,5,14,-29,22,-9],
 j4:[-12,-5,18,-10,7,-29],j5:[-21,0,17,-22,-14,-7],rush:[30,3,37,-20,-12,-6],shot:[9,3,34,-21,24,-11],
 lift:[-10,-6,13,-46,-13,-3],low:[21,11,28,-5,-23,-17],art9:[23,4,20,-24,-20,-7],
 second:[4,2,32,-16,26,-20],extra:[26,6,26,-2,20,3],up9:[-3,-5,30,-31,-30,-31],
 down9:[0,6,10,-26,7,-16],sky9:[-4,0,14,-24,13,-12]
};
function mudra(x,y,z,a){
 c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);
 shape60('#6e301d','M-8 18Q-15 4 -12 -9L-11 -19Q-9 -22 -7 -19L-6 -6L-6 -24Q-3 -28 -1 -24L0 -7L0 -28Q3 -32 5 -27L5 -6L7 -22Q10 -25 12 -20L11 1Q21 -13 22 -5Q14 7 10 17Z','#ffe29a',1.6);
 shape60('#f1a036','M-7 15Q-14 -4 -6 -4L9 -4L6 5L15 -2L6 15Z',null);
 skyRing(0,5,6,6,'#fff6c1',1.2);stroke60('#fff6c1',1.5,-3,5,0,1,3,5,0,9,-3,5);
 stroke60('#fff2aa',3,-9,17,10,17);c.restore()
}
function palmMark(e){
 const quake=e.heroField==='quakePalm',v=Math.min(1,e.age/e.wait),[x,y,w,h]=palmBox(e);
 c.save();c.translate(x+w/2,y+h/2);
 skyRing(0,0,w/2,h/2,'#6b281a',3);skyRing(0,0,w/2,h/2,'#ffdd81',1);
 skyRing(0,0,w*.5*(1-v),h*.5*(1-v),'#fff6c3',2);
 if(!quake)mudra(0,-42*(1-v),v*1.35,Math.PI);
 else for(let j=-3;j<=3;j++)stroke60('#ffca5f',2,j*11,10,j*11+4,10-v*22);
 c.restore()
}
function kingAura(p,t,q,wind,f,m,chestX,chestY){
 const ult=p.a==='sky9',awake=p.awake||p.boost&&p.a,lit=p.meter===6;
 const gold='#ffcf68',ivory='#fff3bf',ink='#242033';
 if(p.a==='down9'&&p.channel)skyRing(3,-30,26,38,p.f<=7?ivory:gold,3);
 if(!display.effects)return;
 c.save();
 if(p.vault&&p.a==='rush'){
   for(let i=0;i<4;i++){
     const u=(t*8+i*26)%104;
     skyRing(-u,-30,5+u*.07,22+u*.12,i%2?gold:ivory,1.6,-.18);
     stroke60(gold,1,-u,-10-i*12,-u-29,-12-i*12)
   }
   mudra(42,-32,.68,1.42)
 }
 if(awake||ult){
  c.save();c.translate(chestX,chestY-49+3*Math.sin(t*.09));c.scale(ult?1.22:1,ult?1.22:1);
  c.globalAlpha*=ult?.92:.77;
  glow(0,-12,95,'#ffac3666');
  for(const r of [52,57,78])skyRing(0,-10,r,r,r===57?ivory:gold,1);
  for(let i=0;i<24;i++){
   c.save();c.translate(0,-10);c.rotate(i*rad/24+t*.009);
   shape60(i%2?'#ae4b2266':'#ffcf6844','M-6 -58Q-9 -68 0 -84Q9 -68 6 -58L0 -66Z',gold,.8);c.restore()
  }
  if(p.aspect===1||!p.a&&p.school===1){
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      stroke60('#542027',29,16,28,55,41,72,3-21*q);
      stroke60('#e68026',22,16,28,55,41,72,3-21*q);
      c.translate(72,-5-21*q);c.rotate(.25);
      poly('#612124',-16,13,-18,-12,9,-22,20,-12,16,16);
      for(let i=0;i<4;i++)stroke60('#ffce62',7,-12+i*8,-9-i%2*3,-11+i*8,3);
      stroke60('#fff1b6',6,-10,7,7,3);c.restore()
    }
  }else for(const d of [-1,1])for(let j=0;j<4;j++){
   const a=d*(.54+j*.54+.12*Math.sin(t*.07+j)),r=66+q*(14+5*j);
   const x=r*Math.sin(a),y=-r*Math.cos(a)-10;
   stroke60(gold,12,0,29,x*.75,y*.55+17,x,y);
   stroke60(ink,9,0,29,x*.75,y*.55+17,x,y);
   mudra(x,y,.49+.23*q,a)
  }
  shape60(ink,'M-48 50Q-47 14 -17 10L-28 -9L-33 -45L-12 -32Q0 -41 12 -32L33 -45L28 -9L17 10Q47 14 48 50L0 65Z',gold,2);
  for(const d of [-1,1]){
   c.save();c.scale(d,1);
   shape60('#c06827','M4 -12L25 -25L18 -11L9 -7L20 -8L5 4Z',null);
   stroke60(ivory,2.6,6,-11,18,-16);stroke60(gold,1,12,-3,32,-7);
   stroke60(gold,4,17,12,35,32,41,48);
   for(let j=0;j<5;j++)oval60(5+j*5,34-j*j,3,3,j%2?ivory:gold);
   c.restore()
  }
  shape60(gold,'M-6 -25Q-3 -33 0 -45Q12 -29 0 -19Z',ivory);
  stroke60(ivory,2,-6,0,0,4,6,0);c.restore()
 }
 if(lit||p.meter)for(let i=0;i<p.meter;i++){
  const a=i*rad/6+t*.047;
  oval60(chestX+35*Math.cos(a),chestY+35*Math.sin(a),3,3,ink);
  oval60(chestX+35*Math.cos(a),chestY+35*Math.sin(a),2,2,lit?ivory:gold)
 }
 if(p.dash&&awake)for(let i=-3;i<=3;i++)oval60(-33+i*5,-4,4,14,gold,-i*.44);
 if(m&&monkForms[p.a]&&q>.02&&p.a!=='shot'){
  c.globalAlpha*=q;
  if(ult){
   const x=((p.skyAim??p.x)-p.x)*p.d;
   for(let i=-2;i<=2;i++)mudra(x+i*31,-50-Math.abs(i)*22-120*(1-q),i?1:2.1,Math.PI+i*.26)
  }else if(p.a==='extra'||p.a==='low'||p.a==='up9'){
   const r=m[5],back=p.a==='extra'?.65:1;skyRing(r*(1-back)*q/2,-4,r*(1+back)*q/2,14,gold,3);
   for(let i=-6;i<=6;i++){
    const x=i*r/6*q*(i<0?back:1);
    stroke60(ink,3,x*.64,0,x*.8,-4,x,2);
    stroke60(ivory,1,x*.64,0,x*.8,-4,x,2);
    if(i%2)mudra(x,-12-q*(p.a==='up9'?61:12),.65,0);
    for(let h=1;h<=3;h++){
     const a=i*13+h*5,dy=(f+3)*(3+Math.sin(a)*2);
     oval60(x+Math.cos(a)*dy*.43,-dy,1.4,3+h,h===1?ink:ivory,Math.cos(a)*.7)
    }
   }
  }else if(/^j[1-5]$/.test(p.a)){
   const b=+p.a[1],r=m[5]*q;
   if(b===2)skyRing(17,-30,14+q*17,25,gold,3,.28);
   if(b===3)skySeal(29,-51,16*q,t*.05,gold,6);
   if(b===2)mudra(r*.8,-40,.65,1.28);
   if(b===4)skyRing(30,-48,20*q,25*q,ivory,2);
   if(b===5){
     c.beginPath();c.arc(4,-18,74*q,-1.14,.21);c.strokeStyle=gold;c.lineWidth=6;c.stroke();
     stroke60(ivory,2,23,-20,77*q,-46,94*q,-53)
   }
  }else if(p.a!=='second'){
   const rise=p.a==='lift',r=m[5]*q;
   for(let j=-3;j<=3;j++)stroke60(j%2?gold:ivory,j?1.2:3,6,-32+j*2,r*.68,-36+j*4,r,-30+j*6-(rise?50:0));
   mudra(r*.76,rise?-75:-32,awake?1:.68,rise?.35:1.46)
  }
 }
 c.restore()
}

// 霜扇舞谱：重心前倾、身高偏移、扇面落角、起势回转。
const fanSteps={
 j1:[11,1,-.36,1.72],j2:[-9,-3,.19,-2.1],j3:[15,-8,-.94,2.4],
 j4:[-14,4,.51,-3.4],j5:[19,6,-.47,3.8],low:[16,10,.52,-1.6],
 lift:[-12,-6,-1.32,2.2],art7:[22,4,-.45,2.75],second:[-19,-3,-1.18,2.75],
 extra:[-6,-8,-1.58,-3.6],up7:[-8,-5,-1.38,3],down7:[-17,6,.5,-2.1],
 shot:[10,0,-.23,2.4],sky7:[-4,-8,-1.42,3.1],air:[14,-2,.28,-2],air2:[-10,-4,-.55,3],air3:[7,2,.82,-3],dive:[19,4,1.08,-2]
};
function snowStar(x,y,r,a){
 c.save();c.translate(x,y);c.rotate(a);
 c.beginPath();
 for(let j=0;j<6;j++){
  c.rotate(rad/6);c.moveTo(0,0);c.lineTo(0,-r);
  c.moveTo(-r*.24,-r*.8);c.lineTo(0,-r*.53);c.lineTo(r*.24,-r*.8)
 }
 c.strokeStyle='#235998';c.lineWidth=2.6;c.stroke();
 c.strokeStyle='#dcffff';c.lineWidth=1.25;c.stroke();c.restore()
}
function iceSpear(x,y,w,h,a){
 if(h<=0)return;
 c.save();c.translate(x,y);c.rotate(a);c.scale(w,h);
 shape60('#4f83e6d9','M-1 -.17L-.65 -.64L0 -1L.9 -.56L1 0L-.6 0Z',null);
 shape60('#a2faff','M0 -1L-.1 -.31L-1 -.17L-.65 -.64Z',null);
 shape60('#e4fcff','M0 -1L.9 -.56L.3 -.58L-.1 -.31Z',null);
 shape60('#bdabff','M1 0L-.1 -.31L.9 -.56Z',null);c.restore()
}
function winterDance(p,t,q,f,m,pose,cx=0,cy=-32){
 const a=p.a,awake=p.awake||p.boost&&a;
 if(!display.effects)return;
 if(awake){
  c.save();c.translate(cx,cy+32);
  if(p.school!==2)for(const d of [-1,1]){
   for(let j=0;j<5;j++){
    const ang=d*(.72+j*.35+.12*Math.sin(t*.09)+q*.24);
    iceSpear(0,-32,5-j*.43,54-j*5+7*q,ang)
   }
  }
  snowStar(0,-32,35,t*.025);
  for(let i=0;i<9;i++)oval60(Math.cos(t*.06+i*2.1)*44,-(t+i*13)%76,1,3,'#e6ffff',i+t*.05);c.restore()
 }
 for(let j=0;j<p.meter;j++)snowStar(-22+7*Math.sin(t*.08+j),-23-j*13,5,t*.08);
 if(p.dash){
  for(let i=0;i<6;i++)iceSpear(-i*9,1,4,(p.snowStep?27:13)-i*2,-.8);
  if(p.snowStep)snowStar(-40,0,16,t*.12)
 }
 if(!pose||!m||!q||a==='sky7'||a==='shot')return;
 const r=m[5],z=cap((f+2)/4,0,1);
 c.save();c.globalAlpha*=q;
 if(/^j[1-5]$/.test(a)){
  const i=+a[1];
  if(i===2||i===4)skyRing(r*.43,-32,r*.55,11,'#a9f8ff',2,i===2?.36:-.45);
  if(i===3)snowStar(r*.69,-56,16,t*.09);
  if(i===5)for(let j=0;j<5;j++)iceSpear(r*(.36+j*.14),0,6,(55-13*Math.abs(2-j))*z,.2+j*.1)
 }else if(a==='extra'||a==='up7'){
  skyRing(0,-7,r*z,18,'#c1ffff',2);
  for(let i=-6;i<=6;i++){
   const u=i/6;
   iceSpear(u*r*.83,-3,10,Math.max(0,z-.15*Math.abs(u))*(97-26*Math.abs(u)),u*.48)
  }
  snowStar(0,-48,45*z,t*.06)
 }else{
  const rise=a==='lift',low=a==='low',d=pose[3]>0?1:-1;
  const y=low?-12:-34;
  for(let j=0;j<3;j++){
   c.beginPath();c.ellipse(2,y,r*(1-j*.09)*q,rise?76:low?14:34,rise?-.48:0,-1.38,1.38);
   c.strokeStyle=['#48aeff87','#efffff','#b8b3ff'][j];c.lineWidth=[10,2,1][j];c.stroke()
  }
  for(let j=0;j<10;j++){
   const u=j*.23-1.05,dx=r*q*Math.cos(u),dy=y+d*Math.sin(u)*(low?12:32);
   iceSpear(dx-13,dy,2,13,1.57+d*u)
  }
 }
 c.restore()
}
function rimeGlyph(p,t){
 const x=p.x,y=p.y;
 if(p.thaw)glyph('抗冻',x,y-82,'#c6feff',10);
 for(let i=0;i<p.rime;i++)snowStar(x+(i-(p.rime-1)*.5)*12,y-56,5,t*.03);
 if(p.shards&&display.effects){
  const u=1-p.shards/18;
  for(let i=0;i<16;i++){
   const a=i*2.4,r=15+u*(30+i*2);
   iceSpear(x+Math.cos(a)*r,y-34+Math.sin(a)*r+u*u*20,3*(1-u),12*(1-u),a+t*.4)
  }
 }
}
function polarNight(p,x,y,t,q,f,left,width){
 const moonX=x-p.d*94,moonY=y-132;
 c.save();
 const sky=c.createLinearGradient(0,moonY-115,0,y+45);
 sky.addColorStop(0,'#17144e');sky.addColorStop(.62,'#124478bd');sky.addColorStop(1,'#427bac00');
 c.fillStyle=sky;c.fillRect(left,moonY-170,width,360);
 for(let j=0;j<9;j++){
  c.beginPath();c.moveTo(left,moonY-70+j*6);
  c.bezierCurveTo(x-160,moonY+118+j*4,x-40,moonY-170+j*4,left+width,moonY+40+j*3);
  c.lineWidth=6;c.strokeStyle=j<5?'#52ffde52':'#a88eff66';c.stroke()
 }
 glow(moonX,moonY,86,'#89e9ffbf');
 oval60(moonX,moonY,43,43,'#deffff');oval60(moonX+11,moonY-8,38,38,'#253766');
 snowStar(moonX,moonY,33,t*.017);
 for(let j=0;j<54;j++){
   const u=x-330+(j*113+t*.71)%660,v=y+45-(j*49-t*1.2+50000)%335;
   if(j%10===0)snowStar(u,v,6,t*.04+j);
   else oval60(u,v,1,2.8,'#e4fbff',-.6)
 }
 const bloom=f<0?q*.28:cap(.65+f*.09,0,1);
 for(let j=-5;j<=5;j++){
   const h=(194-Math.abs(j)*19)*bloom;
   iceSpear(x+j*17,y+39,17,h,j*.18);
   if(j%2)iceSpear(x+j*36,y-240+q*74,7,55,Math.PI)
 }
 snowStar(x,y,65*bloom,t*.03);skyRing(x,y+34,183*bloom,22,'#adffff',2);
 c.restore()
}

// 鬼铠丸的刀谱。蓄势角、击中角、躯干压进、屈膝量。
const ironCuts={
 j1:[-1.7,-.14,20,4],j2:[1.32,-.35,9,7],j3:[.96,-.92,-9,-6],
 j4:[-2.84,.06,21,5],j5:[-2.31,.29,27,10],low:[-1.2,.28,26,11],
 lift:[.75,-1.14,-15,-4],art6:[-2.54,.21,28,7],second:[1.4,-.84,-12,-6],
 extra:[-2.23,.23,28,9],up6:[.83,-1.24,-12,-8],down6:[-1.8,-.56,8,8],
 shot:[-2.19,-.13,17,4],sky6:[-2.42,.23,25,6],air:[-1.92,.4,17,3],
 air2:[.97,-.46,-6,-2],air3:[-2,.57,22,5],dive:[-1.82,1.13,24,5]
};
function demonEdge(wake,q,hot){
 c.save();c.scale((wake?1.31:1)*(.77+.23*q),wake?1.22:1);
 const heat=wake||hot?'#ffeb87':'#ff6937';
 stroke60('#140f1e',5,-16,0,12,0);
 for(let i=-14;i<=5;i+=4)stroke60('#d5884c',1.6,i,-2,i+2,2);
 shape60('#312133','M6 -8L18 -12L15 -8L37 -10L33 -6L55 -9L66 -17L63 -4L55 5L12 9Z','#170e1d',2);
 shape60('#952638','M10 -5L49 -6L60 -10L49 0L34 2L38 -2L21 2L24 -2L10 4Z',null);
 shape60(heat,'M9 5L23 2L19 5L42 0L40 3L56 -2L65 -14L62 -3L54 5L11 9Z',null);
 stroke60('#fff2c2',1.5,11,9,54,5,62,-3);
 stroke60(heat,1,13,1,32,-4,29,0,47,-4,58,-8);
 shape60('#b94725','M1 -14L10 -8L9 6L3 15L4 4L0 0L5 -4Z',gold60,1);
 oval60(8,0,3,3,'#2a1520');oval60(8,0,1.5,2,heat);c.restore()
}
function oniMask(x,y,s,t,open){
 c.save();c.translate(x,y);c.scale(s,s);
 const ink='#190f20',gold='#ffbd5a',red='#af2830';
 for(const d of [-1,1]){
  c.save();c.scale(d,1);
  shape60('#6d182a','M-1 29L-1 -31L23 -35L44 -18L35 -11L49 -7L34 -1L42 9L22 8L15 28Z',ink,2);
  shape60(ink,'M0 -25L21 -25L29 -15L23 -9L36 2L20 1L13 25L0 31Z',null);
  shape60('#d44624','M5 -23L21 -42L26 -27L19 -18L30 -12L13 -13L4 -5Z',gold,.9);
  shape60(gold,'M14 -19Q38 -28 40 -52Q50 -28 25 -11Z',ink,1.5);
  shape60('#fff5ac','M40 -48Q39 -27 19 -19L32 -31Z',null);
  shape60(red,'M3 -10L20 -15L13 -9L8 -4L20 -6L27 1L10 4Z',null);
  stroke60('#ff771e',4,4,-6,19,-10,26,-14);
  stroke60('#fffac3',1.6,4,-6,19,-10,26,-14);
  shape60('#af1623','M0 2L9 7L22 4L16 21L0 26Z',gold,1);
  shape60(ink,'M0 9L13 10L10 20L0 21Z',null);
  for(let j=0;j<3;j++)poly('#ffe3a4',1+j*4,10,5+j*4,10,2+j*4,15+open*2);
  shape60('#fff3bf','M10 18Q17 10 16 1Q23 10 13 21Z',ink,1);
  for(let i=0;i<3;i++){
   c.save();c.translate(25+i*4,9+i*8);c.rotate(.34);
   shape60('#30172c','M-9 -2L14 -6L31 1L22 7L-8 7Z',red,2);
   stroke60(gold,1,-6,6,23,6,29,2);c.restore()
  }
  c.restore()
 }
 shape60('#ff852d','M0 -40L6 -24L0 -14L-6 -24Z','#ffe4a2',1);
 stroke60('#fff8cc',1,0,-34,0,-19);
 if(open)glow(0,16,12,'#ff511994');c.restore()
}
function ironDance(p,t,m,f,q,pose,cx=0,cy=-33){
 const a=p.a,wake=p.awake||p.boost&&a,hot=a==='art6'&&p.charge>=25;
 if(p.fracture){
  const v=1-p.fracture/22;
  for(let i=0;i<7;i++){
   c.save();c.translate((i%2?1:-1)*(12+(i+3)*10*v),-37-98*v+126*v*v+i*2);c.rotate(i+v*6);
   shape60('#702032','M-6 -3L3 -4L7 0L-4 4Z','#ffb649',1);c.restore()
  }
 }
 if(hot&&f<=0)skyRing(0,-1,40,7,'#ffbc52',2);
 if(!display.effects)return;
 if(wake&&p.school===2&&a!=='sky6'){
   c.save();c.translate(cx,cy);
   for(let j=0;j<3;j++)skyRing(0,0,52+j*6,52+j*6,'#ffcf66',j===1?2:.6);
   for(let j=0;j<12;j++){
     c.rotate(rad/12);
     poly('#773a14',-8,-60,0,-83,8,-60,0,-52);
     poly('#ffca53',-6,-60,0,-79,6,-60,0,-54);
     stroke60('#fff4d8',1.5,0,-75,0,-58)
   }
   c.restore()
 }else if(wake&&a!=='sky6'){
   c.save();c.globalAlpha*=.87;
   glow(-38,-80,81,'#ff320467');
   oniMask(-40+q*14,-89+Math.sin(t*.09)*3,1.05+.18*q,t,q);c.restore()
 }
 if(wake||hot||p.meter===3){
  for(let i=0;i<10;i++){
   const u=(t*1.45+i*17)%82,theta=u*.082+i*2.4;
   const r=33+6*Math.sin(i*1.7),height=cy+41-u;
   c.save();c.globalAlpha*=Math.min(1,u/9,(82-u)/9);
   for(const side of [-1,1]){
     const x=cx+side*r*Math.sin(theta),end=cx+side*r*Math.sin(theta+.16);
     stroke60(i%3?'#ff682c':'#ffe296',1.3,x,height,end,height-3-i%5)
   }
   c.restore()
  }
 }
 if(p.clash){
  const x=36,y=-33;
  const reach=p.clash*4;
  for(const d of [-1,1]){
    stroke60('#ff5c23',6,x-reach,y-reach*d*.62,x+reach,y+reach*d*.62);
    stroke60('#fffacd',2,x-reach,y-reach*d*.62,x+reach,y+reach*d*.62)
  }
  for(let i=0;i<24;i++){
   const a=i*2.4,r=(21-p.clash)*3+i%5*9;
   stroke60(i%2?'#ffeabc':'#ff7424',2,x+r*.4*Math.cos(a),y+r*.4*Math.sin(a),x+r*Math.cos(a),y+r*Math.sin(a))
  }
  glow(x,y,47,'#ffedb794')
 }
 if(!pose||!m||q<.04||!m[5]||a==='sky6')return;
 const r=m[5]+(a==='art6'?p.charge:0),down=pose[0]<0;
 c.save();c.globalAlpha*=q;
 const angle=pose[1],last=angle+(down?-1:1)*Math.min(1.85,Math.abs(pose[0]-angle));
 for(let j=0;j<4;j++){
  const rad0=r*(1-.06*j);
  c.beginPath();c.ellipse(0,-29,rad0,rad0*.66,0,last,angle,!down);
  c.lineWidth=[2,10,4,1][j];c.strokeStyle=['#ffe2ad','#5b1027d0','#ff571d','#fff9ab'][j];c.stroke()
 }
 for(let j=0;j<17;j++){
  const u=j/17,th=angle+(last-angle)*u,r1=r*(.93+.1*Math.sin(41*j))*q;
  stroke60(j%2?'#200f20':'#ffce77',j%3?1:2,r1*Math.cos(th),-29+r1*.66*Math.sin(th),(r1+5)*Math.cos(th-.1),-29+(r1+5)*.66*Math.sin(th-.1))
 }
 if(['j5','extra','low','art6'].includes(a)&&f>0){
  for(let j=0;j<14;j++){
   const h=(f+1)*(1.8+j%5),x=(a==='extra'?j/7-1:j/14)*r;
   stroke60('#ff8b23',1,x,0,x+8,-h*.65);
   poly(j%3?'#271727':'#da4128',x,-h,x+4,-h-5,x+9,-h+3)
  }
  skyRing(0,0,r*q,11,'#ffc261',2)
 }
 c.restore()
}
function ironFault(e){
 const u=Math.min(1,e.age/e.wait);
 c.save();c.translate(e.x,e.y);
 skyRing(0,-1,e.r,6,'#ffb241',1.5);
 for(let i=-6;i<6;i++){
   const x=e.r*i/6,h=e.age>=e.wait?23+9*Math.cos(i*3):u*7;
   poly('#44212a',x,0,x+5,-h,x+14,0);stroke60('#ffde7b',1.5,x,0,x+5,-h,x+10,-3)
 }
 c.restore()
}
function oniSky(p,x,y,t,q,f){
 const d=p.d,ox=x-d*119;
 glow(ox,y-106,172,'#fb220960');
 oval60(ox,y-110,100,100,'#8a1028');
 for(let i=0;i<12;i++){
   const a=i*rad/12+t*.012;
   stroke60('#ff6329aa',3,ox+94*Math.cos(a),y-110+94*Math.sin(a),ox+115*Math.cos(a),y-110+115*Math.sin(a))
 }
 oniMask(ox,y-105,1.4+.53*q,t,q);
 c.save();c.translate(x-d*22,y-155);c.scale(d,1);c.rotate(-1.92+3.31*q*q*q);
 c.scale(3,3);demonEdge(false,1,true);c.restore();
 if(f>=0){
  skyStroke([x-d*34,y-207,x,y+35],'#ff4a1d8c',27);
  skyStroke([x-d*34,y-207,x,y+35],'#fff8c1',4);
  for(let i=-7;i<=7;i++){
   const u=x+i*24,h=18+41*Math.abs(Math.cos(i*1.3));
   poly('#281621',u-13,y+37,u-6,y+37-h,u+12,y+37);stroke60('#ff782c',2,u-13,y+37,u-6,y+37-h)
  }
 }
 for(let i=0;i<58;i++){
   const u=x+(i*47)%540-270,v=y+36-(i*53+t*5)%245;
   stroke60(i%3?'#ff6729':'#ffdb6e',1+i%2,u,v,u+d*5,v-9)
 }
}

// 依次为起手、转招、终段。关节目标按角色本地坐标描述。
// 躯干偏移、沉胯、步幅、前足抬高、后足抬高、前腕 XY、后腕 XY、刃角、挥动弧度。
const schoolsOfMotion=[
 // 夜无痕：贴地刺、反手挑、伏身穿喉
 [[12,5,9,0,9,32,-12,-22,-8,-.12,.32],[-6,-4,4,20,0,20,-33,-17,2,-1.2,-2.5],[-6,1,9,23,0,23,-27,-20,2,-.86,-2.4]],
 // 白藏锋：高架落剑、袖底撩剑、弓步点剑
 [[-4,0,2,7,0,20,-23,5,-23,.54,2.45],[-9,-4,4,16,0,17,-34,-21,-10,-1.1,-2.2],[6,4,10,0,0,30,-15,13,-14,-.2,.25]],
 // 赤九：沉肩炮拳、反架肘、双锤贯地
 [[10,3,9,0,0,32,-19,2,-11,0,.5],[-7,0,3,24,0,3,-22,26,-21,-1,-1.8],[13,6,7,0,0,26,0,18,-2,1.3,2.7]],
 // 雷千绝：飞膝、回身鞭腿、斧劈
 [[-9,-3,1,28,0,17,-26,-21,-3,-.6,-1],[-12,-1,10,32,0,-8,-25,18,-7,.3,2],[9,1,6,2,28,26,-2,-21,-29,1,2.6]],
 // 绯月姬：交剪、双刀回旋、反向分斩
 [[7,4,6,0,10,24,-27,25,-5,.78,2.1],[-5,-5,4,18,6,27,-13,-25,-21,-.2,5.9],[9,5,7,0,8,23,-5,20,-25,-.91,-2.8]],
 // 无明斋：压鞘疾拔、燕返、收身袈裟
 [[10,6,10,0,5,22,-13,-11,-5,-.19,-1.66],[-8,-3,5,14,2,18,-27,-22,-4,-.66,-2.2],[6,2,6,0,0,24,-14,9,-10,.64,2.6]],
 // 鬼铠丸、雪见、玄藏保留原有专属双手动作，增加下盘发力
 [[5,3,7,0,3],[0,-2,4,14,0],[-4,-3,12,0,10]],
 [[-4,-2,2,16,0],[-5,-4,3,0,19],[3,2,7,0,0]],
 // 夜叉绫：侧抛链钩、沉身倒卷、锁喉回勾
 [[-6,1,6,13,0,25,-23,-19,-5,-.19,1.6],[10,6,10,0,13,19,-3,-14,-28,.43,-4.6],[-10,0,4,18,0,20,-20,10,-16,-.2,-2.9]],
 [[5,2,6,0,0],[-3,-2,3,16,0],[-4,-3,12,0,10]]
];
function form654(p,m){
 const a=p.a,k=p.kind,stage=a===openers[k]?0:a==='second'?1:a==='extra'?2:-1;
 if(!m||stage<0&&a!=='shot')return;
 const shot=a==='shot',i=shot?0:stage;
 const v=schoolsOfMotion[k][i],f=p.f-m[0],s=cap((f+2)/(m[1]+2),0,1),swing=s*s*(3-2*s);
 const wind=Math.sin(Math.PI*cap(p.f/Math.max(m[0],1),0,1));
 const end=cap((f-m[1])/Math.max(1,m[2]),0,1);
 const load=cap((f+3)/4,0,1)*(1-end*end*(3-2*end));
 const strength=shot ? .56 : 1;
 const w=load*strength;
 const turn=(swing-.67)*(v[10]||0);
 return {lean:v[0]*w-5*wind*strength,y:v[1]*w+3*wind*strength,
   step:v[2]*w,foot:d=>w*v[d>0?3:4]*(k===3&&i===2?swing:1),
   arm(d,x,y,angle){
    if(!v[5]||shot)return [x,y,angle];
    const n=d===1?5:7,r=d===1?turn:k===4?-turn:turn*.25;
    const X=v[n],Y=v[n+1]+14,l=Math.cos(r),b=Math.sin(r);
    const mix=k===5&&p.cut ? .52 : 1;
    return [x+(X*l-Y*b-x)*w*mix,y+(X*b+Y*l-14-y)*w*mix,
     d<0&&k===4?-v[9]-turn:v[9]+turn]
   }
 }
}

// 依次为沉肩、送胯、提腕、转腕、沉腰、肩宽、头宽、身长、回劲、步高。
// 每一行动作按攻势相位采样，重播、暂停与多次绘制不改变模拟状态。
const rigs11=[
 [ 9, 9, 6,-.54,4, .92,.94,.96,.36, 6], // 夜无痕 潜行反刺
 [ 5, 5,13, .42,1, .94,.91,1.12,.23,4], // 白藏锋 悬腕送剑
 [12,10, 5,-.22,6,1.26,1.07,1,.52,8], // 赤九 拧腰冲拳
 [ 7, 6,17, .53,3, .95,.92,1.03,.47,16], // 雷千绝 弹膝
 [10, 8,14,-.75,4, .89,.91,1.04,.42,10], // 绯月姬 双手交错
 [ 6,12,-3, .24,6,1,.94,1.05,.16,4], // 无明斋 伏身抜刀
 [14, 6,16,-.32,7,1.35,1.14,1.08,.62,5], // 鬼铠丸 扛刃
 [ 4, 4,12, .73,1,.9,.91,1.12,.29,9], // 雪见 舒袖
 [11, 9, 8,-.64,5,.86,.94,.97,.48,8], // 夜叉绫 伏地甩链
 [13, 8, 3, .18,7,1.2,1.05,1.01,.27,6] // 玄藏 扎马震掌
];
function rig11(p,m,t,cycle,air,run,locked){
 const k=p.kind,R=rigs11[k],f=p.f,beat=t*.105+k;
 let coil=0,snap=0,settle=0;
 if(m&&!locked){
  const u=f/Math.max(1,m[0]),v=(f-m[0]-m[1])/Math.max(1,m[2]);
  coil=Math.sin(Math.PI*cap(u*1.26,0,1));
  const z=cap((u-.57)/.43,0,1);
  snap=z*z*(3-2*z)*Math.pow(1-cap(v,0,1),1.7);
  settle=Math.sin(Math.PI*cap(v,0,1))*R[8]
 }
 const walk=run&&!air&&!locked&&!m,breath=locked?0:Math.sin(beat*.64);
 const twist=locked?0:walk?Math.sin(cycle)*3:breath*1.2;
 let push=R[1]*snap-R[0]*coil*.36+settle*3;
 let lift=R[4]*coil+settle*3+breath*.64;
 let turn=R[0]*(snap*.48-coil*.74)-settle*4+twist;
 const wave=coil+settle;
 switch(k){
  case 0:lift+=3*snap;break;
  case 1:lift-=3*snap;turn-=snap*3;break;
  case 2:turn+=4*snap;break;
  case 3:lift-=5*snap;turn-=6*snap;break;
  case 4:turn+=4*snap*(p.a==='j2'?-1:1);break;
  case 5:lift+=3*snap;push+=2*snap;break;
  case 6:lift+=4*snap;turn-=4*coil;break;
  case 7:lift-=4*snap+breath;turn-=4*snap;break;
  case 8:lift+=5*snap;turn+=3*snap;break;
  case 9:lift+=3*snap;turn-=3*snap;break
 }
 return {R,coil,snap,settle,push,lift,turn,twist,wave,walk}
}
function crest11(k,a,t,w){
 const pearl='#fff3c9',ink='#191928',sway=Math.sin(t*.13+k)*2+w*.075;
 c.save();
 switch(k){
 case 0:
  shape60('#333352','M-12 -8L7 -6L10 -3L-8 -4L-18 1L-13 -4L-19 -4Z');
  stroke60('#e95746',1,-11,-6,7,-5);
  stroke60(pearl,.9,-3,-6,-1,-4,1,-6);break;
 case 1:
  shape60('#faffff','M-8 -5Q-18 -14 -9 -17L-4 -16L-8 -13L-1 -10Z');
  stroke60(gold60,1,-16,-7,1,-12);oval60(-10,-9,2,2,'#238987');
  stroke60('#206377',1,-9,-7,-12+sway,4,-10+sway,10);break;
 case 2:
  shape60('#c84c20','M-9 -4L-15 -13L-9 -11L-10 -18L-4 -12L0 -16L4 -9L1 -6Z');
  shape60('#ffc356','M-10 -11L-6 -8L-7 -14L-2 -9L2 -10L-1 -7Z',null);
  stroke60('#61282a',1.4,6,2,10,1,7,4);break;
 case 3:
  shape60('#6254ad','M-6 -3L-19 -8L-11 -9L-19 -16L-6 -11L-9 -19L2 -9Z');
  stroke60('#edfaff',1.25,-16,-13,-8,-9,-11,-7,-4,-6);oval60(-8,0,2,3,gold60);break;
 case 4:
  shape60('#aa173a','M-9 -5Q-25 -9 -17 -15L-8 -10Q-6 -22 -2 -17L-5 -6Z');
  stroke60(gold60,.9,-16,-12,-8,-7,-4,-15);
  oval60(-9,-6,3,3,gold60);oval60(-8,-7,2.6,2.6,'#991337');
  stroke60('#cf234f',1.5,-10,-5,-16,2,-17+sway,9);break;
 case 5:
  stroke60('#642c21',2,-15,-1,-4,-2,16,-3);
  stroke60('#ffc672',.75,-15,-2,15,-4);
  for(let j=0;j<4;j++)stroke60('#c79a59',.8,-14+2*j,0,-14+2*j+sway,7-j);
  stroke60('#9c3b33',1,6,1,4,5);break;
 case 6:
  for(const d of [-1,1]){
   c.save();c.scale(d,1);shape60('#c67637','M7 -5Q17 -6 18 -19Q21 -6 11 0Z');
   stroke60(pearl,1,10,-5,16,-10,18,-16);shape60(pearl,'M5 5L10 2L7 8Z');c.restore()
  }
  shape60('#ff4a33','M-2 -6L1 -11L3 -6L1 -3Z');break;
 case 7:
  for(let j=-2;j<=2;j++){c.save();c.translate(-2,-8);c.rotate(j*.52);shape60('#bdedff','M-2 -3L0 -11L2 -3L0 0Z','#3976a4',.55);stroke60('#fff',.75,0,-9,0,-2);c.restore()}
  oval60(-2,-8,2,2,'#457ccc');stroke60('#e4ffff',1,-10,-3,-12+sway,9);break;
 case 8:
  shape60('#4f276d','M-6 -6Q-16 -19 -21 -5L-16 -7L-19 3L-12 -3L-8 -1Z');
  stroke60('#b9ec62',1,-17,-6,-12,-8,-7,-4);
  for(let i=0;i<3;i++)stroke60('#aadd72',.85,-4+i*3,4,-2+i*3,6);
  break;
 case 9:
  stroke60('#673126',2,-9,-6,-3,-9,5,-8,10,-5);
  for(let i=-2;i<=2;i++)oval60(i*4,-9+i*i*.66,1.9,1.9,i?'#e89934':'#b2231e');
  skyRing(-9,3,2.4,3.9,gold60,1.25);stroke60('#fff5cf',1,-5,4,-2,6,-5,8);break
 }
 c.restore()
}

const soulInk=['#63e2ef','#abe9ff','#ff782e','#a990ff','#ff436d','#86fbe0','#ff5930','#85e5ff','#d08eff','#ffc14b'];
const crowns=[
 'M-12 -6L-24 -16L-13 -13L-19 -24L-4 -12L1 -17L6 -9Z',
 'M-12 -8L-15 -16L-6 -13L-1 -23L3 -13L12 -16L8 -7Z',
 'M-10 -7Q-20 -17 -12 -24L-6 -13L-4 -28L5 -12L10 -20L8 -8Z',
 'M-12 -8L-22 -20L-11 -17L-16 -27L1 -12L11 -15L5 -7Z',
 'M-12 -6Q-29 -10 -24 -23Q-11 -22 -8 -13L0 -18L6 -10L1 -7Z',
 'M-22 -6L-1 -17L20 -6L4 -8L-7 -6Z',
 'M-10 -6Q-26 -15 -20 -30L-11 -15L-2 -12L8 -16L16 -30Q18 -12 7 -6Z',
 'M-13 -6L-18 -19L-8 -13L-4 -28L2 -12L12 -21L8 -8Z',
 'M-10 -4Q-26 -15 -17 -25L-9 -18L-12 -13L1 -15L9 -7Z',
 'M-11 -6L-14 -18L-6 -12L-2 -21L4 -13L10 -17L8 -7Z'
];
function soulMantle(p,t,q,x,y){
 const k=p.kind,ink=soulInk[k],rim=p.school===2?'#ffd480':'#edffff',w=Math.sin(t*.12),ult=finishers.includes(p.a);
 c.save();c.translate(x,y);c.scale(1+q*.12,1+q*.1);
 const blade=(angle,len,wid)=>{
   c.save();c.rotate(angle);poly('#101c32',0,4,-wid,-len*.65,0,-len-3,wid,-len*.65);
   poly(ink,0,1,1-wid,-len*.65,0,-len,wid-1,-len*.65);stroke60(rim,1,0,-6,0,-len*.91);c.restore()
 };
 switch(k){
 case 0:
   for(let j=0;j<7;j++){c.save();c.translate(-9,5);blade(-.58-j*.24+w*.12,48+j*2-3*Math.abs(3-j),5);c.restore()}break;
 case 1:
   for(let j=-2;j<=2;j++){c.save();c.translate(j*17,-4+5*Math.sin(t*.1+j));blade(j*.29,50-Math.abs(j)*6,4);stroke60(rim,2,-6,-6,6,-6);c.restore()}break;
 case 2:
   for(let j=-3;j<=3;j++){
    c.save();c.translate(j*8,15);c.rotate(j*.22);
    const h=46+8*Math.sin(t*.2+j)-Math.abs(j)*4;
    poly('#ab2e21',-9,0,-5,-h*.65,-9,-h,5,-h*.65,10,-h*.8,7,-4);poly(ink,-5,0,0,-h*.85,4,-7);c.restore()
   }break;
 case 3:
   for(let j=0;j<6;j++){c.save();c.rotate(t*.025+j*Math.PI/3);c.translate(0,-42);oval60(0,0,9,9,'#211c43');oval60(0,0,7,7,ink);poly('#fffcee',2,-7,-5,1,0,1,-2,7,5,-1,1,-1);c.restore()}break;
 case 4:
   for(let d of [-1,1])for(let j=0;j<3;j++){
    c.save();c.scale(d,1);c.rotate(j*.55-.25+w*.09);
    shape60('#9e163e','M6 0Q27 -46 56 -26Q39 -2 6 0Z',ink,1.4);stroke60(rim,.7,9,-2,34,-18,49,-24);c.restore()
   }break;
 case 5:
   for(let j=0;j<3;j++){c.save();c.rotate(-1.6+w*.08+j*.28);c.translate(0,-10);blade(0,68-j*6,3);c.restore()}break;
 case 6:
   for(let d of [-1,1])for(let j=0;j<4;j++){c.save();c.scale(d,1);c.translate(11,9*j-12);c.rotate(-.42+.2*j);
    shape60('#44172c','M0 0L15 -9L34 -11L23 1L29 6L5 9Z',ink,1.7);stroke60('#ffc064',1,3,5,21,1);c.restore()}break;
 case 7:
   for(let j=0;j<12;j++)blade(j*Math.PI/6+t*.012,j%2?32:53,5);break;
 case 8:
   for(let d of [-1,1]){
    c.save();c.scale(d,1);c.translate(w*4,0);
    shape60('#3b214e','M0 19C68 27 14 -27 41 -42L52 -39L39 -51Q15 -48 27 -12Q42 13 0 9Z',ink,2);oval60(39,-45,2,1,'#caff77');c.restore()
   }break;
 case 9:
   for(let j=0;j<8;j++){c.save();c.rotate(j*Math.PI/4+w*.09);c.translate(0,-31-9*q);
    shape60('#a65920','M-6 3L-8 -12L-4 -9L-3 -19L0 -20L4 -16L8 -12L6 3Z',ink,1.3);oval60(0,-6,3,3,'#ffed95');c.restore()}break
 }
 if(ult&&display.effects){c.rotate(t*.045);for(let j=0;j<12;j++){c.rotate(Math.PI/6);stroke60(ink,1.5,0,-54,9,-72,17,-60)}}
 c.restore()
}
function soulPulse(p,t){
 const ink=soulInk[p.kind],exit=t-p.fadeAt,u=(t-p.burstAt)/23;
 if(exit>=0&&exit<20){c.save();c.globalAlpha=1-exit/20;for(let j=0;j<9;j++)oval60(Math.sin(j*2)*29,-20-j*4-exit*2,1,4,ink);c.restore()}
 if(!(u>=0&&u<1))return;
 c.save();c.translate((p.burstX-p.x)*p.d,p.burstY-p.y);c.globalAlpha=(1-u)*.87;
 const r=8+172*Math.sqrt(u);c.rotate(u*1.4);
 for(let j=0;j<18;j++){c.rotate(Math.PI/9);stroke60(ink,2,0,-r*.74,7,-r,25,-r*.96);stroke60('#fffbea',1,2,-r*.8,8,-r)}
 c.restore()
}
