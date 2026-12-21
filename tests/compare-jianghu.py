from PIL import Image
def tile(files,w,cols):
 h=w*9//16
 out=Image.new("RGB",(cols*w,h*((len(files)+cols-1)//cols)))
 for i,f in enumerate(files):
  with Image.open(f+'.jpg') as p:out.paste(p.resize((w,h),Image.Resampling.LANCZOS),(i%cols*w,i//cols*h))
 return out
files=['oldpick','newpick','oldbattle','newbattle','newking','newfinal']
tile(files,960,2).save('comparison.jpg',quality=94)
tile(files,640,2).save('preview.jpg',quality=87)
tile(files,300,2).save('mini.jpg',quality=78)
import glob
n=len(glob.glob('movie/*.jpg'))
tile(['movie/'+str(i*n//30) for i in range(30)],384,5).save('motion.jpg',quality=84)
tile(['movie/'+str(i*n//12) for i in range(12)],320,3).save('frames.jpg',quality=86)

tile(['pose'+str(i) for i in range(10)],520,2).save('moves.jpg',quality=90)
tile(['pose'+str(i) for i in range(10)],340,2).save('poses.jpg',quality=86)
seq=[Image.open('movie/'+str(i*n//48)+'.jpg').resize((480,270),Image.Resampling.LANCZOS) for i in range(48)]
seq[0].save('demo.gif',save_all=True,append_images=seq[1:],duration=210,loop=0,optimize=False)
