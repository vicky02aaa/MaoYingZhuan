from PIL import Image
def tile(files,w,cols):
 h=w*9//16
 out=Image.new("RGB",(cols*w,h*((len(files)+cols-1)//cols)))
 for i,f in enumerate(files):
  with Image.open(f+'.jpg') as p:out.paste(p.resize((w,h),Image.Resampling.LANCZOS),(i%cols*w,i//cols*h))
 return out
files=['oldhub','newhub','oldbattle','newbattle','newpause','newelite']
tile(files,960,2).save('comparison.jpg',quality=94)
tile(files,640,2).save('preview.jpg',quality=87)
tile(files,300,2).save('mini.jpg',quality=78)
import glob
n=len(glob.glob('movie/*.jpg'))
tile(['movie/'+str(i*n//30) for i in range(30)],384,5).save('motion.jpg',quality=84)