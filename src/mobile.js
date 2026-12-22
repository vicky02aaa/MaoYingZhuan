// Mobile HUD is opt-in on touch-first screens. The original keyboard handler stays in place.
(()=>{
const touchUI=matchMedia('(pointer:coarse)').matches ||
 /Android|iPhone|iPod|iPad/i.test(navigator.userAgent) ||
 (navigator.maxTouchPoints>0&&(!matchMedia('(any-hover:hover)').matches||navigator.platform==='MacIntel')) ||
 ('ontouchstart' in window&&!matchMedia('(pointer:fine)').matches);
if(!touchUI)return;
document.body.classList.add('hand');
// Original silhouettes in a 48-unit square. Columns: basic, ranged, art, ultimate, awakening, school.
const ink=[
['#acbcff','M-20 18Q-3 12 16-21Q21 4-20 18M-17 7L-9-4-11 3Z','M22-17L8 3 3 2-14 17-18 13-2-1-2-7ZM-17-2L-7-6-9-2Z','M-21 6L-20-13 0 2 20-13 17 5 8 1 0 19-7 2Z','M10-21A22 22 0 1 0 22 10Q-11 21 10-21M2 11L13-12 10 4Z','M-21-14L-7-9 0-18 7-9 21-14 12 8 0 18-12 8ZM-13-3L-6 4-3 1ZM13-3L6 4 3 1Z','M0-21L5-6 20-8 8 2 14 17 0 9-14 17-8 2-20-8-5-6ZM0-7L-5 1 0 6 5 1Z'],
['#96efff','M-17 14L10-19 20-22 17-12-13 18ZM-19 3L-4 18-7 21-22 6Z','M-22-4L4-4 1-12 23 0 1 12 4 4-22 4-12 0Z','M-21 19L-8-12-1-16-8 6 6-19 13-22 0 13 21-7 10 14Z','M-4 5L0-23 4 5 17-6 12 9 3 11 0 22-3 11-12 9-17-6Z','M-22-13Q-13-4-2-4L-2 17-17 4-7 4-20-2ZM22-13Q13-4 2-4L2 17 17 4 7 4 20-2Z','M0-22L17 1 0 22-17 1ZM0-11L-7 2 0 10 7 2Z'],
['#ff9967','M-18 17L-22 3-11-7-9 0 4-21 7-9 19-14 10 8-4 17Z','M-22-13L0-7Q22-16 21 3Q16 21-4 12L-16 5-6 3ZM12-2L1 6 12 8Z','M-3-23Q3-10-9-2L-14-12Q-25 19 1 21Q24 18 15-11L10-3Q9-15-3-23M-4 16L2 1 6 14Z','M-21-18L-3-8 0-22 4-8 21-18 13 4 4 7 0 21-5 8-16 4ZM-10-4L0 4 10-4 0 0Z','M-20 3L-16-13-9-5 1-21 9-5 18-12 20 5 9 17-9 17ZM0-5L-8 10 7 10Z','M-21 16Q5 9 8-21Q24-4 10 8L19 4Q12 23-21 16Z'],
['#b6a0ff','M-19-1L-4-17 0-11 8-17 19-5 9 3-1 2-6 17-18 13Z','M-20-6L9-18 3-6 22-8-6 18-1 4-18 8-9-3Z','M-4-22L14-22 2-5 16-5-10 23-4 5-17 5Z','M-22-12L-8-8-15 4-22 0ZM22 12L8 8 15-4 22 0ZM2-22L-14 2-3 2-7 22 14-5 4-5 13-22Z','M0-22L7-11 19-9 14 4 17 16 3 15-8 21-14 8-21-1-10-10ZM4-14L-10 3-1 3-4 13 11-5 2-5Z','M-22 9L-13-7-4-2 1-17 10-8 22-14 12 13 0 18Z'],
['#ff87a0','M-21-19Q3-8 13 18L4 11ZM21-19Q-3-8-13 18L-4 11Z','M-21 5Q-4-21 18-15L9-8Q-4-7-21 5ZM-17 18Q1-9 22-5L13 3Z','M0-22Q13-15 4-3Q14-14 22-4Q20 9 5 5Q17 11 10 21L0 10-10 21Q-17 11-5 5Q-20 9-22-4Q-14-14-4-3Q-13-15 0-22Z','M-10-20A22 22 0 0 0 19 12Q-14 18-10-20M20-21L-12 19 3-8Z','M0-22Q-36 17 0 21Q36 17 0-22M-7 13Q-12 1 1-7Q-4 1-7 13Z','M-21-8L-5-14 0-1 5-14 21-8 10 3 18 14 5 11 0 19-5 11-18 14-10 3Z'],
['#f6dec0','M-22 9L23-12 9 0-20 14ZM-12 0L-3 17-7 19-16 2Z','M-22 4L22-18 11-4 22-4-15 18-6 6Z','M-21 17L12-19 19-20-8 12 17-1 9 10Z','M-21-2L21-7 19-2-21 2ZM-3-19L1-22 3-9-4-8ZM-4 4L3 2 0 22Z','M-22 0Q0-28 22 0Q0 28-22 0M-13 0Q0-16 13 0Q0 16-13 0M0-7L5 0 0 7-5 0Z','M-19-14L19-14 19-8 6-7 4 17-3 21-5-7-19-8ZM-14-3H-9V12H-14ZM10-3H15V12H10Z'],
['#ff7157','M-18 13L10-18 20-22 17-8-11 19ZM-18-1L-1 16-5 20-22 3Z','M-18 8L-1-9-4-15 13-18 20-10 17 6 11 4-10 20Z','M-20-21L-7-7 0-14 7-7 20-21 17 1 9 6 0 19-9 6-17 1ZM-10 0L0 6 10 0 0 2Z','M-22 9L-19-9-10-1 0-22 10-1 19-9 22 9 0 21ZM0-6L-7 8 7 8Z','M-20-18L-9-10 0-14 9-10 20-18 17 8 8 19 5 8-5 8-8 19-17 8ZM-14-5L-5 4-2-1ZM14-5L5 4 2-1Z','M-20-12L0-20 20-12 14-6 0-11-14-6ZM-17-2L0-8 17-2 11 5 0 0-11 5ZM-14 9L0 3 14 9 0 21Z'],
['#9aeaff','M-18 19L-3-6 18-21 10-1ZM-17-9L-7-11-12 0Z','M-21 5L-8-9 22-15 9 3-15 14ZM-8 4L9-6-3 5Z','M0-23L5-8 19-12 9 0 19 12 5 8 0 23-5 8-19 12-9 0-19-12-5-8ZM0-6L5 0 0 6-5 0Z','M-22-10L-11-4-9 12-17 6ZM0-23L7-8 0 21-7-8ZM22-10L11-4 9 12 17 6Z','M0-22L10-1 22-6 16 12 0 21-16 12-22-6-10-1ZM0-11L-4 0 0 12 4 0Z','M-22 12L-11-9-5 4 0-18 5 4 11-9 22 12 0 20Z'],
['#a7ee97','M-21-8Q1-26 21-10L4-8-11 20-15 18-6-9Z','M-22-9L-3-5 0-18 21-1 3 1 8 18-10 5-15 9Z','M-22-12Q-7-22 0-3Q9-19 21-12L6 18-6 18ZM-13-6L-5 10-4 0ZM13-6L5 10 4 0Z','M-20 18Q12 17 6-2Q1-10-13-3Q1-26 18-10Q33 17-20 18Z','M-19-9L-8-19 8-19 19-9 16 7 6 10 5 20-5 20-6 10-16 7ZM-13-7L-7 4-2-3ZM13-7L7 4 2-3Z','M-21-17L-1-4-9 18-17 8ZM21-17L1-4 9 18 17 8Z'],
['#ffd377','M-18 2L-14-10-9-4-8-17-2-16 0-21 6-18 13-12 16 1 9 17-9 17Z','M-20-5L-9-17 9-17 20-5 20 5 0 20-20 5ZM-13-2L0 12 13-2 0 5Z','M-22 0L-9 5-14-14-4-6 0-23 4-6 14-14 9 5 22 0 15 14 0 20-15 14Z','M-21 11Q-12 6-13-5Q-10-16-4-16L0-23 4-16Q12-14 13-5Q12 6 21 11ZM-6 15H6L0 22Z','M0-22L16-12 20 6 0 22-20 6-16-12ZM0-14L-10-4-6 7 0 13 6 7 10-4ZM0-7L4 1 0 7-4 1Z','M-16-16L-9-20 0-12 9-20 16-16 7-5 7 5 16 16 9 20 0 12-9 20-16 16-7 5-7-5Z']
];

const common={5:'M0-21L19 0 5-6 0 19-5-6-19 0Z',6:'M-22-13H-9L3 0-9 13H-22L-10 0ZM-4-13H9L22 0 9 13H-4L8 0Z',15:'M-2-21L16-13 2 20-16 13ZM-8-3L8 5 10 1-6-7ZM-21 3L-14-14-21-9ZM11 15L21 1 19 11Z',10:'M-21-7L-8-19V-12H17V-3H-8V3ZM21 7L8 19V12H-17V4H8V-2Z',11:'M-6-18H6V-6H18V6H6V18H-6V6H-18V-6H-6Z',12:'M-20-20L0-6 20-20 7 0 20 20 0 7-20 20-7 0Z'};
const columns=[4,7,8,9,13,14],titles=['左','右','上派生','下 / 防御','普攻','跳跃','冲刺','远招','九式','奥义','换人','援助','合击','觉醒','门派','替身'];
function glyph(k,j){
 const i=columns.indexOf(j),d=j<4?'M-18 2L0-17 18 2 13 7 0-4-13 7ZM-5 4L0 0 5 4V17H-5Z':i<0?common[j]:ink[k][i+1];
 return '<svg viewBox="-25 -25 50 50" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" transform="rotate('+([-90,90,0,180][j]||0)+')" d="'+d+'"/></svg>'
}
const pad=$('touch'),byId=id=>document.getElementById(id);
document.body.append(pad);
pad.innerHTML='<div id="readout"></div>';
const menu=document.createElement('button');menu.id='arrange';menu.textContent='布局';$('settings').before(menu);
const editor=document.createElement('div');editor.id='tune';editor.hidden=true;
editor.innerHTML='<b id="picked">普攻</b><label>大小<input id="diam" type="range" min="70" max="145" step="5"></label><label>底色<input id="alpha" type="range" min="8" max="95"></label><button id="flip">移栏</button><button id="defaultPad">重置</button><button id="cancelPad">取消</button><button id="keepPad">保存</button>';
document.body.append(editor);
editor.onclick=e=>e.stopPropagation();
const hint=document.createElement('div');hint.id='rotateHelp';hint.textContent='请横屏游玩 · 旋转设备后继续';document.body.append(hint);
let config,profile='',side='',editing=false,selection,drag=null,wasPaused=false,portrait=false;
const heldBy=new Map(),nodes=[],clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function clearPad(){heldBy.clear();for(const b of nodes)b.classList.remove('pressed')}
window.releasePad=clearPad;
function reset(){return {alpha:43,pos:{}}}
function load(){
 config=reset();
 try{
  const c=JSON.parse(localStorage.getItem(profile));
  if(c&&Number.isFinite(c.alpha)&&c.pos&&typeof c.pos==='object'){
   config.alpha=clamp(c.alpha,8,95);
   for(const [k,v] of Object.entries(c.pos))if(/^([01])-\d+$/.test(k)&&Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))config.pos[k]=[clamp(v[0],0,1),clamp(v[1],0,1),clamp(v[2],70,145)]
  }
 }catch{}
}
function layout(){
 const W=pad.clientWidth,H=pad.clientHeight;if(!W||!H)return;
 const duo=side.includes('dual'),tab=side.includes('tablet');
 const width=duo?W/2:W;
 const u=Math.min(width/(duo?395:600),H/(duo?275:314),tab?1.45:1.16);
 const D=duo?36:48,L=1.64*D;
 const coords=[[L-D,L],[L+D,L],[L,L+D],[L,L-D],[49,53,66],[121,32,48],[182,43,45],[113,100,50],[45,131,52],[34,205,48],[164,164,39],[205,128,39],[215,182,39],[33,L+D+67,46],[106,170,46],[100,L+D+39,44]];
 for(const b of nodes){
  const j=b.j,v=config.pos[b.key],c=coords[j];
  if(duo&&j>=10&&j<=12){c[0]=158;c[1]=83+(j-10)*45;c[2]=35}
  const right=j>=4&&j<=9||j===14;
  let x=width*b.player+(right?width-c[0]*u:c[0]*u),y=H-c[1]*u;
  const size=(c[2]||D-2)*u*(v?v[2]/100:1);
  const hit=Math.max(duo?31:40,Math.min(size*1.14,Math.max(size,48*u)));
  if(v){x=v[0]*W;y=v[1]*H}
  Object.assign(b.style,{left:clamp(x,hit/2,W-hit/2)+'px',top:clamp(y,hit/2,H-hit/2)+'px',width:hit+'px',height:hit+'px'});
  b.style.setProperty('--size',size+'px')
 }
 pad.style.setProperty('--tone',config.alpha/100)
}
function rebuild(){
 clearPad();for(const b of nodes)b.remove();nodes.length=0;
 for(let player=0;player<(side.includes('dual')?2:1);player++)for(let j=0;j<16;j++){
  if(j>=10&&j<=12&&!G.rows)continue;
  const b=document.createElement('button');b.j=j;b.player=player;b.key=player+'-'+j;b.type='button';b.className='finger'+(j<4?' direction':'');b.dataset.key=b.key;
  b.setAttribute('aria-label',(player+1)+'P '+titles[j]);b.innerHTML='<span><i></i><em></em><small></small><strong></strong></span>';
  nodes.push(b);pad.append(b)
 }
 layout()
}
function update(){
 const tag=(Math.min(innerWidth,innerHeight)>=580?'tablet':'phone')+(G.mode===2&&!G.run?'dual':'solo')+(G.rows?'team':'');
 if(tag!==side){side=tag;profile='mao.touch.11.'+tag;load();rebuild()}
 pad.hidden=!editing&&(paused||!!G.end||!$('veil').hidden);
 if(pad.hidden)return;
 for(const b of nodes){
  const p=G.p[b.player],j=b.j,k=p.kind;
  if(k!==b.hero){
   b.hero=k;b.querySelector('i').innerHTML=glyph(k,j);
   b.style.setProperty('--ink',j===9?'#ff886a':j===13?'#ffbd69':j===4?'#ffe1a6':j===14?'#d5b1ff':j<4?'#ffe1a6':j===8||j===7?ink[k][0]:'#92e9de')
  }
  const cd=j===8?p.cd:j===15?p.escapeCD:j===14?p.extraCD:0;
  const num=cd>0?String(Math.ceil(cd/60)):'';
  if(b.num!==num){b.num=num;b.querySelector('strong').textContent=num;b.classList.toggle('cool',!!num)}
  const title=editing||[4,9,13].includes(j)||j>=10&&j<=12?titles[j]:j===8?(p.phase3?'三':p.phase2?'二':'九式'):'';
  if(title!==b.titleText){b.querySelector('small').textContent=title;b.titleText=title}
  const pct=j===13?Math.floor(p.awake?p.awake/9:p.power):cd?Math.round(100*cd/(j===15?900:j===8?360:Math.max(1,scrolls[p.scroll][2]*60))):0;
  if(b.pct!==pct){b.pct=pct;b.style.setProperty('--progress',pct+'%')}
  const lit=j===9&&p.beans>=4||j===13&&p.power>=100||j===8&&(p.phase2||p.phase3);
  if(lit!==b.lit){b.lit=lit;b.classList.toggle('lit',!!lit)}
 }
 const [p,o]=G.p,a=p.show>=o.show?p:o,t=G.p[1-a.i];
 const info=editing?'拖动按键 · 点选调大小':G.intro?'':a.show?((G.mode===2?(a.i+1)+'P　':'')+a.combo+' 连击　'+a.sum+' 伤害'+(t.stun?'　硬直 '+t.stun+'F':'')):!G.mode&&p.a?G.timeline(p).phase+(G.lab?.best?'　最高 '+G.lab.best:''):'';
 write('readout',info);
}
window.paintPad=update;
function release(id){
 const b=heldBy.get(id);if(!b)return;heldBy.delete(id);
 if(!Array.from(heldBy.values()).includes(b)){input(b.player,b.j,false);b.classList.remove('pressed')}
}
function press(e,b){
 heldBy.set(e.pointerId,b);b.classList.add('pressed');input(b.player,b.j,true)
}
function selectButton(b){selection=b;for(const n of nodes)n.classList.toggle('selectedKey',n===b);
 byId('picked').textContent=(side.includes('dual')?(b.player+1)+'P ':'')+titles[b.j];byId('diam').value=config.pos[b.key]?.[2]||100}
function move(b,x,y,r){config.pos[b.key]=[clamp(x/pad.clientWidth,0,1),clamp(y/pad.clientHeight,0,1),r];layout()}
pad.onpointerdown=e=>{
 const b=e.target.closest('.finger');if(!b||(!editing&&paused)||e.button!==0)return;
 e.preventDefault();e.stopPropagation();pad.setPointerCapture(e.pointerId);
 if(editing){if(drag)return;selectButton(b);drag={id:e.pointerId,b,dx:parseFloat(b.style.left)-e.clientX,dy:parseFloat(b.style.top)-e.clientY};return}
 unlock();press(e,b)
};
pad.onpointermove=e=>{
 if(editing){if(drag?.id===e.pointerId)move(drag.b,e.clientX+drag.dx,e.clientY+drag.dy,+byId('diam').value);return}
 const b=heldBy.get(e.pointerId);if(!b||b.j>=4||paused)return;
 const n=document.elementFromPoint(e.clientX,e.clientY)?.closest('.direction');
 if(n&&n.player===b.player&&n!==b){release(e.pointerId);press(e,n)}
};
pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=e=>{release(e.pointerId);if(drag?.id===e.pointerId)drag=null};
pad.oncontextmenu=pad.onclick=e=>{e.preventDefault();e.stopPropagation()};
function closeEditor(save){
 if(save)try{localStorage.setItem(profile,JSON.stringify(config))}catch{alert('浏览器无法保存，布局只在本页生效。')}
 else load();
 editing=false;drag=null;editor.hidden=true;document.body.classList.remove('arranging');
 paused=wasPaused;clearInput();layout();update()
}
menu.onpointerdown=menu.onclick=e=>{
 e.stopPropagation();e.preventDefault();if(editing||paused||G.end)return;wasPaused=paused;clearInput();paused=editing=true;
 editor.classList.add('bottom');document.body.classList.add('arranging');editor.hidden=false;byId('alpha').value=config.alpha;selectButton(nodes[4]);update()
};
byId('alpha').oninput=e=>{config.alpha=+e.target.value;layout()};
byId('diam').oninput=e=>move(selection,parseFloat(selection.style.left),parseFloat(selection.style.top),+e.target.value);
byId('flip').onclick=()=>editor.classList.toggle('bottom');
byId('defaultPad').onclick=()=>{config=reset();byId('alpha').value=config.alpha;selectButton(selection);layout()};
byId('cancelPad').onclick=()=>closeEditor(false);byId('keepPad').onclick=()=>closeEditor(true);
addEventListener('keydown',e=>{if(editing){e.stopImmediatePropagation();if(e.code==='Escape')closeEditor(false)}},true);
function resize(){
 const tall=(window.visualViewport?.height||innerHeight)>(window.visualViewport?.width||innerWidth)||matchMedia('(orientation:portrait)').matches;
 hint.style.display=tall?'grid':'none';
 clearInput();drag=null;if(editing&&(tall||(Math.min(innerWidth,innerHeight)>=580)!==side.includes('tablet')))closeEditor(false);
 if(tall){
  if(!paused&&!G.end){portrait=true;paused=true}
 }else if(portrait){portrait=false;if($('veil').hidden)paused=false}
 update();layout()
}
addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,180));resize();
})();