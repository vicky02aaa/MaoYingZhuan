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
ev("InkFX.atlas.decode()")
shots=Path('/tmp/range6510');shots.mkdir(exist_ok=True)
for k in range(10):
 act('select');act('pick0'+str(k));act('go')
 for i,lane in enumerate(['','w','s']):
  act('near')
  hp=ev("G.p[0].x=G.width/2-102;G.p[1].x=G.width/2+102;G.p[0].qi=100;G.p[1].life")
  if i==1:ev("G.p[0].awake=440")
  if lane:p.keyboard.down(lane)
  p.keyboard.press('u')
  if lane:p.keyboard.up(lane)
  frames,idx,life,actual=ev("""()=>{
   const frames=[];let idx=-1,lane=null;
   for(let j=0;j<20;j++){
    for(let i=0;i<3;i++){updateGame();frameNo++}
    draw();const pen=out.getContext('2d');pen.drawImage(C.canvas,0,0,960,540);
    const s=G.shots[0];if(s)lane=s.lane;
    if(s&&(s.mode?s.age>=s.wait&&s.spent>=6:s.age>=6&&s.age<12))idx=j;
    pen.fillStyle='#101924de';pen.fillRect(12,474,330,39);pen.fillStyle='#ffdfab';pen.font='bold 21px sans-serif';
    pen.fillText(names[G.p[0].kind]+'  ·  '+rangedArts[G.p[0].kind][IDX]+(G.p[0].awake?' · 觉醒':''),24,501);
    frames.push(out.toDataURL('image/jpeg',.9))
   }
   return [frames,idx,G.p[1].life,lane]
  }""".replace('IDX',str(i)))
  for j,jpeg in enumerate(frames):
   data=base64.b64decode(jpeg.split(',')[1]);pipe.stdin.write(data)
   if j==(idx if idx>=0 else 9):(shots/f'{k}{i}.jpg').write_bytes(data)
  print(k,lane or '-',hp-life,idx,actual)
  assert life<hp and actual==[0,1,-1][i]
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
sp.run(['ffmpeg','-y','-loglevel','error','-i',video,'-i',audio,'-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart','../万象粒子-v0.6.5.10.mp4'],check=True)
b.close()
