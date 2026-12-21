const fs=require('fs'), assert=require('node:assert/strict');
process.chdir(__dirname+'/..');
eval(['combat','team','adventure'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()');
function test(){console.log((function check(){
let count=0, hits=0;
for(const kind of [0,1])for(const form of [0,1,2])for(const side of [0,1])for(const gap of [60,475])for(let n=0;n<27;n++){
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
for(const kind of [0,1]){const g=new Duel(2,[kind,0],true),p=g.p[0];g.intro=0;g.freeze=4;g.input(0,'i',{u:true});
for(let t=0;t<12;t++)g.tick([{},{}]);if(p.a||p.nine)throw Error('buffer');
g.input(0,'i');for(let t=0;t<205;t++)g.tick([{},{}]);if(p.cd<330||p.phase2)throw Error('timeout '+p.cd);
}return {count,hits}})());const results=[];
for(const mode of ['left','right','wall','pull','borrow','swap','trap']){
 const silk=['pull','borrow','trap'].includes(mode);
 const g=new Duel(2,[silk?1:0,2],true),[p,o]=g.p;g.intro=0;
 p.x=mode==='left'?310:mode==='wall'?541:185;
 o.x=mode==='left'?220:mode==='wall'?625:silk?392:267;
 if(mode==='trap')o.x=273;
 if(mode==='pull'||mode==='borrow')p.phase2=135;
 g.input(0,'i',{s:mode==='swap'||mode==='trap',r:mode==='borrow'});
 let root=false,back=false,changed=false,echo=false;
 for(let t=0;t<74;t++){
   if(mode==='swap'&&t===23)g.input(0,'i',{s:true});
   if(mode==='swap'&&t===50)g.input(0,'i',{s:true});
   g.tick([{},{}]);
   if(t===16)back=mode==='left'?p.x<o.x:p.x>o.x;
   if(t===36)changed=p.x===185;
   root||=!!o.states.root&&t>30;
   echo||=g.fields.some(e=>e.moon==='shadowBurst')
 }
 results.push([mode,p.x,o.x,p.meter,back,changed,echo,root])
}
const [l,r,w,p,b,s,t]=results;
assert(l[4]&&r[4]&&l[3]===1&&r[3]===1&&!w[4]&&!w[3]&&w[1]<w[2]);
assert(p[2]<275&&b[1]>p[1]+100&&s[4]&&s[5]&&s[6]&&t[7]);
console.log(results)}