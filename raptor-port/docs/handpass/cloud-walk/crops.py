# crops round each landed line, tiled: python3 crops.py outprefix json... (red tick = no box measured)
import sys, json, os
from PIL import Image, ImageDraw
out, files = sys.argv[1], sys.argv[2:]
W, H, COLS, ROWS = 300, 120, 6, 12
cells = []
for f in files:
    vw = 402 if '-ph' in f or '-wk' in f else 1536 if '1536' in f else 1229
    for x in json.load(open(f)):
        p = x.get('pic')
        if not p: continue
        p = os.path.join('pics', os.path.basename(p))
        for e in ('', '.jpg', '.png'):
            if os.path.exists(p + e): p += e; break
        else:
            q = p.rsplit('.', 1)[0] + '.jpg'
            if not os.path.exists(q): continue
            p = q
        i = Image.open(p).convert('RGB'); k = i.width / vw
        b = x.get('box') or {}
        b = b if isinstance(b, dict) else dict(zip('ltrb', b))
        l, t = b.get('l', 0) - 30, (b.get('t', 0) + b.get('b', 0)) / 2 - 60
        l = max(-20, min(l, vw - W + 20))
        c = Image.new('RGB', (W, H), 'magenta'); src = i.crop([int(l * k), int(t * k), int((l + W) * k), int((t + H) * k)]).resize((W, H)); c.paste(src, (0, 0))
        d = ImageDraw.Draw(c); d.rectangle([0, 0, W, 11], fill='white'); d.text((2, 0), os.path.basename(p)[:-4][-46:] + ' ' + str(x.get('v'))[:5], fill='black'); cells.append(c)
n = COLS * ROWS
for s in range(0, len(cells), n):
    part = cells[s:s + n]; sh = Image.new('RGB', (COLS * (W + 4), -(-len(part) // COLS) * (H + 4)), 'grey')
    for j, c in enumerate(part): sh.paste(c, ((j % COLS) * (W + 4), (j // COLS) * (H + 4)))
    sh.save(f'{out}-{s // n:02d}.png')
print(len(cells), 'crops')
