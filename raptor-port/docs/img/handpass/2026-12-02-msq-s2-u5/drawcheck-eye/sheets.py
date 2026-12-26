# Side-by-side sheets for U5's by-eye drawing check: the approved drawing's crop on the left, the frozen build's region on
# the right, both at 2x (the drawings' density). Run from raptor-port/, after eye.mjs:
#   python docs/img/handpass/2026-12-02-msq-s2-u5/drawcheck-eye/sheets.py   (reduced copies to look at go to .tmp/u5-dc/view/)
from PIL import Image, ImageDraw, ImageFont
import os
D = 'docs/mock/2026-11-25-msq-pick-guard-q3/drawn/'
E = 'docs/img/handpass/2026-12-02-msq-s2-u5/drawcheck-eye/'
V = '.tmp/u5-dc/view/'
PAIRS = [
    ('s2-23', 's2-23-{d}-outcomes-crop', 's2-23'), ('s2-08', 's2-08-{d}-empty-other-crop', 's2-08'),
    ('s2-09', 's2-09-{d}-no-incoming-crop', 's2-09'), ('s2-13', 's2-13-{d}-viewonly-crop', 's2-13'),
    ('s2-14', 's2-14-{d}-block-opened-crop', 's2-14'), ('s2-37', 's2-37-{d}-plan-holder-crop', 's2-37'),
    ('s2-06', 's2-06-{d}-search-crop', 's2-06'), ('s2-34-lands', 's2-34-{d}-lands-crop', 's2-34-lands'),
    ('j6-149', 'j6-{dA}-149-crop', 's2-23'), ('j6-142', 'j6-{dA}-142-crop', 'j6-142'), ('j6-fold', 'j6-{dA}-fold-crop', 'j6-fold'),
]
try:
    F = ImageFont.truetype('arialbd.ttf', 28)
except Exception:
    F = ImageFont.load_default()

def trim(im):
    """the build's region, cut to its content across: columns that differ from the page's own background"""
    px = im.load(); w, h = im.size
    def busy(x):
        n = 0
        for y in range(0, h, 3):
            p = px[x, y]; bg = px[2, y]
            if abs(p[0] - bg[0]) + abs(p[1] - bg[1]) + abs(p[2] - bg[2]) > 18: n += 1
        return n > h / 3 * 0.05
    x0 = next((x for x in range(w) if busy(x)), 0); x1 = next((x for x in range(w - 1, -1, -1) if busy(x)), w - 1)
    return im.crop((max(0, x0 - 16), 0, min(w, x1 + 17), h))

os.makedirs(V, exist_ok=True)
for name, dpat, bname in PAIRS:
    for d in ['d', 'p']:
        df = D + dpat.replace('{d}', d).replace('{dA}', 'd-A' if d == 'd' else 'p') + '.png'
        bf = E + f'{bname}-{d}-build.png'
        if not (os.path.exists(df) and os.path.exists(bf)): print('missing', name, d, df if not os.path.exists(df) else bf); continue
        a = Image.open(df).convert('RGB'); b = Image.open(bf).convert('RGB')
        if d == 'd': b = trim(b)
        if name == 'j6-142': b = b.crop((0, 0, b.size[0], min(b.size[1], a.size[1] + 200)))
        top = 60; gap = 40
        W = a.size[0] + b.size[0] + gap + 40; H = max(a.size[1], b.size[1]) + top + 20
        o = Image.new('RGB', (W, H), 'white'); g = ImageDraw.Draw(o)
        g.text((20, 14), 'Drawing (approved): ' + os.path.basename(df), fill='black', font=F)
        g.text((20 + a.size[0] + gap, 14), 'Build 8aa2f12be (U5), same screen by presses', fill='black', font=F)
        o.paste(a, (20, top)); o.paste(b, (20 + a.size[0] + gap, top))
        o.save(E + f'{name}-{d}.png')
        s = min(1, 1600 / W, 1900 / H); o.resize((int(W * s), int(H * s))).save(V + f'eye-{name}-{d}.png')
        print(name, d, a.size, b.size)
