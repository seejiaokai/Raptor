// rd-probe3 v1 - E's road again (Tab to 142, Enter; Hunter's row by Enter; Tab to Cancel; Escape), the role word's
// colour, the selection and the animations on the row read at moments after the Escape (reads only).
import * as L from './rd-lib.mjs'
import * as H from './rd-help.mjs'
const { say, J } = L
const s = await H.fresh('kestrel')
const P = s.page
await H.users(s)
const read = tag => P.evaluate(tag => {
  const r = document.querySelector('[data-testid="acc-folds"] .acc-row[data-person="prowler"]'); if (!r) return { tag, row: 'not drawn' }
  const rw = r.querySelector('.od-rw'); const sel = getSelection()
  let range = null; if (sel.rangeCount) { const g = sel.getRangeAt(0); range = { start: g.startContainer.textContent?.slice(0, 20), so: g.startOffset, end: g.endContainer.textContent?.slice(0, 20), eo: g.endOffset, collapsed: g.collapsed } }
  return { tag, rw: rw && getComputedStyle(rw).color, rwBg: rw && getComputedStyle(rw).backgroundColor, selType: sel.type, range, anims: document.getAnimations().map(a => (a.animationName || a.id || '?') + '@' + (a.effect?.target?.className || '')).slice(0, 6) }
}, tag)
await H.foldBtn(s, '142').focus(); await P.keyboard.press('Enter'); await P.waitForTimeout(400)
await H.rowIn(s, '142', 'Hunter').locator('.acc-tap').focus(); await P.keyboard.press('Enter'); await P.waitForTimeout(500)
for (let i = 0; i < 6; i++) { await P.keyboard.press('Tab'); if (await P.evaluate(() => document.activeElement.id) === 'accEdCancel') break }
say(J(await read('keys on Cancel')))
await P.keyboard.press('Escape')
for (const ms of [50, 300, 1200, 3000]) { await P.waitForTimeout(ms); say(J(await read('after Escape +' + ms))) }
await L.shotEl(s, 'probe3-after-escape', H.rowIn(s, '142', 'Hunter'), 2)
await P.mouse.click(1400, 200); await P.waitForTimeout(300)
say(J(await read('after a press on the page margin')))
await L.shotEl(s, 'probe3-after-margin-press', H.rowIn(s, '142', 'Hunter'), 2)
say('errs', J(s.errs))
await s.ctx.close(); await L.closeAll()
