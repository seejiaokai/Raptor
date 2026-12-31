"""The event window's page after Fable's review and his "2A" (chat 699, 31 Dec 26). The head, the look and the script of the version he had; the questions new. argv[1] = the version's code. Writes .page699/."""
import os
import re
import shutil
import sys
from PIL import Image, ImageDraw
R = 'D:/raptor-work/chats/Raptor/confident-blackwell-3194e1/'
M = R + 'raptor-port/docs/mock/2026-12-31-lw-windows-keys/'
O = R + '.page699/'
D = 'D:/raptor-work/699/draw/v2-'
OLD = 'D:/raptor-work/699/page-v2a/'      # the version he answered "2A" to, whole
S6 = 'D:/raptor-work/695/page/img/'
if not os.path.exists(OLD):
    shutil.copytree(O, OLD)
s = open(OLD + 'index.html', encoding='utf8', newline='').read()
YEL = (255, 214, 74)


def ring(im, boxes, k):
    d = ImageDraw.Draw(im)
    for x0, y0, x1, y1 in boxes:
        d.rounded_rectangle((x0 * k - 9, y0 * k - 9, x1 * k + 9, y1 * k + 9), radius=16, outline=YEL, width=6)
    return im


size = {}


def save(im, name):
    im.save(O + 'img/' + name, quality=90)
    size[name] = im.size


for f in os.listdir(O + 'img'):
    os.remove(O + 'img/' + f)
for n in ('today.jpg', 'today-keys.jpg'):
    save(Image.open(OLD + 'img/' + n).convert('RGB'), n)
save(Image.open(OLD + 'img/desk-middle-today.jpg').convert('RGB'), 'desk-middle-today.jpg')


def phone(n, boxes=(), crop=None):
    im = Image.open(D + n + '.png').convert('RGB').resize((804, 1380), Image.LANCZOS)
    im = ring(im, boxes, 2)
    return im.crop(crop) if crop else im


save(phone('mark', [(185, 268, 217, 297)]), 'mark.jpg')
save(phone('keys-tapped', [(265, 105, 330, 137), (25, 233, 368, 265)], crop=(0, 0, 804, 1160)), 'keys-tapped.jpg')
save(phone('keys-typed', [(265, 105, 330, 137), (25, 233, 368, 265)], crop=(0, 0, 804, 1160)), 'keys-typed.jpg')
save(phone('only', [(25, 584, 201, 614), (262, 633, 377, 663)]), 'only.jpg')
save(phone('whole', [(25, 129, 201, 159), (237, 633, 377, 663)]), 'whole.jpg')
save(phone('fewer', [(25, 604, 377, 620)]), 'fewer.jpg')
save(Image.open(S6 + 'today3.jpg').convert('RGB'), 'today-only.jpg')
for n, box in (('middle', (686, 497, 785, 519)), ('right', (1133, 497, 1233, 519))):
    im = ring(Image.open(D + 'desk-' + n + '.png').convert('RGB'), [box], 2)
    save(im.crop((0, 200, 3072, 1728)).resize((1500, 746), Image.LANCZOS), 'desk-' + n + '-now.jpg')


def fig(n, cap, alt):
    w, h = size[n]
    return '<figure><button class="pic"><img src="img/%s" width="%d" height="%d" alt="%s"></button><figcaption>%s</figcaption></figure>\n' % (n, w, h, alt, cap)


head = s[:s.index('<div class="now">')]
head = re.sub(r'<meta name="claude:search" content="[^"]*">', '<meta name="claude:search" content="Drawings of the Leave War\'s event window for approval: where it opens on a computer, buttons that name the days they change, the tapped day marked cyan, and the Kinds coming up with the phone\'s keyboard. Four numbered questions with a recommendation each. Tap a picture to make it larger.">', head)
rest = s[s.index('<h2>How I read the rest</h2>'):s.index('<!--')]


def once(a, b):
    global rest
    assert rest.count(a) == 1, (rest.count(a), a[:60])
    rest = rest.replace(a, b)


once('<li><b>"This day" means the day you tapped on a computer too,</b> in A and in B.</li>\n', '''<li><b>Changing a day in the middle splits the event in two.</b> Change only Wed 16 Dec, and Exercise becomes 14 to 15 Dec and 17 to 18 Dec. After that, each part is moved, renamed or deleted by itself.</li>
<li><b>Pressing "Fri 18" and then Save with nothing changed</b> leaves the event as it was, in one bar.</li>
<li><b>An event opened from the Events list</b> has no tapped day, so it shows only "All 5 days".</li>
<li><b>An event on one day, or a new one,</b> keeps "This day", "A range" and a plain "Delete".</li>
''')
once('How smoothly the window rises is for you to try on your iPhone, before you say "merge live".', 'How smoothly the window rises, and how it goes back down when you tap a preset with the keyboard up, is for you to try on your iPhone before you say "merge live".')

body = '''<div class="now">
<p><b>Four questions, changed after Fable's review.</b> Your "2A" is settled: changing one day leaves the other days alone. I recommend yes to all four.</p>
<ol>
<li><a href="#desk">On a computer the window opens at the side, <b>now narrower</b></a></li>
<li><a href="#names"><b>New:</b> the buttons name the days they change</a></li>
<li><a href="#mark">The day you tapped is marked cyan, <b>now brighter</b></a></li>
<li><a href="#kinds">Tapping Name brings up the Kinds with the keyboard, <b>now on one row</b></a></li>
</ol>
<p>Answer in the chat: "yes to all", or the number and what to change.</p>
</div>
<p class="dim">Every picture is the real app. In the ones headed "New", the new part is drawn on it. The yellow boxes only show you where to look.</p>

<h2 id="desk">1. On a computer the window opens at the side, clear of your days. Build it like this?</h2>
<p>When it happens: every time an admin on a computer adds or changes an event. The grid never moves.</p>
<div class="wide">''' + fig('desk-middle-today.jpg', '<b>Today</b>The window always opens in the middle. You picked 20 to 23 Jun, and the window covers them.', 'Computer today: the event window in the middle of the screen, over the days picked') + '''</div>
<div class="wide">''' + fig('desk-middle-now.jpg', '<b>New: it opens at the right</b>Your days stay in view. The window is about a quarter narrower, so it hides less of the grid.', 'Computer, drawn: a narrower event window at the right of the screen, the days picked marked cyan') + '''</div>
<div class="wide">''' + fig('desk-right-now.jpg', '<b>New: your days are at the right</b>So it opens at the left, beside the names.', 'Computer, drawn: the days picked at the right, marked cyan, the narrower event window at the left beside the names') + '''</div>

<h2 id="names">2. The buttons name the days they change. Build it like this?</h2>
<p>When it happens: now and then, when an admin opens an event that already covers several days. Here Exercise runs from Mon 14 to Fri 18 Dec. You tap Friday, then Edit. The two buttons are the ones a leave of several days already has: "All 5 days", and the day you tapped.</p>
<div class="pair three">
''' + fig('today-only.jpg', '<b>Today</b>You tapped Friday, but with "This day" lit the window says 14 Dec. None of the buttons says which days it changes.', 'Phone today: the event window with This day lit, A range beside it, and a plain Delete') + fig('only.jpg', '<b>New: just the Friday</b>You press "Fri 18" and type Recovery. Save puts Recovery on Friday, and Exercise stays on the other four days. The red button deletes Friday alone.', 'Phone, drawn: Fri 18 lit beside All 5 days, Delete Fri 18 at the foot, the Friday marked cyan') + fig('whole.jpg', '<b>New: the whole event</b>The window opens this way, with "All 5 days" lit. Save changes all five days, and the red button deletes all five.', 'Phone, drawn: All 5 days lit, the calendar on 14 to 18 Dec, Delete all 5 days at the foot') + '''</div>
<p>"Move…" follows the lit button too. With "Fri 18" lit it moves Friday alone, and with "All 5 days" lit it moves all five, as today.</p>
<p>The amber line now comes only when the dates you pick leave out some of the event's days. "Delete" no longer needs it, because the button itself says "Delete all 5 days".</p>
<div class="pair three">
''' + fig('fewer.jpg', '<b>New: fewer days picked</b>You changed the dates to 14 to 16 Dec, so the line says which days Save takes off. "Delete all 5 days" still deletes all five.', 'Phone, drawn: 14 to 16 Dec picked, the amber line above Save saying it takes the event off 17 to 18 Dec') + '''</div>

<h2 id="mark">3. The day you tapped is marked cyan. Build it like this?</h2>
<p>When it happens: every time an admin taps the Event rows to add or change an event.</p>
<div class="pair phone">
''' + fig('today.jpg', '<b>Today</b>You tap Fri 18 Dec. The keyboard comes up at once, the window covers the grid, and nothing marks the day.', 'Phone today: the keyboard up at once, the window at the top, 18 Dec out of sight') + fig('mark.jpg', '<b>New</b>You tap Fri 18 Dec. The window opens at the foot with no keyboard. The day stays marked while it is open, in the brighter cyan the grid shows while you drag across days.', 'Phone, drawn: the event window at the foot with no keyboard, Fri 18 Dec marked bright cyan on the Event 1 row') + '''</div>
<p>On a computer the days are marked the same way: see 1.</p>

<h2 id="kinds">4. Tapping Name brings up the Kinds with the keyboard. Build it like this?</h2>
<p>When it happens: on a phone, every time an admin types a name of their own for a new event instead of pressing a preset. The Kinds are the buttons Public holiday, Off day, No leave, Work and Note.</p>
<div class="pair three">
''' + fig('today-keys.jpg', '<b>Today</b>Name is active, but no preset is lit and there are no Kinds. They only appear at the first letter.', 'Phone today: Name active, no preset lit, no Kinds') + fig('keys-tapped.jpg', '<b>New: Name tapped</b>The window rises to just above the keyboard. "Other…" lights and the Kinds come up in the same movement. The Kinds are slightly narrower, so all five fit on one row.', 'Phone, drawn: Name tapped, Other lit and the five Kinds on one row, the window just above the keyboard') + fig('keys-typed.jpg', '<b>New: three letters typed</b>Nothing has moved, and "This day", "A range" and Save are all in sight.', 'Phone, drawn: Exe typed, nothing has moved') + '''</div>
<p class="dim" style="margin-top:12px">The keyboard is a grey block here.</p>

'''
marks = '''<!--
D4752: differs: Save puts Recovery on Friday, and Exercise stays on the other four days
D4750, D4751, D4747, D4437, D1289, D1290, D1412, D1048, D1264, D1511, D1625, D2439, D2920, D853, D4035, D3121: follows
D3165, D2164, D1237, D641, D1480, D754, D821, D1363: follows
D634, D645: differs: The buttons name the days they change
D487: differs: The Kinds are slightly narrower
D4749, D2030, D4740, D4742, D1985, D997, D1498: does not touch this
D4413, D4416, D4744, D673, D332, D2037, D4360, D4483, D676, D1387, D4410, D1395, D4480, D4241, D3613, D4611, D4741, D2403: does not touch this
D1081: follows
D1461, D2965: follows
D4298, D2784, D1331, D2924, D1377, D1628, D2898, D1780, D3203, D4748, D1113, D652, D4411, D1514, D2151, D2627, D2295, D2332, D3413, D373, D3416, D1413, D3364, D4433: does not touch this
Gone through for %s: he answered "2A" (a change to one day leaves the others, so D4752's "the other days still go" goes); A and B leave the page; new, the buttons and Delete name their days, in place of the amber line but for dates that leave some days out; Move follows the lit button; the check of P-5153450b answered on all five points; the computer's window narrower; the mark in the app's own brighter look; the five Kinds on one row (narrower buttons, D487, said in 4)
-->
''' % sys.argv[1]
out = head + body + rest + marks + '</body></html>\n'
open(O + 'index.html', 'w', encoding='utf8', newline='').write(out)
shutil.copy2(O + 'index.html', M + 'page.html')
shutil.copy2(__file__, M + 'page-3.py')
shutil.copy2('D:/raptor-work/699/draw/v2.mjs', M + 'v2.mjs')
print('ok', len(out), size)
