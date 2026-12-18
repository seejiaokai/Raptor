/* [SEL-JUMP] the host's reproduction (3 Dec 26, chat 233): View-only Sched's version selector on a published day with a
   change waiting — where it stands with "AL2 — as issued" picked and with "Working draft — not issued" picked, at a desktop
   and his iPhone's width. Settings: ALW_URL, ALW_OUT. A change is made through txtSet only to have one waiting — the walk
   of a fix presses the controls. */
import * as L from './alw-lib.mjs'
console.log('selj-measure v1')
const DI = 0
const head = p => p.evaluate(di => {
  const h = document.querySelector(`#vWeek section.day[data-day="${di}"] .day-head`)
  if (!h) return 'no head'
  const r0 = h.getBoundingClientRect()
  const kids = [...h.querySelectorAll('*')].filter(e => e.children.length === 0 || e.tagName === 'SELECT').filter(e => e.getBoundingClientRect().width > 0 && !(e.closest('select') && e.tagName === 'OPTION'))
  return { w: Math.round(r0.width), h: Math.round(r0.height), items: kids.map(e => { const r = e.getBoundingClientRect(); return [e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0], (e.tagName === 'SELECT' ? e.options[e.selectedIndex].text : e.textContent).trim().slice(0, 28), Math.round(r.x - r0.x), Math.round(r.y - r0.y), Math.round(r.width)] }) }
}, DI)
for (const size of ['D', 'P']) {
  const { b, p } = await L.world(size)
  await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
  const st = await p.evaluate(() => ({ ok: !!(window.SCHED && window.SCHED.dayOK && window.SCHED.dayOK[0]) }))
  L.log(size, 'Monday published?', st)
  const chg = t => L.typeKey(p, 'ff:0.1.0.msn', t)
  await L.publishDay(p, DI); await chg('AL1 CHANGE'); await L.wait(p, 300); await L.publishAL(p, DI)
  await chg('AL2 CHANGE'); await L.wait(p, 300); await L.publishAL(p, DI); await chg('AL3 WAITING')
  await L.wait(p, 400)
  await L.go(p, 'viewsched'); await L.wait(p, 600)
  const sel = p.locator(`#vWeek section.day[data-day="${DI}"] select.dver`).first()
  await sel.scrollIntoViewIfNeeded()
  L.log(size, 'issued', JSON.stringify(await head(p)))
  const hd = p.locator(`#vWeek section.day[data-day="${DI}"] .day-head`).first()
  await hd.screenshot({ path: `${L.OUT}/selj-${size}-issued.png` })
  await sel.selectOption('working'); await L.wait(p, 600)
  L.log(size, 'working', JSON.stringify(await head(p)))
  await p.locator(`#vWeek section.day[data-day="${DI}"] .day-head`).first().screenshot({ path: `${L.OUT}/selj-${size}-working.png` })
  L.log('errors', p.errs)
  await b.close()
}
