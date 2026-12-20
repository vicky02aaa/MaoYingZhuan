'use strict';
// 独立于战斗随机序列。仅 tick 移动粒子，渲染阶段读取世界坐标。
const InkFX=(()=>{
 const atlas=new Image(),scenes=new WeakMap(),caps=[150,400,900,1800];
 atlas.src='assets/pixel6510.png';
 const limit=()=>caps[(display.quality||2)-1];
 const tone=['#b774ff','#39dcff','#ff852c','#b590ff','#ff4979','#73eaff','#ff903c','#a4ebff','#96ea61','#ffcf57'];

 // 图集、行号、宽、高、旋转、运动样式。每行按普通、上、下编排。
 const routes=[
 [[2,11,46,45,0,0],[1,0,68,68,-1,1],[0,0,62,37,.4,2]],
 [[1,4,66,49,.2,3],[1,1,76,84,-1.2,1],[0,1,85,48,0,4]],
 [[2,13,65,36,0,0],[2,13,125,86,1.57,5],[1,2,90,63,0,4]],
 [[2,12,59,62,0,6],[1,3,94,102,0,6],[2,12,86,39,0,4]],
 [[0,4,61,58,0,7],[1,4,100,75,-.4,1],[1,4,117,48,0,2]],
 [[0,5,149,42,0,8],[1,5,108,96,-1.55,6],[0,5,170,24,.03,8]],
 [[1,6,88,72,0,4],[1,6,100,106,-.7,1],[0,6,126,68,0,2]],
 [[2,14,88,42,-.3,0],[2,14,137,70,1.57,5],[1,7,124,60,0,2]],
 [[1,8,54,46,0,0],[0,8,92,104,.15,6],[1,8,92,58,0,2]],
 [[2,15,80,78,0,3],[1,9,91,113,0,1],[1,9,138,75,0,2]]
 ];
 const laneIndex=l=>l===1?1:l===-1?2:0;
 function scene(g){
  let s=scenes.get(g);
  if(!s||s.roster!==g.p||g.t<s.t){
   s={roster:g.p,t:-1,live:[],pool:[],sparks:1,seen:new WeakSet(),weapons:new Map(),motion:new WeakMap(),shots:new Map(),depth:g.depth};
   scenes.set(g,s)
  }
  return s
 }
 function clear(s){
  while(s.live.length)s.pool.push(s.live.pop());
  s.shots.clear();s.weapons.clear();s.motion=new WeakMap()
 }
 function random(s){s.sparks=(Math.imul(s.sparks,1664525)+1013904223)>>>0;return s.sparks/4294967296}
 function burst(s,x,y,d,k,n,speed=4,style=0,col=tone[k]){
  const count=Math.min(limit()-s.live.length,Math.ceil(n*[.38,.65,1,1.5][display.quality-1]));
  for(let j=0;j<count;j++){
   const a=s.pool.pop()||{},theta=random(s)*Math.PI*2,v=speed*(.22+random(s)*.86);
   a.x=x;a.y=y;a.vx=(Math.cos(theta)+(style===2?.2:.52))*v*d;
   a.vy=(Math.sin(theta)-(style===1?1.2:.5))*v;
   a.g=style===1?-.018:style===2?.34:.17;
   a.r=.7+random(s)*(style===2?2.7:1.6);a.spin=(random(s)-.5)*.45;a.angle=theta;
   a.age=0;a.life=10+Math.floor(random(s)*18);a.k=k;a.style=style;
   a.col=j%4?col:'#fffce5';a.bounce=0;s.live.push(a)
  }
 }
 function advance(g,s){
  let keep=0;
  for(const a of s.live){
   const old=a.y;a.x+=a.vx;a.y+=a.vy;a.vx*=.954;a.vy+=a.g;a.angle+=a.spin;
   let floor=310;
   if(a.vy>0)for(const b of g.tiles||[]){
    if(b[4]!==false&&a.x>=b[0]&&a.x<=b[1]&&old<=b[2]&&a.y>=b[2])floor=Math.min(floor,b[2])
   }
   if(a.y>=floor&&a.vy>0){
    a.y=floor;a.vy*=-.46;a.vx*=.73;
    if(++a.bounce>2)a.age=a.life
   }
   if(++a.age>=a.life||a.x<0||a.x>g.width||a.y<0||keep>=limit())s.pool.push(a);
   else s.live[keep++]=a
  }
  s.live.length=keep
 }
 function tick(g){
  const s=scene(g);
  if(!display.effects||g.drop||s.depth!==g.depth){clear(s);s.depth=g.depth;s.t=g.t;return}
  if(s.t===g.t)return;s.t=g.t;
  advance(g,s);
  for(const e of g.effects){
   if(s.seen.has(e))continue;s.seen.add(e);
   if(ComicFX.owns(e))continue;
   const shatter=e.type==='break'||e.txt==='破防';
   const n=shatter?46:e.type==='guard'?13:e.type==='parry'?30:e.slamFloor?34:e.rangeLane!=null?26:e.rank?5+3*e.rank:0;
   if(n)burst(s,e.x,e.y,e.d,e.color,n,shatter?6:4,shatter||e.slamFloor?2:0,shatter?'#ffa449':e.type==='guard'?'#75dfff':tone[e.color])
  }
  for(const p of g.p){
   const k=p.kind,d=p.d,old=s.motion.get(p);
   if(old&&old.kind===k){
    const dx=p.x-old.x;
    if((p.dash||Math.abs(dx)>7)&&Math.abs(dx)<90)burst(s,old.x,old.y-10,-d,k,5,2.2,1);
    if(p.awake&&!old.awake)burst(s,p.x,p.y-18,d,k,52,5.8,1);
    if(!p.awake&&old.awake)burst(s,p.x,p.y-29,d,k,24,3,0);
    if(old.ice&&!p.ice)burst(s,p.x,p.y-26,d,7,29,5,2);
    if(old.phase&&!p.phaseTime)burst(s,p.x,p.y-18,d,0,17,3,1);
   }
   s.motion.set(p,{x:p.x,y:p.y,kind:k,awake:p.awake,ice:p.ice,phase:p.phaseTime});
   if(p.awake&&!(g.t%2))burst(s,p.x,p.y-6,d,k,3,2.1,1);
   if(p.a==='shot'&&p.f<=activeMove(p)[0])burst(s,p.x+18*d,p.y-32,d,k,2,1.4,1);
   if(g.t%4===0){
    if(p.states.burning||p.states.scorch)burst(s,p.x,p.y-18,d,2,4,2,1);
    if(p.states.poison)burst(s,p.x,p.y-8,d,8,3,1.4,1);
    if(p.states.bleeding)burst(s,p.x,p.y-29,-d,4,2,1.6,2,'#cc203c')
   }
  }
  for(const b of g.shots){
   if(b.ox==null)continue;
   s.shots.set(b,g.t);
   if(!b.spent&&(!b.mode||b.age>=b.wait)){
    const x=b.mode==='draw'||b.mode==='shear'?b.aim:b.x;
    burst(s,x,b.y,-b.dir,b.source,b.mode?4:2,1.9,b.source===6?2:0)
   }
  }
  for(const [b,t] of s.shots)if(t!==g.t){
   if(!b.spent)burst(s,b.x,b.y,b.dir,b.source,9,2.3);
   s.shots.delete(b)
  }
 }
 function visible(g,x,y,r){
  return !g.stage||Math.abs(x-g.cam.x)<320/g.cam.z+r&&Math.abs(y-g.cam.y)<230/g.cam.z+r
 }
 function drawBits(g,s){
  c.save();c.lineCap='round';
  for(const a of s.live){
   if(!visible(g,a.x,a.y,8))continue;
   const q=1-a.age/a.life,r=a.r*(.65+.35*q),x=a.x,y=a.y;
   c.globalAlpha=q*.92;
   if(a.style===2||a.k===6){
    poly(a.col,x-r,y,x+Math.cos(a.angle)*r,y-r*2,x+r,y+r,x,y+r*1.4)
   }else if(a.k===4||a.k===0)oval60(x,y,r*1.65,r*.62,a.col,a.angle);
   else if(a.k===8||a.k===9)skyRing(x,y,r,r,a.col,.85);
   else if(a.k===7)poly(a.col,x-r,y,x,y-r*2,x+r,y,x,y+r*2);
   else if(a.k===3)skyStroke([x,y,x-a.vx-2,y-a.vy,x-2*a.vx,y-2*a.vy-2],a.col,1.25);
   else skyStroke([x,y,x-a.vx*1.9,y-a.vy*1.9],a.col,r)
  }
  c.restore()
 }
 function light(x,y,k,r){
  if(!display.flash||display.quality<2)return;
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.36;
  glow(x,y,r,tone[k]+'aa');
  if(y>190){c.globalAlpha=.21;oval60(x,309,r*.92,5+Math.sin(x*.08)*1.4,tone[k])}
  c.restore()
 }
 function aura(p,t){
  const k=p.kind,x=p.x,y=p.y-24,frame=Math.floor(t/4)%8;
  light(x,y,k,67);
  c.save();c.translate(x,y);c.scale(p.d,1);
  const radius=26+Math.sin(t*.14)*3;
  skyRing(0,22,radius+8,7,tone[k],1.8);
  for(let j=0;j<3;j++){
   const theta=t*.057+j*rad/3,u=Math.cos(theta)*radius,v=Math.sin(theta)*22;
   if(k===0)wing656(u,v,.39,theta,'#2c1f48');
   if(k===1)skyRing(u,v,14,4,'#b8ffff',1.5,theta);
   if(k===2)poly('#ff742d',u-6,v+6,u+5,v-20,u+6,v+7);
   if(k===3)skyStroke([u-9,v-10,u+5,v-3,u-2,v,u+7,v+10],'#f6ddff',2);
   if(k===4)petal(u,v,theta,1.7,'#ff85ac');
   if(k===5)skyStroke([u-18,v+21,u+9,v-18],tone[k],1.7);
   if(k===6)poly('#592739',u-6,v,u+5,v-14,u+6,v+8);
   if(k===7)snowStar(u,v,7,theta);
   if(k===8)skyRing(u,v,7,9,tone[k],1.6,theta);
   if(k===9)skySeal(u,v,9,theta,tone[k],6)
  }
  if(display.quality>1)stamp659(comboAtlas,k,frame,0,-5,98,96,0,.4);
  c.restore()
 }
 function body(p,t){
  const x=p.x,y=p.y-26,k=p.kind,z=p.states,index=Math.floor(t/4)%8;
  if(p.awake)aura(p,t);
  if(p.dash||p.phaseTime){
   stamp659(atlas,p.phaseTime?3:8,index,x-p.d*17,y,97,74,0,.65);
   if(p.dash)for(let j=0;j<3;j++)skyStroke([x-p.d*(25+6*j),y+j*8,x,y+j*7-3],tone[k],1.6)
  }
  if(p.iron||p.armor)stamp659(atlas,9,index,x,y,97,77,0,.86);
  if(z.burning||z.scorch){stamp659(atlas,4,index,x,y,116,85,0,.94);light(x,y,2,54)}
  if(z.poison)stamp659(atlas,5,index,x,y,111,76,0,.85);
  if(z.bleeding)stamp659(atlas,7,index,x+10*p.d,y,87,68,0,.9);
  if(p.ice)stamp659(atlas,6,index,x,y,105,84,0,.83);
  if(z.gust||z.fleet)stamp659(atlas,8,index,x-14*p.d,y,90,60,0,.5);
  if(z.cold||z.wind)skyRing(x,p.y-3,24,5,z.cold?'#98eeff':'#b5bcff',1.5);
  if(z.root)stamp659(pixelAtlas,8,index,x,p.y-5,71,25,0,.88);
  if(p.a==='shot'){
   const q=p.f/activeMove(p)[0];
   if(q<=1){
    const u=x+p.d*19,v=y-8-p.lane*13;
    stamp659(atlas,10,q*7,u,v,52,47,0,.72);
    skyRing(u,v,6+15*(1-q),6+15*(1-q),tone[k],1.6);
    light(u,v,k,30)
   }
  }
 }
 let world=null,active=null;
 function begin(g){
  active=null;world=null;if(!display.effects)return;
  active=scene(g);world=c.getTransform().inverse();
  drawBits(g,active);
  for(const p of g.p)body(p,g.t);
  for(const [id,path] of active.weapons)if(!g.p[id>>1]?.a||path.at(-1).time<g.t-5)active.weapons.delete(id)
 }
 function weapon(p,hand,q){
  if(!active||!world||!p.a||!p.life||display.quality===1)return;
  const k=p.kind,id=p.i*2+(hand>0?1:0),mat=world.multiply(c.getTransform());
  const len=[17,39,7,6,26,46,56,26,15+q*34,6][k];
  const x=mat.e+mat.a*len,y=mat.f+mat.b*len;
  let path=active.weapons.get(id),prev=path?.at(-1);
  if(!prev||prev.kind!==k||prev.a!==p.a||p.f<prev.f||Math.hypot(x-prev.x,y-prev.y)>110){
   path=[];active.weapons.set(id,path)
  }
  if(path.at(-1)?.time!==active.t){
   path.push({x,y,hx:mat.e,hy:mat.f,kind:k,a:p.a,f:p.f,time:active.t});
   if(path.length>display.quality+3)path.shift()
  }
  if(path.length<2)return;
  const inv=mat.inverse();c.save();c.transform(inv.a,inv.b,inv.c,inv.d,inv.e,inv.f);
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],r=i/path.length;
   c.globalAlpha=r*.28;poly(tone[k],a.hx,a.hy,a.x,a.y,b.x,b.y,b.hx,b.hy);
   c.globalAlpha=r*.92;skyStroke([a.x,a.y,b.x,b.y],tone[k],k===6?4:2.6);
   skyStroke([a.x,a.y,b.x,b.y],'#fffbe9',1)
  }
  c.restore()
 }
 function projectile(g,s){
  if(!display.effects||s.ox==null)return;
  const k=s.source,[sheet,row,w,h,a,style]=routes[k][laneIndex(s.lane)],img=[pixelAtlas,comboAtlas,atlas][sheet];
  const phase=s.mode?s.age-s.wait:s.age;
  if(phase<0)return;
  const frame=Math.floor(phase/2)%8;
  for(const [L,T,W,H] of s.mode?s.boxes:[[s.x,s.y,0,0]]){
   let x=L+W/2,y=T+H/2;
   if(style===8)x=cap(s.aim,L,L+W);
   if(!visible(g,x,y,w)&&style!==8)continue;
   light(x,y,k,Math.min(w,70));
   c.save();c.translate(x,y);c.scale(s.mode?s.dir:Math.sign(s.v)||s.dir,1);
   const opacity=s.spent?s.spent/8:1;
   c.globalAlpha=opacity;
   const roll=style===3?phase*.17:style===7?phase*.19*(x<s.aim?1:-1):0;
   stamp659(img,row,style===8?1+phase:frame,0,0,w,h,a+roll,.88);
   if(style===1)for(let j=0;j<3;j++)skyRing(0,j*13,w*(.44-j*.07),6,tone[k],1.6,.18*Math.sin(phase+j));
   if(style===2)skyRing(0,7,W*.49,8,tone[k],2);
   if(style===4)stamp659(pixelAtlas,6,phase%8,-16,H/2-6,W,30,0,.64);
   if(style===5)for(let j=-1;j<=1;j++)skyStroke([j*16,-H*.46,j*12,H*.3],tone[k],2);
   if(style===6)for(const sign of [-1,1])stamp659(img,row,(frame+2)%8,0,sign*H*.31,w*.6,h*.6,a,.6);
   if(style===8)for(let j=-2;j<=2;j++)skyStroke([j*16,-4,j*16+24,3],tone[k],1.4);
   if(s.owner.awake)skyRing(0,0,w*.5,h*.4,tone[k],1.2,phase*.12);
   c.restore()
  }
 }
 // 坐标原点为实际受击点，按方向派生改变展开轴。这里只绘制消散层。
 function echo(k,l,u){
  const col=tone[k],r=24+Math.sqrt(u)*39,v=1-u;
  c.save();c.globalAlpha*=.92;c.translate(0,l<0?12:l>0?-9:0);
  if(l>0)c.scale(.83,1.28);if(l<0)c.scale(1.25,.67);
  for(let sign of [-1,1]){
   c.save();c.scale(sign,1);
   switch(k){
    case 0:
     wing656(r*.95,-11-u*23,.95*v,.2+u*1.3,'#27182f');
     skyStroke([0,3,r*.47,-7,r,-16-u*17],col,2);break;
    case 1:
     for(let i=0;i<3;i++){
      c.beginPath();c.arc(r*.44,6-i*6,11+r*.43,-2.9+u,-.2+u);
      c.strokeStyle=i===1?'#e2ffff':col;c.lineWidth=3-i;c.stroke()
     }break;
    case 2:
     for(let i=0;i<4;i++){
      const a=i*.62-1.3,x=Math.cos(a)*r,y=Math.sin(a)*r;
      poly(i%2?'#ffb62d':'#f04618',4,0,x,y,x*.52,y*.51+6)
     }break;
    case 3:boltPath(3,7,r,-24+sign*16,u*17,col);break;
    case 4:
     for(let i=0;i<6;i++){
      const a=i*.48-1.3+u*.7;petal(Math.cos(a)*r,Math.sin(a)*r,a+u*7,1.65,i%2?'#ffddd9':col)
     }
     skyRing(0,0,r*1.22,7,col,1.8,.62-u);break;
    case 5:
     c.rotate(sign>0?-.19:.74);poly('#08333f',-r*.85,0,8,-4,r*1.9,0,8,4);
     poly(col,-r*.7,0,9,-3,r*1.8,0,9,3);skyStroke([0,0,r*1.68,0],'#fff',1.5);break;
    case 6:
     for(let j=0;j<4;j++){
      const x=13+r*(.31+j*.26),y=6-(17+Math.sin(2+j*7)*15)*(1+u)+u*u*42;
      poly('#351f29',x-6,y,x-1,y-9,x+6,y-4,x+3,y+6);
      skyStroke([x-6,y,x-1,y-9,x+6,y-4],col,2)
     }
     skyStroke([0,17,r*.43,11,r*.56,19,r*1.4,12],'#ff8c32',2);break;
    case 7:
     for(let i=0;i<4;i++)iceSpear(r*.47,9,3.4,r*(.58+.14*i),-.28+i*.55);
     snowStar(r,-11-u*12,8,u*3);break;
    case 8:
     for(let i=0;i<8;i++){
      const a=i*.31+u*2-.9;skyRing(Math.cos(a)*r,Math.sin(a)*r*.83,6,i%2?2:4,i%2?col:'#43224e',2,a+1.57)
     }
     break;
    case 9:skyRing(0,0,r*1.23,11,'#ffd353',2,.41);skySeal(r*.96,-14,12,u*2,col,7);break
   }
   c.restore()
  }
  c.restore()
 }
 function event(e,f){
  if(!display.effects)return;
  let row=e.txt==='破防'||e.type==='break'?2:e.type==='parry'?1:e.type==='guard'?0:e.type==='dash'?3:-1;
  if(e.rangeLane!=null){
   const k=e.color,l=e.rangeLane,u=cap(f*1.45,0,1);
   c.save();c.translate(e.x,e.y);c.scale(e.d,1);c.globalAlpha*=1-u;
   if(display.quality>1&&u<1)echo(k,l,u);
   stamp659(comboAtlas,k,1+u*7,0,-l*18*u,103,84,l===1?-.72:0,.92);
   stamp659(pixelAtlas,k,u*8,0,0,76,57,0,.74);
   if(l<0)skyRing(0,19,9+u*65,6+u*5,tone[k],2);
   if(l>0)skyStroke([-5,14,0,-u*65,5,14],'#fff9cf',1.5);
   c.restore();light(e.x,e.y,k,54*(1-u)+1)
  }
  if(row<0)return;
  c.save();c.translate(e.x,e.y-(row===3?27:0));c.scale(e.d,1);
  const u=cap(f*1.35,0,1);
  stamp659(atlas,row,u*8,row===0?15:0,0,row===2?136:94,row===2?106:78,0,(1-u)*.94);
  if(row===2)for(let i=0;i<8;i++){
   const a=i*rad/8,x=47*Math.cos(a)*Math.sqrt(u),y=47*Math.sin(a)*Math.sqrt(u);
   poly('#ffce67',x,y,x+7*(1-u),y-8*(1-u),x-5*(1-u),y-12*(1-u))
  }
  c.restore()
 }
 function end(){world=null;active=null}
 return {tick,begin,end,weapon,projectile,event,scene,limit,burst,atlas,routes,aura}
})();
