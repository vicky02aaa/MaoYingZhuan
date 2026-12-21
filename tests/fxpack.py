import base64, json, io, pathlib
from PIL import Image
P=pathlib.Path
out=P('../evidence')
out.mkdir(exist_ok=True)
sheet=Image.new('RGB',(720,13*106),'#152332')
data={}
for j,id in enumerate('fire/torch melee/sword-slash melee/double-slash melee/spear-sweep melee/thrust projectiles/arrow impacts/blunt-hit impacts/hit-spark melee/uppercut melee/whip-crack lightning/zap-hit status/burning melee/dagger-flurry'.split()):
 d=P('records')/id
 n=d.name
 p=Image.open(d/(n+'.png')).convert('RGBA')
 m=json.loads((d/(n+'.json')).read_text())['meta']['pixelfx']
 print(n,m)
 w,h=m['frameSize']
 for i in range(6):
  k=int(m['frames']*(i+.5)/6)
  x=k%m['columns']*w;y=k//m['columns']*h
  a=p.crop((x,y,x+w,y+h));a.thumbnail((118,104));sheet.paste(a,(i*120,j*106),a)
 buf=io.BytesIO()
 p.quantize(colors=160).save(buf,'PNG',optimize=True)
 data[n]=[m,base64.b64encode(buf.getvalue()).decode()]
sheet.save(out/'catalog.jpg',quality=90)
(out/'catalog.txt').write_bytes(base64.b64encode((out/'catalog.jpg').read_bytes()))
(out/'sheets.js').write_text('const imperialSheets='+json.dumps(data,separators=(',',':'))+';')
