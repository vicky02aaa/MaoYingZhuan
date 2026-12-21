from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
img=Image.new("RGB",(1480,5510),"#111b29")
d=ImageDraw.Draw(img)
def label(x,y,s,n,color="#f2eee3"):
    font=ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",n,index=2)
    d.text((x,y),s,font=font,fill=color)
label(36,16,"猫影传    /    百战归一",42)
label(36,82,"旧版    v0.7.7",26,"#a7bcd2")
label(746,82,"新版    v0.7.14",26,"#80ead3")
for i,t in enumerate(["训练场 · 缩小提示框并移至左下","双人对战 · 1P 左下 / 2P 右下","夜无痕 · 幽月影皇","白藏锋 · 霜华剑仙","赤九 · 焚天炎王","雷千绝 · 九霄雷神","绯月姬 · 血月修罗","无明斋 · 无我剑圣","鬼铠丸 · 鬼神降临","雪见 · 极寒雪姬","夜叉绫 · 万毒幻姬","玄藏 · 金刚明王"]):
    y=145+i*445
    label(36,y,t,23,"#f3c477")
    for j,p in enumerate(["old.html",next(Path(".").glob("*v0.7.14.html")).name]):
        pic=Image.open(p+str(i)+".png")
        region=(0,0,1280,720) if True else (188,180,1090,687)
        if i>=2:
            pic=pic.crop((136,236,904,668))
        img.paste(pic.resize((696,392),Image.Resampling.LANCZOS),(36+710*j,y+40))
img.save("comparison.jpg",quality=88)

preview=Image.new('RGB',(976,1294),'#111b29')
for row,i in enumerate([0,1,6,11]):
    strip=img.crop((0,145+i*445,1480,145+i*445+445)).resize((976,293),Image.Resampling.LANCZOS)
    preview.paste(strip,(0,110+row*295))
preview.paste(img.crop((0,0,1480,145)).resize((976,96),Image.Resampling.LANCZOS),(0,0))
preview.save('preview.jpg',quality=88)
sheet=Image.new('RGB',(4*512,20*288))
for i in range(80):
    j=[0,60,125,245,365,485,545,665][i//10]+2*(i%10)
    frame=Image.open('movie/'+str(j)+'.jpg').resize((512,288),Image.Resampling.LANCZOS)
    sheet.paste(frame,(i%4*512,i//4*288))
sheet.save('motion.jpg',quality=80)

preview.resize((400,530)).save('mini.jpg')
