# contact sheet for the walker's own eyes: sheet.py out.png height file...
import sys
from PIL import Image, ImageDraw
out,h=sys.argv[1],int(sys.argv[2]); ims=[]
for f in sys.argv[3:]:
    im=Image.open('/tmp/walk/pics/'+f+('' if f.endswith('.png') else '.png')).convert('RGB'); im=im.resize((int(im.width*h/im.height),h)); ImageDraw.Draw(im).text((4,h-12),f,fill=(255,255,0)); ims.append(im)
W=sum(i.width+6 for i in ims); o=Image.new('RGB',(W,h),(90,90,90)); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+6
o.save(out)
