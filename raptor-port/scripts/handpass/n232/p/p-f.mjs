// p-f - walker P (chat 232, U5): U20 step 6 on the phone - the Leave War's Manning opened, today's reading and ALL
// AVAIL, by Kestrel on the four-out world. node scripts/handpass/n232/p/p-f.mjs (from raptor-port/)
import { fresh, tp, shot, tap, sleep, say, FACT, close } from './p-walk.mjs'
import { closeAll, go } from './p-lib.mjs'
say('p-f v1')
const w = await fresh('four', 'ad9')
try {
  await go(w, 'leavewar'); await sleep(2000)
  const m = w.page.locator('button').filter({ visible: true }).filter({ hasText: /Manning/ }).first()
  await tp(w, m, 'U20-6-manning-open', 1200)
  FACT('U20.6.manning', await w.page.evaluate(() => {
    const t = document.body.innerText.replace(/[ \t]+/g, ' ')
    const i = t.indexOf('Manning')
    return { around: t.slice(i, i + 700), avail: (t.match(/ALL AVAIL[^\n]*\n?[^\n]*/) || [null])[0] }
  }))
  await shot(w, 'U20-6-manning')
  say('  errs', JSON.stringify(w.errs))
} finally { await close(w); await closeAll() }
