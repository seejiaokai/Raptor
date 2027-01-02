/* One world kept open, walked step by step: each step is a file <LIVE>/<nn>.mjs (default export async k => …), run in order as it
   appears; what it returns is written to <LIVE>/<nn>.out. A file called "end" closes the world. */
import { world } from './ev-lib.mjs'
import fs from 'node:fs'
import { finishWalk } from '/home/user/Raptor/raptor-port/scripts/handpass/walk-late.mjs'
const DIR = process.env.LIVE, NAME = process.env.NAME, SIZE = process.env.SIZE
fs.mkdirSync(DIR, { recursive: true })
await world(NAME, SIZE, async k => {
  const errs = []
  k.p.on('pageerror', e => errs.push('PAGE ERROR ' + String(e).slice(0, 200)))
  k.p.on('console', m => m.type() === 'error' && errs.push('CONSOLE ' + m.text().slice(0, 200)))
  const keep = k.say
  for (let n = 1, idle = 0; idle < 1500 * 4;) {
    const f = `${DIR}/${String(n).padStart(2, '0')}.mjs`
    if (fs.existsSync(`${DIR}/end`)) return
    if (!fs.existsSync(f)) { idle++; await new Promise(r => setTimeout(r, 250)); continue }
    idle = 0
    await new Promise(r => setTimeout(r, 120))
    const out = []
    k.out = (...x) => { const s = x.map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' '); out.push(s); keep(s) }
    keep(`--- step ${n}`)
    try { await (await import(f)).default(k) } catch (e) { k.out('!! STOPPED :: ' + String(e).split('\n')[0].slice(0, 300)); out.push(await k.pic(`step${n}-stopped`)) }
    if (errs.length) out.push(...errs.splice(0))
    fs.writeFileSync(`${DIR}/${String(n).padStart(2, '0')}.out`, out.join('\n') + '\n')
    n++
  }
})
await finishWalk(0)
