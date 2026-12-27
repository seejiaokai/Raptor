// g-g0-comet v1 - walker G, G0 part 2: on the OLD build, the old store so far (worlds/oldnone.json), Saber posts Comet
// (142 aircrew, no sign-in) out on 1 Dec 26 (a date already passed) with the lit chip tapped off. The first try pressed
// his cell while the page stood scrolled; here the page is taken to its top first and the cell's own window is pictured.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import * as G from './g-lib.mjs'
const { say, sleep, TT } = G
say('g-g0-comet v1')
const s = await G.open('oldnone', { old: true })
await G.signIn(s, 'ad')
await G.lw(s)
const pid = await G.pidOf(s, 'Comet')
let ok = false
for (const day of ['2026-12-04', '2026-12-03', '2026-12-02', '2026-12-07']) {
  const cell = await G.toCell(s, pid, day)
  await G.bring(s, cell, 900)
  if (await G.boxOf(s, TT('bid-more'))) { say('  window opened on', day); ok = true; break }
  say('  no ⋯ on', day, 'what opened:', await s.page.evaluate(() => [...document.querySelectorAll('[data-testid$="-sheet"], [data-testid="bid-box"], [role="dialog"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid || e.className).join(',')))
  await G.shot(s, '_g0-comet-' + day)
  await s.page.keyboard.press('Escape'); await sleep(500)
}
if (ok) {
  await G.pressAt(s, TT('bid-more'), 500)
  await G.pressAt(s, TT('bid-postout'), 800)
  const a = await G.sheet(s, 'one')
  const lit = a.chips.find(c => c.includes('*'))
  if (lit) await G.pressAt(s, TT('po-' + lit.split('*')[0]), 500)
  await G.pickDate(s, TT('po-date'), '2026-12-01')
  const b = await G.sheet(s, 'one')
  await G.shot(s, 'G0-2-old-comet-none-past', await G.sheetBox(s))
  await G.pressAt(s, TT('po-confirm'), 1000)
  const after = await G.sheet(s, 'one')
  say('  comet', G.J({ a, b, after, note: await G.noteNow(s) }))
  if (await G.boxOf(s, TT('bid-cancel'))) { await s.page.keyboard.press('Escape'); await sleep(400) }
}
await sleep(1500)
const profs = await s.page.evaluate(() => Object.keys(localStorage).filter(k => /@profile:(casper|beams|gizmo|fal9)$/.test(k)).map(k => k + ' ' + localStorage.getItem(k)))
say('profiles', profs.join('\n'))
const st = await G.readStore(s)
writeFileSync(resolve(G.TMP, 'worlds/oldnone2.json'), JSON.stringify(st))
say('saved', st.origins[0].localStorage.length, 'keys to worlds/oldnone2.json; errs', s.errs)
await G.done(s); await G.closeAll()
