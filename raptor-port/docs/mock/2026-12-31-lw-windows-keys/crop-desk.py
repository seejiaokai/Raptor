"""The computer pictures for drawing 1: the whole screen, the days picked ringed in yellow outside their own edge. Boxes come from desk.mjs's own print."""
import json
import os
from PIL import Image, ImageDraw
D = 'D:/raptor-work/699/draw/'
P = 'D:/raptor-work/699/page/img/'
os.makedirs(P, exist_ok=True)
for line in open(D + 'run.txt', encoding='utf-8'):
    if not line.startswith('{'):
        continue
    r = json.loads(line)
    for kind in ('today', 'now'):
        im = Image.open(D + r['name'] + ('-today' if kind == 'today' else '-new') + '.png').convert('RGB')
        x0, y0, x1, y1 = [v * 2 for v in r[kind]['day']]
        if not r[kind]['covered']:
            ImageDraw.Draw(im).rounded_rectangle((x0 - 8, y0 - 8, x1 + 8, y1 + 8), radius=10, outline=(255, 214, 74), width=5)
        im = im.crop((0, 200, 3072, 1728)).resize((1500, 746), Image.LANCZOS)
        im.save(P + 'desk-' + r['name'] + '-' + kind + '.jpg', quality=88)
        print(r['name'], kind, 'days', r[kind]['day'], 'window', r[kind]['win'], 'covered', r[kind]['covered'], 'page', r[kind]['page'], 'across', r[kind]['across'])
