// a-count v1 - walker A: the final verdict per scenario line, read from every run's ROW lines in run order (a re-run's
// line replaces the first run's)
const fs = require('fs'), path = require('path')
const dir = path.resolve(__dirname, '../../../../.tmp/n218-a')
const files = ['core-out.txt', 'gap-out.txt', 'hidden-out.txt', 'multi-out.txt', 'misc-out.txt', 'gap-s21b-rerun.txt', 's17-out.txt', 'multi-s19-rerun.txt', 'follow-out.txt', 'follow2-out.txt', 'follow2b-out.txt']
const m = new Map()
for (const f of files) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
  const x = l.match(/^ROW (PASS|FAIL|RECORD|NOT EXERCISED) \| (\S+) \| (\w)/)
  if (x) m.set(x[2] + '|' + x[3], x[1])
}
const c = {}; for (const v of m.values()) c[v] = (c[v] || 0) + 1
console.log(c, m.size)
for (const [k, v] of m) if (v !== 'PASS') console.log(k, v)
