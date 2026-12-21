from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
img=Image.new("RGB",(1480,5510),"#111b29")
d=ImageDraw.Draw(img)
def label(x,y,s,n,color="#f2eee3"):
    font=ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",n,index=2)
    d.text((x,y),s,font=font,fill=color)
label(36,16,"猫影传    /    雷火九重",42)
label(36,82,"旧版    v0.7.4",26,"#a7bcd2")
label(746,82,"新版    v0.7.5",26,"#80ead3")
for i,t in enumerate(["赤九 · 开炉冲拳","赤九 · 烈焰连打","赤九 · 焚天重炮","赤九 · 炎龙升拳","赤九 · 腾炎追拳","赤九 · 熔岩爆炉","雷千绝 · 地走雷","雷千绝 · 逐电追星","雷千绝 · 千雷贯杀","雷千绝 · 地走雷","雷千绝 · 雷网束缚","雷千绝 · 万雷天牢"]):
    y=145+i*445
    label(36,y,t,23,"#f3c477")
    for j,p in enumerate(["old.html",next(Path(".").glob("*v0.7.5.html")).name]):
        pic=Image.open(p+str(i)+".png")
        region=(0,0,1280,720) if True else (188,180,1090,687)
        img.paste(pic.crop(region).resize((696,392),Image.Resampling.LANCZOS),(36+710*j,y+40))
img.save("comparison.jpg",quality=88)

preview=Image.new('RGB',(976,1294),'#111b29')
for row,i in enumerate([1,5,7,11]):
    strip=img.crop((0,145+i*445,1480,145+i*445+445)).resize((976,293),Image.Resampling.LANCZOS)
    preview.paste(strip,(0,110+row*295))
preview.paste(img.crop((0,0,1480,145)).resize((976,96),Image.Resampling.LANCZOS),(0,0))
preview.save('preview.jpg',quality=88)
sheet=Image.new('RGB',(4*512,20*288))
for i in range(80):
    j=[3,32,107,154,211,237,314,375][i//10]+2*(i%10)
    frame=Image.open('movie/'+str(j)+'.jpg').resize((512,288),Image.Resampling.LANCZOS)
    sheet.paste(frame,(i%4*512,i//4*288))
sheet.save('motion.jpg',quality=80)

preview.resize((400,530)).save('mini.jpg')
