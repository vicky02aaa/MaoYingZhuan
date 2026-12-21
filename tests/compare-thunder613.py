from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
img=Image.new("RGB",(1480,5510),"#111b29")
d=ImageDraw.Draw(img)
def label(x,y,s,n,color="#f2eee3"):
    font=ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",n,index=2)
    d.text((x,y),s,font=font,fill=color)
label(36,16,"猫影传    /    雷火双绝",42)
label(36,82,"旧版    v0.6.12",26,"#a7bcd2")
label(746,82,"新版    v0.6.13",26,"#80ead3")
for i,t in enumerate(["01  赤九 · 焚天武神","02  开炉 · 蓄力重拳","03  赤九 · 熔岩霸体","04  踏炉 · 进身","05  焚天神拳","06  熔狱山崩","07  雷千绝 · 九霄雷神","08  逐电 · 追击","09  雷千绝 · 瞬狱雷影","10  闪雷 · 标记绕背","11  麒麟雷阵","12  瞬狱连闪"]):
    y=145+i*445
    label(36,y,t,23,"#f3c477")
    for j,p in enumerate(["old.html",next(Path(".").glob("*v0.6.13.html")).name]):
        pic=Image.open(p+str(i)+".png")
        region=(0,0,1280,720) if i not in (1,3,7,9) else (188,180,1090,687)
        img.paste(pic.crop(region).resize((696,392),Image.Resampling.LANCZOS),(36+710*j,y+40))
img.save("comparison.jpg",quality=88)

preview=Image.new('RGB',(976,1294),'#111b29')
for row,i in enumerate([1,4,9,10]):
    strip=img.crop((0,145+i*445,1480,145+i*445+445)).resize((976,293),Image.Resampling.LANCZOS)
    preview.paste(strip,(0,110+row*295))
preview.paste(img.crop((0,0,1480,145)).resize((976,96),Image.Resampling.LANCZOS),(0,0))
preview.save('preview.jpg',quality=88)
sheet=Image.new('RGB',(4*512,20*288))
for i in range(80):
    j=[70,129,179,220,299,370,416,455][i//10]+2*(i%10)
    frame=Image.open('movie/'+str(j)+'.jpg').resize((512,288),Image.Resampling.LANCZOS)
    sheet.paste(frame,(i%4*512,i//4*288))
sheet.save('motion.jpg',quality=80)
