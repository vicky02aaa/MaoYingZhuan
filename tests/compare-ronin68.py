from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
img=Image.new("RGB",(1480,3050),"#111b29")
d=ImageDraw.Draw(img)
def label(x,y,s,n,color="#f2eee3"):
    font=ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",n,index=2)
    d.text((x,y),s,font=font,fill=color)
label(36,16,"猫影传    /    一剑无明",42)
label(36,82,"旧版    v0.6.7",26,"#a7bcd2")
label(746,82,"新版    v0.6.8",26,"#80ead3")
for i,t in enumerate(["01  扣鞘    /    普攻起手","02  无影流    /    觉醒","03  影渡    /    命中追斩","04  断空流    /    觉醒","05  断空流    /    驻足拔刀","06  天隙斩    /    对空","07  千影归一    /    无影流奥义","08  一剑断空    /    断空流奥义"]):
    y=145+i*361
    label(36,y,t,23,"#f3c477")
    for j,p in enumerate(["old.html",next(Path(".").glob("*v0.6.8.html")).name]):
        pic=Image.open(p+str(i)+".png")
        region=(0,42,1280,610) if i in (1,3,6,7) else (188,261,1090,661)
        img.paste(pic.crop(region).resize((696,310),Image.Resampling.LANCZOS),(36+710*j,y+40))
img.save("comparison.jpg",quality=91)
