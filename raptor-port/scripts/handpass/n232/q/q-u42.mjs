// q-u42 - U42 (phone only): a tap near the page's foot. Set-up: four-out; "▸ 142" open to lengthen the page. Signed in:
// Kestrel on 149. The page is scrolled by the script (scrollTo - WebKit's scripted touches drive no browser scroll, the
// walk-scripts' note); every press is a finger tap at the measured point. node scripts/handpass/n232/q/q-u42.mjs
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, lay, close, closeAll, TMP, shot, folder, row, dump, foldUnit, foldSel, GH, openRow, rowIn } from './q-lib.mjs'
say('q-u42 v1')
folder('U42')
const w = await world({ phone: true, state: JSON.parse(readFileSync(resolve(TMP, 'fourout.json'), 'utf8')) })
const p = w.page
const vbox = sel => p.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().height > 0); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height) } }, sel)
const headsV = () => p.evaluate(() => [...document.querySelectorAll('#page-admin button.od-fold, #accViewToggle, #page-admin [data-fold], #accArchToggle')].filter(e => e.getBoundingClientRect().height > 0).map(e => { const r = e.getBoundingClientRect(); return `${e.textContent.trim()}@${Math.round(r.top)}` }))
/* bring an element's box to sit with its foot at `foot` px of the screen */
const putAt = async (sel, foot = 860) => { await p.evaluate(([sel, foot]) => { const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().height > 0); const r = e.getBoundingClientRect(); scrollBy(0, r.bottom - foot) }, [sel, foot]); await sleep(400) }
const tapAt = async (b, name, settle = 800) => { await p.touchscreen.tap(b.x, b.y); const a = await shot(w, name + '-tap'); await sleep(settle); return [a, await shot(w, name)] }
try {
  await signIn(w, 'ad9'); await users(w)
  const u = await foldUnit(w, 142); await tap(w, foldSel(u), 700)
  // 1 View only pill at the screen's foot
  await putAt('#accViewToggle', 866)
  const b1 = await vbox('#accViewToggle')
  const s1 = await tapAt(b1, 'U42-1-viewonly-at-foot')
  const ranger = await p.evaluate(() => { const e = document.querySelector('#accViewList .acc-row'); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight } })
  const b1b = await vbox('#accViewToggle')
  row('U42 step 1 View only tapped at the foot: is Ranger in sight', 'RECORD', { pillBefore: b1, pillAfter: b1b, ranger, inSight: ranger ? ranger.bottom <= ranger.vh : false, scrollY: await p.evaluate(() => scrollY) }, s1)
  await tap(w, GH.VO, 500)
  // 2 Hunter's block row the last thing on screen
  const hs = rowIn('prowler', 'OTH')
  await putAt(`#accOtherList .acc-row[data-person="prowler"]`, 870)
  const b2 = await vbox(hs)
  const s2 = await tapAt(b2, 'U42-2-hunter-last-on-screen', 900)
  const o2 = await p.evaluate(() => { const e = document.querySelector('#page-admin .acc-edit'); if (!e) return null; const q = s => { const x = e.querySelector(s); if (!x) return null; const r = x.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) } }; return { line: q('[aria-label^="Access to "]'), save: q('#accEdSave'), cancel: q('#accEdCancel'), vh: innerHeight } })
  row('U42 step 2 Hunter tapped as the last row on screen: opened line, Save, Cancel in sight?', 'RECORD', { tappedAt: b2, opened: o2, inSight: o2 ? ['line', 'save', 'cancel'].map(k => o2[k] && o2[k].bottom <= o2.vh) : null }, s2)
  if (await openRow(w)) await tap(w, '#accEdCancel', 500)
  // 3 headings near the foot stay under the finger; slow, quick and again before it settles
  const res3 = {}; const pics3 = []
  for (const [k, sel] of [['block', GH.OTH], ['outgoing', GH.OUT], ['incoming', GH.IN], ['150', foldSel(await foldUnit(w, 150))]]) {
    if (k === '150') { await tap(w, foldSel(u), 600) }
    await putAt(sel, 850)
    const before = await vbox(sel), hb = await headsV()
    const s = await tapAt(before, `U42-3-${k}-fold-slow`, 900)
    const after = await vbox(sel), ha = await headsV()
    await tapAt(after, `U42-3-${k}-unfold-slow`, 900)
    const back = await vbox(sel)
    // quick: fold and unfold 120 ms apart; then again before it settles (40 ms)
    const q0 = await vbox(sel); await p.touchscreen.tap(q0.x, q0.y); await sleep(120); const q1 = await vbox(sel); await p.touchscreen.tap(q1.x, q1.y); await sleep(40); const q2 = await vbox(sel); await p.touchscreen.tap(q2.x, q2.y); await sleep(40)
    const qs = await shot(w, `U42-3-${k}-quick-tap`); await sleep(800); const q3 = await vbox(sel)
    const qe = await p.evaluate(sel => document.querySelector(sel)?.getAttribute('aria-expanded'), sel)
    const qset = await shot(w, `U42-3-${k}-quick-settled`)
    if (qe === 'false') { const q4 = await vbox(sel); await p.touchscreen.tap(q4.x, q4.y); await sleep(600) }
    res3[k] = { fingerY: before.y, headBefore: before.top, headAfterFold: after.top, headAfterUnfold: back.top, quick: [q0.top, q1.top, q2.top, q3.top], quickEnd: qe, headsBefore: hb.slice(0, 6), headsAfter: ha.slice(0, 6) }
    pics3.push(s[0], s[1], qs, qset)
  }
  row('U42 step 3 headings tapped near the foot: under the finger', 'RECORD', res3, pics3)
  // 4 142's last row
  if ((await p.getAttribute(foldSel(u), 'aria-expanded')) !== 'true') { await p.evaluate(() => scrollTo(0, 0)); await tap(w, foldSel(u), 700) }
  const last = await p.evaluate(u => { const rs = [...document.querySelectorAll(`[data-unit="${u}"] .acc-row[data-person]`)]; return rs.at(-1)?.dataset.person }, u)
  await putAt(`[data-unit="${u}"] .acc-row[data-person="${last}"]`, 866)
  const b4 = await vbox(rowIn(last, u))
  const s4 = await tapAt(b4, 'U42-4-142-last-row', 900)
  const o4 = await p.evaluate(() => { const e = document.querySelector('#page-admin .acc-edit'); if (!e) return null; const r = e.getBoundingClientRect(); const row = e.closest('.acc-row').getBoundingClientRect(); return { rowTop: Math.round(row.top), editTop: Math.round(r.top), editBottom: Math.round(r.bottom), vh: innerHeight, sy: Math.round(scrollY) } })
  row("U42 step 4 142's last row tapped: where the opened row is", 'RECORD', { last, tappedAt: b4, opened: o4 }, s4)
  if (await openRow(w)) await tap(w, '#accEdCancel', 500)
  // 5 to the foot and back
  await p.evaluate(() => scrollTo(0, 0)); await sleep(300)
  const t0 = await headsV(); const top0 = await vbox('#accTop')
  await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await sleep(500)
  const foot = await shot(w, 'U42-5-at-foot')
  const bar = await p.evaluate(() => { const e = document.elementFromPoint(200, 20); let x = e; while (x && x !== document.body) { const c = getComputedStyle(x); if (c.position === 'fixed' || c.position === 'sticky') return { el: x.className || x.id, bg: c.backgroundColor, op: c.opacity }; x = x.parentElement } return { el: e?.className } })
  await p.evaluate(() => scrollTo(0, 0)); await sleep(500)
  const t1 = await headsV(); const top1 = await vbox('#accTop')
  const back = await shot(w, 'U42-5-back-at-top')
  row('U42 step 5 to the foot and back (scrolled by script, not a flick)', JSON.stringify(t0) === JSON.stringify(t1) && top0.top === top1.top ? 'PASS' : 'CHECK', { same: JSON.stringify(t0) === JSON.stringify(t1), top: [top0.top, top1.top], barAtFoot: bar }, [foot, back])
  say('ERRS', JSON.stringify(w.errs))
  dump('q-u42.json')
} finally { await close(w); await closeAll() }
