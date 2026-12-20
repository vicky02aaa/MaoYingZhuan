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
ev("pixelAtlas.decode()")
shots=Path('/tmp/low658');shots.mkdir(exist_ok=True)
for k in range(10):
 act('select');act('pick0'+str(k));act('go')
 act('near')
 ev("G.p[0].x=G.width/2-38;G.p[1].x=G.width/2+38")
 p.keyboard.down('s');p.keyboard.press('j');p.keyboard.up('s')
 captured=linked=False
 for j in range(24):
  if not linked and ev("G.p[0].lowLink&&!G.freeze"):
   p.keyboard.press('j');linked=True
  jpeg,hit=ev("""()=>{
    for(let i=0;i<3;i++){updateGame();frameNo++}
    draw();const pen=out.getContext('2d');pen.drawImage(C.canvas,0,0,960,540);
    const h=G.p[0],art=lowArts[h.kind];
    pen.fillStyle='#101924de';pen.fillRect(12,474,490,39);pen.fillStyle='#ffdfab';pen.font='bold 20px sans-serif';
    pen.fillText(names[h.kind]+'  ·  '+art[0]+'     '+art[1],24,501);
    return [out.toDataURL('image/jpeg',.9),h.lowLink]
  }""")
  data=base64.b64decode(jpeg.split(',')[1]);pipe.stdin.write(data)
  if hit and not captured:(shots/f'{k}.jpg').write_bytes(data);captured=True
  if linked and ev('G.p[0].combo>=2'):linked=2
 print(k,captured,linked)
 assert captured and linked==2
pipe.stdin.close();assert pipe.wait()==0
assert not errors,errors
pcm=ev("""async()=>{
 const offline=new OfflineAudioContext(1,44100*12,44100);
 const play=new Function('ctx','time','enabled','display','return ('+mixTone.replace('ctx.currentTime','time')+')');
 for(const [frame,...args] of score)play(offline,frame/60,true,display)(...args);
 const data=(await offline.startRendering()).getChannelData(0);
 const bytes=new Uint8Array(Int16Array.from(data,x=>Math.round(Math.tanh(x*1.4)*32766)).buffer);
 let str='';for(let n=0;n<bytes.length;n+=8192)str+=String.fromCharCode(...bytes.subarray(n,n+8192));return btoa(str)
}""")
with wave.open(audio,'wb') as wav:
 wav.setparams((1,2,44100,0,'NONE','NONE'));wav.writeframes(base64.b64decode(pcm))
sp.run(['ffmpeg','-y','-loglevel','error','-i',video,'-i',audio,'-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart','../十侠同拍-v0.6.5.8.mp4'],check=True)
b.close()
