// One owner per visual event. Combat events remain untouched for audio and replay.
const ComicFX=(()=>{
 const scenes=new WeakMap(), mapped=new WeakSet();
 const labels={heavy:'轰',break:'破',parry:'铮',wallBurst:'砰'};
 const ranks={break:5,parry:4,heavy:3,wallBurst:2};
 const colors={hit:'#ffcb52',heavy:'#ff733c',guard:'#43dcff',parry:'#ffe066',break:'#ff543b',wallBurst:'#f5be77',landing:'#e5cfac'};
 const durations={hit:12,heavy:16,guard:13,parry:17,break:20,landing:10,wallBurst:18};
 function classify(e){
  if(e.txt==='破防')return 'break';
  if(e.landed||e.slamFloor)return 'landing';
  if(e.rangeLane!=null)return null; // dedicated projectile atlas
  if(e.type==='guard'&&e.txt!=='格挡')return null;
  if(e.type==='parry'&&e.txt!=='藏锋')return null;
  if(e.type==='hit'&&e.finishing)return 'heavy';
  return Object.hasOwn(durations,e.type)?e.type:null
 }
 function make(s){
  let time=0;
  return {update(dt){time+=dt*60},done:()=>time>=durations[s.type],
   draw(ctx){paint(ctx,s,time/durations[s.type])}}
 }
 const registry=Object.fromEntries(Object.values(pixelFxEvents.specs).map(v=>[v.effect,make]));
 function tick(g){
  let z=scenes.get(g);
  if(!z||z.p!==g.p||z.depth!==g.depth||g.t<z.t){
   z={p:g.p,depth:g.depth,host:new FxHost({registry,matchSeed:19}),seen:new WeakSet(),id:0,t:-1,next:0};
   scenes.set(g,z)
  }
  const h=z.host;
  if(!display.effects||g.drop||g.finalCut){
   h.clear();z.next=0;z.t=g.t;for(const e of g.effects)z.seen.add(e);return
  }
  if(z.t!==g.t){h.update();z.t=g.t}
  const pending=[];
  for(const e of g.effects){
   if(z.seen.has(e))continue;
   z.seen.add(e);
   const type=classify(e);if(!type)continue;
   mapped.add(e);
   if(e.landed&&g.effects.some(a=>a.slamFloor&&a.x===e.x&&a.y===e.y&&a.max-a.n===e.max-e.n))continue;
   pending.push({e,type,priority:ranks[type]||0})
  }
  pending.sort((a,b)=>b.priority-a.priority);
  const cap=[5,9,14,18][display.quality-1]||5;
  while(h.size()>cap)h.items.shift();
  for(const {e,type,priority} of pending){
   if(h.size()>=cap){
    const i=h.items.findIndex(it=>(ranks[it.spec.type]||0)<=priority);
    if(i<0)continue;
    h.items.splice(i,1)
   }
   const caption=priority>0&&display.flash&&display.quality>1&&g.t>=z.next;
   if(caption)z.next=g.t+14;
   const tier=movePresentation.presentationOf(e.color,e.move,false).tier;
   h.emit(type,{x:e.x,y:e.y,d:e.d,eventId:++z.id,rank:e.rank,caption,tier,e,worldWidth:g.width})
  }
 }
 function paint(c,s,u){
  const {type:t,e}=s, col=colors[t], ink='#16172a', q=display.quality;
  const f=Math.min(1,u),k=Math.sqrt(f),a=Math.min(1,(1-f)*2);
  const ground=t==='landing',wall=t==='wallBurst',shield=t==='guard'||t==='parry';
  const light=t==='hit',d=s.d;
  c.save();
  if(light||t==='heavy'){
   const v=f*(light?.5:.62);
   if(!(e.rank&&pixelImpact(e,v))&&!pixelfxHit(e,v))hitFlare({...e,rank:e.rank||1},v)
  }
  if(e.slamFloor)floor659(e,f);
  c.translate(s.x,s.y);c.scale(d*s.scale,s.scale);
  c.globalAlpha*=a*(display.flash?1:.62);
  const shape=(color,...xy)=>{
   c.beginPath();c.moveTo(xy[0],xy[1]);
   for(let j=2;j<xy.length;j+=2)c.lineTo(xy[j],xy[j+1]);
   c.closePath();c.fillStyle=color;c.fill()
  };
  if(shield){
   for(let i=0;i<(t==='parry'?3:2);i++){
    c.beginPath();c.ellipse(0,0,14+k*12+i*4,25+k*14+i*3,0,-1.45,1.45);
    c.strokeStyle=[ink,col,'#fffde3'][i];c.lineWidth=5-i*1.4;c.stroke()
   }
  }
  const count=(light?3:ground?6:wall?9:shield?5:12)+(q-1)*2;
  for(let i=0;i<count;i++){
   c.save();
   const b=((s.seed+i*37)%97)/97;
   if(ground){
    c.translate((i%2?1:-1)*(10+k*(24+b*42)),-k*(2+9*b));
    c.scale(i%2?1:-1,1);
    shape('#503f3b',-13,2,2,-4,9,-10*b,16,1);
    shape(i%3?col:'#fff4de',-10,1,1,-2,8,-8*b,14,0)
   }else{
    c.rotate(wall||shield?(i/(count-1)-.5)*2.5:light?(b-.5)*1.4:i*6.283/count+.17);
    const r=(shield?23:light?12:9)+k*(11+24*b),l=(light?10:18+22*b)*(1-f)*(s.tier>1?1.2:1);
    const w=light?1.4:3;
    shape(ink,r-2,1,r+5,-w,r+l+4,-2,r+7,w+1);
    shape(i%3?col:'#fff7de',r,0,r+6,-w+1,r+l,-2,r+6,w);
    if(t==='break'||wall)shape(col,r+7,5,r+14,7,r+10,12,r+6,8)
   }
   c.restore()
  }
  c.restore();
  if(!s.caption||f>.87||!display.flash||q===1)return;
  c.save();
  c.translate(Math.max(38,Math.min(s.worldWidth-38,s.x+d*63)),Math.max(36,s.y-48-k*12));
  c.rotate(-.22);c.globalAlpha*=Math.min(1,(.87-f)*4);
  shape(ink,-36,15,-20,-14,35,-14,21,15);
  shape(col,-37,17,21,15,35,-9,24,19);
  for(let i=0;i<4;i++)shape(col,-27-i*4,10,-22-i*4,10,-13-i*4,-9);
  c.font='italic 900 30px "Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.lineWidth=4;c.strokeStyle=ink;c.strokeText(labels[t],1,-2);c.fillStyle='#fffbea';c.fillText(labels[t],1,-2);c.restore()
 }
 function draw(g,layer,c){if(display.effects)scenes.get(g)?.host.draw(layer,c)}
 return {tick,draw,owns:e=>display.effects&&mapped.has(e),host:g=>scenes.get(g)?.host}
})();