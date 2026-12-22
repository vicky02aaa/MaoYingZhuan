'use strict';
// 五拍独立关节关键帧：躯干前倾、骨盆高度偏移、前腿横纵、后腿横纵、双腕横纵、兵刃起止角。
// 角色局部坐标中脚底为 0，腕部相对腰部，进度由实际前摇、有效帧、后摇决定。
const fists=[
 // 夜无痕 · 探爪 / 翻掌 / 扫月 / 腾膝 / 破风
 [[13,1,22,0,-17,0,32,-21,-19,-6,.98,-.65],
 [-6,-2,10,9,-18,0,19,-27,24,-6,-1.9,.7],
 [24,8,25,0,-24,0,26,-5,-21,-24,-.85,.38],
 [-12,-6,21,27,-8,0,13,-33,-21,-4,1.3,-1.28],
 [26,3,32,0,-29,9,35,-28,-24,-22,-2.2,.22]],
 // 白藏锋 · 先点后撩，收腕回拉，旋斩收剑
 [[-5,-2,15,4,-14,0,24,-14,6,-12,.8,.04],
 [9,4,24,0,-17,0,17,-10,-18,-17,-1.75,.82],
 [-16,-4,11,17,-11,0,12,-31,7,-22,1.8,-1.5],
 [13,-7,29,8,-16,10,23,-16,-24,-15,-2,.43],
 [17,6,32,0,-28,0,30,-24,17,-20,.88,-.42]],
 // 赤九 · 左右换架、勾拳、顶肘、双拳砸地
 [[9,4,21,0,-15,0,31,-20,3,-12,-.4,0],
 [18,3,11,0,-24,0,6,-9,34,-26,.9,-.2],
 [-13,-4,15,16,-10,0,19,-37,-9,-6,1,-1.4],
 [21,4,29,0,-14,6,8,-25,24,-15,-.4,.2],
 [29,8,28,0,-24,0,31,-3,21,2,-1.6,1.2]],
 // 雷千绝 · 侧踢、提膝、倒挂、双飞、斧劈
 [[-15,0,43,21,-8,0,9,-24,-18,-7,1,0],
 [8,-2,12,35,-13,0,21,-20,-16,-18,0,-1],
 [-21,-5,30,52,-12,0,-11,-4,13,-23,.8,-1.3],
 [-26,-10,45,37,-28,17,-18,-3,5,-26,1,.1],
 [23,-7,39,6,-22,38,18,-7,-17,-32,-1.4,.9]],
 // 绯月姬 · 内剪、逆交、双升、伏刃、开月
 [[14,4,24,0,-14,4,24,-26,-18,-4,.96,-.7],
 [6,-3,14,11,-19,0,20,-6,26,-26,-1.32,.87],
 [-12,-8,11,26,-15,6,18,-32,-19,-28,1.2,-1.4],
 [24,8,30,0,-24,0,25,-6,-24,-21,-1.4,.28],
 [-4,-5,25,9,-20,10,29,-29,30,-4,1.84,-.88]],
 // 无明斋 · 收鞘、横拔、逆袈裟、错步、平刺
 [[8,6,19,0,-13,0,12,-7,-4,-6,2.72,.4],
 [22,4,29,0,-23,6,26,-18,-21,-5,1.75,-.62],
 [-9,-5,12,15,-13,0,12,-33,7,-22,.92,-1.31],
 [1,4,8,0,-22,0,18,-12,-13,-7,-2.3,.69],
 [24,5,34,0,-27,12,29,-28,-24,-21,.36,-.53]],
 // 鬼铠丸 · 撞、断、挑、扫、崩
 [[16,4,23,0,-13,0,19,-17,7,-11,-1.7,-.14],
 [20,6,27,0,-24,0,24,-11,12,-10,1.32,-.35],
 [-10,-6,14,12,-14,0,19,-31,13,-21,.96,-.92],
 [19,2,31,0,-24,5,29,-19,17,-15,-2.84,.06],
 [30,8,32,0,-28,0,25,-4,17,-6,-2.31,.29]],
 // 雪见 · 点扇、拂袖、提扇、回身、双袖推雪
 [[6,-2,12,7,-10,0,21,-19,-11,-5,.96,-.4],
 [-12,1,14,0,-19,0,17,-9,-21,-24,-1.4,.36],
 [0,-8,8,25,-8,4,13,-35,17,-8,1.52,-1.34],
 [-15,-4,11,0,-18,19,23,-15,-17,-7,-2.4,.25],
 [14,2,29,0,-19,8,29,-24,21,-9,1.5,-.28]],
 // 夜叉绫 · 缠踝、反镰、沉身、抛钩、扯回
 [[20,7,25,0,-20,0,25,-5,-13,-22,-.92,.06],
 [-6,0,18,13,-10,0,19,-25,4,-13,1.45,-.74],
 [22,8,31,0,-29,0,21,-7,-24,-6,-1.32,.41],
 [-12,-7,9,24,-16,5,20,-31,-22,-6,1.65,-.73],
 [-19,0,32,0,-17,0,15,-12,7,-11,-1.8,.29]],
 // 玄藏 · 直掌、靠、膝、反肘、双掌震退
 [[10,1,18,0,-19,0,34,-20,-4,-10,-.7,0],
 [24,6,28,0,-13,0,8,-21,23,-18,-.1,.4],
 [-11,-4,23,27,-12,0,18,-27,6,-6,.9,-.7],
 [17,4,16,0,-24,0,-8,-9,33,-24,.62,-.3],
 [22,3,33,0,-26,0,37,-32,34,-14,-1,0]]
];
const iaidoPoses=[
 [[14,7,26,0,-20,1,16,-9,-5,-9,2.7,.06],[26,3,31,0,-26,5,32,-19,-11,-3,1.46,-.48],[-15,-8,11,9,-13,0,16,-35,9,-26,.85,-1.57],[10,5,19,0,-27,1,21,-11,-11,-13,-2.45,.76],[31,7,36,0,-25,11,35,-26,-18,-12,.33,-.18]],
 [[27,8,32,0,-20,7,29,-13,-19,-8,1.7,-.22],[-10,0,15,12,-13,0,12,-25,4,-9,-1.8,.65],[18,-6,28,15,-18,0,31,-34,-21,-13,.66,-1.23],[-21,0,12,10,-30,0,-17,-29,18,-11,2.93,3.81],[26,4,32,0,-33,10,35,-19,-28,-13,1.1,-.38]],
 [[7,8,21,0,-26,0,20,-8,10,-7,-.85,.18],[13,9,28,0,-28,0,26,-8,7,-5,2.5,.32],[-14,0,16,0,-25,0,9,-42,4,-31,.67,-1.59],[4,0,19,0,-23,0,19,-39,8,-32,.72,-1.1],[32,10,39,0,-31,0,31,-7,16,-6,-1.95,.83]]
];
function fistPose(p,m,b,tilt){
 const k=p.kind,i=b.i,v=k===5?iaidoPoses[p.bladeForm||0][i]:fists[k][i],f=b.f,step=cap((f+3)/4,0,1);
 const hit=1-(1-step)**3;
 const recovery=cap((f-m[1])/Math.max(1,m[2]),0,1);
 const returnToRest=recovery*recovery*(3-2*recovery);
 const power=hit*(1-returnToRest),prep=Math.sin(Math.PI*cap(p.f/Math.max(1,m[0]-2),0,1))*(1-hit);
 const follow=Math.sin(recovery*Math.PI)*(1-recovery);
 const weight=[.85,1,1.1,1.15,1.55][i],arc=cap((f+3)/(m[1]+2),0,1);
 const sweep=1-(1-arc)**2,angle=v[10]+(v[11]-v[10])*sweep;
 const turn=1.19*(angle-v[11])*(k===5 ? .34 : .69);
 const thrust=k===5&&i===4&&!p.bladeForm||k===9&&i===4||k===2&&i<2;
 const bend=thrust?0:turn;
 return {lean:tilt+(v[0]-tilt)*power*1.18-14*prep*weight+follow*12,
  hip:v[1]*power*1.15+7*prep+3*follow,angle:angle+follow*.44*Math.sign(v[11]-v[10]),
  foot(d,x,y){
   const j=d>0?2:4;
   const axe=k===3&&i===4&&d>0?42*(1-sweep):0;
   return [x+(v[j]*1.13-x)*power-d*7*prep,y+(-3-v[j+1]-axe-y-(airborne.includes(p.a)?(d>0?6:14):0))*power-(d>0?prep*9:0)]
  },
  wrist(d,x,y){
   const j=d>0?6:8,theta=bend*(d>0?1:k===4 ? -.85 : .23);
   const X=v[j]*1.15,Y=(v[j+1]+14)*1.13,cs=Math.cos(theta),sn=Math.sin(theta);
   const bx=X*cs-Y*sn,by=Y*cs+X*sn-14;
   return [x+(bx-x)*power-14*prep*weight+d*5*follow,y+(by-y)*power-prep*(d>0?13:-5)]
  }}
}

// 刃迹由攻势逐段展开，空挥只有轨迹，命中震波单独由结算事件派发。
function fistSweep(k,i,r,f,active){
 const col=scar[k],u=cap((f+1)/Math.min(5,active),0,1),end=i===4;
 const paths=[
  [[0,19,-19],[1,-25,13],[2,19,22],[3,13,-37],[4,28,-27]],
  [[4,-4,-6],[1,-30,21],[3,24,-37],[2,14,-18],[0,-11,9]],
  [[0,-3,-3],[1,8,-9],[3,11,-28],[0,-6,5],[2,-19,27]],
  [[3,16,0],[1,9,-16],[3,9,-44],[2,-8,-27],[1,-60,20]],
  [[0,16,-22],[0,-25,12],[3,4,-36],[2,20,18],[4,-32,29]],
  [[4,4,6],[4,7,-12],[4,24,-35],[1,-28,15],[4,-3,-5]],
  [[1,-31,8],[2,8,-4],[3,18,-38],[0,12,-5],[1,-59,28]],
  [[0,11,-18],[2,-15,13],[3,20,-39],[1,-24,17],[4,12,-12]],
  [[2,23,12],[3,9,-24],[0,12,13],[1,25,-38],[2,-23,-3]],
  [[0,-3,-4],[2,0,6],[3,12,-19],[1,9,-7],[4,6,-6]]
 ];
 const [shape,y0,y1]=paths[k][i],wide=end?1.4:1;
 const path=(side,offset)=>{
  const a=[];
  for(let j=0;j<=20;j++){
   const t=u*j/20,s=Math.sin(Math.PI*t),x=shape===1||shape===3?Math.sin(t*2.07)*r:6+(r-6)*t;
   let y=y0+(y1-y0)*t+s*([0,-7,13,-10,0][shape]);
   if(k===3)y+=j%2?Math.sin(j*69+f)*9:0;
   if(k===8)y+=9*Math.sin(t*7+f*.34)*s;
   a.push(x,y*side+offset)
  }
  return a
 };
 const draw=(v,w,tint=col)=>{
  skyStroke(v,'#0c102b9c',w+3);skyStroke(v,tint,w);skyStroke(v,'#fff9e6',Math.max(1,w*.24))
 };
 const v=path(1,0),X=v.at(-2),Y=v.at(-1);
 if(k===0){
  for(let j=-1;j<=1;j++)draw(path(1,j*(end?10:5)),j?2:4*wide);
 }else if(k===1){
  draw(v,5*wide);draw(path(1,-5),1.3,'#cbeaff');
  for(let j=2;j<20;j+=4)skyRing(v[j*2],v[j*2+1],4,1.4,col,1,j)
 }else if(k===2||k===9){
  const tilt=(y1-y0)/r;
  for(let j=0;j<(end?5:3);j++){
   const x=X*.86-j*7,y=Y-j*7*tilt,w=wide*(5+j*1.4);
   skyRing(x,y,w*.58,w*1.5,j%2?'#fff0be':col,2.5,tilt);
  }
  if(k===2)for(let j=-2;j<=2;j++)poly(j%2?col:'#ffca46',0,j*3,X,Y+j*6,X*.45,Y*.6+j*6);
  if(k===9&&i>=2)skySeal(X,Y,wide*(10+u*8),i+f*.15,'#ffd264',6)
 }else if(k===3){
  draw(v,4*wide);draw(path(-.6,-6),1.6,'#e1c7ff')
 }else if(k===4){
  draw(v,4*wide);draw(path(-1,0),3*wide,'#ff86ae');
  for(let j=0;j<6;j++)petal(X-j*6,Y+Math.sin(j*8+f)*14,f+j,.7,col)
 }else if(k===5){
  draw(v,2.6*wide);poly('#cdffffaf',-17,y0-1,X,Y,-14,y0+2);
  if(end)for(let j=-1;j<=1;j++)draw(path(1,7*j),1.5)
 }else if(k===6){
  draw(v,8*wide);draw(path(1,-5),2,'#ffb347')
 }else if(k===7){
  for(let j=-2;j<=2;j++)poly(j%2?'#c6ffffaa':col,9,0,X-9,Y+j*10-4,X,Y+j*10,X-9,Y+j*10+4)
 }else if(k===8){
  for(let j=0;j<40;j+=2)skyRing(v[j],v[j+1],3,1.5,j%4?col:'#ffe0ff',1.4,Math.atan2(v[j+3]-v[j+1],v[j+2]-v[j]));
  skyRing(X-7,Y,9,6,col,3,-.6)
 }
}
function hitFlare(e,f){
 const s=e.rank,k=e.color,ink=scar[k],u=f*2.25;
 if(!ink||u>=1)return;
 const r=(12+7*s)*(.55+Math.sqrt(u));
 c.save();c.translate(e.x,e.y);c.scale(e.d,1);c.globalAlpha*=(1-u)**1.5;
 if(display.flash)glow(0,0,r*1.3,ink+'be');
 for(let j=0;j<6+s*2;j++){
  const a=j*2.4+s*.65,d=r*(.4+.6*(j%4)/3),x=Math.cos(a),y=Math.sin(a);
  const l=(.12+u*.7)*d,w=(1-u)*(1+s*.39);
  poly(j%3?ink:'#fff8c0',x*l-y*w,y*l+x*w,x*d,y*d,x*l+y*w,y*l-x*w)
 }
 if(s===5){
  skyRing(0,0,r*.64,r,'#ffeaba',2,-.32);
  for(let i=-4;i<=4;i++){
   const x=(.32+u)*r*1.6,y=i*5*(1+u);
   stroke60(i%2?ink:'#fff6d1',1.5,x*.4,y*.5,x,y)
  }
 }
 c.restore()
}

// PixelFX atlas. The combat tick drives all samples, including hitstop and replay.
const pixelAtlas=new Image();
pixelAtlas.src='assets/pixel658.png';
const pixelfxHitSpark=new Image();
pixelfxHitSpark.src='assets/pixelfx-hit-spark.png';
function pixelfxHit(e,f){
 if(!pixelfxHitSpark.naturalWidth||display.quality===0)return false;
 const u=cap(f/.5,0,1);
 if(u>=1)return true;
 const frame=Math.min(15,Math.floor(u*16));
 const scale=e.finishing?1.12:e.rank?1:.86;
 c.save();c.translate(Math.round(e.x),Math.round(e.y));c.scale(e.d*scale,scale);
 c.imageSmoothingEnabled=false;
 c.globalAlpha*=Math.min(1,(1-u)*2.4)*(display.flash?.9:.72);
 c.drawImage(pixelfxHitSpark,frame*136,0,136,80,-68,-40,136,80);
 c.restore();return true
}
function pixelImpact(e,f){
 if(contact659(e,f))return true;
 if(e.type==='hit'&&e.comboSlot==null&&e.rangeLane==null&&pixelfxHit(e,f))return true;
 if(!pixelAtlas.naturalWidth||display.quality===0)return false;
 const row=e.lowStrike?e.color:10;
 if(!(row>=0&&row<=10))return false;
 const u=f*(row===10?1.95:1.18);
 if(u>=1)return true;
 const size=[1.12,1.48,1.36,1.48,1.42,1.54,1.62,1.42,1.35,1.15,.68+.08*e.rank][row];
 const y=[3,11,-13,2,-2,0,15,11,13,2,0][row];
 const frame=Math.min(7,Math.floor(u*8));
 c.save();c.translate(Math.round(e.x),Math.round(e.y+y));c.scale(e.d*size,size);
 c.imageSmoothingEnabled=false;
 c.globalAlpha*=Math.min(1,(1-u)*3)*(display.flash?.93:.58);
 c.drawImage(pixelAtlas,frame*88,row*72,88,72,row===10?-17:row===3?-60:-44,-36,88,72);
 c.restore();return true
}

// 每个角色的十段轨迹：五连、上挑、空中三击、俯冲。角度定义出力方向。
const comboAtlas=new Image();
comboAtlas.src='assets/pixel659.png';
const kickAxis=[
 [-.6,.5,.12,-1.1,-.4,-1.22,.45,-.8,.13,1.13],
 [.1,-.3,-.7,.4,0,-1.1,-.5,.5,-.35,1.35],
 [0,.2,-.4,0,.32,-1.4,.12,-.35,.63,1.5],
 [-.4,.25,-.85,-.1,.84,-1.32,-.65,.25,-.32,1.18],
 [-.58,.64,.08,-.7,.32,-1.05,.53,-.64,.05,1.39],
 [0,-.24,-.75,.31,0,-1.3,.03,.75,-.37,1.04],
 [.45,-.61,-.1,.18,.96,-1.44,-.43,.22,.95,1.35],
 [-.47,.16,-.55,.4,0,-1.18,.44,-.42,.14,1.57],
 [.32,-.6,.07,-.38,.41,-1.32,-.12,.59,-.7,1.22],
 [0,.34,-.4,.6,0,-1.57,.04,-.6,.36,1.57]
];
// 脊柱转体、抬膝、主手外展、反手开合、武器转角
const acrobat=[
 [23,25,30,-32,1.45],[14,17,27,-28,1.8],[26,23,28,13,1.04],
 [27,40,19,-32,1.22],[22,27,32,-31,2.1],[31,18,34,-16,1.68],
 [26,16,24,17,1.95],[13,21,26,-29,1.53],[24,31,33,-34,1.8],[19,24,27,19,.95]
];
function aerialPose(p,m,slot,tilt){
 const k=p.kind,[bend,knee,arm,off,arc]=acrobat[k],f=p.f-m[0],rise=slot===5,down=slot===9;
 const t=cap((f+3)/4,0,1),u=1-(1-t)**3;
 const q=u*(1-cap((f-m[1])/Math.max(1,m[2]),0,1)**2);
 const wind=Math.sin(Math.PI*cap(p.f/Math.max(1,m[0]),0,1))*(1-u);
 const roll=Math.sin(Math.PI*t),swing=slot===7?-1:1;
 const angle=kickAxis[k][slot]+(rise?1:-swing)*arc*(1-u)+.34*cap(f/m[1],0,1)*swing;
 const lean=rise?-bend*.69:down?bend:slot===7?-bend*.6:bend*(slot===6?.65:.9);
 return {lean:tilt+(lean-tilt)*q+(rise?18:-14)*wind,hip:(rise?-7:down?5:-3)*q+7*wind,angle,
 foot(d,x,y){
  const front=d>0,fly=k===3&&front;
  const X=front?(fly?44:rise?17:down?21:slot===7?9:25):rise?-18:down?-28:-22;
  const Y=front?(down?(fly?-1:-8):-(fly?36:knee)):(rise?-3:down?-34:slot===7?-31:-14);
  return [x+(X-x)*q-d*7*wind,y+(Y-y)*q-(front?12:5)*roll]
 },
 wrist(d,x,y){
  const lead=d>0,paired=off>0,dist=lead?arm:paired?off:Math.abs(off);
  const a=lead?angle:paired?angle+.26:k===4?-angle+Math.PI:Math.PI+angle*.56;
  const X=dist*Math.cos(a)+(lead?5:0),Y=-14+dist*Math.sin(a);
  return [x+(X-x)*q-(lead?14:-5)*wind,y+(Y-y)*q+(rise?16:-19)*wind-8*roll]
 }}
}
function stamp659(atlas,row,index,x,y,width,height,angle,opacity){
 if(!atlas.naturalWidth||opacity<=0)return;
 c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=Math.min(1,opacity);c.imageSmoothingEnabled=false;
 c.drawImage(atlas,88*cap(index|0,0,7),72*row,88,72,-width/2,-height/2,width,height);c.restore()
}
function comboStroke(p,m,slot){
 if(!display.effects||slot==null)return;
 const f=p.f-m[0];if(f< -3||f>m[1]+7)return;
 const k=p.kind,a=kickAxis[k][slot],r=m[5],up=slot===5,dive=slot===9,fin=slot===4||dive;
 const u=cap((f+3)/4,0,1),q=1-(1-u)**2,release=cap(1-(f-m[1])/7,0,1);
 const x=up?22:dive?18:r*.56,y=up?-11-44*q:dive?-48+40*q:-30;
 const frame=cap((f+2)*.69,0,7),w=(up?91:dive?84:r)*(fin?1.24:1.03);
 c.save();c.translate(x,y);c.rotate(a);c.globalAlpha*=release*q;
 const col=scar[k],mode=[1,-1,1,-1,1,-1,1,-1,1,1][slot];
 if(mode<0)c.scale(1,-1);
 stamp659(comboAtlas,k,frame,0,0,w,fin?76:52,0,.94);
 // 拖尾跟随发力轴，避免挡住对手。二档以上增加武器细节。
 if(display.quality>1){
  const h=fin?17:10;
  for(let i=0;i<(fin?7:4);i++){
   const z=(i*.237+u*.72+f*.039+2)%1,X=(z-.48)*w,Y=Math.sin(z*3.14+i)*h;
   if(k===0)poly('#19152d',X,Y,X-12,Y-6,X-6,Y,X-11,Y+5);
   if(k===1)skyRing(X,Y,7,2,i%2?col:'#defaff',1,-.5);
   if(k===2)poly(i%2?'#ffce55':'#ed4719',X-16,Y-7,X,Y,X-7,Y+2);
   if(k===3)skyStroke([X-17,Y,X-7,Y-6,X-10,Y,X+4,Y-4],'#e7dcff',1.7);
   if(k===4)petal(X,Y*1.45,i+f*.21,1.24,i%2?'#ff5e97':'#ffccdd');
   if(k===5)skyStroke([X-19,Y*.42,X+12,Y*.42],i%2?col:'#fff',1);
   if(k===6)poly(i%2?'#ffac59':'#4a2432',X,Y-6,X-7,Y+1,X+3,Y+5);
   if(k===7)iceSpear(X,Y,3,10,.8+z);
   if(k===8)skyRing(X,Y,6,3,i%2?col:'#dcffa2',1.6,z);
   if(k===9)skyRing(X,Y,4,8,'#ffda72',1.4,-.32)
  }
 }
 c.restore()
}
function contact659(e,f){
 const slot=e.comboSlot,k=e.color;
 if(slot==null||!comboAtlas.naturalWidth)return false;
 const lift=slot===5,slam=slot===9,finish=slot===4,strong=lift||slam||finish;
 const u=cap(f*(strong?1.24:1.94),0,1);
 if(u===1)return true;
 const a=kickAxis[k][slot],power=[.64,.73,.86,.92,1.36,1.14,.76,.91,1.03,1.38][slot];
 const alpha=(1-u*u)*(display.flash?1:.62),frame=u*8;
 c.save();c.translate(e.x,e.y);c.scale(e.d,1);
 const dx=Math.cos(a)*u*24,dy=Math.sin(a)*u*26;
 stamp659(comboAtlas,k,frame+1,dx,dy,104*power,82*power,k===9||k===6?0:a*.45,alpha);
 if(strong||display.quality>=3){
  stamp659(pixelAtlas,k,frame,dx*.5,dy*.5,80*power,65*power,finish?-.25:0,alpha*.7);
 }
 if(lift)stamp659(comboAtlas,10,frame,0,-u*36,72,95,0,alpha);
 if(finish||slam)stamp659(comboAtlas,11,frame,12,0,98,71,a,alpha*.83);
 if(display.flash&&u<.28)glow(0,0,22*power,scar[k]+'af');
 if(display.quality>=2){
  for(let i=0;i<(strong?13:6);i++){
   const theta=a+Math.sin(i*4.1)*(finish?3.1:1.56),r=(9+Math.sqrt(u)*(24+i%5*10))*power;
   const x=Math.cos(theta)*r,y=Math.sin(theta)*r+u*u*17;
   skyStroke([x*.74,y*.74,x,y],i%3?scar[k]:'#fffde4',(1-u)*2.2)
  }
 }
 c.restore();return true
}
function floor659(e,f){
 const k=e.color,t=Math.sqrt(f);
 c.save();c.translate(e.x,e.y-3);c.globalAlpha*=1-f*f;
 for(const d of [-1,1]){
  c.save();c.scale(d,1);
  stamp659(comboAtlas,k,f*8,t*47,-10,83+29*t,48,-.2,.85);
  if(display.quality>1)stamp659(pixelAtlas,6,f*8,24*t,-7,114,43,0,.75);
  c.restore()
 }
 skyRing(0,0,6+t*83,3+t*9,scar[k],3*(1-f));c.restore()
}
