# a288-r-draw-zoom v1 (the re-walk of BL3 / BL4, chat A288, 5 Dec 26) - each region a288-r-draw-compare listed for
# e8-d-badge-r, the drawing's pixels beside the build's, enlarged 8x, with the largest colour difference in the region,
# so a one-letter difference can be told from a change of letters or place.
#   cd raptor-port && python scripts/handpass/a288/a288-r-draw-zoom.py
import os, json
import numpy as np
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.abspath(__file__))
APP = os.path.abspath(os.path.join(ROOT, '..', '..', '..'))
OUT = os.path.join(APP, 'docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/r/draw')
D = Image.open(os.path.join(APP, 'docs/mock/2026-11-25-msq-pick-guard-q3/drawn/e8-d-badge-r-crop.png')).convert('RGB')
B = Image.open(os.path.join(OUT, 'e8-d-badge-r-build.png')).convert('RGB')
regs = json.load(open(os.path.join(OUT, 'compare.json')))['e8-d-badge-r']['regions_css']
SC, Z, PAD = 2, 8, 3
tiles = []
for r in regs:
    box = ((r['x'] - PAD) * SC, (r['y'] - PAD) * SC, (r['x'] + r['w'] + PAD) * SC, (r['y'] + r['h'] + PAD) * SC)
    d, b = D.crop(box), B.crop(box)
    diff = int(np.abs(np.asarray(d).astype(int) - np.asarray(b).astype(int)).max())
    tiles.append((r, diff, d.resize((d.width * Z, d.height * Z), Image.NEAREST), b.resize((b.width * Z, b.height * Z), Image.NEAREST)))
tw = max(t[2].width for t in tiles); th = max(t[2].height for t in tiles)
sheet = Image.new('RGB', (2 * tw + 36, len(tiles) * (th + 30) + 20), (250, 250, 250)); dr = ImageDraw.Draw(sheet)
y = 10
for r, diff, d, b in tiles:
    dr.text((12, y), f"region x{r['x']} y{r['y']} {r['w']}x{r['h']} css px - drawing (left), build (right); largest difference {diff} levels", fill=(0, 0, 0))
    sheet.paste(d, (12, y + 14)); sheet.paste(b, (24 + tw, y + 14)); y += th + 30
out = os.path.join(OUT, 'e8-d-badge-r-regions-zoom.png'); sheet.save(out)
print('a288-r-draw-zoom v1', out, [(r['x'], r['y'], diff) for r, diff, _, _ in tiles])
