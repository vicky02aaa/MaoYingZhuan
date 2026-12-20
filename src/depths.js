'use strict';
// 远景只绘制一次。粒子与镜头运动读取逻辑时钟，绝不推进战斗随机数。
const abyssInk=['','#8dffdc','#ffb3d1','#ffbd64','#ffe8a4','#a7f8ff','#ff9b35','#b9aaff','#ff6664','#ffe298','#62fcff'];
const abyssNames=['','竹筏裂浪','镜花散月','倾楼断梁','万剑归冢','冰镜碎界','熔炉炸裂','雷门天降','百灯夜行','莲座开天','龙卷断瀑'];
const deepCache=[];
function localArt(x,y,a,fn,s=1){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
function deepBlade(x,y,a,z,col){
 localArt(x,y,a,()=>{
 poly('#161929',-6,0,-5,-88,0,-110,6,-88,6,0);poly(col,0,-108,4,-88,3,0,0,0);
 rect(-15,-3,30,5,'#d69954');rect(-3,2,6,24,'#352438');rect(-4,23,8,4,'#f7ca74')
 },z)
}
function iceShard(x,y,a,w,h){
 localArt(x,y,a,()=>{
 poly('#307cb7',-w,0,-w*.68,-h*.69,0,-h,w,-h*.72,w*.78,0);
 poly('#90efff',-w*.68,-h*.69,0,-h,w,-h*.72,0,-h*.62);
 poly('#54bfd7',0,-h*.62,w,-h*.72,w*.78,0);
 stroke60('#defbff',1.6,-w,0,-w*.68,-h*.69,0,-h,w,-h*.72)
 })
}
function lotus(x,y,r,col){
 for(let i=-4;i<=4;i++)localArt(x,y,i*.335,()=>{
 const h=r*(1-.07*Math.abs(i));
 poly('#6e3451',0,0,-h*.18,-h*.52,0,-h,h*.18,-h*.52);
 poly(col,0,-h,0,-4,h*.14,-h*.52);
 stroke60('#fff2c0',1,0,0,-h*.18,-h*.52,0,-h)
 })
}
function deepRoof(x,y,w,k){
 poly(k,x-w,y-16,x-w*.7,y-10,x,y-42,x+w*.7,y-10,x+w,y-16,x+w*.79,y+3,x-w*.79,y+3);
 stroke60('#dc9a55',2,x-w,y-16,x-w*.72,y-9,x,y-42,x+w*.72,y-9,x+w,y-16)
}
function boltPath(x,y,X,Y,t,col){
 const v=[x,y];for(let i=1;i<12;i++)v.push(x+(X-x)*i/12+17*Math.sin(t+i*83),y+(Y-y)*i/12);
 v.push(X,Y);skyStroke(v,col+'55',11);skyStroke(v,col,4);skyStroke(v,'#fffdef',1.5)
}
function dragon(t){
 const body=[];
 for(let i=0;i<60;i++){
  const a=i*.083+t*.009;
  body.push(345+152*Math.cos(a)*(.9-i*.007),336-i*3.83+30*Math.sin(a*2))
 }
 skyStroke(body,'#082633',35);skyStroke(body,'#218586',26);
 for(let i=0;i<56;i+=2)oval60(body[2*i],body[2*i+1],13,9,'#0a414d',i*.08+t*.009);
 localArt(...body.slice(-2),.13*Math.sin(t*.04),()=>{
 for(let d of [-1,1]){
 stroke60('#edc573',4,d*12,-12,d*34,-41,d*31,-62,d*38,-69);
 stroke60('#edc573',2,d*32,-40,d*52,-54);
 poly('#3fafa0',0,0,d*53,-30,d*28,8,d*39,29,d*10,22);
 stroke60('#7cffe2',1,d*10,24,d*48,8,d*76,19,d*98,-4)
 }
 poly('#103d41',-30,-23,0,-12,30,-23,15,26,0,41,-15,26);
 for(let d of [-1,1]){glow(d*15,1,17,'#ffc43d');oval60(d*15,1,9,2,'#ffeebb',-d*.4)}
 })
}
function deepPanorama(k){
 const ink='#0a1521',col=abyssInk[k],S=Math.sin;
 const sky=(...a)=>grad(0,360,...a);
 switch(k){
 case 1:
  sky('#082931','#92cdb6','#21625c','#051f2a');
  for(let i=0;i<46;i++){
   const x=i*17-42,w=2+i%6,u=32*S(i*17);
   stroke60(i%3?'#154c47aa':'#092d32',w,x,275,x+u,0);
   for(let j=0;j<7;j++){
    const a=x+u*(1-j*44/275);
    rect(a-w,j*44,w*2,2,'#77aa75');
    if((i+j)%3===0)for(let d of [-1,1])poly('#153c35',a,j*44,a+d*30,j*44-16,a+d*10,j*44-9)
   }
  }
  rect(0,248,640,112,'#124a4c');for(let i=0;i<99;i++)rect(i*47%640,249+i*73%110,11+i%31,1,'#9ae7be65');
  for(let i=-1;i<=1;i++)stroke60('#0b2e2b',10,0,237+i*12,117,213+i*12,193,239+i*12);
  break;
 case 2:
  sky('#321635','#b65c81','#ffc18e','#772459');glow(384,141,168,'#ffd2a8');oval60(384,141,66,66,'#ffe4c2');
  for(let d of [-1,1])localArt(d===1?0:640,0,0,()=>{
   c.scale(d,1);stroke60('#361429',24,5,290,58,177,43,99,144,64,246,52);
   for(let i=0;i<15;i++){
    const x=i*18,y=75+S(i*8)*43;stroke60('#4e1834',4,49,116,x,y,x+65,y-30);
    for(let j=0;j<48;j++)oval60(x+S(j*38)*39,y+S(j*7+i)*21,5+j%6,4,['#ac3658','#e7698c','#ffb2bb'][j%3])
   }
  });
  rect(0,247,640,113,'#461936');for(let i=0;i<38;i++)rect(322+S(i*43)*38,250+i*3,100-i*2,1,'#ffac82b0');
  break;
 case 3:
  sky('#160e1d','#732e27','#30111b');
  for(let i=0;i<10;i++){
   const x=i*69;rect(x,0,13,360,'#2b131c');rect(x+3,0,2,360,'#b15335');
   for(let j=0;j<3;j++){
    rect(x,92+j*100,69,10,ink);
    for(let l=0;l<4;l++)deepBlade(x+24+l*12,82+j*100,.08,.57,'#df9156')
   }
  }
  oval60(320,166,119,119,ink);skyRing(320,166,114,114,col,4);skySeal(320,166,88,.2,'#985433',12);
  for(let d of [-1,1]){deepBlade(320-65*d,226,d*.8,1.74,'#ffe5a6');lantern(320+172*d,118,1.7)}
  deepRoof(320,59,267,'#251327');break;
 case 4:
  sky('#152332','#b5785a','#ffb556','#26222d');oval60(219,157,69,69,'#ffdeb0');
  for(let j=0;j<3;j++)for(let i=0;i<24;i++){
   const x=i*31,y=147+j*67+S(i*52+j)*42;
   poly(['#654957','#402e3c','#1b1d29'][j],x-56,360,x,y,x+29,y+37,x+86,360);
   deepBlade(x,y+20,Math.cos(i*14)*.38,.4+j*.13,'#bf9674')
  }
  for(let d of [-1,1])deepBlade(320+220*d,255,d*.32,2.15,col);
  break;
 case 5:
  sky('#0d163f','#195187','#6ae2ef','#122e5b');
  for(let i=0;i<25;i++)iceShard(i*32-45,338,.28*S(i),24+i%19,103+93*Math.cos(i*.54));
  for(let i=0;i<22;i++)iceShard(i*33,0,Math.PI+.1*S(i),22,84+53*S(i*19));
  glow(320,159,124,'#8ceaff');for(let i=0;i<6;i++)localArt(320,159,i*Math.PI/3,()=>{
   stroke60('#eaffff',3,0,0,0,-89);for(let d of [-1,1])stroke60('#ddffff',3,0,-44,d*23,-66)
  });
  break;
 case 6:
  sky('#240e1a','#8c2112','#fc6714','#571623');
  for(let i=0;i<11;i++){rect(i*72,0,32,360,'#230f19');rect(i*72+32,0,6,360,'#fc5e19')}
  for(let d of [-1,1])for(let i=0;i<16;i++)skyRing(320+d*(96+i*12),194-i*12,8,14,ink,5,d*.76);
  glow(320,233,210,'#ff9b24');oval60(320,184,130,120,'#31171c');oval60(320,186,97,90,'#ff5412');
  skySeal(320,186,85,.4,'#ffcf55',8);deepRoof(320,96,158,ink);
  for(let i=-3;i<=3;i++)rect(316+23*i,107,9,156,'#39161a');
  break;
 case 7:
  sky('#100f33','#625aa9','#b287da','#1d1744');
  for(let i=0;i<60;i++)oval60(i*69%710,42+S(i*9)*18,59,24,'#20183c8a');
  for(let d of [-1,1]){
   rect(320+d*130-14,80,28,280,ink);rect(320+d*130-7,80,4,280,'#856393');
   for(let i=0;i<4;i++)localArt(320+d*(43+i*70),93+62*S(i),0,()=>{
    oval60(0,0,34,34,ink);skyRing(0,0,30,30,col,2);skySeal(0,0,19,0,'#817cc4',3)
   })
  }
  rect(147,114,346,12,ink);deepRoof(320,80,211,ink);break;
 case 8:
  sky('#191329','#511b42','#7c313b','#151730');
  for(let i=0;i<6;i++)for(let d of [-1,1]){
   const z=1+i*.37,x=320+d*(47+i*i*12);
   rect(x-z*22,229-z*45,z*44,230,'#200f25');deepRoof(x,229-z*45,36*z,ink);
   for(let j=-1;j<=1;j++)rect(x+j*z*11,236-z*45,z*6,19*z,'#ea674894');
   lantern(x-d*19*z,254-z*44,.53*z)
  }
  for(let j=0;j<3;j++)for(let i=0;i<14;i++)lantern(i*50+j*26,11+j*29+37*Math.sin(i*.25),.48+j*.2);
  break;
 case 9:
  sky('#181425','#80562f','#deb053','#42262a');glow(320,142,196,'#ffda78');
  for(let i=0;i<4;i++)skyRing(320,151,86+i*14,86+i*14,col,2);
  for(let i=0;i<32;i++)localArt(320,151,i*rad/32,()=>poly('#ffeb995c',-3,-119,0,-245,3,-119));
  oval60(320,247,109,72,'#482932');oval60(320,148,51,67,'#613c30');
  for(let i=0;i<9;i++)oval60(280+i*10,102+Math.abs(i-4)*5,13,17,'#302333');
  oval60(320,93,18,18,'#35242d');for(let d of [-1,1]){
   stroke60(col,2,320+10*d,151,320+22*d,154,320+34*d,149);
   oval60(320+53*d,157,6,21,'#a06a3b')
  }
  oval60(320,133,3,5,col);lotus(320,301,100,'#ed9954');break;
 case 10:
  sky('#091731','#145578','#30bab2','#122c40');
  for(let i=0;i<45;i++){
   const x=i*16;rect(x,0,3+i%9,350,'#acfff421');
   if(Math.abs(x-320)>174)poly('#0a273b',x-72,360,x,123+S(i*4)*78,x+82,360)
  }
  for(let i=0;i<35;i++)oval60(i*23,292+S(i)*23,44,25,'#ccffff4a');
  break
 }
}
function underworld(g){
 const k=g.mapId,t=g.clock+(g.drop||0),a=abyssInk[k],S=Math.sin;
 if(!deepCache[k])deepCache[k]=layer(1280,720,()=>{c.scale(2,2);deepPanorama(k)});
 const shift=display.depth?cap((g.cam.x-416)*.06,-18,18):0;
 c.drawImage(deepCache[k],-20-shift,-10,680,382);
 if(k===10)dragon(t);
 if(k===7&&t%120<18)boltPath(320,32,320+S(t*.1)*90,253,t,a);
 if(k===6)glow(320,187,110+S(t*.04)*35,'#ff6600aa');
 if(k===9)skySeal(320,148,134,t*.002,'#edc265',24);
 if(k===8)for(let i=0;i<7;i++)lantern(40+i*97+S(t*.01+i)*10,330-(t*.35+i*81)%360,.7);
 if(display.effects)for(let j=0;j<44;j++){
  const x=(j*163+t*.18)%690-24,y=(j*53+(k===6||k===9?-1:1)*t*.65%400+400)%400-20;
  switch(k){
   case 1:stroke60('#cafbef6b',1,x,y,x-6,y+19);break;
   case 2:oval60(x+24*S(y*.035),y,4,1.8,a,j+t*.06);break;
   case 3:case 4:oval60(x,y,48,3,'#fff2c512');break;
   case 5:oval60(x,y,1.6,1.6,'#ffffffaa');break;
   case 10:rect(x,(y*5)%360,2,67,'#ccffff54');break;
   default:rect(x,y,2,4,a+'99')
  }
 }
 rect(-20,-10,690,400,'#0714293d')
}
// 各战场使用自己的破坏几何，角色与 HUD 使用同一段 42 帧时钟。
function rupture(g,k,x,t,f,col){
 const S=Math.sin,A=Math.cos,r=t*8,h=296-f*f*540;
 switch(k){
 case 1:
  for(let i=-13;i<=13;i++){
   localArt(x+i*28,h+Math.abs(i)*3,i*.009*t,()=>{
    rect(-10,-6,24,95,'#296955');rect(-8,-6,3,95,col);rect(-11,15,26,4,'#aaba76')
   });
   const y=h-130*Math.abs(S(i*41))*S(t*.072);
   poly('#75f6e2ad',x+i*19,h,x+i*(21+t*.32),y,x+i*19+17,h);
   skyRing(x+i*22,y,5+i%4,3,'#cbffff',1.5)
  }
  skyRing(x,h,18*t,3*t,col,4);break;
 case 2:
  for(let j=0;j<3;j++)skyRing(x,196,r+j*36,r*.39+j*13,col,2,j*.3+t*.02);
  for(let i=0;i<148;i++){
   const a=i*2.4+t*.13,d=(i*137%320)*(.2+f*1.3),u=x+A(a)*d,y=190+S(a)*d*.61;
   oval60(u,y,4+i%13,2+i%4,i%2?'#fff1d9':'#ff599d',a+t*.1)
  }
  lotus(x,h+16,Math.min(128,r),'#ffacc8');break;
 case 3:
  for(let d of [-1,1])localArt(x+d*145,h-69,-d*t*.036,()=>{
   for(let i=-2;i<=2;i++)rect(i*69,-175,14,260,'#67291c');
   deepRoof(0,-150,202,'#16111c');deepRoof(0,-48,208,'#201320');
   rect(-197,26,394,21,'#79311e');rect(-197,26,394,4,col);
   for(let i=-2;i<=2;i++)lantern(i*64,-101,.95)
  });
  for(let j=0;j<28;j++)localArt((j*199)%660,h-j*9+t*(j%7),t*.18+j,()=>{rect(-22,0,44,10,'#1a1e27');rect(-22,0,44,2,col)});
  rocks(g,x,h,t,1.2);break;
 case 4:
  for(let i=-6;i<=6;i++){
   const y=Math.min(328,60+(t-Math.abs(i)*2)*22)-f*f*291;
   deepBlade(x+i*55,y,Math.PI-i*.064,1.7,col);
   stroke60('#fff7bda6',2,x+i*59,0,x+i*55,y);
   if(y>270)glow(x+i*55,285,56,col)
  }
  for(let d of [-1,1])stroke60('#ffeba7',4,x-d*330,h-198,x+d*330,h+39);
  break;
 case 5:
  for(let i=0;i<21;i++){
   const a=i*rad/21,u=x+A(a)*r*.62,y=201+S(a)*r*.49;
   stroke60('#d6ffff',2,u,y,x+A(a+.14)*r,201+S(a+.14)*r,x+A(a)*490,201+S(a)*490);
   iceShard(u,y,a+1.57+t*.04,8+i%13,47+i%6*12)
  }
  break;
 case 6:
  for(let i=-9;i<=9;i++){
   const u=x+39*i,y=315-(155+S(i*53)*110)*S(t*.073);
   poly('#fa3714',u-34,360,u,y,u+31,360);
   poly('#ffca42',u-19,360,u+6,y+30,u+17,360);
   glow(u,y,68,'#ff7200ae')
  }
  for(let i=0;i<4;i++)skyRing(x,284-i*43,r+i*24,25+i*9,'#ffce5e',5);
  rocks(g,x,315,t,2);break;
 case 7:
  for(let d of [-1,1])localArt(x+140*d,h-154,d*t*.032,()=>{
   rect(-13,-130,26,286,'#280e29');rect(-9,-130,4,286,col);
   rect(-120,-116,240,22,'#852735');rect(-125,-116,250,4,col)
  });
  for(let i=-2;i<=2;i++)boltPath(x+120*i,0,x+i*r*.45,342,t+i,col);
  skySeal(x,184,32+r*.6,t*.09,col,8);break;
 case 8:
  for(let j=0;j<47;j++){
   const a=j*.93+t*.11,d=(j*41%328)*(1-.84*f);
   localArt(x+d*A(a),185+d*S(a)*.65,a,()=>lantern(0,0,.6+j%6*.19))
  }
  oval60(x,187,r*.33,r*.54,'#0a001be3');
  for(let i=0;i<6;i++)skyRing(x,187,18+r*.33+i*3,36+r*.52+i*3,i%2?col:'#bb5cff',2,i*.12);
  break;
 case 9:
  for(let i=0;i<16;i++)localArt(x,185,i*rad/16+t*.023,()=>{
   const l=55+r*.86;poly('#ffcb4f8c',-7,-32,-21,-l,0,-l-98,21,-l,7,-32)
  });
  skySeal(x,185,44+r*.69,t*.035,col,12);lotus(x,h,Math.min(197,r),col);
  break;
 case 10:
  for(let d of [-1,1])for(let i=0;i<18;i++){
   const pts=[];
   for(let y=-40;y<400;y+=14)pts.push(x+d*(i*13+53+S(y*.021+t*.21+i*.09)*57+f*101),y);
   skyStroke(pts,i%3?'#50bdf7ad':'#dfffff',4+i%7)
  }
  dragon(t*9);for(let i=0;i<9;i++)skyRing(x,(t*13+i*43)%390,103+i*21,19,col,2,.22*S(t*.08+i));
  break
 }
}
function drawCollapse(g,shake){
 const t=g.drop,k=g.mapId,col=abyssInk[k],f=cap((t-5)/37,0,1);
 const x=cap(320+(g.breach-g.cam.x)*g.cam.z,104,536);
 if(t<10)backdrop(g);else underworld(g);
 rect(-10,-10,670,390,'#07081e85');
 if(shake)c.translate(Math.sin(t*3)*5*(1-f),Math.cos(t*2)*3);
 rupture(g,k,x,t,f,col);
 if(display.flash&&t<5)rect(0,0,640,360,col+'36');
 for(const p of g.p){
  const a=(320+(p.x-g.cam.x)*g.cam.z)*(1-f)+(p.x<=g.p[1-p.i].x?242:398)*f;
  const y=283-(k===1||k===6?162:107)*Math.sin(f*Math.PI);
  glow(a,y-28,66,'#060918ed');
  localArt(a,y,p.d*Math.sin(f*Math.PI)*(p.stun?2.8:-.42),()=>{
   cat({...p,x:0,y:0,a:'',ground:false,vy:10,trail:[]},g.t+t)
  },1.27)
 }
 if(t>30)rect(-10,310+(42-t)*16,670,60,g.stage.hue);
 rect(-10,-10,670,37,'#07121c');rect(-10,333,670,38,'#07121c');
 glyph(abyssNames[k],320,63,col,22);glyph('入 · '+depths[k],320,84,'#ffe7bd',12)
}
