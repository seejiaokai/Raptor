"""The page's pictures: cut to what each is about, the spot marked in yellow outside its own edge (D1222, D853)."""
import os
from PIL import Image, ImageDraw
D = 'D:/raptor-work/695/draw/'
P = 'D:/raptor-work/chats/Raptor/jovial-newton-52c100/.page695/img/'
os.makedirs(P, exist_ok=True)
Y = (255, 214, 74)

def cut(src, out, k, box, rings, w):
    im = Image.open(D + src + '.png').convert('RGB')
    d = ImageDraw.Draw(im)
    for x0, y0, x1, y1 in rings:
        g = 4 * k
        d.rounded_rectangle((x0 * k - g, y0 * k - g, x1 * k + g, y1 * k + g), radius=5 * k, outline=Y, width=max(3, int(2 * k)))
    im = im.crop([int(v * k) for v in box])
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(P + out + '.jpg', quality=88)
    print(out, im.size)

cut('mark', 'mark', 3, (0, 0, 402, 690), [(192, 274, 211, 291)], 804)
cut('markdesk', 'markdesk', 2, (470, 100, 1536, 860), [(1325, 497, 1425, 519)], 1500)
cut('keys-tapped', 'keys-tapped', 3, (0, 0, 402, 580), [(265, 93, 331, 125), (25, 220, 334, 291)], 804)
cut('keys-typed', 'keys-typed', 3, (0, 0, 402, 580), [(25, 155, 283, 194)], 804)
cut('words', 'words', 3, (0, 0, 402, 690), [(191, 205, 211, 222)], 804)
cut('words', 'words3', 3, (0, 0, 402, 690), [(23, 588, 379, 621)], 804)
cut('wordsdesk', 'wordsdesk', 2, (470, 440, 1536, 864), [(1379, 497, 1404, 518), (499, 774, 965, 794)], 1500)
cut('fewer', 'fewer', 3, (0, 0, 402, 690), [(23, 588, 379, 621)], 804)
cut('both', 'both', 3, (0, 0, 402, 690), [(25, 552, 377, 584)], 804)
cut('opens', 'opens', 3, (0, 0, 402, 690), [(23, 600, 300, 621)], 804)
cut('today', 'today', 3, (0, 0, 402, 690), [], 804)
cut('today', 'today-keys', 3, (0, 0, 402, 580), [], 804)
cut('today3', 'today3', 3, (0, 0, 402, 690), [], 804)
