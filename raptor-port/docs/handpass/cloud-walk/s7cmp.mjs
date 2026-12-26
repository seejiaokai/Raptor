// Step 7: the two builds' readings, one against the other. A reading missing or empty on either side is a FAIL too.
import fs from 'node:fs'
import { log, check, done } from './kit.mjs'
const D = 'docs/handpass/cloud-walk/data/', DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const load = (mode, w) => Object.assign({}, ...fs.readdirSync(D).filter(f => f.startsWith(`s7-${mode}-${w}-`)).map(f => JSON.parse(fs.readFileSync(D + f, 'utf8'))))
for (const mode of process.argv.slice(2)) {
  log(`# step 7 compared: ${mode}`)
  const a = load(mode, 'branch'), b = load(mode, 'main')
  for (let d = 0; d < 5; d++) {
    const keys = [...new Set([...Object.keys(a[d]), ...Object.keys(b[d])])], bad = []
    for (const k of keys) {
      const x = JSON.stringify(a[d][k]), y = JSON.stringify(b[d][k])
      if (x === y && x && x !== '[]') continue
      bad.push(k)
      if (Array.isArray(a[d][k]) && Array.isArray(b[d][k])) {
        const B = new Set(b[d][k]), A = new Set(a[d][k])
        log(`    ${DAY[d]} ${k}: branch only ${JSON.stringify(a[d][k].filter(v => !B.has(v))).slice(0, 900)}`)
        log(`    ${DAY[d]} ${k}: main only ${JSON.stringify(b[d][k].filter(v => !A.has(v))).slice(0, 900)}`)
      } else log(`    ${DAY[d]} ${k}: branch ${String(x).slice(0, 500)} / main ${String(y).slice(0, 500)}`)
    }
    check(!bad.length, `${DAY[d]}: ${keys.length} readings the same (${keys.join(', ')})`, bad.length ? 'differ: ' + bad.join(', ') : `strip ${a[d].strip.waves.map(w => w.n).join('/')} + ${a[d].strip.all.length} all day; ALL AVAIL ${String(a[d].allavailCount).trim()}; ${a[d].warn.length} warnings`)
  }
  done('step 7 ' + mode)
}
