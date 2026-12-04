/* His idea of 3 Dec 26 (chat 236): "Perhaps we could swap sked ck and planned positions?" — so each row pairs a short
   label with a long one: CUR CK · PLANNED BY, then SKED CK · APPROVED BY. Edit Schedule's sign-off boxes on the test
   iPhone (402, WebKit) and a 375 phone, the words as built; then the same swap with the short words (PLANNED, APPROVED).
   Nothing saved; the page's own boxes are moved. Settings: ALW_URL. Run from raptor-port/. */
import * as L from '../../../scripts/handpass/alw-lib.mjs'
import path from 'node:path'
const OUT = path.resolve('docs/mock/2026-12-03-sel-jump/img')
for (const w of [402, 375]) {
  L.SIZES.P.opts.viewport.width = w
  const { b, p } = await L.world('P')
  await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched'); await L.weekDay(p, 0); await L.wait(p, 500)
  const S = '#eWeek section.day[data-day="0"]'
  const box = () => p.evaluate(S => {
    const s = document.querySelector(S + ' .signoff')
    s.scrollIntoView({ block: 'center' }); const r = s.getBoundingClientRect()
    return { x: r.x - 4, y: r.y - 4, width: r.width + 8, height: r.height + 8 }
  }, S)
  const rows = () => p.evaluate(S => new Set([...document.querySelectorAll(S + ' label.sgn')].map(l => Math.round(l.getBoundingClientRect().y))).size, S)
  /* the swap: SKED CK (2nd) and PLANNED BY (3rd) trade places */
  await p.evaluate(S => {
    const ls = [...document.querySelectorAll(S + ' label.sgn')]
    const sked = ls[1], plan = ls[2], mark = document.createComment('x')
    sked.replaceWith(mark); plan.replaceWith(sked); mark.replaceWith(plan)
  }, S)
  await L.wait(p, 300)
  L.log(w, 'swapped rows', await rows()); await p.screenshot({ path: `${OUT}/signoff-swap-${w}.png`, clip: await box() })
  await p.evaluate(S => {
    const walk = el => { for (const c of el.childNodes) { if (c.nodeType === 3 && /\b(PLANNED|APPROVED) BY\b/i.test(c.textContent)) c.textContent = c.textContent.replace(/ BY\b/i, ''); else if (c.nodeType === 1) walk(c) } }
    for (const l of document.querySelectorAll(S + ' label.sgn')) walk(l)
  }, S)
  await L.wait(p, 200)
  L.log(w, 'swapped + short rows', await rows()); await p.screenshot({ path: `${OUT}/signoff-swap-short-${w}.png`, clip: await box() })
  await b.close()
}
