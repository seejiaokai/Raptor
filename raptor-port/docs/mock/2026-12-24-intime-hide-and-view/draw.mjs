/* [INTIME-ONE-RULE], chat 575, 24 Dec 26: View-only Sched without the notes about how an In-time line is typed (D4476), the red
   text gone with a hidden note (D4477), the question of a published day (D471), and two wordings of the "not sure" note (D4474).
   The real app, driven through its own controls. `-now` is the build untouched, its marks apart (an orange outline, which takes
   no room); `-new` has the one transform named beside it. From raptor-port/, the build made:
     SIZE=phone|desktop [ONLY=view,hide,...] HP_SHOTS=<folder> WALK_PORT=auto node --import ./scripts/pc-browser.mjs docs/mock/2026-12-24-intime-hide-and-view/draw.mjs */
import { I, world, setLines } from '../2026-12-23-intime-one-rule/kit.mjs'
import { WHETHER, MANY } from './words.mjs'
const phone = process.env.SIZE === 'phone', size = phone ? 'phone' : 'desk', D = 1
const day = s => `${s} .day[data-day="${D}"]`
const NOTES = ['In-time — none found on a line', 'In-time — more than 8h before take-off']

/* orange outline on the elements asked for; every box is asserted unmoved */
const mark = (w, sels) => w.page.evaluate(sels => {
  document.querySelectorAll('[data-mk]').forEach(e => { e.style.outline = ''; e.style.outlineOffset = ''; e.removeAttribute('data-mk') })
  let n = 0
  for (const [sel, has] of sels) for (const e of document.querySelectorAll(sel)) {
    if (!e.getClientRects().length || (has && !has.some(t => e.textContent.includes(t)))) continue
    const a = JSON.stringify(e.getBoundingClientRect()); e.style.outline = '2.5px solid #ff8a00'; e.style.outlineOffset = /witem|wln|btn|dbeak/.test(e.className) ? '-1px' : '3px'   /* clear of the letters */; e.dataset.mk = '1'
    if (JSON.stringify(e.getBoundingClientRect()) !== a) throw Error('the mark moved ' + sel); n++
  }
  return n
}, sels)
/* the picture: from the first element's top to the last one's foot, inside the screen */
async function clip(w, name, from, to = from, pad = 8) {
  await w.page.mouse.move(2, 2)   // on a phone too, or the last place tapped still looks pressed
  const a = w.page.locator(from + ':visible').first(), b = w.page.locator(to + ':visible').last()
  await a.evaluate(e => { e.scrollIntoView({ block: 'start' }); let p = e; while (p && p !== document.body) { p = p.parentElement; if (p && p.scrollTop > 0) { p.scrollTop -= 130; return } } scrollBy(0, -130) }); await I.sleep(350)
  const r = e => e.evaluate(x => { const q = x.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom] })
  const A = await r(a), B = await r(b), v = w.page.viewportSize()
  const x = Math.max(0, Math.min(A[0], B[0]) - pad), y = Math.max(0, A[1] - pad)
  const c = { x, y, width: Math.min(v.width, Math.max(A[2], B[2]) + pad) - x, height: Math.min(v.height, B[3] + pad) - y }
  I.record(`${name} clip`, [c, B[3] > v.height ? 'CUT AT THE FOOT' : 'whole'])
  await w.page.screenshot({ path: `${I.SHOTS}/${name}-${size}.png`, clip: c })
}
const openList = async (w, s) => { if (!await w.page.locator(`${day(s)} .dwbox.open`).count()) { await I.press(w, w.page.locator(`${day(s)} [data-daywarn="${D}"]`).first()); await I.sleep(400) } }
const rows = (w, s) => w.page.evaluate(q => [...document.querySelectorAll(q)].filter(e => e.getClientRects().length).map(e => [e.querySelector('.wcode').textContent, e.classList.contains('hid')]), `${day(s)} .witem`)
const barText = (w, s) => w.page.evaluate(q => document.querySelector(q).innerText.replace(/\s+/g, ' ').trim(), `${day(s)} .daywarn`)
const publish = async w => { await I.LIB.board(w.page, D); const p = await I.LIB.publish(w.page, D); I.check('published', p.version, 'ORIG'); await I.LIB.closeBoard(w.page); await I.sleep(400) }
const quiet = async w => { await w.page.evaluate(() => document.activeElement?.blur()); await I.sleep(6800) }   // the just-added ring and any passing note go

const SCENES = {
  /* D4476. Transform: the two notes' rows hidden; the bar's count and colour from the rows left */
  view: async w => {
    await setLines(w, 'week', D, 1, ['VL IN TIME 04:40', 'RU IN TIME TBC']); await publish(w)
    await I.reload(w, 'u'); await I.LIB.go(w.page, 'viewsched'); await I.sleep(500)
    if (phone) { const b = w.page.locator(`#vWeek [data-day="${D}"]:visible`).first(); if (await b.count()) await b.evaluate(e => e.scrollIntoView({ block: 'start', inline: 'center' })) }
    await openList(w, '#vWeek'); await quiet(w)
    const seen = await rows(w, '#vWeek'); I.record('view rows', seen); I.record('view bar', await barText(w, '#vWeek'))
    I.check('both notes on it today', NOTES.every(n => seen.some(r => r[0] === n)), true)
    I.check('marked', await mark(w, [[`${day('#vWeek')} .witem`, NOTES]]), 2)
    await clip(w, 'view-now', `${day('#vWeek')} .day-head`, `${day('#vWeek')} .dwbox`)
    const left = await w.page.evaluate(([q, notes]) => {
      const d = document.querySelector(q), all = [...d.querySelectorAll('.witem')], gone = all.filter(e => notes.includes(e.querySelector('.wcode').textContent)), keep = all.filter(e => !gone.includes(e))
      gone.forEach(e => { e.style.display = 'none' })
      const hard = keep.filter(e => e.classList.contains('hard')).length, bar = d.querySelector('.daywarn'), b = bar.querySelector('b')
      b.textContent = `⚠ ${keep.length} issue${keep.length > 1 ? 's' : ''}`
      return [keep.length, hard, bar.innerText.replace(/\s+/g, ' ').trim(), bar.className]
    }, [day('#vWeek'), NOTES])
    I.record('view after', left); await mark(w, [[`${day('#vWeek')} .daywarn b`]])
    await clip(w, 'view-new', `${day('#vWeek')} .day-head`, `${day('#vWeek')} .dwbox`)
  },
  /* D4477. Real press on the note's ✕; transform: the red text under the lines emptied */
  hide: async w => {
    await setLines(w, 'week', D, 0, ['VL IN TIME 06:00', 'RU IN TIME TBC']); await openList(w, '#eWeek'); await quiet(w)
    const IT = `#eWeek .intimes[data-intimes="${D}|0"]`, FB = `${IT} [data-reporting-feedback]`
    const x = w.page.locator(`${day('#eWeek')} .witem:has-text("no in-time found") [data-woff]`).first()
    await I.press(w, x); await I.sleep(700); await quiet(w)
    const r = (await rows(w, '#eWeek')).find(q => q[0] === NOTES[0]); I.check('the note is struck', r, [NOTES[0], true])
    const st = await I.state(w, 'week', D, 0); I.check('the red text stays today', st.note, 'RU: no in-time found on In-time line 2. Type a time like 09:00.')
    await mark(w, [[`${day('#eWeek')} .witem.hid`]]); await clip(w, 'hide-list', `${day('#eWeek')} .daywarn`, `${day('#eWeek')} .witem.hid`)
    const go = `${day('#eWeek')} .go:has(.intimes[data-intimes="${D}|0"]) .go-tab`
    await mark(w, [[FB]]); await clip(w, 'hide-lines-now', go, IT)
    await w.page.evaluate(q => { document.querySelector(q).textContent = '' }, FB); await mark(w, []); await clip(w, 'hide-lines-new', go, IT)
    if (phone) return
    /* the Scheduler Board: the list and the lines in one picture */
    await I.LIB.board(w.page, D); await quiet(w); const BF = `#schedBoard .intimes[data-intimes="${D}|0"] [data-reporting-feedback]`
    const bring = () => w.page.evaluate(([f]) => { const v = q => [...document.querySelectorAll(q)].find(e => e.closest('.intimes').getClientRects().length); v(f).closest('.intimes').scrollIntoView({ block: 'center' }); const h = [...document.querySelectorAll('#schedBoard .wln.hid')].find(e => e.getClientRects().length); h.scrollIntoView({ block: 'center' }) }, [BF])
    await bring(); await I.sleep(300); I.check('board marks', await mark(w, [['#schedBoard .wln.hid'], [BF]]), 2); await w.page.mouse.move(2, 2); await w.page.screenshot({ path: `${I.SHOTS}/board-now-${size}.png` })
    await w.page.evaluate(q => { for (const e of document.querySelectorAll(q)) e.textContent = '' }, BF); await mark(w, [['#schedBoard .wln.hid']]); await w.page.screenshot({ path: `${I.SHOTS}/board-new-${size}.png` })
  },
  /* the question (D471). The day published with the note on it, then hidden. Transform: the head as it stood before the hide */
  ask: async w => {
    await setLines(w, 'week', D, 0, ['VL IN TIME 06:00', 'RU IN TIME TBC']); await publish(w); await I.show(w, 'week', D); await openList(w, '#eWeek'); await quiet(w)
    const E = day('#eWeek'), head = () => w.page.evaluate(q => { const d = document.querySelector(q); return { stat: d.querySelector('.dstat').innerText.replace(/\s+/g, ' ').trim(), signs: [...d.querySelectorAll('.day-sign select')].map(s => s.value), key: !!d.querySelector('.alkey') } }, E)
    I.record('head once published', await head()); await clip(w, 'ask-before', `${E} .day-head`, `${E} .witem:nth-child(3)`)
    const was = await w.page.evaluate(q => document.querySelector(q).innerHTML, `${E} .day-head`)
    await I.press(w, w.page.locator(`${E} .witem:has-text("no in-time found") [data-woff]`).first()); await I.sleep(700); await quiet(w)
    I.record('head after the hide', await head())
    await mark(w, [[`${E} .dpendbtn`], [`${E} .dalpub`], [`${E} .witem.hid`]]); await clip(w, 'ask-now', `${E} .day-head`, `${E} .witem.hid`)
    await w.page.evaluate(([q, html]) => { const d = document.querySelector(q); d.querySelector('.day-head').innerHTML = html; const k = d.querySelector('.alkey'); if (k) k.style.display = 'none' }, [E, was])
    await mark(w, [[`${E} .witem.hid`]]); await clip(w, 'ask-new', `${E} .day-head`, `${E} .witem.hid`)
  },
  /* D4474, the two wordings he has not seen. Transform: the red text's words */
  sure: async w => {
    const IT = `#eWeek .intimes[data-intimes="${D}|0"]`, FB = `${IT} [data-reporting-feedback]`, go = `${day('#eWeek')} .go:has(.intimes[data-intimes="${D}|0"]) .go-tab`
    for (const [n, lines, words] of [['whether', ['09:00 VL BRIEF CANX', 'RU IN TIME 07:00'], WHETHER('VL', 1, '09:00')], ['many', ['VL IN TIME 06:00 CHANGED TO 05:45 CHANGED TO 05:30', 'RU IN TIME 07:00'], MANY('VL', 1, '06:00', '05:30')]]) {
      await setLines(w, 'week', D, 0, lines); await quiet(w); I.record(`${n} today`, (await I.state(w, 'week', D, 0)).note)
      await w.page.evaluate(([q, t]) => { document.querySelector(q).textContent = t }, [FB, words]); await mark(w, [[FB]]); await clip(w, `${n}-new`, go, IT)
    }
  },
}
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
for (const [n, run] of Object.entries(SCENES)) {
  if (ONLY.length && !ONLY.includes(n)) continue
  const w = await world(phone)
  try { await I.show(w, 'week', D); await run(w) } catch (e) { I.check(`${n} ran`, e.message.slice(0, 500), 'ran'); await I.shot(w, `stopped-${n}-${size}`).catch(() => {}) }
  I.check(`${n} errors`, w.errors, []); await w.browser.close()
}
await I.finishWalk(I.tally())
