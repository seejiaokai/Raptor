# 4 Dec 26, chat 248 — the pictures for questions O, P, R, S and the Undo note on the file window page (flow-243.html).
# Crops of pictures already drawn (img-flow/, img/, img-clip/, img-one/) and one older walk picture of the top bar's Undo;
# each marked where the question points. Nothing is redrawn in the app. Run from this folder:  python crop-q248.py
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'img-q248')
os.makedirs(OUT, exist_ok=True)
UNDO = os.path.join(HERE, '..', '..', 'handpass', '2026-11-17-sched-small-fixes', 'img', 'u3-undo-redo.png')
FONT = 'C:/Windows/Fonts/segoeuib.ttf'
YEL = (255, 214, 10)


def ring(im, box, tag=None, scale=1.0):
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = box
    w = max(2, int(4 * scale))
    dash, gap = int(14 * scale), int(9 * scale)
    for (a, b, horiz, fixed) in ((x0, x1, True, y0), (x0, x1, True, y1), (y0, y1, False, x0), (y0, y1, False, x1)):
        p = a
        while p < b:
            q = min(b, p + dash)
            d.line([(p, fixed), (q, fixed)] if horiz else [(fixed, p), (fixed, q)], fill=YEL, width=w)
            p = q + gap
    if tag:
        f = ImageFont.truetype(FONT, int(26 * scale))
        r = int(22 * scale)
        cx, cy = x0, y0
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=YEL)
        d.text((cx, cy), tag, fill=(0, 0, 0), font=f, anchor='mm')


def label(im, xy, text, scale=1.0):
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(FONT, int(28 * scale))
    x, y = xy
    l, t, r, b = d.textbbox((x, y), text, font=f)
    pad = int(10 * scale)
    d.rounded_rectangle([l - pad, t - pad, r + pad, b + pad], radius=int(8 * scale), fill=YEL)
    d.text((x, y), text, fill=(0, 0, 0), font=f)


def src(rel):
    return Image.open(os.path.join(HERE, rel)).convert('RGB')


def save(im, key, dev):
    im.save(os.path.join(OUT, f'fl-{key}-{dev}.png'))


# O — a new input's window, as already drawn: the one Document button (1) and its foot, Delete · Cancel · Save (2)
save(src('img-clip/inwin-new-phone.png'), 'q-o-window', 'phone')
# (no desktop drawing of the current button in this window: the phone's stands for both, the page says so)
save(src('img-clip/inwin-new-phone.png'), 'q-o-window', 'desktop')

# P — today: a member's own approved leave on the Leave War, its files each with an ✕ (1)
save(src('img/05d-war-approved-member-own-three-phone.png'), 'q-p-today', 'phone')
save(src('img/05d-war-approved-member-own-three-desktop.png'), 'q-p-today', 'desktop')
# P — the file window opened from My leave, as drawn: Remove ringed (the Next row left out, its old marker with it)
im = src('img-flow/f7-02-first-phone.png').crop((0, 0, 1122, 1990))
ImageDraw.Draw(im).rectangle([740, 1977, 860, 1990], fill=im.getpixel((600, 1984)))  # the old Next marker's edge
ring(im, (64, 1876, 336, 1978), 'P')
save(im, 'q-p-window', 'phone')
im = src('img-flow/f7-02-first-desktop.png').crop((0, 0, 830, 1414))
ring(im, (40, 1310, 226, 1384), 'P')
save(im, 'q-p-window', 'desktop')

# R — today's drawing: Next from Cutter's first file (of 3) goes to Dash
im = src('img-flow/f1-02-cutter-file1-phone.png')
ring(im, (788, 1994, 1052, 2088), '1')
save(im, 'q-r-cutter1', 'phone')
im = src('img-flow/f1-02-cutter-file1-desktop.png')
ring(im, (856, 1312, 1042, 1384), '1')
save(im, 'q-r-cutter1', 'desktop')
save(src('img-flow/f1-04-dash-phone.png'), 'q-r-dash', 'phone')
save(src('img-flow/f1-04-dash-desktop.png'), 'q-r-dash', 'desktop')
# R, A — Next would go to Cutter's second file first (this picture: the second file, reached today by the small arrows)
save(src('img-flow/f1-03-cutter-file2-phone.png'), 'q-r-cutter2', 'phone')
save(src('img-flow/f1-03-cutter-file2-desktop.png'), 'q-r-cutter2', 'desktop')
# R, B — the small counter would read "File 1 of 3"
im = src('img-flow/f1-02-cutter-file1-phone.png').crop((0, 0, 1122, 520))
ring(im, (350, 388, 770, 480))
label(im, (360, 300 - 140 + 140), 'would read “File 1 of 3”')
save(im, 'q-r-filecount', 'phone')
im = src('img-flow/f1-02-cutter-file1-desktop.png').crop((0, 0, 1472, 360))
ring(im, (594, 256, 880, 322))
label(im, (900, 270), 'would read “File 1 of 3”', 0.9)
save(im, 'q-r-filecount', 'desktop')

# S — the line under the title: Diesel's leave with one file shows its remark alone, no file name
im = src('img-flow/f1-08-diesel-last-phone.png').crop((0, 0, 1122, 300))
ring(im, (56, 200, 1060, 290))
save(im, 'q-s-diesel', 'phone')
im = src('img-flow/f1-08-diesel-last-desktop.png').crop((0, 0, 1472, 215))
ring(im, (36, 140, 1100, 190))
save(im, 'q-s-diesel', 'desktop')
# S — Ranger's with one file and no remark: the line is empty
im = src('img-flow/f7-02-first-phone.png').crop((0, 0, 1122, 360))
ring(im, (56, 200, 1060, 280))
save(im, 'q-s-ranger', 'phone')
im = src('img-flow/f7-02-first-desktop.png').crop((0, 0, 1472, 240))
ring(im, (36, 140, 1100, 190))
save(im, 'q-s-ranger', 'desktop')
# S, A — Diesel's would carry the file's name after the remark
im = src('img-flow/f1-08-diesel-last-phone.png').crop((0, 0, 1122, 300))
ring(im, (56, 200, 1060, 290))
label(im, (330, 226), 'would read: Moving house · the file’s name', 0.8)
save(im, 'q-s-diesel-a', 'phone')
im = src('img-flow/f1-08-diesel-last-desktop.png').crop((0, 0, 1472, 215))
ring(im, (36, 140, 1100, 190))
label(im, (330, 150), 'would read: Moving house · the file’s name', 0.75)
save(im, 'q-s-diesel-a', 'desktop')

# Undo — the top bar's Undo and Redo (Edit Schedule, 17 Nov 26 walk), the same bar on every page
im = Image.open(UNDO).convert('RGB')
im = im.crop((990, 0, 1536, 60)).resize((1092, 120), Image.LANCZOS)
ring(im, (60, 14, 140, 106), None, 1.0)
save(im, 'q-undo', 'phone')
save(im, 'q-undo', 'desktop')
print('done', sorted(os.listdir(OUT)))
