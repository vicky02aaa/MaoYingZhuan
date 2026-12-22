from PIL import Image,ImageOps
from pathlib import Path
import imageio_ffmpeg as ff,subprocess
out=Path("docs/preview");out.mkdir(exist_ok=True,parents=True)
sheet=Image.new("RGB",(720,8*101))
def video():
 for n,key in enumerate("basic range branch skill awake ult boss crowd".split()):
  frames=[]
  for i in range(60):
   im=Image.open(f"film/{key}/{i}.jpg").convert("RGB")
   if i in (6,15,25,37):sheet.paste(im.resize((180,101)),([6,15,25,37].index(i)*180,n*101))
   frames.append(im.resize((448,252),Image.Resampling.LANCZOS))
   yield im.resize((960,540),Image.Resampling.LANCZOS).tobytes()
  pal=Image.new("RGB",(448,252*12))
  for i,a in enumerate(frames[::5]):pal.paste(a,(0,i*252))
  pal=pal.quantize(256)
  fs=[a.quantize(palette=pal,dither=Image.Dither.NONE) for a in frames]
  fs[0].save(out/(key+".gif"),save_all=True,append_images=fs[1:],duration=50,loop=0,optimize=False)
enc=ff.write_frames('showcase.mp4',(960,540),fps=20,macro_block_size=1,quality=8)
enc.send(None)
for f in video():enc.send(f)
enc.close()
sheet.save("sheet.jpg",quality=88)
