/* [INTIME-ONE-RULE], chat 577, 24 Dec 26: a note hidden on purpose, then a slip typed in the same line (D4477 beside D4462), and two
   notes he has not seen. The real app, driven through its own controls. `-now` is the build untouched, its marks apart (an orange
   outline, which takes no room); `-new` has the one transform named beside it. From raptor-port/, the build made:
     SIZE=phone|desktop [ONLY=slip,other,...] HP_SHOTS=<folder> WALK_PORT=auto node --import ./scripts/pc-browser.mjs docs/mock/2026-12-24-intime-hidden-slip/draw.mjs */
import { I, world, setLines } from '../2026-12-23-intime-one-rule/kit.mjs'
import { LATER, SLIP } from './words.mjs'
const phone = process.env.SIZE === 'phone', size = phone ? 'phone' : 'desk', D = 1
const E = `#eWeek .day[data-day="${D}"]`, IT = `#eWeek .intimes[data-intimes="${D}|0"]`, FB = `${IT} [data-reporting-feedback]`
const GO = `${E} .go:has(.intimes[data-intimes="${D}|0"]) .go-tab`, NONE = 'RU: no in-time found on In-time line 2. Type a time like 09:00.'

/* orange outline on the elements asked for; every box is asserted unmoved */
const mark = (w, sels) => w.page.evaluate(sels => {
  document.querySelectorAll('[data-mk]').forEach(e => { e.style.outline = ''; e.style.outlineOffset = ''; e.removeAttribute('data-mk') })
  let n = 0
  for (const sel of sels) for (const e of document.querySelectorAll(sel)) {
    if (!e.getClientRects().length) continue
    const a = JSON.stringify(e.getBoundingClientRect()); e.style.outline = '2.5px solid #ff8a00'; e.style.outlineOffset = /witem/.test(e.className) ? '-1px' : '3px'; e.dataset.mk = '1'
    if (JSON.stringify(e.getBoundingClientRect()) !== a) throw Error('the mark moved ' + sel); n++
  }
  return n
}, sels)
/* the picture: from the first element's top to the last one's foot, inside the screen */
async function clip(w, name, from, to = from, pad = 8) {
  await w.page.mouse.move(2, 2)
  const a = w.page.locator(from + ':visible').first(), b = w.page.locator(to + ':visible').last()
  await a.evaluate(e => { e.scrollIntoView({ block: 'start' }); let p = e; while (p && p !== document.body) { p = p.parentElement; if (p && p.scrollTop > 0) { p.scrollTop -= 130; return } } scrollBy(0, -130) }); await I.sleep(350)
  const r = e => e.evaluate(x => { const q = x.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom] })
  const A = await r(a), B = await r(b), v = w.page.viewportSize()
  const x = Math.max(0, Math.min(A[0], B[0]) - pad), y = Math.max(0, A[1] - pad)
  const c = { x, y, width: Math.min(v.width, Math.max(A[2], B[2]) + pad) - x, height: Math.min(v.height, B[3] + pad) - y }
  I.record(`${name} clip`, [c, B[3] > v.height ? 'CUT AT THE FOOT' : 'whole'])
  await w.page.screenshot({ path: `${I.SHOTS}/${name}-${size}.png`, clip: c })
}
const openList = async w => { if (!await w.page.locator(`${E} .dwbox.open`).count()) { await I.press(w, w.page.locator(`${E} [data-daywarn="${D}"]`).first()); await I.sleep(400) } }
const quiet = async w => { await w.page.evaluate(() => document.activeElement?.blur()); await I.sleep(6800) }   // the just-added ring and any passing note go
const note = async w => (await I.state(w, 'week', D, 0)).note
const row = `${E} .witem:has-text("no in-time found")`

const SCENES = {
  /* hidden for TBC on purpose, then `RU IN TIME 07:0`. Transform: the note flagged again by its own arrow, and its words changed */
  slip: async w => {
    await setLines(w, 'week', D, 0, ['VL IN TIME 06:00', 'RU IN TIME TBC']); await openList(w); await quiet(w)
    I.check('told', await note(w), NONE)
    await I.press(w, w.page.locator(`${row} [data-woff]`).first()); await I.sleep(700); await quiet(w)
    I.check('hidden', await note(w), ''); await mark(w, [`${E} .witem.hid`])
    await clip(w, 'tbc-list', `${E} .daywarn`, `${E} .witem.hid`); await mark(w, []); await clip(w, 'tbc-lines', GO, IT)
    await I.typeLine(w, 'week', D, 0, 1, 'RU IN TIME 07:0', 'Enter'); await openList(w); await quiet(w)
    I.record('after the slip', [(await I.state(w, 'week', D, 0)).stored, await note(w)]); I.check('silent today', await note(w), '')
    const line2 = `${IT} [data-itline="${D}|0|1"]`
    await mark(w, [line2]); await clip(w, 'slip-lines-now', GO, IT); await mark(w, [`${E} .witem.hid`]); await clip(w, 'slip-list-now', `${E} .daywarn`, `${E} .witem.hid`)
    await I.press(w, w.page.locator(`${row} [data-woff]`).first()); await I.sleep(700); await quiet(w); I.check('flagged again', await note(w), NONE)
    const done = await w.page.evaluate(([fb, r, was, now]) => {
      document.querySelector(fb).textContent = now; let n = 0
      for (const e of document.querySelectorAll(r)) { if (!e.textContent.includes(was)) continue; const t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (t.nextNode()) if (t.currentNode.data.includes(was)) { t.currentNode.data = t.currentNode.data.replace(was, now); n++ } e.dataset.slip = '1' }
      return n
    }, [FB, `${E} .witem`, NONE, SLIP('RU', 2)])
    I.check('one line of the list reworded', done, 1)
    await mark(w, [FB]); await clip(w, 'slip-lines-new', GO, IT); await mark(w, [`${E} .witem[data-slip]`]); await clip(w, 'slip-list-new', `${E} .daywarn`, `${E} .witem[data-slip]`)
  },
  /* the words for a time on another line: the build's own, no transform */
  other: async w => { await setLines(w, 'week', D, 0, ['IN TIME 06:00', '05:00 VL BRIEF CANX']); await quiet(w); I.record('other', await note(w)); await mark(w, [FB]); await clip(w, 'other', GO, IT) },
  /* one line gives the wave its in-time, then RU a mission word and a later time: silent as built. Transform: the note's words, those
     the app already has for two times on a line, put into the wave's own (empty) note. And the same words on two lines, as built */
  later: async w => {
    await setLines(w, 'week', D, 0, ['IN TIME 06:00, RU ACM 07:00']); await quiet(w)
    I.record('later, one line', [(await I.state(w, 'week', D, 0)).stored, await note(w)]); I.check('silent today', await note(w), '')
    await mark(w, [`${IT} [data-itline="${D}|0|0"]`]); await clip(w, 'later-now', GO, IT)
    await w.page.evaluate(([fb, t]) => { document.querySelector(fb).textContent = t }, [FB, LATER('RU')]); I.check('the note is in view', await w.page.locator(FB).isVisible(), true)
    await mark(w, [FB]); await clip(w, 'later-new', GO, IT)
    await setLines(w, 'week', D, 0, ['IN TIME 06:00', 'RU ACM 07:00']); await quiet(w); I.record('later, two lines', await note(w)); await mark(w, [FB]); await clip(w, 'later-two', GO, IT)
  },
  /* a mission or a job the app does not know: the build's own, no transform */
  whose: async w => { await setLines(w, 'week', D, 0, ['VL BFM, IN TIME 06:00']); await quiet(w); I.record('whose', await note(w)); await mark(w, [FB]); await clip(w, 'whose', GO, IT) },
}
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
for (const [n, run] of Object.entries(SCENES)) {
  if (ONLY.length && !ONLY.includes(n)) continue
  const w = await world(phone)
  try { await I.show(w, 'week', D); await run(w) } catch (e) { I.check(`${n} ran`, e.message.slice(0, 500), 'ran'); await I.shot(w, `stopped-${n}-${size}`).catch(() => {}) }
  I.check(`${n} errors`, w.errors, []); await w.browser.close()
}
await I.finishWalk(I.tally())
