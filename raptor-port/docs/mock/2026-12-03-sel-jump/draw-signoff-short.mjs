/* His question of 3 Dec 26 (chat 236): "Perhaps any short form for planned and approved? Is it cus there's insufficient
   space". Edit Schedule's sign-off boxes on the test iPhone (402, WebKit) and a 375 phone: as built ("PLANNED BY",
   "APPROVED BY"), then with the Signed line's own short words ("PLANNED", "APPROVED" — the words that line already uses
   on a PC). Nothing saved; the box's own text node is changed in the page. Settings: ALW_URL. Run from raptor-port/. */
import * as L from '../../../scripts/handpass/alw-lib.mjs'
import path from 'node:path'
const OUT = path.resolve('docs/mock/2026-12-03-sel-jump/img')
for (const w of [402, 375]) {
  L.SIZES.P.opts.viewport.width = w
  const { b, p } = await L.world('P')
  await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched'); await L.weekDay(p, 0); await L.wait(p, 500)
  const box = () => p.evaluate(() => {
    const s = document.querySelector('#eWeek section.day[data-day="0"] .signoff')
    s.scrollIntoView({ block: 'center' }); const r = s.getBoundingClientRect()
    return { x: r.x - 4, y: r.y - 4, width: r.width + 8, height: r.height + 8 }
  })
  const rows = () => p.evaluate(() => new Set([...document.querySelectorAll('#eWeek section.day[data-day="0"] label.sgn')].map(l => Math.round(l.getBoundingClientRect().y))).size)
  await L.wait(p, 300)
  L.log(w, 'as built rows', await rows()); await p.screenshot({ path: `${OUT}/signoff-asbuilt-${w}.png`, clip: await box() })
  const n = await p.evaluate(() => {
    let k = 0
    const walk = el => { for (const c of el.childNodes) { if (c.nodeType === 3 && /\b(PLANNED|APPROVED) BY\b/i.test(c.textContent)) { c.textContent = c.textContent.replace(/ BY\b/i, ''); k++ } else if (c.nodeType === 1) walk(c) } }
    for (const l of document.querySelectorAll('#eWeek section.day[data-day="0"] label.sgn')) walk(l)
    return k
  })
  await L.wait(p, 200)
  L.log(w, 'changed', n, 'short rows', await rows()); await p.screenshot({ path: `${OUT}/signoff-short-${w}.png`, clip: await box() })
  await b.close()
}
