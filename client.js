'use strict';
const $=s=>document.getElementById(s),modeNames=['训练场','人机对决','双人对战'],ids=['l','r','u','s','j','k','lDash','uShot','i','o'],labels=['向左','向右','上派生','防御','普攻','跳跃','冲刺','远招','三段技','奥义'],
def=[['KeyA','KeyD','KeyW','KeyS','KeyJ','Space','KeyL','KeyU','KeyI','KeyO'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6']],
mouseNames=['左键','中键','右键','侧键1','侧键2'],
keyName=s=>({Space:'空格',ShiftLeft:'左Shift',ShiftRight:'右Shift'})[s]||(/^Mouse[0-4]$/.test(s)?mouseNames[+s[5]]:s.replace('Numpad','小键盘').replace('ArrowUp','↑').replace('ArrowDown','↓').replace('ArrowLeft','←').replace('ArrowRight','→').replace(/Key|Digit/,'')),
icons={
sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
keys:'M2 5h20v14H2z M5 9h1m3 0h1m3 0h1m3 0h1M5 12h1m3 0h1m3 0h1m3 0h1M8 15h8',
full:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6',
pause:'M7 5h2v14H7z M15 5h2v14h-2z',play:'M6 4v16l14-8z'};
function icon(id,key=id){$(id).innerHTML='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+icons[key]+'"/></svg>'}
for(let id of ['sound','keys','full','pause'])icon(id);
let tape=[],record=false,loop=false,cursor=0,events=[];
let G,held=[{},{}],paused=false,panel='',waitKey=null,debug=false,shake=true,enabled=true,ctx,music=0,bind=def.map(a=>a.slice()),kinds=[0,1],flat=false;
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
const display={quality:2,wash:true,classic:false,effects:true,depth:!quiet,flash:!quiet,large:false,volume:75};
shake=!quiet;
let keysChanged=false;
let settingsChanged=false;
function applyView(){
 document.body.classList.toggle("night",!display.wash);
 document.body.classList.toggle('large',display.large);
 if(!display.flash)document.body.classList.add('dim');else document.body.classList.remove('dim')
}
async function restoreView(){
 try{
   const saved=prefs?.getJson?await prefs.getJson('maoView2'):JSON.parse(localStorage.getItem('maoView2'));
   if(!saved||settingsChanged)return;
   for(const key of ['effects','depth','flash','large','classic','wash'])if(typeof saved[key]==='boolean')display[key]=saved[key];
   if(typeof saved.shake==='boolean')shake=saved.shake;
   if(typeof saved.enabled==='boolean'){enabled=saved.enabled;icon('sound',enabled?'sound':'mute')}
   if([1,2,3,4].includes(saved.quality))display.quality=saved.quality;
   if(Number.isFinite(saved.volume))display.volume=cap(saved.volume,0,100);
   applyView()
 }catch{}
}
async function keepView(){
 settingsChanged=true;applyView();
 try{
   const data={...display,shake,enabled};
   if(prefs?.setJson){const receipt=await prefs.setJson('maoView2',data);return receipt?.ok!==false&&receipt?.provider!=='mock'}else localStorage.setItem('maoView2',JSON.stringify(data));return true
 }catch{return false}
}
const baseRules={hp1:1300,hp2:1300,time:90,tier:3},temper=['悠闲','谨慎','标准','主动','猛攻'];
let rules={...baseRules};
try{
 const saved=JSON.parse(localStorage.getItem('maoBout7'));
 for(const [key,lo,hi,step] of [['hp1',500,5000,100],['hp2',500,5000,100],['time',0,300,15],['tier',0,4,1]]){
  const v=saved?.[key];if(Number.isInteger(v)&&v>=lo&&v<=hi&&v%step===0)rules[key]=v
 }
 if(saved?.time===60&&saved.clockSchema!==2)rules.time=90;
}catch{}
rules.hp2=rules.hp1;
const timeText=()=>rules.time?rules.time+' 秒':'不限时';
function setBout(next=false){
 if(!next||!G.boutRules)G.boutRules={...rules};
 const current=G.boutRules;
 G.left=(G.mode&&current.time?current.time:Infinity)*60;G.tier=current.tier;
 for(const p of G.p)for(const a of [p,p.bench])if(a)a.maxHP=a.life=p.i?current.hp2:current.hp1
}
const defaultView={...display,shake,enabled};
let draft=null;
function custom(){settings(0)}
function viewSettings(){settings(1)}
function bindings(message){settings(3,message)}
function settings(tab=0,message=''){
 const back=paused&&!draft&&!['pause','train','step'].includes(panel)?Array.from($('card').childNodes):null;
 if(!draft)draft={face:structuredClone(faceConfig),group:faceGroup(G),r:{...rules},v:{...display,shake,enabled},b:bind.map(x=>x.slice()),side:0,origin:panel,back};
 const d=draft,{r,v,b,side}=d;d.tab=tab;
 const titles=['对战规则','画面表现','声音设置','按键映射','战斗操控'];
 const fmt=(id,val)=>id==='time'?val?val+' 秒':'不限时':id==='tier'?temper[val]:id==='volume'?val+'%':val;
 const slider=(id,label,lo,hi,step,val=r[id])=>{
 const def=id==='volume'?75:baseRules[id],x=(def-lo)/(hi-lo);
 return '<div class="meter">'+label+'<div class="jTrack"><input aria-label="'+label+'" id="opt_'+id+'" type="range" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+val+'"><button title="恢复默认 '+fmt(id,def)+'" style="left:calc('+100*x+'% + '+(8-16*x)+'px)" data-resetval="'+def+'"></button></div><output>'+fmt(id,val)+'</output></div>'
 };
 const toggle=(id,label)=>'<button class="flag" data-action="cfg-'+id+'" aria-pressed="'+v[id]+'">'+label+'<i></i></button>';
 const choices=(arr,key,current)=>'<div class="segments">'+arr.map(([value,label])=>button(label,'cfg-'+key+value,current===value?'selected':'')).join('')+'</div>';
 let html='';
 if(tab===0)html=slider('time','回合时长',0,300,15)+
 slider('hp1','双方气血',500,5000,100)+slider('tier','AI 进攻倾向',0,4,1)+
 '<p id="detail"></p><small>训练场不限时。'+(trial?'本次试炼沿用开局规则。':'规则下场生效，保存不会清空当前比分。')+'</small>';
 if(tab===1)html='<small>渲染精度</small>'+choices([[1,'轻量 1×'],[2,'标准 2×'],[3,'高清 3×'],[4,'极致 4×']],'quality',v.quality)+
 '<div class="flags">'+[['wash','水墨背景'],['classic','经典造型'],['effects','招式特效'],['depth','背景景深'],['shake','镜头震动'],['flash','闪光与抽色'],['large','大字模式']].map(x=>toggle(...x)).join('')+button('低刺激预设','cfg-calm')+'</div><small>低刺激预设关闭景深、震动、特效与闪光，保留必要战斗提示。</small>';
 if(tab===2)html='<div class="flags">'+toggle('enabled','游戏声音')+button('试听音效','cfg-test')+'</div>'+slider('volume','主音量',0,100,1,v.volume)+'<p>关闭声音会保留音量。试听使用当前草稿的音量。</p>';
 if(tab===3)html=choices([[0,'1P · 一方'],[1,'2P · 二方']],'side',side)+'<div class="binds">'+b[side].map((key,j)=>button(labels[j]+' <strong>'+keyName(key)+'</strong>','key'+side+j)).join('')+'</div><p id="msg" role="status">'+(message||'选择动作后按新键。重复键位自动交换，Esc 取消录入。')+'</p><div id="mouseChoices">'+[0,2,1,3,4].map(n=>'<button disabled data-action="mouse'+n+'">'+mouseNames[n]+'</button>').join('')+'</div>';
 if(tab===4){
 const f=d.face[d.group][side];
 html=choices(['训练','人机','双人','队伍','江湖'].map((x,i)=>[i,x]),'group',d.group)+
 choices([[0,'1P'],[1,'2P']],'side',side)+choices([[0,'经典自动'],[1,'同向辅助'],[2,'完全自由']],'face',f.mode)+
 '<div class="flags">'+[['basic','普攻逐段转向'],['skill','技能逐段转向'],['air','空中转向'],['turn','冲刺结束回头']].map(([k,n])=>'<button class="flag" data-action="cfg-ff'+k+'" aria-pressed="'+f[k]+'">'+n+'<i></i></button>').join('')+'</div><small>远距出手时自动瞄准前方 220 范围内最近的敌人。自由模式可背向敌人空挥。2P 仅双人操控生效。</small>'
 }
 dialog('settings','游戏设置','<section id="prefs"><aside><b>八 门</b>'+titles.map((name,i)=>button('<em>0'+(i+1)+'</em>'+name,'cfg-tab'+i,tab===i?'selected':'')).join('')+'</aside><article><h3>'+titles[tab]+'</h3>'+html+'</article></section>'+
 '<div class="prefFoot">'+button('重置本页','cfg-reset')+'<small id="dirty" role="status"></small>'+button('取消','cfg-exit')+button('保存设置','cfg-save','primary')+'</div>');
 function sync(){
   const diff=JSON.stringify(d.face)!==JSON.stringify(faceConfig)||JSON.stringify(r)!==JSON.stringify(rules)||JSON.stringify(b)!==JSON.stringify(bind)||JSON.stringify(v)!==JSON.stringify({...display,shake,enabled});
   $('dirty').textContent=diff?'有未保存的更改':'与已保存设置一致';
   if(!tab){
 $('detail').textContent='双方奥义斩杀线 '+r.hp1*.25+' / '+r.hp1*.30+'（常态 / 觉醒）　│　点击金线恢复默认';

   }
 }
 for(const el of $('prefs').querySelectorAll('input'))el.oninput=()=>{const id=el.id.slice(4);(id==='volume'?v:r)[id]=+el.value;r.hp2=r.hp1;el.parentElement.nextElementSibling.value=fmt(id,+el.value);sync()};
 for(const b of $('prefs').querySelectorAll('[data-resetval]'))b.onclick=()=>{let e=b.previousElementSibling;e.value=b.dataset.resetval;e.oninput()};
 sync();
}
function exitSettings(){
 const origin=draft?.origin,back=draft?.back;draft=null;waitKey=null;
 if(back){panel=origin;$('card').replaceChildren(...back);return}
 if(origin==='train')training();else if(origin==='pause'||origin==='step')pauseMenu();else actions.close()
}
async function configAction(key){
 if(!draft||draft.busy)return;
 const d=draft,{r,v,b,tab}=d;
 if(key==='exit')return exitSettings();
 if(key==='save'){
   d.busy=true;
   const {shake:nextShake,enabled:soundOn,...nextView}=v;
   const keyChange=JSON.stringify(bind)!==JSON.stringify(b);
   rules={...r};Object.assign(display,nextView);shake=nextShake;enabled=soundOn;icon('sound',enabled?'sound':'mute');
   bind=b.map(a=>a.slice());guide();
   let ok=true;
   faceConfig=d.face;
   try{localStorage.setItem('maoFacing10',JSON.stringify(faceConfig));localStorage.setItem('maoBout7',JSON.stringify({...rules,clockSchema:2}))}catch{ok=false}
   const result=await Promise.all([keepView(),keyChange?save():true]);
   if(draft!==d)return;d.busy=false;
   if(!ok||result.includes(false)){$('dirty').textContent='已应用，部分设置仅本次有效';$('card').querySelector('[data-action=cfg-exit]').textContent='返回';return}
   exitSettings();return
 }
 if(key==='test'){
   if(!v.enabled||!v.volume){$('dirty').textContent='请开启声音并调高音量';return}
   const was=enabled,level=display.volume;
   try{enabled=true;display.volume=v.volume;unlock();tone(550,820,.2,.1)}finally{enabled=was;display.volume=level}
   return
 }
 if(key.startsWith('tab'))return settings(+key.slice(3));

 if(key.startsWith('face'))d.face[d.group][d.side].mode=+key.slice(4);
 else if(key.startsWith('group'))d.group=+key.slice(5);
 else if(key.startsWith('ff')){const f=d.face[d.group][d.side],id=key.slice(2);f[id]=!f[id]}
 else if(key.startsWith('quality'))v.quality=+key.slice(7);
 else if(key.startsWith('side'))d.side=+key.slice(4);
 else if(key==='reset'){
   if(!tab)d.r={...baseRules};
   if(tab===1)for(const k of Object.keys(v))if(!['volume','enabled'].includes(k))v[k]=defaultView[k];
   if(tab===2){v.volume=75;v.enabled=true}
   if(tab===4)d.face[d.group][d.side]=faceDefault()[d.group][d.side];
   if(tab===3)d.b=def.map(a=>a.slice())
 }else if(key==='calm')v.depth=v.shake=v.effects=v.flash=false;
 else if(typeof v[key]==='boolean')v[key]=!v[key];
 settings(tab)
}


































ids.push(...teamKeys);labels.push('换人','援助','合击','觉醒');
def[0].push('KeyQ','KeyE','KeyR','KeyH');def[1].push('Digit8','Digit9','Digit0','Digit7');ids.push('extra','escape');labels.push('门派技','替身');def[0].push('KeyK','KeyG');def[1].push('KeyP','ShiftRight');bind=def.map(x=>x.slice());
const prefs=globalThis.OpenDesignGameSDK?.storage;
restoreView();
const validCode=code=>typeof code==='string'&&/^(Key[A-Z]|Digit[0-9]|Arrow(Up|Down|Left|Right)|Numpad[0-9]|Space|Shift(Left|Right)|Mouse[0-4])$/.test(code);
async function loadKeys(){
 try{
  const read=async k=>prefs?.getJson?await prefs.getJson(k):JSON.parse(localStorage.getItem(k));
  let stored=await read('maoBindings2'),old=stored==null;
  let b=old?await read('maoBindings1'):stored;
  if(keysChanged||!Array.isArray(b)||b.length!==2||!b.every(l=>Array.isArray(l)&&[10,14,16].includes(l.length)&&l.every(validCode))||new Set(b.flat()).size!==b.flat().length)return;
  if(old&&b[0][5]==='KeyK'&&!b.flat().includes('Space'))b[0][5]='Space';
  for(let i=0;i<2;i++)while(b[i].length<16){
   const pool=[def[i][b[i].length],...Array.from('ACDEGHIJKLMNOPQRSUVWXYZ',v=>'Key'+v)];
   b[i].push(pool.find(x=>!b.flat().includes(x)))
  }
  bind=b;guide();if(old)save()
 }catch{}
}
function unlock(){
 if(!enabled||!window.AudioContext)return;
 if(!ctx){ctx=new AudioContext();let n=0;music=setInterval(()=>{if(!paused&&!G.end&&enabled){
 const tune=[220,330,392,440,0,392,330,0,196,294,330,392,0,294,247,0];
 if(tune[n])tone(tune[n],tune[n]*.997,.93,.023,'sine');n=(n+1)%16
 }},660)}
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
function tone(f,e,d,v,type='triangle'){
 if(!ctx||!enabled||!display.volume)return;v*=display.volume/100;
 let a=ctx.createOscillator(),b=ctx.createGain(),t=ctx.currentTime;
 a.type=type;a.frequency.setValueAtTime(f,t);a.frequency.exponentialRampToValueAtTime(e,t+d);
 b.gain.setValueAtTime(v,t);b.gain.exponentialRampToValueAtTime(.0001,t+d);
 a.connect(b);b.connect(ctx.destination);a.start(t);a.stop(t+d+.01)
}
function sound(t){
 if(t.startsWith('accent')){
  const k=+t[6],i=+t[7],hz=[1470,920,156,1830,1350,2160,104,1640,610,260][k];
  const strong=i===4||i===5||i===9;
  tone(hz*(1+i*.028),hz*(i===5?1.85:.46),strong?.16:.067,strong?.066:.038,['triangle','sine','sawtooth','square','triangle','sine','triangle','sine','triangle','sine'][k]);
  if(strong)tone(k===6?81:130,29,.19,.09,'sine');
  return
 }
 if(t.startsWith('impact')){
  const stage=+t.slice(6);
  tone(155-stage*12,32,.065+stage*.025,.045+stage*.016,'sine');
  tone(1140-stage*95,170,.034,.027,'sawtooth');
  if(stage===5)tone(68,24,.31,.18,'triangle');
  return
 }
 if(t.startsWith('env')){
  const i=+t.slice(3),hz=realms[i].hz;
  tone(hz,hz*(i===7?.36:1.01),1.25,.035,[6,7].includes(i)?'sawtooth':'sine');
  if([2,3,8,9].includes(i))tone(hz*2.01,hz*2,1.9,.018);
  if([1,5,10].includes(i))for(let j=0;j<4;j++)tone(hz*(2+j),hz*.8,.11+j*.12,.009);
  return
 }
 if(t.startsWith('hero')){
   const i=Number(t.slice(4))-4,h=roster[i+4];
   tone(h.pitch,h.pitch*.26,.15,.065,['triangle','sine','sawtooth','sine','triangle','square'][i]);
   tone(h.pitch*1.6,h.pitch*.85,.085,.05);return
 }
 if(t.startsWith('scroll')){
   const [from,to,duration,wave]=[
     [760,86,.31,'triangle'],[390,1480,.23,'sine'],
     [136,34,.4,'square'],[1680,140,.14,'sawtooth'],
     [2180,42,.38,'sawtooth'],[197,29,.54,'triangle'],
     [1020,2110,.35,'sine'],[1480,380,.26,'triangle']
   ][Number(t.slice(6))];
   tone(from,to,duration,.068,wave);
   tone(from*.5,to*.4,duration*1.4,.085);
   return
 }
 if(t==='tickDamage'){tone(320,170,.07,.032,'triangle');return}
 if(t==='dash'){tone(870,144,.105,.05,'sawtooth');tone(195,55,.14,.08)}
 else if(t==='claw')tone(480,160,.065,.065);
 else if(t==='turn')tone(310,860,.085,.04);
 else if(t==='sweep')tone(700,110,.105,.06);
 else if(t==='knee')tone(170,405,.09,.08);
 else if(t==='wave'){tone(780,166,.23,.052);tone(200,490,.145,.04)}
 else if(t==='oniSteel'){tone(105,27,.32,.32);tone(570,112,.16,.06,'sawtooth');tone(1730,794,.21,.035,'square')}
 else if(t==='crush'){tone(230,34,.18,.14);tone(448,74,.12,.05,'sawtooth')}
 else if(t==='break'){tone(1240,198,.29,.089,'square');tone(2090,786,.34,.038);tone(121,31,.26,.21)}
 else if(t==='finish')tone(340,54,.16,.082,'sawtooth');
 else if(t==='hit'||t==='heavy'){if(t==='hit'){tone(245,70,.105,.21);tone(810,130,.05,.04,'square')}else{tone(158,29,.27,.38);tone(510,47,.1,.08,'square');tone(91,37,.2,.12)}}
 else if(t==='guard'||t==='parry'){if(t==='guard')tone(335,118,.14,.13);else{tone(1140,760,.31,.093);tone(1610,1500,.43,.07)}}
 else if(t.startsWith('seal')){
  const f=[147,294,98,220,440,330,82,660,247,110][+t.at(-1)];tone(f*.5,f*3,.38,.13);tone(f*2,f*6,.32,.07,'sine')
 }
 else if(t==='ultimate'){tone(182,35,.68,.26,'triangle');tone(1080,95,.35,.055,'sawtooth');tone(72,29,.86,.18,'sine')}
 else tone(t==='dust'?175:560,63,.125,.048)
}
function clearInput(){window.releasePad?.();mouseHeld.clear();held=[{},{}];for(let p of G.p){p.buf=[];p.retry=false}}
function closePanel(){draft=null;paused=false;panel='';waitKey=null;$('veil').hidden=true;icon('pause');clearInput()}
function dialog(name,title,content){
 if(name!=='settings')draft=null;
 paused=true;panel=name;clearInput();waitKey=null;icon('pause','play');
 $('veil').hidden=false;$('card').innerHTML='<h2>'+title+'</h2>'+content
}
function button(text,fn,cl=''){return '<button class="'+cl+'" data-action="'+fn+'">'+text+'</button>'}
function row(...items){return '<div class="row">'+items.join('')+'</div>'}
function label(i){return i?G.mode===1?'CPU':!G.mode&&G.dummy!==2?(G.dummy===1?'格挡陪练':'木人'):'2P':'1P'}
const avatars=[false,true].map(f=>names.map((_,i)=>celPortrait(i,f)));
let squads=null,trial=null;
// 每方四个装备槽。只在确认开战后提交选择，取消时不改变当前对局。
try{
 const e=JSON.parse(localStorage.getItem('maoScrolls36'));
 if(Array.isArray(e)&&e.length===2&&e.every(r=>Array.isArray(r)&&r.length>=4&&r.length<=names.length&&r.every(v=>Number.isInteger(v)&&v>=0&&v<scrolls.length)))equipped=e.map((r,i)=>r.concat(equipped[i].slice(r.length)))
}catch{}
function chooseScroll(draft,back,side=0,k=0){
 const paint=()=>{
   const n=draft[side][k];
   dialog('scroll','门派技 / 秘籍功法 · 二选一',
    row(...[0,1].map(i=>button(i?'2P / 陪练':'1P','owner'+i,side===i?'selected':'')))+
    row(...names.map((name,i)=>button('<img src="'+avatars[side][i]+'">'+name+'<br>'+scrolls[draft[side][i]][0],'hero'+i,i===k?'selected':'')))+
    '<p>'+names[k]+'　上两行门派技 · 下两行秘籍　·　按 '+keyName(bind[side][14])+' 施放</p>'+
    '<div class="manuals">'+scrolls.map(([name,tip,cd],i)=>button('<svg viewBox="0 0 24 24"><path d="'+schoolIcons[i]+'"/></svg><b>'+name+'</b><br>'+tip+' · '+cd+' 秒','book'+i,i===n?'selected':'')).join('')+'</div>'+
    '<p>'+describeBook(n)+'</p>'+row(button('返回选人','bookDone','primary')))
 };
 for(let i=0;i<names.length;i++){
   actions['owner'+i]=()=>{side=i;paint()};
   actions['hero'+i]=()=>{k=i;paint()};
 }
 for(let i=0;i<scrolls.length;i++){
   actions['book'+i]=()=>{draft[side][k]=i;paint()}
 }
 actions.bookDone=back;paint()
}
function equip(draft){equipped=draft;try{localStorage.setItem('maoScrolls36',JSON.stringify(equipped))}catch{}}
function party(){
 const draft=equipped.map(r=>r.slice());
 const rows=(squads||[[0,1,3,2],[2,3,0,1]]).map(r=>r.concat(names.map((_,i)=>i).filter(k=>!r.includes(k))));
 let mode=G.rows?G.mode:0,side=0;
 const paint=()=>{
 const team=rows[side],bond=bonds[bondKey(team)];
 dialog('party','同袍 · 队伍战',
 row(...['练习','人机','本地双人'].map((n,i)=>button(n,'pm'+i,mode===i?'selected':'')))+
 '<div class="rosters">'+rows.map((r,i)=>button('<b>'+(i?mode===1?'CPU':mode?'2P':'陪练':'1P')+'</b>　'+r.slice(0,3).map(n=>names[n]).join(' · '),'ps'+i,side===i?'selected':'')).join('')+'</div>'+
 '<p>首发 · '+(roster[team[0]]?.tip||['夜无痕　穿身突进，觉醒后二段普攻追加影击','白藏锋　格挡积雪意，听雪追加回斩','赤九　近身护甲，推掌震地，远招为短程扇形','雷千绝　远招挂雷标，逐电追标，奥义引爆' ][team[0]])+'</p>'+
 ['首发','后备','援助'].map((role,j)=>row(role,...names.map((n,k)=>button('<img src="'+avatars[side][k]+'">'+n,'pc'+j+k,team[j]===k?'selected':'')))).join('')+
 '<div class="bond">'+bond[0]+'　·　'+bond[2]+'　│　合击「'+bond[1]+'」</div>'+
 '<p>援助 · '+(['背后突袭','雪幕抵挡一次远招','近身震退','延迟落雷'][team[2]]||'近身协击')+'　│　换人 6 秒　援助 12 秒　合击 25 秒　满红条觉醒<br>'+
 [0,1].map(i=>(i+1)+'P　'+teamKeys.map((_,j)=>keyName(bind[i][10+j])+' '+labels[10+j]).join('　')).join('<br>')+'</p>'+
 row(button('返回','close'),button('配置门派技与秘籍','books'),button('进入'+['练习','人机对决','双人对战'][mode],'pg','primary')))
 };
 for(let i=0;i<3;i++){
 actions['pm'+i]=()=>{mode=i;paint()};
 actions['ps'+i]=()=>{side=i;paint()};
 for(let j=0;j<names.length;j++)actions['pc'+i+j]=()=>{let r=rows[side],n=r.indexOf(j);[r[i],r[n]]=[r[n],r[i]];paint()}
 }
 actions.books=()=>chooseScroll(draft,paint,side,rows[side][0]);actions.pg=()=>{equip(draft);squads=rows;newGame(mode)};paint()
}
function showTeam(){
 const el=$('reserve');
 if(!G.rows){if(el.childElementCount){el.replaceChildren();el.dataset.last=''};return}
 const cd=v=>v?Math.ceil(v/60)+'s':'就绪';
 let html=G.p.map((p,i)=>{
 const b=p.bench,k=j=>keyName(bind[i][j]);
 return '<div><img src="'+avatars[i][b.kind]+'"><span>'+names[b.kind]+'　'+(b.life?'血 '+b.life:'已退场')+'　'+(p.awake?'觉醒 '+cd(p.awake):p.snow?'雪意 × '+p.snow:p.armor?'护身':bonds[p.bond][0])+
 '<br>'+k(10)+' '+(b.life?cd(p.swap):'—')+'　'+k(11)+' '+names[p.helper]+' '+cd(p.assist)+'　'+'合 '+cd(p.duoCD)+' 备觉 '+b.power+'</span></div>'
 }).join('');
 if(el.dataset.last!==html){el.dataset.last=html;el.innerHTML=html}
}

const sigils=[
 'M3 18L21 3 12 15 21 11 7 22 10 14Z',
 'M12 2V22M3 7L21 17M3 17L21 7M8 4L12 8 16 4M8 20L12 16 16 20',
 'M12 2Q15 7 13 12L19 7Q25 20 12 22Q1 21 5 10L8 13Z',
 'M15 2L4 14H11L9 22 21 9H14Z',
 'M2 7H12M3 12H9M5 17H12M12 4L21 12 12 20M10 8L14 12 10 16',
 'M2 18L7 6 12 18 17 3 22 18ZM3 21H21',
 'M2 19L7 10 11 17 15 5 21 19M4 4L7 7M21 3L19 6M2 22H22',
 'M3 13A9 9 0 1 0 13 3L17 6M10 5L6 11H13L10 18 19 9H11Z',
 'M7 3H17V21H7ZM5 7H19M5 16H19M10 9L14 14M14 9L10 14',
 'M12 2L15 9 22 12 15 15 12 22 9 15 2 12 9 9Z'
];
const schoolIcons=sigils.slice(4,8).concat([
 'M14 2L4 14H11L9 22L20 9H13Z',
 'M12 2Q14 9 18 11L19 7Q25 21 12 22Q0 21 6 9L8 14Z',
 'M12 2V22M3 7L21 17M3 17L21 7M8 5L12 9L16 5',
 'M19 3Q-5 12 19 21Q7 12 19 3ZM14 12H23',
 'M6 12H18M12 6V18M12 1L22 7V17L12 23L2 17V7Z',
 'M12 2L22 6Q22 17 12 22Q2 17 2 6ZM6 12H18M10 8L6 12L10 16',
 'M2 8L8 2L14 8L8 14ZM10 16L16 10L22 16L16 22ZM2 21L22 1',
 'M3 8L8 2H16L21 8V18L12 22L3 18ZM3 8H21M8 2L12 8L16 2M12 8V22',
 'M4 4H20V20H4ZM8 12H16M12 7V17M2 22L22 2',
 'M12 12Q1 9 6 2L12 12Q20 0 22 10L12 12Q18 23 8 22Z',
 'M12 12C8 6 20 6 18 14S2 20 3 10S22 0 22 13Q21 21 12 22',
 'M2 5H12L19 12L12 19H2L9 12ZM18 5L23 12L18 19'
]);
function skillBar(p,i){
 const k=p.kind;
 return '<div class="skills">'+[k,p.scroll+4,8,9].map((n,j)=>'<div class="ability" id="ab'+i+j+'"><svg viewBox="0 0 24 24"><path d="'+(j===1?schoolIcons[p.scroll]:j===0&&roster[k]?schoolIcons[roster[k].book]:sigils[n])+'"/></svg><strong></strong><span></span></div>').join('')+
 '<div class="points"><div>'+('<i></i>'.repeat(6))+'</div><small id="charge'+i+'"></small></div></div>'
}
function resources(p,i){
 const k=p.kind,keys=[8,14,15,9],nameset=[p.phase3?extraSkills[k][6]:p.phase2?arts[k][0][6]:moves[openers[k]][6],scrolls[p.scroll][0],'替身',ultLabel(p)];
 if(nineBooks[k])nameset[0]=nineBooks[k][held[i]?.u?1:held[i]?.s?2:0][p.phase3?2:p.phase2?1:0][6];
 const seconds=v=>(Math.ceil(v/6)/10).toFixed(1);
 [p.phase2||p.phase3?0:p.cd,p.extraCD,p.escapeCD,0].forEach((v,j)=>{
  const el=$('ab'+i+j),lock=j===2&&!p.beans||j===3&&p.beans<4;
  const state=v?'cool':lock?'locked':j===0&&(p.phase2||p.phase3)?'again':'ready';
  if(el.dataset.state!==state)el.dataset.state=state;
  if(j===0){
    const left=p.phase3||p.phase2;
    el.style.setProperty('--remain',left/linkFrames);
    el.classList.toggle('lastBeat',!!left&&left<=60);
    el.title=nineBooks[k]?nineBooks[k].map((row,n)=>['正','天','地'][n]+'　'+row.map(x=>x[6]).join(' → ')).join('\n'):left?'可立即续按，剩余 '+seconds(left)+' 秒':p.awake?'觉醒三段技 · 冷却 4.8 秒':'三段技 · 冷却 6 秒'
  }
  const tag=(window.paintPad?'':keyName(bind[i][keys[j]])+' ')+nameset[j],txt=v?seconds(v):lock?(j===2?'缺豆':p.beans+'/4'):state==='again'?(p.phase3?'三段 ':'二段 ')+seconds(p.phase3||p.phase2):'';
  if(el.lastChild.textContent!==tag)el.lastChild.textContent=tag;
  if(el.children[1].textContent!==txt)el.children[1].textContent=txt
 });
 const charge=$('charge'+i);
 Array.from(charge.previousSibling.children).forEach((e,n)=>e.classList.toggle('lit',n<p.beans));
 write('charge'+i,p.beans+'/6 '+(p.beans>=4?'奥义就绪':'需4豆'));
 write('awake'+i,p.awake?(crimsonNames[p.kind]?crimsonNames[p.kind][p.school||1]+' ':p.kind===5?(p.school===2?'断空 ':'无影 '):'觉醒 ')+seconds(p.awake):p.power===100?(p.kind===5?keyName(bind[i][13])+' 无影 / ↑断空':keyName(bind[i][13])+' 觉醒'):'觉醒 '+Math.floor(p.power));
 $('power'+i).style.width=(p.awake?p.awake/9:p.power)+'%';
 $('awake'+i).classList.toggle('lit',p.power===100);
 write('mana'+i,p.empty?'回气 '+seconds(p.empty):'气 '+p.qi)
}
function heads(){
 $('hud').innerHTML=G.p.map((p,i)=>'<div class="bars '+(i?'right':'')+'" style="--accent:'+(i?'#60e9ee':'#ff8868')+'"><button class="face" title="选择角色" data-action="select"><img alt="'+names[p.kind]+'" src="'+avatars[i][p.kind]+'"></button><div class="details"><div class="info"><b>'+label(i)+'</b><span class="identity">'+names[p.kind]+'</span><b id="win'+i+'"></b><span class="hpval" id="val'+i+'"></span></div><div class="hp"><i id="life'+i+'"></i></div><div class="meters"><span id="awake'+i+'"></span><div class="mini power"><i id="power'+i+'"></i></div><div class="mini qi"><i id="qi'+i+'"></i></div><span id="mana'+i+'"></span></div></div>'+skillBar(p,i)+'</div>').join('');
 document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('on',i===(trial||G.run?4:G.rows?3:G.mode)));
 guide()
}
function guide(){
 let b=bind[0],kb=i=>'<kbd>'+keyName(b[i])+'</kbd>';
 $('guide').innerHTML='<span>'+kb(0)+kb(1)+' 移动</span>'+[4,5,6,3,7,8,9].map(i=>'<span>'+kb(i)+' '+labels[i]+'</span>').join('');
 if(G.rows)$('guide').innerHTML=[4,5,6,10,11,12,13].map(i=>'<span>'+kb(i)+' '+labels[i]+'</span>').join('');
 if(G.run){$('options').innerHTML=button('行囊 · 暂停','jhPause');return}
 $('options').innerHTML=trial?button('试炼详情','trial')+button('暂停','trialPause'):G.mode?button('选择角色','select')+button('重新对决','reset'):button('贴身','near')+button('破防练习','shield')+button('拉远','far')+button('复位 T','reset')+button('连招表','routes')+button('训练设置','training')
 if(!trial)$('options').insertAdjacentHTML('afterbegin',button('武学图鉴','book'));
 if(!trial)$('options').insertAdjacentHTML('afterbegin',button('地图 · '+(G.stage?.name||(G.flat?'平地':'竹台')),'atlas'))
}
function clearReplay(){tape=[];record=loop=false;cursor=0;events=[]}
let locationId=null,brawl=false,returnMap=null,previewChaos=false;
function atlas(back=null,choice=brawl){
 previewChaos=choice;
 returnMap=back;
 dialog('atlas','江湖万境 · 择地交锋',row(...['标准竞技','江湖乱斗'].map((n,i)=>button(n,'rule'+i,choice===!!i?'selected':'')),button('随机十境','place-3'),button('映山台 · 演武','place0'),button('经典竹台','place-2'),button('纯平地','place-1'),button('返回','mapBack'))+
 '<p>↓ + 跳跃穿台，贴墙跳跃借力。万境对战非奥义随时间增强（20%→30%→52%），训练固定28%，乱斗可用 ↓J 或空中下砸击中场机关。涌泉升空、净莲净化回防、弩机沿出招方向击退。乱斗重击命中震裂地面，三次重击或一次奥义打穿战场。'+(back?'选定后返回选人。':'选定后重新开始。')+'</p><div class="atlas">'+realms.slice(1).map(m=>button('<img src="'+thumb(m.id)+'">'+m.name+'<small>'+(choice?propHint(m.id):m.note)+'</small>','place'+m.id,(locationId??G.mapId)===m.id?'selected':'')).join('')+'</div>')
}
function newGame(mode){
 trial=null;clearReplay();
 G=squads?new Squad(mode,squads,flat):new Duel(mode,kinds.slice(),flat);const map=locationId??1;if(map>=0)useStage(G,map,brawl);setBout();G.sound=sound;debug=false;heads();closePanel()
}
function reset(){
 if(trial){showTrial();return}
 if(!G.mode){
 if(G.dummy===1)G.dummy=0;
 G.drill='';cursor=0;record=false;events=[];G.reset();setBout();heads();closePanel()}else newGame(G.mode)
}
function select(mode){
 let picks=G.kinds.slice(),draft=equipped.map(r=>r.slice());
 function draw(){
 dialog('select',modeNames[mode]+' · 选择猫侠',[0,1].map(i=>row(...names.map((_,k)=>button('<img alt="" src="'+avatars[i][k]+'">'+names[k],'pick'+i+k,picks[i]===k?'selected':'')))).join('')+
 '<p>'+picks.map((k,i)=>(i+1)+'P　'+styles[k].title+(roster[k]?'　'+roster[k].tip:'')+'　·　'+(draft[i][k]>=8?'秘籍 ':'门派技 ')+scrolls[draft[i][k]][0]).join('<br>')+'<br>'+(mode===2?'2P 移动与方向　'+bind[1].slice(0,4).map(keyName).join(' / ')+'<br>普攻、跳跃、冲刺、远招、三段技、奥义　'+bind[1].slice(4,10).map(keyName).join(' / '):mode?'三局两胜，每局 '+timeText()+'。':'可切换站立、格挡和双人陪练。')+'</p>'+row(button('返回','close'),button('配置门派技与秘籍','books'),button('选择地图','mapSelect'),button('开始'+(mode?'对决':'训练'),'go','primary')));
 }
 actions.mapSelect=()=>atlas(draw);actions.books=()=>chooseScroll(draft,draw,0,picks[0]);actions.pick=s=>{picks[+s[4]]=+s[5];draw()};actions.go=()=>{equip(draft);squads=null;kinds=picks;newGame(mode)};draw()
}
function chooseTrial(){
 let hero=G.p[0].kind,scroll=equipped[0][hero];
 function drawChoice(){
   dialog('trialStart','江湖试炼 · 选择猫侠',
     row(...names.map((name,index)=>button('<img alt="" src="'+avatars[0][index]+'">'+name,'trialHero'+index,hero===index?'selected':'')))+
     '<p>门派技 / 秘籍二选一 · '+describeBook(scroll)+' · '+scrolls[scroll][2]+' 秒</p>'+[0,4,8,12].map(start=>row(...scrolls.slice(start,start+4).map(([name],j)=>button(name,'trialScroll'+(start+j),scroll===start+j?'selected':'')))).join('')+
     '<p>沿随机路线完成三场战斗。每局 '+timeText()+'，击倒对手才能过关。气血继承，前两场胜利各选一项武学。</p>'+
     row(button('返回','trialBack'),button('出发','trialBegin','primary')))
 }
 actions.trialBack=()=>trial?showTrial():actions.close();
 actions.trialBegin=()=>{
   trial=new TrialRun(hero,scroll,Math.random,{...rules});heads();showTrial();
 };
 names.forEach((_,index)=>{actions['trialHero'+index]=()=>{hero=index;scroll=equipped[0][hero];drawChoice()}});
 scrolls.forEach((_,index)=>{actions['trialScroll'+index]=()=>{scroll=index;drawChoice()}});
 drawChoice();
}
function trialOverview(){
 const life=trial.phase==='fight'?G.p[0].life:trial.life;
 return '气血 '+life+' / '+trial.maxHP+'　·　武学 '+(trial.arts.map(art=>art.name).join('、')||'暂无');
}
function showTrial(){
 const info='<p>'+names[trial.hero]+'　·　'+scrolls[trial.scroll][0]+'<br>'+trialOverview()+'</p>';
 const leave=button('退出试炼','trialConfirmLeave');
 actions.trialConfirmLeave=()=>dialog('trialLeave','退出江湖试炼','<p>退出会结束本次冒险。</p>'+
   row(button('继续试炼','trial','primary'),button('确认退出','trialLeave')));
 if(trial.phase==='map'){
   const nodes=trial.route[trial.depth];
   const next=nodes.map((node,index)=>{
     actions['trialNode'+index]=()=>{
       const fight=trial.enter(index);
       if(!fight)return;
       clearReplay();squads=null;debug=false;G=fight;G.sound=sound;heads();closePanel();
     };
     return button('<b>'+node.name+'</b><small>'+names[node.kind]+' · '+realms[node.mapId].name+
       '<br>敌方气血 '+node.life+'</small>','trialNode'+index,'trialChoice');
   });
   dialog('trialMap',trial.depth===trial.route.length-1?'钟楼前 · 最后一战':'江湖试炼 · 选择路线',info+
     '<p>第 '+(trial.depth+1)+' / '+trial.route.length+' 战'+(trial.path.length?'　·　已过 '+trial.path.map(node=>node.name).join(' → '):'')+'</p>'+
     row(...next)+row(leave));
 }else if(trial.phase==='reward'){
   const offers=trial.offer.map((art,index)=>{
     actions['trialArt'+index]=()=>{trial.choose(index);showTrial()};
     return button('<b>'+art.name+'</b><small>'+art.note+'</small>','trialArt'+index,'trialChoice');
   });
   dialog('trialReward','战斗胜利 · 武学三选一',info+row(...offers)+row(leave));
 }else if(trial.phase==='done'){
   const count=trial.path.length-(trial.won?0:1);
   dialog('trialDone',trial.won?'江湖试炼 · 通关':'江湖试炼 · 止步',info+
     '<p>胜场 '+count+' / '+trial.route.length+'　·　'+trial.path.map(node=>node.name).join(' → ')+'</p>'+
     row(button('回训练场','trialLeave'),button('再闯江湖','trialAgain','primary')));
 }else{
   dialog('trialPause','江湖试炼 · 已暂停',info+
     row(button('继续战斗','close','primary'),button('按键设置','bind'),button('画面与声音','viewSettings'),button('自定义对战','custom'),leave));
 }
}
function ultLabel(p){
 if(crimsonNames[p.kind]&&(p.awake||p.a===finishers[p.kind]&&p.boost))return crimsonUlt[p.kind][p.school||1];
 if(p.kind===5&&(p.awake||p.a==='sky5'&&p.boost))return '天地一刀断';
 return p.kind===4&&(p.awake||p.a==='sky4'&&p.boost)?'血月葬花':moves[finishers[p.kind]][6]
}
function routes(){
 actions.rangeGuide=()=>{
  const r=rangedArts[hero.kind];
  dialog('rangeGuide',names[hero.kind]+' · 远招谱','<div class="routes">'+[key(7),key(2)+' ＋ '+key(7),key(3)+' ＋ '+key(7)].map((b,i)=>'<b>'+r[i]+'</b><span>'+b+'</span><small>'+r[i+3]+'</small>').join('')+'</div><p>每次耗气 15　·　贴身下＋远招优先抓取。出手时优先瞄准前方 220 范围内最近的对手，离开预警区可躲避。</p>'+row(button('返回连招表','routes'),button('继续训练','close','primary')))
 };
 const hero=G.p[0],zone=field({...hero,aspect:hero.awake?hero.school:0,a:finishers[hero.kind]},G.p[1]);
 const key=i=>'<kbd>'+keyName(bind[0][i])+'</kbd>',j=key(4),l=key(6),f='前';
 const kit=arts[G.p[0].kind];
 const list=[
 ['专属三段',key(8)+' 每段 3 秒内续按',moves[openers[G.p[0].kind]][6]+' → '+kit[0][6]+' → '+extraSkills[G.p[0].kind][6]],
 [kit[1][6],key(3)+' ＋ '+key(7),'抓防御 · '+kit[3]],
 [scrolls[G.p[0].scroll][0],key(14),scrolls[G.p[0].scroll][1]+' · 可在选人页更换'],
 ['五连击','每段收招前点 '+j+'，不预存',styles[G.p[0].kind].title],
 ['裂门靠',key(0)+' 或 '+key(1)+' ＋ '+j,'贴身起手可破防'],
 [moveOf(G.p[0].kind,'wheel')[6],j+' → '+j+' → '+f+' ＋ '+j+' → '+j,'二段变招后接终结技'],
 ['逐影',l+' → '+j,'冲刺途中出招'],
 ['挑空追击',j+' → '+j+' → '+key(2)+' ＋ '+j,'挑飞后逐次点按普攻，空中下＋攻下砸'],
 [lowArts[hero.kind][0],key(3)+' ＋ '+j+' → '+j,lowArts[hero.kind][1]+' · 命中再点'],
 ['坠星','空中 '+key(3)+' ＋ '+j,'空中任一击命中后可提前下砸'],
 [ultLabel(hero),key(9)+'　四豆',hero.kind===3&&G.p[1].mark?'雷标锁定':'正面 '+Math.round(hero.d===1?zone[0]+zone[2]-hero.x:hero.x-zone[0])],
 [moveOf(G.p[0].kind,'shot')[6],key(7),styles[G.p[0].kind].tip]
 ];
 if(hero.kind===2)list.splice(1,0,['开炉',key(8)+' 按住','蓄满20帧松手破防。第三拳、开炉和抓取命中积炉心'],['踏炉',key(2)+'＋'+l,'地面一层炉心和12气突进。三式耗尽炉心追加范围震击'],['焚天武神',key(13),'强化灼烧，奥义焚天神拳'],['熔岩霸体',key(2)+'＋'+key(13),'踏炉和第五拳命中可获护身，奥义熔狱山崩']);
 if(hero.kind===3)list.splice(1,0,['闪雷',key(2)+'＋'+l,'第三击、上挑和远招命中挂标并积印。地面耗一印及12气追标，命中接空中普攻'],['九霄雷神',key(13),'第四击、逐电、追标、三式追加落雷，奥义麒麟雷阵'],['瞬狱雷影',key(2)+'＋'+key(13),'追标绕背，空中第二击留影，奥义瞬狱连闪']);
 if(hero.kind===0)list.splice(1,0,['逐影',key(2)+'＋'+l,'地面一羽及12气绕背，墙边正面停。第三爪、远招命中和穿灯越身积羽。三式耗两羽追斩'],['残月逐影',key(13),'二、四爪和二式留影，奥义百影噬月'],['墨羽穿云',key(2)+'＋'+key(13),'正面远袭，远招定身并追加影击。奥义长夜一线']);
 if(hero.kind===1)list.splice(1,0,['流袖',key(2)+'＋'+l,'地面一层雪意及12气贴近。格挡、第三击和防反积雪意。三式耗雪意定身'],['流袖回雪',key(13),'二、四击、二式及雪轮牵回并回防。奥义回雪千重'],['镜心听澜',key(2)+'＋'+key(13),'流袖改为后撤留影并发雪轮，普攻收尾击退。奥义镜湖月落']);
 if(hero.kind===5)list.splice(1,0,['完美居合','按住 '+key(8)+' 见金光松手','蓄力 18 至 26 帧，余切追加判定'],['静心截击',key(3)+' ＋ '+key(8),'抵消普通攻击后自动穿刺'],['影渡',key(2)+'＋'+key(6),'普攻前四段或前两段居合命中后耗一剑意和12气，近身穿背；断空流改为正面崩鞘'],['无影流',key(13),'觉醒 · 残影追切，四段留痕，奥义千影归一'],['断空流',key(2)+'＋'+key(13),'觉醒 · 驻足斩，蓄力27帧起破防，奥义一剑断空']);
 if(hero.kind===9)list.splice(1,0,['缩地掌',key(2)+'＋'+l,'地面耗一印和12气，命中按普攻接第二击。直线掌劲命中得印'],['刚柔换势',key(3)+'＋'+key(8),'刚劲磨防，柔劲牵回。前七帧截击得三印，近处贴身反击'],['斗战金刚',key(13),'起手刚劲，缩地前五帧带甲，三式震地，奥义须弥崩山'],['千手明王',key(2)+'＋'+key(13),'起手柔劲，穿云掌、撞钟膝、缩地和上派生留掌，奥义千手伏魔']);
 if(hero.kind===7)list.splice(1,0,['冰雪女帝',key(13),'一、四扇叠霜，远招加两层，二式前后冰墙。奥义冰宫雪葬'],['极寒神女',key(2)+'＋'+key(13),'首式远处生冰，下扫或第五扇碎冰回雪瓣。奥义天镜碎星'],['雪渡',key(2)+'＋'+l,'耗一瓣与12气，腾空滑行']);
 if(hero.kind===8)list.splice(1,0,['万毒罗刹',key(13),'双毒阵，远招叠两层，第五击引爆。奥义万蛊噬心'],['幽影夜叉',key(2)+'＋'+key(13),'二、四击上毒，二式绕背。奥义十方影杀'],['寻毒',key(2)+'＋'+l,'目标中毒时耗一印与12气追击，幽影可绕背。三式引爆并封印']);
 if(hero.kind===6)list.splice(1,0,['鬼突',key(2)+'＋'+l,'地面耗一鬼气及12气，向前冲撞'],['修罗鬼神',key(13),'鬼突带甲，二式追加地裂。奥义修罗裂地'],['不动明王',key(2)+'＋'+key(13),'前两击带甲，碎甲反震。鬼突改为补一甲并震地。奥义八方镇岳']);
 if(hero.kind===4)list.splice(1,0,['血月妖姬',key(13),'强化汲血，第五刀引爆两瓣以上樱痕'],['千刃魔舞',key(2)+'＋'+key(13),'二、四刀追加幻刃，踏樱绕背。奥义万刃轮舞'],['踏樱',key(2)+' ＋ '+l,'目标有樱痕，耗一印及 20 气'],['血影替身',key(3)+' ＋ '+key(15),'受击时替身，额外一印留影'],['觉醒奥义',key(13)+' → '+key(9),'觉醒期间消耗四豆与剩余时间']);
 dialog('routes','连招表','<div class="routes">'+list.map(([name,keys,note])=>'<b>'+name+'</b><span>'+keys+'</span><small>'+note+'</small>').join('')+'</div><p>'+chainText(G.p[0].kind)+'<br>受击按 '+key(15)+' 替身　·　按住下方向普通格挡，主动防反需装备镜返式。</p>'+
 row(button('远招谱','rangeGuide'),button('贴身练习','near'),button('破防练习','shield'),button('拉远练习','far'),button('继续训练','close','primary')))
}
// 十侠争锋 · 独立演武，不向当前对局注入指令
let folio;
const doctrine=[
 ['突进穿身','升刃追空','换位收束'],['牵引贯穿','回旋追空','束缚封阵'],
 ['积炉重炮','升拳追击','踏地喷发'],['穿身贯杀','追星落雷','雷网封路'],
 ['双刀穿花','升舞下坠','潜袭绽放'],['拔刀穿身','踏空上斩','伏身回斩'],
 ['冲撞破军','重挑劈落','震地镇压'],['冰棱破冰','霜柱追空','冰莲控场'],
 ['穿身引毒','毒针追击','布毒设阵'],['踏步积印','浮空抓取','锁身摔投']
];
function scrollDemo(k,r,t,path=0){
 const g=new Duel(0,[k,k===0?1:0],true);
 g.p[0].x=272;g.p[1].x=332;
 if(path){const p=g.p[0];p.power=100;g.p[1].x=540;g.input(0,'wake',{u:path===2});g.p[1].x=332;p.burstAt=-60;g.effects=[]}
 return {g,k,r,t,path,age:0}
}
function scrollFrame(d){
 if(d.age>=106)Object.assign(d,scrollDemo(d.k,d.r,d.t,d.path));
 if(d.age===8&&d.k===9&&d.r===1&&d.t===2)Object.assign(d.g.p[1],{ground:false,y:d.g.p[0].y-46,vy:-3});
 if(d.age===8)nineStart(d.g,d.g.p[0],{u:d.r===1,s:d.r===2},d.t);
 d.g.tick([{},{}]);d.age++;
 render(d.g,false,false);
}
function book(k=G.p[0].kind,r=0,t=0,path=0){
 const rows=nineBooks[k],m=rows[r][t],key=j=>keyName(bind[0][j]);
 const keyFor=i=>(i?key(i===1?2:3)+' + ':'')+key(8);
 folio=scrollDemo(k,r,t,path);
 dialog('book','武学图鉴　·　'+names[k],
 '<div id="folio">'+names.map((n,i)=>button(n,'hero'+i,i===k?'selected':'')).join('')+'</div>'+
 '<div class="scrollGrid"><div><canvas id="sample" width="640" height="360"></canvas><p>单式演武 · '+m[6]+'　'+keyFor(r)+'　 第'+'一二三'[t]+'段</p></div><div>'+
 rows.map((line,i)=>'<small>'+keyFor(i)+'　·　'+doctrine[k][i]+'</small>'+row(...line.map((v,j)=>button(v[6],'leaf'+i+j,i===r&&j===t?'selected':'')))).join('')+'</div></div>'+
 '<p>觉醒 · '+soulNames[k]+'　'+soulTips[k]+'<br>基础单次伤害 '+Math.round(Math.round(m[3]*1.1)*1.15)+'　硬直 '+m[4]+'F　前摇 '+m[0]+'F　判定 '+m[1]+'F　后摇 '+m[2]+'F　基础范围 '+m[5]+'<br>'+
 '推荐连段　'+[r,r,k===9&&r===2?0:r].map(keyFor).join(' → ')+'　·　'+(k===9?'天三抓空中目标，地二需自身落地，同一连段限抓一次':arts[k][4])+
 '<br>每段可换方向，3 秒内再按。命中后可接 '+key(4)+' 普攻或 '+key(6)+' 冲刺。数值不含觉醒、衰减与追加效果。</p>'+
 row(...['常态',key(13)+' 觉醒',key(2)+' + '+key(13)+' 觉醒'].map((label,n)=>button(label,'form'+n,path===n?'selected':'')),!G.mode&&!G.rows?button('换此侠练习','study','primary'):'',button('返回','close')));
}
function bookTick(){
 const el=$('sample');if(panel!=='book'||!el)return;
 scrollFrame(folio);el.getContext('2d').drawImage(canvas,0,0,640,360)
}
function labSetup(){
 const fields=[['life','生命',1],['qi','气',0],['beans','豆',0],['cd','技能冷却 F',0],['escapeCD','替身冷却 F',0],['power','觉醒值',0]];
 dialog('lab','训练资源 · 即时调整',G.p.map((p,i)=>'<p>'+names[p.kind]+'</p><div class="meters">'+fields.map(([key,label,min],j)=>'<label>'+label+'<input type="number" data-side="'+i+'" data-meter="'+key+'" min="'+min+'" max="'+[p.maxHP,100,6,360,900,100][j]+'" value="'+Math.round(p[key]||0)+'"></label>').join('')+'</div>').join('')+row(button('返回','training'),button('应用并继续','applyLab','primary')))
}
function labTick(g){
 if(g.mode||g.rows)return;
 const [a,b]=g.p,q=g.lab??={best:0,msg:'等待起手',last:0,total:0,attempts:0,success:0};
 if(b.chain){
   q.best=Math.max(q.best,b.damage);q.last=b.chain;q.total=b.damage;
   q.msg=b.ice?'冻结 · 可追击':b.toss?'抓取中':'命中 · 剩余硬直 '+b.stun+'F';
 }else if(q.active){
   q.msg=b.escapeCD>q.cd?'替身脱离':b.inv?'无敌保护':b.down?'倒地中断':'硬直结束 · 续招过晚'
 }
 if(b.block)q.msg='防住了 · 停手或破防';
 if(a.stun)q.msg='受到反击';
 if(g.dummy===5){
   if(!q.wasJ&&a.a==='j1'){q.check=1;q.attempts++;q.msg='看清命中再追击'}
   if(q.check===1&&b.block){q.check=2;q.wait=22}
   if(q.check===1&&b.chain)q.check=3;
   if(q.check===2&&--q.wait<=0){q.success++;q.check=0;q.msg='正确 · 格挡后停手'}
   else if(q.check&&a.a&&a.a!=='j1'){
     if(q.check===3&&b.stun){q.success++;q.msg='正确 · 命中追击'}else q.msg='未确认就追击';
     q.check=0
   }else if(q.check===3&&!b.stun){q.check=0;q.msg='错过追击窗口'}
   q.wasJ=a.a==='j1'
 }
 q.active=!!b.chain;q.cd=b.escapeCD
}
// One readout per player, shared by touch and desktop. No input processing.
const drawCombatText=(()=>{
 const stage=$('stage');
 const sides=[0,1].map(i=>{
  const el=document.createElement('div');el.className='pcRead side'+i;stage.insertBefore(el,$('veil'));
  const nodes=['best','move','state','hits','damage','stun'].map(n=>{const b=document.createElement('span');b.className=n;el.append(b);return b});
  return {el,nodes}
 });
 function refresh(){
  
  const off=paused||debug||G.intro||G.end||G.king?.lock||G.finalCut||G.p.some(v=>finishers.includes(v.a));
  sides.forEach(({el,nodes},i)=>{
   const p=G.p[i],o=G.p[1-i],lab=!G.mode&&!G.rows&&!G.run&&i===0?G.lab:null;
   const show=!!(p.show&&p.combo),detail=(!G.mode||G.mode===2)&&!G.run;
   if(off||(i&&G.mode!==2)||!(show||p.a||p.stun||p.phase2||p.phase3||lab?.active||lab?.wait)){el.hidden=true;return}
   const t=detail&&p.a?G.timeline(p):null;
   const note=p.stun?'受击 '+p.stun+'F':p.phase3?'可接三式':p.phase2?'可接二式':t?t.phase:'';
   const best=lab?.best?'最高 '+lab.best:'';
   const action=detail&&p.a?(activeMove(p)?.[6]||''):'';
   const status=lab&&G.dummy===5?lab.msg.split(' · ')[0]:detail?[lab&&show&&o.stun?'命中':'',note].filter(Boolean).join(' · '):'';
   const training=lab&&G.dummy===5;
   const fields=[best,action?(i?'2P ':'1P ')+action:'',status,show?p.combo+' 连击':'',show?'伤害 '+p.sum:'',show&&o.stun>0&&!G.run?'硬直 '+o.stun+'F':''];
   if(training)fields[0]='确认 '+lab.success+'/'+lab.attempts;
   el.classList.toggle('pair',G.mode===2);
   if(!fields.some(Boolean)){el.hidden=true;return}
   el.hidden=false;
   el.style.opacity=show&&!p.a?Math.min(1,p.show/14):1;
   fields.forEach((v,j)=>{if(nodes[j].textContent!==v)nodes[j].textContent=v})
  })
 }

 return refresh
})();
function training(){
 dialog('train','训练设置','<p>陪练行为</p>'+row(...['木人','自动格挡','2P 接管','随机格挡','两击替身','命中确认'].map((s,i)=>button(s,'dummy'+i,G.dummy===i?'selected':'')))+
 row(button('武学图鉴','book'),button('调节资源','meters'))+
 (G.dummy===5?'<p>按 '+keyName(bind[0][4])+' 起手，命中立即续招，遇防停手 22 帧。</p>':'')+
 row(button('墙边练习','corner'),button('替身与格挡练习','defend'),button(record?'结束录制':'录制 2P','record'),tape.length?button(loop?'停止回放':'循环回放','loop'):'')+
 row(button(flat?'地形 · 平地':'地形 · '+(G.stage?.name||'竹台'),'flat'),button('判定框与帧表 '+(debug?'开':'关'),'debug'),button('补满气血','fill'))+
 '<p>用 2P 键位录制，最多 8 秒，回放时由 1P 对练。<br>B 显示判定与帧数　·　F 补满气血　·　T 复位<br>暂停后按句号键逐帧前进，Esc 继续。</p>'+
 row(button('更换角色','select'),button('招式与按键','bind'),button('继续训练','close','primary')))
}
function pauseMenu(){
 if(G.run)return pauseJ();
 if(trial){showTrial();return}
 if(G.end)return showEnd();
 dialog('pause','已暂停','<p>'+modeNames[G.mode]+'　·　'+(G.stage?.name||(G.flat?'平地':'经典竹台'))+(!G.mode?'　·　按 . 逐帧检查':'')+'</p>'+
 row(button('继续','close','primary'),button('重新开始','reset'),button('选择角色','select'))+
 row(!G.mode?button('训练设置','training'):'',button('游戏设置','custom'),button('武学图鉴','book')))
}




async function save(){
 keysChanged=true;
 try{
  if(prefs?.setJson){
   const receipt=await prefs.setJson('maoBindings2',bind);
   if(receipt?.ok===false)throw new Error('Storage unavailable');
   if(receipt?.provider==='mock')return false;
  }else localStorage.setItem('maoBindings2',JSON.stringify(bind))
 }
 catch{return false}return true

}
function rebind(code){
 if(!waitKey)return;
 const [i,j]=waitKey,old=draft.b[i][j];
 let note=(i+1)+'P '+labels[j]+'　→　'+keyName(code);
 for(const [side,list] of draft.b.entries()){
  const index=list.indexOf(code);
  if(index>=0&&code!==old){list[index]=old;note+='　·　'+(side+1)+'P '+labels[index]+'　→　'+keyName(old)}
 }
 draft.b[i][j]=code;bindings(note)
}

function fill(){G.p.forEach(p=>{p.states={};p.controlDebt=p.controlClock=0;p.life=p.maxHP;p.qi=p.guard=100;p.beans=6;p.power=100;p.ninePending=false;p.phase3=0;p.empty=p.escapeCD=p.extraCD=p.phase2=p.cd=p.duoCD=0;if(G.rows){p.bench.life=p.bench.maxHP;p.bench.power=100;p.bench.extraCD=0;p.bench.cd=p.swap=p.assist=0}})}
function showEnd(){
 if(trial){trial.settle(G);showTrial();return}
 let e=G.end;dialog('end',e.win<0?'平局':label(e.win)+' · '+names[G.p[e.win].kind]+(e.match?' 获胜':' 胜出'),'<h2>'+G.wins.join('　比　')+'</h2><p>'+(e.match?'对决结束':'第 '+G.round+' 回合结束')+'</p>'+row(button(e.match?'再战一场':'下一回合','next','primary'),button('选择角色','select'),button('回训练场','home')))
}
function drill(kind){
 // 普通练习使用被动木人，破防练习单独开启防御。
 reset();G.drill=kind;if(kind==='defend'){G.practice=0;G.dummy=0;loop=false}
 if(kind==='shield'){G.dummy=1;loop=false}
 if(kind==='corner'){G.p[0].x=G.width-92;G.p[1].x=G.width-54;G.dummy=0;loop=false}
 else if(kind==='far'){G.p[0].x=G.p[0].kind===2?240:14;G.p[1].x=G.p[0].kind===2?400:G.width-14}
 else {G.p[0].x=G.width/2-20;G.p[1].x=G.width/2+18}
 heads()
}
const actions={
 trial:()=>hubJ(),
 trialPause:pauseMenu,trialAgain:()=>chooseTrial(),
 trialLeave:()=>{squads=null;newGame(0)},
 party,custom,viewSettings,reset,training,routes,far:()=>drill('far'),defend:()=>drill('defend'),corner:()=>drill('corner'),near:()=>drill('near'),shield:()=>drill('shield'),
 record:()=>{if(record){record=false;training();return}reset();tape=[];record=true;loop=false;G.dummy=2;heads()},
 loop:()=>{reset();loop=!loop;G.dummy=loop?2:0;heads()},select:()=>trial?showTrial():G.rows?party():select(G.mode),close:()=>trial&&trial.phase!=='fight'?showTrial():G.end?showEnd():closePanel(),debug:()=>{debug=!debug;training()},flat:()=>{flat=!flat;locationId=flat?-1:-2;newGame(0);training()},fill:()=>{fill();closePanel()},bind:bindings,shake:()=>{shake=!shake;pauseMenu()},next:()=>{const fresh=G.end?.match;G.next();setBout(!fresh);closePanel()},home:()=>newGame(0)};
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return;unlock();b.blur();if(draft&&!$('card').contains(b)&&!['pause','settings','keys','full','sound'].includes(b.id)){e.preventDefault();return}
 const j=b.dataset.action;
 if(j?.startsWith('jh')||j==='trial'||G.run&&j==='select')return handleJ(j);
 if(G.run&&(b.dataset.mode!=null||j==='party')){saveJ();newGame(0)}
 if(b.dataset.mode!=null){let m=+b.dataset.mode;if(!m&&(G.mode||G.rows)){squads=null;newGame(0)}else select(m);return}
 let s=b.dataset.action;
 if(s?.startsWith('cfg-'))return configAction(s.slice(4));
 if(s==='book')return book();
 if(/^form[012]$/.test(s))return book(folio.k,folio.r,folio.t,+s[4]);
 if(/^hero[0-9]$/.test(s))return book(+s[4],0,0,folio.path);
 if(/^leaf[012][012]$/.test(s))return book(folio.k,+s[4],+s[5],folio.path);
 if(s==='study'){kinds[0]=folio.k;newGame(0);if(folio.path){G.p[0].power=100;G.input(0,'wake',{u:folio.path===2})}return}
 if(s==='meters')return labSetup();
 if(s==='applyLab'){
   for(const el of document.querySelectorAll('[data-meter]')){
     const p=G.p[+el.dataset.side],key=el.dataset.meter;
     const value=cap(Math.round(+el.value),+el.min,+el.max);
     if(key==='cd'&&value!==p.cd){p.phase2=p.phase3=0;p.ninePending=false}
     p[key]=value
   }
   return closePanel()
 }
 if(s==='atlas')return atlas();
 if(s==='mapBack')return returnMap?returnMap():closePanel();
 if(s==='rule0'||s==='rule1'){return atlas(returnMap,s==='rule1')}
 if(s?.startsWith('place')){
  brawl=previewChaos;locationId=+s.slice(5);if(locationId===-3)locationId=1+Math.floor(Math.random()*(realms.length-1));
  flat=locationId===-1;return returnMap?returnMap():newGame(G.mode)
 }




 if(s?.startsWith('pick'))actions.pick(s);
 else if(s?.startsWith('key')){waitKey=[+s[3],+s.slice(4)];
 document.querySelectorAll('.binds button').forEach(el=>el.classList.toggle('selected',el===b));
 document.querySelectorAll('#mouseChoices button').forEach(el=>el.disabled=false);
 $('msg').textContent=(waitKey[0]+1)+'P '+labels[waitKey[1]]+'　·　请按新键或点选下方鼠标键，Esc 取消'}
 else if(s?.startsWith('mouse'))rebind('Mouse'+s[5]);
 else if(s?.startsWith('dummy')){record=loop=false;G.drill='';G.dummy=+s[5];G.lab=null;G.tryBlock=null;if(!G.dummy)Object.assign(G.p[1],{hold:false,block:0,guardAge:0,parry:0,buf:[]});heads();training()}
 else if(actions[s])actions[s]();
});
$('sound').onclick=()=>{if(draft)return configAction('enabled');enabled=!enabled;keepView();icon('sound',enabled?'sound':'mute');if(enabled){unlock();tone(690,550,.17,.08)}};
$('keys').onclick=()=>bindings();
$('settings').onclick=()=>settings();
 $('pause').onclick=()=>panel==='settings'?exitSettings():panel==='jPause'?closePanel():panel==='jPick'?pickJ():panel==='jHub'?newGame(0):panel==='jRetry'?retryJ():panel==='jGive'?pauseJ():panel?.startsWith('j')?hubJ():paused?actions.close():pauseMenu();
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{dialog('full','全屏提示','<p>当前预览窗口限制全屏。请在独立浏览器窗口打开游戏。</p>'+row(button('返回游戏','close')))}};
function input(i,j,down){
 const k=ids[j];if(!k)return;
 if(i&&loop)return;
 if(down&&!held[i][k]&&!paused&&j>=4){G.input(i,k,held[i]);if(i&&record)events.push([k,{...held[i]}])}
 held[i][k]=down
}
function key(e){
 let code=e.code,on=e.type==='keydown';
 if(on&&panel==='jPick'&&/^Digit[123]$/.test(code)){e.preventDefault();if(!e.repeat)handleJ('jhPick'+(Number(code.at(-1))-1));return}
 if(on&&(e.ctrlKey||e.altKey||e.metaKey))return;
 if(on)unlock();
 if(waitKey&&on){
 e.preventDefault();if(code==='Escape'){bindings();return}
 if(!validCode(code)||['KeyT','KeyB','KeyF'].includes(code)){$('msg').textContent='此键已保留。可用其他字母、数字、方向、空格、Shift 或鼠标键。';return}
 rebind(code);return
 }
 if(panel==='settings'&&code!=='Escape'){
   if(on&&code==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();configAction('save')}
   return
 }
 if(on&&!e.repeat){
 if(code==='Escape'){e.preventDefault();if(panel==='end')return;$('pause').click();return}
 if(paused){
 if(code==='Enter'){e.preventDefault();$('card').querySelector('.primary')?.click()}
 if(code==='Period'&&!G.mode&&['pause','step'].includes(panel)){panel='step';$('veil').hidden=true;debug=true;updateGame()}
 return
 }
 if(!G.mode){if(code==='KeyT')reset();if(code==='KeyB')debug=!debug;if(code==='KeyF')fill()}
 }
 for(let i=0;i<2;i++){
 if(i&&G.mode!==2&&(G.mode||G.dummy!==2))continue;
 let j=bind[i].indexOf(code);if(j>=10&&j<13&&!G.rows)continue;
 if(j<0||j>=10&&j<13&&!G.rows)continue;
 e.preventDefault();if(!e.repeat)input(i,j,on)
 }
}
// Mouse buttons may be held together. Pointer-down alone misses chords.
const mouseHeld=new Map();
function mouseInput(e){
 const n=e.button,code='Mouse'+n,down=e.type==='mousedown';
 if(n<0||n>4||e.sourceCapabilities?.firesTouchEvents)return;
 const ui=e.target.closest?.('button');
 if(!down){
  const pressed=mouseHeld.get(n);
  if(pressed){e.preventDefault();mouseHeld.delete(n);if(pressed.length)input(...pressed,false)}
  if(n>=3&&(waitKey||bind.flat().includes(code)))e.preventDefault();
  return
 }
 if(waitKey){
  if(n===0&&ui)return;
  e.preventDefault();rebind(code);mouseHeld.set(n,[]);return
 }
 if(paused||ui||!$('stage').contains(e.target))return;
 for(let i=0;i<2;i++){
  if(i&&G.mode!==2&&(G.mode||G.dummy!==2))continue;
  let j=bind[i].indexOf(code);if(j>=10&&j<13&&!G.rows)continue;
  if(j<0||j>=10&&j<13&&!G.rows)continue;
  e.preventDefault();unlock();mouseHeld.set(n,[i,j]);input(i,j,true);return
 }
}
for(const type of ['mousedown','mouseup'])addEventListener(type,mouseInput,true);
for(const type of ['contextmenu','auxclick'])addEventListener(type,e=>{
 const n=e.type==='contextmenu'?2:e.button;
 if(waitKey||mouseHeld.has(n)||(bind.flat().includes('Mouse'+n)&&($('stage').contains(e.target)||n>=3)))e.preventDefault()
},true);
addEventListener('keydown',key);addEventListener('keyup',key);
addEventListener('blur',()=>{if(!paused)pauseMenu();clearInput()});
document.addEventListener('visibilitychange',()=>{last=0;acc=0;if(document.hidden){clearInput();if(!paused)pauseMenu()}});
$('touch').innerHTML=[['◀','▶','↑','防'],['攻','跳','闪','远','技','奥','门','替','醒']].map((a,i)=>'<div>'+a.map((s,j)=>'<button data-j="'+(i&&j===8?13:i&&j>=6?j+8:i*4+j)+'">'+s+'</button>').join('')+'</div>').join('');
for(let b of $('touch').querySelectorAll('button')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);unlock();input(0,+b.dataset.j,true)};
 b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>input(0,+b.dataset.j,false)
}
function write(id,s){if($(id).textContent!==s)$(id).textContent=s}
function draw(){
 render(G,debug,shake);if(window.paintPad)window.paintPad();drawCombatText();
 if(G.finalCut)execution(G);
 if(G.rows&&G.p.some((p,i)=>document.querySelectorAll('.identity')[i].textContent!==names[p.kind]))heads();
 showTeam();
 for(let p of G.p){let i=p.i;
 const maxLife=p.maxHP,enemy=G.p[1-i];$('ab'+i+'3').classList.toggle('execute',!enemy.crown&&p.beans>=4&&enemy.life>0&&enemy.life<=enemy.maxHP*(p.awake?.30:.25));
 $('life'+i).style.width=p.life/maxLife*100+'%';$('qi'+i).style.width=p.qi+'%';
 write('val'+i,p.life+' / '+maxLife);resources(p,i);
 write('win'+i,G.mode&&!trial?'◆'.repeat(G.wins[i])+'◇'.repeat(2-G.wins[i]):'')
 }
 write('time',G.mode&&Number.isFinite(G.left)?String(Math.ceil(G.left/60)):'∞');write('round',trial?'试炼 '+(trial.depth+1)+' / '+trial.route.length:G.mode?'第 '+G.round+' 回合':'自由训练');
 let a=G.p[0],b=G.p[1],s=G.mode?(G.mode===1?'人机对决　·　三局两胜':'2P　'+bind[1].slice(0,4).map(keyName).join(' ')+'　'+bind[1].slice(4,10).map((c,i)=>keyName(c)+' '+labels[i+4]).join('　')):'陪练 · '+['站立','格挡','双人','随机格挡','两击替身','命中确认'][G.dummy]+'　│　'+(debug?[a,b].map(p=>label(p.i)+' '+(p.a?moveOf(p.kind,p.a)[6]+' '+p.f+'F':p.dash?'冲刺 '+(stride.length-p.dash)+'F':'硬直 '+p.stun+'F')+' 防 '+p.guard).join('　'):G.feed.length&&G.t-G.feed.at(-1).t<155?'输入　'+G.feed.map(k=>k.dir+keyName(bind[0][ids.indexOf(k.key)])).join('  '):G.drill==='shield'?'贴身按 '+keyName(bind[0][0])+' 或 '+keyName(bind[0][1])+' ＋ '+keyName(bind[0][4])+'　·　破防后松开方向，连按普攻追击':G.drill==='far'?'按 '+keyName(bind[0][7])+'　'+styles[a.kind].tip+'':'连按 '+keyName(bind[0][4])+' 五连　·　远招 15 气　·　冲刺 20 气　·　替身 1 豆　·　奥义 4 豆　·　贴墙再跳');
 if(G.stage&&!trial&&!debug)s='非奥义 ×'+Math.round(paceRate(G)*100)+'% · '+s;if(trial)s=trialOverview();
 if(G.rows&&!debug)s=G.mode===2?'2P　'+teamKeys.map((_,i)=>keyName(bind[1][10+i])+' '+labels[10+i]).join('　'):bonds[a.bond][0]+' · '+bonds[a.bond][1]+(!G.mode?'　│　F 补满两人气血　·　点击头像调整阵容':'　│　三局两胜');

 if(!G.mode&&!debug&&a.a)s+='　│　'+((a.a==='sky4'||a.a==='sky5')?ultLabel(a):a.a==='shot'&&a.lane?branches[a.kind][a.lane>0?2:3]:moveOf(a.kind,a.a)[6]);
 if(!G.mode&&G.drill==='far')s+='　│　间距 '+Math.round(Math.abs(a.x-b.x))+' / '+(G.width-28);
 if(!G.mode&&b.broken)s+='　│　破防 '+b.broken+'F';
 if(!G.mode&&G.drill==='defend')s='每轮自动复位　·　挨打按 '+keyName(bind[0][15])+' 替身　·　来招前按 '+keyName(bind[0][3])+' 普通格挡';
 if(G.drill==='corner')s='墙边　·　'+arts[a.kind][4]+'　│　'+keyName(bind[0][8])+' 可空挥续按　·　'+keyName(bind[0][3])+' ＋ '+keyName(bind[0][7])+' 抓投';
 if(a.phase2)s='二段 '+(Math.ceil(a.phase2/6)/10).toFixed(1)+' 秒　再按 '+keyName(bind[0][8])+'　'+arts[a.kind][0][6]+'　·　'+arts[a.kind][2];
 if(a.phase3)s='三段 '+(Math.ceil(a.phase3/6)/10).toFixed(1)+' 秒　再按 '+keyName(bind[0][8])+'　第三段 · '+extraSkills[a.kind][6];
 if(a.pursue&&b.stun)s='撞墙追击　·　再按 '+keyName(bind[0][4])+'　'+arts[a.kind][4];
 if(G.depth&&!debug)s='下层 · '+depths[G.mapId]+' · '+propHint(G.mapId);else if(G.props?.length&&!debug&&!a.a&&!a.phase2&&!a.phase3&&!a.pursue)s='乱斗 · '+propHint(G.mapId);
 if(a.awake&&!debug&&!a.phase2&&!a.phase3&&!a.pursue)s+='　│　觉醒 · 三连跳 · 伤害 +30% · 攻速 +25%　冷却 −20%　移速 +'+Math.round((awakeRun(a)-1)*100)+'%';
 if(nineBooks[a.kind]&&!debug){
   const step=a.phase3?2:a.phase2?1:0,left=a.phase3||a.phase2;
   if(left||!a.cd)s='九式 · '+'一二三'[step]+'　'+(left?(left/60).toFixed(1)+'s　':'')+nineBooks[a.kind].map((row,i)=>['','↑','↓'][i]+keyName(bind[0][8])+' '+row[step][6]).join('　')
 }
 const crowd=G.run&&b.enemy;
 $('troops').hidden=!crowd;document.querySelector('#hud .right').style.visibility=crowd?'hidden':'';
 $('quickSave').hidden=!(G.run&&performance.now()-G.savedAt<1350&&jDisk);
 if(G.run){const r=G.run;s=jStatus(r)+'　'+(G.king?'绝命领域 · 禁疗':G.stage.name)+'　'+G.title+'　击败 '+(r.kills+G.defeated)+(G.boss?'　禁疗':'　复活 '+r.revive)+(r.m===3?'　灯 '+r.lamp:'')+(r.m===4?'　'+['雷雨','减疗','疾行'][r.w%3]:'');write('time',timeJ(r));write('round','第 '+r.w+' 关');write('win0','');write('win1','');
 if(!crowd)document.querySelector('#hud .right .identity').textContent=G.king?fateNames[G.king.phase-1]+' · 阎罗天':G.elite?'精英 · '+names[b.kind]:G.title;document.querySelector('#hud .right').classList.toggle('throne',!!G.king);
 if(crowd)$('troops').innerHTML='本波击败　'+G.defeated+' / '+G.total+'<small>'+guards[b.job]+'　'+b.life+' / '+b.maxHP+'</small>'
 }
 write('stats',(record?'● 录制 '+(tape.length/60).toFixed(1)+'s　':loop?'循环回放　':'')+(panel==='step'?'逐帧　. 前进　Esc 继续　│　':'')+s);
 write('intro',G.intro>18?(G.run?G.title:trial?trial.path.at(-1)?.name||'江湖试炼':'第 '+G.round+' 回合'):G.intro?'开战':'')
}
let last=0,acc=0;
function updateGame(){
 if(G.run){G.tick(held);ComicFX.tick(G);InkFX.tick(G);checkJ();return}
 if(record){
 tape.push([{...held[1]},events]);events=[];
 if(tape.length>=480)record=false
 }
 if(loop&&tape.length){
 let [keys,list]=tape[cursor++%tape.length];
 held[1]={...keys};for(let [k,h] of list)G.input(1,k,h)
 }
 G.tick(held);labTick(G);ComicFX.tick(G);InkFX.tick(G)
}
function frame(now){
 if(G.run&&last)clockJ(now-last);
 acc+=last?Math.min(80,now-last):0;last=now;
 const step=1000/60,redraw=acc+1e-7>=step;
 while(acc+1e-7>=step){if(!paused){updateGame();if(G.end)showEnd()}acc=Math.max(0,acc-step)}
 if(redraw&&!document.hidden){bookTick();draw()}requestAnimationFrame(frame)
}
newGame(0);loadKeys();draw();
window.__omGame={runSelfTests:()=>runChecks(),state:()=>({g:G,paused,held}),ready:true};
requestAnimationFrame(frame);
