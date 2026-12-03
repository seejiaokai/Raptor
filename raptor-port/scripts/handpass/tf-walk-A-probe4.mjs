/* walker A — probe: try to reproduce the two odd P starts by signing in exactly as the walk does (the moment the sign-in
   box exists), many times; on each start read whether the day shows its issued copy or the "older version" notice, whether
   the account came up suspended, and which stored keys differ from the saved world. */
import { readFileSync } from 'node:fs'
import { world, log, st, URL_, wait, pic } from './tf-walk-A-lib.mjs'
log('tf-walk-A-probe4 v1')
const name = process.argv[2] || 'a1', size = process.argv[3] || 'P', n = +(process.argv[4] || 15), who = process.argv[5] || 'ad'
const saved = JSON.parse(readFileSync(st(name), 'utf8')).origins[0].localStorage
const savedMap = Object.fromEntries(saved.map(kv => [kv.name, kv.value]))
for (let i = 0; i < n; i++) {
  const { b, p } = await world(size, st(name))
  await p.goto(URL_)
  await p.waitForSelector('#luser', { state: 'attached', timeout: 30000 })
  const tBox = Date.now()
  await p.fill('#luser', who); await p.fill('#lpass', who === 'ad' ? 'a' : 'us'); await p.click('#loginForm button[type=submit]')
  const ok = await p.waitForSelector('#vWeek .day, #eWeek .day', { state: 'attached', timeout: 15000 }).then(() => true).catch(() => false)
  await wait(p, 800)
  const r = await p.evaluate(() => {
    const ls = {}; for (const k of Object.keys(localStorage)) ls[k] = localStorage.getItem(k).length
    const body = document.body.innerText
    return { ls, older: /created by an older version/.test(body), suspended: /access is suspended/.test(body) }
  })
  const missing = Object.keys(savedMap).filter(k => !(k in r.ls))
  const added = Object.keys(r.ls).filter(k => !(k in savedMap))
  const changed = Object.keys(savedMap).filter(k => k in r.ls && r.ls[k] !== savedMap[k].length)
  log(`#${i + 1} ${size} ${who}: week up ${ok}; older-notice ${r.older}; suspended ${r.suspended}; missing ${JSON.stringify(missing.slice(0, 8))} (${missing.length}); added ${added.length} ${JSON.stringify(added.slice(0, 5))}; changed ${JSON.stringify(changed.slice(0, 8))}`)
  if (!ok || r.older || r.suspended) await pic(p, `probe4-${size}-${who}-${i + 1}`)
  await b.close()
}
