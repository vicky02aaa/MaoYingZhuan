// Rebuild optional atlas from patch-gg/pixelfx@5294518ce7c72e48b6100a744596e0acf57f2826
// node tools/pixel658.mjs ../pixelfx  (Node 18+, Python Pillow)
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
const {loadEffect,renderFrames}=await import(pathToFileURL(resolve(process.argv[2],'tools/lib/fxlib.mjs')));
const picks=[
 ['melee/claw-swipe',3,18],['water/splash',7,38],['fire/flame-pillar',18,86],
 ['lightning/zap-hit',1,19],['melee/double-slash',2,16],['melee/thrust',3,15],
 ['impacts/ground-slam',0,13],['ice/ice-shatter',23,51],['nature/root-snare',9,40],
 ['holy/sunburst',0,29],['impacts/hit-spark',0,11]
];
const W=88,H=72,N=8,buf=Buffer.alloc(W*N*H*picks.length*4);
for(const [row,[id,start,end]] of picks.entries()){
 const {w,h,frames}=renderFrames(await loadEffect(id),{actor:false});
 const seq=Array.from({length:N},(_,i)=>frames[Math.round(start+(end-start)*i/(N-1))].clear);
 let left=w,right=0,top=h,bottom=0;
 for(const a of seq)for(let j=0;j<a.length;j+=4)if(a[j+3]>66){
  const x=j/4%w,y=Math.floor(j/4/w);
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)
 }
 const scale=Math.max((right-left+7)/W,(bottom-top+7)/H,.72);
 for(const [i,a] of seq.entries())for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=Math.round((x-W/2)*scale+(left+right)/2),v=Math.round((y-H/2)*scale+(bottom+top)/2);
  if(u<0||v<0||u>=w||v>=h)continue;
  const j=4*(u+v*w),b=4*(x+i*W+(y+row*H)*N*W);
  if(a[j+3]<25)continue;
  buf.set(a.subarray(j,j+4),b)
 }
}
execFileSync('python',['-c',`import sys
from PIL import Image
im=Image.frombytes("RGBA",(704,792),sys.stdin.buffer.read())
im.quantize(192,method=2,dither=0).save("assets/pixel658.png",optimize=True)`],{input:buf});
