'use strict';
// 万骨帝阙 · 朝向为右的关节坐标，足底与场地共用世界坐标。
const tyrantSkills=[
 ['霸皇横扫',63,39,185,155,'跳起或退开'],['断岳',81,58,76,270,'离开刀尖'],['霸王踏',52,44,126,137,'起跳避震'],['镇狱擒龙',58,56,95,245,'后撤避抓'],['万钧刀气',65,52,40,225,'跳过刀气'],
 ['玄铁锁魂',72,44,39,140,'离开锁印'],['虎啸山河',53,45,176,112,'远离虎啸'],['天崩地裂',74,70,60,154,'三击换位'],['帝王领域',86,75,135,108,'退出领域'],['万象俱灭',116,96,194,410,'撤出斩域']
];
const tImages={};
if(typeof Image!=='undefined')for(const [n,[m,s]] of Object.entries(imperialSheets)){
 const img=new Image();img.src='data:image/png;base64,'+s;tImages[n]=img
}
function tSheet(n,x,y,age,d=1,z=1){
 const img=tImages[n];if(!img?.naturalWidth||age<0)return;
 const m=imperialSheets[n][0],i=Math.floor(age*m.fps/60)%(m.loop?m.frames:99999);
 if(i>=m.frames)return;
 const [w,h]=m.frameSize;c.save();c.translate(x,y);c.scale(z*d,z);c.imageSmoothingEnabled=false;
 c.drawImage(img,i%m.columns*w,Math.floor(i/m.columns)*h,w,h,-m.pivot[0],-m.pivot[1],w,h);c.restore()
}
function imperialHall(t,phase){
 const q=c.createLinearGradient(0,0,0,316);
 q.addColorStop(0,'#0b1023');q.addColorStop(.39,'#482337');q.addColorStop(.78,phase===3?'#ff3d1f':'#d9603b');q.addColorStop(1,'#472138');
 c.fillStyle=q;c.fillRect(-20,-20,680,410);
 const disk=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const tri=(col,...v)=>{c.fillStyle=col;c.beginPath();c.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.fill()};
 for(let j=0;j<8;j++)disk(300,166,72+6*j,'#ff74320c');
 disk(300,166,72,'#ffbb51');disk(300,166,68,'#f77539');disk(294,161,64,'#471c30');
 c.save();c.translate(300,166);c.rotate(t*.001);
 for(let i=0;i<76;i++){c.rotate(Math.PI/38);box(76,-.5,i%4?4:10,1,'#fab863a0')}c.restore();
 for(let l=0;l<3;l++)for(let i=0;i<32;i++){
 const x=i*22,y=214+l*25+Math.sin(i*31+l)*18;
 tri(['#71274187','#542036aa','#381c31'][l],x-65,302,x,y-30,x+18,y-3,x+33,y-7,x+68,302)
 }
 for(let i=0;i<40;i++)box((i*83+t*.16)%850-150,126+i*13%143,35+i*3,1+i%3,'#ffb96a24');
 for(let side of [-1,1]){
 c.save();c.translate(320,0);c.scale(side,1);
 for(let j=0;j<3;j++){
 c.save();c.translate(145+j*64,274);c.scale(.65+j*.24,.65+j*.24);
 for(let n=0;n<4;n++){
 const y=-n*36,w=47-n*7;
 box(-w*.68,y-33,w*1.36,45,'#20172b');for(let x=-w*.55;x<w*.6;x+=8)box(x,y-28,3,13,'#ff8a446c');
 tri('#151324',-w-14,y-49,-w,y-42,0,y-63,w,y-42,w+14,y-49,w,y-33,-w,y-33);
 box(-w,y-36,2*w,2,'#ae5338')
 }box(-2,-195,4,45,'#181624');c.restore()
 }
 for(let i=0;i<24;i++){let x=55+i*12;box(x,268,6,32,'#1b1522');tri('#1b1522',x-2,268,x+3,257,x+8,268)}
 for(let i=0;i<24;i++){const x=34+i*13,y=45+Math.sin(i/23*Math.PI)*58;c.strokeStyle='#180f1f';c.lineWidth=3;c.beginPath();c.ellipse(x,y,9,4,.8*Math.cos(i/23*Math.PI),0,7);c.stroke()}
 for(let x of [244,305]){
 box(x-14,0,28,312,'#1b1322');box(x-8,0,7,310,'#421d2a');box(x-12,0,2,300,'#a44b37');
 for(let y of [80,97,242,274,290]){box(x-19,y,38,9,'#0b101c');box(x-19,y,38,2,'#9a573a')}
 }
 tri('#8e232a',184,66,224,66,221,181,207,164,198,196,187,167);box(188,72,2,96,'#deb068');
 c.fillStyle='#ffbe72';c.font='bold 20px serif';c.textAlign='center';c.fillText('獄',204,125);
 c.restore()
 }
 for(let j=0;j<5;j++){box(-6,278+j*6,660,6,'#211828');box(230-j*15,278+j*6,145+j*30,1,'#bb5746')}
 box(-10,305,670,58,'#161420');box(-10,306,670,5,'#b0543d');
 for(let i=0;i<21;i++)tri('#382131',i*34,312,i*34+32,312,i*43-45,351,i*43-85,351);
 for(let j=0;j<40;j++)box((j*97+t*.1)%640,310-(t*.34+j*j*17)%230,1.6,2.7,'#ffc16fbb');
 for(let x of [61,568]){box(x-10,272,20,34,'#231423');tSheet('torch',x,283,t+x,1,1.13)}
}
function tigerBody(o,t){
 const h=o.crown,k=h.k,n=h.frame,phase=h.phase,wind=h.wind||1,dead=h.dead||0;
 const strike=k===7&&n>=wind+9?wind+(n<wind+34?25:50):wind;
 const u=Math.min(1,n/wind),release=cap((n-strike+7)/9,0,1),settle=cap((n-strike-10)/30,0,1);
 const prep=k<0?0:Math.min(1,u*2)*(1-release),hit=k<0?0:release*(1-settle);
 const fall=dead?Math.min(1,dead/48):0,kn=h.broken?1:fall;
 const s=h.stride?Math.sin(t*.17):0,f=Math.sin(t*.065);
 const gold='#d49949',lit='#ffda89',ink='#110e19',deep='#261928',iron='#393344',red='#a51e2c',hot=phase===3?'#ff631c':'#ff3327',fur='#201c2b';
 function shape(fill,...v){c.beginPath();c.moveTo(v[0],v[1]);for(let j=2;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=ink;c.lineWidth=1.4;c.stroke()}
 function stroke(col,w,...v){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(v[0],v[1]);for(let j=2;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);c.stroke()}
 function orb(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 function gem(x,y,r){shape(gold,x-r,y,x,y-r*1.46,x+r,y,x,y+r*1.46);orb(x,y,r*.72,hot);stroke('#fff2ac',1.7,x,y-r*.5,x,y+r*.6)}
 c.save();c.translate(o.x,o.y);c.scale(o.d*1.06,1.06);c.lineJoin='round';c.lineCap='round';
 if(dead)c.globalAlpha=1-fall*.84;
 c.fillStyle='#090713aa';c.beginPath();c.ellipse(0,0,65,7,0,0,7);c.fill();
 if(phase===3){c.save();c.globalAlpha=.45;for(let j=0;j<18;j++){let x=-73+8*j;shape('#ff3c20',x,-34,x+f*9,-105-(t*1.4+j*27)%94,x+18,-42)}c.restore()}
 if(phase===3){
 c.save();c.translate(-47,-130+f*4);c.globalAlpha=.66; c.scale(1.05,.9);
 for(let side of [-1,1]){
 c.save();c.scale(side,1);
 shape('#421426',0,-55,45,-41,76,-67,67,-20,90,1,67,0,83,30,45,25,31,61,0,29);
 stroke('#ff7b1b',3,4,-52,44,-35,72,-58,61,-20,78,-6,48,-12);
 for(let l=0;l<3;l++)stroke('#b33121',5,60,2+l*9,33,7+l*8);
 stroke('#ff641c',10,9,-4,43,-15);stroke('#ffe98f',4,9,-4,43,-15);
 shape('#ffbb47',12,22,26,19,15,48);c.restore()
 }
 for(let l=0;l<3;l++)stroke('#ff9532',3,-18+3*l,-41+10*l,18-3*l,-41+10*l);
 stroke('#ff9532',3,0,-48,0,-17);shape(ink,-13,8,13,8,0,17);c.restore()
 }
 for(let j=0;j<6;j++){
 let a=j*Math.PI/3+t*.009,x=Math.cos(a)*66,y=-94+Math.sin(a)*48;
 c.save();c.translate(x,y);c.rotate(.78);shape('#46172b',-7,-7,7,-7,7,7,-7,7);stroke(gold,1,-6,6,-6,-6,6,-6,6,6,-6,6);stroke(lit,1,-3,-2,2,-2,2,2,-2,2);c.restore()
 }
 stroke(ink,12,-22,-54,-60,-32,-83,-36,-95,-54,-88,-65+6*f);stroke('#423449',7,-22,-54,-60,-32,-83,-36,-95,-54,-88,-65+6*f);
 for(let side of [-1,1]){
 let x=side*(25+s*13),y=-6-Math.max(0,side*s)*9-(k===2&&side===1?prep*28:0);
 stroke(ink,24,side*15,-51+kn*24,x,-29+kn*13,x,y);
 shape(iron,x-12,y-29,x+13,y-36,x+9,y-4,x-10,y);
 for(let j=0;j<3;j++)stroke(j?gold:lit,2,x-9,y-25+j*6,x+9,y-29+j*6);
 shape(ink,x-10,y-4,x+8,y-8,x+22,y-1,x+17,y+5,x-12,y+5);stroke(gold,2,x+6,y-6,x+18,y-1)
 }
 c.translate(5*hit-5*prep,-60+kn*32+hit*8+f*1.6+Math.abs(s)*3);c.rotate(.14*hit-.12*prep+.23*kn+.72*fall);
 shape('#4c1023',-24,-42,-65,-29,-98,35+f*7,-75,29,-82,52,-53,36,-49,47,-12,27);
 shape(red,-22,-46,-57,-32,-102,4+f*10,-66,1,-79,21,-41,6,-38,34,-20,20);
 stroke('#ed5931',2,-28,-44,-62,-27,-92,1+f*8);
 shape(iron,-35,-46,-22,-60,22,-56,38,-40,21,1,-23,2);
 for(let i=0;i<4;i++){
 let y=-37+i*10;shape(i%2?deep:iron,-28+i,y,-2,y+9,28-i,y-3,21,y+7,0,y+17,-22,y+9);stroke(gold,1.5,-25,y+1,0,y+10,23,y)
 }
 for(let j=-1;j<2;j++){
 const x=j*21;shape(deep,x-10,0,x+9,0,x+14+j*5,30,x+j*4,36,x-14+j*4,30);
 for(let i=0;i<4;i++)stroke(i===3?gold:'#725345',2,x-9,6+i*7,x+9,6+i*7)
 }
 stroke(ink,9,-25,0,23,0);stroke(gold,2,-25,-3,24,-3);gem(4,0,7);gem(6,-28,10+phase);
 // 手腕带动刀柄、刃口与刀尖，重斩绕肩蓄力。
 let overhead=[1,7,9].includes(k),theta=.53+f*.025-prep*(overhead?2.16:1.36)+hit*(overhead?.01:-.76)+kn*.12;
 let x=40-prep*3+hit*16,y=-15-prep*(overhead?62:24)+hit*7+kn*4;
 if(k===2){theta+=.35*prep-.48*hit;y-=prep*10}
 if(k===4){theta-=.77*prep+.24*hit;x+=hit*8}
 if(k===5||k===8){x-=prep*21;y-=prep*31;theta-=prep*1.52}
 if(k===9)theta-=prep*.32;
 if(k===3||k===6){x-=prep*31;y+=prep*21;theta+=prep*.45}
 function arm(sx,sy,ex,ey,hx,hy){
 stroke(ink,20,sx,sy,ex,ey,hx,hy);stroke(iron,15,sx,sy,ex,ey,hx,hy);
 for(let j=0;j<3;j++){let a=j/4;stroke(gold,2,ex+(hx-ex)*a-2,ey+(hy-ey)*a-7,ex+(hx-ex)*a+3,ey+(hy-ey)*a+7)}
 orb(hx,hy,10,ink);orb(hx,hy,7,'#775041')
 }
 arm(29,-40,44,-23-prep*34,x,y);
 c.save();c.translate(x,y);c.rotate(theta);
 for(let i=0;i<9;i++){c.beginPath();c.ellipse(-35-i*3,Math.sin(i*.32+t*.08)*4+3*i,4,2,i%2?.85:0,0,7);c.lineWidth=1.5;c.strokeStyle='#ad7845';c.stroke()}
 if(h.stride&&t%6<4){stroke('#ffb138',2,114,-13,125,-19);stroke('#ffea91',1.4,117,-14,132,-11)}
 
 stroke(ink,8,-35,0,19,0);stroke(gold,4,-35,0,19,0);
 for(let i=-30;i<6;i+=6)stroke('#7d1b23',3,i,-2,i+3,2);
 shape(gold,5,-17,12,-10,17,-16,15,10,5,16,8,4);gem(11,0,5);
 shape(ink,16,-10,38,-14,40,-10,83,-11,120,-21,107,3,84,10,19,11);
 shape('#524151',20,-7,89,-8,113,-17,99,-2,23,4);
 shape(lit,18,6,88,2,114,-15,104,1,82,8,18,10);
 stroke(hot,3,20,-3,50,-4,58,0,91,-6,106,-13);
 for(let i=0;i<4;i++)stroke(gold,1.5,26+i*10,-8,31+i*10,1);
 if(prep>.4||phase===3){c.shadowColor='#ff4214';c.shadowBlur=9;stroke('#ffb755',3,21,9,83,7,106,0,118,-19);c.shadowBlur=0}
 c.restore();
 const grab=k===3?hit*101:k===5?hit*63:k===6?hit*42:0;
 if(!overhead||prep<.3)arm(-25,-45,-43,-11,-24+grab,2-21*hit);
 for(let j=0;j<3;j++)stroke(lit,2,-32+grab+j*6,6-21*hit,-28+grab+j*6,13-21*hit);
 for(let side of [-1,1]){
 c.save();c.scale(side,1);c.translate(33,-47);
 if(phase===1||side>0&&phase===2){
 shape(gold,-15,-7,0,-24,6,-14,19,-24,17,-10,31,-15,24,1,29,16,9,11,-8,17);
 shape(iron,-12,-5,2,-14,18,-9,23,6,8,3,-4,11);stroke(lit,2,-8,-5,2,-13,17,-8);gem(7,-3,5);
 }else{shape(ink,-14,2,0,-17,20,-10,16,12,-5,16);stroke(hot,3,1,-10,9,-5,3,5,15,7)}
 c.restore()
 }
 if(overhead&&prep>=.3){arm(-25,-45,-12,-29,x-9,y+18);orb(x,y,8,ink);stroke(gold,3,x-5,y-3,x+6,y+2)}
 // 黑虎面具、耳、颊毛、王纹、獠牙。
 c.translate(5+hit*7,-69+kn*11);c.rotate(kn*.28+hit*.11);
 for(let d of [-1,1]){
 c.save();c.scale(d,1);orb(18,-13,10,ink);orb(18,-13,6,'#a55138');
 shape(ink,10,-12,30,-7,23,-2,35,5,24,9,31,17,12,14,14,23,0,15);
 stroke('#694253',3,16,0,25,5,16,7);c.restore()
 }
 shape(fur,-21,-11,-8,-20,11,-18,22,-10,19,11,7,21,-11,17,-21,6);
 shape('#8a532c',-19,-17,-21,-32,-8,-23,-2,-40,6,-22,21,-29,17,-14,0,-9);gem(0,-21,5);
 for(let j=0;j<3;j++)stroke(gold,1.7,-6+j,-11+j*4,6,-11+j*4);stroke(gold,2,1,-13,1,-2);
 for(let d of [-1,1]){
 c.save();c.scale(d,1);stroke(gold,3,4,1,19,-6);stroke('#ff351a',4,5,4,15,0);stroke('#fff59a',1.5,8,3,13,1);
 stroke('#b18654',2,13,8,23,4);stroke('#b18654',2,13,11,20,9);c.restore()
 }
 const jaw=(k===6||k===9)?hit*9:0;
 shape('#5e101c',-11,12,13,11,9,19+jaw,-6,21+jaw);
 shape('#d2aa83',-12,10,-3,6,3,7,13,10,8,14,1,12,-5,14);
 shape(ink,-5,6,6,6,2,10);
 for(let d of [-1,1])shape('#fff3c8',d*6,12,d*11,12,d*8,22+jaw*.5);
 stroke('#e94226',1.4,-16,-8,-9,10);c.restore()
}

function throne(g){
 const [p,b]=g.p,r=g.run;
 g.title='玄狱霸皇 · 阎罗天';g.flat=true;g.stage=null;g.width=640;g.cam=null;g.chaos=false;g.props=[];g.relic=null;
 p.x=155;b.x=451;b.life=b.maxHP=[4250,7800,15600,24500][r.d];b.d=-1;
 const max=180+r.d*35;
 g.king=b.crown={k:-1,frame:0,wind:0,phase:1,dead:0,broken:0,breakMax:max,guard:max,fx:[],wait:45,serial:0,stride:false};
}
function kFx(g,n,x,y,z=1,d=1,skip=0){
 g.king.fx.push({n,x,y,z,d,t:skip})
}
function fracture(g,n){
 const h=g.king,b=g.p[1];if(!h||h.broken||!b.life||h.change||h.dead)return;
 h.guard=Math.max(0,h.guard-n);
 if(!h.guard){
 h.broken=318-24*g.run.d;h.k=-1;h.capture=0;h.frame=0;h.zones=[];h.stride=false;
 kFx(g,'crit-hit',b.x,b.y-89,1.65);g.fx('notice',b.x,b.y-165,1,2,'破韧 · 伤害 +30%',56);g.shake=6
 }
}
function royalCast(g,k){
 const [p,b]=g.p,h=g.king,d=b.d=Math.sign(p.x-b.x)||b.d;
 const [name,w,recover,r,dam]=tyrantSkills[k];
 h.k=k;h.stride=false;h.frame=0;h.wind=Math.round(w*(1.08-.06*g.run.d));h.zones=[];h.target=p.x;
 const add=(x,rad,wait=0,v=0,life=1)=>h.zones.push({x:cap(x,0,640),r:rad,at:h.wind+wait,v,life});
 if(k===0||k===3)add(b.x+d*r*.5,r*.57);
 if(k===1)add(b.x+d*137,r);
 if(k===2||k===6)add(b.x,r);
 if(k===4)add(b.x+40*d,r,0,6*d,92);
 if(k===5){add(p.x,r);add(p.x+105*d,r,18);add(p.x-105*d,r,18)}
 if(k===7)for(let j=0;j<3;j++)add(b.x+d*(94+93*j),r,j*25);
 if(k===8)for(let j=0;j<4;j++)add(p.x,r,j*36);
 if(k===9)add(b.x+d*111,r);
 h.duration=h.wind+recover+Math.max(...h.zones.map(z=>z.at-h.wind+z.life-1));
}
function emperorTick(g){
 const [p,b]=g.p,h=g.king,r=g.run;
 h.fx=h.fx.filter(e=>++e.t<200);
 if(!b.life){h.dead++;h.k=-1;h.stride=false;if(h.dead===1){kFx(g,'dark-explosion',b.x,308,1.15);g.shake=8}return}
 const frac=b.life/b.maxHP;
 if(!h.change&&h.phase<3&&frac<=(h.phase===1?.65:.30)){
 g.phase=++h.phase;h.serial=0;h.change=63;h.k=-1;h.broken=0;h.guard=h.breakMax;h.stride=false;
 g.shake=8;kFx(g,'dark-explosion',b.x,310,1.16);
 g.fx('notice',b.x,130,1,2,h.phase===2?'镇狱魔君':'万妖之皇',58)
 }
 if(h.change){h.change--;h.wait=12;if(!h.change&&h.phase===3)royalCast(g,9);return}
 if(h.broken){if(!--h.broken){h.guard=h.breakMax;h.wait=35}return}
 if(h.capture&&p.stun&&!p.phaseTime&&!p.awake){p.x=cap(b.x+b.d*(65+16*Math.sin(h.capture/6)),15,625);p.y=295-Math.sin(h.capture/16*Math.PI)*49;p.vy=0;p.stun=Math.max(p.stun,3);if(!--h.capture){p.vy=5;g.shake=6;kFx(g,"ground-slam",p.x,310,.55)}}else h.capture=0;
 if(h.k<0){
 const dx=p.x-b.x;b.d=Math.sign(dx)||b.d;
 h.stride=Math.abs(dx)>123; if(h.stride)b.x=cap(b.x+b.d*(.59+.14*h.phase),71,569);
 if(--h.wait<=0){
 const list=[[0,1,2,3],[5,4,6,1,3,0],[9,7,8,4,6,5,1,0]][h.phase-1];
 let k=list[h.serial++%list.length];
 if(Math.abs(dx)>212&&[0,1,2,3,6].includes(k))k=h.phase===1?4:5;
 royalCast(g,k)
 }
 return
 }
 const k=h.k,d=b.d,f=++h.frame;
 if(f===h.wind-20&&[0,9].includes(k))kFx(g,'heavy-cleave',b.x+9*d,310,1.45,d);
 if(f===h.wind-9&&[1,7].includes(k))kFx(g,'hammer-smash',b.x+d*42,310,1.55,d);
 if(f===h.wind-3&&k===3)kFx(g,'claw-swipe',b.x+45*d,300,1.22,d);
 for(let a of h.zones){
 const elapsed=f-a.at;if(elapsed<0||elapsed>=a.life)continue;
 if(!elapsed&&k!==4){
 if([1,2,7,9].includes(k)){kFx(g,'ground-slam',a.x,310,k===9?1.7:1);g.shake=k===9?10:5}
 if([8,9].includes(k))kFx(g,'dark-explosion',a.x,310,k===9?1.45:.76);
 if(k===5||k===6)kFx(g,'crit-hit',a.x,265,1.1)
 }
 if(a.hit||Math.abs(p.x-a.x-a.v*elapsed)>a.r+10||p.y<([0,2,4,7].includes(k)?249:146)||p.inv||p.phaseTime||p.dodge||guardTier(g,p)===4)continue;
 a.hit=true;
 if(p.parry&&k!==3&&k!==9){fracture(g,35);p.beans=Math.min(6,p.beans+1);p.parry=0;return}
 let n=Math.round(tyrantSkills[k][3]*[.63,1.08,1.48,1.95][r.d]*(p.hold&&k!==3&&k!==9?.24:1)*(g.loot[1]?.82:1)*(1-g.armor));
 p.life=Math.max(0,p.life-n);p.flash=5;chargeSoul(p,n*.02);kFx(g,'crit-hit',p.x,p.y-27,1);g.freeze=4;
 if(!p.iron&&!p.hold&&!guardTier(g,p)){
 p.stun=k===5?32:14;p.vx=k===6?d*11:d*3;
 if(k===3){p.x=cap(b.x+d*58,15,625);p.vy=-7;p.ground=false;h.capture=16}
 if(k===2){p.vy=-8;p.ground=false}
 }
 }
 if(f>=h.duration){h.k=-1;h.frame=0;h.wait=[82,56,39,27][r.d]}
}
function imperialEffects(g){
 const h=g.king,b=g.p[1],k=h.k,d=b.d;
 c.save();c.textAlign='center';c.font='bold 11px serif';
 if(k>=0)for(const a of h.zones){
 const dt=h.frame-a.at;
 if(dt<0&&dt>=-h.wind){
 c.fillStyle='#ff362044';c.fillRect(a.x-a.r,293,a.r*2,17);
 c.fillStyle='#ffba42';c.fillRect(a.x-a.r,306,(1+dt/h.wind)*a.r*2,4);
 c.strokeStyle='#ff8953';c.lineWidth=1.5;c.beginPath();c.ellipse(a.x,303,a.r,8,0,0,7);c.stroke()
 }
 if(k===8&&dt<0){c.fillStyle='#bd15381a';c.fillRect(a.x-a.r,146,a.r*2,158)}
 if(k===9&&dt>=-18&&dt<18){c.save();c.globalAlpha=1-Math.abs(dt)/19;c.strokeStyle='#ffbc55';c.lineWidth=6;c.beginPath();c.moveTo(b.x+80*d,60);c.lineTo(a.x,310);c.stroke();c.restore()}
 if(k===4&&dt>=0&&dt<a.life){c.strokeStyle='#ffd271';c.lineWidth=6;c.beginPath();c.arc(a.x+a.v*dt-d*36,270,42,d===1?-1:2.14,d===1?1:4.14);c.stroke()}
 if(k===5&&dt>=0&&dt<27){c.strokeStyle='#ffb84b';for(let j=0;j<9;j++){c.beginPath();c.ellipse(a.x+Math.sin(j)*5,310-10*j,3,6,j*.4,0,7);c.stroke()}}
 if(k===6&&dt>=0&&dt<24){c.strokeStyle='#ffd685';c.lineWidth=3;c.beginPath();c.arc(b.x,240,9*dt,0,7);c.stroke()}
 }
 if(display.effects&&h.k>=0&&h.frame<h.wind){for(let i=0;i<18;i++){const u=(i*43+h.frame*2)%100*.01;c.fillStyle=i%3?'#ff7934':'#ffdd8b';c.fillRect(b.x+Math.cos(i*15+h.frame*.05)*80*(1-u),b.y-90+Math.sin(i*15+h.frame*.05)*73*(1-u),2,3)}}
 if(display.effects)for(const e of h.fx)tSheet(e.n,e.x,e.y,e.t,e.d,e.z);
 const status=h.dead?'霸皇陨落':h.change?'破甲 · '+['玄甲霸皇','镇狱魔君','万妖之皇'][h.phase-1]:h.broken?'破韧 '+(h.broken/60).toFixed(1)+'s · 伤害 +30%':k<0?'万骨帝阙  /  '+['玄甲霸皇','镇狱魔君','万妖之皇'][h.phase-1]:tyrantSkills[k][0]+' · '+(h.frame<h.wind?tyrantSkills[k][5]:'收招在即');
 c.fillStyle='#130e1ee0';c.fillRect(219,82,202,23);c.fillStyle='#ffe4af';c.fillText(status,320,96);c.fillStyle=h.broken?'#66e5d2':'#ffbe55';c.fillRect(219,102,202*(h.broken?h.broken/(318-24*g.run.d):h.guard/h.breakMax),3);c.restore()
}
