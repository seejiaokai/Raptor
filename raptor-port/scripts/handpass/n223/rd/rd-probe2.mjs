// rd-probe2 v1 - why "admin" reads blue on Hunter's focused short row: the role word's colour, the line's colour and
// the page's selection, before and after the keyboard reaches the row (reads only).
import * as L from './rd-lib.mjs'
import * as H from './rd-help.mjs'
const { say, J } = L
const s = await H.fresh('kestrel')
const P = s.page
await H.users(s); await H.pressFold(s, '142')
const read = tag => P.evaluate(tag => {
  const r = [...document.querySelectorAll('[data-testid="acc-folds"] .acc-row[data-person="prowler"]')][0]
  const rw = r.querySelector('.od-rw'), sub = r.querySelector('.acc-sub'), pl = r.querySelector('.od-plans')
  const sel = getSelection()
  return { tag, rw: getComputedStyle(rw).color, sub: getComputedStyle(sub).color, plans: getComputedStyle(pl).color, selection: sel.toString().slice(0, 60), selType: sel.type, active: document.activeElement?.className }
}, tag)
say(J(await read('mouse-pressed fold, no focus on row')))
await L.shotEl(s, 'probe2-a-unfocused', H.rowIn(s, '142', 'Hunter'), 2)
await H.rowIn(s, '142', 'Hunter').hover(); await P.waitForTimeout(200)
say(J(await read('hovered')))
await L.shotEl(s, 'probe2-b-hovered', H.rowIn(s, '142', 'Hunter'), 2)
await P.mouse.move(5, 500)
await H.rowIn(s, '142', 'Hunter').locator('.acc-tap').focus(); await P.waitForTimeout(200)
say(J(await read('focused, not hovered')))
await L.shotEl(s, 'probe2-c-focused', H.rowIn(s, '142', 'Hunter'), 2)
await H.rowIn(s, '142', 'Saber').locator('.acc-tap').focus(); await P.waitForTimeout(200)
say(J(await P.evaluate(() => { const r = document.querySelector('[data-testid="acc-folds"] .acc-row[data-person] .acc-tap:focus'); const rw = r?.querySelector('.od-rw'); return { saberRw: rw && getComputedStyle(rw).color } })))
await L.shotEl(s, 'probe2-d-saber-focused', H.rowIn(s, '142', 'Saber'), 2)
say('errs', J(s.errs))
await s.ctx.close(); await L.closeAll()
