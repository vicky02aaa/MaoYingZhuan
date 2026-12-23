'use strict';
const canvas=document.querySelector('#arena'),C=canvas.getContext('2d');
let c=C,seed=93;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),
 ri=n=>Math.floor(n*rand()),rad=Math.PI*2;
function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function line(x,y,X,Y,k,w=1){
 if(c===C&&!display.classic){
  c.beginPath();c.strokeStyle=k;c.lineWidth=w;c.moveTo(x+w*.5,y+w*.5);c.lineTo(X+w*.5,Y+w*.5);c.stroke();return
 }
 let n=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y)))||1;
 for(let i=0;i<=n;i++)rect(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,k)
}
function poly(k,...ar){c.fillStyle=k;c.beginPath();for(let i=0;i<ar.length;i+=2)c.lineTo(Math.round(ar[i]),Math.round(ar[i+1]));c.closePath();c.fill()}
function dot(x,y,r,k,h=r){for(let i=-h;i<=h;i++){let a=Math.round(Math.sqrt(1-i*i/h/h)*r);rect(x-a,y+i,2*a+1,1,k)}}
const lightCache11=new Map();
function glow(x,y,r,k){
 if(c===C&&r>0&&r<=160){
  let sprite=lightCache11.get(k);
  if(!sprite){
   if(lightCache11.size>=96)lightCache11.delete(lightCache11.keys().next().value);
   sprite=layer(96,96,()=>glow(48,48,48,k));lightCache11.set(k,sprite)
  }
  c.drawImage(sprite,x-r,y-r,2*r,2*r);return
 }
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k);g.addColorStop(1,'transparent');rect(x-r,y-r,2*r,2*r,g)
}
function grad(y,h,...a){let g=c.createLinearGradient(0,y,0,y+h);a.forEach((k,i)=>g.addColorStop(i/(a.length-1),k));rect(0,y,640,h,g)}
function layer(w,h,fn){let o=document.createElement('canvas');o.width=w;o.height=h;let old=c;c=o.getContext('2d');fn();c=old;return o}
function tower(x,y,n,z,k){
 rect(x-8*z,y-15*n*z,16*z,15*n*z,k);
 for(let f=0;f<n;f++){
 let a=y-f*15*z,w=(13+n-f)*z;
 rect(x-w*.66,a-13*z,w*1.32,14*z,k);
 for(let i=-2;i<3;i++)if(rand()>.2)rect(x+i*3*z,a-8*z,z,4*z,rand()<.5?'#ffd58b':'#ce8a60');
 poly(k,x-w-4,a-14*z,x-w+1,a-9*z,x+w-1,a-9*z,x+w+4,a-14*z,x+w-2,a-12*z,x+4*z,a-18*z,x,a-21*z,x-4*z,a-18*z,x-w+2,a-12*z);
 line(x-w,a-11*z,x-3*z,a-17*z,'#62939c');line(x+w,a-11*z,x+3*z,a-17*z,'#497788')
 }
 rect(x-1,y-(15*n+18)*z,2,16*z,k);
}
function lantern(x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);
 rect(-1,-48,2,46,'#161c29');rect(-2,10,4,10,'#731f2a');rect(0,13,1,8,'#ff7141');
 glow(0,0,34,'#ff6229ac');rect(-5,-11,11,22,'#301729');
 dot(0,0,7,'#ad2023',9);dot(0,0,6,'#ff4720',8);dot(0,0,4,'#ffae42',7);rect(-1,-6,3,12,'#ffea8a');
 for(let i=-6;i<=6;i+=4)rect(-6,i,13,1,'#ba351982');
 rect(-4,-10,9,1,'#efa443');rect(-4,9,9,1,'#e3a455');c.restore()
}
function bamboo(x,y,dx,w,k){
 let xx=x;
 for(let i=y;i>-15;i-=46){
 line(xx,i,xx+dx,i-45,k,w);line(xx+1,i-2,xx+dx+1,i-43,'#588f902e',1);
 rect(xx-1,i-1,w+2,2,k);rect(xx,i-2,w,1,'#5476766a');
 for(let j=0;j<3;j++){
 let X=xx+ri(85)-40,Y=i-25-ri(26);
 line(xx,i,X,Y,k);
 for(let f=0;f<8;f++){
 let sx=X+ri(26)-12,sy=Y+ri(15)-8;
 line(X,Y,sx,sy,k);
 let u=ri(38)-19,v=ri(30)-10;
 poly(k,sx,sy,sx+u*.45+3,sy+v*.45-2,sx+u,sy+v,sx+u*.45,sy+v*.55)
 }}
 xx+=dx
 }
}
function branch(x,y,X,Y,w,deep){
 poly('#11182a',x-w,y-w/3,x+w,y+w/2,X+w*.6,Y+2,X-w*.7,Y-2);
 if(deep>0){for(let j=0;j<3;j++)branch(X,Y,X+ri(63)-48,Y+ri(55)-30,w*.63,deep-1)}
 else for(let i=0;i<35;i++){
 let u=X+ri(50)-25,v=Y+ri(23)-11,k=['#481e36','#741f30','#9d2d33','#c33b2d','#e66237'][ri(5)];
 rect(u,v,ri(6)+2,2,k);rect(u+1,v-1,2,4,k)
 }
}
function makeScene(){
 return layer(640,360,()=>{
 grad(0,290,'#06132a','#173956','#387792','#9ac6bf','#f6bf89');
 for(let i=0;i<530;i++)rect(ri(640),ri(156),1+ri(2),1,'#ceffff60');
 glow(320,117,128,'#e9f6dfaa');glow(320,117,62,'#ffedb6bd');
 dot(320,117,42,'#ffdf9f');dot(320,117,41,'#fff5ca');
 for(let i=0;i<60;i++){
 let x=ri(66)-33,y=ri(60)-30;if(x*x+y*y<1000)dot(320+x,117+y,ri(8)+2,'#f8dda334',ri(5)+1)
 }
 for(let j=0;j<58;j++){
 let x=ri(640),y=ri(130)+43;if(Math.abs(x-320)<35)continue;
 for(let i=0;i<13;i++)rect(x+ri(77)-39,y+ri(9),ri(48)+4,1+ri(3),'#afd5d212')
 }
 for(let j=0;j<3;j++){
 const color=['#47788b','#28576c','#10334c'][j];
 let heights=[];
 for(let x=-20;x<710;x+=22)heights.push(182+j*26+Math.sin(x*.045)*18+ri(32)-Math.abs(x-320)*.24);
 for(let x=0;x<640;x++){
 let q=x/22,t=q%1,h=Math.round(heights[q|0]*(1-t)+heights[1+(q|0)]*t+Math.sin(x*.2)*3+ri(4));
 rect(x,h,1,270-h,color);
 if(ri(4)===0)rect(x,h+1,1,ri(21),'#b2d9cc1c');
 if(ri(5)===0){let z=ri(11)+4;rect(x,h-z,1,z,color);for(let b=1;b<4;b++)poly(color,x,h-z-4+b*3,x-b-1,h-z+3+b*3,x+b+1,h-z+3+b*3)}
 }
 grad(157+j*28,106-j*20,'#71bbcc00','#93cdc594')
 }
 for(let i=0;i<40;i++)tower(ri(640),235+ri(16),1+ri(2),.45,'#21445a');
 tower(464,232,6,1.13,'#123049');tower(425,230,3,.86,'#163b52');tower(172,232,4,1,'#143047');tower(214,239,2,.81,'#183348');
 for(let j=0;j<5;j++)for(let i=0;i<18;i++)rect(ri(640),208+ri(34),ri(93),1+ri(2),'#bcebc92a');
 for(let x=0;x<640;x+=3){
 let h=241+Math.cos(x/22)*3;rect(x,h,3,18,'#123143');if(ri(4)===0)rect(x,h-3,2,2,'#ffd28a')
 }
 grad(250,60,'#528994','#183f53','#0e2436');
 for(let i=0;i<975;i++){
 let x=ri(640),y=ri(55)+251;
 rect(x,y,ri(16)+1,1,Math.abs(x-320)<ri(37)?'#ffdf9659':ri(6)?'#78cfdb36':'#0c1c3685')
 }
 })
}
const scene=makeScene();
const forest=layer(640,360,()=>{
 for(let i=0;i<28;i++){let x=ri(80);bamboo(i%2?x:640-x,300,ri(15)-7,ri(4)+2,'#102942')}
 for(let x of [5,42,610,632])bamboo(x,310,x<100?ri(12)-3:ri(10)-9,7,'#081928');
 branch(652,218,609,123,14,1);branch(646,132,567,82,12,2);branch(590,93,523,83,7,2);
 for(let [x,y,s] of [[64,166,.87],[575,148,1.05],[608,183,.68],[32,211,.55]])lantern(x,y,s);
 for(let x=0;x<640;x+=4){
 let a=16+10*Math.sin(x*.053)+Math.max(0,80-Math.min(x,640-x))*.34;
 rect(x,307-a,4,a+9,'#091e2c');for(let j=0;j<6;j++)line(x,307-a,x+ri(21)-10,303-a-ri(12),'#091e2c')
 }
});
const bridge=layer(640,360,()=>{
 for(let i=0;i<640;i+=50){
 rect(i,281,4,31,'#0f151f');rect(i-2,280,8,3,'#202133');rect(i-2,280,8,1,'#a07654');
 }
 rect(0,288,640,3,'#241e2a');rect(0,288,640,1,'#95503b');
 for(let x of [21,619]){
 rect(x-5,271,10,42,'#181625');rect(x-8,267,16,5,'#483036');rect(x-9,267,18,1,'#ffc576');
 glow(x,257,39,'#f87132bc');rect(x-5,254,10,13,'#ff8134');rect(x-3,254,6,11,'#ffe999');
 rect(x-1,254,2,11,'#983b20');rect(x-7,252,14,3,'#522d2b');poly('#141427',x-11,252,x,245,x+11,252)
 }
 rect(0,310,640,51,'#0e1822');grad(310,19,'#e1ae73','#915340','#422a32');
 for(let x=0;x<675;x+=25)line(x,310,x+(x-320)*.045,329,'#352029',2);
 for(let j=0;j<920;j++)rect(ri(640),310+ri(18),ri(7)+1,1,ri(2)?'#ffdc872c':'#13132253');
 rect(0,309,640,2,'#f2c380');rect(0,329,640,2,'#160f18');rect(0,332,640,1,'#80503b');
 for(let x=0;x<664;x+=58){rect(x,330,9,30,'#362535');rect(x,330,2,30,'#643e35');rect(x,332,9,3,'#110e18');rect(x+3,338,2,2,'#bd7953')}
 for(let j=0;j<130;j++)rect(ri(640),338+ri(21),ri(33),1,'#74534149');
 grad(330,30,'#09132400','#07121dfa');
 for(let i=0;i<88;i++)rect(ri(640),311+ri(12),ri(4)+1,2,ri(2)?'#d03924':'#ef8034');
 });
const platform=layer(640,360,()=>{
 for(let [x,r,y] of pads){
 let w=r-x;
 for(let u of [x+13,r-21]){poly('#181a2a',u-5,y+5,u+12,y+5,u+5,y+19);rect(u+3,y+12,2,7,'#ad5b33')}
 rect(x-1,y,w+2,9,'#111e2a');rect(x,y+1,w,4,'#83553e');rect(x-2,y,w+4,2,'#fbd088');
 for(let i=0;i<28;i++)rect(x+ri(w-6),y+2+ri(5),ri(7),1,'#481e26');
 for(let u of [x+2,x+10,r-15,r-7]){rect(u,y-1,4,12,'#352031');rect(u+1,y-1,2,10,'#bc844b')}
 }
});
const ink='#0a111f', scar=['#e94124','#2bd2dc','#ff982a','#b594ff'];
function catHead(kind,alt=false,blink=false){
 if(kind>=4)return legendHead(kind,alt,blink);
 const fur=kind===2?'#ffad50':kind===3?'#bac8de':kind?'#fff3d7':'#283048',sh=kind===2?'#a64b23':kind===3?'#525680':kind?'#c6bec2':'#191f34',light=kind?'#fff9e6':'#4b5872',eye=kind?'#298e98':'#ffce63';
 poly(ink,-11,3,-12,-11,-2,-6,6,-6,13,-12,13,0,15,6,10,11,-5,11,-14,7,-11,5);
 poly(fur,-10,3,-10,-9,-2,-5,6,-5,12,-9,11,1,13,5,9,9,-5,9,-12,7);
 poly('#bf625b',-9,-7,-4,-4,-8,-2);poly('#bf625b',11,-7,8,-4,11,-2);
 poly(sh,-10,-1,-4,-4,0,0,1,5,6,8,-4,9,-12,7,-9,5,-12,4);
 rect(-10,-8,1,6,light);rect(-5,-5,11,1,light);rect(-10,0,3,2,light);rect(-9,4,3,1,light);
 for(let x of [0,8]){
 rect(x-1,1,5,4,ink);rect(x,blink?3:2,3,blink?1:3,eye);if(!blink){rect(x+2,2,1,2,ink);rect(x,2,1,1,'#ffffdd')}
 }
 rect(-1,0,3,1,ink);rect(10,0,2,1,ink);rect(5,5,2,1,kind?'#b75655':'#ea9081');rect(5,7,3,1,ink);
 rect(-5,5,4,1,light);rect(-6,7,3,1,light);
 if(kind===2){
   for(let x of [-5,1,7])poly('#8c3920',x-2,-6,x+2,-6,x,-1);
   rect(-12,-7,23,2,'#c33323');rect(-4,-8,4,4,'#ffdf62')
 }
 if(kind===3){
   poly('#e3eafb',-10,-6,0,-16,-1,-10,7,-14,5,-6,-4,0);
   poly('#7347be',-10,-3,-3,-5,-6,1,-1,0,-9,7,-6,1)
 }
 if(kind===1){
 poly(ink,-20,-2,0,-13,20,-2,16,0,-17,0);poly('#876040',-18,-3,0,-12,18,-3);
 for(let x=-14;x<=14;x+=5)line(0,-11,x,-3,'#dca963');rect(-18,-3,37,2,'#efc579');rect(-16,-1,33,1,'#6a3f30');
 rect(-15,-1,1,12,'#ffb678');rect(-16,10,3,5,alt?'#fb7837':'#408fa5')
 }
}
function portrait(kind,flip){
 let o=layer(42,42,()=>{grad(0,42,kind?'#4b8c96':'#843228','#11182c');c.translate(21,20);if(flip)c.scale(-1,1);c.scale(1.35,1.35);rect(-10,7,20,18,ink);rect(-11,10,22,4,scar[kind]);catHead(kind)});
 return o.toDataURL()
}
function limb(x,y,u,v,w,col,edge){
 line(x-w/2,y-w/2,u-w/2,v-w/2,ink,w+2);
 line(x-w/2+1,y-w/2+1,u-w/2+1,v-w/2+1,col,w);
 line(x-w/2+1,y-w/2+1,u-w/2+1,v-w/2+1,edge,1)
}
// 姿势数据依次为躯干位移、后脚、前脚、膝、远手、近手和头部倾角。
// 每段由蓄力、发力、随势组成。取消时从上一招当帧的姿势过渡。
const idlePose=[0,0,-12,-3,12,-3,14,-11,16,-25,-7,-21,0];
const forms={
 // 夜无痕低身穿行，白藏锋以宽袖带出横扫。
 pierce:[[-8,9,-16,-3,14,-3,14,-11,-12,-18,11,-33,-.16],
 [17,10,-23,-3,21,-3,21,-9,44,-32,-21,-28,.2],
 [12,7,-20,-3,17,-3,20,-10,35,-29,-19,-32,.15]],
 snow:[[-7,2,-13,-3,12,-3,14,-12,6,-39,-14,-22,-.1],
 [6,-1,-18,-3,16,-3,17,-12,25,-20,37,-41,.06],
 [5,4,-17,-3,17,-3,16,-10,-18,-34,34,-19,.1]],
 moon:[[-8,10,-15,-3,12,-3,15,-8,12,-36,4,-28,-.17],
 [17,8,-24,-3,20,-3,23,-10,39,-43,42,-24,.23],
 [13,5,-21,-3,19,-3,18,-12,22,-51,33,-21,.15]],
 storm:[[-3,-1,-12,-3,13,-3,15,-12,21,-47,3,-40,-.07],
 [2,-3,-17,-3,16,-3,16,-12,36,-39,-31,-37,-.06],
 [0,4,-18,-3,18,-3,18,-10,29,-26,-23,-19,.04]],
 shot:[[-6,5,-14,-3,12,-3,13,-9,7,-27,2,-17,-.12],
 [9,2,-18,-3,16,-3,15,-11,30,-33,25,-23,.11],
 [6,1,-15,-3,14,-3,14,-10,26,-32,19,-25,.04]],
 lift:[[-6,8,-16,-3,16,-3,16,-8,7,-18,-10,-20,.08],
 [6,-2,-16,-3,17,-3,18,-13,20,-54,-11,-26,-.12],
 [2,-2,-13,-3,15,-3,17,-12,11,-52,-9,-25,-.15]],
 air2:[[-7,4,-22,-5,8,-14,9,-23,2,-34,-17,-25,-.24],
 [9,-5,-19,-4,30,-39,14,-20,20,-26,-18,-36,.21],
 [4,-3,-14,-7,22,-31,14,-20,27,-25,-16,-37,.08]],
 air3:[[6,3,-9,-19,12,-8,18,-21,26,-31,6,-22,.22],
 [-10,2,-21,-12,47,-30,12,-19,3,-34,-32,-25,-.31],
 [-5,1,-26,-19,37,-17,14,-20,12,-30,-28,-18,-.15]],
 air:[[0,0,-14,-8,13,-15,16,-22,7,-37,-7,-25,-.05],
 [8,1,-17,-9,16,-19,15,-24,36,-22,-13,-31,.18],
 [7,2,-16,-6,17,-11,14,-18,26,-12,-10,-26,.18]],

 j1:[[-4,3,-14,-3,10,-3,12,-11,5,-26,6,-33,-.1],
     [8,1,-17,-3,15,-3,16,-10,37,-31,1,-24,.08],
     [6,2,-16,-3,15,-3,16,-11,30,-30,-2,-27,.06]],
 j2:[[2,6,-15,-3,12,-3,16,-9,18,-26,-10,-17,.1],
     [3,-3,-10,-3,11,-13,16,-20,-16,-24,32,-41,-.14],
     [-2,-2,-10,-3,12,-11,16,-19,-12,-27,24,-48,-.18]],
 j3:[[-6,1,-9,-3,12,-12,19,-18,9,-36,-14,-27,-.08],
     [-10,10,-13,-3,39,-6,21,-9,9,-26,-24,-18,-.2],
     [-5,9,-15,-3,34,-12,18,-11,11,-22,-21,-25,-.05]],
 j4:[[2,7,-18,-3,16,-9,18,-14,13,-25,-6,-18,.08],
     [9,-8,-9,-7,14,-20,29,-37,26,-25,-13,-35,.14],
     [6,-9,-11,-8,16,-24,25,-40,17,-24,-14,-32,.02]],
 j5:[[-6,-3,-16,-3,14,-3,13,-15,7,-52,-13,-49,-.18],
     [14,6,-22,-3,22,-3,21,-9,42,-34,39,-23,.2],
     [15,7,-23,-3,23,-3,22,-8,45,-30,40,-19,.18]],
 breach:[[-9,8,-17,-3,13,-3,16,-9,5,-35,3,-24,-.16],
         [15,8,-23,-3,19,-3,21,-10,31,-39,25,-23,.2],
         [9,4,-19,-3,18,-3,19,-10,33,-41,27,-16,.08]]
};
// 每个招式保存蓄势和触击两帧的重心、步幅、膝和双手，随势帧沿击打方向延展。
const signature=[{},{
 j1:[[-5,1,-12,-3,14,-3,13,-10,10,-39,-10,-28,-.12],[4,0,-15,-3,18,-3,16,-12,-15,-22,37,-34,.04]],
 j2:[[1,6,-16,-3,17,-3,16,-9,17,-20,4,-24,.12],[2,-3,-14,-3,10,-11,15,-20,28,-49,-17,-32,-.12]],
 j3:[[9,1,-19,-3,17,-3,14,-12,42,-22,29,-36,.09],[-9,4,-14,-3,21,-3,18,-10,12,-39,-24,-23,-.18]],
 j4:[[-6,6,-14,-3,13,-3,17,-9,7,-31,13,-29,-.1],[0,0,-16,-3,14,-3,18,-11,30,-45,-34,-39,.04]],
 j5:[[-8,-2,-17,-3,10,-3,13,-13,-18,-41,6,-51,-.15],[11,5,-20,-3,21,-3,20,-11,33,-23,41,-37,.14]],
 shot:[[-6,2,-13,-3,12,-3,11,-11,4,-52,-11,-44,-.2],[7,-2,-12,-3,14,-8,12,-14,-14,-20,37,-30,.08]]
},{
 j1:[[-4,6,-17,-3,13,-3,15,-9,-11,-24,10,-39,-.1],[10,5,-22,-3,19,-3,21,-9,37,-32,12,-34,.15]],
 j2:[[3,7,-16,-3,16,-3,18,-10,10,-41,1,-25,0],[14,7,-22,-3,21,-3,20,-10,18,-34,27,-25,.22]],
 j3:[[-7,10,-12,-3,16,-3,16,-8,-14,-27,3,-36,-.08],[19,11,-24,-3,22,-3,23,-8,15,-24,3,-37,.3]],
 j4:[[6,11,-20,-3,18,-3,19,-8,16,-15,5,-14,.12],[4,-4,-16,-3,16,-4,17,-12,25,-47,23,-37,-.18]],
 j5:[[-3,-5,-16,-3,12,-3,15,-14,10,-61,-10,-60,-.16],[14,13,-21,-3,22,-3,23,-7,32,-17,26,-16,.34]],
 shot:[[-6,9,-19,-3,18,-3,17,-10,7,-22,0,-25,-.1],[11,6,-22,-3,20,-3,22,-9,36,-37,35,-20,.14]]
},{
 j1:[[-2,3,-12,-3,10,-13,14,-18,12,-39,2,-29,0],[-7,0,-9,-3,37,-15,19,-15,9,-32,-21,-22,-.15]],
 j2:[[-5,1,-11,-3,10,-16,16,-23,4,-32,-16,-23,-.06],[-12,2,-6,-3,32,-44,18,-33,-3,-26,-27,-15,-.24]],
 j3:[[4,8,-19,-3,13,-4,18,-13,9,-24,-14,-22,.13],[-8,-5,-9,-3,21,-55,17,-37,12,-22,-22,-32,-.31]],
 j4:[[2,-8,-12,-7,10,-19,16,-27,15,-26,-6,-30,.1],[-11,-17,-23,-16,39,-40,20,-37,-20,-21,-30,-29,-.35]],
 j5:[[-7,-14,-6,-11,17,-58,13,-40,11,-26,-16,-29,-.19],[9,7,-19,-3,33,-4,18,-13,4,-44,-22,-28,.23]],
 shot:[[0,0,-13,-3,10,-14,16,-22,8,-60,-12,-30,-.16],[10,4,-19,-3,19,-3,20,-12,37,-34,-17,-26,.16]]
}];
// 二段与抓投分别使用独立蓄势和发力姿势。
Object.assign(forms,{scroll0:forms.j5,scroll1:forms.shot,scroll2:forms.lift,scroll3:forms.j3,scroll4:forms.lift,scroll5:forms.low,scroll6:forms.air,scroll7:forms.j5});
// 六门独立的蓄力和释放姿势
;[[0,'shot',[-3,7,-22,-3,22,-3,19,-10,33,-34,-33,-34,0]],
[2,'lift',[11,11,-24,-3,21,-3,19,-9,35,-4,21,-7,.42]],
[3,'shot',[17,10,-29,-3,23,-3,17,-7,-21,-25,42,-35,.46]],
[5,'lift',[0,14,-23,-3,23,-3,20,-8,24,-4,-24,-4,0]],
[6,'air',[-5,0,-17,-3,12,-19,17,-26,14,-62,32,-41,-.2]],
[7,'air2',[-6,6,-23,-3,23,-3,16,-9,39,-23,-14,-42,-.24]]
].forEach(([n,a,b])=>forms['scroll'+n]=[forms[a][0],b,b]);
forms.extra=forms.second=forms.grab=forms.j1;
for(let k=0;k<4;k++){
 signature[k].second=[[-9,7,-20,-3,13,-3,16,-11,-9,-21,13,-44,-.26],
 [[15,6,-22,-3,25,-3,20,-11,48,-21,-21,-39,.29],[-8,-2,-15,-3,21,-3,13,-12,36,-43,25,-22,-.17],[17,10,-22,-3,22,-3,14,-10,53,-24,43,-38,.31],[-10,-9,-13,-6,29,-61,14,-18,14,-24,-16,-41,-.32]][k]];
 signature[k].grab=[[1,9,-21,-3,14,-3,16,-9,22,-25,14,-21,.09],[11,5,-17,-3,21,-3,14,-12,41,-34,38,-19,.23],
 [[-10,-3,-24,-3,12,-3,10,-12,-25,-52,-13,-45,-.31],[4,11,-21,-3,27,-4,15,-10,20,-15,13,-12,.18],[2,-6,-19,-3,15,-3,13,-10,29,-63,-7,-59,-.05],[-7,-8,-15,-3,20,-41,14,-12,28,-57,5,-46,-.21]][k]]
}
for(let k=0;k<4;k++)signature[k].extra=[forms.lift[0],[[14,6,-26,-3,23,-3,20,-13,45,-24,-22,-39,.24],[5,-2,-15,-3,20,-3,14,-14,41,-46,36,-23,-.12],[9,12,-25,-4,23,-4,13,-10,28,-7,12,-10,.29],[-8,-9,-24,-8,38,-54,15,-20,10,-27,-18,-32,-.29]][k]];
for(const kit of signature)for(const frames of Object.values(kit)){
 const [a,b]=frames;
 if(frames.length===3)continue;frames.push(b.map((v,i)=>i===0||i===1||i>=8?v+(v-a[i])*.095:v))
}
function strokeArc(x,y,m,n,u,v,color,width){
 for(let i=0;i<36;i++){
   const t=i/35,r=1-t,px=r*r*x+2*r*t*m+t*t*u,py=r*r*y+2*r*t*n+t*t*v,w=1+Math.sin(t*3.14)*width;
   rect(px-w*.5,py-w*.5,w,w,color);rect(px,py,2,2,'#fff5d7')
 }
}
function styleFx(k,a,f,size){
 let j=+a[1],n=Math.min(f,4),color=scar[k];
 if(k===1){
   let sweep=[[9,-22,60,-46,65,-32],[23,-5,91,-39,17,-60],[72,-21,20,-9,-16,-39],[-27,-34,24,-71,74,-28],[17,-66,131,-32,28,-6]][j-1];
   for(let i=0;i<2;i++){c.save();c.translate(j===3?-n*2:n,i*7);strokeArc(...sweep,i?'#abefff8a':'#63e6f4cd',i?3:7);c.restore()}
 }else if(k===2){
   if(j===5){
     for(let d of [-1,1])for(let i=0;i<7;i++){
       let x=d*(9+i*11),h=5+Math.abs(Math.sin(i*5+n*.7))*20;
       poly(i%2?'#e94821':'#ffb633',x,-14,x+d*11,-14-h,x+d*9,-14)
     }
     rect(-80,-14,164,2,'#fff4a1')
   }else{
     let y=[-32,-25,-33,-43][j-1];
     burstRing(size-13,y,9+n*2,.87,false);
     for(let i=-1;i<=1;i++)poly('#ff7425bd',6,y+i*9, size+2,y+i*7,24,y+7+i*8)
   }
 }else{
   let arc=[[12,-28,36,-7,54,-17],[11,-9,76,-26,25,-58],[13,-4,66,-32,14,-65],[-12,-58,39,-31,63,-37],[5,-77,71,-44,34,-9]][j-1];
   strokeArc(...arc,'#aa89f4bc',8);
   for(let i=0;i<8;i++){
    const y=t=>arc[1]+(arc[5]-arc[1])*t/8+Math.sin(t*13.5+f)*6;
    line(i*8,y(i),i*8+8,y(i+1),'#cdc8ff',2)
   }
 }
}

for(let k=1;k<4;k++){signature[k].wheel=signature[k].j3;signature[k].heel=signature[k].j4}
function readPose(a,f,from=idlePose,k=0,boost=false){
 const [prep,force,finish]=signature[k][a]||forms[a], [start,active,recover]=combatMove(k,a,boost);
 const ease=(l,r,w)=>{w=cap(w,0,1);w=w*w*(3-2*w);return l.map((n,i)=>n+(r[i]-n)*w)};
 const peak=Math.round(start*.6);
 if(f<=peak)return ease(from,prep,f/peak);
 if(f<=start+1)return ease(prep,force,(f-peak)/(start+1-peak));
 if(f<=start+active+1)return ease(force,finish,(f-start-1)/active);
 return ease(finish,idlePose,(f-start-active-1)/(recover-1))
}
// 门派动作复用基础骨架，独立控制出招时间和命中轨迹
Object.assign(forms,{palm:forms.j5,steam:forms.lift,quake:forms.breach,zip:forms.pierce,cloud:forms.lift,bolt:forms.air,thunder:forms.storm,blaze:forms.moon,duo:forms.j5});
function burstRing(x,y,r,alpha,split){
 c.save();c.translate(x,y);c.globalAlpha*=alpha;
 for(let j=0;j<14;j++){
   const angle=j*rad/14,len=r+(split?j%3*4:0);
   const x=Math.cos(angle)*len*.62,y=Math.sin(angle)*len;
   line(x,y,x-Math.sin(angle)*r*.2,y+Math.cos(angle)*r*.32,j%2?'#fff6bf':'#ffb143',2);
   if(split)poly(j%2?'#86edff':'#d5fcff',x,y,x*1.4+2,y*1.4,x+4,y-3)
 }
 c.restore()
}
// 每帧记录重心、双足和双手。两位猫侠以不同步幅和手位共享动作时序。
const gait=[
 [5,1,-16,-3,16,-6,-13,-26,19,-32],
 [7,3,-14,-9,11,-3,-9,-25,15,-31],
 [6,2,-6,-14,4,-3,1,-28,5,-28],
 [5,0,6,-12,-5,-3,14,-30,-9,-23],
 [6,1,16,-6,-16,-3,21,-33,-16,-24],
 [8,3,11,-3,-14,-9,17,-31,-10,-25],
 [7,2,4,-3,-6,-14,6,-28,3,-26],
 [5,0,-5,-3,6,-12,-7,-26,13,-31]
];
const leap=[
 [6,2,-16,-4,13,-14,21,-38,-12,-21],
 [4,-1,-14,-7,13,-19,17,-45,-15,-26],
 [1,-2,-13,-13,15,-17,19,-33,-16,-31],
 [0,0,-14,-10,17,-12,21,-27,-18,-31],
 [3,2,-15,-5,16,-6,23,-24,-14,-24],
 [6,8,-17,-3,17,-3,18,-21,-13,-19]
];
const sprint=[
 [3,5,-15,-3,15,-6,16,-29,-9,-26],[10,8,-22,-4,18,-3,-9,-22,-25,-28],
 [15,10,-24,-5,21,-3,-15,-24,-26,-31],[8,5,-18,-3,17,-6,8,-29,-14,-24]
];
const defend=[[-1,2,-12,-3,13,-3,15,-31,9,-24],[-3,4,-15,-3,14,-3,18,-38,14,-29],[-5,6,-17,-3,13,-3,17,-40,15,-32]];
const recoil=[[-11,1,-16,-3,14,-3,4,-42,-18,-25],[-7,4,-14,-3,13,-3,8,-32,-12,-18],[-3,3,-13,-3,13,-3,13,-28,-5,-22]];
function motionPose(p,t){
 let row,tilt=0;
 const k=p.kind;
 if(p.a)return null;
 if(p.wasHit||p.stun){
   const i=p.wasHit>7?0:p.wasHit>3?1:2;
   row=recoil[i];tilt=[-.29,-.17,-.06][i]
 }else if(p.dash){row=sprint[Math.min(3,Math.floor((11-p.dash)/3))];tilt=.18}
 else if(!p.ground)row=leap[p.vy<-6?0:p.vy<-2?1:p.vy<2?2:p.vy<6?3:4];
 else if(p.hold||p.block)row=defend[p.block?2:Math.min(2,Math.floor(p.guardAge/3))];
 else if(p.landing>2)row=leap[5];
 else if(p.walk){row=gait[p.runFrame>>1];tilt=.12}
 else {
   const n=Math.floor(t/9)%6,h=[0,-1,-2,-1,0,1][n];
   row=[k?-2:2,h+(k?0:2),-13,-3,13,-3,17+h,-30+h,5,-22-h]
 }
 let [x,y,b,by,f,fy,a,ay,u,uy]=row;
 if(k){x-=2;y-=1;a+=2;ay-=3;u+=3;uy-=4;tilt-=.05}
 if(p.walk&&p.walk!==p.d&&!p.dash){x=-x;f=-f;b=-b}
 if(p.dash&&p.dd!==p.d)x=-x;
 return [x,y,b,by,f,fy,f*.66+7,Math.min(-10+y*.4,fy-5),a,ay,u,uy,tilt]
}
function cat(p,t,ghost=false,alt=false){
 if(!p.tilt912)return catPose(p,t,ghost,alt);
 c.save();c.translate(p.x,p.y-29);c.rotate(p.tilt912);c.translate(-p.x,29-p.y);catPose(p,t,ghost,alt);c.restore()
}
function catPose(p,t,ghost,alt){if(p.crown){if(!ghost)tigerBody(p,t);return}if(p.enemy){if(!ghost)littleCat(p,t);return}if(display.classic){classicActor(p,t,ghost,alt);if(!ghost&&strikeSlot[p.a]!=null){c.save();c.translate(p.x,p.y);c.scale(p.d,1);comboStroke(p,activeMove(p),strikeSlot[p.a]);c.restore()}}else celActor(p,t,ghost,alt)}
function classicActor(p,t,ghost=false,alt=false){
 if(p.kind>=4)return legendBody(p,t,ghost,alt);
 if(p.a==='riposte'){
   const a=['j5','j3','j5','j3'][p.kind],m=moveOf(p.kind,a),start=moveOf(p.kind,'riposte')[0];
   p={...p,a,f:p.f<=start?Math.round(p.f*m[0]/start):p.f-start+m[0]};
   if(!ghost&&display.effects&&p.f<=m[0]+4)burstRing(p.x,p.y-27,14+p.f*2,.6,false)
 }
 let k=p.kind,a=p.a,m=activeMove(p),phase=m?p.f-m[0]:-99,hit=m&&phase>0&&phase<=m[1]+3,wind=m&&phase<=0,
 run=p.walk&&p.ground,step=run?Math.sin(t*.46)*10:0,
 col=k?'#d6e1e1':'#46526e',shadow=k?'#7f94aa':'#181b30',bright=k?'#fff5da':'#667795',
 red=alt?'#df86ef':scar[k],trim=alt?'#ffd2ff':k?'#8dfaff':'#ffad45',fur=k?'#fff5e2':'#313650',
 low=a==='low',guard=p.hold||p.block||a==='counter',dash=p.dash>0,ouch=p.wasHit>0,
 v=low?10:guard||wind?4:dash?8:ouch?2:run?Math.round(Math.abs(step)*.32):Math.round(Math.sin(t*.084)*1.2),
 dx=ouch?-7:guard?-2:dash?11:hit?7:wind?-4:run?4:0;
 if(k===2){col='#af3d24';shadow='#662c27';bright='#ffbc5c';fur='#ffad50'}
 if(k===3){col='#493d82';shadow='#231f47';bright='#acbfff';fur='#cad7ef'}
 const kick=(!k&&(a==='wheel'||a==='heel'))||a==='dive',drive=a==='rush';
 if(drive){v=hit?9:5;dx=hit?14:8}
 if(kick){dx=wind?3:hit?-7:0;v=wind?5:0}
 let pose=forms[a]?readPose(a,p.f,forms[p.prevMove]?readPose(p.prevMove,p.prevF,idlePose,k,p.prevBoost):idlePose,k,p.boost):motionPose(p,t);
 // 放大蓄势、跨步和挥击，收招时平滑回到原站姿。
 if(pose&&(/^(j[1-5]|lift|air|wheel|heel)$/.test(a))){
  pose=pose.map((n,i)=>n+(n-idlePose[i])*([0,1,12].includes(i)?.48:[2,4,8,10].includes(i)?.31:.24))
 }
 if(!a&&p.broken)pose=[-9,5,-16,-3,13,-3,17,-11,5,-43,-22,-25,-.24];
 const power57=skillMotion(p,m);
 if(power57){
   if(!pose)pose=idlePose.slice();
   const {x,y,q,rot,wind}=power57;pose=pose.slice();
   pose[0]+=x*.65;pose[1]+=y*.67;pose[2]-=q*9;pose[4]+=q*8;
   pose[8]+=q*11-wind*12;pose[9]+=q*rot*12-wind*7;pose[10]-=q*9;pose[12]+=q*rot*.25
 }
 const bStrike=strikePose(p,m);
 if(bStrike&&pose){
   const {x,y,q,i,a}=bStrike;pose=pose.slice();pose[0]=x;pose[1]=y;pose[12]=a*q*.35;
   pose[2]-=q*(k===2?9:4);
   if(k===3){pose[4]=14+q*29;pose[5]=-3-q*[11,32,47,27,18][i];pose[6]=pose[4]*.6;pose[7]=pose[5]-5}
   else{pose[8]+=q*(k===0?9:3);pose[9]+=q*a*12}
 }
 if(pose)[dx,v]=pose;
 if(hit&&a==='dive'){dx=-12;v=-4}
 if(dash&&p.dd!==p.d)dx=-9;
 c.save();c.translate(Math.round(p.x),Math.round(p.y));c.scale(p.d,1);
 if(p.toss){c.translate(0,-25);c.rotate((10-p.toss)*.58);c.translate(0,25)}
 if(p.down||!p.life){c.translate(-25,-3);c.rotate(1.48)}
 if(ghost)c.globalAlpha=.23;
 if(p.flash&&!ghost&&display.flash){
   col='#fff7d8';shadow=k?'#92c7d3':'#ae7569';fur='#fff3dc';bright='#fffef9'
 }
 regalia(k,t,dx,-41+v,bStrike?.q||0);
 if(!ghost){branchArt(p,m);strikeTrail(p,m,bStrike);skillArt(p,m,power57)}
 let tailY=-25+Math.round(Math.sin(t*.11)*4+v*.55+(a==='j3'?-15:0));
 limb(-5,-20+v,-19,-13+v,4,shadow,col);limb(-19,-13+v,-28,tailY,4,fur,bright);limb(-28,tailY,-26,tailY-6,4,fur,bright);
 let back=-12+step,front=12-step,fy=p.ground?-3:-10,by=p.ground?-3:-6;
 if(hit&&kick){
   front=a==='wheel'?37:a==='heel'?42:38;
   fy=a==='wheel'?-44:a==='heel'?-23:22;back=a==='dive'?-16:-8
 }else if(kick&&wind){front=16;fy=-22}
 if(hit&&a==='air'){fy=-19;front=16;back=-17}
 if(dash||drive){back=-23;front=19;by=dash?-8:-3}
 if(pose)[back,by,front,fy]=pose.slice(2,6);
 if(hit&&low){front=32;fy=-3}
 limb(-4,-18+v,back,by,7,shadow,col);
 let kneeX=hit&&kick?20:front*.75+5,kneeY=hit&&kick?(fy-18)*.5:Math.min(-10+v*.5,fy-5);
 if(pose)[kneeX,kneeY]=pose.slice(6,8);
 limb(5,-18+v,kneeX,kneeY,7,shadow,col);limb(kneeX,kneeY,front,fy,6,shadow,col);
 for(let [x,y] of [[back,by],[front,fy]]){
 rect(x-4,y-3,11,6,ink);rect(x-3,y-3,6,2,'#ac7850');rect(x-3,y+1,10,1,'#ac7650')
 }
 c.translate(0,v);
 let X=dx;
 let ax=hit?34:wind?-4:guard?14:16,ay=hit?-30:guard?-38:wind?-19:-25;
 if(hit&&['lift','rise','fan'].includes(a)){ax=19;ay=-55}
 if(hit&&low){ay=-16;ax=29}
 if(pose)[ax,ay]=pose.slice(8,10);
 if(hit&&drive){ax=44;ay=-34}
 if(hit&&kick){ax=10;ay=-37}
 if(dash&&!pose){ax=-17;ay=-23}
 limb(X+5,-32,ax,ay,8,shadow,bright);rect(ax-1,ay-3,6,6,fur);
 poly(ink,X-10,-35,X+10,-35,11,-20,16,-10,-16,-10,-11,-24);
 poly(shadow,X-9,-34,X+9,-34,10,-19,14,-12,-15,-11,-9,-23);
 poly(col,X-8,-32,X+7,-33,8,-22,11,-14,-1,-17,-10,-13);
 line(X-5,-32,6,-19,bright,2);line(X+6,-32,-4,-19,shadow,2);
 rect(-10,-22,21,4,ink);rect(-10,-21,21,1,red);rect(4,-22,4,3,'#f6bc6c');
 let sw=4*Math.sin(t*.13),end=dash||drive?-58:run?-48:pose?-39-dx*.8:-37;
 poly(ink,X-4,-34,-22,-36+sw,end,-29-sw,end+7,-27-sw,-21,-29+sw,X,-30);
 poly(red,X-4,-34,-22,-35+sw,end,-29-sw,end+10,-29-sw,-21,-30+sw,X,-30);
 line(X-4,-34,-22,-35+sw,trim);
 poly(red,X-5,-31,-22,-27-sw,-30,-19+sw,-21,-23-sw,X,-29);
 let bx=guard?10:hit&&a==='j2'?32:wind?-14:X-7;
 let byArm=guard?-32:-21;
 if(pose)[bx,byArm]=pose.slice(10,12);
 if(dash&&!pose||drive||kick&&hit){bx=-23;byArm=-29}
 limb(X-7,-30,bx,byArm,8,col,bright);rect(bx-3,byArm-3,6,5,fur);
 // 袖缘、护腕、衣褶和门派纹饰
 if(k===1){
   poly('#7994a9',X-9,-30,bx-4,byArm+5,bx+6,byArm+6,X+2,-23);
   line(bx-3,byArm+4,bx+5,byArm+5,trim,2);
   line(X-8,-17,7,-16,'#e6efef',2)
 }else{
   rect(bx-3,byArm-2,5,4,'#232638');rect(bx-2,byArm-2,2,4,trim);
   line(-8,-14,-2,-17,'#9b5745',1)
 }
 poly(trim,3,-23,6,-20,3,-17,0,-20);
 c.save();c.translate(X,-44);if(pose)c.rotate(pose[12]);catHead(k,alt,ouch||t%221<5);c.restore();
 rect(X-10,-36,22,5,red);rect(X-8,-36,19,1,trim);rect(X-5,-32,10,2,red);
 if(display.effects&&(dash||drive&&p.f<=7)){
   for(let i=0;i<4;i++){
     let x=-23-(t*7+i*19)%36;
     rect(x,-14-i*9,12+i*3,1,i%2?red+'aa':'#fff9dc96')
   }
 }
 if(display.effects&&a==='breach'&&wind){
   const r=8+phase*.6;
   glow(ax,ay,r+6,'#ffbb41b0');
   line(ax-r,ay,ax+r,ay,'#ffe49b',1);line(ax,ay-r,ax,ay+r,'#fff9cd',1)
 }
 if(display.effects&&a==='shot'&&wind)glow(ax+8,ay,10+p.f,scar[k]+'c0');
 if(display.effects&&hit&&a!=='counter'&&a!=='shot'){
 let size=moveOf(k,a)[5],up=['lift','rise','fan'].includes(a),Y=low?-21:-32;
 c.save();
 if(p.boost&&isTechnique(a))c.scale(1.15,1);
 if(p.scroll>=4&&a.startsWith('scroll')){ /* 由独立招式层绘制 */ }else if(a==='scroll0'){
   for(let n=0;n<3;n++)burstRing(0,-30,27+phase*7+n*9,.78,false)
 }else if(a==='scroll1'){
   for(let n=0;n<3;n++)strokeArc(10,-32,size*.55,-78+43*n,size,-29,'#88f6ec',2)
 }else if(a==='scroll2'){
   for(let j=0;j<6;j++)poly(j%2?'#ffb95a':'#fff0bc',j*14,-1,18+j*14,-48-23*Math.sin(j*.62),16+j*14,-1)
 }else if(a==='scroll3'){
   for(let n=0;n<4;n++)strokeArc(-80,-46+n*11,3,-50+n*9,54,-29,'#baafff',3)
 }else if(a==='extra'){
  if(!k)for(let i=0;i<3;i++)strokeArc(-67,-18+i*7,-12,-64+i*6,64,-41+i*8,'#fc8342',4);
  if(k===1)for(let n=1;n<=7;n++)poly('#bbfafa',n*17-10,-4,n*17,-35-23*Math.sin(n),n*17+5,-4);
  if(k===2)styleFx(2,'j5',phase,size);
  if(k===3)for(let n=0;n<3;n++)burstRing(0,-27,33+6*n+phase*3,.8,true)
 }else if(a==='grab')burstRing(33,-31,12+phase*2,.9,false);
 else if(a==='second'){
   if(k===1)for(let i=0;i<3;i++)strokeArc(12,-22,65,-75+i*33,129,-31,'#9ffafa',3);
   else if(k===0){for(let i=0;i<3;i++)strokeArc(-12,-51+i*8,99,-60,60,-8+i*5,'#ff8d53',4)}
   else styleFx(k,k===2?'j5':'j3',phase,size)
 }
 else if(a==='air2'||a==='air3')styleFx(k||1,a==='air2'?'j4':'j3',phase,size);
 else if(k>0&&(a==='wheel'||a==='heel'))styleFx(k,a==='wheel'?'j3':'j4',phase,size);
 else if(k>0&&/^j[1-5]$/.test(a)){styleFx(k,a,phase,size)}
 else if(a==='zip'||a==='bolt'||a==='cloud'){
   for(let j=0;j<3;j++)for(let i=0;i<6;i++){
     const z=n=>Math.sin(n*7+phase+j)*6+j*5;
     line(i*10,-26+z(i),(i+1)*10,-26+z(i+1),j===0?'#fffde8':'#ad9bff',2)
   }
 }else if(a==='quake'||a==='palm'||a==='steam'){
   for(let i=0;i<6;i++){
     let w=i*12,y=a==='quake'?-10:a==='steam'?-15-i*9:-29;
     poly(i%2?'#ffe187':'#fc702a',w,y,w+18,y-12,w+9,y,w+15,y+4,w,y+5)
   }
 }else if(finishers.includes(a)){burstRing(16,-30,18+phase*2,.8,false)
 }else if(a==='duo'){
   const r=a==='duo'?bonds[p.bond][3]:size;
   for(let i=0;i<3;i++){
     c.strokeStyle=i===1?'#fff6cb':i&&a==='duo'?scar[p.bench.kind]:red;
     c.lineWidth=2;c.beginPath();c.ellipse(a==='duo'&&['01','03','12'].includes(p.bond)?r*.45:0,-29,r*(a==='duo'&&['01','03','12'].includes(p.bond)?.48:.88),14+i*10,.13*(i-1),0,rad);c.stroke()
   }
 }else if(a==='breach'){
   burstRing(29,-32,12+phase*1.8,.95-phase*.08,false);
   for(let j=0;j<4;j++)line(6,-44+j*8,28+j%2*9,-43+j*8,'#ffe399',2)
 }else if(a==='j5'){
   glow(42,-28,27,trim+'c0');
   for(let j=-2;j<=2;j++){
     const y=-29+j*7,l=68-Math.abs(j)*8;
     poly(red+'c3',16,y-4,l,y+j*4,28,y+5);
     line(30,y,l,y+j*4,'#fff7cb',2)
   }
   burstRing(41,-30,10+phase*2,.9-phase*.07,false)
 }else if(a==='j1'||drive){
   // 探爪是一束短直线，逐影在同一方向拉出长尾。
   const x=drive?-31:14,h=drive?-33:-30;
   for(let j=-1;j<=1;j++){
     const y=h+6*j,l=size-7*Math.abs(j);
     poly(red+'b0',x,y+2,l-7,y-3,l,y,l-12,y+3);
     line(x+9,y+2,l,y,'#ffefbf',1)
   }
 }else if(kick||a==='j2'||a==='j3'||a==='j4'||a==='air'){
   // 翻掌上撩，破风下劈，回环踢的两击各自扫过不同高度。
   const upstroke=a==='wheel'||a==='j2';
   const arc=a==='j3'?[7,-23,88,-15,23,-10]:
     a==='j4'?[17,-2,63,-32,18,-51]:
     a==='dive'?[30,-34,58,7,23,26]:
     a==='wheel'?[15,-7,71,-25,24,-60]:
     a==='heel'?[8,-58,84,-23,21,-6]:
     a==='j2'?[14,-12,66,-33,22,-54]:
     a==='air'?[8,-57,63,-24,36,5]:[4,-61,81,-28,20,-6];
   const [sx,sy,cx,cy,ex,ey]=arc;
   for(let i=0;i<32;i++){
     let u=i/31,w=1-u,x=w*w*sx+2*w*u*cx+u*u*ex,y=w*w*sy+2*w*u*cy+u*u*ey;
     let width=1+Math.round(Math.sin(u*Math.PI)*(a==='j3'?6:9));
     rect(x-width*.32,y,width,3,red+'bc');rect(x+width*.6,y,3,2,'#fff5d7');
     if(i>6&&i<27)rect(x+width*.6+4,y+(upstroke?3:-3),1,2,trim)
   }
 }else{
 c.translate(4,Y);if(up)c.rotate(-1.04);
 poly(red+'ab',2,-20,size*.68,-14,size,2,size*.85,14,size*.6,18,size*.76,8,size*.6,-6);
 poly('#fff8d8',6,-15,size*.75,-8,size,2,size*.8,4,size*.64,-4);
 for(let j=0;j<5;j++)rect(size*(.5+j*.08),j*5-12,6,1,trim);
 }
 c.restore()
 }
 c.restore()
}
function glyph(str,x,y,col,sz=10){
 c.font='bold '+sz+'px "Microsoft YaHei",sans-serif';c.textAlign='center';c.lineWidth=2;c.strokeStyle='#101621';c.strokeText(str,x,y);c.fillStyle=col;c.fillText(str,x,y)
}
// 奥义场景在角色层后绘制，镜头停顿期间粒子仍按战斗时钟推进。
const skyColors=['#ff5341','#70ecff','#ff811f','#ac85ff'];
function skyStroke(points,color,w=1){
 c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.stroke()
}
function skyRing(x,y,r,h,col,w=1,angle=0){
 c.beginPath();c.ellipse(x,y,r,h,angle,0,rad);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function skySeal(x,y,r,rot,col,n){
 c.save();c.translate(x,y);c.rotate(rot);
 skyRing(0,0,r,r,col,1.5);skyRing(0,0,r*.84,r*.84,col+'92');
 for(let j=0;j<n;j++){
   c.rotate(rad/n);
   poly(col+'9c',-3,-r*.64,0,-r*1.16,3,-r*.64,0,-r*.28);
   skyStroke([-r*.26,-r*.48,0,-r*.78,r*.26,-r*.48],col,1);
   rect(-1,-r*.93,3,3,'#fff7d5')
 }
 c.restore()
}
function skyBolt(x,y,t,seed,w){
 const pts=[x+32*Math.sin(seed),45];
 for(let j=1;j<14;j++){
   let u=j/14,z=x+Math.sin(j*13.8+seed+Math.floor(t/3)*9)*24*(1-u*.7)+16*Math.cos(j*2+seed);
   const v=45+(y-45)*u;
   pts.push(z,v);
   if(j%4===2)skyStroke([z,v,z+32,v-8,z+19,v+9,z+65,v+28],'#ccb1ff',1.6)
 }
 pts.push(x,y);
 skyStroke(pts,'#7844ff50',w*6);skyStroke(pts,'#a573ffac',w*2.6);skyStroke(pts,'#faf5ff',w)
}
function drawHeavens(p,o,t){
 if(p.kind>=4)return legendSky(p,o,t);
 const k=finishers.indexOf(p.a),m=moves[p.a],col=skyColors[k],f=p.f-m[0],u=Math.min(1,p.f/m[0]);
 const [left,top,w,h]=p.skyBox||field(p,o),right=left+w,y=p.y,x=p.x;
 const age=p.skyAt===undefined?0:t-p.skyAt;
 const gain=f<=0?u:cap(1-(f-m[1]-6)/22,0,1);
 const mid=(left+right)/2,aim=p.skyAim??cap(o.x,left,right);
 c.save();c.globalAlpha=gain;
 if(display.effects){
   if(display.flash)rect(-10,0,660,370,['#1b030bd6','#021a34ce','#220709da','#0d0627de'][k]);
   const cx=cap(mid,100,540),cy=178;
   glow(cx,cy,142,col+'77');
   if(k===2&&p.aspect===1){
     c.save();c.translate(aim-116*p.d*(1-u),y-87);c.scale(p.d,1);c.rotate(.32);c.lineCap='round';
     glow(0,0,152,'#ff6816aa');
     poly('#8b211a',-180,-32,-65,-36,-42,-72,29,-61,63,-23,54,37,-31,66,-69,39,-187,33);
     for(let j=-2;j<=2;j++){
       const h=j*15;
       poly(j%2?'#ff8118':'#ffcf58',-65,h-12,-200+Math.sin(t*.13+j)*53,h-21,-133,h-2,-231,h+24,-61,h+7)
     }
     stroke60('#ffdf90',8,-68,-37,-85,35);
     stroke60('#f98b36',9,-80,-37,-97,34);
     for(let j=0;j<4;j++){
       const h=-49+j*26;
       stroke60('#712217',29,-40,h,27+17*Math.sin(j),h+2);
       stroke60('#ff8825',23,-40,h,27+17*Math.sin(j),h+2);
       stroke60('#fff4a3',6,28+17*Math.sin(j),h-4,28+17*Math.sin(j),h+4);
       stroke60('#ffe78a',5,-43,h-6,25+17*Math.sin(j),h-5)
     }
     stroke60('#702019',31,-39,39,-5,8,12,8);
     stroke60('#ffb749',23,-39,39,-5,8,12,8);c.restore()
   }else if(k===2&&p.aspect===2){
     for(let j=-4;j<=4;j++){
       const z=x+79*j,h=83+u*79+28*Math.cos(j*5);
       poly('#37202d',z-42,y,z-18,y-h,z+4,y-h-22,z+37,y);
       skyStroke([z-34,y,z+3,y-h*.38,z-13,y-h*.63,z+4,y-h-22],'#ff8227',5)
     }
   }else if(k===3&&p.aspect===1){
     c.save();c.translate(aim,148);skySeal(0,0,104,t*.024,'#83ecff',9);
     for(const side of [-1,1]){
       c.save();c.scale(side,1);
       poly('#254194',0,-57,43,-41,94,-71,57,-12,79,16,32,13,12,60,-1,69);
       skyStroke([18,-36,48,-79,42,-93,71,-111],'#9bffff',6);
       poly('#d6ffff',10,-5,50,-28,27,0);
       poly('#3cefff',0,-52,12,-26,0,-8);
       skyStroke([0,51,16,37,9,22,26,26,60,9],'#a2fcff',3);
       poly('#101a4d',0,48,14,39,8,53,0,56);
       skyStroke([0,62,22,40,49,45,73,27],'#65dcff',3);c.restore()
     }
     c.restore()
   }else if(k===3&&p.aspect===2){
     for(let j=-4;j<=4;j++){
       const h=y-73+j*31;
       skyStroke([x-90,h,aim-38,y-55+j*5,aim+23,y-48-j*5,x+610*p.d,y-65-j*28],j?'#c580ff':'#f5fcff',j?2:5)
     }
   }else if(k===0&&p.aspect===2){
     for(let j=-5;j<=5;j++){
       const Y=y-40+j*13;
       skyStroke([x,Y,x+p.d*705,Y-j*24],j?'#ba78efac':'#ffefbf',j?2:5);
       const xx=x+p.d*((t*11+Math.abs(j)*67)%640);
       poly('#f6d5ff',xx,Y,xx-p.d*45,Y-7,xx-p.d*24,Y)
     }
   }else if(k===1&&p.aspect===2){
     for(let j=0;j<12;j++){
       c.save();c.translate(aim,y-75);c.rotate(j*rad/12+t*.017);
       const r=170-u*49;
       poly('#65bff48a',-24,-r,0,-r-90,24,-r,0,-r+64);
       poly('#daffff',-23,-r,0,-r-90,0,-r+59);
       c.restore()
     }
     skyRing(aim,y-65,130,130,'#c5fcff',3)
   }else if(k===0){
     dot(cx,cy,69,'#ff6636');dot(cx-12,cy-7,66,'#290e23');
     skyRing(cx,cy,76,76,'#ffbf79',1.3);
     for(let j=0;j<12;j++)rect(cx-75,cy+18+j*4,150,2,'#220f24a5')
   }else if(k===1){
     skySeal(cx,cy,88+u*10,-t*.008,col,6);
     skySeal(cx,cy,49,t*.017,'#e4ffff',6)
   }else if(k===2){
     // 火焰中升起的猫面图腾。
     c.save();c.translate(cx,cy+18-12*u);c.scale(1.2,1.2);
     for(let d of [-1,1]){
       c.save();c.scale(d,1);
       poly('#f65c25',0,-32,30,-25,71,-61,60,-7,78,16,54,14,59,30,0,60);
       poly('#461326',0,-28,31,-20,64,-51,52,-6,69,9,50,10,51,25,0,56);
       poly('#ffc348',8,14,20,-1,54,-8,34,12);
       poly('#fffa99',10,12,28,0,43,-3,33,6);
       skyStroke([7,31,17,38,44,22],'#ffbd51',3);c.restore()
     }
     poly('#ffce60',0,-22,6,-7,0,6,-6,-7);poly('#ff8638',-6,21,6,21,0,28);c.restore()
   }else{
     skySeal(aim,156,64,t*.016,col,8);
     for(let j=0;j<3;j++)skyRing(aim,118+j*12,112-j*13,14,col+'ac',2,.08)
   }
   for(let j=0;j<46;j++){
     let xx=left+(j*37.1%w),yy=y-((j*89+t*(k===1?-1:2)+90000)%215);
     if(k===1){xx+=12*Math.sin(j+t*.03);rect(xx,yy,4,1,'#ecffff');rect(xx+1,yy-1,1,4,'#ecffff')}
     else rect(xx,yy,2,3+j%6,col)
   }
 }
 // 低特效模式保留攻击边界与蓄力信号。
 rect(left,y-3,w,3,col);rect(left,y-2,w,1,'#fff9de');
 for(let edge of [left,right])skyStroke([edge,y,edge,y-19,edge+5,y-24,edge,y-29,edge-5,y-24,edge,y-19],col,2)
 if(f<=0){
   skyRing(x,y-27,57-32*u,57-32*u,col,2);
   for(let j=0;j<16;j++){
     const a=rad*j/16+t*.07,r=84-53*u;
     skyStroke([x+Math.cos(a)*r,y-27+Math.sin(a)*r,x+Math.cos(a)*(r-12),y-27+Math.sin(a)*(r-12)],col,2)
   }
 }else if(display.effects){
   const v=Math.min(1,(age+3)/10);
   glow(aim,y-28,99,col+'bf');
   if(k===3&&p.aspect===2)for(let j=0;j<5;j++){
     const d=j%2?1:-1;cat({...p,x:aim+d*(33+j*37),y:y-21*j,d:-d,a:'j4',f:10},t,true)
   }
   if(k===3&&p.aspect===1)for(const j of [-1,1])skyBolt(aim+j*119,y,t,j+5,3);
   if(k===0&&p.aspect===1)for(let j=0;j<6;j++){
     const a=j*rad/6+t*.057;
     cat({...p,x:aim+Math.cos(a)*135,y:y-49+Math.sin(a)*72,d:Math.cos(a)>0?-1:1,a:'j4',f:10},t,true)
   }
   if(k===1&&p.aspect===1)for(let j=0;j<6;j++)skyRing(aim,y-24-j*21,168-j*9,29,col,3,Math.sin(t*.04+j)*.2);
   if(k===0){
     c.save();c.translate(x,y);c.scale(p.d,1);
     for(let j=0;j<5;j++){
       let z=(age+j*4)%20,L=410,dy=(j-2)*17;
       c.globalAlpha=gain*(1-z/26);
       c.beginPath();c.moveTo(0,-18+dy*.3);c.quadraticCurveTo(233,-86+dy-z*2,L,-28+dy);
       c.quadraticCurveTo(220,-44+dy-z*2,0,-18+dy*.3);c.fillStyle=j===2?'#fff3a1':'#ff4829b0';c.fill();
       skyStroke([6,-28+dy*.2,L,-31+dy-z],'#ffefb6',1.6)
     }
     c.restore()
   }else if(k===1){
     for(let j=0;j<22;j++){
       const xx=left+w*(j+.5)/22,h=(55+75*Math.abs(Math.sin(j*17)))*v,lean=15*Math.cos(j);
       poly('#3fc8fc88',xx-16,y,xx+lean,y-h,xx+14,y);
       poly('#dbffffd9',xx-13,y,xx+lean,y-h,xx-5,y-22);
       skyStroke([xx-14,y,xx+lean,y-h,xx+12,y-7],'#95faff',1.2)
     }
     for(let j=0;j<4;j++)skyRing(x,y-28-j*15,w*.48,13+j*3,'#caffffbb',2,.07*Math.sin(t*.1+j))
   }else if(k===2){
     for(let j=0;j<24;j++){
       const xx=left+(j+.5)*w/24,high=(58+74*Math.abs(Math.sin(j*11+age*.13)))*v;
       for(let layer=0;layer<3;layer++){
         let h=high*(1-layer*.32),r=23-layer*6,dir=Math.sign(xx-x);
         poly(['#ec3027bb','#ff8c23dd','#fff7a8'][layer],xx-r,y,xx-6,y-h*.44,xx+dir*21,y-h,xx+dir*18,y-h*.32,xx+r,y)
       }
     }
     skyRing(x,y-3,w*.5,18,'#ffdb7b',3)
   }else{
     if(p.aspect===1){
       skyStroke([aim,209,aim-14,229,aim+13,233,aim,y],'#9affff',6);
       skyStroke([aim,209,aim-14,229,aim+13,233,aim,y],'#ffffff',2)
     }else{
       if(w>110)for(let j=1;j<=4;j++)skyBolt(left+w*j/5,y,t,j*4,2);
       skyBolt(aim,y,t,22,6)
     }
     skyRing(aim,y-3,65,11,'#f3c6ff',3)
   }
 }
 c.restore()
}
function roninPanel(p,t){
 const title=crimsonNames[p.kind],ult=p.a===finishers[p.kind],form=ult?(title?p.aspect:p.bladeForm):p.school,age=ult?p.f:t-p.drawAt;
 if(!display.effects||!display.flash||display.quality<2||(!ult&&(!p.awake||p.drawAt==null))||age<0||age>=(ult?33:21))return;
 const dark=form===2,col=p.kind===2?(dark?'#ff8153':'#ffe77a'):p.kind===3?(dark?'#d7a2ff':'#7bffff'):p.kind===0?(dark?'#d9afff':'#ff9470'):p.kind===1?(dark?'#beedff':'#80ffed'):p.kind===9?(dark?'#fff2af':'#ffaa3b'):p.kind===7?(dark?'#b9beff':'#91ffff'):p.kind===8?(dark?'#dda7ff':'#c0ff7e'):p.kind===4?(dark?'#ffa9ef':'#ff597d'):p.kind===6?(dark?'#ffdf79':'#ff8148'):dark?'#ffc557':form?'#77ffdc':'#cadbfe',w=ult?308:227,h=ult?71:48;
 const x=p.i?632-w:8,y=ult?48:46;
 const u=cap(age/6,0,1),fade=cap(((ult?33:21)-age)/6,0,1);
 c.save();c.translate(x-(1-u)**2*140*(p.i?-1:1),y);c.globalAlpha=fade;
 poly('#0b121e',-2,h+5,27,-4,w+5,-4,w-23,h+4);
 c.beginPath();c.moveTo(0,h);c.lineTo(29,0);c.lineTo(w,0);c.lineTo(w-27,h);c.closePath();c.clip();
 rect(0,0,w,h,p.kind===2?'#79251c':p.kind===3?(dark?'#462455':'#164375'):p.kind===0?(dark?'#311753':'#782521'):p.kind===1?'#11465c':p.kind===9?(dark?'#233454':'#8e2417'):p.kind===7?'#143b65':p.kind===8?(dark?'#390d5f':'#153e31'):p.kind===4?'#580d36':p.kind===6?'#522b17':dark?'#491f20':'#10304a');
 for(let j=0;j<22;j++){
  const y=(j*29)%h;
  skyStroke([0,y+28,w,y-19],j%5?'#fffcdf32':col,j%5?.6:1.4)
 }
 dot(w*.23,h*.5,h*.65,col);
 c.save();c.translate(w*.24,h*.46);c.scale((ult?3.45:2.35)+.016*age,(ult?3.45:2.35)+.016*age);
 if(p.kind<4||p.kind===8||p.kind===9)face60(p.kind,col,'attack',t,6);
 else celActor({...p,x:0,y:title?48:41,d:1,a:'',awake:form?20:0,school:form,veil:0,stun:0,hold:false,walk:0,down:0,wasHit:0,ground:true,dash:0},t,false,false);
 c.restore();
 poly('#071123ea',w*.36,h,w*.47,0,w,0,w,h);
 for(let j=0;j<4;j++)skyStroke([w*.34+4*j,h,w*.45+4*j,0],col,1);
 c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font='bold 10px sans-serif';
 c.fillText(ult?'奥  义   /   '+(title?title[0]:'無  明  斎'):'觉  醒   /   流  派',w*.68,h*.25);
 c.font='italic 900 '+(ult?25:19)+'px serif';c.fillStyle='#fff7d7';
 c.fillText(title?(ult?(form?crimsonUlt[p.kind][form]:moves[p.a][6]):title[form]):ult?(dark?'一剑断空':form?'千影归一':'一刀两断'):(dark?'断空流':'无影流'),w*.66,h*.63);
 skyStroke([0,h-2,w,h-2],col,3);c.restore()
}
function skyBanner(p){
 if((p.kind===5||crimsonNames[p.kind])&&display.effects&&display.flash&&display.quality>=2)return;
 const k=finishers.indexOf(p.a),col=skyColors[k],m=moves[p.a],f=p.f-m[0];
 if(f>m[1]+12)return;
 if(k===6&&f>=0)return;
 const x=p.i?465:175;
 c.save();c.translate(x,143);c.globalAlpha=Math.min(1,p.f/5,(m[1]+13-f)/8);
 poly('#070e1bef',-108,-22,110,-22,89,-12,104,-9,84,18,-111,18,-94,6,-116,2);
 skyStroke([-108,-22,110,-22,85,-18],col,1.5);skyStroke([-111,18,84,18,102,10],col,1);
 skySeal(-76,-2,13,p.f*.06,col,6);
 glyph('奥 义',-40,2,col,11);glyph(crimsonNames[k]&&p.boost?crimsonUlt[k][p.aspect||1]:k===5&&p.boost?(p.bladeForm===2?'一剑断空':'千影归一'):m[6],29,6,'#ffefd0',22);c.restore()
}

let cameraX=0,lastScene=null,lastTick=-1;
function render(g,debug,shake){
 let t=g.t;c=C;const hd=display.quality||2;if(canvas.width!==640*hd){canvas.width=640*hd;canvas.height=360*hd}c.setTransform(hd,0,0,hd,0,0);c.imageSmoothingEnabled=true;c.save();
 if(g.drop){drawCollapse(g,shake);c.restore();return}
 if(shake&&g.shake>1){
   rect(0,0,640,360,'#0d1722');
   const amplitude=finishers.some(a=>g.p.some(p=>p.a===a))?g.shake:Math.min(5,g.shake);
   c.translate(Math.round(amplitude*Math.sin(t*3)),Math.round(amplitude*.45*Math.cos(t*2)))
 }
 if(lastScene!==g||lastTick>t){cameraX=0;lastScene=g}
 if(t!==lastTick)cameraX+=((320-(g.p[0].x+g.p[1].x)/2)*.1-cameraX)*.16;
 lastTick=t;
 const pan=display.depth?Math.round(cameraX):0;
 const ultimate=display.effects&&display.flash&&g.effects.some(e=>e.type==='ultimate'&&e.n>10);
 const dim=()=>{if(ultimate)rect(-30,-20,710,410,'#07132072')};
 if(!g.stage){c.save();c.translate(18,0);c.scale(604/640,1)}
 if(g.stage){backdrop(g);dim();c.save();c.translate(320,220);c.scale(g.cam.z,g.cam.z);c.translate(-g.cam.x,-g.cam.y);platforms(g)}else if(g.king){imperialHall(t,g.king.phase);dim()}else if(display.wash){inkStage(g,t,pan);dim()}else{
 c.drawImage(scene,-6+Math.round(pan*.18),0,652,360);
 c.drawImage(forest,-15+Math.round(pan*.45),0,670,360);
 c.drawImage(bridge,0,0);
 dim();
 if(display.effects){
 for(let i=0;i<46;i++){
 let x=(i*153+50+t*(.12+i%4*.065))%660-10,y=(i*i*34.4+t*(.15+i%3*.075))%320;
 if(i%4===0){glow(x,y,5,'#ffd76f69');rect(x,y,1,1,'#fffdb2')}
 else {let w=2+2*Math.sin(i+t*.08);rect(x,y,w,1.5,'#ed693c');rect(x+w,y-1,2,1,'#bd3436')}
 }
 for(let i=0;i<30;i++)rect(296+Math.sin(t*.021+i*67)*28,251+i%23,5+Math.sin(i+t*.01)*4,1,'#ffe49677');
 }
 if(!g.flat)c.drawImage(platform,0,0);
 }
 if(g.events){
  for(let e of g.events){
    if(e.kind===3&&!e.echo){rect(e.x-24,e.y-2,48,2,'#c6b9ff');if(e.wait<7)line(e.x,82,e.x,e.y,'#ddcbff',3)}
    if(e.arc){
      const y=e.y-4;
      c.strokeStyle='#d1acff';c.beginPath();c.ellipse(e.x,y,e.radius,5,0,0,rad);c.stroke();
      if(e.wait<=6)for(let j=0;j<12;j++)line(e.x+(j%2)*8,y-j*14,e.x+(1-j%2)*8,y-j*14-14,'#d6ccff',3);
      continue
    }
    cat({...actor(e.p.i,e.kind,e.x),d:e.dir,y:e.y,a:'j1',f:Math.max(1,10-e.wait)},t,true)
  }
  for(let p of g.p){
    if(p.a==='duo')cat({...p,kind:p.bench.kind,x:p.x-p.d*34,a:'snow'},t);
    if(p.wallTime)for(let j=0;j<4;j++)line(p.x+p.d*(27+j*3),p.y,p.x+p.d*(25+j*3),p.y-62,'#9aeaff99',2);
    if(p.mark){
      glyph('雷',p.x,p.y-88,'#d7b8ff',12);
      rect(p.x-13,p.y-85,26,3,'#181832');rect(p.x-13,p.y-85,26*Math.min(1,p.mark/300),2,'#adfaff')
    }
    if(p.awake)burstRing(p.x,p.y-27,37,.45,false)
  }
 }
 if(g.slow&&display.effects){
   const p=g.slowOwner,x=p.x,y=p.y-31,r=39+g.slow*3;
   const tint=g.reversal?'#ff90aa':'#76ffe7';
   rect(-640,-400,g.width+1280,1200,'#070c2590');
   skyRing(x,y,r,r,tint,1.5);
   for(let i=0;i<48;i++){
     const a=i*rad/48,dx=Math.cos(a),dy=Math.sin(a),h=i%4?4:12;
     line(x+dx*r,y+dy*r,x+dx*(r-h),y+dy*(r-h),tint,i%4?1:2);
     if(i%3===0)line(x+dx*(r+18+i),y+dy*(r+18+i),x+dx*400,y+dy*400,tint+'47',1)
   }
   const a=-1.57+(12-g.slow)*.18;
   line(x,y,x+r*Math.cos(a),y+r*Math.sin(a),'#fffddd',2)
 }
 for(const e of g.fields){
  if(e.heroField==='rift')drawRift(e);
  if(e.heroField==='fault'&&!display.effects)ironFault(e)
 }
 for(const p of g.p)if(p.a.startsWith('scroll'))drawSchool(p);
 for(const p of g.p)if(finishers.includes(p.a))drawHeavens(p,g.p[1-p.i],t);
 InkFX.begin(g);
 ComicFX.draw(g,'back',c);
 const order=g.king?.lock||g.p[0].a&&!g.p[1].a?[g.p[1],g.p[0]]:g.p;
 for(let p of order){
 let y=310;if(!g.flat)for(let [l,r,h,,active] of (g.tiles||pads))if(active!==false&&p.x>=l&&p.x<=r&&p.y<=h)y=Math.min(y,h);
 dot(p.x,y+1,18,'#070b179a',3);
 if(display.effects)for(const v of p.trail.slice().reverse()){
   if(!v.echo&&v.t%2||v.echo&&v.t<3)continue;
   c.save();
   if(v.echo){
    c.globalAlpha=v.t/13;
    const tone=scar[p.kind]||'#ffe6ae';
    if(Math.abs(v.x-p.x)>6)for(let j of [0,1,2]){
     const h=18+j*10;
     stroke60(tone,1.6-j*.4,v.x,v.y-h,(v.x+p.x)/2,(v.y+p.y)/2-h+Math.sin(t*.2+j)*5,p.x,p.y-h)
    }
   }
   cat({...p,...v},t,true,g.p[0].kind===g.p[1].kind&&p.i===1);c.restore()
  }
 if(p.phaseTime&&display.effects){
   c.save();c.globalAlpha=.28;
   for(let j=1;j<4;j++)cat({...p,x:p.x-p.d*j*10,y:p.y+Math.sin(t*.14+j)*4},t,true);
   c.restore()
 }
 c.save();if(p.phaseTime)c.globalAlpha=.56;
 cat(p.strike>7&&!p.a&&!p.stun?{...p,a:'j3',f:moveOf(p.kind,'j3')[0]+1}:p,t,false,g.p[0].kind===g.p[1].kind&&p.i===1);c.restore();
 if(p.strike&&display.effects){
   c.save();c.globalAlpha=p.strike/14;c.translate(p.x,p.y-32);c.scale(p.d,1);
   for(const sign of [-1,1]){
     const path=[-8,sign*36,38,0,98,-sign*47];
     skyStroke(path,'#ff3777aa',10);skyStroke(path,'#fff8ec',2)
   }
   glow(38,0,35,'#ff8ab6bb');c.restore()
 }
 drawManualState(p,t);drawStatus(p,t);
 if(p.rime||p.thaw||p.shards)rimeGlyph(p,t);
 let x=p.x,Y=p.y-67;
 if(!p.crown&&!p.enemy&&!p.a&&!p.stun&&!p.down&&p.life&&p.y>130){let k=p.i?'#88ffff':'#ff845c';poly(k,x-4,Y,x+4,Y,x,Y+4);glyph(p.i?g.mode===1?'CPU':!g.mode&&g.dummy!==2?'木人':'2P':'1P',x,Y-2,k,8)}
 if(p.broken&&!p.a){for(let j=0;j<3;j++){
   const z=t*.17+j*rad/3;rect(p.x+Math.cos(z)*14-5,p.y-59+Math.sin(z)*4,4,2,'#ffdc7e')
 }}
 if(p.inv&&display.effects){c.strokeStyle='#fff8cf';c.beginPath();c.ellipse(p.x,p.y-27,23,31,0,0,rad);c.stroke()}
 if(p.hold||p.block){c.strokeStyle='#70e4f5';c.lineWidth=1.5;c.beginPath();c.arc(p.x,p.y-27,28,p.d>0?-1.2:1.94,p.d>0?1.2:4.34);c.stroke()}
 if(debug){rect(...g.hurt(p),'#52efbc66');let b=g.box(p);if(b)rect(...b,'#f44336b0')}
 }
 if(display.effects){
 for(const e of g.fields){
   if(e.heroField){legendField(e,t);continue}
   if(e.n){drawSecret(e);continue}
   if(e.target){
     const {x,y}=e.target,r=31-e.age;
     skySeal(x,y-30,r,g.t*.15,'#ffda69',6);
     skyStroke([x+9,y-49,x-7,y-27,x+6,y-32,x-9,y-12],'#fff7b2',3)
   }else{
     c.save();c.globalAlpha=Math.min(1,(91-e.age)/14);
     for(let i=-22;i<=22;i++){
       const x=e.x+e.r*i/22,y=e.y,h=8+10*Math.sin(i*4+g.t*.24);
       glow(x,y-4,19,'#ff48184a');
       poly('#ff7928cc',x-8,y,x+4,y-10-h,x+7,y);
       line(x-5,y,x+6,y-3,'#ffdc79',2);
       rect(x,y-(e.age+i*17+500)%38,2,3,'#ffbc55')
     }
     c.restore()
   }
 }
 for(const p of g.p)if(p.ice){
   for(let i=-2;i<=2;i++){
     const x=p.x+i*10,y=p.y,h=68-12*Math.abs(i);
     poly('#89edff86',x-9,y,x-11,y-26,x+i*4,y-h,x+10,y-24,x+7,y);
     line(x-11,y-26,x+i*4,y-h,'#eaffff',2)
   }
 }
 }
 InkFX.end();
 for(let s of g.shots){
 InkFX.projectile(g,s);
 if(s.mode){rangeArt(s,t,debug);continue}
 let d=Math.sign(s.v),col=scar[s.source];
 if(display.effects&&s.trail?.length){
   c.save();const path=[s.x,s.y,...s.trail.flat()];skyStroke(path,col+'38',10);skyStroke(path,col,2);
   s.trail.forEach(([x,y],i)=>{for(let j of [-1,1])rect(x,y+j*(3+i*Math.sin(i+t)),2,2,col)});c.restore()
 }
 c.save();c.translate(s.x,s.y);c.scale(d,1);c.rotate(Math.atan2(s.vy,Math.abs(s.v)));
 if(s.ox!=null&&display.effects)flightArt(s,t,col);
 boltArt(s,t,col);glow(-5,0,27,col+'cc');
 if(s.source>=4){
   if(s.source===7){
     snowStar(0,0,s.blizzard?19:11,t*.21);
     if(s.blizzard)for(const d of [-1,1])iceSpear(-16,d*9,4,26,1.57+d*.18);
     c.rotate(Math.atan2(s.y-(s.trail?.[0]?.[1]??s.y),Math.abs(s.v)));
     poly('#dfedff',-22,-6,15,0,-22,6,-12,0);poly(col,-20,5,15,0,-10,0)
   }else if(s.source===9){
     const r=monkRadius(s);mudra(0,0,r/29,s.lane===1?.12:1.24);skyRing(0,0,r,r,col,2);
     for(let j=0;j<10;j++)dot(r*Math.cos(j*rad/10+t*.15),r*Math.sin(j*rad/10+t*.15),3,'#ffec96')
   }else if(s.source===4){blossomDisc(s,t)}
   else if(s.source===5){poly(col,-12,-21,6,-6,9,0,6,6,-12,21,1,0);skyStroke([-9,-17,6,0,-9,17],'#fff',2)}
   else if(s.source===6){c.rotate(t*.42);for(let j=0;j<5;j++){c.rotate(rad/5);poly('#ffcd73',0,-8,9,-15,5,-4)}poly('#552325',-11,-6,1,-11,10,-4,8,8,-5,10);skyStroke([-9,-6,1,-2,-2,4,6,8],col,3)}
   else for(let j=-1;j<=1;j++)poly(j?col:'#fff',-20,j*5-2,12,j*3,-20,j*5+2)
 }else if(s.source===1){
   c.rotate(t*.28);
   for(let i=0;i<4;i++){
     c.rotate(Math.PI/2);
     poly('#77dfea',0,-3,9,-15,7,-6,16,1,6,0,0,5);
     line(2,-2,9,-13,'#e6ffff',2)
   }
   dot(0,0,4,'#fffbe0')
 }else if(s.source===2){
   for(let i=4;i>=0;i--)dot(-i*6,Math.sin(t+i*2)*2,8-i,i>1?'#ff5026ad':'#ffae21');
   dot(0,0,5,'#ffffcf')
 }else if(s.source===3){
   for(let i=0;i<7;i++)line(-i*7,Math.sin(i*4+t)*5,-i*7-7,Math.sin((i+1)*4+t)*5,'#cab0ff',2);
   poly('#ac7afc',-12,0,-3,-8,10,0,-3,8);poly('#fffbd3',-6,0,-2,-4,6,0,-2,4)
 }else if(s.ox!=null){
   poly('#131b27',-39,-8,-9,-6,0,-9,15,0,2,1,-4,7,-36,10,-18,0);
   skyStroke([-34,8,-9,1,2,-5,12,0],col,2);dot(1,-4,1.8,'#ffefaf')
 }else{
 const tail=Math.min(64,s.age*9);
 for(let j=-2;j<=2;j++){
   let y=j*3.2;
   line(-tail*(.82+.16*Math.cos(t*.66+j)),y,-7,y,col+'ad',1);
   if(j%2===0)rect(-tail*.48,y,16,1,'#ffffd4')
 }
 poly(col,-27,-12,-1,-7,9,0,-1,7,-27,12,-13,2,-tail,0,-13,-2);
 poly('#fffadd',-19,-8,1,-4,8,0,1,4,-19,8,-8,1,-tail*.8,0,-8,-1);
 }
 c.restore();
 if(debug)rect(s.x-8,s.y-5,16,10,'#ffa55c77');
 }
 ComicFX.draw(g,'front',c);
 for(let e of g.effects){
 if(!display.effects&&e.type!=='break'&&e.type!=='parry'&&e.type!=='guard')continue;
 let f=1-e.n/e.max,x=e.x,y=e.y;
 c.save();c.globalAlpha=Math.min(1,1.8*(1-f));
 if(ComicFX.owns(e)){
   if(e.txt){
    const guard=e.type==='guard'||e.type==='parry',broken=e.txt==='破防';
    const tint=broken?'#ffdb78':e.element?statesInfo[e.element][1]:guard?'#8df6ff':e.finishing?'#ffad5a':'#ffe59f';
    glyph(e.txt,cap(x+e.d*12,32,g.width-32),y-22-f*28,tint,broken||e.finishing?16:12)
   }
   c.restore();continue
 }
 InkFX.event(e,f);
 if(e.rank&&display.effects&&e.rangeLane==null&&!pixelImpact(e,f))hitFlare(e,f);
 if(e.type==='wallBurst'){
   for(let i=-5;i<=5;i++)line(x,y,x+e.d*(1+f*55)*(1-Math.abs(i)*.1),y+i*(4+9*f),'#ffe396')
   glyph(e.txt,x+e.d*56,y-39-f*20,'#fff2a6',13)
 }else if(e.type==='decoy'){
   c.translate(x,y-22-12*Math.sin(f*3.14));c.rotate(f*e.d*1.7);
   rect(-8,-20,16,40,ink);rect(-6,-18,12,36,'#906039');rect(-4,-18,3,36,'#dba963');
   for(let j of [-11,8])rect(-8,j,16,4,'#ffe8b4');
   for(let j=0;j<14;j++){let a=j*2.4;rect(Math.cos(a)*f*47,Math.sin(a)*f*38,7,4,j%2?'#c1eed9':'#65b89c')}
 }else if(e.type==='break'){
   if(display.effects&&f<.7)burstRing(x,y,16+f*45,1-f,true);
   glyph('破防',cap(x+e.d*17,25,615),y-34-f*18,'#ffdb78',16)
 }else if(e.type==='ultimate'){
   if(finishers.some(a=>moves[a][6]===e.txt)){
     const col=skyColors[e.color],z=Math.sqrt(f);
     for(let j=0;j<24;j++){
       const a=j*2.4,r=18+z*(57+j%6*15),u=Math.cos(a),v=Math.sin(a);
       skyStroke([x+u*r*.64,y+v*r*.64,x+u*r,y+v*r],j%3?col:'#fffbd2',2)
     }
     skyRing(x,y,12+z*84,12+z*84,col,2);
     if(e.color===1)skySeal(x,y,23+z*36,f*1.4,'#fffaff',6);
     if(e.color===0)for(let d of [-1,1])poly('#fff5cc',x-83,y-74*d,x+6,y-6,x+89,y+78*d,x-4,y+6)
   }else glyph(e.txt,320,144,'#ffeaa8',28)
 }
 else if(e.slamFloor)floor659(e,f);
 else if(e.type==='dust'||e.type==='dash'){
 for(let j=0;j<7;j++)rect(x-e.d*j*6*f,y-j*2,6,2,'#fff4c6ac')
 }else{
 let guard=['parry','guard'].includes(e.type);
 if(guard&&display.effects){
   for(let i=0;i<(e.type==='parry'?2:1);i++){
     c.strokeStyle=i?'#ffedb5':'#9fffff';c.lineWidth=2;
     c.beginPath();c.arc(x,y,10+f*36+i*8,0,rad);c.stroke()
   }
 }
 if(e.type==='tickDamage'){
   const tint=statesInfo[e.color][1];
   const u=cap(x+(e.color==='burning'?23:-23),28,612);
   glyph(statesInfo[e.color][0]+e.txt,u,y-10-26*f,tint,11)
 }else{
 const tint=e.element?statesInfo[e.element][1]:guard?'#8df6ff':e.finishing?'#ffad5a':'#ffe59f';
 if(display.effects&&!guard&&f<.55&&(e.element||e.finishing||e.type==='heavy')){
   c.save();c.translate(x,y);c.scale(e.d,1);
   const r=Math.sqrt(f+.01)*(e.finishing?105:68);
   c.globalAlpha*=1-f/.55;
   glow(0,0,36,tint+'5a');
   skyRing(0,0,r*.58,r,tint,2);
   for(let i=0;i<9;i++){
     const a=i*2.4+f*.55,U=Math.cos(a),V=Math.sin(a),b=r*(.9+i%3*.36);
     poly(i%2?tint:'#fff9d8',U*b,V*b,U*b*.55-V*2,V*b*.55+U*2,U*b*.29,V*b*.29,U*b*.55+V*2,V*b*.55-U*2)
   }
   if(e.finishing)skyStroke([-r,r*.52,0,0,r*1.35,-r*.7],'#fff9e2',3);
   c.restore()
 }
 if(display.effects&&e.rangeLane==null&&f<.56)for(let j=0;j<13;j++){
 let a=j*2.4,h=(14+f*(j%3?29:87)),u=Math.cos(a),v=Math.sin(a);
 line(x+u*h*f,y+v*h*f,x+u*h,y+v*h,j%2?'#fffbd9':tint,j%3?1:2)
 }
 glyph(e.txt,cap(x+e.d*12,32,g.width-32),y-18-f*28,tint,e.finishing?16:12)
 }
 }
 c.restore()
 }
 if(g.run)g.paintWorld();
 if(g.stage){foreground(g);c.restore()}else {if(!g.king)boundaryWalls(g);c.restore()}
 if(g.king){c.save();c.translate(-132,0)}
  if(!g.p.some(h=>h.a==='thunder'||h.a==='blaze'))for(const p of g.p.filter(o=>!o.crown&&!o.enemy))resourceGauge(p,g.rows)
 if(g.king)c.restore();
 for(const p of g.p)if(finishers.includes(p.a))skyBanner(p);
 for(const p of g.p)if(p.kind===5||crimsonNames[p.kind])roninPanel(p,t);
 if(!debug&&!g.king?.lock){drawPracticeLink(g,0);if(g.mode===2)drawPracticeLink(g,1)}
 if(debug&&!g.mode)drawFlowPanel(g);
 c.restore()
}

// Training overlay in screen space, after world camera restoration.
function drawPracticeLink(g,i=0){
 if(window.paintPad)return;
 const p=g.p[i],o=g.p[1-i],step=p.phase3?2:p.phase2?1:0;
 if(g.intro||g.end||g.finalCut||g.p.some(h=>finishers.includes(h.a))||(g.mode!==2&&!step&&!p.a&&!p.show&&!p.stun))return;
 const flow=g.timeline(p),frozen=g.freeze||g.slow;
 const title=p.stun?'受击 '+p.stun+'F':p.a?activeMove(p)?.[6]||'':step?'可续'+(step===1?'二式':'三式'):p.show?'收势':'待机';
 const link=g.canNineLink(p),ready=p.shotLink&&p.cancel;
 const tint=frozen?'#ffc580':link||ready?'#88efd6':'#eee2bb';
 const hint=frozen?'停帧 · 请稍候':p.stun?(p.ultLock?'奥义锁定':p.power===100?'可爆气':p.beans&&!p.escapeCD?'可替身':'受控中'):link?'可接普攻'+(g.canDashLink(p)&&!p.dc&&p.qi>=dashPrice(p)&&!p.states.root&&(p.ground||!p.airDash)?' / 冲刺':''):ready&&!p.cd?'远招命中 · 可接技能':p.a?flow.phase:'即时输入';
 c.save();c.setTransform(canvas.width/640,0,0,canvas.height/360,0,0);
 c.translate(i?428:8,307);c.scale(.74,.78);c.translate(-182,-134);c.textAlign='center';c.textBaseline='middle';
  c.shadowColor='#14231dcc';c.shadowBlur=3;c.shadowOffsetY=1;
  c.font='bold 11px sans-serif';c.fillStyle='#fff4d4';c.fillText((i?'2P ':'1P ')+title,241,144,108);
  c.fillStyle=tint;c.fillText(hint,375,144,145);
  c.shadowBlur=2;c.font='9px sans-serif';c.fillStyle='#e5eee8';
  c.fillText('连击 '+(p.show?p.combo:0),231,158,72);
  c.fillText('伤害 '+(p.show?p.sum:0),318,158,72);
  c.fillText('对手硬直 '+o.stun+' F',405,158,100);
  c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;
 if(flow.total){
   const w=276/flow.total;
   for(const [l,h,col] of [[0,flow.start,'#e8b65f'],[flow.start,flow.last,'#f6765e'],[flow.last,flow.total,'#5986a6']])rect(182+l*w,169,(h-l)*w,2,col);
   rect(182+Math.min(p.f,flow.total)*w-1,167,2,5,'#ffffff')
 }
 c.restore()
}
function drawFlowPanel(g){
 c.save();c.textAlign='left';c.textBaseline='middle';
 const p=g.p[0],o=g.p[1],t=g.timeline(p);
 const ready=t.chase&&(!p.a||p.a==='dive')&&p.ground&&o.floorUsed&&o.stun&&!o.inv&&Math.abs(o.x-p.x)<128;
 const open=[];
 if(g.canNineLink(p))open.push('普攻');
 if(p.shotLink&&p.cancel&&!p.cd)open.push('技能');
 if(ready)open.push('普攻追挑');
 if(p.kind===5&&p.hit&&p.cancel&&p.ground&&p.meter&&p.qi>=20&&!p.dc&&o.stun&&Math.abs(p.x-o.x)<=134&&['j1','j2','j3','j4','art5','second'].includes(p.a))open.push('↑冲刺');
 if(g.canJumpLink(p))open.push('跳跃');
 if(g.canDashLink(p)&&!p.dc&&p.qi>=20&&(p.ground||!p.airDash)&&!p.states.root)open.push('冲刺');
 if(p.a==='air3'&&p.cancel&&p.qi>=15&&!o.floorUsed)open.push('↑普攻弹地');
 if(links.includes(p.a)&&(p.hit||p.f>t.last))open.push('普攻');
 if(p.a==='lift'&&p.cancel&&!o.ground&&o.stun)open.push('空追');
 const name=p.a?activeMove(p)[6]:t.phase;
 const write=(s,x,y,color,font='bold 11px sans-serif')=>{c.font=font;c.fillStyle=color;c.fillText(s,x,y,278)};
 c.fillStyle='#0a1422ed';c.fillRect(163,42,314,66);
 c.fillStyle='#d5a558';c.fillRect(163,42,3,66);
 write('行云流水  /  '+name+'    '+(t.total?t.phase+'  '+p.f+' / '+t.total+' F':''),175,55,'#fff1ce');
 const x=175,w=288;
 c.fillStyle='#344355';c.fillRect(x,66,w,5);
 if(t.total){
  for(const [from,to,col] of [[0,t.start,'#f1c069'],[t.start,t.last,'#fe6a52'],[t.last,t.total,'#6996bb']]){
   c.fillStyle=col;c.fillRect(x+w*from/t.total,66,w*(to-from)/t.total,5)
  }
  c.fillStyle='white';c.fillRect(x+w*Math.min(1,p.f/t.total)-1,63,2,11)
 }
 write(g.freeze?'停顿中  ·  恢复后再按键':(ready?'追挑 '+t.chase:'取消 '+(t.window||0))+'F   '+(open.join(' · ')||'—'),175,82,'#91eed3');
 write((g.freeze?'停顿 '+g.freeze+'F':'即时输入')+'     连击 '+o.chain+'    伤害 '+o.damage+'    硬直 '+o.stun+'F',175,98,'#c4d6ed','10px sans-serif');
 c.restore()
}

// 动画只读战斗帧，顿帧和逐帧训练时不会漂移。
const schoolColors=['#55ffce','#ff82c5','#ffb44d','#b890ff','#799fff','#ff592b','#80ecff','#ffe28e'];
function drawSchool(p){
 const n=p.scroll, color=schoolColors[n], m=activeMove(p);
 if(n!==1&&n!==4)return drawGrandArt(p,n,m,color);
 const age=p.f-m[0], charge=Math.min(1,p.f/m[0]);
 const fade=Math.max(0,1-Math.max(0,age-m[1])/m[2]);
 const range=m[5], t=p.f*.17, x=n===4?p.sealX:p.x, y=n===4?310:p.y;
 c.save();c.translate(x,y);c.scale(p.d,1);
 if(n===4){
   skyRing(0,-2,range,8,color,2);
   line(-range,0,-range,-240,color+'70');
   line(range,0,range,-240,color+'70')
 }
 if(!display.effects){c.restore();return}
 c.globalAlpha=fade;
 c.globalCompositeOperation='lighter';
 const beam=(a,b,d,e,w)=>{
   line(a,b,d,e,color+'55',w*3);
   line(a,b,d,e,color,w);
   line(a,b,d,e,'#fffbea',1)
 };
 const cy=n===5?-9:-31;
 glow(0,cy,60*charge,color+'70');
 skySeal(0,cy,(12+charge*17)*fade,t,color,6+n%3);
 if(age<=0){
   for(let j=0;j<12;j++){
     let angle=j*rad/12+t,r=72-44*charge;
     beam(Math.cos(angle)*r,cy+Math.sin(angle)*r,Math.cos(angle)*(r+8),cy+Math.sin(angle)*(r+8),1)
   }
   c.restore();return
 }
 const spread=Math.min(1,.65+age*.13);
 if(n===0){
   for(let j=0;j<5;j++)skyRing(0,-30,range*spread,11+j*3,color+'aa',2,.45*Math.sin(t+j))
 }else if(n===1){
   for(let j=-2;j<=2;j++)strokeArc(4,-33,range*.52,-32+j*24*Math.sin(t),range,-30,color,2);
   skySeal(range,-30,21*fade,-t,color,5)
 }else if(n===2||n===5||n===6){
   const count=n===5?22:10;
   for(let j=0;j<count;j++){
     const u=(j+.5)/count,dx=range*(n===5?2*u-1:u);
     const h=(n===6?144:n===2?86:32)*(.7+.28*Math.sin(j*7+t))*spread*fade;
     const tip=dx+(n===6?-12:8);
     poly(color+'ad',dx-10,0,tip,-h,dx+9,0);
     beam(dx,0,tip,-h,2);
     if(n===5)glow(dx,-9,24,'#ff401570')
   }
 }else if(n===3){
   for(let j=0;j<7;j++)beam((p.originX-p.x)*p.d-16,-60+8*j,range,-46+j*6,2);
   beam(-range,-3,range,-69,5)
 }else if(n===4){
   skySeal(0,-209,44,-t,color,8);
   for(let j=-1;j<=1;j++){
     let last=0;
     for(let i=1;i<=14;i++){
       const next=j*16+11*Math.sin(i*77+j+t*4);
       beam(last,-225+15*i,next,-210+15*i,j?2:5);last=next
     }
   }
   glow(0,-20,90,color+'bb')
 }else{
   for(let j=0;j<4;j++){
     c.beginPath();c.ellipse(0,-26,range*spread-j*5,52-j*4,-.12,-1.42,1.33);
     c.strokeStyle=j===0?'#fffde0':color+'95';c.lineWidth=j===1?6:2;c.stroke()
   }
 }
 for(let j=0;j<25;j++){
   const angle=j*2.4,dist=(age+3)*(1+j%6);
   const dx=Math.cos(angle)*dist,dy=cy+Math.sin(angle)*dist*.65;
   line(dx,dy,dx*1.16,dy+(dy-cy)*.16,color,1+j%2)
 }
 c.restore()
}

// 所有几何以出招者为原点，复用觉醒后的实际攻击距离。
function drawGrandArt(p,n,m,color){
 if(!display.effects)return;
 const age=p.f-m[0],r=m[5],t=p.f*.27;
 const fade=1-cap((age-m[1])/m[2],0,1);
 c.save();c.translate(p.x,p.y);c.scale(p.d,1);
 c.globalAlpha=fade;
 const bright='#fffde3';
 function edge(points,width){
   skyStroke(points,color+'35',width*3);
   skyStroke(points,color,width);
   skyStroke(points,bright,Math.max(1,width*.32))
 }
 function shard(x,y,dx,dy,w,tint){
   const size=Math.hypot(dx,dy)||1;
   const a=x+dx*.39,b=y+dy*.39,u=-dy*w/size,v=dx*w/size;
   poly(tint,x,y,a+u,b+v,x+dx,y+dy,a-u,b-v);
   poly('#10183999',x,y,a-u,b-v,x+dx,y+dy);
   line(a+u,b+v,x+dx,y+dy,bright,1.6)
 }
 if(age<=0){
   const f=p.f/m[0];
   skySeal(0,-32,46-24*f,t,color,8);
   for(let i=0;i<12;i++){
     const a=i*rad/12+t,d=98-70*f;
     shard(Math.cos(a)*d,-32+Math.sin(a)*d,-18*Math.cos(a),-18*Math.sin(a),2,color)
   }
   if(n===2||n===5)line(n===5?-r:0,-2,r,-2,color,2);
   c.restore();return
 }
 const lift=fade*(.87+.13*Math.sin(age*.42));
 if(n===0){
   // 两片反向旋转的风墙，中间留出角色轮廓。
   for(const sign of [-1,1]){
     c.save();c.scale(sign,1);
     for(let j=0;j<7;j++){
       const points=[];
       for(let k=0;k<=24;k++){
         const a=k/24,h=a*(99+j*3),w=35+90*a;
         points.push(39+w*Math.sin(a*5.3+t+j*.82),-h)
       }
       edge(points,j%3===0?4:1.4)
     }
     skyRing(0,-7,r,13,color,3);
     for(let i=0;i<10;i++){
       const a=t+i*.64;
       shard(85+71*Math.cos(a),-59+50*Math.sin(a),-18*Math.sin(a),13*Math.cos(a),4,'#baff9a')
     }
     c.restore()
   }
 }else if(n===2){
   for(let i=0;i<9;i++){
     const local=age-6*Math.floor(i/3);
     if(local<=0)continue;
     const x=(i+.15)*r/9,h=(59+49*(i%3)/2)*Math.min(1,local*.65)*Math.max(.05,1-Math.max(0,local-6)/8);
     skyStroke([x-10,0,x,5,x+5,1,x+15,6],'#ffc875',2);
     poly('#513742',x-9,3,x-5,-h*.55,x+10,-h*.83,x+21,-h,x+28,-h*.7,x+23,1);
     poly('#ae6340',x-9,3,x+8,-h*.6,x+21,-h,x+12,-h*.22);
     skyStroke([x+21,-h,x+28,-h*.7,x+16,-h*.43,x+20,-h*.31,x+9,1],'#ffd38c',2);
     shard(x+6,3,13,-h*.86,8,'#ffca55');
     edge([x-8,0,x+7,-h*.36,x+11,-h*.65],2);
     for(let j=0;j<3;j++)shard(x+j*5,-h-5-(age*3+j*17)%42,6,-8,4,color)
   }
   edge([0,-2,r,-3],5)
 }else if(n===3){
   const start=(p.originX-p.x)*p.d;
   for(let i=1;i<=4;i++){
     c.save();c.globalAlpha*=.19;
     c.translate(start*i/5,-1);
     c.scale(p.d,1);c.translate(-p.x,-p.y);
     cat({...p,a:'rush',f:5},p.f,true);
     c.restore()
   }
   for(let j=0;j<8;j++){
     const h=-6-j*8;
     edge([start-12,h,0,h-10*Math.sin(t+j),r,h*.7-12],j%3===0?3:1)
   }
   edge([-r,-74,4,-28,r,0],4);edge([-r,0,4,-28,r,-74],3)
 }else if(n===5){
   for(const sign of [-1,1]){
     c.save();c.scale(sign,1);
     for(let i=0;i<24;i++){
       if(i>age*24/14)continue;const x=i*r/24,h=(18+38*Math.pow(Math.sin(i*1.7+t),2))*lift;
       const lean=9+6*Math.cos(i+t);
       const curl=12*Math.sin(i+t);
       c.beginPath();c.moveTo(x-14,3);
       c.bezierCurveTo(x-20,-h*.55,x+curl,-h*.48,x+lean,-h);
       c.bezierCurveTo(x+curl,-h*.5,x+22,-h*.54,x+14,3);
       const fire=c.createLinearGradient(0,-h,0,3);
       fire.addColorStop(0,'#ed1f0b66');fire.addColorStop(.6,'#ff4b11ee');fire.addColorStop(1,'#ffe561');
       c.fillStyle=fire;c.fill();
       skyStroke([x,-5,x+curl*.45,-h*.38,x+lean*.5,-h*.69],'#ffda69',2);
       shard(x,-1,lean,-h*.72,8,'#ff9c20');
       glow(x,-5,30,'#ff5c1577');
       rect(x+8,-(age*4+i*27)%90,2,4,'#ffd370')
     }
     edge([0,-2,r,-2],5);c.restore()
   }
 }else if(n===6){
   for(let j=0;j<3;j++){
     for(let i=0;i<9;i++){
       const u=age-j*5;if(u<1||u>10)continue;
       const a=.09+i*.162,h=Math.min(1,.75+u*.15)*Math.min(1,(11-u)/6);
       const x=Math.sin(a)*r*h,y=-Math.cos(a)*196*h;
       for(let q=3;q<9;q++){
         const u=q/10;
         for(const side of [-1,1])line(x*u,y*u-9,x*(u+.08)+side*y*.044,y*(u+.08)-9-side*x*.044,bright,1.3)
       }
       shard(j*9,-14,x-j*9,y+10,7-j*2,['#338cdb','#68dafa','#dcffff'][j]);
     }
   }
   for(let i=0;i<8;i++)skySeal(r*(i+.5)/9,-34-(i*47+age*2)%149,6,t+i,color,6)
 }else{
   const reach=moonX(Math.min(32,age))*r/314;
   c.save();c.translate(reach,-3);c.scale(age>16?-1:1,1);
   glow(0,-40,58,color+'65');
   for(let j=0;j<3;j++){
     const points=[];
     for(let k=0;k<=48;k++){
       const a=k/48;
       points.push(-105*a,-39+30*Math.sin(a*3+t*.4)+j*6)
     }
     edge(points,4-j)
   }
   const x=0;
   c.beginPath();c.moveTo(x-62,-106);
   c.quadraticCurveTo(x+92,-44,x-58,13);
   c.quadraticCurveTo(x+35,-41,x-62,-106);
   c.fillStyle='#ffe19bec';c.fill();c.strokeStyle=bright;c.stroke();
   for(let i=0;i<12;i++)skySeal(-i*9,-43+32*Math.sin(i*17+t),i%3+1,t,color,4);
   c.restore()
 }
 if(p.impact){
   const x=(p.impact.x-p.x)*p.d,y=p.impact.y-p.y;
   const tick=p.f-p.impact.f;
   glow(x,y,52,color+'99');
   for(let i=0;i<18;i++){
     const a=i*2.4,d=(12+i%6*9)+tick*2;
     shard(x+Math.cos(a)*d,y+Math.sin(a)*d,Math.cos(a)*21,Math.sin(a)*21,2,bright)
   }
 }
 c.restore()
}

function drawManualState(p,t){
 const n=p.ice||p.phaseTime||p.iron||p.mirror||p.restore;
 if(!n)return;
 const {x,y}=p;
 const color=p.ice?'#a3efff':p.phaseTime?(p.perfect?'#94ffec':'#d4b6ff'):p.iron?'#ffd17e':p.mirror?'#ffa7bb':'#89ffca';
 const title=p.ice?'凝霜':p.phaseTime?(p.perfect?'虚化 ↑':'虚化'):p.iron?'霸体':p.mirror?'镜返':'归元';
 if(display.effects&&!p.ice){
   if(p.iron){
     for(let j=0;j<6;j++){
       const a=t*.045+j*rad/6,X=x+32*Math.cos(a),Y=y-29+10*Math.sin(a);
       poly('#ffb13b44',X-6,Y-16,X,Y-21,X+6,Y-16,X+5,Y+10,X,Y+17,X-5,Y+10);
       skyStroke([X-6,Y-16,X,Y-21,X+6,Y-16],color,1.6)
     }
     skyRing(x,y,36,8,color,1.6)
   }else if(p.mirror){
     skySeal(x,y-28,37,t*.08,color,8);skyRing(x,y-28,30,30,'#ffe2ed',1.3)
   }else if(p.phaseTime){
     for(let j=0;j<4;j++){
       const a=t*.12+j*rad/4;
       skyStroke([x+28*Math.sin(a),y-4,x+35*Math.sin(a-1),y-31,x+24*Math.sin(a-2),y-60],color,1.5)
     }
   }else for(let j of [-1,1]){
     const X=x+j*n*.8,Y=y-28-24*Math.sin(n/12);
     glow(X,Y,19,'#6bffac99');dot(X,Y,4,color,4)
   }
 }
 const X=cap(x,38,602),Y=Math.max(24,y-91);
 rect(X-34,Y-10,68,15,'#081420dc');
 glyph(title+(p.restore&&!p.ice?'':' '+(Math.ceil(n/6)/10).toFixed(1)+'s'),X,Y+1,color,10)
}

function drawSecret(e){
 const {x,y,age,n,d}=e,t=age*.12;
 c.save();c.translate(x,y-30);
 if(n===12){
   c.scale(d,1);glow(0,0,29,'#ff485988');
   for(let j=-1;j<=1;j++)skyStroke([-47,j*9,0,j*4,12,0],'#ffb38d',2);
   skySeal(0,0,16,t,'#ff5164',4);glyph('封',0,4,'#fff4df',12)
 }else if(n===13){
   skyRing(0,0,60,29,'#ffd7e366',1);
   for(let j=0;j<e.blades;j++){
     const a=t+rad*j/e.blades,X=60*Math.cos(a),Y=29*Math.sin(a);
     glow(X,Y,19,'#ff9fc988');
     c.save();c.translate(X,Y);c.rotate(a);
     poly('#ffd3df',-8,-15,6,-3,1,14,-2,1,-15,4);
     skyStroke([-8,-15,6,-3,1,14],'#fffbea',1.5);c.restore()
   }
 }else if(n===14){
   c.translate(0,28);skyRing(0,0,114,14,'#6be8ff',1.5);
   skyRing(0,0,56,9,'#fff8dc',2);
   for(let j=0;j<5;j++){
     const pts=[];
     for(let i=0;i<24;i++){
       const r=110-i*4,a=t+j*rad/5+i*.1;
       pts.push(r*Math.cos(a),r*.18*Math.sin(a)-i*.9)
     }
     skyStroke(pts,j%2?'#77fbff':'#428cff',2)
   }
   glow(0,-9,18+age*.25,'#49ccff66')
 }else{
   c.globalAlpha=1-age/18;
   for(let j=-3;j<=3;j++)skyStroke([0,j*7,(e.end-x)*.5,j*4,e.end-x,j*6],'#e1bdff',1.6);
   skySeal(0,0,22+age,t,'#b88cff',6);skySeal(e.end-x,0,35-age,-t,'#fff2d2',6)
 }
 c.restore()
}

// 状态条独立于粒子选项，关闭特效后仍可判读剩余时间。
function drawStatus(p,t){
 const symbols={gust:'风',stone:'甲',fleet:'疾',scorch:'缓',poison:'毒',wind:'≋',cold:'❄',burning:'♨',bleeding:'♦',weak:'◇',root:'⌖',shock:'ϟ',seal:'×',pull:'◎',ambush:'✦',daze:'☆'};
 c.save();
 Object.entries(p.states).forEach(([id,v],i)=>{
   const [label,color]=statesInfo[id],x=(p.i?588:52)+(p.i?-1:1)*(i%4)*65,y=86+Math.floor(i/4)*19;
   rect(x-31,y-10,62,16,'#081422e6');rect(x-31,y-10,2,16,color);
   rect(x-30,y+5,60*v.time/v.total,1.5,color);
   glyph(symbols[id],x-21,y+2,color,12);
   glyph(v.petals?'樱×'+v.petals:v.layers?'毒×'+v.layers:id==='cold'&&p.rime?'霜×'+p.rime:label,x-3,y+2,color,10);
   glyph((Math.ceil(v.time/6)/10).toFixed(1),x+19,y+2,'#fff7e5',9);
   if(!display.effects)return;
   const X=p.x,Y=p.y;
   if(id==='poison'){for(let j=0;j<8;j++)skyRing(X+16*Math.cos(j*4+t*.06),Y-(j*7+t)%52,3,3,color,1)}else if(id==='burning'||id==='bleeding'){
     for(let j=0;j<8;j++){
       const f=((t+13*j)%32)/32,u=X+18*Math.sin(j*7+t*.12);
       if(id==='burning'){
         const h=Y-3-f*52;
         glow(u,h,9,'#ff561450');
         poly(color,u-4,h,u+3,h,u+6*Math.sin(t+j),h-12*(1-f))
       }else line(u,Y-47+f*45,u-4,Y-41+f*45,color,1.6)
     }
   }else if(id==='wind'||id==='cold'||id==='pull'){
     for(let j=0;j<3;j++){
       const pts=[];
       for(let u=0;u<15;u++){
         const angle=t*.085+j*2+u*.18;
         pts.push(X+Math.cos(angle)*(25+j*3),Y-4-j*6+Math.sin(angle)*5-u*.5)
       }
       skyStroke(pts,color,1.4);
       if(id==='cold')glyph('❄',pts[0],pts[1]-9,color,11)
     }
   }else if(id==='seal'||id==='root'){
     skySeal(X,Y-30,26,t*.035,color,6);glyph(id==='seal'?'封':'缚',X,Y-25,color,15)
   }else if(id==='shock'||id==='weak'){
     for(let j of [-1,1])skyStroke([X+j*18,Y-60,X+j*(23+4*Math.sin(t)),Y-35,X+j*13,Y-39,X+j*22,Y-9],color,2)
   }else if(id==='daze'){
     for(let j=0;j<3;j++)glyph('✦',X+20*Math.cos(t*.1+j*2.1),Y-56+5*Math.sin(t*.1+j*2.1),color,13)
   }else{
     skyRing(X,Y-2,24,5,color,1.6);
     for(let j=0;j<7;j++)rect(X+21*Math.sin(t*.08+j),Y-(t+j*7)%21,2,3,color)
   }
 });
 c.restore()
}

// 新猫侠的短兵、长刀、折扇、锁镰和拳法按实际出手帧绘制。
for(const h of roster.slice(4)){scar.push(h.color);skyColors.push(h.color)}
function legendHead(k,alt,blink){
 const h=roster[k],fur=h.fur,col=alt?'#ffbe66':h.color;
 poly(ink,-14,4,-13,-14,-4,-8,4,-8,14,-14,14,4,9,12,-7,12);
 poly(fur,-12,5,-11,-11,-4,-6,6,-6,12,-11,12,5,8,10,-6,10);
 for(const d of [-1,1])poly(col,10*d,-9,6*d,-5,10*d,-3);
 if(k===4||k===7||k===8){
   poly(h.hair,-14,7,-12,-6,-5,-10,5,-9,11,-5,4,-3,2,1,-2,-4,-6,2,-8,11,-12,14);
   for(let j=0;j<4;j++)dot(-9+Math.cos(j*1.57)*3,-5+Math.sin(j*1.57)*3,2,col);
   dot(-9,-5,1.4,'#ffe58a')
 }
 for(const x of [-1,8]){
   line(x-2,0,x+3,-1,ink,2);
   rect(x-1,1,4,blink?1:4,ink);if(!blink){rect(x,1,2,3,col);rect(x,1,1,1,'#fff')}
 }
 poly('#b06b75',2,5,6,5,4,7);line(-3,6,-12,5,'#dfd7cb');line(9,6,15,5,'#dfd7cb');
 if(k===5){
   poly('#432819',-22,0,-1,-15,22,0,1,3);
   poly('#ac7745',-21,-1,-2,-14,20,-1);
   for(let j=-4;j<=4;j++)line(-2,-13,j*5,0,'#e5bd72',1);
   line(-22,0,22,0,'#392331',2);line(5,8,19,6,'#94bf58',1.5)
 }
 if(k===6){
   poly('#422634',-17,9,-13,-7,-4,-12,8,-10,16,-3,12,0,-4,-3,-11,10);
   for(const d of [-1,1])poly('#ffca60',0,-2,17*d,-18,10*d,-4);
   poly('#ae352a',-5,4,4,7,13,4,8,12,-3,10);
   for(let i=0;i<3;i++)rect(i*3,7,1,4,ink)
 }
 if(k===8)poly('#211735',-10,3,4,6,14,3,10,11,-6,12);
 if(k===9){for(let j=-1;j<=1;j++)poly('#884021',j*4-2,-6,j*4+2,-6,j*4,-1);dot(3,-3,1.6,'#fef48c')}
}
function legendBody(p,t,ghost,alt){
 const k=p.kind,h=roster[k],col=alt?'#ffbd68':h.color,a=p.a||'',m=activeMove(p),f=m?p.f-m[0]:0;
 const index=/^j[1-5]$/.test(a)?+a[1]-1:a==='second'?2:a==='extra'?4:1;
 const hit=m?Math.max(0,1-Math.abs(f-2)/(f<2?m[0]+2:9)):0;
 const t0=t*h.tempo,run=p.walk||p.dash,step=run?Math.sin(t0*2.8)*11:0;
 const pose=h.angles[index],swing=pose+(index%2?1:-1)*cap(f,-6,6)*.14;
 const cast=skillMotion(p,m),beat=strikePose(p,m);
 const lean=cast?cast.x:beat?beat.x:p.stun?-8:p.hold?-4:run?6:hit*h.lean;
 c.save();c.translate(p.x,p.y);c.scale(p.d,1);
 if(ghost)c.globalAlpha*=.33;
 if(p.veil)c.globalAlpha*=.48;
 if(p.down){c.translate(17,-7);c.rotate(-1.52)}
 if(!p.ground&&a==='dive')c.rotate(.3);
 if(p.awake&&display.effects){for(let j=0;j<7;j++){
   const a=t*.06+j*rad/7;glyph(['✿','斬','鬼','❄','毒','禅'][k-4],Math.cos(a)*37,-31+Math.sin(a)*28,col,10)
 }glow(0,-27,59,col+'88');skySeal(0,-27,33,t*.08,col,9)}
 if(display.effects&&p.f===4&&p.charge&&a===openers[k])skyRing(0,-27,33-p.charge*.5,33-p.charge*.5,col,2);
 regalia(k,t,lean,-41+(beat?.y||0),beat?.q||0);
 if(!ghost){branchArt(p,m);strikeTrail(p,m,beat);skillArt(p,m,cast)}
 const Y=-22+(cast?cast.y:0)+(beat?beat.y:0)+(run?Math.abs(step)*.25:Math.sin(t0)*1.5)+hit*2;
 // 尾巴从腰后起弧。
 for(const [width,color] of [[6,ink],[3,h.fur]]){
   c.beginPath();c.moveTo(-5,Y);c.bezierCurveTo(-22,Y+15,-35,Y+7,-29,Y-6+5*Math.sin(t0));c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 for(const d of [-1,1]){
   const q=cast?.q||beat?.q||0,lift=cast?Math.max(0,-cast.y):beat?Math.max(0,-beat.y):0;
   const x=d*(h.width+step+q*(k===6?9:5))+q*(k===5?6:0),y=p.ground?-3-lift*(d<0?1.4:.45):-9+d*5;
   line(0,Y,x,y,ink,8);line(x-2,y,x+6,y,h.cloth,5);line(x,y-6,x+3,y-6,col,2)
 }
 c.translate(lean,Y);if(cast)c.rotate((cast.x*.012-cast.wind*.08));if(beat)c.rotate(beat.q*beat.a*.23);
 const w=h.width;
 if([4,7,8].includes(k)){
   poly(h.hair,-8,-31,-3,-23,-16,3,-36-run*9,9+Math.sin(t0)*5,-28,0,-42,-4,-18,-12);
   if(k===8)poly(col,-10,-34,-33,-38,-51,-25,-29,-31,-15,-24)
 }
 poly(h.cloth,-w,-17,w,-16,w-3,-3,w+6,10,0,6,-w-7,11,-w+2,-3);
 poly(col,-w,-16,-w+4,-18,w,0,w-3,1);line(w,-16,-4,0,'#fbe5bf',2);
 line(-w,-3,w,-3,col,4);rect(-3,-5,6,5,'#ffdb85');
 if(k===6)for(let j=0;j<4;j++){rect(-18,-19+j*6,34,5,'#422534');rect(-17,-19+j*6,32,1.6,col)}
 if(k===9)for(let j=-5;j<=5;j++)dot(j*2.6,-10-j*j*.4,2.7,'#72392a');
 if(k===5||k===4)poly(col,-2,-15,-40,-14+step*.3,-49,-20,-22,-19,-8,-21);
 c.save();c.translate(0,-23);c.rotate(lean*.023);legendHead(k,alt,t%210<4||p.stun>0);c.restore();
 if(p.flash&&display.flash)glow(0,-12,29,'#fffbdcaf');
 for(const d of [-1,1]){
   const lead=beat&&(k===4||k===9)&&index%2?-1:1;
   const extend=beat?beat.q*(d===lead?1:k===4||index===4&&k===9?.8:0):0;
   const x=cast?d*(13+cast.q*(k===9?24:12))-cast.wind*12:beat?(d<0?-14:12)+extend*(d<0?30:0)+extend*[12,8,7,13,6,24][k-4]-beat.w*7:d<0?-14+hit*10:14+hit*(k===9?24:9);
   const y=cast?-10+d*cast.q*10*Math.sin(cast.rot)-cast.wind*13:beat?-9+d*6+extend*beat.a*12-beat.w*(k===6?29:10):-10+d*5+Math.sin(t0)*2-hit*8;
   line(d*w*.7,-14,x,y,ink,9);line(d*w*.7,-14,x,y,h.cloth,6);
   dot(x,y,k===9?6:3,h.fur);
   if(d<0&&k!==4||k===9)continue;
   c.save();c.translate(x,y);
   const rest=h.rest+.07*Math.sin(t0)+(d<0?2:0);
   const blend=m?Math.min(1,p.f/Math.max(1,m[0]),Math.max(0,1-(f-m[1])/m[2])):0;
   const angle=cast?rest+(cast.rot*d-(k===7?1.1:0)-rest)*cast.q-cast.wind*1.3:beat?rest+((d<0?-beat.a:beat.a)-(k===7?1.15:0)-rest)*blend:rest+(swing+(d<0?1.14:0)-rest)*blend;
   c.rotate(angle);
   if(k===7){
     for(let i=-4;i<=4;i++){
       c.rotate(.23);poly(i%2?'#c8fcff':'#4e9fc9',0,0,27,-4,28,4);
       line(0,0,27,3,'#294264',1)
     }
   }else if(k===8){
     const len=beat?14+beat.q*(m[5]-46):hit*(a==='second'?89:40)+19;
     for(let j=0;j<len;j+=5)skyRing(j,Math.sin(j*.15)*2,3,1.5,'#d5c5f5',1);
     poly('#fff2fa',len-4,-8,len+9,-11,len+19,8,len+4,0,len,9)
   }else{
     const L=k===4?26:k===5?52:59,b=k===6?7:3;
     line(-9,0,7,0,ink,5);line(4,-6,4,6,'#dca953',3);
     poly(k===5&&!m?'#223950':'#fff6df',6,-b,L,-b,L+7,-b-4,L,b*.4,6,b);
     line(7,-b,L,-b,col,2)
   }
   c.restore()
 }
 if(a!=='lift'&&a!=='low'&&!beat&&!(cast&&[4,5].includes(k)&&cast.stage<3)&&display.effects&&m&&f>=-1&&f<=m[1]+5&&a!=='shot'&&!a.startsWith('scroll')&&!finishers.includes(a)){
   c.globalAlpha*=cap(1-(f-m[1])/6,0,1);
   const r=cap(m[5],36,140);
   if(k===9){skyRing(33,-9,12+hit*23,11+hit*20,col,3);glow(36,-10,27,col+'aa')}
   else for(let j=0;j<(k===4?2:1);j++){
     const path=[];
     for(let l=0;l<26;l++){
       const ang=(l/25-0.5)*2.45+pose;
       path.push(Math.cos(ang)*r,-10+(j?-1:1)*Math.sin(ang)*r*.68)
     }
     skyStroke(path,col+'49',12);skyStroke(path,col,4);skyStroke(path,'#fffde5',1.5)
   }
 }
 c.restore()
}
function mutedResourceColor(color){
 if(!/^#[\da-f]{6}$/i.test(color))return color;
 const n=parseInt(color.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,[br,bg,bb]=[72,91,79];
 return '#'+[r,g,b].map((v,i)=>Math.round(v*.58+[br,bg,bb][i]*.42).toString(16).padStart(2,'0')).join('')
}
function resourcePlate(x,y,w){
 rect(x-w/2,y-12,w,16,'#d7e2d28c');
 rect(x-w/2,y-12,w,1,'#fff6dd70')
}
function resourceLabel(text,x,y,color){
 c.save();c.shadowColor='#24372c66';c.shadowBlur=2;c.shadowOffsetY=1;
 c.font='bold 10px KaiTi, STKaiti, "Songti SC", serif';c.textAlign='center';c.lineWidth=2.2;c.lineJoin='round';c.strokeStyle='#f5f0dc9c';c.strokeText(text,x,y);c.fillStyle=mutedResourceColor(color);c.fillText(text,x,y);c.restore()
}
function resourcePip(x,y,color){
 const lit=!!color;poly(lit?mutedResourceColor(color):'#65736a70',x,y-4,x+5,y-9,x+10,y-4,x+5,y+1);
 if(lit){c.strokeStyle='#fff4d866';c.lineWidth=.7;c.beginPath();c.moveTo(x,y-4);c.lineTo(x+5,y-9);c.lineTo(x+10,y-4);c.stroke()}
}
function resourceGauge(p,team){
 const x=p.i?433:207,y=team?122:108;
 if(p.kind>=4){legendGauge(p,x,y);return}
 const s=p.kind===1,col=p.kind===0?'#ff9368':p.kind===1?'#a5efff':p.kind===2?'#ff9960':'#98f4ff';
 if(p.kind<2){
  resourcePlate(x,y,104);resourceLabel(s?'雪意':'墨羽',x-28,y,col);
  for(let j=0;j<(s?2:3);j++)resourcePip(x+j*14,y,j<(s?p.snow:p.meter)?col:null);
  return
 }
 const fire=p.kind===2;resourcePlate(x,y,108);resourceLabel(fire?'炉心':'雷印',x-30,y,col);
 for(let j=0;j<3;j++)resourcePip(x+j*14,y,j<p.meter?col:null);
 if(fire&&p.armor)glyph('护',x+47,y,'#ffdf98',9);
 if(fire&&p.a==='palm'&&!p.nine?.row&&p.f===4){
  rect(x-54,y+6,108,14,'#d7e2d278');
  rect(x-52,y+8,104*p.charge/35,10,p.charge>=20?'#b85c39':'#9a684c');
  rect(x+7,y+7,2,12,'#fff2ac');glyph(p.charge>=20?'松手破防':'蓄力 '+p.charge,x-15,y+17,'#fff9bf',9)
 }
}
function legendGauge(p,x,y){
 const h=roster[p.kind];
  resourcePlate(x,y,114);
 const txt=p.kind===9?(p.stance?'柔 · 六印':'刚 · 六印'):p.kind===5&&p.a==='art5'&&p.f===4&&p.charge>=18&&p.charge<=26?'松手！':p.kind===5&&p.awake?(p.school===2?'断空流':'无影流'):p.kind===4&&p.awake?(p.school===2?'千刃':'妖姬'):p.kind===4&&p.fury?'暴走':p.charge&&p.f===4&&p.a===openers[p.kind]?'蓄力 '+Math.round(p.charge/45*100)+'%':p.stance?(p.kind===6?'守势':'柔劲'):h.resource;
  resourceLabel(txt,x-24,y,h.color);
 if(p.kind===5&&p.a==='art5'&&p.f===4){
    rect(x-56,y+5,112,12,'#d7e2d278');
    rect(x-52,y+10,104,3,'#71807870');rect(x-52+104*18/45,y+9,104*9/45,5,'#e7c76f');
   if(p.bladeForm===2)rect(x-52+104*27/45,y+10,104*18/45,3,'#ff7546');
   rect(x-52+104*p.charge/45,y+7,2,9,'#fff')
 }
 if(p.kind===6){
    rect(x-57,y+4,114,13,'#d7e2d278');
    resourceLabel(p.forge?'重铸 '+(p.forge/60).toFixed(1):p.awake?(p.school===2?'明王':'鬼神'):p.stance?'守势':'攻势',x-25,y+14,'#8c6240');
   for(let i=0;i<3;i++){
     const u=x+6+16*i;
      poly(i<p.plates?'#d8a95e':'#65736a70',u,y+6,u+12,y+6,u+10,y+13,u+5,y+15,u,y+12)
   }
 }
 if(p.kind===9){
    for(let i=0;i<6;i++)dot(x+5+i*8,y-4,3.3,i<p.meter?p.meter===6?'#eee0a5':mutedResourceColor('#ffbc43'):'#65736a70');
   return
 }
  for(let i=0;i<3;i++)resourcePip(x+9+i*15,y,i<p.meter?h.color:null)
}
function legendField(e,t){
 if(e.storm){
   const {x,y,r,h,age:a,wait:w,heroField:key}=e;
   const q=cap(a/w,0,1);
   c.save();
   if(key==='groundVolt'){
     const pts=[];
     for(let j=0;j<10;j++)pts.push(x-j*6*e.d,y-10+Math.sin(j*28+a)*9);
     ribbon57(pts,'#6357ef',8);ribbon57(pts,'#b3ffff',2.5);
     glow(x,y-14,21,'#67edffb0')
   }else{
     skyRing(x,y-3,r,9,key==='magma'?'#ff772a':'#5866f9',2,0);
     if(key==='magma'){
       for(let j=-3;j<=3;j++){
         const dx=x+j*r*.26,H=h*(a<w?.24*q:1)*(.77+.2*Math.sin(j*36+t));
         poly('#bb3424',dx-10,y,dx+j*4,y-H,dx+10,y);
         poly('#ffc041',dx-5,y,dx-2,y-H*.77,dx+6,y)
       }
     }else{
       const pts=[];for(let j=0;j<=12;j++)pts.push(x+Math.sin(j*71+t)*12,y-h*q*j/12);
       ribbon57(pts,'#5347bc',9);ribbon57(pts,'#afffff',3);
       glow(x,y-13,29,'#72eeff99')
     }
   }
   c.restore();return
 }
 if(e.moon){
   const {x,y,r,age:a,wait:w}=e;
   c.save();
   if(e.moon==='shadow'||e.moon==='shadowBurst'){
     c.globalAlpha*=e.moon==='shadow'?.52:.75;
     cat({...e.p,nine:null,kind:0,x,y,d:e.d,a:'j3',f:7},t,true);
     skyRing(x,y-3,28,6,'#876bff',2,0);
     if(e.moon==='shadowBurst'){
       const R=Math.min(1,a/w)*r;
       for(let j=0;j<8;j++){
         const z=j*Math.PI/4+.04*a;
         line(x,y-34,x+Math.cos(z)*R,y-34+Math.sin(z)*R*.65,'#aa93ff',4);
         line(x,y-35,x+Math.cos(z)*R,y-35+Math.sin(z)*R*.65,'#fff1ff',1)
       }
     }
   }else{
     const mirror=e.moon==='mirrorSilk',v=Math.min(1,a/w);
     if(mirror){c.globalAlpha*=.75;cat({...e.p,nine:null,kind:1,x,y,d:e.d,a:'j2',f:8},t,true)}
     for(let i=0;i<3;i++)skyRing(x,y-5-i*3,r*(.65+.16*i),8+i*3,a<w?'#6ea9ce':'#caffff',2,0);
     for(let i=-2;i<=2;i++){
       const h=(mirror?75:45)*v;
       ribbon57([x-r,y-4,x+i*r*.33,y-h-i*6,x+r,y-4],i%2?'#56c5ed':'#eeffff',1.6)
     }
   }
   c.restore();return
 }
 if(e.mist){
   const {x,y,r,age:a,wait:w}=e;
   if(e.needle){
     line(x-21*e.d,y-e.dy*1.8,x,y,'#762595',4);
     line(x-17*e.d,y-e.dy*1.4,x,y,'#d5ff83',1.6);return
   }
   if(e.zone){
     const ice=e.kind===7;
     for(let i=0;i<3;i++)skyRing(x,y-3,r*(.74+i*.12),8+i*4,ice?'#7ddfff':'#a74fe1',2,0);
     for(let i=0;i<16;i++){
       const px=x+r*.95*Math.sin(i*47+t*.012),h=(i*17+a)%44;
       if(ice)iceSpear(px,y,5,h,.08*Math.sin(i));
       else{glow(px,y-h,18,'#a454ff55');line(px,y-h,px+2,y-h-3,'#dfff82',1)}
     }
     return
   }
   if(e.heroField==='hail'){iceSpear(x,y-145+Math.min(1,a/w)*145,14,66,.04);snowStar(x,y-5,17,t*.07);return}
   if(e.clone||e.heroField==='shade'){
     c.save();c.globalAlpha*=.58;
     cat({...e.p,nine:null,kind:8,x,y,d:e.d,a:'j3',f:Math.min(14,a+5)},t,true);c.restore();
     if(!e.clone)return
   }
 }
 if(e.heroField==='fault')return ironFault(e);
 if(['echoPalm','quakePalm'].includes(e.heroField))return palmMark(e);
 if(e.heroField==='rift')return;
 const col=scar[e.kind];
 if(e.heroField==='phantom'){
   cat({...e.p,kind:4,x:e.x,y:e.y,d:e.d,a:'j3',f:Math.min(14,5+e.age)},t,true);
   skyRing(e.x,e.y-10,e.r,9,'#ff659888',1);
   if(e.age>=e.wait-2)ribbon57([e.x-e.r,e.y-12,e.x,e.y-51,e.x+e.r,e.y-19],'#fa2767',2)
 }
 else if(e.heroField==='frostwall'){
   for(let j=-2;j<=2;j++)iceSpear(e.x+j*13,e.y,11,(83-13*Math.abs(j))*Math.min(1,e.age/e.wait),j*.095);
   snowStar(e.x,e.y-36,15,t*.05)
 }else{
   skyRing(e.x,e.y,e.r,10,col,2);for(let j=0;j<15;j++)glow(e.x+Math.sin(j*6.7+t*.03)*60,e.y-10-(j*7+t)%42,22,'#a65aff44')
 }
}
function legendSky(p,o,t){
 const k=p.kind,m=moves[p.a],f=p.f-m[0],q=cap(p.f/m[0],0,1),col=scar[k];
 const [left,top,width,height]=p.skyBox||field(p,o);
 const x=p.skyAim??cap(o.x,left,left+width),y=o.y-36;
 c.save();
 if(display.flash)rect(-512,-512,Math.max(1664,left+width+1024),1300,k===5?'#0a1217e0':'#070418de');
 rect(left,top,width,height,col+'18');line(left,p.y-1,left+width,p.y-1,col,2);
 for(const edge of [left,left+width])line(edge,top,edge,top+height,col,2);
 if(f>=0&&f<m[1])skyStroke([p.x,p.y-30,x,y],col+'88',9);
 if(!display.effects){skyRing(x,y,46,46,col,2);c.restore();return}
 c.globalAlpha=cap((m[1]+m[2]-f)/19,0,1);
 const pulse=Math.sin(p.f*.13);
 glow(x,y,165,col+'44');
 if(f<0)skySeal(p.x,p.y-38,55-22*q,t*.032,col,12);
 const slice=(a,r,w)=>{
   c.save();c.translate(x,y);c.rotate(a);
   poly(col+'64',-r,0,0,-w*3,r,0,0,w*3);
   poly('#fffeeb',-r,0,0,-w,r,0,0,w);c.restore()
 };
 if(k===4){
   if(p.aspect===2){
     skySeal(x,y,120+q*45,t*.063,'#ff97e2',12);
     for(let i=0;i<12;i++){
       const a=i*rad/12+t*.038,r=207-132*q;
       c.save();c.translate(x,y);c.rotate(a);
       poly('#d91e75',r-63,0,r+20,-9,r+59,0,r+20,9);
       poly('#fff2d8',r-63,0,r+20,-4,r+49,0,r+20,2);c.restore()
     }
     if(f>=0)for(let i=0;i<6;i++)slice(i*rad/12+t*.14,225,2)
   }else{
   if(p.boost)funeralMoon(p,o,t,f,q);
   dot(318,152,65*q,'#ad1947');dot(333,140,53*q,'#310b2b');
   for(let j=0;j<70;j++){
     const a=j*2.4+t*.026,r=24+(j*47)%247;
     c.save();c.translate(x+r*Math.cos(a),y+r*.6*Math.sin(a));c.rotate(a+t*.075);
     poly(j%2?col:'#ffe6ec',-4,0,0,-2,5,0,1,2);c.restore()
   }
   if(f>=0)for(let j=0;j<5;j++)slice(j*1.92,90+55*Math.sin(j+t*.12),1.4);
   for(let i=-1;i<=1;i+=2)cat({...p,x:x+i*(130-88*q),y:o.y,d:-i,a:'j5',f:9},t,true)
   }
 }else if(k===5){
   if(p.bladeForm===2){
     dot(x,y-34,86,'#d47c37');dot(x-14,y-48,76,'#351a29');
     for(let j=-3;j<=3;j++)skyStroke([p.x,y+5*j,p.x+p.d*710,y-12+3*j],j?'#ffad4988':'#fff6cd',j?1:4);
     if(f>=0)for(let j=0;j<7;j++)slice(-1.31+j*.08,350,1.7)
   }else if(p.boost){
     oneSky(p,x,y,f);
     for(let j=0;j<3;j++){
       const side=j===1?1:-1,dist=(j+1)*38+Math.min(65,Math.abs(f)*5);
       cat({...p,a:'j'+(j+2),x:x+side*dist,y:o.y-j*26,f:12,d:-side},t,true);
       if(f>=-5+j)skyStroke([x+side*dist,y-40*j,x-side*dist,y+40*j],'#9afff0',1.8)
     }
   }else dot(320,155,57,'#e4dcc7');
   for(let i=0;i<13;i++)skyStroke([0,250-i*6,250+i*14,220-i*4,660,223-i*7],'#97b1c344',1.4);
   if(f>=-2){
     slice(-.14,700,f<3?4:1);
     for(let j=0;j<38;j++)rect((j*73+t*6)%660,y+(x-(j*73+t*6)%660)*.14+16*Math.sin(j),8,1,col)
   }
 }else if(k===6){
   if(p.aspect===2){
     for(let i=0;i<3;i++)skySeal(p.x,y,80+i*46+12*q,(i%2?1:-1)*t*.019,'#f4c555',8);
     for(let i=-4;i<=4;i++){
       const u=p.x+98*i,h=(142+62*Math.cos(i))*q;
       poly('#ffbe4344',u-32,p.y,u-15,p.y-h,u,p.y-h-56,u+15,p.y-h,u+32,p.y);
       skyStroke([u,p.y,u,p.y-h-44],'#fff4aa',3)
     }
     if(f>=0)slice(0,460,4)
   }else oniSky(p,x,y,t,q,f);
 }else if(k===7){
   if(p.aspect===2){
     for(let i=0;i<3;i++)snowStar(x,y,60+i*55+q*40,t*.018*(i%2?1:-1));
     for(let i=0;i<12;i++){
       const u=i*rad/12+t*.024,r=217-94*q;
       c.save();c.translate(x,y);c.rotate(u);
       poly('#628affb0',0,-r-88,22,-r,0,-r+74,-22,-r);
       poly('#bffaff',0,-r-88,0,-r+74,-19,-r);
       skyStroke([0,-r-85,18,-r,0,-r+74],'#fff',1.6);c.restore()
     }
   }else{
     polarNight(p,x,y,t,q,f,left,width);
     if(p.aspect===1)for(let i=-3;i<=3;i++)iceSpear(x+i*57,p.y,14,97+q*108-Math.abs(i)*17,i*.15)
   }
 }else if(k===8&&p.aspect===1){
   for(let j=0;j<3;j++){
     skyRing(x,y,85+j*55,55+j*29,'#b6ff7b',2);
     for(let i=0;i<26;i++){
       const u=i*rad/26+t*.052*(j%2?1:-1),r=85+j*55;
       const X=x+r*Math.cos(u),Y=y+(55+j*29)*Math.sin(u);
       glow(X,Y,26,'#74ec4544');dot(X,Y,2+i%5,'#caff87')
     }
   }
   if(f>=0)for(let i=0;i<3;i++)slice(i*rad/6,156,2);
 }else if(k===8){
   if(p.aspect===2)for(let i=0;i<8;i++){
     c.save();c.translate(x,y);c.rotate(i*rad/8+t*.04);
     const r=230-103*q;
     poly('#71239aaa',r-89,0,r+28,-16,r+12,0,r+28,16);
     poly('#f5d7ff',r-89,0,r+28,-16,r-3,-2);
     skyStroke([r-80,0,r+10,4,r+28,16],'#dc83ff',2);c.restore()
   }
   if(p.aspect===2)for(let i=-3;i<=3;i++)skyStroke([x-320,y+i*52,x+320,y-i*52],i?'#d486ffab':'#fff4ff',i?2:4);
   for(let i=0;i<6;i++){
     const a=t*.047+i*rad/6;
     cat({...p,x:x+Math.cos(a)*(192-q*95),y:y+Math.sin(a)*82,d:Math.cos(a)>0?-1:1,a:'j3',f:13},t,true);
     glow(x+Math.cos(a)*130,y+60*Math.sin(a),92,'#a458ff44');
     if(f>=0)for(let j=1;j<16;j++)skyRing(x+j*7*Math.cos(a),y+j*5*Math.sin(a),4,2,j%2?'#e2befa':'#af68fc',1.4)
   }
 }else{
   if(p.aspect===1){
     for(let j=0;j<9;j++){
       const v=x+(j-4)*64,h=60+Math.abs(Math.sin(j*7))*90;
       poly('#d74a1c99',v-32,p.y,v-9,p.y-h*q,v+5,p.y-h*q-43,v+31,p.y);
       skyStroke([v-16,p.y,v-2,p.y-h*q*.48,v-8,p.y-h*q],'#ffd04d',3)
     }
     if(f>=0){slice(-.86,280,6);slice(.86,280,6)}
   }else if(p.aspect===2){
     for(let j=0;j<16;j++){
       const u=j*rad/16+t*.014,r=199-62*q;
       mudra(x+Math.sin(u)*r,y-Math.cos(u)*r*.68,1.25+q*.32,u+Math.PI)
     }
     skySeal(x,y,122,t*.018,'#ffeab2',12);
     mudra(x,y-92*(1-q),3.7,Math.PI)
   }
   const center=p.x+(x-p.x)*.52;
   for(let i=0;i<2;i++)skySeal(center,p.y-108,95+i*32,t*.012*(i?1:-1),'#ffd38766',16);
   for(let i=0;i<44;i++){
     const a=i*2.4,r=65+(i*57+t*2)%135;
     const u=center+Math.cos(a)*r,v=p.y-108+Math.sin(a)*r*.74;
     oval60(u,v,1+i%2,3+i%6,i%3?'#ffcd65':'#fff7c7',a+1.57)
   }
   if(f>=0)for(let j=-3;j<=3;j++){
     const end=x+j*18;
     stroke60('#ffce7266',6,end,y-150,end,y+27);
     stroke60('#fff3ae',1,end,y-123,end,y+27)
   }
 }
 if(f>=0){
   const z=Math.min(1,(f+2)/22);
   for(let i=0;i<14;i++){
     const a=i*2.4,r=38+z*(130+i%5*28);
     skyStroke([x+Math.cos(a)*r*.24,y+Math.sin(a)*r*.24,x+Math.cos(a)*r,y+Math.sin(a)*r],i%3?col:'#fffce1',1+i%3)
   }
   skyRing(x,y,150*z,150*z,col,3);glow(x,y,61+20*pulse,'#fffbd999')
 }
 c.restore()
}

// 每一式的腰位、重心、刀锋方向独立采样。正值下沉，负值腾身。
const strikes=[
 [[8,3,-.4],[10,-3,.45],[15,8,.1],[5,-9,-1],[16,1,-.35]],
 [[-3,-2,.6],[6,0,-.5],[2,-5,-1],[8,-7,.4],[1,-4,0]],
 [[4,4,.7],[10,1,0],[-3,-3,-.9],[9,4,-1],[8,9,1.3]],
 [[4,1,0],[-6,-3,-.6],[-8,-7,-1],[3,-13,0],[8,-8,.5]],
 [[11,5,-.6],[13,1,.65],[5,-10,-.3],[14,7,.1],[9,-6,-.75]],
 [[7,6,0],[15,3,-.5],[5,-4,-.9],[-3,3,.45],[19,5,-.08]],
 [[5,4,.35],[9,5,-.1],[8,-4,-.9],[3,1,.7],[11,9,1.14]],
 [[-4,-4,-.7],[3,-7,.22],[0,-12,-.55],[6,-6,.35],[-4,-9,0]],
 [[12,8,.23],[7,-1,-.45],[14,6,.12],[-5,-8,-.7],[6,-11,.48]],
 [[7,1,0],[12,4,.2],[4,-4,-.8],[8,6,0],[13,3,-.1]]
];
function strikePose(p,m){
 if(!/^j[1-5]$/.test(p.a)&&!airborne.includes(p.a))return;
 const k=p.kind,i=airborne.includes(p.a)?[0,2,3][airborne.indexOf(p.a)]:+p.a[1]-1,[x,y,a]=strikes[k][i],f=p.f-m[0];
 const w=Math.sin(Math.PI*cap(p.f/m[0],0,1)),q=cap((f+2)/3,0,1)*cap(1-(f-m[1])/m[2],0,1);
 return {x:x*q-5*w,y:y*q+3*w,a:a+(i%2?1:-1)*(w*1.7-cap(f-1,0,5)*.12),q,w,i,f}
}
function strikeTrail(p,m,b){
 if(!b||b.f<0||b.f>m[1]+6||!display.effects)return;
 const {i,f}=b,k=p.kind,r=m[5],col=scar[k],a=strikes[k][i][2],z=cap((f+1)/4,0,1);
 c.save();c.translate(0,-30);c.globalAlpha*=cap(1-(f-m[1])/7,0,1);
 if(i===2||i===4){
   for(let n=0;n<12;n++){
     const ang=n*rad/12+f*.13,dist=10+f*(2+n%4),x=r*.7+Math.cos(ang)*dist,y=Math.sin(ang)*dist;
     if(k===4)petal(x,y,ang,1.15,n%2?'#ff538a':'#fff4f2');
     else if(k===7||k===1)poly('#d7ffff',x-2,y,x,y-5,x+2,y,x,y+5);
     else if(k===9||k===8)skyRing(x,y,3,2,col,1.3,ang);
     else line(x,y,x+9*Math.cos(ang),y+9*Math.sin(ang),n%2?col:'#fff1ce',2)
   }
 }
 fistSweep(k,i,r,f,m[1]);
 // 无随机数，停帧时粒子与刀光同时定格。
 for(let j=0;j<(i===4?42:23);j++){
   const u=j*2.4+i,v=(f+2)*(1+j%6)*.88,x=r*.82+v*Math.cos(u),y=v*Math.sin(u)+f*f*.14;
   if(k===4||k===7||k===8)poly(j%3?col:'#fff',x-3,y,x,y-2,x+4,y+2,x,y+2);
   else line(x,y,x-6*Math.cos(u),y-5*Math.sin(u),j%3?col:'#fffde1',1.4)
 }
 c.restore()
}

// 服饰跟随身体重心，在攻击时向后扬起。
function regalia(k,t,x,y,q){
 const col=scar[k],wave=4*Math.sin(.14*t+k)-10*q;
 c.save();c.translate(x-7,y);
 function silk(l,h,r,color){
  poly(color,2,h,-l*.56,h+r+wave*.4,-l,h+r+wave,-l+9,h+r+wave+3,-l+1,h+r+wave+7,-l*.5,h+r+6,1,h+5);
  line(-l*.55,h+r+wave*.4,-l,h+r+wave,'#ffebba',1)
 }
 if(k===0){silk(37,4,-3,col);silk(28,4,7,'#9e2634')}
 if(k===1)for(let j=0;j<5;j++){
   const x=-j*5-6,y=10-j*6+wave*.3;poly(j%2?'#dafbfa':col,4,9,x-10,y-6,x,y+6)
 }
 if(k===2){line(-10,-11,-10,24,'#573024',3);silk(24,-10,1,'#bb3920');rect(-14,-14,8,5,'#ffd477')}
 if(k===3)for(let j=0;j<3;j++)skyStroke([0,2,-22,4+j*5,-15,-3+j*6,-36+wave,-9+j*7],j===1?'#eeeaff':col,2);
 if(k===4){silk(53,7,6,'#be2148');silk(37,5,16,'#ff83ae');poly('#ee3a60',1,-9,-18,-18,-14,-5,-25,-1,-6,1)}
 if(k===5){line(-8,29,-39,7,'#142039',6);line(-8,29,-39,7,'#4b7a93',2);line(-39,7,-44,19+wave*.6,'#efab5f',2)}
 if(k===6){silk(33,-6,-7,'#dc3820');for(let i=0;i<3;i++)poly('#843026',-5,1+i*6,-24,4+i*6,-28,10+i*6,-4,9+i*6)}
 if(k===7){silk(47,9,13,'#9af5ffc9');for(let j=0;j<3;j++)skySeal(-22-j*9,-10+j*9+wave*.6,4,t*.04,col,6)}
 if(k===8){silk(57,7,-7,'#7032ad');for(let j=0;j<4;j++)poly('#e3c6fa',-20-j*4,12+j*3,-29-j*4,8+j*3,-23-j*4,16+j*3)}
 if(k===9){for(let j=0;j<12;j++)dot(-6-14*Math.sin(j*.28),4+j*2+wave*.2,3,j%3?'#7f3b19':col);silk(23,14,9,'#d57528')}
 c.restore()
}

// 蓄势、发力、随动与回收分别采样，脚底依然以角色所在平台为基准。
function skillMotion(p,m){
 const k=p.kind,a=p.a;
 if(!m||!(a==='lift'||a==='low'||specials.includes(a)||a==='second'||a==='extra'||a==='shot'||finishers.includes(a)||a==='riposte'))return null;
 const stage=a==='second'?1:a==='extra'?2:a==='shot'?3:finishers.includes(a)?4:0;
 const f=p.f-m[0],wind=Math.sin(Math.PI*cap(p.f/Math.max(1,m[0]),0,1));
 const drive=cap((f+3)/4,0,1)*cap(1-Math.max(0,f-m[1])/Math.min(15,m[2]),0,1);
 const q=drive*(stage===3?.64:1),twist=cap(f/Math.max(1,m[1]),0,1);
 const [reach,drop,angle]=[[19,6,-.4],[9,-7,.5],[13,9,.9],[18,-9,-.6],[16,4,-.7],[23,8,-.25],[12,9,1.1],[5,-9,-.55],[18,6,-.3],[15,3,.22]][k];
 const high=p.nine?.row===1||a==='lift'||a==='up'+k||a==='rise'||a==='fan'||a==='steam'||a==='cloud';
 const x=(stage===4?5:reach)*q-9*wind;
 const y=(high?-11:a==='low'?10:stage===1?-8:stage===4?-6:drop)*q+5*wind;
 const rot=high?-1.1:a==='low'?.51:stage===4?-.95:stage===3?0:k===5?[.04,-.22,.45][stage]:
   k===4&&stage===1?twist*rad:angle*(stage===1?-1:1)+(twist-.48)*(stage===2?2.6:1.3);
 return {x,y,q,wind,rot,f,stage,twist}
}
function petal(x,y,angle,size,color){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
 poly(color,-5,0,-1,-2.5,4,-2,2.6,0,4,2,0,2.4);c.restore()
}
function ribbon57(path,col,width){
 if(display.wash){brushTrace(path,width*1.75);skyStroke(path,col,width*.26);return}
 skyStroke(path,col+'34',width*2.8);skyStroke(path,col,width);skyStroke(path,'#fff9eb',Math.max(1,width*.3))
}
function blossomDisc(s,t){
 if(display.effects){
   for(let j=0;j<15;j++){
     const v=s.trail?.[Math.floor(j/2)];if(!v)continue;
     const x=(v[0]-s.x)*Math.sign(s.v),y=v[1]-s.y+Math.sin(j*2+t*.2)*(5+j);
     petal(x,y,t*.16+j,.45+j*.036,j%2?'#ffb6dc':'#ed3679')
   }
   glow(0,0,35,'#ff176777')
 }
 c.rotate(t*.27);
 for(let i=0;i<3;i++){
   c.rotate(rad/3);
   poly('#95144b',0,0,6,-10,18,-9,23,2,14,-3,8,3);
   ribbon57([2,-1,8,-9,15,-10,21,-4],'#ff498c',3);
   petal(6,1,.5,.98,'#ffb5cc')
 }
 skyRing(0,0,6,6,'#ffd583',2);dot(0,0,3,'#fff9dd')
}
function skillArt(p,m,b){
 if(!b||!display.effects)return;
 const {f,stage,twist}=b,k=p.kind,col=scar[k];
 if(p.a==='low'||p.a==='lift'||stage>=3||f< -3||f>m[1]+9)return;
 const r=cap(m[5],55,166);
 c.save();c.translate(0,-31);c.globalAlpha*=cap(1-(f-m[1])/7,0,1)*cap((f+4)/5,0,1)*(p.nine?.stage===2?.91:.78);
 if((k===2||k===3)&&p.nine?.a===p.a){
   const {row:r,stage:s,m:spec,aim}=p.nine,R=spec[5],u=cap((f+3)/(spec[1]+2),0,1);
   if(k===2){
     if(!r&&!s&&p.charge)skyRing(16,-6,11+p.charge*.59,11+p.charge*.59,p.charge>=20?'#fff5ad':'#ff9c32',3,0);
     if(r===2)skyRing(0,27,R*u,15,'#ff8b31',5,0);
     for(let j=0;j<(s===1?3:2);j++){
       const pts=[];
       for(let i=0;i<=12;i++){
         const a=i/12,z=a*3+f*.34+j*2;
         pts.push(r===1?19+Math.sin(z)*28:(r===2&&s===2&&j?-1:1)*a*R*u,
          r===1?30-134*a*u:r===2?22-13*Math.sin(z):Math.sin(z)*14+j*9-10)
       }
       for(const [ink,w] of [['#a1231b',17],['#ff7220',11],['#ffe6a1',4]])ribbon57(pts,ink,w)
     }
   }else{
     const drop=r===1&&s===2;
     for(let j=-1;j<=1;j++){
       const pts=[];
       for(let i=0;i<=16;i++){
         const a=i/16,v=Math.sin(i*37+j+f*2)*9;
         pts.push(drop?(aim-p.x)*p.d+v+j*19:r===1?25+v+j*14:R*a*u,
           drop?24-a*202:r===1?24-139*a:v+j*(r===2?24:11)+8)
       }
       ribbon57(pts,'#4836ac',7);ribbon57(pts,'#adffff',2)
     }
     if(r===2&&s)for(let j=0;j<3;j++)skyRing(s===2?0:R*.5,22-j*18,s===2?R:R*.5,12,'#79ecff',2,0)
   }
 }else if(k<2&&p.nine?.a===p.a){
   const {row:r,stage:s,m:spec}=p.nine,R=spec[5],u=cap((f+3)/(spec[1]+2),0,1);
   if(k===0){
     for(let j=0;j<(s===2?5:2);j++){
       const v=[],spin=r===1||s===2&&r===2;
       for(let i=0;i<=20;i++){
         const a=i/20,z=a*3.32+u*2+j*1.46;
         v.push(spin?Math.cos(z)*R*a:R*a,(spin?Math.sin(z)*84*a:(a-.5)*(j%2?1:-1)*83+Math.sin(a*4+j)*16)+(r===2?18:-6))
       }
       ribbon57(v,'#3d235f',10);ribbon57(v,'#997aff',5);ribbon57(v,'#fff3ff',1.6)
     }
   }else{
     for(let j=-1;j<=1;j++){
       const v=[];
       for(let i=0;i<=25;i++){
         const a=i/25,z=a*5+u*4+j*.58,spin=r===1&&s>0;
         const x=spin?Math.sin(z)*R:a*R*(.64+.36*u);
         const y=spin?Math.cos(z)*(45+12*j):j*11+Math.sin(z)*19+(r===2?14:r===1?-91*a:0);
         v.push(x,y)
       }
       ribbon57(v,'#256988',9);ribbon57(v,j?'#82e6ed':'#fcf5dd',5);ribbon57(v,'#ffffff',1.3)
     }
   }
 }else if(k===9&&p.nine?.a===p.a){
   const {row:r,stage:s,m:spec}=p.nine,u=cap((f+3)/(spec[1]+2),0,1),R=spec[5];
   const gold=p.stance?'#ffdf99':'#ffac38';
   if(s===2){
     for(let j=0;j<2;j++)skyRing(0,-3,41+j*7,41+j*7,gold,1.6,0);
     for(let i=0;i<12;i++){
       const a=i*Math.PI/6+f*.05;
       line(41*Math.cos(a),-3+41*Math.sin(a),51*Math.cos(a),-3+51*Math.sin(a),'#fff2bf',2)
     }
   }
   if(r===2&&s===2){
     skyRing(0,29,R*u,14,gold,4,0);
     for(let j=-6;j<=6;j++){const x=R*u*j/6;
       poly('#8d472f',x-7,29,x,12+8*Math.sin(j*41),x+7,31);
       line(x,31,x+8,5+Math.sin(j*72)*14,'#ffe3a2',2)}
   }else if(r===2&&!s){
     for(let j=-1;j<=1;j++)ribbon57([R,-j*34,R*(1-u),j*25,12,0],j?gold:'#fffad4',3);
   }else{
     for(let j=0;j<(s===1&&!r?3:1);j++){
       const x=r===1?34:R*(.52+.44*u)-j*16,y=r===1?(s===2?100*u-60:23-83*u):j*15-12;
       glow(x,y,25,'#ffa12c88');skyRing(x,y,13,15,gold,3,0);
       for(let i=-2;i<3;i++)line(x+i*5,y-6,x+i*6,y-21+Math.abs(i)*3,'#fff3c5',3);
       line(5,y+4,x-10,y,gold,3)
     }
   }
 }else if(p.nine&&p.nine.a===p.a&&(k===7||k===8)){
   const {row:r,stage:s,m:spec,aim}=p.nine,R=spec[5],u=cap((f+3)/(spec[1]+2),0,1);
   if(k===7){
     if(!r){
       for(let i=-2;i<=2;i++){
         const end=R*u-Math.abs(i)*14;
         poly(i%2?'#468ac4':'#94e9ff',0,i*7,end*.71,i*10-6,end,i*11,end*.66,i*10+7);
         line(0,i*7,end,i*11,'#f3ffff',2)
       }
     }else if(r===1){
       const x=(aim-p.x)*p.d;
       if(!s)for(let j=-2;j<=2;j++)iceSpear(x+14*j,30,12,(151-24*Math.abs(j))*u,j*.11);
       if(s===1)for(let j=-1;j<=1;j++)skyRing(j*10,-10,27,68,'#87dfff',3,j*.32);
       if(s===2)for(let j=-3;j<=3;j++)snowStar(j*39,82*u-130+Math.sin(j)*21,14,f*.2);
     }else{
       for(let j=0;j<7;j++)iceSpear((s===2?j-3:j)*R*u/(s===2?3:6),31,10,12+u*(16+20*Math.cos(j*7)),.15);
       snowStar(s===2?0:R*u*.7,0,29,f*.08)
     }
   }else{
     for(let j=-1;j<=1;j++){
       const pts=[];
       for(let i=0;i<=20;i++){
         const a=i/20,z=a*4+2*u;
         if(r===2&&s===2)pts.push(R*Math.cos(z+j*2),19+Math.sin(z+j*2)*23);
         else pts.push(R*a*u,Math.sin(z*2+j)*13+j*11+(r===1?-a*41:r===2?23:0))
       }
       ribbon57(pts,'#752794',7);ribbon57(pts,j?'#e399ff':'#d8ff79',2)
     }
   }
 }else if(p.nine&&p.nine.a===p.a&&(k===4||k===6)){
   const {row,stage:s,m:spec}=p.nine,R=spec[5],t=cap((f+2)/(spec[1]+2),0,1);
   if(k===4){
     const spin=row===2&&s>0;
     for(let j=0;j<(s===2?6:2);j++){
       const path=[],sign=j%2?-1:1;
       for(let i=0;i<=18;i++){
         const u=i/18,z=u*3.5+t*2+j*Math.PI;
         const x=spin?R*Math.cos(z):R*u;
         const y=spin?Math.sin(z)*(29+j*4)+9:
           row===1?(s===2?1:-1)*u*96+sign*24*Math.sin(u*4+t)+18:
           sign*(u-.47)*89+12*Math.sin(u*4+j)+j*3+(row===2?16:0);
         path.push(x,y)
       }
       ribbon57(path,j%2?'#f44575':'#b51753',6);ribbon57(path,'#ffe5dc',1.5)
     }
   }else{
     if(row===2){
       for(let j=0;j<3;j++)skyRing(0,27,R*(.28+.64*t)+j*5,9+j*4,j?'#ff7939':'#ffdc8d',3,0);
       for(let i=-6;i<=6;i++){
         const x=i*R*t/6,h=9+Math.abs(Math.sin(i*17))*35;
         poly('#b44324',x-7,29,x+4,30,x+11,29-h);
         line(x,25,x+8,25-h,'#ffe098',2)
       }
     }else{
       const path=[];
       for(let i=0;i<=20;i++){
         const u=i/20;
         path.push(R*u,row===1?(s===2?1:-1)*112*u+17*Math.sin(4*u):Math.sin(4*u+s)*24+(s===2?15:0))
       }
       for(const [color,w] of [['#702021',22],['#ff722e',13],['#ffefb5',4]])ribbon57(path,color,w);
       for(let i=0;i<20;i++){const x=path[i*2],y=path[i*2+1];line(x,y,x-13*t,y+Math.sin(i*71)*21,'#ffc158',2)}
     }
   }
 }else if([0,1,2,3,8].includes(k)&&characterSkill(p.a)){
   const u=twist,d=stage===1?-1:1;
   if(k===0){
    for(let j=-1;j<=1;j++){
     const y=j*8;
     ribbon57(stage===0?[-23,y+7,r*.5,y,r,y-3]:stage===1?[0,16+y,r*.66,y+8,r,-30+y]:[2,y+23,r*.52,y,r,y-26],j?col:'#fff0c7',j?2:4)
    }
   }else if(k===1){
    if(stage===2)ribbon57([-7,-5,r,-6,r-22,0],col,5);
    else for(let j=0;j<3;j++)skyRing(7,1,r-j*6,29-j*3,j?'#c6faff88':col,2,d*(u-.5)*.84)
   }else if(k===2){
    for(let j=0;j<4;j++){
     const q=(u*.45+j*.22)%1,h=8+q*18;
     skyRing(q*r,stage===2?q*26-4:stage===1?-q*22:0,h*.37,h,j%2?col:'#ffcc66',3,stage===2?1:-.28)
    }
   }else if(k===3){
    for(let j=-1;j<=1;j++){
     const v=[];for(let i=0;i<=12;i++)v.push(i*r/12,j*9+Math.sin(i*79+f*4)*8+(stage===1?-i*2:stage===2?i*2:0));
     skyStroke(v,col+'83',5);skyStroke(v,'#f4edff',1.6)
    }
   }else{
    const chain=[];
    for(let i=0;i<=24;i++){
     const v=i/24,x=v*r,y=Math.sin(v*Math.PI)*(stage===0?-22:stage===1?21:36*Math.cos(u*5+v*4));
     chain.push(x,y);skyRing(x,y,3.2,1.8,'#debafa',1.4,v*7)
    }
    skyStroke(chain,col+'88',1.5);skyRing(r,0,8+9*u,7,col,2)
   }
 }else if(k===5&&p.cut&&[openers[5],'second','extra','down5'].includes(p.a)){
   const from=(p.cut.from-p.x)*p.d,end=(p.cut.end-p.x)*p.d;
   if(p.cut.row){
     const sky=p.cut.row===1,span=end-from;
     for(let j=-2;j<=2;j++){
       const h=j*5;
       const pts=sky?[from,24+h,from+span*.84,8+h,end,-p.cut.rise+40+h]:
         [from,17+h,from+span*.45,42+h,end,stage===2&&p.cut.below>80?103+h:12+h];
       ribbon57(pts,j===0?'#ffffff':sky?'#77eeff':'#ffd492',j===0?6:2);
       for(let i=1;i<=7;i++){
         const t=i/8,x=from+span*t,y=sky?25-(p.cut.rise-20)*t*t:19+14*Math.sin(t*3);
         line(x,y+h,x-j*6,y+h+(sky?11:3),sky?'#92faff':'#ffe3ab',1)
       }
     }
   }else{
   const slope=(p.cut.still?[-19,75,-90]:[-10,32,-48])[p.cut.stage],width=p.cut.still?9:stage===2?7:4;
   for(let j=-1;j<=1;j++){
     ribbon57([from,slope*j*.45+8*j,(from+end)*.5,-4*j,end,-slope*j*.55-7*j],j===0?'#82ffff':'#438bd1',j===0?width:1.6)
   }
   for(let j=0;j<28;j++){
     let x=from+(end-from)*j/28,y=Math.sin(j*6.7)*f*3;
     line(x,y,x+10*p.d,y-2,j%2?'#c2ffff':col,1)
   }}
 }else if(k===4){
   for(let j of [-1,1]){
     const path=[];
     for(let n=0;n<=34;n++){
       const u=n/34,ang=(u-.5)*3.7+twist*1.3-.63;
       if(stage===1)path.push(j*r*Math.cos(ang),j*39*Math.sin(ang)+12*Math.cos(ang));
       else path.push(5+r*u,j*(stage===2?54:33)*(1-2*u)+Math.sin(u*3.14)*12)
     }
     ribbon57(path,j===1?'#ff2866':'#ff93be',stage===2?7:4)
   }
   if(stage===2)skyRing(r*.56,-9,42+twist*14,43,'#ff5583',3,-.7);
   for(let j=0;j<34;j++){
     const u=j*2.4+f*.13;
     petal((stage===1?0:r*.55)+Math.cos(u)*r*(stage===1?.92:.53),Math.sin(u)*(22+j)+f*.8,u,.6+j%4*.2,j%2?'#ff5f9b':'#ffcee2')
   }
 }else{
   for(let i=0;i<18;i++){
     const u=i/17,v=Math.sin(i*7.3),x=r*u,y=v*(7+f*1.7);
     if(k===7)poly(i%2?'#c3ffffbc':'#55bff8b2',x-7,28,x+4,28,x+13,15-48*Math.abs(v)*twist);
     else if(k===9&&i%5===0)skyRing(x,0,7+i,16+i,col,2);
     else if(k===8)skyRing(x,y,4,2,'#e8cbff',2,i);
     else line(x,y,x-8,y-v*9,i%3?col:'#fffee1',2)
   }
 }
 c.restore()
}

// 派生共用出招节奏，以朝向、武器和打击区域区分招式。
function branchArt(p,m){
 if(p.a==='low'&&m)return lowArt(p,m);
 if(!display.effects||!m)return;
 const k=p.kind,f=p.f-m[0],high=p.a==='lift',low=p.a==='low',col=scar[k];
 if(!(high||low)||f< -2||f>m[1]+8)return;
 const r=m[5],q=cap((f+3)/5,0,1);
 c.save();c.globalAlpha*=q*cap((m[1]+9-f)/9,0,1);
 const path=[];
 for(let i=0;i<=22;i++){
   const u=i/22,x=r*(high?Math.sin(u*2.22):u),y=high?-7-97*u*q:-9-12*Math.sin(u*3.14);
   path.push(x,y);
   if(i%3===0){
     if(k===7)poly('#c8ffff',x-4,y+5,x+3,y-23*q,x+6,y+5);
     if(k===4)petal(x,y-6,f*.25+i,1.25,'#ffb4ca');
     if(k===8)skyRing(x,y,7,3,'#edcaff',2,u);
     if(k===3)skyStroke([x,y,x-10,y-12,x+5,y-8,x-4,y-23],'#efe0ff',2);
     if(k===2||k===6)poly(col,x-6,y,x+8,y-29*q,x+2,y+5);
   }
 }
 ribbon57(path,col,k===6||k===9?7:4);
 if(k===0||k===4||k===5)ribbon57(path.map((v,j)=>v+(j%2?-7:3)),col,2);
 if(k===1||k===9){
   const x=high?r*.68:0,y=high?-55:-10;
   for(let i=1;i<=3;i++)skyRing(x,y,(high?13:r/3)*i*q,5*i,col,2,high?-1:0);
   if(k===9)skySeal(x,y,24*q,f*.08,'#ffe998',10)
 }
 for(let i=0;i<28;i++){
   const j=i*14%44,dx=Math.cos(i*7)*f*2,dy=Math.sin(i*13)*f*2;
   line(path[j]+dx,path[j+1]+dy,path[j]+dx+4,path[j+1]+dy-4,i%3?col:'#fff',1.5)
 }
 c.restore()
}
function boltArt(s,t,col){
 if(!display.effects)return;
 c.save();
 const r=s.empowered?45:s.lane>0?32:s.lane<0?14:10;
 if(s.source===7)for(let j=0;j<3;j++)skySeal(-12-j*13,Math.sin(t*.2+j)*8,4,t*.12,col,6);
 if(s.source===8)for(let j=0;j<6;j++)skyRing(-6*j,Math.sin(t*.2+j)*6,3+j*.6,3,col+'ad',1);
 if(s.source===2||s.source===6)for(let j=0;j<6;j++)poly(j%2?'#ffcc53':col,-3*j,6,-8*j,-12+7*Math.cos(t+j),-5*j,-1);
 if(s.lane>0){
   ribbon57([-14,r,0,r*.48,5,0,-3,-r*.67,-14,-r],col,4);
   if(s.empowered)ribbon57([-22,r,0,0,-22,-r],'#fff0b6',3)
 }else if(s.lane<0){
   ribbon57([-38,7,-15,3,7,7],col,3);
   for(let i=0;i<5;i++)poly(col,-i*8,8,-i*9-8,-12+5*Math.sin(i+t),4-i*8,5)
 }
 for(let j=0;j<14;j++){
   const x=-j*3,y=Math.sin(j*3.7+t*.25)*(r*.5+j*.38);
   if(s.source===4)petal(x,y,j+t*.12,.74,'#ffd0e1');
   else line(x,y,x-3-j*.28,y+Math.sin(j)*2,j%4?col:'#fff',1.6)
 }
 if(s.source===9){skySeal(0,0,r*.72,t*.09,'#ffe6a1',8);skyRing(0,0,r,r,col,2)}
 c.restore()
}
function execution(g){
 const z=g.finalCut,v=(18-z.frames)/18,k=z.kind,u=1-(1-v)**3;
 c.save();rect(0,0,640,360,display.flash&&v<.05?'#fff2d4':'#172420db');
 brushTrace([0,208,181,184,372,161,640,128],93);
 stroke60('#ce4434',3,0,214,640*u,214-97*u);
 c.save();c.translate(z.side?461:179,229);c.scale((z.side?-1:1)*(2.4+u*.44),2.84);
 const a=['j3','j5','j4','j5','j2','extra','j5','shot','j4','j3'][k];
 celActor({...actor(z.side,k,0),x:0,y:0,d:1,a,f:moveOf(k,a)[0]+1+Math.floor(v*3)},g.t,false,false);
 c.restore();glyph('绝  影',320,173,'#fff3d6',36);glyph(names[k]+' · '+moves[finishers[k]][6],320,207,'#ffd084',14);c.restore()
}
