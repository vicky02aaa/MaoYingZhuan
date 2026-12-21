from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
img=Image.new("RGB",(1480,4620),"#111b29")
d=ImageDraw.Draw(img)
def label(x,y,s,n,color="#f2eee3"):
    font=ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",n,index=2)
    d.text((x,y),s,font=font,fill=color)
label(36,16,"猫影传    /    月影听雪",42)
label(36,82,"旧版    v0.6.11",26,"#a7bcd2")
label(746,82,"新版    v0.6.12",26,"#80ead3")
for i,t in enumerate(["01  夜无痕 · 残月逐影","02  夜无痕 · 墨羽穿云","03  逐影 · 绕背","04  百影噬月","05  长夜一线","06  白藏锋 · 流袖回雪","07  白藏锋 · 镜心听澜","08  镜退 · 雪轮","09  回雪千重","10  镜湖月落"]):
    y=145+i*445
    label(36,y,t,23,"#f3c477")
    for j,p in enumerate(["old.html",next(Path(".").glob("*v0.6.12.html")).name]):
        pic=Image.open(p+str(i)+".png")
        region=(0,0,1280,720) if i not in (2,7) else ((50,153,1010,693) if i==7 else (188,180,1090,687))
        img.paste(pic.crop(region).resize((696,392),Image.Resampling.LANCZOS),(36+710*j,y+40))
img.save("comparison.jpg",quality=88)

preview=Image.new('RGB',(976,1294),'#111b29')
for row,i in enumerate([2,4,7,9]):
    strip=img.crop((0,145+i*445,1480,145+i*445+445)).resize((976,293),Image.Resampling.LANCZOS)
    preview.paste(strip,(0,110+row*295))
preview.paste(img.crop((0,0,1480,145)).resize((976,96),Image.Resampling.LANCZOS),(0,0))
preview.save('preview.jpg',quality=88)
sheet=Image.new('RGB',(4*512,20*288))
for i in range(80):
    j=[61,127,169,202,285,351,393,426][i//10]+2*(i%10)
    frame=Image.open('movie/'+str(j)+'.jpg').resize((512,288),Image.Resampling.LANCZOS)
    sheet.paste(frame,(i%4*512,i//4*288))
sheet.save('motion.jpg',quality=80)
