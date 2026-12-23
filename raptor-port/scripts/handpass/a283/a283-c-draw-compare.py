# a283-c-draw-compare v1 (walker C, chat A283, 5 Dec 26) - the drawing check's COMPARING side (walk-scripts.md par. 10):
# each approved drawing beside the build's cut of the same state (a283-c-draw.mjs), same place, same size, at the
# drawing's own pixel density. Writes <name>-side.png (drawing above, build below, the difference marked in magenta
# on a third strip) and prints every region where they differ by more than 24 colour levels, in CSS px of the crop,
# skipping regions under about 2px each way. Where the two cuts differ in size the build is laid on the drawing by
# the edge the drawing script anchored (the bar's right edge for the badges; the left edge otherwise).
#   cd raptor-port && python scripts/handpass/a283/a283-c-draw-compare.py
import os, json
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.abspath(__file__))
APP = os.path.abspath(os.path.join(ROOT, '..', '..', '..'))
Q3 = os.path.join(APP, 'docs/mock/2026-11-25-msq-pick-guard-q3/drawn')
T = os.path.join(APP, 'docs/mock/2026-12-05-s3-signed-line')
OUT = os.path.join(APP, 'docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/c/draw')
PAIRS = [  # name, drawing file, scale, anchor
    ('e8-d-badge-r', os.path.join(Q3, 'e8-d-badge-r-crop.png'), 2, 'right'),
    ('e8b-d-badge-149', os.path.join(Q3, 'e8b-d-badge-149-crop.png'), 2, 'right'),
    ('e8-p-menu-r', os.path.join(Q3, 'e8-p-menu-r-crop.png'), 2, 'left'),
    ('e11b-d-chosen', os.path.join(Q3, 'e11b-d-chosen-crop.png'), 2, 'left'),
    ('m6-p-plannedby-chosen', os.path.join(Q3, 'm6-p-plannedby-chosen-crop.png'), 2, 'left'),
    ('t2-phone-view-drawn', os.path.join(T, 't2-phone-view-drawn.png'), 3, 'left'),
    ('t4-desk-edit-drawn', os.path.join(T, 't4-desk-edit-drawn.png'), 2, 'left'),
]
TOL = 24

def regions(mask, sc):
    # connected regions of differing pixels on a grid of one CSS px cells (a cell differs if any of its pixels does),
    # cells joined when within 3 CSS px of each other
    h, w = mask.shape
    gh, gw = h // sc, w // sc
    g = mask[:gh * sc, :gw * sc].reshape(gh, sc, gw, sc).any(axis=(1, 3))
    seen = np.zeros_like(g, dtype=bool)
    out = []
    ys, xs = np.nonzero(g)
    for y0, x0 in zip(ys, xs):
        if seen[y0, x0]:
            continue
        stack = [(y0, x0)]; seen[y0, x0] = True; pts = []
        while stack:
            y, x = stack.pop(); pts.append((y, x))
            for dy in range(-3, 4):
                for dx in range(-3, 4):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < gh and 0 <= xx < gw and g[yy, xx] and not seen[yy, xx]:
                        seen[yy, xx] = True; stack.append((yy, xx))
        py = [p[0] for p in pts]; px = [p[1] for p in pts]
        out.append((int(min(px)), int(min(py)), int(max(px)) + 1, int(max(py)) + 1, len(pts)))
    return out

report = {}
for name, dfile, sc, anchor in PAIRS:
    bfile = os.path.join(OUT, name + '-build.png')
    if not os.path.exists(bfile):
        report[name] = {'state': 'NOT CHECKED - no build cut'}; continue
    D = Image.open(dfile).convert('RGB'); B = Image.open(bfile).convert('RGB')
    W, H = max(D.width, B.width), max(D.height, B.height)
    def lay(im):
        c = Image.new('RGB', (W, H), (255, 0, 255))
        c.paste(im, (W - im.width if anchor == 'right' else 0, 0))
        return c
    d, b = lay(D), lay(B)
    a1, a2 = np.asarray(d).astype(int), np.asarray(b).astype(int)
    mask = (np.abs(a1 - a2) > TOL).any(axis=2)
    regs = [r for r in regions(mask, sc) if (r[2] - r[0]) >= 2 or (r[3] - r[1]) >= 2]
    side = Image.new('RGB', (W, H * 3 + 16), (40, 40, 40))
    side.paste(d, (0, 0)); side.paste(b, (0, H + 8))
    diff = Image.fromarray((np.where(mask[..., None], [255, 0, 255], a2 // 3)).astype('uint8'))
    side.paste(diff, (0, 2 * H + 16))
    dr = ImageDraw.Draw(side)
    for (x0, y0, x1, y1, n) in regs:
        for off in (0, H + 8, 2 * H + 16):
            dr.rectangle((x0 * sc - 2, y0 * sc - 2 + off, x1 * sc + 1, y1 * sc + 1 + off), outline=(255, 176, 32), width=2)
    side.save(os.path.join(OUT, name + '-side.png'))
    report[name] = {'drawing_css': [D.width / sc, D.height / sc], 'build_css': [B.width / sc, B.height / sc], 'anchor': anchor,
                    'pixels_differing': int(mask.sum()), 'share': round(float(mask.mean()), 4),
                    'regions_css': [{'x': x0, 'y': y0, 'w': x1 - x0, 'h': y1 - y0, 'cells': n} for (x0, y0, x1, y1, n) in regs]}
json.dump(report, open(os.path.join(OUT, 'compare.json'), 'w'), indent=1)
print('a283-c-draw-compare v1')
for k, v in report.items():
    print(k, json.dumps({kk: vv for kk, vv in v.items() if kk != 'regions_css'}))
    for r in v.get('regions_css', []):
        print('   region', r)
