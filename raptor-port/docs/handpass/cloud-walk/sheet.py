# contact sheet: python3 sheet.py out.png cols width files...
import sys
from PIL import Image, ImageDraw
out, cols, w, files = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
ims = []
for f in files:
    i = Image.open(f).convert('RGB'); i = i.resize((w, max(1, round(i.height * w / i.width))))
    c = Image.new('RGB', (w, i.height + 14), 'white'); c.paste(i, (0, 14)); ImageDraw.Draw(c).text((2, 1), f.split('/')[-1][:-4][-60:], fill='black'); ims.append(c)
rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]
H = [max(i.height for i in r) for r in rows]
s = Image.new('RGB', (cols * (w + 4), sum(H) + 4 * len(H)), 'grey'); y = 0
for r, h in zip(rows, H):
    for x, i in enumerate(r): s.paste(i, (x * (w + 4), y))
    y += h + 4
s.save(out)
