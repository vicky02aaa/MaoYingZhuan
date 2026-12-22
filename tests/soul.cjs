const fs=require('node:fs');process.chdir(__dirname+'/..');
Function(['combat','team','adventure'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+'\nreturn ('+testSoul.toString()+')()')();
function testSoul(){
 const check=(v,t)=>{if(!v)throw Error(t)};
 function pair(k=0,m=0){const g=new Duel(2,[k,m],true);g.intro=0;g.p[0].x=285;g.p[1].x=337;return g}
 const tick=(g,n)=>{for(let i=0;i<n;i++)g.tick([{},{}])};
 const out={moves:0,ult:0,escape:0,patterns:0};
 for(let k=0;k<10;k++){
  for(let form=0;form<3;form++){
   const g=pair(k),[a,b]=g.p;a.awake=form?900:0;a.school=form;a.beans=6;b.mirror=40;b.inv=40;b.iron=100;
   g.input(0,'o');tick(g,100);check(a.beans===2&&b.life===(form?1050:1125),'ultimate '+k+' '+form+' '+b.life);out.ult++;
   let h=pair(k);h.p[0].beans=5;h.p[1].phaseTime=100;h.input(0,'o');tick(h,80);check(h.p[1].life===1500,'void '+k)
  }
  for(const form of [1,2]){
    for(let n=0;n<27;n++){
      const h=pair(k),[p,o]=h.p;p.awake=900;p.school=form;p.beans=0;p.qi=0;
      let stage=0;const route=n.toString(3).padStart(3,'0');
      for(let i=0;i<135;i++){
        if(stage<3&&!h.freeze&&!h.slow&&(!stage||(stage===1?p.phase2:p.phase3))){const v=route[stage++];h.input(0,'i',{u:v==='1',s:v==='2'})}
        h.tick()
      }
      check(stage===3&&p.beans<=1&&Number.isFinite(p.x+o.x+o.life+p.qi)&&p.qi<=100,'route '+k+form+route+' beans '+p.beans);out.patterns++
    }
    for(const key of ['j','uShot'])for(const dir of [{},{u:true},{s:true}]){
      const h=pair(k),p=h.p[0];p.awake=900;p.school=form;h.input(0,key,dir);tick(h,96);check(Number.isFinite(h.p[1].life),'branch');out.moves++
    }
  }
  const h=pair(k),[p,o]=h.p;Object.assign(p,{power:100,stun:60,toss:8,ice:90,down:6});h.freeze=2;h.input(0,'wake',{u:true});
  check(p.awake===900&&!p.toss&&!p.ice&&!p.stun&&!p.down&&o.vy<0,'burst '+k)
 }
 for(const dir of [{},{l:true},{r:true},{u:true},{s:true}]){
   const g=pair(),p=g.p[0];Object.assign(p,{stun:34,ice:9,chain:1,beans:6});g.input(0,'escape',dir);
   check(p.beans===5&&p.inv===36&&p.escapeCD===900&&!p.ice&&p.x>=g.wallLeft&&p.x<=g.wallRight,'escape');out.escape++
 }
 {
  const g=pair(),[p,o]=g.p;p.qi=0;p.beans=0;g.start(p,'j1');g.hit(p,o,'j1',1,'');check(p.qi===3,'normal');
  for(const a of [openers[0],'second','extra']){g.start(p,a);g.hit(p,o,a,1,'')}
  check(p.qi===18&&p.beans===1,'per hit '+p.qi+' '+p.beans);
  g.start(p,'scroll2');g.hit(p,o,'scroll2',1,'');g.hit(p,o,'scroll2',1,'');check(p.beans===2,'school');
 }
 for(const aura of ['mirror','phaseTime']){
   const g=pair(),[p,o]=g.p;o.beans=0;o[aura]=90;g.input(0,'j');tick(g,18);check(o.beans===1,'counter '+aura)
 }
 for(const air of [false,true]){
   const g=pair(),p=g.p[0];if(air){p.y=200;p.ground=false}g.input(0,'lDash');tick(g,1);check(p.qi===(air?85:88),'dash '+p.qi)
 }
 for(const [low,high] of [['j1','pierce'],['pierce','scroll2'],['scroll2','moon']]){
   const g=pair(),[p,o]=g.p;g.start(p,low);p.f=activeMove(p)[0];g.start(o,high);tick(g,1);
   check(o.life<1500&&o.a===high&&!o.stun,'armor '+low+high+' '+o.life+' '+o.a)
 }
 const g=pair();g.freeze=4;g.input(0,'i');tick(g,10);check(!g.p[0].a,'buffer');
 for(let k=0;k<10;k++){
  const duel=pair(k,(k+1)%10);
  for(const p of duel.p){p.beans=6;duel.input(p.i,'o')}
  tick(duel,110);check(duel.p.every(p=>p.life===1125),'simultaneous '+k)
 }
 for(const [a,n] of [['j1',12],['pierce',15]]){
   const h=pair(),p=h.p[0];h.start(p,a);p.f=h.timeline(p).last+1;h.input(0,'lDash');tick(h,1);check(p.qi===100-n,'cancel '+a+' '+p.qi)
 }
 const h=pair(),p=h.p[0];p.qi=0;tick(h,60);check(p.qi===12,'regeneration');p.awake=900;tick(h,300);check(p.qi===100&&p.awake===600,'duration');tick(h,600);check(!p.awake,'end');
 return out
}