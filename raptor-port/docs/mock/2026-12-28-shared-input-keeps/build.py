# builds the page: chat 624's page shell, body.html, the pictures cropped from raw/, the rulings list at the end. python build.py
import os, re, io, json, base64
from PIL import Image
P = 'D:/raptor-work/645/page/'
S = {'p': 3, 'd': 2.5}
crops = {k: json.load(open(f'{P}raw/crops-{k}.json')) for k in S}
used = []
def pic(m):
    name, alt = m.group(1), m.group(2)
    size, key = name.split('-', 1)
    x, y, w, h = crops[size][key]
    k = S[size]
    if key in ('9-today', '9-new', '10-today', '10-new'): y, h = y + 9, h - 9   # the foot alone, no sliver of what stands above it
    im = Image.open(f'{P}raw/{name}.png').convert('RGB')
    im = im.crop([round(v) for v in (x * k, y * k, min(im.width, (x + w) * k), min(im.height, (y + h) * k))])
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
    used.append(name)
    im.save(f'{P}site/{name}.png')
    return (f'<button class="pic" type="button" style="--w:{round(w)}px"><img alt="{alt}" width="{im.width}" height="{im.height}" '
            f'src="data:image/png;base64,{base64.b64encode(b.getvalue()).decode()}"></button>')
os.makedirs(P + 'site', exist_ok=True)
s = open('D:/raptor-work/624/page/page.src.html', encoding='utf-8').read()
body = open(P + 'body.html', encoding='utf-8').read().strip()
s = s[:s.index('<main>')] + body + s[s.index('</main>') + 7:]
s = re.sub(r'<title>[^<]*</title>', '<title>Shared inputs: five drawings</title>', s)
s = re.sub(r'(<meta name="claude:search" content=")[^"]*', r'\1A page for one person: five drawings of small additions to a scheduling app, each with its words, to approve or change. Tap a picture to enlarge it.', s)
s = s.replace('.lab {', '''main ul { margin: 10px 0 0; padding-left: 22px } main li { margin: 6px 0 } .gold { color: #ffb020 }
table { border-collapse: collapse; width: 100%; margin-top: 10px; font-size: 15px } th, td { text-align: left; vertical-align: top; padding: 9px 10px 9px 0; border-bottom: 1px solid var(--line) } th { color: var(--soft); font-weight: 600 } td:last-child { width: 42% }
.lab {''', 1)
s = re.sub(r'\{\{([\w-]+)\|([^}]*)\}\}', pic, s)
lst = P + 'list.txt'
if os.path.exists(lst):
    s = s.rstrip() + '\n<!--\n' + open(lst, encoding='utf-8').read().strip() + '\n-->\n'
open(P + 'site/index.html', 'w', encoding='utf-8', newline='').write(s)
print(len(s), 'bytes,', len(used), 'pictures')
