// 重心、沉腰、刃角、前后手、步幅、提膝。方向分别编排，按原出手帧对齐。
const throws656=[
 [[23,4,-.2,31,-17,-24,-5,21,0],[-11,-6,-1.3,17,-43,-24,-3,15,23],[24,10,.8,24,8,-20,-26,22,0]],
 [[7,-3,-.5,25,-21,-21,-29,15,16],[-6,-5,-1.9,1,-44,19,-31,12,9],[16,6,.5,31,1,-16,-9,20,0]],
 [[18,1,0,32,-14,19,-10,19,0],[1,-4,-1.5,12,-42,-12,-41,19,0],[11,11,1,21,10,7,6,24,0]],
 [[-9,-3,-1.4,8,-43,22,-12,12,20],[-14,-7,-1.7,-4,-43,-25,-4,17,25],[21,10,1.4,13,11,-28,-15,25,0]],
 [[18,2,-.9,22,-34,-23,2,22,9],[-9,-7,-1,19,-39,-19,-39,16,21],[10,9,.9,27,5,-27,5,24,0]],
 [[28,7,-.18,30,-16,-17,0,28,0],[6,-6,-1.32,18,-38,12,-31,19,14],[26,12,.12,34,-1,-29,-7,30,0]],
 [[19,10,.65,22,3,16,0,26,0],[-12,-2,-1.32,12,-42,9,-35,22,0],[8,12,1.56,10,9,7,3,27,0]],
 [[-4,-3,-.6,29,-22,-21,-5,12,23],[-9,-8,-1.8,1,-44,24,-13,13,22],[12,8,.6,23,4,-22,-30,18,0]],
 [[24,3,-.21,34,-14,-28,-20,24,0],[-7,-4,-1.2,19,-40,-25,-19,13,17],[23,12,.88,21,8,-30,-12,26,0]],
 [[14,4,0,32,-14,9,-18,21,0],[-4,-4,-1.5,15,-42,-9,-42,15,12],[0,10,1.5,14,7,-14,7,23,0]]
];
function rangePose(p,m,tilt){
 const k=p.kind,l=p.lane||0,[lean,hip,a,x,y,b,h,z,knee]=throws656[k][l===1?1:l?2:0];
 const f=p.f-m[0],u=cap((f+4)/5,0,1),v=cap((f-m[1]-1)/Math.max(1,m[2]-1),0,1);
 const q=(1-(1-u)**3)*(1-v*v),w=Math.sin(Math.PI*cap(p.f/Math.max(1,m[0]-1),0,1))*(1-q);
 const arch=l<0||k===6?-1:1;
 return {lean:tilt+(lean-tilt)*q-(l>0?-12:13)*w,hip:hip*q+5*arch*w,
 angle:a*q+arch*2*w,foot(d,X,Y){return [X*(1-q)+d*z*q-d*w*4,Y-(d>0?knee*q+6*w:0)]},
 wrist(d,X,Y){return [X*(1-q-w)+(d>0?x:b)*q+(d>0?-18:14)*w,Y*(1-q-w)+(d>0?y:h)*q+(-17+arch*17)*w-11*Math.sin(u*Math.PI)]}}
}
function wing656(x,y,r,a,k){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
 for(let i=0;i<4;i++){
  c.rotate(-.22);poly(k,0,0,-18+i,-5,-33+i*4,-17,-12,-11);
  skyStroke([0,0,-13,-7,-29+i*4,-15],'#fffedb',.8)
 }
 c.restore()
}
function flightArt(s,t,k){
 const a=s.age;
 if(s.source===0||s.source===7){
  for(let j of [-1,1]){
   c.save();c.scale(1,j);wing656(2,0,s.source===7?1.38:1.16,1+.38*Math.sin(a*.56),s.source===7?k:'#182333');c.restore()
  }
 }else if(s.source===1){
  for(let j of [-1,1])skyRing(0,0,24,8,j>0?'#fffdfa':k,2,j*a*.2)
 }else if(s.source===2){
  for(let j=0;j<7;j++)poly(j%2?k:'#ed5221',-5,0,-25-18*Math.sin(j+a),Math.cos(j*4+a)*10,3,4-j)
 }else if(s.source===9)skySeal(0,0,14+Math.min(20,a),a*.09,k,12)
}
function rangeArt(s,t,debug){
 const {mode:m,dir:d,aim:X,base:B,ox:O,oy:Y}=s,k=s.bladeForm===2?'#ffac45':s.bladeForm===1?'#64ffec':scar[s.source],white='#fffde6',f=s.age-s.wait;
 const line=(pts,w=5)=>{skyStroke(pts,'#142037',w+2);skyStroke(pts,k,w);skyStroke(pts,white,w*.29)};
 c.save();c.lineCap='round';c.lineJoin='round';
 if(s.spent)c.globalAlpha=s.spent/8;
 for(const [L,T,W,H] of s.boxes){
  const x=L+W/2,y=T+H/2,r=W/2,b=T+H;
  if(f<0){
   const z=1+(-f/s.wait);
   c.setLineDash([5,4]);skyRing(x,y,r,H/2,k,1.5);c.setLineDash([]);
   skyRing(x,y,13*z,13*z,white,1);skyRing(x,y,12,12,k,2);
   if(s.lane>0)skyStroke([X,s.top,X,B],k+'a2',2);
   if(s.lane<0)skyRing(x,b-2,r,6,white);
   continue
  }
  if(display.effects)glow(x,y,Math.min(70,Math.max(r,H/2)+14),k+'a8');
  switch(m){
  case 'bolt':
   skySeal(x,T+9,18,t*.14,k,5);
   line([x,T+9,x-15,y+9,x+9,y-6,x,b],8);
   skyRing(x,b,r,6,white,2);break;
  case 'storm':
   for(let i=0;i<4;i++)skyRing(x,T+H*i/4,r+6,8,i%2?k:white,2,.19*Math.sin(t+i));
   skySeal(x,y,r*.86,t*.08,k,9);
   for(let i=-1;i<=1;i++)boltPath(x+i*r*.65,T,x+i*r*.33,b,t+i*5,k);
   skyRing(x,b,r,6,white,2);break;
  case 'draw':case 'shear':case 'split':{
   const vert=m==='split',a=vert?[x,T,x,b]:[L,y,L+W,y];
   if(s.bladeForm===2)for(let n of [-1,1])skyStroke(vert?[x+18*n,T,x+18*n,b]:[L,y+n*9,L+W,y+n*9],'#ef9228',2);
   if(s.bladeForm===1)for(let n=1;n<=3;n++)skyStroke([x-n*d*17,y-18,x-n*d*17+12,y+12],'#83fff9',2);
   skyStroke(a,'#101427',13);skyStroke(a,k,7);skyStroke(a,white,2);
   for(let j of [-1,1])poly(k+'b8',...a,...(vert?[x+j*r,y+j*20]:[X+j*44,y+j*H*.45]));
   skyRing(vert?x:X,y,29,4,white,1.5,vert?.1:-.97);break
  }
  case 'hook':{
   const dx=x-O,dy=y-Y+31,n=Math.ceil(Math.hypot(dx,dy)/9);
   for(let i=0;i<n;i++)skyRing(O+dx*i/n,Y-31+dy*i/n,6,i%2?1:3,i%2?k:white,1.7,Math.atan2(dy,dx));
   line([x-d*14,y+9,x+d*12,y,x+d*7,y-14,x-d*8,y-16],6);break
  }
  case 'pincer':
   c.save();c.translate(x,y);c.rotate((x<X?0:Math.PI)+.36);
   c.fillStyle=k;c.strokeStyle=white;c.lineWidth=1.4;c.beginPath();c.moveTo(-18,-31);c.quadraticCurveTo(40,0,-18,31);c.quadraticCurveTo(9,0,-18,-31);c.fill();c.stroke();c.restore();break;
  case 'wire':
   for(let j of [-1,1])line([L,y,x-16,y+j*10,x,y-j*12,x+17,y+j*9,L+W,y],3);
   skySeal(x,y,14,t*.3,k,5);break;
  case 'fault':case 'sink':case 'spire':
   skyRing(x,b,r,8,'#17121d',6);
   for(let j=-2;j<=2;j++){
    const a=x+j*r*.34,h=H*(1-Math.abs(j)*.21),u=a+(m==='sink'?-j*7:d*10);
    poly('#221f30',a-12,b,u-9,b-h*.7,u,b-h,u+8,b-h*.87,a+13,b);
    poly(k,u,b-h,u+8,b-h*.87,a+13,b,a+2,b-h*.66);
    skyStroke([a-10,b,u-9,b-h*.7,u,b-h],white,1)
   }break;
  case 'tide':case 'falls':
   for(let i=-2;i<=2;i++)iceSpear(x+i*r*.37,m==='falls'?T:b,10,H*(.86+.14*Math.cos(t+i)),m==='falls'?Math.PI:-.44*d);
   snowStar(x,y,14,t*.12);break;
  case 'meteor':case 'fuse':
   for(let i=-4;i<=4;i++){
    const u=x+i*r/5;
    poly(i%2?'#ee3921':'#ff9e20',u-13,b-3,u+6*Math.sin(i+t),T-14*Math.cos(i*7+t),u+12,b-3)
   }
   if(m==='meteor'){oval60(x,y,28,29,'#411f27');line([x-16,y-18,x+5,y-4,x-6,y+3,x+15,y+21])}
   else skyRing(x,b,r,5,white,3);break;
  case 'ravens':
   for(let j=-1;j<=1;j++)for(let a of [-1,1])wing656(x+j*18,y+j*17-(s.spent?8-s.spent:0)*6,.85,a*1.2+.3*Math.sin(t),'#141727');break;
  case 'lift':
   for(let i=-1;i<=1;i++)mudra(x+i*25,y+Math.abs(i)*11,i?.78:1.25,i*.42);break;
  case 'spiral':
   for(let i=0;i<6;i++)skyRing(x,b-i*14,r*(1-i*.09),8,i%2?k:white,2,.24*Math.sin(t*.2+i));
   snowStar(x,y,21,t*.15);break;
  case 'web':
   for(let j=0;j<10;j++){
    const a=j*rad/10;
    skyStroke([x,y,x+r*Math.cos(a),y+H*.5*Math.sin(a)],white,1.2);
    if(j<4)skyRing(x,y,r*(j+1)/4,H*(j+1)/8,k,2)
   }break;
  case 'snake':{
   const path=[];for(let j=0;j<=36;j++)path.push(L+j*W/36,y+8*Math.sin(t*.24+j*.55));
   line(path,8);poly('#ccff76',x+r-14,y-6,x+r+4,y,x+r-14,y+6);break
  }
  case 'pin':
   for(let j=-1;j<=1;j++)line([x+j*14,b,x+j*19,T],5);
   skyRing(x,b,r,5,k,3);break;
  case 'seal':
   skyRing(x,y,r,13,k,4);skySeal(x,y,24,t*.05,k,8);mudra(x,y,.83,0);break;
  case 'bloom':
   skyRing(x,b,r,11,k,4);skyRing(x,b,r*.72,7,white);
   for(let i=-2;i<=2;i++){
    const u=x+r*i*.43;
    line([u,b,u-i*3,y,u-i*9,T-6*Math.cos(t*.24+i)],5)
   }break;
  case 'lotus':case 'petals':
   for(let i=0;i<12;i++){
    const a=i*rad/12+t*.09,u=x+.62*r*Math.cos(a),v=y+.29*H*Math.sin(a);
    if(m==='lotus')iceSpear(u,b,7,16+14*Math.abs(Math.sin(a)),.8*Math.cos(a));
    else oval60(u,v,m==='petals'?15:20,5,i%2?k:'#ffd2e7',a+.53)
   }
   if(m==='lotus')snowStar(x,y,17,t*.08);else skyRing(x,y,r,11,white,2);break
  }
  if(display.effects)for(let i=0;i<13;i++){
   const a=i*2.4+.12*t,u=x+Math.min(r,75)*Math.cos(a),v=y+H*.5*Math.sin(a);
   skyStroke([u,v,u+6*Math.cos(a),v-6],i%2?k:white,1.4)
  }
  if(debug&&!s.spent)rect(L,T,W,H,'#ff503863')
 }
 c.restore()
}

// 低位派生：俯身、沉腰、武器起落角、双手端点、前后脚、抬腿幅度
const lowForms=[
 [28,11,-1.6,.15,31,-3,-26,-20,28,22,0],
 [-6,6,1.7,-.42,26,-9,-22,-26,21,17,9],
 [19,10,-2,.86,21,6,12,1,23,23,0],
 [-17,14,-.4,1,12,-24,-19,5,45,13,3],
 [15,9,2.3,-.24,30,-6,-19,-18,25,20,0],
 [31,12,2.8,.05,31,-9,-13,-5,31,29,0],
 [24,10,-2.6,.42,20,2,14,-3,25,27,0],
 [3,5,-1.4,.67,24,-2,-17,-32,20,13,11],
 [-14,9,1.5,.21,33,-4,-17,-24,28,22,0],
 [8,11,-1.7,1.5,13,9,-11,9,25,25,0]
];
function lowPose(p,m,tilt){
 const [l,h,start,end,x,y,b,z,toe,heel,knee]=lowForms[p.kind],f=p.f-m[0];
 const u=cap((f+3)/4,0,1),w=cap(p.f/Math.max(1,m[0]-2),0,1)*(1-u);
 const q=(1-(1-u)**2)*(1-cap((f-m[1])/m[2],0,1)**2),a=Math.sin(u*Math.PI);
 const back=p.kind===3||p.kind===8;
 return {lean:tilt*(1-q)+l*q+(back?15:-12)*w,hip:h*q+4*w-3*a,angle:start*w+end*q,
 foot(d,X,Y){return [X*(1-q)+(d>0?toe:-heel)*q,Y-(d>0?knee*q+9*a:0)]},
 wrist(d,X,Y){const v=1-q-w;return [X*v+(d>0?x:b)*q+(d>0?-7:8)*w,Y*v+(d>0?y:z)*q-(start<0?39:9)*w-10*a]}}
}
function lowArt(p,m){
 const f=p.f-m[0],k=p.kind,col=scar[k],hot='#fff7d7';
 if(f< -3||f>m[1]+9)return;
 const q=cap((f+3)/4,0,1),r=m[5]*q,t=f+3;
 c.save();c.globalAlpha*=cap((m[1]+9-f)/9,0,1)*q;
 const slash=(v,w=6)=>{skyStroke(v,'#101323',w+3);skyStroke(v,col,w);skyStroke(v,hot,1.4)};
 if(display.effects)glow(r*.64,-10,r*.58+1,col+'aa');
 switch(k){
 case 0:
  for(let i=0;i<3;i++)slash([6,-6-i*9,r*.52,-4-i*5,r-i*5,-6-i*8],3);
  if(p.lowLink)for(let i=0;i<3;i++)poly('#141626',r*.5+i*11,0,r*.7+i*10,-28,r*.6+i*11,0);break;
 case 1:
  for(let i=0;i<4;i++)skyRing(r*.56,-7-i*7,r*(.47-i*.06),6,i%2?hot:col,2,-.13);
  for(let i=0;i<6;i++)snowStar(r*(1-(i+t*.35)%6/6),-8-i*4,5,t*.22);break;
 case 2:
  for(let i=0;i<7;i++){
   const x=r*(i+1)/8,y=-12-29*Math.abs(Math.sin(t*.21+i));
   poly('#d33615',x-11,0,x+9,y,x+11,0);poly('#ffce50',x-6,0,x+5,y*.72,x+6,0)
  }
  skyRing(r*.5,-3,r*.5,6,hot,2);break;
 case 3:
  for(const d of [-1,1])slash([-18,-7,12,-12+d*6,r*.43,-14-d*8,r*.65,-8+d*5,r,-9],3);
  skySeal(r*.78,-10,12,t*.33,col,5);break;
 case 4:
  for(let d of [-1,1]){slash([3,-17+d*14,r*.4,-16+d*6,r*.74,-17-d*7,r,-18-d*16],5);
   for(let i=0;i<6;i++)petal(r*i/6,-17+d*13*Math.sin(i+t*.4),i+t*.27,1.28,'#ff99c1')}
  break;
 case 5:
  poly('#161629',-26,-20,r,-14,-3,-6);slash([-23,-14,r,-14],5);
  skyRing(r*.82,-14,22,3,hot,2,-.98);break;
 case 6:
  for(let i=0;i<6;i++){
   const x=r*i/6,y=-11-34*Math.sin(i*.6);
   poly('#2d222b',x,0,x+4,y*.6,x+13,y,x+16,0);poly(col,x+13,y,x+20,0,x+10,-4)
  }
  slash([0,-2,r*.4,-8,r*.53,-2,r,-5],4);break;
 case 7:
  for(let i=-3;i<=3;i++)iceSpear(r*.56+i*9,0,8,(38-6*Math.abs(i))*q,i*.22);
  snowStar(r*.6,-24,15,t*.17);break;
 case 8:
  for(let i=0;i<13;i++)skyRing(i*r/13,-10+4*Math.sin(i*.57+t*.44),5,i%2?2:4,i%2?hot:col,1.7);
  slash([r-18,-4,r-4,-7,r,-20,r-11,-28,r-18,-25],4);break;
 case 9:
  for(let j=0;j<3;j++)skyRing(0,-5,r*(1-j*.24),10-j*2,j===1?hot:col,2);
  for(let d of [-1,1]){skySeal(d*r*.73,-14,17,t*.15*d,col,8);mudra(d*r*.73,-13,.65,d*.55)}break
 }
 if(display.effects)for(let j=1;j<=17;j++){
  const x=(j*43%17)/17*r,y=-3-Math.abs(Math.sin(j*2.6))*t*2;
  skyStroke([x,y,x+4,y-3],j%2?col:hot,1.6)
 }
 c.restore()
}
