from PIL import Image
import os
B='D:/raptor-work/chats/Raptor/distracted-kowalevski-71a12d/raptor-port/docs/mock/2027-01-01-preset-renamed/'
S='D:/raptor-work/722/steps2/'; O=B+'img/'
def c(src,out,box,k=3):
    im=Image.open(S+src+'.png').convert('RGB').crop([v*k for v in box]); im.save(O+out+'.png',optimize=True); print(out,im.size)
G=(0,225,402,354)
c('P-today-1','1-tap-monday',G); c('P-today-2','2-edit',(0,225,402,415))
c('P-today-3','3-edit-presets',(6,551,396,866)); c('P-today-4','4-rename',(6,361,396,866)); c('P-today-5','5-save',(6,454,396,866))
for w in ('today','fix'):
    c('P-'+w+'-6','6-'+w,G); c('P-'+w+'-7b','7-'+w+'-foot',(6,582,396,866)); c('P-'+w+'-8','8-'+w,G)
c('P-today-7','7-today-window',(6,52,396,866)); c('P-today-B','b-refused',(6,361,396,866))
# Reaper's leave left, boxed in white on the two pictures after the first Save
from PIL import ImageDraw
for w in ('today','fix'):
    im=Image.open(O+'6-'+w+'.png'); ImageDraw.Draw(im).rounded_rectangle((219,328,317,385),radius=6,outline='white',width=6); im.save(O+'6-'+w+'.png',optimize=True)
