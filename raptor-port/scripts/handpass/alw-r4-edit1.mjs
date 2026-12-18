import { readFileSync, writeFileSync } from 'node:fs'
const f = 'scripts/handpass/alw-r4-f1.mjs'
let s = readFileSync(f, 'utf8')
s = s.replace("R.out('VIEW pic', await R.zoom(p, `f1-${tag}-view`, vsel, 12, 100))", "if (vv.length) R.out('VIEW pic', await R.zoom(p, `f1-${tag}-view`, vsel, 12, 100)); else R.out('VIEW pic', 'none: no cancelled item shown on View-only')")
s = s.replace("console.log('alw-r4-f1 v1')", "console.log('alw-r4-f1 v2')")
writeFileSync(f, s)
