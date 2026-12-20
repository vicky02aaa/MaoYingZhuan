function panorama(m){
 const {id,sky,hue:H,sun:S}=m;
 let seed=127+id*27;
 const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const page=fn=>layer(1680,720,()=>{c.scale(2,2);c.lineCap='round';fn()});
 function cliff(x,y,w,h,k){
  let p=[x-w,h];
  for(let j=-42;j<=42;j++){
   const a=j/42,Y=y+(h-y)*(Math.abs(a)**1.28*.92+.052*Math.sin(j*.37+id)+R()*.06);
   p.push(x+a*w,Y)
  }
  poly(k,...p,x+w,h);
  for(let a=2;a<p.length;a+=2){
   const x=p[a],y=p[a+1],d=(h-y)*R();
   stroke60(a%6?'#ffefd524':'#0c242a32',R()*3,x,y,x-d*.21,y+d*.39,x-d*.24,y+d*.64,x-d*.36,y+d)
  }
 }
 function house(x,y,w,n){
  for(let j=0;j<n;j++){
   rect(x-w*.64,y-w*.68,1.28*w,w*.68,H);
   for(let i=-3;i<=3;i++)rect(x+i*w*.16-1,y-w*.39,w*.055,w*.2,i%2?'#efbc73':S);
   y-=w*.63;
   poly(H,x-w,y-8,x-w*.85,y-4,x-w*.29,y-w*.23,x,y-w*.54,x+w*.3,y-w*.23,x+w*.85,y-4,x+w,y-8,x+w*.85,y+4,x-w*.8,y+4);
   stroke60('#fce6bc91',1,x-w,y-7,x-w*.74,y-3,x,y-7,x+w*.8,y-3,x+w,y-7);w*=.86
  }
  stroke60(H,1.4,x,y,x,y-w*.9)
 }
 function flowering(x,y,a,w,n){
  const X=x+Math.cos(a)*w,Y=y+Math.sin(a)*w;
  stroke60(H,Math.max(1,n*n*.72),x,y,X+4,Y+9,X,Y);
  if(n>0)for(const dir of [-1,.48,1])flowering(X,Y,a+dir*(.32+R()*.58),w*(.54+R()*.28),n-1);
  else for(let j=0;j<22;j++)oval60(X+R()*37-18,Y+R()*19-10,R()*5,R()*3,['#f7b1bbaf','#d4628599','#fff1e7b5'][j%3],R()*3)
 }
 m.far=page(()=>{
  const fill=c.createLinearGradient(0,30,0,310);fill.addColorStop(0,sky);fill.addColorStop(.85,[6,8,7].includes(id)?'#a4776a':'#f5e8ce');fill.addColorStop(1,sky);rect(0,0,840,360,fill);
  const sx=[410,505,445,299,328,575,413,506,387,373,292][id],r=id===2?69:34;
  oval60(sx,152,r,r,S);oval60(sx,152,r*1.19,r*1.19,S+'23');
  for(let j=0;j<13;j++)cliff(j*74,102+R()*115,84+R()*67,310,H+'42');
  for(let j=0;j<100;j++)oval60(R()*840,118+R()*149,12+R()*110,.6+R()*3,'#fff3d52a');
  for(let j=0;j<42000;j++)rect(R()*840,R()*360,R()*1.6,.7,j%3?'#1d232016':'#ffe8d720')
 });
 m.mid=page(()=>{
  if(id===0){house(473,243,47,6);cliff(463,211,127,315,H)}
  if(id===1){
   for(let j=0;j<700;j++)stroke60(j%4?'#fff9d977':H+'44',R(),R()*840,244+j/10,R()*840,244+j/10);
   poly(H,342,239,413,239,402,246,355,246);stroke60(H,2,372,239,372,187,381,239);
   for(let i=0;i<35;i++){
    const x=i%2?85+R()*167:605+R()*167,d=R()*90-45,k=i%3?H+'89':H;
    stroke60(k,2+R()*6,x,299,x+d,15);
    for(let j=0;j<8;j++){
     const y=78+R()*188,X=x+d*(299-y)/284,s=j%2?1:-1;
     stroke60(k,1,X,y,X+24*s,y-14);
     for(let n=1;n<=4;n++)oval60(X+s*n*7,y-11,11,1.55,k,n*.42*s)
    }
   }
  }
  if(id===2){
   for(let x of [348,535])rect(x,160,10,123,H);
   stroke60(H,10,305,144,342,154,520,154,578,144);rect(323,172,239,5,H);
   flowering(94,298,-.74,108,4);flowering(772,286,-2.51,88,4)
  }
  if(id===3)for(let j=0;j<11;j++)house(68+j*72,334,36+R()*30,2+(j*3)%5);
  // more motifs
  if(id===7){
   house(412,279,101,3);
   for(let j=0;j<9;j++){let x=98+R()*630,y=69+R()*59;oval60(x,y,96,24,H+'89')}
   for(let x of [191,641]){rect(x,127,7,169,H);poly('#b33e34',x,136,x+61,143,x+43,152,x+56,158,x,155)}
  }
  if(id===8){
   for(let i=0;i<13;i++)house(i*70,310,43,2+i%3);
   for(let j=0;j<3;j++){
    let y=84+j*47;
    for(let x=0;x<850;x+=27){
     let h=y+32*Math.sin(x*.009+j);
     stroke60(H,1.3,x,h,x+27,y+32*Math.sin((x+27)*.009+j));stroke60(H,1,x,h,x,h+14);
     oval60(x,h+18,14,15,'#fa4b2638');oval60(x,h+18,6,8,S);rect(x-4,h+10,8,2,H);rect(x-4,h+25,8,2,H);rect(x,h+27,1,6,'#ffb566')
    }
   }
  }
  if(id===9){
   for(let x of [190,640]){cliff(x,165,102,335,H);house(x,181,50,4)}
   oval60(420,156,86,86,'#ffdc8770');for(let i=0;i<54;i++){const a=i*rad/54;stroke60(S,1,420+73*Math.cos(a),156+73*Math.sin(a),420+84*Math.cos(a),156+84*Math.sin(a))}
   oval60(420,259,95,61,H);oval60(420,151,45,55,H);oval60(420,99,17,15,H);
   oval60(420,164,36,42,'#b18b55');oval60(420,130,41,17,H);
   for(let d of [-1,1]){
    oval60(420+d*39,165,6,20,'#b18b55');stroke60(H,2,420+d*9,169,420+d*17,171,420+d*26,167);
    for(let j=0;j<7;j++)stroke60('#cf9e60',1,420+d*70,229+j*6,420+d*48,249+j*6,420,265+j*6)
   }
   oval60(420,156,2,3,S);stroke60(H,2,412,187,420,189,428,187)
  }
  if(id===10){
   for(let j=0;j<9;j++)cliff(106*j,79+R()*121,122,329,H);
   for(let x of [195,462,562,684])for(let i=0;i<51;i++){
    const X=x+R()*55,h=115+x%60;
    stroke60(i%3?'#badfdf9a':'#fffdebcd',R()*3,X,h,X-4,h+84,X-13,282);
    oval60(X+R()*45-35,277+R()*15,R()*23,R()*12,'#f6ffff65')
   }
   for(let j=0;j<48;j++)oval60(120+j*13,166+39*Math.sin(j*.14),9,7,'#385850bb');
   stroke60('#d4d8b9',2,113,164,97,157,86,134,81,149,63,121);
   poly(H,75,190,95,151,138,164,121,182,108,179,88,198);oval60(102,171,4,2,S)
  }
  if(id===4){
   for(let i=0;i<32;i++){
    c.save();c.translate(96+i*21,209+R()*74);c.rotate(R()-.5);const w=i%8?2:6,h=w*19;
    poly(H,-w,0,-w,-h,w,-h,w,0);stroke60('#fff2c3',1,0,0,0,-h);rect(-w*3,-h,6*w,4,H);rect(-w*.54,-h-w*5,w,5*w,H);
    stroke60('#be4337',2,0,-h-w*4,w*4,-h-w*5,w*7,-h-w*4);c.restore()
   }
   for(let j=0;j<7;j++)cliff(j*140,191+R()*55,118,320,H)
  }
  if(id===5){
   for(let x of [110,262,495,705]){
    const y=98+R()*64;cliff(x,y,106,301,H+'aa');
    poly('#e1f5f6',x-55,y+88,x-30,y+31,x,y-3,x+51,y+72,x+18,y+49,x+13,y+79,x-6,y+42)
   }
   for(let j=0;j<76;j++){
    let x=R()*840,y=216+R()*65,h=12+R()*51;
    for(let a=0;a<4;a++){const b=y+a*h*.2;poly(H,x,b-h*.62,x-h*.25,b,x+h*.25,b);stroke60('#f1fffc',1,x-h*.25,b,x,b-5,x+h*.25,b)}
   }
  }
  if(id===6){
   poly(H,140,297,343,145,460,145,752,305);
   for(let j=0;j<42;j++){
    let x=343+R()*117,d=(x-400)*2;
    stroke60(j%3?S:'#ffc66a',R()*4,x,145,x+d*.34,184,x+d*.43,213,x+d,304)
   }
   for(let i=0;i<64;i++){const x=R()*840;poly(H,x-30,0,x+R()*24,55+R()*80,x+27,0)}
   for(let i=0;i<8;i++)cliff(i*125,214+R()*56,103,333,H)
  }
  for(let j=0;j<84;j++)oval60(R()*840,252+R()*57,R()*152,R()*7,sky+'24')
 })
}
function backdrop(g){
 const m=g.stage;if(!m.far)panorama(m);
 const x=display.depth?g.cam.x-g.width/2:0,t=g.clock;
 c.drawImage(m.far,-100-x*.075,0,840,360);
 c.drawImage(m.mid,-100-x*.21,0,840,360);
 if(g.depth)underworld(g);
 if(display.effects)for(let j=0;j<12;j++)oval60((j*173+t*.29)%940-150,218+j*7,99,4,'#fff9e51d');
 c.save();rect(22,124,19,79,'#fbefd2d9');c.font='bold 13px serif';c.textAlign='center';c.fillStyle=m.hue;
 [...(g.depth?depths[g.mapId]:m.name)].forEach((v,j)=>c.fillText(v,31,140+15*j));rect(26,188,10,11,'#b03e2a');c.restore()
}
function platforms(g){
 drawSignal(g);
 const {hue,sun}=g.stage,t=g.clock;
 rect(-650,310,g.width+1300,500,hue);rect(0,310,g.width,2,'#ffedbe');
 for(let x=0;x<g.width;x+=30)stroke60('#fff5ca44',1,x,312,x-9,317,x+18,320);
 for(const prop of g.props||[])drawProp(g,prop);
 if(g.relic)drawRuin(g);
 if(g.relic)drawRelic(g.relic,g.clock);
 for(let [l,r,h,type,on,ttl] of g.tiles){
  if(!on){stroke60('#fff8d96b',1,l,h,r,h);continue}
  const ice=type==='ice',color=ice?'#a8efef':hue;
  if(type==='swing')for(let x of [l+8,r-8])stroke60(hue,1.3,x,h,x-Math.sin(t/58)*40,0);
  if(type==='rock')poly(hue,l,h,r,h,r,310,l,310);
  poly(color,l-3,h+1,r+4,h,r-8,h+7,l+15,h+9,l-3,h+4);
  if(type==='raft')for(let x=l+8;x<r;x+=14)stroke60('#c49c5f',2,x,h,x-2,h+6);
  if(type==='fragile')for(let x=l+15;x<r;x+=34)stroke60('#fff2da',1,x,h,x+4,h+3,x-1,h+8);
  if(type==='lift')for(let x of [l+7,r-7])stroke60('#ffc581',1,x-3,h+5,x,h+2,x+3,h+5);
  stroke60('#152021',3,l,h,r,h);stroke60(g.chaos&&ttl<40&&t%10<5?'#ff5343':'#fff5c4',1.45,l,h-1,r,h-1);
  for(let x of [l,r])rect(x-2,h-2,4,4,sun)
 }
}
function foreground(g){
 scenery(g);
 fragments(g);
 weather(g);
 boundaryWalls(g)
}
function thumb(id){
 const st=realms[id];return st.thumb??=layer(320,180,()=>{
  const g={p:[{y:310},{y:310}],effects:[],t:0};useStage(g,id,false);g.cam.x=g.width/2;c.scale(.5,.5);backdrop(g);
  c.translate(320,310);c.scale(625/g.width,1);c.translate(-g.width/2,-310);platforms(g);foreground(g)
 }).toDataURL('image/jpeg',.87)
}
function weather(g){
 if(!display.effects)return;
 const t=g.clock,{id,sun:S,hue:H}=g.stage;
 for(let i=0;i<16+display.quality*13;i++){
  const x=(i*317.43+t*(id===1?-.8:.26)+120000+Math.sin(t*.035+i)*13)%g.width,y=(i*37+t*([.18,4,.68,.4,.6,.68,-1.4,6,-.3,.23,3][id]))%340;
  if(id===4)stroke60('#dde8f2ab',1,x,y,x+10,y-3);else if(id===9)petal(x,y,i,.67,'#ffe18a');else if(id===10)stroke60('#c2ffffbb',1.1,x,y,x-1,y+5);else if(id===1||id===7)stroke60('#e0fcffc0',.75,x,y,x-4,y+14);
  else if(id===2)petal(x,y,Math.sin(i+t*.06),.74,i%2?'#ffcad5':'#e55b80');
  else if(id===3)oval60(x,y,3,1,'#f5b951',t*.03+i);
  else oval60(x,(y+340)%340,1.6,1.5,id===5?'white':S+'b0')
 }
}
function drawSignal(g){
 if(!g.signal)return;
 const {x,r,life}=g.signal,{id,sun:S}=g.stage,h=id===6?260:0;
 const col=[5,6,7].includes(id)?'#ff7142':'#67fce6';
 rect(x-r,h,r*2,310-h,col+(life>0?'23':'79'));rect(x-r,307,r*2,3,col);
 const u=Math.max(0,life/60);rect(x-r*u,303,2*r*u,2,'#fffadc');
 glyph(['','潮涌 →','← 花风','震瓦','剑震','霜冻','灼烧','落雷','潜影','莲升','飞瀑'][id],x,292,'#ffefb8',12);
 if(life>0)return;
 if(id===7)for(let i=0;i<4;i++){
  const path=[];for(let j=0;j<=17;j++)path.push(x+Math.sin(i*12+j*25+life*.3)*r*.84,j*18);
  stroke60('#9460ff',6,...path);stroke60('#ffffff',1.75,...path)
 }
 else for(let j=0;j<19;j++){
  const a=x+r*Math.cos(j*3),y=310+life*(1+j*.51);
  stroke60(S,1.5,a,y,a+Math.sin(j)*10,y+24)
 }
}
function fragments(g){
 if(!display.effects)return;
 const {id,hue:H,sun:S}=g.stage;
 for(const e of g.effects){
  if(!['hit','heavy','dust','wallBurst','ultimate','guard'].includes(e.type))continue;
  const f=e.max-e.n;if(f>18)continue;
  const y=Math.min(310,...g.tiles.filter(([l,r,h,,on])=>on&&e.x>=l&&e.x<=r&&h>=e.y-5).map(q=>q[2]));
  for(let j=0;j<6+display.quality*2;j++){
   const x=e.x+Math.cos(j*5)*f*2.6,h=y-(1+j%6)*f*.74+f*f*.19;
   if(h>y)continue;
   if([1,5,10].includes(id))stroke60('#e9fffc',1.8,x,h,x-j%5,h+4);
   else if(id===2)petal(x,h,Math.cos(f),.9,'#ff9bb9');
   else poly(j%2?H:S,x,h,x+3,h-4,x+5,h+2,x+1,h+3)
  }
  if(e.finishing)for(let d of [-1,1])stroke60('#100f11',1.8,e.x,y,e.x+18*d,y+6,e.x+34*d,y+2,e.x+52*d,y+8)
 }
}
// 战场边缘的近景只占落脚线下方，避免遮挡起手和身位。
function scenery(g){
 const {id,sun:S,hue:H}=g.stage,t=g.clock;
 for(let j=0;j<42;j++){
  const x=(j*43.7+Math.sin(t*.023+j)*4)%g.width,y=323+13*Math.sin(j*37+t*.017);
  switch(id){
   case 1:case 10:
    stroke60('#ade3df88',1,x,y,x+26,y-1,x+33,y+1);
    if(id===1&&j%3===0)oval60(x,y,8,2,'#73997c',-.44);
    break;
   case 2:petal(x,y,j,.9,j%3?'#ffbfcc':'#bb505c');break;
   case 3:case 7:
    stroke60(id===3?'#d9ac74':'#8394c5',1,x,313,x-7,322,x+7,325,x+17,320);break;
   case 4:poly('#748585',x,326,x+3,314,x+8,321,x+12,318,x+17,329);break;
   case 5:poly('#ccefeeaa',x,312,x+8,326+6*Math.cos(j),x+12,312);break;
   case 6:stroke60('#fe8239',2,x,y,x+8,y-3,x+15,y+1,x+21,y-2);break;
   case 8:oval60(x,y,6,2,'#fb612950');rect(x,y,3,1,S);break;
   case 9:for(let i=-1;i<=1;i++)oval60(x+i*4,y,2,5,'#efd08d90',i*.74)
  }
 }
}

// 空气墙以金色游丝和菱形符印标示。接近时显形，离开后淡去。
function boundaryWalls(g){
 const t=g.t,glint='#ffe7a4';
 for(const right of [false,true]){
  c.save();if(right){c.translate(g.width,0);c.scale(-1,1)}
  c.translate(wallInset,0);
  const dist=Math.min(...g.p.map(p=>right?g.width-p.x:p.x));
  const u=cap(1-(dist-14)/116,0,1),color=g.stage?.sun||'#df8956';
  const wash=c.createLinearGradient(-45,0,10,0);
  wash.addColorStop(0,'#16293600');wash.addColorStop(.8,'#13222f99');wash.addColorStop(1,'#18293900');
  rect(-45,-300,55,610,wash);
  c.globalAlpha=.52+u*.48;
  stroke60('#16202aaf',3,0,-80,0,310);stroke60(glint,1.1+u,0,-80,0,310);
  for(let i=0;i<3;i++){
   const path=[];for(let y=0;y<=310;y+=5)path.push(-5-i*3+Math.sin(y*.07+t*.035+i*2)*(2+u*4),y);
   skyStroke(path,i===0?color:glint,.68)
  }
  for(let y=32;y<303;y+=52){
   const r=3+u*2;
   poly('#233037',0,y-r*2,-r,y,0,y+2*r,r,y);
   stroke60(glint,1,0,y-2*r,-r,y,0,y+2*r,r,y,0,y-2*r);oval60(0,y,1.6,2.6,color)
  }
  for(let i=0;i<15;i++){
   const y=309-(t*.64+i*47)%280;
   stroke60(glint,1,-4-i%8,y,-4-i%8,y+2+i%4)
  }
  for(let p of g.p)if((right?g.width-p.x:p.x)<19){
   const y=p.y-27;stroke60('#fffce4',2,0,y-21,0,y+21);
   for(let j=0;j<2;j++)skyRing(-2,y,5+j*5,22+j*8,glint,1)
  }
  for(const e of g.effects)if(e.type==='wallBurst'&&right===(e.x>g.width/2))skyRing(0,e.y,2*(e.max-e.n),3*(e.max-e.n),glint,1.5);
  c.restore()
 }
}
function drawProp(g,s){
 const t=g.clock,f=Math.sin(t*.06),a='#ffe3a0',k='#24303a',h={bell:'#ffbb59',wind:'#76f6ed',spring:'#a7ffbc',gate:'#ec99ff'}[s.type];
 c.save();c.translate(s.x,310);
 if(s.burst){
  const r=(24-s.burst)/24;
  skyRing(0,-20,3+r*(s.type==='bell'?158:38),9+r*34,h,2)
 }
 c.globalAlpha=s.cd?.36:.9;
 oval60(0,-2,26,4,k);skyRing(0,-3,26,4,h,1);
 if(s.type==='bell'){
  for(const x of [-17,17])stroke60(k,3,x,0,x,-50);
  stroke60(k,4,-23,-50,23,-50);stroke60(a,1,-23,-52,23,-52);
  c.save();c.translate(0,-49);c.rotate(Math.sin(s.burst*.8)*s.burst/82);
  stroke60(a,2,0,0,0,9);oval60(0,29,3,4,k);
  poly(k,-12,29,-8,10,0,5,8,10,12,29);
  for(let y of [12,21,26])stroke60(h,2,-y*.4,y,y*.4,y);c.restore()
 }else if(s.type==='wind'){
  stroke60(k,2,-9,0,-9,-51);oval60(-9,-51,3,3,a);
  poly('#184a55',-9,-48,14,-44+f*4,8,-37,14,-27+f*3,-9,-30);
  stroke60(h,1.6,-9,-48,14,-44+f*4);stroke60(h,1.6,-4,-42,4,-38,-4,-34)
 }else if(s.type==='gate'){
  for(let j=0;j<4;j++)skyRing(0,-28,14+j+f,26+j,h,j===0?2:.5);
  oval60(0,-28,14,26,'#27194585');
  for(let j=0;j<6;j++)oval60(15*Math.cos(j+t*.04),-28+27*Math.sin(j+t*.04),2,2,a)
 }else{
  poly(k,-20,-16,20,-16,12,-5,-12,-5);oval60(0,-16,19,3,h);
  for(let j=-2;j<=2;j++){const y=-22-(t+110+j*41)%22;oval60(j*5,y,1.6,2,h)}
  for(let j=-1;j<=1;j++)oval60(j*5,-24+f*3,3,8,a,j*.73);
  if(Math.max(...s.hold))stroke60(h,3,-22,-5,-22+44*Math.max(...s.hold)/24,-5)
 }
 c.globalAlpha=1;
 const label=s.cd?Math.ceil(s.cd/60)+'s':({bell:'击钟',wind:'冲刺',spring:'格挡',gate:'冲刺'}[s.type]);
 glyph(label,0,12,s.cd?'#ede4c9':h,10);
 c.restore()
}
function drawRelic(s,t){
 const {x,kind,age}=s,col=kind==='净莲'?'#bbffcb':kind==='涌泉'?'#88e9ff':'#ffd599';
 c.save();c.translate(x,310);
 if(age&&kind==='弩机'){
  if(age<=24)stroke60('#ff894a',1+age/14,0,-28,s.dir*430,-28);
  else{const dx=s.bolt-x;stroke60(col,3,dx-s.dir*21,-28,dx,-28);poly('#fff5d2',dx+8*s.dir,-28,dx-5*s.dir,-33,dx-5*s.dir,-23)}
 }else if(age)for(let i=-5;i<=5;i++)oval60(i*6,-age*(kind==='涌泉'?4:2)+i*i,2,5,col,i*.25);
 c.globalAlpha=s.cd?.56:1;
 oval60(0,-3,23,5,'#1f2433');skyRing(0,-4,22,5,col,1.4);
 if(kind==='弩机'){stroke60(col,2,-18,-22,0,-10,18,-22,0,-16,-18,-22);stroke60('#b86f47',5,0,-22,0,-4)}
 else if(kind==='净莲'){for(let j=-2;j<=2;j++)oval60(j*5,-13+Math.abs(j)*2,4,10,j%2?'#75c295':col,j*.56)}
 else for(let j=-1;j<=1;j++)stroke60(col,2,j*8,-7,j*9,-21-Math.cos(t*.09+j)*4,j*13,-16);
 rect(-21,-39,42,13,'#14222cee');glyph(s.cd?Math.ceil(s.cd/60)+'s':kind,0,-29,col,10);c.restore()
}

function underworld(g){
 const k=g.mapId,ink='#091420',fire=k===5||k===10?'#75faff':k===7?'#ccacff':'#ff9953';
 grad(0,360,ink,g.stage.hue+'bf',ink);
 for(let i=-1;i<12;i++){
  const x=i*70-(g.cam.x-416)*.1,y=67+Math.sin(i*13+k)*43;
  if([3,7,8,9].includes(k)){
   rect(x,0,13,360,'#081322ad');rect(x,48,71,9,ink);line(x+22,0,x+22,y,'#17151c',2);
   glow(x+22,y,49,fire+'77');rect(x+17,y,10,21,fire);rect(x+16,y,12,3,ink)
  }else{
   poly('#091622ce',x-44,-8,x+45,-8,x+12,y+28,x,y-5);
   poly('#101e2bca',x-56,360,x+19,180+y,x+34,234+y,x+67,360);
   line(x+11,0,x+12,y+23,fire+'55',1)
  }
  for(let j=0;j<5;j++)rect(x+j*14,(i*97+j*33+900-g.clock*(.25+j*.08)%360)%360,2,4,fire+'99')
 }
 glyph(depths[k],320,95,'#ffe5aa',14)
}
function drawRuin(g){
 const h=g.hazard,k=g.mapId;
 if(!g.depth){
  for(let i=0;i<3;i++)poly(i<g.cracks?'#ff632a':'#ffeacd',398+i*18,322,405+i*18,317,412+i*18,322,405+i*18,327);
  if(g.cracks)for(let d of [-1,1])for(let i=0;i<g.cracks*6;i++){
   const x=g.breach+d*17*i,y=310+(i%3)*5;
   stroke60('#ff7037',3,x,y,x+9*d,y+9,x+17*d,310+(i+1)%3*5);
   line(x,y,x+9*d,y+9,'#fff6b4',1)
  }
 }
 if(k===1&&(!g.objectReady||h?.kind==='竹')){
  c.save();c.translate(260,310);c.rotate(h?h.dir*Math.min(1,(h.t/23)**2)*1.56:0);
  for(let i=1;i<=6;i++){rect(-4,-25*i,9,24,'#1a5347');rect(-3,-25*i,2,24,'#91cb84');rect(-5,-25*i,11,2,'#c5eaa6')}
  for(let d of [-1,1])for(let i=0;i<5;i++)poly('#387655',0,-131+i*8,d*(36-i*3),-144+i*12,0,-124+i*8);
  c.restore()
 }
 if(k===4&&!g.objectReady){
  const x=g.sword===null?260:g.p[g.sword].x,y=g.sword===null?309:g.p[g.sword].y-68;
  line(x,y,x+9,y-40,'#fff4be',3);line(x-3,y-31,x+17,y-26,'#ee9350',4);
  if(g.sword===null)glyph('↓ 拔剑',x,258,'#ffdc84',10)
 }
 if(h?.kind==='剑')for(let i=0;i<5;i++)strokeArc(h.x-h.dir*(21+i*5),257,h.x+h.dir*18,284,h.x-h.dir*(21+i*5),310,i?'#f4a039aa':'#ffffcf',3);
 if(h?.kind==='雷'){
  rect(h.x-116,306,232,4,'#68eeff');
  for(let i=-116;i<116;i+=8)line(h.x+i,306,h.x+i+8,306-Math.abs(Math.sin(i+h.t))*(h.t<20?6:32),'#b7faff',2)
 }
 if(g.landed){
  const f=32-g.landed;
  for(const p of g.p)skyRing(p.x,309,12+f*5,3+f*.5,'#ffce7a',g.landed/9,0);
  rocks(g,416,310,f,1)
 }
}
function rocks(g,x,y,t,size){
 for(let i=0;i<(display.effects?74:18);i++){
  const d=i%2?1:-1,u=(i*73%101)/100,w=(i%6+2)*size;
  c.save();c.translate(x+d*(6+t*(1+u*9)),y-t*(2+i%13)+.34*t*t);c.rotate(i+t*d*.21);
  poly('#0b1725',-w,-w,w*2,-w*.6,w,w,-w*.8,w*.6);
  poly(i%3?'#ad6945':'#ffe5a0',-w,-w,w*2,-w*.6,0,-w*.2);
  c.restore()
 }
}
function drawCollapse(g,shake){
 const t=g.drop,k=g.mapId,hot=[1,5,10].includes(k)?'#75faff':'#ff8938',f=cap((t-8)/34,0,1),v=f*f;
 const x=320+(g.breach-g.cam.x)*g.cam.z;
 if(t<10)backdrop(g);else underworld(g);
 rect(-10,-10,670,390,'#080b18a6');
 if(shake)c.translate(Math.sin(t*3)*5*(1-f),Math.cos(t*2)*3);
 for(let i=0;i<47;i++){
  const u=(i*89)%660,y=(900+i*133-v*1750)%510-100;
  line(u,y,u,y+20+i%7*13,i%4?'#ffefce52':hot,1+i%3)
 }
 const floor=292-v*695;
 for(let d of [-1,1]){
  c.save();c.translate(x+d*t*2,floor);c.rotate(-d*t*.026);
  for(let j=0;j<14;j++){
   const a=j*52*d,b=a+52*d;
   poly('#182435',a,0,b,0,b,29+j%4*8,a+20*d,59,a,24);
   line(a,0,b,0,hot,5);line(a,3,b,3,'#fff7c6',2)
  }
  c.restore()
 }
 if(t<21){
  glow(x,floor,190,hot+'99');
  for(let j=0;j<18;j++){
   const a=j*2.4,r=50+t*19;
   poly(j%2?hot:'#fff1bc',x-4,floor,x+Math.sin(a)*r,floor-Math.abs(Math.cos(a))*r,x+5,floor)
  }
  skyRing(x,floor,31*t,6*t,'#fff4ba',4,0)
 }
 for(let j=0;j<12;j++){
  const a=(j*197)%700-30,y=(j*111+820-v*720)%570-130;
  c.save();c.translate(a,y);c.rotate(j+t*.07);rect(-36,-6,72,13,'#111c28');rect(-36,-6,72,3,hot);c.restore()
 }
 for(const p of g.p){
  const a=(320+(p.x-g.cam.x)*g.cam.z)*(1-f)+(p.x<=g.p[1-p.i].x?242:398)*f;
  const y=285-115*Math.sin(f*Math.PI);
  c.save();c.translate(a,y);c.scale(1.25,1.25);c.rotate(p.d*Math.sin(f*Math.PI)*(p.stun?2.8:-.42));
  cat({...p,x:0,y:0,a:'',ground:false,vy:10,trail:[]},g.t+t);c.restore()
 }
 rocks(g,x,298-v*288,t,1.75);
 if(t>30)rect(-10,310+(42-t)*16,670,60,g.stage.hue);
 rect(-10,-10,670,37,'#07121c');rect(-10,333,670,38,'#07121c');
 glyph('破 境  ·  '+depths[k],320,66,'#ffe3aa',21)
}
