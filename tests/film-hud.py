from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import imageio_ffmpeg as ff
import os,subprocess
os.chdir('pics')
font=ImageFont.truetype(str(Path.home()/'.local/share/fonts/NotoSansSC-Regular.otf'),20)
for mode in ['pc','phone','tablet']:
    a,b=[Image.open(mode+str(i)+'.jpg') for i in [0,1]]
    w,h=a.size
    if mode=='pc':
        rect=(0,int(h*.766),int(w*.49),int(h*.91))
        pair=Image.new('RGB',(rect[2],2*(rect[3]-rect[1]+38)),'#0c1a25')
        for i,img in enumerate([a,b]):
            y=i*pair.height//2
            pair.paste(img.crop(rect),(0,y+38))
            ImageDraw.Draw(pair).text((12,y+3),['原版 · v0.11.0','轻量版 · v0.11.1'][i],font=font,fill=['#f9dcac','#8fecd0'][i])
        pair.save('detail.jpg',quality=95)
    out=Image.new('RGB',(w,2*(h+40)),'#0c1a25')
    for i,img in enumerate([a,b]):
        y=i*(h+40)
        out.paste(img,(0,y+40))
        ImageDraw.Draw(out).text((16,y+4),['旧版   /   v0.11.0','轻量版   /   v0.11.1'][i],font=font,fill=['#f9dcac','#8fecd0'][i])
    out.thumbnail((960,1440))
    out.save(mode+'-compare.jpg',quality=93)
subprocess.run([ff.get_ffmpeg_exe(),'-loglevel','error','-framerate','15','-i','clip%d.jpg','-pix_fmt','yuv420p','-movflags','+faststart','hud.mp4'],check=True)
frames=[Image.open('clip%d.jpg'%i).resize((720,468),Image.Resampling.LANCZOS) for i in range(60)]
pal=Image.new('RGB',(720,468*10))
for i,im in enumerate(frames[::6]):pal.paste(im,(0,i*468))
pal=pal.quantize(256)
frames=[im.quantize(palette=pal,dither=Image.Dither.NONE) for im in frames]
frames[0].save('hud.gif',save_all=True,append_images=frames[1:],duration=[70,70,60]*20,loop=0,optimize=False)
for p in Path('.').glob('clip*.jpg'):p.unlink()
