from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
img=Image.new("RGB",(1480,4620),"#111b29")
d=ImageDraw.Draw(img)
def label(x,y,s,n,color="#f2eee3"):
    font=ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",n,index=2)
    d.text((x,y),s,font=font,fill=color)
label(36,16,"猫影传    /    绯月修罗",42)
label(36,82,"旧版    v0.6.8",26,"#a7bcd2")
label(746,82,"新版    v0.6.9",26,"#80ead3")
for i,t in enumerate(["01  绯月姬    /    血月妖姬","02  绯月姬    /    千刃魔舞","03  踏樱    /    正面追击与绕背","04  血月葬花","05  万刃轮舞","06  鬼铠丸    /    修罗鬼神","07  鬼铠丸    /    不动明王","08  鬼铠丸    /    冲刺与镇岳补甲","09  修罗裂地","10  八方镇岳"]):
    y=145+i*445
    label(36,y,t,23,"#f3c477")
    for j,p in enumerate(["old.html",next(Path(".").glob("*v0.6.9.html")).name]):
        pic=Image.open(p+str(i)+".png")
        region=(0,0,1280,720) if i not in (2,7) else (188,180,1090,687)
        img.paste(pic.crop(region).resize((696,392),Image.Resampling.LANCZOS),(36+710*j,y+40))
img.save("comparison.jpg",quality=88)
