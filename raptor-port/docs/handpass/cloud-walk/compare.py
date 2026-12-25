# step 3: each line's landing on the new build beside main's; prints only what is not whole, or worse than main
import json, glob, collections
R = {'WHOLE': 4, 'BOXONLY': 3, 'START': 2, 'PART': 1, 'OUT': 0, 'NONE': -1}
tot = collections.Counter()
for f in sorted(glob.glob('/tmp/s3-new-*.json')):
    m = f.replace('/s3-new-', '/s3-main-'); new = json.load(open(f))
    try: main = {(x['pass'], x['key'], (x['words'] or '')[:24]): x for x in json.load(open(m))}
    except FileNotFoundError: main = {}
    c, cm, worse = collections.Counter(), collections.Counter(), 0
    for x in new:
        y = main.get((x['pass'], x['key'], (x['words'] or '')[:24])); c[x['v']] += 1; tot[x['v']] += 1
        if y and y.get('v'): cm[y['v']] += 1
        flags = []
        if y and y.get('v') and R[x['v']] < R[y['v']]: flags.append('WORSE'); worse += 1
        if R[x['v']] < 4: flags.append('not whole')
        if x['winMoved']: flags.append('WINDOW MOVED')
        if x['cuts'] and x['v'] != 'START' and x['v'] != 'BOXONLY': flags.append('ring cut by ' + '/'.join(x['cuts']))
        if x['bubBox']: flags.append('bubble over the box')
        if flags:
            b = x['box'] or {}; print(f"  {x['pass']}.{x['n']} {x['key']} {x['v']} (main {y and y.get('v')}) {', '.join(flags)} box {b and [round(b[k]) for k in 'ltrb']} view {x.get('view') and [round(x['view'][k]) for k in 'ltrb']} {x.get('pic') or ''} {x.get('note') or ''}")
    print(f"{f[8:-5]}: new {dict(c)}; main {dict(cm)}; worse {worse}")
print('all new:', dict(tot))
