# u5-measure - the drawing check (D1494) by the pixels: the same measurement on the approved drawing and on a U5 picture,
# in CSS px. Finds the full-width rules (row borders, heading underlines), and between each pair the text's box and the
# amber tag's box, from the content's left edge. python u5-measure.py <png> <scale> <content-left-px> <content-width-css> [y0 y1 css]
import sys
from PIL import Image

def main():
    f, scale, cl_px, cw = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4])
    im = Image.open(f).convert('RGB'); W, H = im.size; px = im.load()
    y0 = int(float(sys.argv[5]) * scale) if len(sys.argv) > 5 else 0
    y1 = int(float(sys.argv[6]) * scale) if len(sys.argv) > 6 else H
    bg = px[cl_px + int(cw * 0.66 * scale), y0 + 2]
    def diff(c, d=14): return abs(c[0] - bg[0]) + abs(c[1] - bg[1]) + abs(c[2] - bg[2]) > d
    xs = [cl_px + int(cw * scale * k) for k in (0.62, 0.7, 0.8, 0.9)]
    rules = []
    for y in range(y0, min(y1, H)):
        if all(diff(px[x, y], 10) for x in xs) and all(not diff(px[x, y], 90) for x in xs):
            if not rules or y - rules[-1][1] > 1: rules.append([y, y])
            else: rules[-1][1] = y
    def box(ya, yb, pred, xa, xb):
        bx = [10**9, 10**9, -1, -1]
        for y in range(ya, yb):
            for x in range(xa, xb):
                if pred(px[x, y]):
                    bx = [min(bx[0], x), min(bx[1], y), max(bx[2], x), max(bx[3], y)]
        return None if bx[2] < 0 else bx
    bright = lambda c: sum(c) > 330 and not (c[0] > 150 and c[2] < 90)
    amber = lambda c: c[0] > 170 and c[1] > 110 and c[2] < 90
    c = lambda v: round(v / scale, 1)
    print(f'{f}  scale {scale}  rules (css y): ' + ', '.join(str(c(r[0])) for r in rules))
    edges = [y0] + [r[1] + 1 for r in rules] + [min(y1, H)]
    tops = [r[0] for r in rules] + [min(y1, H)]
    for i in range(len(edges) - 1):
        ya, yb = edges[i], tops[i] if i < len(tops) else edges[i + 1]
        if yb - ya < 4: continue
        t = box(ya, yb, bright, cl_px - int(8 * scale), cl_px + int(cw * 0.6 * scale))
        a = box(ya, yb, amber, cl_px, cl_px + int(cw * 0.75 * scale))
        if not t and not a: continue
        s = f'  band {c(ya)}-{c(yb)} (h {c(yb - ya)})'
        if t: s += f'  text x {c(t[0] - cl_px)}..{c(t[2] - cl_px)} y {c(t[1])}..{c(t[3])} (top +{c(t[1] - ya)})'
        if a: s += f'  tag x {c(a[0] - cl_px)}..{c(a[2] - cl_px)} y {c(a[1])}..{c(a[3])} (top +{c(a[1] - ya)})'
        print(s)

main()
