from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
img=Image.new('RGB',(1100,2390),'#111923')
d=ImageDraw.Draw(img)
def label(x,y,s,n,color='#ffebc2'):
    d.text((x,y),s,font=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',n,index=2),fill=color)
label(32,18,'猫影传  /  七式入画',38)
label(145,83,'旧版   PFX.2 preview.1',23,'#b9c6d1')
label(620,83,'新版   PFX.2',23,'#ffb563')
for i,t in enumerate(['普攻','重击','格挡','格反','破防','落地','撞墙']):
    y=135+i*315
    label(24,y+95,'0'+str(i+1),19,'#f18b4c')
    label(24,y+126,t,28)
    for j,v in enumerate(['.preview.1','']):
        pic=Image.open(next(Path('.').glob(f'*pfx.2{v}.html{i}.png')))
        img.paste(pic,(145+475*j,y))
label(145,2342,'训练场  /  同一事件后推进 3 个逻辑帧  ·  中画质  ·  固定镜头裁切',18,'#acb9c7')
img.save('comparison.jpg',quality=92)
