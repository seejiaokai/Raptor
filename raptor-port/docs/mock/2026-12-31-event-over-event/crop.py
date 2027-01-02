"""The page's pictures: cut to what each is about, the spot marked in yellow outside its own edge (D1222, D853). Shots and boxes.json: D:/raptor-work/706/draw (draw2.mjs)."""
import json
import os
from PIL import Image, ImageDraw
D = 'D:/raptor-work/706/draw/'
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'img')
os.makedirs(P, exist_ok=True)
B = json.load(open(D + 'boxes.json'))
Y = (255, 214, 74)


def cut(src, out, box, w, pick=None, rings=None):
    k = 3 if os.path.basename(src)[0] == 'p' else 2
    im = Image.open(D + src + '.png').convert('RGB')
    d = ImageDraw.Draw(im)
    marks = rings if rings is not None else [B[src][i] for i in (pick if pick is not None else range(len(B[src])))]
    for x0, y0, x1, y1 in marks:
        g = 2 * k
        d.rounded_rectangle((x0 * k - g, y0 * k - g, x1 * k + g, y1 * k + g), radius=4 * k, outline=Y, width=max(3, int(1.6 * k)))
    im = im.crop([int(v * k) for v in box])
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(P, out + '.jpg'), quality=90)
    print(out, im.size)


GRID = (10, 226, 330, 314)   # the two Event rows, their names and their dates
WHOLE = (0, 0, 402, 690)
FOOT = (8, 400, 394, 690)
b = B['p-a28-after']
cut('p-before27', 'before27', GRID, 1000)
cut('p-t27-after', 'today27', GRID, 1000)
cut('p-a27-after', 'a27', GRID, 1000)
cut('p-before28', 'before28', GRID, 1000)
cut('p-t28-after', 'today28', GRID, 1000)
cut('p-a28-after', 'a28', GRID, 1000, rings=[b[0], [b[1][0], b[1][1], b[5][2], b[5][3]]])
cut('p-a27-window', 'a27-window', WHOLE, 804)
cut('p-b27-window', 'b27-window', WHOLE, 804)
cut('p-a28-window', 'a28-window', FOOT, 804)
cut('p-b28-window', 'b28-window', FOOT, 804)
cut('d-a27-window', 'a27-desk', (486, 560, 1052, 852), 1000)
# today's window, nothing said beside Save: the empty place marked (today.mjs, chat 706)
NONE = [(25, 632, 300, 664)]
cut('old/p-27-window', 'today27-window', WHOLE, 804, rings=NONE)
cut('old/p-28-window', 'today28-window', WHOLE, 804, rings=NONE)
