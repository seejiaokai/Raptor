# The Signed line's drawing ([MSQ-S3-BELL] BL3, card T): cuts the pictures draw.mjs took to what the card is about and
# marks the place with the amber outline the questions pages use. Places are in the page's own units (CSS pixels, from
# draw.mjs's RECORD row), multiplied by each picture's scale (desktop 2x, phone 3x).
#   cd raptor-port && python scripts/handpass/s3-signed/cut.py <draw.mjs's out folder>/draw
import sys, os
from PIL import Image, ImageDraw

SRC = sys.argv[1]
OUT = 'docs/mock/2026-12-05-s3-signed-line/'
os.makedirs(OUT, exist_ok=True)
AMBER = (255, 176, 32)

# (out, source, scale, crop x0 y0 x1 y1, marks [x0 y0 x1 y1]) — all in CSS pixels
PICS = [
    ('t1-phone-view-today.png', '12-p-viewsched-today.png', 3, (0, 120, 402, 250), [(211, 210, 251, 237)]),
    ('t2-phone-view-drawn.png', '13-p-viewsched-drawn.png', 3, (0, 120, 402, 250), [(211, 210, 279, 237)]),
    ('t3-desk-edit-today.png', '03-d-editsched-today.png', 2, (20, 212, 572, 318), [(330, 284, 424, 312)]),
    ('t4-desk-edit-drawn.png', '04-d-editsched-drawn.png', 2, (20, 212, 572, 318), [(330, 284, 449, 312)]),
    ('t5-phone-box-drawn.png', '09-p-boxes-drawn.png', 3, (0, 230, 402, 345), [(18, 278, 192, 300)]),
    ('t6-phone-long-names.png', '14-p-viewsched-long-names.png', 3, (0, 180, 402, 270), [(1, 207, 377, 254)]),
]
for out, src, sc, (x0, y0, x1, y1), marks in PICS:
    im = Image.open(os.path.join(SRC, src)).convert('RGB')
    c = im.crop((x0 * sc, y0 * sc, x1 * sc, y1 * sc))
    d = ImageDraw.Draw(c)
    for (a, b, e, f) in marks:
        d.rounded_rectangle(((a - x0) * sc, (b - y0) * sc, (e - x0) * sc, (f - y0) * sc), radius=6 * sc, outline=AMBER, width=2 * sc)
    c.save(os.path.join(OUT, out))
    print(out, c.size)
