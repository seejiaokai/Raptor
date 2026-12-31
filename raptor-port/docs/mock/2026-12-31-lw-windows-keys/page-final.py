"""page.py's page, then the check's three points (31 Dec 26): the new questions first, A and B in boxes under "Today", A's own amber line. argv[1] = the version's code."""
import re
import subprocess
import sys
from PIL import Image
subprocess.run([sys.executable, 'D:/raptor-work/699/marks.py', sys.argv[1]], check=True, stdout=subprocess.DEVNULL)
O = 'D:/raptor-work/chats/Raptor/confident-blackwell-3194e1/.page699/'
s = open(O + 'index.html', encoding='utf8', newline='').read()
im = Image.open('D:/raptor-work/695/page/img/opens.jpg').crop((0, 440, 804, 1380))
im.save(O + 'img/a-line.jpg', quality=90)


def once(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70])
    s = s.replace(a, b)


def take(a, z):
    i = s.index(a)
    return s[i:s.index(z, i)]


figs = {n: re.search(r'<figure>(?:(?!</figure>).)*img/%s.*?</figure>' % n, s, re.S).group(0) for n in ('split-today.jpg', 'split-new.jpg', 'amber.jpg')}


def cap(f, new):
    return re.sub(r'<figcaption>.*?</figcaption>', lambda m: '<figcaption>' + new + '</figcaption>', figs[f], flags=re.S)


mark, kinds = take('<h2 id="mark">', '<h2 id="kinds">'), take('<h2 id="kinds">', '<h2 id="split">')
split, desk = take('<h2 id="split">', '<h2 id="desk">'), take('<h2 id="desk">', '<h2>How I read the rest</h2>')
line = figs['split-new.jpg']
aline = re.sub(r'img/split-new\.jpg" width="\d+" height="\d+" alt="[^"]*"', 'img/a-line.jpg" width="804" height="940" alt="Phone, drawn: all five days picked, the amber line above Save and Delete speaking of Delete"', line)
aline = re.sub(r'<figcaption>.*?</figcaption>', lambda m: '<figcaption>The amber line stays where other days would still go. Here Exercise has just been opened, so all its days are picked.</figcaption>', aline, flags=re.S)
new = '''<h2 id="split">2. "This day" on a merged event: should it change that day alone?</h2>
<p>When it happens: now and then. Exercise is saved as "One merged bar" on 14 to 18 Dec. An admin taps 18 Dec, then Edit, then "This day", types "Recovery" and presses Save.</p>
<div class="pair">
''' + cap('split-today.jpg', '<b>Today</b>Exercise is gone from all five days. Recovery is on 14 Dec, not the 18 Dec you tapped.') + '''
</div>
<div class="opt"><h3>A. That day alone (recommended)</h3>
<p>Exercise stays on 14 to 17 Dec, and Recovery is on 18 Dec. Delete with "This day" lit takes 18 Dec alone.</p>
<div class="pair">
''' + cap('split-new.jpg', 'After Save.') + '\n' + aline + '''
</div>
<p>Two things still take other days away: picking fewer days on the calendar, and Delete with "A range" lit. The amber line says so before you press.</p></div>
<div class="opt"><h3>B. Warn first; the other days still go</h3>
<p>Recovery is on 18 Dec, and Exercise is gone from the other days. The amber line says so before you press Save.</p>
<div class="pair">
''' + cap('amber.jpg', 'Before Save.') + '''
</div></div>
<p>I recommend A. "This day" then does what it says, and nobody loses the other days by pressing it. It changes what you told us on 31 December, that the other days still go. It also takes longer to build, because Save has to split the bar.</p>

'''
once(mark + kinds + split + desk, desk.replace('<h2 id="desk">4.', '<h2 id="desk">1.') + new + mark.replace('<h2 id="mark">1.', '<h2 id="mark">3.').replace('the pictures are in 4.', 'the pictures are in 1.') + kinds.replace('<h2 id="kinds">2.', '<h2 id="kinds">4.'))
old = take('<div class="now">', '<p class="dim">')
once(old, '''<div class="now">
<p><b>Four questions.</b> I recommend yes to 1, 3 and 4, and A for 2. <b>1 and 2 are new,</b> from looking at the design again.</p>
<ol>
<li><a href="#desk"><b>New:</b> on a computer the window opens at the side, clear of your days</a></li>
<li><a href="#split"><b>New:</b> "This day" changes that day alone</a></li>
<li><a href="#mark">The day you tapped is marked cyan</a></li>
<li><a href="#kinds">Tapping Name brings up the Kinds with the keyboard</a></li>
</ol>
<p>Answer in the chat: "all as recommended", or the number and what to change.</p>
</div>
''')
once('</style>', '.opt{border:1px solid currentColor;border-radius:14px;padding:14px 16px;margin-top:18px}.opt h3{margin:0 0 6px;font-size:1.05em}.opt p{margin:8px 0}\n</style>')
once('<b>These stay still unless you type in them:</b>', '<b>These mostly only show things, so they stay still.</b> They rise only if you type in one:')
once('1 and 2 unchanged', 'the two new ones first; A and B boxed under Today; A keeps the amber line for a shorter range and for Delete with all days picked; the other two unchanged')
open(O + 'index.html', 'w', encoding='utf8', newline='').write(s)
print('ok', len(s), re.findall(r'<h2[^>]*>(.*?)</h2>', s))
