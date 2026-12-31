"""The event window's page after the design look (chat 699): 1 and 2 as they were, 3 and 4 new. From chat 695's source; writes D:/raptor-work/699/page/."""
import os
import shutil
from PIL import Image, ImageDraw
S = 'D:/raptor-work/695/draw/index.src.html'
O = 'D:/raptor-work/699/page/'
D = 'D:/raptor-work/699/draw/'
OLD = 'D:/raptor-work/695/page/img/'
s = open(S, encoding='utf8', newline='').read()


def once(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70])
    s = s.replace(a, b)


def cut(a, z, new):
    global s
    i = s.index(a)
    s = s[:i] + new + s[s.index(z, i):]


def drop(li):
    """a line of the readings' list that begins with these words"""
    global s
    i = s.index('<li><b>' + li)
    s = s[:i] + s[s.index('<li>', i + 4) if '<li>' in s[i + 4:] else s.index('</ul>', i):]


def fig(src, w, h, cap, alt):
    return '<figure><button class="pic"><img src="img/%s" width="%d" height="%d" alt="%s"></button><figcaption>%s</figcaption></figure>\n' % (src, w, h, alt, cap)


os.makedirs(O + 'img', exist_ok=True)
for f in os.listdir(O + 'img'):
    if not f.startswith('desk-'):
        os.remove(O + 'img/' + f)
for f in ('today.jpg', 'mark.jpg', 'today-keys.jpg', 'keys-tapped.jpg', 'keys-typed.jpg'):
    shutil.copy2(OLD + f, O + 'img/' + f)
one = Image.open(OLD + 'words.jpg').crop((0, 0, 804, 1140))   # down to "This day" and "A range": the amber line is 3 B's alone
one.save(O + 'img/oneday.jpg', quality=90)
Image.open(OLD + 'words3.jpg').crop((0, 440, 804, 1380)).save(O + 'img/amber.jpg', quality=90)
for k in ('today', 'new'):
    im = Image.open(D + 'split-' + k + '.png').convert('RGB')
    ImageDraw.Draw(im).rounded_rectangle((324, 435, 648, 510), radius=14, outline=(255, 214, 74), width=6)   # 14 to 18 Dec on the Event row
    im.resize((804, round(im.height * 804 / im.width)), Image.LANCZOS).save(O + 'img/split-' + k + '.jpg', quality=90)
H = Image.open(O + 'img/split-new.jpg').height

cut('<div class="now">', '<p class="dim">', '''<div class="now">
<p><b>Four questions.</b> I recommend yes to 1, 2 and 4, and A for 3. <b>3 and 4 are new,</b> from looking at the design again.</p>
<ol>
<li><a href="#mark">The day you tapped is marked cyan</a></li>
<li><a href="#kinds">Tapping Name brings up the Kinds with the keyboard</a></li>
<li><a href="#split"><b>New:</b> "This day" changes that day alone</a></li>
<li><a href="#desk"><b>New:</b> on a computer the window opens at the side, clear of your days</a></li>
</ol>
<p>Answer in the chat: "all as recommended", or the number and what to change.</p>
</div>
''')
i = s.index('img/words.jpg')
a = s.rindex('<figure>', 0, i)
z = s.index('</figure>', i) + len('</figure>')
s = s[:a] + fig('oneday.jpg', 804, 1140, '<b>New: one day of a merged event</b>Exercise runs 14 to 18 Dec. You tapped 18 Dec, then Edit, then "This day". Only that day is marked, and the grid has moved up so you can see it.',
                'Phone, drawn: a merged event on 14 to 18 Dec, only Fri 18 Dec marked, the grid moved up above the window').rstrip() + s[z:]
i = s.index('img/markdesk.jpg')
a = s.rindex('<div class="wide">', 0, i)
z = s.index('</div>', i) + len('</div>')
s = s[:a] + '<p>On a computer the window opens ready to type, as today, and the days are marked there too: the pictures are in 4.</p>' + s[z:]

cut('<h2 id="words">', '<h2>How I read the rest</h2>', '''<h2 id="split">3. "This day" on a merged event: should it change that day alone?</h2>
<p>When it happens: now and then. Exercise is saved as "One merged bar" on 14 to 18 Dec. An admin taps 18 Dec, then Edit, then "This day", types "Recovery" and presses Save.</p>
<div class="pair">
''' + fig('split-today.jpg', 804, H, '<b>Today</b>Exercise is gone from all five days. Recovery is on 14 Dec, not the 18 Dec you tapped.', 'Phone today, after Save: only one day is left on the Event row, on 14 Dec')
    + fig('split-new.jpg', 804, H, '<b>A. That day alone (recommended)</b>Exercise stays on 14 to 17 Dec, and Recovery is on 18 Dec. Delete with "This day" lit takes 18 Dec alone.', 'Phone, what A leaves after Save: Exercise on 14 to 17 Dec and Recovery on 18 Dec')
    + '''</div>
<div class="pair">
''' + fig('amber.jpg', 804, 940, '<b>B. Warn, as I drew it before</b>The other days still go. An amber line above the buttons says so first.', 'Phone, drawn: the amber line above Save and Delete')
    + '''</div>
<p>I recommend A. "This day" then does what it says, and nobody has to read a warning to avoid losing the other days. It changes what you told us on 31 December, that the other days still go. It also takes longer to build, because Save has to split the bar.</p>
<p>With A, picking fewer days on the calendar still shortens the event, and Delete with "A range" lit still removes all of it.</p>

<h2 id="desk">4. On a computer the window opens at the side, clear of your days. Build it like this?</h2>
<p>When it happens: every time an admin on a computer adds or changes an event. The grid never moves.</p>
''' + '<div class="wide">' + fig('desk-middle-today.jpg', 1500, 746, '<b>Today</b>The window always opens in the middle. You picked 20 to 23 Jun, and the window covers them.', 'Computer today: the event window in the middle of the screen, over the days picked') + '</div>\n'
    + '<div class="wide">' + fig('desk-middle-now.jpg', 1500, 746, '<b>New: it opens at the right</b>Your days, the names and most of the month stay in view.', 'Computer, drawn: the event window at the right of the screen, the days picked marked cyan') + '</div>\n'
    + '<div class="wide">' + fig('desk-right-now.jpg', 1500, 746, '<b>New: your days are at the right</b>So it opens at the left, beside the names.', 'Computer, drawn: the days picked at the right, marked cyan, the event window at the left beside the names') + '</div>\n'
    + '''<p>I recommend moving the window, not the grid. A grid that slides would take the days from under your mouse.</p>

''')
for li in ('The amber line shows on a computer too', 'An event saved as'):
    drop(li)
i = s.index('<li><b>If you scroll the tapped day away yourself')
s = s[:i] + '''<li><b>On a computer the window picks its side as it opens,</b> so nothing moves when you press "A range". Days you add later can still go behind it, and you can drag it, as today.</li>
<li><b>If your days reach both sides, or the browser window is narrow,</b> it opens at the right.</li>
<li><b>"This day" means the day you tapped on a computer too,</b> in A and in B.</li>
''' + s[i:]
once('RULINGS', '''D4752: differs: It changes what you told us on 31 December
D4750, D4751, D4747, D4437, D4749, D1289, D1290, D1412, D2030, D4740, D1264, D1511, D1625, D2439, D2920, D853, D4035: follows
D4742, D3165, D2164, D1237, D634, D645, D1985, D641, D997, D1480, D1498, D754, D821, D1363: follows
D4413, D4416, D4744, D673, D332, D2037, D4360, D4483, D676, D1387, D4410, D1395, D4480, D4241, D3613, D4611, D4741, D2403: does not touch this
D4748, D1113, D652, D4411, D1514, D2151, D2627, D2295, D2332, D3413, D373, D3416, D1413, D3364, D4433: does not touch this
D1048, D3121: follows
Gone through for 18f357e0: 3 now asks A or B (A changes D4752's "the other days still go", said on the page), 4 the computer's window at the side; 1 and 2 unchanged''')
open(O + 'index.html', 'w', encoding='utf8', newline='').write(s)
print('page', len(s), sorted(os.listdir(O + 'img')))
