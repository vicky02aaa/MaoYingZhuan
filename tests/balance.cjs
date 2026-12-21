const fs=require('fs'), assert=require('node:assert/strict');
process.chdir(__dirname+'/..');
eval(['combat','team','adventure'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()');
function test(){
 const report=(function audit(){
const report=[];
for(let k=0;k<10;k++){
 let ok=0,miss=[],loose=[],max=0;
 for(let n=0;n<27;n++){
 const route=n.toString(3).padStart(3,'0'),g=new Duel(2,[k,0],true),[p,o]=g.p;
 g.intro=0;p.x=280;o.x=340;p.beans=0;
 let seen=new Set(),gap=false,idx=0;const hit=g.hit.bind(g);
 g.hit=(a,b,key,...rest)=>{if(a===p&&p.nine?.a===key)seen.add(p.nine.stage);return hit(a,b,key,...rest)};
 for(let t=0;t<128;t++){
  if(idx<3&&!g.freeze&&!g.slow&&(!idx||(idx===1?p.phase2:p.phase3))){
    let v=route[idx++];g.input(0,'i',{u:v==='1',s:v==='2'})
  }
  g.tick([{},{}]);
  if(seen.size&&seen.size<3&&!o.stun&&!o.toss&&!o.ice)gap=true;
 }
 if(idx!==3)throw Error('route '+k+' '+route);
 if(seen.size===3){if(!gap)ok++;else loose.push(route)}else miss.push(route);
 max=Math.max(max,1500-o.life)
 }
 report.push({name:names[k],ok,miss,loose,max})
}
return report})();
 const checks=(function checks(){
const rows=[];
for(let k=0;k<10;k++){
 let row=[];
 for(const form of [0,1,2]){
   const g=new Duel(2,[k,0],true),[p,o]=g.p;g.intro=0;p.x=260;o.x=320;p.beans=4;p.meter=3;p.awake=form?300:0;p.school=form;
   g.input(0,'o');for(let i=0;i<130;i++)g.tick([{},{}]);row.push(o.maxHP-o.life)
 }
 for(const mode of ['jab','dash','shot']){
   const g=new Duel(2,[k,0],true),[p,o]=g.p;g.intro=0;p.x=260;o.x=303;p.beans=0;
   g.input(0,mode==='shot'?'uShot':'i');
   let pressed=false,done=false;
   for(let i=0;i<80;i++){
     if(!g.freeze&&!g.slow){
       if(mode==='shot'&&p.a==='shot'&&p.cancel&&!pressed){g.input(0,'i');pressed=true}
       else if(!pressed&&p.phase2&&p.cancel){g.input(0,mode==='jab'?'j':'lDash',{l:mode==='dash'});pressed=true}
       else if(pressed&&!done&&(mode==='jab'&&p.a==='j1'&&p.cancel||mode==='dash'&&p.dash&&stride.length-p.dash>=3)){g.input(0,'i');done=true}
     }
     g.tick([{},{}])
   }
   row.push(mode==='shot'?!!p.nine:p.nine?.stage===1)
 }
 rows.push(row)
}
return rows})();
 const beans=(function protection(){
 const g=new Duel(2,[0,1],true),[p,o]=g.p;g.intro=0;p.x=270;o.x=315;
 p.beans=0;g.input(0,'i');g.tick([{},{}]);g.input(0,'i');
 for(let t=0;t<23;t++)g.tick([{},{}]);
 if(p.nine?.stage!==0||!p.phase2)throw Error('buffered skill');
 o.beans=1;o.stun=15;o.chain=2;bindRoot(o,40);bindRoot(o,32);
 if(o.states.root.time!==40)throw Error('root');
 g.action(o,{key:'escape'});if(o.states.root||o.stun||!o.inv||o.beans)throw Error('escape');
 o.inv=0;o.chain=11;o.stun=18;
 g.start(p,'j1');g.hit(p,o,'j1',1,'');
 if(!o.inv||!o.fall||o.floorPending)throw Error('protection');
 const out=[];
 for(let k=0;k<10;k++){
   const h=new Duel(2,[k,(k+1)%10],true);h.intro=0;h.p[0].x=236;h.p[1].x=300;h.p[0].beans=0;
   for(let i=0;i<120;i++){
     const a=h.p[0];if(!i||!h.freeze&&!h.slow&&(a.phase2||a.phase3))h.input(0,'i',{s:true});
     h.tick([{},{}])
   }
   if(h.p[0].beans>1)throw Error('double gain '+k);out.push(h.p[0].beans)
 }
 return out
})();
 assert.equal(report.reduce((sum,x)=>sum+x.ok,0),263);
 assert(checks.every(row=>row.slice(0,3).every(d=>d===375)&&row.slice(3).every(Boolean)));
 console.log(JSON.stringify({report,checks,beans}))
}