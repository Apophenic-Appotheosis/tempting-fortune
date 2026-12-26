import sys
from PIL import Image
n=sys.argv[3:];k=int(sys.argv[2]);im=[Image.open(f's-{x}.png').convert('RGB') for x in n];w=max(i.width for i in im)+12;h=max(i.height for i in im)+12
c=Image.new('RGB',(w*k,h*-(-len(im)//k)),(90,90,90))
for i,m in enumerate(im):c.paste(m,(i%k*w,i//k*h))
c.save(sys.argv[1])
