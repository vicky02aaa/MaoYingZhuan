from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
img=Image.new("RGB",(1480,1950),"#111b29")
d=ImageDraw.Draw(img)
def label(x,y,s,n,color="#f2eee3"):
    font=ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",n,index=2)
    d.text((x,y),s,font=font,fill=color)
label(36,16,"猫影传    /    行云流水",42)
label(36,82,"旧版    v0.6.6-pfx.2",26,"#a7bcd2")
label(746,82,"新版    v0.6.7",26,"#80ead3")
for i,t in enumerate(["第三段命中后按跳跃    ·    第 41 帧","空中追击与训练帧表    ·    第 35 帧","上方向下砸落地    ·    第 61 帧","落地后按普攻追挑    ·    第 70 帧"]):
    y=145+i*448
    label(36,y,t,23,"#f3c477")
    for j,p in enumerate(["old.html",next(Path(".").glob("*v0.6.7.html")).name]):
        img.paste(Image.open(p+str(i)+".png").resize((696,392),Image.Resampling.LANCZOS),(36+710*j,y+40))
img.save("comparison.jpg",quality=91)
