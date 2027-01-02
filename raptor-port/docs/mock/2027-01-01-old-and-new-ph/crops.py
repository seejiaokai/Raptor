from PIL import Image, ImageDraw
import os
S = 'D:/raptor-work/725/press/'
O = 'D:/raptor-work/chats/Raptor/distracted-kowalevski-71a12d/raptor-port/docs/mock/2027-01-01-old-and-new-ph/img/'
os.makedirs(O, exist_ok=True)
LOOK, PRESS = 'white', '#ffd23f'
def c(src, out, box, marks=()):
    im = Image.open(S + src + '.png').convert('RGB')
    d = ImageDraw.Draw(im)
    for col, b in marks: d.rounded_rectangle([v * 2 for v in b], radius=10, outline=col, width=5)
    im.crop([v * 2 for v in box]).save(O + out + '.png', optimize=True)
    print(out, im.crop([v * 2 for v in box]).size)
GRID = (0, 200, 402, 412)
LIST = (0, 190, 402, 500)
c('q0m-before', '1-before', GRID, [(LOOK, (169, 232, 213, 292))])
c('q0m-list', '2-one-line', LIST, [(LOOK, (17, 356, 385, 397)), (PRESS, (313, 360, 344, 392))])
c('q0m-list', 'c-one-line', LIST, [(LOOK, (17, 356, 385, 397))])
c('q0m-window', '3-window', (8, 55, 394, 770), [(PRESS, (254, 76, 348, 109)), (PRESS, (23, 343, 166, 385)), (PRESS, (228, 717, 302, 757))])
c('q0m-grid', '4-after', GRID, [(LOOK, (169, 232, 212, 292))])
c('qam-list', 'a-two-lines', LIST, [(LOOK, (17, 356, 385, 444))])
c('qam-grid', 'a-after', GRID, [(LOOK, (189, 232, 213, 292))])
c('qbarm-window', 'a-bar-foot', (8, 590, 394, 768), [(LOOK, (18, 672, 384, 712))])
c('qbarm-grid', 'a-bar-grid', GRID, [(LOOK, (146, 272, 252, 310))])
c('qbm-refused', 'b-refused', (8, 600, 394, 768), [(LOOK, (16, 732, 384, 755))])
