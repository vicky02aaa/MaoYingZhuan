from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
img=Image.new("RGB",(1480,5510),"#111b29")
d=ImageDraw.Draw(img)
def label(x,y,s,n,color="#f2eee3"):
    font=ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",n,index=2)
    d.text((x,y),s,font=font,fill=color)
label(36,16,"猫影传    /    月影流光",42)
label(36,82,"旧版    v0.7.3",26,"#a7bcd2")
label(746,82,"新版    v0.7.4",26,"#80ead3")
for i,t in enumerate(["夜无痕 · 潜影遁形","夜无痕 · 移形换影","夜无痕 · 万影归墟","夜无痕 · 逐影突袭","夜无痕 · 踏影追魂","夜无痕 · 天月乱舞","白藏锋 · 流袖穿云","白藏锋 · 回雪牵魂","白藏锋 · 长虹贯月","白藏锋 · 缠丝落地","白藏锋 · 千丝束缚","白藏锋 · 镜湖封阵"]):
    y=145+i*445
    label(36,y,t,23,"#f3c477")
    for j,p in enumerate(["old.html",next(Path(".").glob("*v0.7.4.html")).name]):
        pic=Image.open(p+str(i)+".png")
        region=(0,0,1280,720) if True else (188,180,1090,687)
        img.paste(pic.crop(region).resize((696,392),Image.Resampling.LANCZOS),(36+710*j,y+40))
img.save("comparison.jpg",quality=88)

preview=Image.new('RGB',(976,1294),'#111b29')
for row,i in enumerate([0,1,7,11]):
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
