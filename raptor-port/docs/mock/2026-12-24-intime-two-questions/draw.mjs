/* [INTIME-ONE-RULE], the questions left (chat 567, 24 Dec 26): a formation only mentioned on a line (D504), and a red note where
   the app passes over a time typed on it; a wave turned into BB, whose label is cut on a phone. The real app, driven through its own controls; the one transform is `draw`: the bold of
   a line and the red note's words. `-now` is the build untouched. From raptor-port/, the build made:
     SIZE=phone|desktop HP_SHOTS=<folder> WALK_PORT=auto node --import ./scripts/pc-browser.mjs docs/mock/2026-12-24-intime-two-questions/draw.mjs */
import { I, world, setLines } from '../2026-12-23-intime-one-rule/kit.mjs'
import { UNUSED, WHOSE } from './words.mjs'
const phone = process.env.SIZE === 'phone', size = phone ? 'phone' : 'desk', D = 0, G = 0, SEL = `#eWeek .intimes[data-intimes="${D}|${G}"]`
const draw = (w, bold, note) => w.page.evaluate(([sel, bold, note]) => {
  const block = [...document.querySelectorAll(sel)].find(e => e.getClientRects().length), lines = [...block.querySelectorAll('.itline')]
  if (lines.length !== bold.length) throw Error(`${lines.length} lines on screen, ${bold.length} asked`)
  const same = lines.map((el, i) => {
    const t = el.textContent, h0 = el.getBoundingClientRect().height, kids = []; let p = 0
    for (const word of bold[i]) { const at = t.indexOf(word, p); if (at < 0) throw Error(`"${word}" is not in "${t}"`); const b = document.createElement('b'); b.textContent = word; kids.push(t.slice(p, at), b); p = at + word.length }
    kids.push(t.slice(p)); el.replaceChildren(...kids.filter(x => x !== '')); return el.textContent === t && el.getBoundingClientRect().height === h0 })
  const n = block.querySelector('[data-reporting-feedback]'); if (!n) throw Error('no place for a note'); n.textContent = note
  return same.every(Boolean)
}, [SEL, bold, note])
async function clipOf(w) {
  const l = w.page.locator(SEL + ':visible').first(); if (!phone) await w.page.mouse.move(2, 2)
  await l.evaluate(e => e.scrollIntoView({ block: 'center' })); await I.sleep(400)
  return l.evaluate(e => { const go = e.closest('.go'), h = go.querySelector('.go-tab').getBoundingClientRect(), b = e.getBoundingClientRect()
    const x = Math.max(0, Math.min(h.left, b.left) - 6), y = Math.max(0, Math.min(h.top, b.top) - 6)
    return { x, y, width: Math.min(innerWidth, Math.max(h.right, b.right) + 6) - x, height: Math.min(innerHeight, b.bottom + 4) - y } })
}
const snap = async (w, n) => w.page.screenshot({ path: `${I.SHOTS}/${n}-${size}.png`, clip: await clipOf(w) })
async function now(w, n, lines) {
  await setLines(w, 'week', D, G, lines); await w.page.evaluate(() => document.activeElement?.blur()); await I.sleep(6800)   // the just-added ring goes
  const st = await I.state(w, 'week', D, G); I.record(`${n} as built`, { stored: st.stored, bold: st.bold, names: st.names, note: st.note }); await snap(w, `${n}-now`)
}
const SCENES = {
  mention: async w => { await now(w, 'mention', ['IN TIME 09:00, VL TO DO WX']); I.check('bold drawn', await draw(w, [['09:00']], ''), true); await snap(w, 'mention-new') },
  changed: async w => { await now(w, 'changed', ['VL IN TIME 10:00 CHANGED TO 09:00', 'RU IN TIME 10:40']); I.check('note drawn', await draw(w, [['VL', '10:00'], ['RU', '10:40']], UNUSED('VL', 1, '10:00', '09:00')), true); await snap(w, 'changed-new') },
  else: async w => { await now(w, 'else', ['VL IN TIME 09:00 UR 10:00']); I.check('note drawn', await draw(w, [['VL', '09:00']], WHOSE('RU', 1, '10:00')), true); await snap(w, 'else-new') },
  room: async w => { await now(w, 'room', ['VL IN TIME 09:00, ROOM OPENS 10:00', 'RU IN TIME 10:40']); I.check('note drawn', await draw(w, [['VL', '09:00'], ['RU', '10:40']], UNUSED('VL', 1, '09:00', '10:00')), true); await snap(w, 'room-new') },
  bb: async w => {
    const t = w.page.locator(`#eWeek [data-txt="wl:${D}.${G}"]:visible`).first()
    await I.press(w, t); await w.page.keyboard.press('Control+A'); await w.page.keyboard.type('BB', { delay: 15 }); await w.page.keyboard.press('Enter'); await I.sleep(6800); if (!phone) await w.page.mouse.move(2, 2)
    const go = () => t.evaluate(e => { const g = e.closest('.go'); g.scrollIntoView({ block: 'center' }); const b = g.getBoundingClientRect(), x = Math.max(0, b.left - 6), y = Math.max(0, b.top - 6); return { x, y, width: Math.min(innerWidth, b.right + 6) - x, height: Math.min(150, innerHeight - y) } })
    const pic = async n => w.page.screenshot({ path: `${I.SHOTS}/${n}-${size}.png`, clip: await go() })
    I.record('bb tag', await t.evaluate(e => { const x = e.closest('.go').querySelector('.satag'), r = x.getBoundingClientRect(); return [x.textContent, Math.round(r.right), innerWidth] })); await pic('bb-now')
    await t.evaluate(e => { e.closest('.go').querySelector('.satag').textContent = 'standalone' }); await I.sleep(200); await pic('bb-new') },
}
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
for (const [n, run] of Object.entries(SCENES)) {
  if (ONLY.length && !ONLY.includes(n)) continue
  const w = await world(phone)
  try { await I.show(w, 'week', D); await run(w) } catch (e) { I.check(`${n} ran`, e.message.slice(0, 400), 'ran'); await I.shot(w, `stopped-${n}-${size}`).catch(() => {}) }
  I.check(`${n} errors`, w.errors, []); await w.browser.close()
}
await I.finishWalk(I.tally())
