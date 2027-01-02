/* A world held open: it does the step files dropped in LIVE_DIR one by one (1.js, 2.js …), until one holds only END.
   LIVE_NAME, LIVE_SIZE, LIVE_DIR from the environment. Each step is pressed in the same world, in order. */
import fs from 'node:fs'
import path from 'node:path'
import { run, J } from './ev-lib.mjs'
const { LIVE_NAME: name, LIVE_SIZE: size, LIVE_DIR: dir } = process.env
fs.mkdirSync(dir, { recursive: true })
const F = Object.getPrototypeOf(async function () {}).constructor
await run([[name, size, async k => {
  for (let i = 1; ; i++) {
    const f = path.join(dir, i + '.js')
    for (let w = 0; !fs.existsSync(f); w++) { if (w > 6000) return; await new Promise(r => setTimeout(r, 200)) }
    await new Promise(r => setTimeout(r, 100))
    const code = fs.readFileSync(f, 'utf8')
    if (code.trim() === 'END') return
    const out = [], say = (...x) => { k.say(...x); out.push(x.map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' ')) }
    say(`--- step ${i}`)
    try { await new F('k', 'say', 'J', code)(k, say, J) } catch (e) { say('!! step stopped ::', String(e).split('\n')[0].slice(0, 300)) }
    say('up', await k.up(), '| page', await k.where(), '| note', await k.note())
    fs.writeFileSync(path.join(dir, i + '.out'), out.join('\n') + '\n')
  }
}]])
