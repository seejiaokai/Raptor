# the short page: body2.html, raw2/, site2/, its rulings list. python finish2.py "<what changed>"
import os, re, subprocess, sys
P = 'D:/raptor-work/645/page/'
R = 'D:/raptor-work/chats/Raptor/confident-lovelace-5df57f'
b = open(P + 'build.py', encoding='utf-8').read()
for a, c in (("P}raw/", "P}raw2/"), ("P}site/", "P}site2/"), ("P + 'site'", "P + 'site2'"), ("'site/index.html'", "'site2/index.html'"), ("'body.html'", "'body2.html'"), ("'list.txt'", "'list2.txt'"),
             ("five drawings</title>", "three more drawings</title>"), ("five drawings of small additions", "three drawings of small additions")):
    assert a in b, a
    b = b.replace(a, c)
open(P + 'build2.py', 'w', encoding='utf-8').write(b)
MARKS = '''D4760, D4346, D1628, D4455, D850, D853, D2840, D828, D659: follows
D3225, D3286, D672, D4668, D4347, D4239, D4665, D4667, D763, D655, D762, D4666, D4663, D755, D3156, D4662, D2600, D731, D4359, D4452, D2403: does not touch this'''
def hold():
    r = subprocess.run(['node', 'raptor-port/scripts/ask-gate.mjs', 'hold', f'index.html={P}site2/index.html'], cwd=R, capture_output=True, text=True, encoding='utf-8')
    return r.stdout + r.stderr
lst = P + 'list2.txt'
if os.path.exists(lst): os.remove(lst)
extra = sys.argv[2] if len(sys.argv) > 2 else ''
subprocess.run([sys.executable, P + 'build2.py'], check=True)
out = hold()
v = re.search(r'Gone through for ([0-9a-f]{8})', out).group(1)
need = re.search(r'No mark for: ([D0-9, ]+)', out)
have = set(re.findall(r'D\d+', MARKS + extra))
print('version', v, 'not marked:', [d for d in re.findall(r'D\d+', need.group(1) if need else '') if d not in have])
open(lst, 'w', encoding='utf-8').write(MARKS + (f', {extra}'.replace(', ,', ',') if False else '') + (f'\n{extra}: does not touch this' if extra else '') + f'\nGone through for {v}: {sys.argv[1]}\n')
subprocess.run([sys.executable, P + 'build2.py'], check=True)
out = hold()
open(P + 'hold2.txt', 'w', encoding='utf-8').write(out)
print(out[:1500])
