/* Every picture of the page. One size a run: SIZE=desktop|phone; ONLY=<scene,scene> for some. `-today` is the app untouched,
   `-new` the same crop with `draw` laid on: each line's bold, and the note. Nothing else on the page is touched. */
import { I, world, setLines } from './kit.mjs'
import { NONE, EARLY } from './words.mjs'
const phone = process.env.SIZE === 'phone', size = phone ? 'phone' : 'desk', ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const root = s => s === 'board' ? '#schedBoard' : '#eWeek', D = 0, G = 0
const blk = (w, s) => w.page.locator(`${root(s)} .intimes[data-intimes="${D}|${G}"]:visible`).first()
/* bold: for each line, the words that go bold, in the order they stand; note: the red note's whole text */
const draw = (w, s, bold, note) => w.page.evaluate(([r, bold, note]) => {
  const vis = e => !!e.getClientRects().length, lines = [...document.querySelectorAll(r + ' .itline')].filter(vis), out = []
  if (lines.length !== bold.length) throw Error(`${lines.length} lines on screen, ${bold.length} asked`)
  lines.forEach((el, i) => {
    const t = el.textContent, h0 = el.getBoundingClientRect().height, kids = []; let p = 0
    for (const word of bold[i]) { const at = t.indexOf(word, p); if (at < 0) throw Error(`"${word}" is not in "${t}"`); const b = document.createElement('b'); b.textContent = word; kids.push(t.slice(p, at), b); p = at + word.length }
    kids.push(t.slice(p)); el.replaceChildren(...kids.filter(x => x !== ''))
    out.push([el.innerHTML, el.textContent === t, el.getBoundingClientRect().height === h0]) })
  const n = [...document.querySelectorAll(r + ' [data-reporting-feedback]')].find(e => e.closest('.intimes').contains(lines[0]))
  n.textContent = note
  return { lines: out, note: n.textContent, noteHigh: Math.round(n.getBoundingClientRect().height) }
}, [`${root(s)} .intimes[data-intimes="${D}|${G}"]`, bold, note])
async function clipOf(w, s, rows) {
  const l = blk(w, s); if (!phone) await w.page.mouse.move(2, 2)
  await l.evaluate(e => e.scrollIntoView({ block: 'center' })); await I.sleep(400)
  return () => l.evaluate((e, rows) => {
    const go = e.closest('.go, .sb-go'), h = go.querySelector('.go-tab, .sb-go-h').getBoundingClientRect(), b = e.getBoundingClientRect(), g = go.getBoundingClientRect()
    const x = Math.max(0, Math.min(h.left, b.left) - 6), y = Math.max(0, Math.min(h.top, b.top) - 6)
    return { x, y, width: Math.min(innerWidth - x, Math.max(h.right, b.right) + 6 - x, go.matches('.sb-go') ? 560 : 1e4), height: Math.min(innerHeight, rows ? Math.min(g.bottom, b.bottom + rows) : b.bottom) - y }
  }, rows)
}
const snap = (w, n, clip) => w.page.screenshot({ path: `${I.SHOTS}/${n}-${size}.png`, clip })
/* today, then drawn: same place, the taller of the two crops for both */
async function pair(w, n, s, bold, note, { rows = 0, blur = true, old = null } = {}) {
  if (blur) await w.page.evaluate(() => document.activeElement?.blur())
  await I.sleep(6800)   // the just-added ring and any passing note go
  const clip = await clipOf(w, s, rows), a = await clip(), st = await I.state(w, s, D, G); I.record(`${n} today`, { stored: st.stored, bold: st.bold, note: st.note })
  const before = await w.page.screenshot({ clip: a }); const did = await draw(w, s, bold, note); I.record(`${n} drawn`, did)
  I.check(`${n}: same words, no line taller`, did.lines.every(l => l[1] && l[2]), true)
  const b = await clip(); await snap(w, `${n}-new`, b)
  if (old) { await draw(w, s, st.bold.map(t => t ? [t] : []), old); await snap(w, `${n}-old`, await clip()) }   // the choice not recommended
  const { writeFileSync } = await import('node:fs'); writeFileSync(`${I.SHOTS}/${n}-today-${size}.png`, before)
  await I.show(w, s === 'week' ? 'week' : 'board', D)
}
const box = (w, k) => w.page.locator(`#eWeek [data-txt="${k}"]:visible`).first()
const put = async (w, k, t) => { await I.press(w, box(w, k)); await w.page.keyboard.press('Control+A'); if (t) await w.page.keyboard.type(t, { delay: 15 }); else await w.page.keyboard.press('Backspace'); await w.page.keyboard.press('Enter'); await I.sleep(500) }
const V = '09:40H', R = '10:40H'
const SCENES = {
  everyday: async w => pair(w, 'everyday', 'week', [[V, 'VL'], [R, 'RU']], ''),
  board: async w => { if (phone) return; await I.show(w, 'board', D); await pair(w, 'board', 'board', [[V, 'VL'], [R, 'RU']], '') },
  none: async w => { await setLines(w, 'week', D, G, ['VL IN TIME 09:00', '10 RU IN TIME']); await pair(w, 'none', 'week', [['VL', '09:00'], []], NONE('RU', 2), { old: 'RU: reporting line 2 has no recognised clock. Check the time.' }) },
  early: async w => { await setLines(w, 'week', D, G, ['VL IN TIME 19:00', 'RU IN TIME 10:00']); await pair(w, 'early', 'week', [['VL', '19:00'], ['RU', '10:00']], EARLY('VL', '19:00 (previous day)', '12:40')) },
  group: async w => { await setLines(w, 'week', D, G, ['VL/RU IN TIME 09:00']); await pair(w, 'group', 'week', [['VL', 'RU', '09:00']], '') },
  slip: async w => { await setLines(w, 'week', D, G, ['VL IN TIME 09:00', 'UR IN TIME 10:00']); await pair(w, 'slip', 'week', [['VL', '09:00'], ['10:00']], '') },
  lunch: async w => { await setLines(w, 'week', D, G, ['VL IN TIME 09:00 JOIN RU FOR LUNCH']); await pair(w, 'lunch', 'week', [['VL', '09:00', 'RU']], '') },
  typing: async w => { await setLines(w, 'week', D, G, ['VL IN TIME 09:00', 'RU IN TIME 10:00']); await I.sleep(6800); await I.typeLine(w, 'week', D, G, 1, 'RU IN TIME', 'stay'); const c = await clipOf(w, 'week', 0); I.check('typing: no note', (await I.state(w, 'week', D, G)).note, ''); await snap(w, 'typing', await c()); await w.page.keyboard.press('Escape') },
  wait: async w => {
    for (const l of [0, 1]) await put(w, `ff:${D}.${G}.${l}.to`, '')
    I.record('take-offs', await w.page.evaluate(([d, g]) => window.DAYS[d].waves[g].formations.map(f => f.to), [D, G]))
    /* the line "+ In-time" itself makes on a wave with no take-off yet */
    while ((await I.state(w, 'week', D, G)).stored.length) { const n = (await I.state(w, 'week', D, G)).stored.length; await I.dropLine(w, 'week', D, G, n - 1) }
    await I.addLine(w, 'week', D, G); I.record('+ In-time made', (await I.state(w, 'week', D, G)).stored); await w.page.keyboard.press('Escape'); await pair(w, 'wait-a', 'week', [[]], '', { rows: 95, old: NONE('WAVE 1', 1) })
    await put(w, `ff:${D}.${G}.0.to`, '1240'); await pair(w, 'wait-b', 'week', [[]], NONE('WAVE 1', 1), { rows: 95 }) },
  published: async w => { if (phone) return; await I.show(w, 'board', D); I.record('publish', await I.LIB.publish(w.page, D)); await setLines(w, 'week', D, G, ['VL IN TIME 09:00', '1040H: FIRST WAVE RU IN TIME + WX/NOTAMS']); await pair(w, 'published', 'week', [['VL', '09:00'], [R, 'RU']], '') },
  bb: async w => {
    await snap(w, 'bb-before', await (await clipOf(w, 'week', 95))()); await I.show(w, 'board', D)
    const sel = w.page.locator(`#schedBoard [data-wsel="${D}.${G}"]`); await sel.scrollIntoViewIfNeeded(); await sel.selectOption('SC'); await I.sleep(900); await I.show(w, 'week', D)
    await put(w, `wl:${D}.${G}`, 'BB'); await I.sleep(6800); if (!phone) await w.page.mouse.move(2, 2)
    const t = box(w, `wl:${D}.${G}`); await t.evaluate(e => e.closest('.go').scrollIntoView({ block: 'center' })); await I.sleep(400)
    I.record('bb', await w.page.evaluate(([d, g]) => { const x = window.DAYS[d].waves[g]; return [x.label, x.standalone, x.kind, x.intimes, document.querySelectorAll(`#eWeek .intimes[data-intimes="${d}|${g}"] .itline`).length] }, [D, G]))
    const c = await t.evaluate(e => { const b = e.closest('.go').getBoundingClientRect(); const x = Math.max(0, b.left - 6), y = Math.max(0, b.top - 6); return { x, y, width: Math.min(innerWidth, b.right + 6) - x, height: Math.min(170, innerHeight - y) } }); await snap(w, 'bb-after', c) },
}
/* each scene in a fresh world, so none carries the one before */
for (const [n, run] of Object.entries(SCENES)) {
  if (ONLY.length && !ONLY.includes(n)) continue
  console.log(`-- ${n} ${size}`); const w = await world(phone)
  try { await I.show(w, 'week', D); await run(w) } catch (e) { I.check(`${n} ran`, e.message.slice(0, 400), 'ran'); await I.shot(w, `stopped-${n}-${size}`).catch(() => {}) }
  I.check(`${n} errors`, w.errors, []); await w.browser.close()
}
await I.finishWalk(I.tally())
