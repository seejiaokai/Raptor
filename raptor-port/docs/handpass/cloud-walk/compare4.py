# step 4: landings beside main's, where the new one is not whole; how much of the box shows (px, less the window)
import json, sys, glob
def seen(x):
    b, w = x.get('box'), x.get('win')
    if not b: return 0
    top = 106 if 'board' in f else 104; foot = 800 if 'board' in f else 765
    if '1536' in f: foot = 864 if 'board' in f else 829
    l, r, t, m = b['l'], b['r'], max(b['t'], top), min(b['b'], foot)
    a = max(0, r - l) * max(0, m - t)
    ov = max(0, min(r, w['r']) - max(l, w['l'])) * max(0, min(m, w['b']) - max(t, w['t'])) if w else 0
    return round(100 * (a - ov) / ((b['r'] - b['l']) * (b['b'] - b['t'])))
for f in sorted(glob.glob('/tmp/s4-new-*.json')):
    print(f)
    main = {(x['n'], x['k']): x for x in json.load(open(f.replace('new', 'main')))}
    for x in json.load(open(f)):
        y = main.get((x['n'], x['k']))
        if x['winMoved']: print('  WINDOW MOVED', x['n'], x['k'])
        if x['v'] in ('WHOLE', 'BOXONLY', 'START'): continue
        print(f"  {x['n']} {x['k']}: new {x['v']} {seen(x)}% at {round(x['box']['l'])},{round(x['box']['t'])}; main {y and y.get('v')} {y and seen(y)}% at {y and y.get('box') and (round(y['box']['l']), round(y['box']['t']))}")
