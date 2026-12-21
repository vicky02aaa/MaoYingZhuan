const fs=require('fs'), assert=require('node:assert/strict');
process.chdir(__dirname+'/..');
eval(['combat','team','adventure'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()');
function test(){console.log((function check(){
let count=0, hits=0;
for(const kind of [9])for(const form of [0,1,2])for(const side of [0,1])for(const gap of [60,475])for(let n=0;n<27;n++){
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
for(const kind of [9]){const g=new Duel(2,[kind,0],true),p=g.p[0];g.intro=0;g.freeze=4;g.input(0,'i',{u:true});
for(let t=0;t<12;t++)g.tick([{},{}]);if(p.a||p.nine)throw Error('buffer');
g.input(0,'i');for(let t=0;t<205;t++)g.tick([{},{}]);if(p.cd<330||p.phase2)throw Error('timeout '+p.cd);
}return {count,hits}})());const results=[];
for(const mode of ['guard','armor','whiff','wall','vault','break']){
 const g=new Duel(2,[9,0],true),[p,o]=g.p;g.intro=0;p.x=mode==='wall'?510:110;o.x=p.x+(mode==='whiff'||mode==='vault'?330:47);
 if(mode==='armor')o.iron=100;
 if(mode==='wall'||mode==='break'){p.phase3=100;p.meter=3}
 else if(mode==='vault')p.meter=2;
 else p.phase2=120;
 let broken=false,grab=false,bounce=false,link=false;
 g.input(0,mode==='vault'?'lDash':'i',{u:mode==='vault',s:!!p.phase2});
 for(let i=0;i<58;i++){
   if(mode==='vault'&&p.cancel&&!g.freeze&&p.a==='rush')g.input(0,'i');
   if(mode==='whiff'&&i===14)g.input(0,'i');
   g.tick([{}, {s:mode==='guard'||mode==='break'}]);broken||=o.guard===0;grab||=!!o.toss;bounce||=o.bounced;link||=p.a==='art9'
 }
 results.push([mode,grab,bounce,link,p.phase3,o.guard,o.life,p.cd,broken,p.meter])
}
if(!results[0][1]||!results[1][1]||results[2][7]||!results[2][4]||!results[3][2]||!results[4][3]||!results[5][8]||results[5][9])throw Error(JSON.stringify(results));
console.log(results)}