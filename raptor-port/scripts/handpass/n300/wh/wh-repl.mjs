// wh REPL: holds one session; runs cmd files written as cmd-N.mjs in KR_TMP (export default async (c)=>...), writes out-N.txt
import { existsSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const mode = process.argv[2] || 'd'
const world = process.argv[3] || 'base'
const K = await import(mode === 'p' ? '../kr-p-lib.mjs' : '../kr-d-lib.mjs')
const TMP = K.TMP
const s = await K.open(world)
const c = { K, s, page: s.page, say: K.say, sleep: K.sleep, mode }
let n = 1
console.log('READY')
writeFileSync(resolve(TMP, 'ready.txt'), 'ready')
while (true) {
  const f = resolve(TMP, `cmd-${n}.mjs`)
  if (existsSync(f)) {
    await K.sleep(300)
    let out = ''
    const orig = console.log
    console.log = (...a) => { out += a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ') + '\n' }
    try {
      const m = await import(pathToFileURL(f).href)
      const r = await m.default(c)
      if (r !== undefined) out += '=> ' + (typeof r === 'string' ? r : JSON.stringify(r)) + '\n'
    } catch (e) { out += 'ERR ' + e.stack + '\n' }
    console.log = orig
    writeFileSync(resolve(TMP, `out-${n}.txt`), out)
    n++
    if (existsSync(resolve(TMP, 'quit'))) break
  } else await K.sleep(400)
}
await K.closeAll()
