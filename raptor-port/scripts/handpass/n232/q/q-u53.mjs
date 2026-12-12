// q-u53 - U53 on the phone: every new line of words read where it stands, by its reader, each pictured (crops at 3x).
// Worlds: base (142 by Hunter and by Saber; 150 by Mako), fourout (149 by Kestrel, Personnel ticked).
// node scripts/handpass/n232/q/q-u53.mjs
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, pick, tap, sleep, say, lay, close, closeAll, TMP, shot, folder, row, dump, boxOf, GH } from './q-lib.mjs'
say('q-u53 v1')
folder('U53')
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const crop = async (w, sel, name) => { const l = w.page.locator(sel).first(); if (!(await l.count())) return null; await l.evaluate(e => e.scrollIntoView({ block: 'center' })); await sleep(200); return shot(w, name, await boxOf(w, sel), true) }
const words = L => L.items.filter(i => ['GHEAD', 'VOPILL', 'NOTE', 'HEAD', 'ARCH'].includes(i.k)).map(i => i.t)
for (const [u, n, base] of [['ad2', 142, 'world'], ['ad', 142, 'world'], ['mako', 150, 'world'], ['ad9', 149, 'fourout']]) {
  const w = await world({ phone: true, state: st(base) })
  try {
    await signIn(w, u); if (u === 'ad' || u === 'ad2') await pick(w, n); await users(w)
    const L = await lay(w)
    const pics = [await crop(w, '#accOthers', `U53-${u}-${n}-block`)]
    if (n === 149) {
      pics.push(await crop(w, '#accOutgoing', `U53-${u}-${n}-outgoing`), await crop(w, '#accIncoming', `U53-${u}-${n}-incoming`))
      await tap(w, '#accFilter', 500); await tap(w, '[data-ftick="seat:Personnel"]', 500); await tap(w, '#accFilter', 500)
      const L2 = await lay(w)
      await w.page.evaluate(() => scrollTo(0, 0)); await sleep(200)
      pics.push(await shot(w, `U53-${u}-${n}-personnel-nobody-matches`, null, true))
      await w.page.locator('#accOthers').evaluate(e => e.scrollIntoView({ block: 'center' })); await sleep(200)
      pics.push(await shot(w, `U53-${u}-${n}-personnel-nobody-matches-2`, null, true))
      row(`U53 ${n} read by ${u}: Personnel ticked`, 'RECORD', { lines: words(L2) }, [])
    }
    if (n === 142) {
      const torch = L.items.find(i => i.name === 'Torch')
      if (torch && u === 'ad') pics.push(await crop(w, `#page-admin .acc-row[data-person="${torch.pid}"]`, `U53-${u}-${n}-torch-posted-out`))
    }
    row(`U53 ${n} read by ${u}`, 'RECORD', { lines: words(L) }, pics.filter(Boolean))
    say('ERRS', u, n, JSON.stringify(w.errs))
  } finally { await close(w) }
}
dump('q-u53.json')
await closeAll()
