# a288-r-badge-zoom v1 (the re-walk of BL3 / BL4, chat A288, 5 Dec 26) - the badge's rest and hover crops of R1, this
# build (r1-r2) beside the build before the fixes (r1-r2-before), each enlarged 4x on one sheet, labelled, for the sheet.
#   cd raptor-port && python scripts/handpass/a288/a288-r-badge-zoom.py
import os
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.abspath(__file__))
R = os.path.abspath(os.path.join(ROOT, '..', '..', '..', 'docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/r'))
ROWS = [('Hunter on 150 (View only)', '01-R1-hunter-150-rest.png', '02-R1-hunter-150-hover.png'),
        ('Ranger on 142 (Member)', '11-R1-ranger-142-rest.png', '12-R1-ranger-142-hover.png'),
        ('Hunter on 149 (Admin, a button)', '07-R1-hunter-149-rest.png', '08-R1-hunter-149-hover.png')]
Z = 4
cells = []
for title, rest, hov in ROWS:
    row = []
    for build in ('r1-r2-before', 'r1-r2'):
        for f in (rest, hov):
            im = Image.open(os.path.join(R, build, f)).convert('RGB')
            row.append(im.resize((im.width * Z, im.height * Z), Image.NEAREST))
    cells.append((title, row))
cw = max(im.width for _, r in cells for im in r); ch = max(im.height for _, r in cells for im in r)
W = 4 * (cw + 12) + 12; H = 40 + len(cells) * (ch + 44)
sheet = Image.new('RGB', (W, H), (250, 250, 250)); d = ImageDraw.Draw(sheet)
for i, h in enumerate(['before: at rest', 'before: under the mouse', 'this build: at rest', 'this build: under the mouse']):
    d.text((12 + i * (cw + 12), 12), h, fill=(0, 0, 0))
y = 40
for title, row in cells:
    d.text((12, y), title, fill=(0, 0, 0)); y += 18
    for i, im in enumerate(row):
        sheet.paste(im, (12 + i * (cw + 12), y))
    y += ch + 26
out = os.path.join(R, 'r1-r2', 'R1-badge-rest-hover-zoom.png')
sheet.save(out); print('a288-r-badge-zoom v1', out, sheet.size)
