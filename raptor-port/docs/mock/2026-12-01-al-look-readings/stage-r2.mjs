// Round 2 of the amendment-look questions (chat 233): stages one Wednesday through the app's own controls and takes the
// sharp pictures (twice the size) and the screen reader's words the questions 16 to 19 need. Desktop Chromium.
// Original: AMMO, SPACEMAN, FREAK on the Common Programme row; published. AL1: SPACEMAN off that row (two stay), RU's
// FCP in wave 1 emptied; AL1 published. Then AL2 waiting: RU's first remark erased, the SDO desk's end time emptied.
// ALW_URL=http://localhost:4839/ ALW_OUT=<pics> ALW_TAG=q2 node raptor-port/docs/mock/2026-12-01-al-look-readings/stage-r2.mjs
import * as L from '../../../scripts/handpass/alw-lib.mjs'
L.SIZES.D.opts = { ...L.SIZES.D.opts, deviceScaleFactor: 2 }
const DI = 2, day = L.daySel(DI), vday = L.daySel(DI, 'v')
const { b, p } = await L.world('D')
const rowPeople = pre => p.evaluate(([d, pre]) => [...document.querySelectorAll(`${d} .seat[data-slot^="${pre}"]`)].map(s => s.dataset.slot + '=' + (s.querySelector('[data-person]') ? s.querySelector('[data-person]').dataset.person : '·')), [day, pre])
/* every line of the screen reader's view of root that carries amendment words */
const heard = async root => (await p.locator(root).first().ariaSnapshot().catch(e => 'ERR ' + e.message)).split('\n').filter(l => /changed in|waiting|[Ee]mpty/.test(l)).map(l => l.trim())
/* a box's lines, by computed style: its underline and its outline */
const lines = key => p.evaluate(([d, k]) => { const e = document.querySelector(`${d} [data-txt="${k}"]`); if (!e) return 'none'
  const cs = getComputedStyle(e), af = getComputedStyle(e, '::after')
  return { text: e.textContent.trim(), aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), deco: cs.textDecorationLine + ' ' + cs.textDecorationThickness, outline: cs.outlineStyle + ' ' + cs.outlineWidth, border: cs.borderBottomStyle + ' ' + cs.borderBottomWidth, after: af.content + ' h' + af.height + ' bb' + af.borderBottomWidth } }, [day, key])

/* a picture of a box round the first visible match of sel, padded px left/right and py above/below */
let nshot = 0
const shot = async (name, sel, px = 120, py = 40) => {
  const el = p.locator(sel).filter({ visible: true }).first()
  if (!(await el.count())) { L.log('shot: nothing for', sel); return null }
  await el.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await L.wait(p, 300)
  const bb = await el.boundingBox(); if (!bb) return null
  const vw = p.viewportSize(), x = Math.max(0, bb.x - px), y = Math.max(0, bb.y - py)
  const file = `${L.OUT}/shot-${String(++nshot).padStart(2, '0')}-${name}.png`
  await p.screenshot({ path: file, clip: { x, y, width: Math.min(vw.width - x, bb.width + 2 * px), height: Math.min(vw.height - y, bb.height + 2 * py) } })
  L.log('shot', name, JSON.stringify({ x, y, w: bb.width, h: bb.height }))
  return file
}

await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, DI)
for (const m of ['ammo', 'spaceman', 'freak']) L.log(m + ' on a:2.0', await L.put(p, `${day} [data-fill="a:2.0.+"]`, [m]))
L.log('a row', await rowPeople('a:2.0'))
const pub = await L.publishDay(p, DI); L.check('Q-ORIG', pub.st.orig, 'Wednesday published', pub)
const arow = await rowPeople('a:2.0'); const mid = arow.find(x => /=spaceman/.test(x))
L.log('AL1 off common', mid, await L.takeOff(p, mid.split('=')[0]), await rowPeople('a:2.0'))
L.log('AL1 off FCP', await L.takeOff(p, '2.0.1.0.p'))
const a1 = await L.publishAL(p, DI); L.check('Q-AL1', a1.st.als.length === 1, 'AL1 out', a1)
L.log('AL1 heard (week)', JSON.stringify(await heard(day)))
await L.pic(p, 'al1-edit-day', day, 0)
await shot('edit-cp-row', `${day} .seat[data-slot="a:2.0.0"]`, 420, 30)
await shot('edit-ru-fcp', `${day} .algone[data-slot="2.0.1.0.p"], ${day} [data-slot="2.0.1.0.p"]`, 160, 40)
await L.go(p, 'viewsched'); await L.weekDay(p, DI, 'viewsched')
L.log('AL1 heard (view-only)', JSON.stringify(await heard(vday)))
await L.pic(p, 'al1-view-day', vday, 0)
/* a look back at AL1 on the board: the read-only board */
await L.go(p, 'editsched'); await L.weekDay(p, DI)
await p.locator(`#eWeek [data-planmenu="${DI}"]`).filter({ visible: true }).first().click(); await L.wait(p, 500)
const row = p.locator('.wavemenu [data-planpv]').filter({ hasText: /AL1/ }).first()
if (await row.count()) {
  await row.click(); await L.wait(p, 800)
  L.log('look AL1 heard (week)', JSON.stringify(await heard(day)))
  await L.pic(p, 'look-al1-edit-day', day, 0)
  const live0 = p.locator(`#eWeek [data-golive="${DI}"]`).filter({ visible: true }).first(); if (await live0.count()) { await live0.click(); await L.wait(p, 600) }
} else { L.log('no AL1 look row'); await p.keyboard.press('Escape') }
/* the board, then its own plans menu's look back at AL1: the read-only board */
await L.openBoard(p, DI)
await p.locator(`#schedBoard [data-planmenu="${DI}"]`).filter({ visible: true }).first().click(); await L.wait(p, 400)
const bv = await p.evaluate(() => [...document.querySelectorAll('[data-planpv]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.getAttribute('data-planpv')))
const v1 = bv.find(v => /#1$/.test(v)); L.log('board versions', JSON.stringify(bv), v1)
if (v1) {
  await p.locator(`[data-planpv="${v1}"]`).filter({ visible: true }).first().click(); await L.wait(p, 900)
  L.log('look AL1 heard (board)', JSON.stringify(await heard('#schedBoard')))
  await L.pic(p, 'look-al1-board')
  await shot('board-look-fcp', '#schedBoard .sb-slot.algone', 160, 40)
  await shot('board-look-cp', '#schedBoard span.algone', 360, 30)
  const gl = p.locator('#schedBoard [data-golive]').filter({ visible: true }).first(); if (await gl.count()) { await gl.click(); await L.wait(p, 700) }
}
await L.closeBoard(p)
/* back on the live day, AL2 waiting: RU's first remark erased and the SDO desk's end time emptied (a missing time
   blocks publishing, so these two stay waiting) */
const live = p.locator(`#eWeek [data-golive="${DI}"]`).filter({ visible: true }).first(); if (await live.count()) { await live.click(); await L.wait(p, 600) }
await L.go(p, 'editsched'); await L.weekDay(p, DI)
await L.typeKey(p, 'fr:2.0.1.0', '')
await L.typeKey(p, 'dr:2.0.0.end', '')
L.log('waiting lines', JSON.stringify({ remark: await lines('fr:2.0.1.0'), end: await lines('dr:2.0.0.end') }))
L.log('waiting heard (week)', JSON.stringify(await heard(day)))
await L.pic(p, 'wait-edit-day', day, 0)
await shot('wait-remark', `${day} [data-txt="fr:2.0.1.0"]`, 330, 30)
await shot('wait-end', `${day} [data-txt="dr:2.0.0.end"]`, 330, 22)
L.log('errors', JSON.stringify(p.errs))
await b.close()
