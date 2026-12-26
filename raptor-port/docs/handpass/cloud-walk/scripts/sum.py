# Sums the run logs: per page, each line's landing on the new build beside main's. usage: sum.py <runs folder>
import sys, re, glob, os, collections
R = sys.argv[1]
def load(f):
    out = {}
    for l in open(f, errors='replace'):
        p = l.rstrip('\n').split(' | ')
        if len(p) >= 4 and re.match(r'^\d+$', p[0]): out[(p[0], p[1])] = (float(p[2]) if p[2] not in ('NaN',) else 0, p[3])
    return out
runs = {}
for f in sorted(glob.glob(R + '/s[67]-*.log')):
    n = os.path.basename(f)[:-4]; m = re.match(r'(s[67])-(new|main)-(.*)-(fwd|rev)$', n)
    if not m: continue
    step, build, rest, d = m.groups(); rest = re.sub(r'-(0|37)$', '', rest)
    runs.setdefault((step, rest, d), {}).setdefault(build, {}).update(load(f))
def bucket(v): return 'whole+ring' if v >= 4 else 'whole' if v >= 3 else 'start' if v >= 2 else 'not marked' if v < 0 else 'start hidden'
for k, b in sorted(runs.items()):
    line = ' '.join(k)
    for build in ('new', 'main'):
        if build in b: line += f' | {build} {len(b[build])}: ' + ', '.join(f'{a} {c}' for a, c in collections.Counter(bucket(v[0]) for v in b[build].values()).items())
    print(line)
    if 'new' in b:
        third = [i for i, v in b['new'].items() if (m := re.search(r'marks=(\d+)', v[1])) and int(m[1]) >= 3]
        if third: print('   a second move, marked afresh:', len(third), third[:4])
        for i, v in b['new'].items():
            o = b.get('main', {}).get(i)
            if o and v[0] < min(o[0], 4) - .05: print('   WORSE THAN MAIN', i, v[0], v[1][:170], '|| main', o[0], o[1][:130])
            elif v[0] < 2 and not i[1].startswith('gn:'): print('   POOR', i, v[0], v[1][:200])
