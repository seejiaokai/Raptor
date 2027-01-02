"""The page for him: the red words when all six Event rows are used (D4950, [EVENT-WINDOW-LEADS] 42; chat 711).
Cuts the pictures of shots.mjs to what each is about, the words ringed in yellow, then writes page.html. Style and picture viewer: the page of 31 Dec he answered."""
import json
import os
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
S = 'D:/raptor-work/711/draw/'
IMG = os.path.join(HERE, 'img')
os.makedirs(IMG, exist_ok=True)
B = json.load(open(S + 'boxes.json'))
Y = (255, 214, 74)


def cut(src, out, box, w, rings):
    k = 3 if src[0] == 'p' else 2
    im = Image.open(S + src + '.png').convert('RGB')
    d = ImageDraw.Draw(im)
    for x0, y0, x1, y1 in rings:
        g = 3 * k
        d.rounded_rectangle((x0 * k - g, y0 * k - g, x1 * k + g, y1 * k + g), radius=4 * k, outline=Y, width=max(3, int(1.6 * k)))
    im = im.crop([int(v * k) for v in box])
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(IMG, out + '.jpg'), quality=90)


a, z = B['p-grid']
cut('p-grid', 'grid', (10, 226, 392, 382), 1000, [[a[0], a[1], z[2], z[3]]])
cut('p-window-today', 'window-today', (8, 410, 394, 682), 804, [B['p-window-today'][0]])
cut('p-window-new', 'window-new', (0, 0, 402, 690), 804, [B['p-window-new'][0]])
cut('p-window-new', 'window-foot', (8, 410, 394, 682), 804, [B['p-window-new'][0]])
cut('d-window-new', 'window-desk', (486, 620, 1052, 852), 1000, [B['d-window-new'][0]])
cut('p-form-today', 'form-today', (8, 440, 394, 662), 804, [B['p-form-today'][0]])
cut('p-form-new', 'form-new', (0, 0, 402, 690), 804, [B['p-form-new'][0]])
cut('d-form-new', 'form-desk', (12, 600, 400, 826), 804, [B['d-form-new'][0]])

src = open(os.path.join(HERE, '../2026-12-31-event-over-event/page.html'), encoding='utf-8').read()
style = src[src.index('<style>'):src.index('</style>')]
tail = src[src.index('<dialog id="big">'):src.index('</script>') + 9]


def box(cls, n, alt, cap, text):
    w, h = Image.open(os.path.join(IMG, n + '.jpg')).size
    return f'<div class="{cls}"><figure><button class="pic"><img src="img/{n}.jpg" width="{w}" height="{h}" alt="{alt}"></button><figcaption><b>{cap}</b>{text}</figcaption></figure></div>'


body = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>The red words when all six Event rows are used</title>
<meta name="claude:search" content="A drawing for approval: the red words the Leave War's event window and the Holidays form show when all six Event rows are already used on the dates picked. Tap a picture to make it larger.">
<meta name="viewport" content="width=device-width,initial-scale=1">
{style}</style></head><body><main>

<h1>The red words when all six Event rows are used</h1>
<div class="now">
<p><b>The picture I promised you before building.</b> Nothing to choose. Say "OK", or what to change.</p>
<ol>
<li><a href="#words">New words</a> in the event window and the Holidays form, because today's tell you to add an Event row when no more can be added.</li>
<li><a href="#red">In the event window they turn red.</a> Today they are amber there.</li>
</ol>
</div>
<p>I told you slightly shorter words before. I added "on the Leave War", because the Holidays form can also be opened away from the Leave War, where "there" would not be clear.</p>
<p class="dim">The pictures are the real app. Under "New", only the words are drawn and, in the event window, their red, bold letters. The yellow boxes only show you where to look. Tap a picture to make it larger.</p>

<h2 id="words">1. The new words</h2>
<p>When it happens: rarely. An admin has added Event rows in Settings until there are six, the most there can be. One day has an event on all six. The admin then adds one more event or holiday over that day and presses "Save".</p>
{box('grid1', 'grid', 'Phone, the Leave War grid: six Event rows, each with an event on Wed 16 Dec', 'Example', 'Wed 16 Dec has an event on all six Event rows.')}

<h3 class="case">The event window</h3>
<p>You add Exercise on 14 to 18 Dec and press "Save". Nothing is saved.</p>
{box('foot', 'window-today', 'Phone today: the foot of the event window, amber words telling him to add an Event row in Settings', 'Today', 'It tells you to add an Event row, but with six rows "＋ Event row" in Settings cannot be pressed.')}
{box('win', 'window-new', 'Phone, drawn: the event window, red words above Save saying all six Event rows on the Leave War are already used on those dates, delete an event there or pick other dates', 'New', 'It tells you the two things that work.')}
{box('grid1', 'window-desk', 'Computer, drawn: the foot of the event window with the same red words above Save', 'New, on a computer', 'The same words, in the same place.')}

<h3 class="case">The Holidays form</h3>
<p>You add a public holiday on 16 Dec and press "Save". Nothing is saved.</p>
{box('foot', 'form-today', 'Phone today: the foot of the Holidays form, red words telling him to add an Event row in Settings', 'Today', 'The same wrong advice.')}
{box('win', 'form-new', 'Phone, drawn: the Holidays form, red words above its buttons saying all six Event rows on the Leave War are already used on those dates, delete an event there or pick other dates', 'New', 'The same words as in the event window.')}
{box('foot', 'form-desk', 'Computer, drawn: the foot of the Holidays form with the same red words', 'New, on a computer', 'The same words, in the same place.')}

<h2 id="red">2. Red in the event window</h2>
<p>I told you "red words", but in the event window the words that say why nothing was saved are amber today. Only the Holidays form has them in red.</p>
<p>You chose an amber line above "Save" that says which Event row your event will go on. If both were amber, "this will be saved on another row" and "this was not saved" would look alike. So in the event window every line that says why nothing was saved turns red, in the Holidays form's own red, bold letters.</p>
{box('foot', 'window-today', 'Phone today: the foot of the event window, the words above Save in amber', 'Today', 'Amber.')}
{box('foot', 'window-foot', 'Phone, drawn: the foot of the event window, the words above Save in red', 'New', 'Red and bold, as in the Holidays form.')}

<h2>How I read the rest</h2>
<p>Nothing to answer unless one is wrong.</p>
<ul class="rest">
<li><b>With fewer than six Event rows</b> the words stay as they are today, because adding a row works then. In the event window they turn red too.</li>
<li><b>If you tapped a day on the grid</b> instead of using "＋ Event" in the Events list, the window says the same.</li>
<li><b>What you typed stays</b> in the window, as today.</li>
<li><b>"Edit presets"</b> has messages of its own. They stay as they are today.</li>
</ul>
</main>
{tail}
'''
lst = open(os.path.join(HERE, 'list.txt'), encoding='utf-8').read().strip() if os.path.exists(os.path.join(HERE, 'list.txt')) else ''
open(os.path.join(HERE, 'page.html'), 'w', encoding='utf-8', newline='\n').write(body + ('<!--\n' + lst + '\n-->\n' if lst else '') + '</body></html>\n')
print('written')
