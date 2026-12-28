from PIL import Image
import glob
def sheet(fs,o,cols):
    im=[Image.open(f).convert('RGB') for f in fs]; im=[i.resize((i.width*7//10,i.height*7//10)) for i in im]; w,h=im[0].size; r=-(-len(im)//cols); s=Image.new('RGB',(w*cols,h*r))
    for k,i in enumerate(im): s.paste(i,(k%cols*w,k//cols*h))
    s.save(o)
f=sorted(glob.glob('look-*-390.png')); sheet(f[:6],'a.png',3)
sheet(sorted(glob.glob('look-*-390t.png'))[1:4],'b.png',3)
sheet(sorted(glob.glob('look-*-844t.png'))[1:5],'c.png',2)
