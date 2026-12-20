from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,os
w=sync_playwright().start()
b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
p=b.new_page(viewport={'width':1280,'height':840});ev=p.evaluate;errors=[]
p.on('pageerror',lambda e:errors.append(str(e)))
p.add_init_script('window.requestAnimationFrame=()=>1')
p.goto(Path(sys.argv[1]).resolve().as_uri())
act=lambda s:ev("s=>document.querySelector('[data-action='+s+']').click()",s)
def step(n):ev("n=>{while(n-->0)updateGame();draw()}",n)
import base64,subprocess as sp,wave,tempfile
tmp=tempfile.TemporaryDirectory()
video=tmp.name+'/v.mp4';audio=tmp.name+'/a.wav'
pipe=sp.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-r','20','-i','-','-c:v','libx264','-threads','3','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',video],stdin=sp.PIPE)
# 以逻辑帧记录游戏本身的音符和音量，使用 Web Audio 将它们渲染到同一时间轴。
ev("""()=>{
 unlock();clearInterval(music);window.score=[];window.frameNo=0;
 window.mixTone=tone.toString();tone=(...args)=>score.push([frameNo,...args]);
 display.quality=2;window.out=document.createElement('canvas');out.width=960;out.height=540
}""")
ev("Promise.all([pixelAtlas.decode(),comboAtlas.decode(),InkFX.atlas.decode()])")
shots=Path('/tmp/rigMovie11');shots.mkdir(exist_ok=True)
for k in range(10):
 act('select');act('pick0'+str(k));act('go')
 for air in [0,1]:
  ev("flat="+("true" if air else "false")+";locationId="+("-1" if air else "1")+";newGame(0)")
  act('near')
  ev("window.sequence=[];window.presses=0;window.seenHits=0;window.floorSeen=false")
  expected=['lift','air','air2','air3','dive'] if air else ['j1','j2','j3','j4','j5']
  count=0;snapped=set()
  for j in range(30):
   if count<5 and ev("!presses||G.p[0].hit&&!G.freeze&&sequence.length===presses"):
    key='w' if air and count==0 else 's' if air and count==4 else None
    if key:p.keyboard.down(key)
    p.keyboard.press('j')
    if key:p.keyboard.up(key)
    count+=1;ev('presses++')
   jpeg,n,floor=ev("""()=>{
    for(let i=0;i<3;i++){
     updateGame();frameNo++;
     const h=G.p[0];
     if(h.hit&&h.a&&sequence.length<presses&&sequence.at(-1)!==h.a)sequence.push(h.a)
     if(G.effects.some(e=>e.slamFloor))floorSeen=true
    }
    draw();const pen=out.getContext('2d');pen.drawImage(C.canvas,0,0,960,540);
    pen.fillStyle='#101924e6';pen.fillRect(12,475,266,39);pen.fillStyle='#ffdfab';pen.font='bold 20px sans-serif';
    pen.fillText(names[G.p[0].kind]+'   ·   '+(sequence[0]==='lift'?'挑空追击':'地面五连')+'   '+sequence.length+'/5',24,502);
    return [out.toDataURL('image/jpeg',.87),sequence.length,floorSeen]
   }""")
   data=base64.b64decode(jpeg.split(',')[1]);pipe.stdin.write(data)
   if n and n not in snapped:
    (shots/f'{k}{air}{n}.jpg').write_bytes(data);snapped.add(n)
   if floor and 6 not in snapped:
    (shots/f'{k}{air}6.jpg').write_bytes(data);snapped.add(6)
  hits=ev('sequence');print(k,air,hits,floor)
  assert hits==expected and (not air or floor)
pipe.stdin.close();assert pipe.wait()==0
assert not errors,errors
pcm=ev("""async()=>{
 const offline=new OfflineAudioContext(1,44100*30,44100);
 const play=new Function('ctx','time','enabled','display','return ('+mixTone.replace('ctx.currentTime','time')+')');
 for(const [frame,...args] of score)play(offline,frame/60,true,display)(...args);
 const data=(await offline.startRendering()).getChannelData(0);
 const bytes=new Uint8Array(Int16Array.from(data,x=>Math.round(Math.tanh(x*1.4)*32766)).buffer);
 let str='';for(let n=0;n<bytes.length;n+=8192)str+=String.fromCharCode(...bytes.subarray(n,n+8192));return btoa(str)
}""")
with wave.open(audio,'wb') as wav:
 wav.setparams((1,2,44100,0,'NONE','NONE'));wav.writeframes(base64.b64decode(pcm))
sp.run(['ffmpeg','-y','-loglevel','error','-i',video,'-i',audio,'-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart','../十侠动势-v0.6.5.11.mp4'],check=True)
b.close()
