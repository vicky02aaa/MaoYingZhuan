const fs=require('fs'), assert=require('node:assert/strict');
process.chdir(__dirname+'/..');
eval(['combat','team','adventure'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()');
function test(){console.log((function check(){
let count=0, hits=0;
for(const kind of [7,8])for(const form of [0,1,2])for(const side of [0,1])for(const gap of [60,475])for(let n=0;n<27;n++){
 const g=new Duel(2,side?[0,kind]:[kind,0],true),p=g.p[side],o=g.p[1-side];g.intro=0;
 g.p[0].x=60;g.p[1].x=60+gap;
 if(form){p.awake=450;p.school=form}
 const tick=()=>g.tick([{},{}]);
 for(let i=0;i<3;i++){
   const dir=Math.floor(n/3**i)%3;
   g.input(side,'i',{u:dir===1,s:dir===2});tick();
   if(p.nine?.stage!==i||p.nine.row!==dir)throw Error(JSON.stringify({side,gap,n,i,form,a:p.a,f:p.f,cd:p.cd,dir,phase:p.phase2,third:p.phase3}));
   for(let t=0;t<55;t++){
     if(i<2&&!g.freeze&&!g.slow&&(p.phase2||p.phase3))break;
     tick()
   }
 }
 if(!p.cd||p.phase2||p.phase3||!Number.isFinite(p.x+p.y))throw Error('end '+n);
 if(o.life<1500)hits++;
 count++
}
for(const kind of [7,8]){const g=new Duel(2,[kind,0],true),p=g.p[0];g.intro=0;g.freeze=4;g.input(0,'i',{u:true});
for(let t=0;t<12;t++)g.tick([{},{}]);if(p.a||p.nine)throw Error('buffer');
g.input(0,'i');for(let t=0;t<205;t++)g.tick([{},{}]);if(p.cd<330||p.phase2)throw Error('timeout '+p.cd);
}const log=[],modern=true;for(const [kind,route,form] of [[7,'110',2],[7,'222',1],[8,'110',2],[8,'222',1]]){
 const g=new Duel(2,[kind,0],true);g.intro=0;const [p,o]=g.p;
 p.x=238;o.x=304;p.meter=2;
 if(form){p.awake=360;p.school=form}
 for(let i=0;i<102;i++){
   if([0,29,58].includes(i)){
     const dir=route[i/29];g.input(0,'i',{u:dir==='1',s:dir==='2'})
   }
   g.tick([{},{}]);
   if(modern&&[0,29,58].includes(i)&&p.nine?.stage!==i/29)throw Error('route '+route+' '+i+' '+p.a+' '+g.freeze);
   if((kind===7?[12,38,72]:[10,38,72]).includes(i)){
      log.push([route,i,p.a,p.f,p.x,o.life,p.nine?.m[6],kind===7?[o.rime,o.ice]:o.states.poison?.layers])
   }
 }
}
if(log[1][7][1]<=0||log[2][7][0]||log[8][7]||log[11][7]!==3||log[7][4]<304)throw Error('status');
const g=new Duel(2,[8,0],true),[p,o]=g.p;g.intro=0;p.x=100;o.x=369;let needles=0;
const hit=g.hit.bind(g);g.hit=(...args)=>{if(args[2]==='needle')needles++;return hit(...args)};
g.input(0,'i',{u:true});for(let i=0;i<51;i++)g.tick([{},{}]);if(needles!==1)throw Error('needles '+needles);
return {count,hits,names}})())}