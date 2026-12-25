// keeps the pictures the last run of each step took; an earlier attempt's own leave (its lines stay in steps.txt, marked)
import fs from 'node:fs'
const D = new URL('.', import.meta.url).pathname, parts = fs.readFileSync(D + 'steps.txt', 'utf8').split(/^(?=== )/m)
const last = new Map(); parts.forEach((t, i) => { const m = t.match(/^== (\S+)/); if (m) last.set(m[1], i) })
const keep = new Set(); parts.forEach((t, i) => { const m = t.match(/^== (\S+)/); if (m && last.get(m[1]) === i) for (const x of t.matchAll(/^ {2}pic (.+\.png)$/gm)) keep.add(x[1]) })
let gone = 0; for (const f of fs.readdirSync(D + 'pics')) if (!keep.has(f)) { fs.unlinkSync(D + 'pics/' + f); gone++ }
fs.writeFileSync(D + 'steps.txt', parts.map((t, i) => { const m = t.match(/^== (\S+)/); return m && last.get(m[1]) !== i && !/earlier attempt/.test(t) ? t.replace(/^== \S+/, '$& (an earlier attempt, run again below)') : t }).join(''))
const live = parts.filter((t, i) => { const m = t.match(/^== (\S+)/); return m && last.get(m[1]) === i }).join('')
console.log('kept', keep.size, 'removed', gone, 'steps', last.size, 'PASS', (live.match(/^PASS/gm) || []).length, 'FAIL', (live.match(/^FAIL.*/gm) || []).length)
console.log((live.match(/^(FAIL|ERROR).*/gm) || []).map(l => l.slice(0, 170)).join('\n'))
const missing = [...keep].filter(f => !fs.existsSync(D + 'pics/' + f)); console.log('missing', missing)
