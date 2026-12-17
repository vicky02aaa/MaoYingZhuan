'use strict';
// 纸纤维与山脊只在首次绘制时生成，独立种子避免改变战斗随机序列。
let scrollPaper;
function ricePaper(){
 let s=91827;
 const rnd=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
 return layer(1920,1080,()=>{
  c.scale(3,3);c.lineCap='round';c.lineJoin='round';
  grad(0,360,'#d2c8ac','#f6eed8','#e7dec4','#c7c6ae');
  for(let i=0;i<900;i++)oval60(rnd()*640,rnd()*360,rnd()*43,rnd()*21,i%3?'#88725006':'#fffdf410',rnd());
  for(let i=0;i<52;i++)oval60(370+rnd()*1.6,133+rnd()*1.5,30+rnd()*2,30+rnd()*2,'#c3473020');
  function ridge(cx,cy,w,base,color){
   const top=[];
   let noise=0;
   for(let i=-80;i<=80;i++){
    const u=i/80;noise=noise*.91+(rnd()-.49)*5;
    const y=cy+(base-cy)*(1-Math.exp(-3*u*u))+noise+Math.sin(u*13+cx)*4;
    top.push([cx+w*u,y])
   }
   const wash=c.createLinearGradient(0,cy,0,base);
   wash.addColorStop(0,color);wash.addColorStop(1,'#8c9a9000');
   c.fillStyle=wash;c.beginPath();c.moveTo(cx-w,base);
   for(const [x,y] of top)c.lineTo(x,y);
   c.lineTo(cx+w,base);c.fill();
   c.save();c.clip();
   for(let j=0;j<520;j++){
    const [x,y]=top[Math.floor(rnd()*160)],h=rnd()*65;
    c.globalAlpha=rnd()*.18;
    stroke60(j%4?color:'#fff7dd',rnd()*2.3,x,y,x-h*.12,y+h*.4,x-h*.38,y+h*.7,x-h*.43,y+h)
   }
   c.restore();
   for(const [x,y] of top)if(rnd()>.57)oval60(x,y-rnd()*2,rnd()*2.4,rnd()*1.7,color)
  }
  for(let i=0;i<13;i++)ridge(i*57-20,112+rnd()*62,60+rnd()*79,218,'#6e80806e');
  for(const [x,y,w] of [[-3,81,125],[105,104,109],[200,146,92],[292,187,97],[476,144,114],[560,95,82],[654,76,145]])ridge(x,y,w,244,'#35585ac1');
  for(let i=0;i<150;i++)oval60(rnd()*640,182+rnd()*70,10+rnd()*86,1+rnd()*7,'#fff6dc25');
  // 崖顶古塔
  c.save();c.translate(493,185);c.fillStyle='#303f3d';
  for(let i=0;i<5;i++){
   const w=15-i*1.7,y=-i*10;
   c.fillRect(-w*.62,y-11,w*1.24,12);
   for(let j=-1;j<=1;j++) {c.fillStyle='#bfa47d';c.fillRect(j*w*.32,y-6,1.25,4);c.fillStyle='#303f3d'}
   poly('#273b3b',-w-3,y-12,-w,y-10,-4,y-14,0,y-18,4,y-14,w,y-10,w+3,y-12,w,y-7,0,y-9,-w,y-7)
  }
  stroke60('#24383b',1,0,-55,0,-66);c.restore();
  ridge(505,177,137,252,'#263a39ec');ridge(79,163,135,258,'#2b4443db');
  grad(236,74,'#bac3b685','#e9e6d1','#9fafa3');
  for(let j=0;j<570;j++){
   const x=rnd()*640,y=236+rnd()*74;
   stroke60(Math.abs(x-370)<24?'#c551364d':j%2?'#4c625d3d':'#fff8e5be',rnd()*1.1,x,y,x+rnd()*33,y)
  }
  for(let i=0;i<6;i++){
   const x=277+i*13,y=134+Math.sin(i)*7;
   stroke60('#39403a',.87,x-4,y-1,x-1,y,x,y+2,x+2,y-1,x+5,y-3)
  }
  // 近景苍松
  function pine(x,y,a,l,b,d){
   const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;
   stroke60('#1d3130',b,x,y,(x+X)/2+3,(y+Y)/2-3,X,Y);
   if(d){
    pine(X,Y,a+.52*rnd(),l*.74,b*.61,d-1);
    pine(X,Y,a-.83*rnd(),l*.66,b*.54,d-1)
   }else for(let j=0;j<65;j++){
    const u=rnd()*2-1;oval60(X+u*16,Y+rnd()*6+u*u*4,rnd()*4,rnd()*2.6,j%4?'#172d2bdd':'#40534bce',rnd()*.8-.4)
   }
  }
  pine(-21,235,-1,58,13,4);pine(659,241,-2.38,53,12,4);
  // 以留白隔开人物脚下的实线与远处倒影。
  for(let i=0;i<2200;i++){
   const x=rnd()*640,y=310+rnd()*51;
   stroke60(i%4?'#34444128':'#fff9df99',rnd()*1.7,x,y,x+rnd()*25,y+rnd()*1.4)
  }
  for(let j=0;j<36;j++){
   const x=j*19-8;
   stroke60('#1d2929',2.7,x,311,x+20,311+rnd());stroke60('#48555072',.8,x,313,x-8,323)
  }
  c.translate(-130,0);for(let i=0;i<76000;i++){
   const x=rnd()*640,y=rnd()*360;c.fillStyle=i%3?'#2c261521':'#fffeea47';c.fillRect(x,y,rnd()*1.38,.36)
  }
  c.translate(130,0);rect(28,86,20,84,'#f5ebd4bd');c.font='bold 13px serif';c.textAlign='center';c.fillStyle='#192f30';
  for(const [j,v] of [...'烟雨竹渡'].entries())c.fillText(v,38,101+j*15);
  c.fillStyle='#eee3c5';rect(32,152,12,13,'#a83727');c.font='10px serif';c.fillStyle='#fff5dd';c.fillText('影',38,162)
 })
}
function inkStage(g,t,pan){
 scrollPaper??=ricePaper();c.drawImage(scrollPaper,-6+pan*.16,0,652,360);
 if(!g.flat)for(const [x,X,y] of pads){
   poly('#253332',x-4,y+1,x+7,y-1,X,y-1,X+4,y+2,X-16,y+4,x+15,y+6);
   stroke60('#b3b7a5',.9,x+7,y+2,X-4,y+1)
 }
 if(display.effects)for(let j=0;j<23;j++)petal((j*179+t*.3)%665-12,(j*37+t*(.19+j%4*.04))%315,Math.sin(j+t*.03),j%3?.46:.72,j%4?'#8b392ab3':'#34393280')
}
// 主锋、飞白与溅墨沿同一条挥击轨迹取样。
function brushTrace(points,w){
 c.save();c.lineJoin='round';c.lineCap='round';
 for(let j=2;j<points.length;j+=2){
  const u=j/points.length,b=w*(.18+.96*Math.sin(u*Math.PI));
  const x=points[j-2],y=points[j-1],X=points[j],Y=points[j+1];
  stroke60('#101f20dc',b,x,y,X,Y);
  for(let i=1;i<4;i++){
   const d=b*(i*.33-.6);
   stroke60(i===1?'#fff6da80':'#2027269f',.55,x+d,y-d,X+d+.5*Math.sin(j),Y-d)
  }
  if(j%6===0)oval60(X+Math.sin(j)*b,Y+Math.cos(j)*b,1.7,.74,'#122221ba',j)
 }
 c.restore()
}
const mineral=['#ae3627','#287373','#c45825','#695179','#ba2945','#407d83','#993b29','#478e9b','#794779','#bd7628'];
function washClothes(k,ghost){
 const row=designs[k].slice();
 row[3]=ghost?'#182623':(k===7||k===1?'#828d87':'#192a2c');
 row[4]=ghost?'#25332e':['#41413b','#faf1d8','#9f4932','#484857','#85233b','#506463','#78342b','#f9f3da','#4c394f','#aa612d'][k];
 if(ghost)row.fill('#203433',0,3);
 return row
}
function robe(k,wind,accent){
 c.save();c.rotate(wind*.015);
 const paper=k===7||k===1?'#e6e3cc':'#213434';
 shape60(paper,'M-7 -5 Q-13 8 -20 16 L-13 14 L-15 18 Q-3 14 0 5 L8 14 L14 12 L5 -5Z','#182423',.8);
 shape60('#121b1d59','M-3 -2Q-7 8 -16 15L-6 10L-9 15L1 3Z',null);
 stroke60(accent,1,-15,15,-6,11,0,1);stroke60('#efe2bf',.6,3,5,8,12,13,11);
 c.restore()
}
function drawRift(e){
 const x=e.x,r=e.r,y=e.y-35,dy=[-6,21,-24][e.stage]*e.d;
 const pulse=e.age/e.wait;
 c.save();
 const path=[x-r,y-dy,x,y,x+r,y+dy];
 if(display.effects){
   brushTrace(path,pulse<1?1+4*pulse:10);
   for(let i=0;i<13;i++){
    let a=(i-6)/6,d=Math.sin(i*2.37)*15*(1-pulse);
    stroke60('#224447',1,x+a*r,y+a*dy+d,x+a*r+2,y+a*dy+d-2)
   }
 }
 skyStroke(path,pulse<1?'#e5b369':'#fffafa',pulse<1?1:2);
 c.restore()
}
function oneSky(p,x,y,f){
 c.save();
 if(f<0){
  const u=cap(1+f/20,0,1);
  c.beginPath();c.moveTo(0,92);c.lineTo(640,63);c.lineTo(640,179);c.lineTo(0,205);c.clip();
  rect(0,60,640,150,'#efe8d5');
  for(let j=0;j<14;j++)brushTrace([0,99+j*8,183,85+j*6,400,86+j*6,640,64+j*7],j%4+1);
  c.translate(p.i?126:510,153);c.scale(p.i?8:-8,8);c.translate((1-u)*8,0);
  face60(5,'#ce812c','attack',40)
 }else{
  const path=[0,y+43,217,y+16,428,y-15,640,y-42];
  brushTrace(path,24);skyStroke(path,'#ffe9a8',1.7);
  for(let j=0;j<32;j++)petal(x+Math.sin(j*7)*f*11,y+Math.cos(j*4)*f*6,j+f*.06,1.15,'#211e1a')
 }
 c.restore()
}
function swordKnot(p,t){
 const flash=p.a==='art5'&&p.f===4&&p.charge>=18&&p.charge<=26;
 if(flash||p.channel){
  const x=5,y=-5;
  stroke60('#4d2b20',3,x-11,y,x+15,y);
  stroke60('#ffdc71',1.7,x-13,y,x+16,y);
  poly('#fff8d2',x-3,y,x,y-13,x+3,y,x,y+11)
 }
 if(p.awake||p.a==='sky5'&&p.boost){
   for(let i=0;i<3;i++){
     c.save();c.translate(-18-i*6,-19+Math.sin(t*.15+i)*3);c.rotate(.54-i*.4);
     shape60('#e9dfb8','M-21 -1L-4 -1L1 0L-4 1L-21 1L-25 0Z','#193d3b',.8);c.restore()
   }
 }
}
