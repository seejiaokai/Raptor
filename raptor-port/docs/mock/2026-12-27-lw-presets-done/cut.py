import json
from PIL import Image, ImageDraw, ImageFont
I = 'D:/raptor-work/603/drops/img/'
O = 'D:/raptor-work/chats/Raptor/hungry-blackwell-1f3d7f/raptor-port/docs/mock/2026-12-27-lw-presets-done/img/'
import os
os.makedirs(O, exist_ok=True)
Y = (255, 212, 0)
R = {(r['kind'], r['name']): r for n in ('report3.json', 'report4.json') for r in json.load(open(I + n, encoding='utf-8'))}
def cut(src, out, k, crop, box, words, below=False, at=None):
    a = Image.open(I + src).convert('RGB')
    l, t, r, b = [int(v * k) for v in crop]
    r = min(r, a.size[0]); b = min(b, a.size[1]); a = a.crop((l, t, r, b)); d = ImageDraw.Draw(a)
    x0, y0, x1, y1 = [v * k for v in box]
    x0 -= l + 12; x1 -= l - 12; y0 -= t + 12; y1 -= t - 12
    x0 = max(4, x0); x1 = min(a.size[0] - 4, x1); y1 = min(a.size[1] - 4, y1)
    d.rounded_rectangle((x0, y0, x1, y1), radius=24, outline=Y, width=6)
    f = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 40 if k == 3 else 30)
    u = d.textbbox((0, 0), words, font=f); tw, th = u[2] - u[0], u[3] - u[1]
    ty = y1 + 10 if below else (y0 + 16 if at else y0 - th - 34)
    tx = at if at else min(x0, a.size[0] - tw - 40)
    d.rounded_rectangle((tx, ty, tx + tw + 32, ty + th + 24), radius=10, fill=Y)
    d.text((tx + 16 - u[0], ty + 12 - u[1]), words, font=f, fill=(17, 17, 17))
    a.save(O + out, optimize=True); print(out, a.size)
p, q, d = R[('phone', 'today')], R[('phone', 'a')], R[('desktop', 'a')]
foot = lambda pan, top: (pan[0] - 6, top, pan[2] + 6, pan[3] + 6)
cut('phone-q-typed.png', 'today-1-typed.png', 3, foot(p['panel1'], p['add'][1] - 52), p['add'], 'Typed, but + not pressed')
cut('phone-q-today.png', 'today-2-done.png', 3, foot(p['panel2'], p['panel2'][1] - 6), p['quick'], 'Sports Day is gone', True, 290)
cut('phone-q-a.png', 'a-phone.png', 3, foot(q['panel'], q['panel'][1] - 6), q['it'], 'Sports Day is added', True)
cut('desktop-q-a.png', 'a-desktop.png', 2, foot(d['panel'], d['panel'][1] - 6), d['it'], 'Sports Day is added', True)
cut('phone-q-b.png', 'b-phone.png', 3, foot(p['panel1'], p['card'][1] - 40), p['card'], 'Done asks first')
cut('phone-q-typed.png', 'reset-today.png', 3, foot(p['panel1'], p['reset'][1] - 40), p['reset'], 'Now', at=760)
cut('phone-q-reset-new.png', 'reset-new.png', 3, foot(p['panel1'], p['reset'][1] - 40), p['reset'], 'New', at=760)
