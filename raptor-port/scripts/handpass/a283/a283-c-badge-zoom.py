# a283-c-badge-zoom v1 (walker C, chat A283, 5 Dec 26) - the badge's words on 150 enlarged: the approved drawing
# (e8-d-badge-r) above the build's cut, each cut to the badge's last 180 CSS px (both anchored on the bar's right edge),
# drawn 2x larger, and the brightest letter colour of each read off its pixels.
#   cd raptor-port && python scripts/handpass/a283/a283-c-badge-zoom.py
import os
import numpy as np
from PIL import Image
APP = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
D = Image.open(os.path.join(APP, 'docs/mock/2026-11-25-msq-pick-guard-q3/drawn/e8-d-badge-r-crop.png')).convert('RGB')
B = Image.open(os.path.join(APP, 'docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/c/draw/e8-d-badge-r-build.png')).convert('RGB')
cut = lambda im: im.crop((im.width - 360, 20, im.width, 92))
d, b = cut(D), cut(B)
out = Image.new('RGB', (d.width * 2, d.height * 4 + 10), (255, 0, 255))
out.paste(d.resize((d.width * 2, d.height * 2), Image.NEAREST), (0, 0))
out.paste(b.resize((b.width * 2, b.height * 2), Image.NEAREST), (0, d.height * 2 + 10))
out.save(os.path.join(APP, 'docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/c/draw/e8-d-badge-r-zoom.png'))
def ink(im):
    a = np.asarray(im).astype(int); s = a.sum(axis=2); m = s > s.max() * 0.85
    ys, xs = np.nonzero(s > 250)
    return {'brightest': [int(v) for v in a[m].mean(axis=0)], 'ink_x_css': [int(xs.min()) / 2, int(xs.max()) / 2], 'ink_y_css': [int(ys.min()) / 2, int(ys.max()) / 2]}
print('a283-c-badge-zoom v1')
print('drawing', ink(d))
print('build  ', ink(b))
