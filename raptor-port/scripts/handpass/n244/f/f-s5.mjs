// f-s5 v2 (v2: f-slide v2's band foot; crops on the list; Mako opened first for the rows at the page's end; F84's screen-foot press in the row's shown part) - walker F: F-14 part 1 - a row opened half under the pinned rows, in every list a row opens in on 142's Users
// (F82 PC, A27, F89), plus F84 (a row fully in view; the last row) and F85 (a press ON the band). Hunter, `cards`, with
// the ruled example made first by a press (Harrier posted out of 149 on 16 Jul 27, the chip left as it opens).
import * as L from './f-lib.mjs'
import { cutRow, pressCut, rowBox, bandFoot, closeOpen } from './f-slide.mjs'
import { postOut, sgToday } from './f-post.mjs'
const { say, J } = L
say('f-s5 v2')
const s = await L.open('cards')
const P = s.page
const res = []
try {
  await L.signIn(s, 'ad2'); await L.users(s); await L.assertWhole(s)
  // the ruled example, by a press: Hunter (Plan of 149) picks 149, the Leave War's one-day sheet, Overseas left lit
  await L.pick(s, 149)
  const post = await postOut(s, 'Harrier', 'overseas', '2027-07-16', sgToday())
  say('ruled example', J(post))
  await L.pick(s, 142); await L.go(s, 'admin'); await L.users(s)
  // open the folds the lists live in: "View only" under From other squadrons, and 149's and 150's folds
  for (const re of ['^[▸▾]\\s*149\\b', '^[▸▾]\\s*150\\b']) {
    const st = await P.evaluate(re => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp(re).test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-fw', 'fold'); return b.getAttribute('aria-expanded') }, re)
    if (st === 'false') await L.bringAndPress(s, '[data-fw="fold"]', 600)
    await P.evaluate(() => document.querySelector('[data-fw="fold"]')?.removeAttribute('data-fw'))
  }
  if (await P.evaluate(() => /▸/.test(document.getElementById('accViewToggle')?.textContent || ''))) await L.bringAndPress(s, '#accViewToggle', 600)
  say('map', L.compact(await L.map(s)))
  const lists = [['People', 'Outlaw'], ['Outgoing (first row: F89)', 'Cinch'], ['Incoming', 'Basher'], ['From other squadrons (View only)', 'Kestrel'], ['149 fold · People', 'Merlin'], ['149 fold · Outgoing', 'Harrier'], ['149 fold · Incoming', 'Heron'], ['150 fold', 'Mako']]
  for (const [list, cs] of lists) {
    await closeOpen(s)
    // v2: rows near the page's end cannot reach the band; for those, Mako's short row (the last) is opened first so the
    // page runs longer, and the press then also closes it (one row open at a time) - named in the row's notes
    let longer = false
    if (['Harrier', 'Heron'].includes(cs)) { const m = await L.rowSel(s, 'Mako'); if (m) { await L.bringAndPress(s, m, 600); longer = true } }
    const c = await cutRow(s, cs)
    if (!c) { res.push({ list, cs, missing: true }); say('  no row', cs); continue }
    const tag = cs.toLowerCase()
    const b0 = await bandFoot(s)
    await L.shot(s, `F82-${tag}-1-cut`, { x: 580, y: 0, w: 640, h: Math.min(730, c.row.bottom + 60) })
    const r = await pressCut(s, cs)
    r.longer = longer; r.cutReached = !c.approx
    await L.shot(s, `F82-${tag}-2-opened`, { x: 580, y: 0, w: 640, h: 420 })
    const lit = await L.lit(s)
    res.push({ list, cs, cut: { foot: b0, top: c.row.top, approx: !!c.approx }, ...r, litAfter: lit })
    say(`  ${list} ${cs}:`, J({ cut: c.row.top, foot: b0, after: r.after, nameClear: r.nameClear, gap: r.gap, nY: r.nY, ySeq: r.ySeq, lits: r.lits, whites: r.whites }))
  }
  await closeOpen(s)
  L.row('F82 PC + A27 (every list on Users)', res.every(r => r.missing || (r.after?.open && r.nameClear && r.gap <= 12)) ? 'PASS' : 'FAIL', res.map(r => ({ list: r.list, cs: r.cs, missing: r.missing, cutTop: r.cut?.top, foot: r.foot, nameTop: r.after?.nameTop, gap: r.gap, open: r.after?.open, short: r.after?.short, moved: r.y0 != null ? Math.round(r.y1 - r.y0) : null, nY: r.nY, ySeq: r.ySeq, cutReached: r.cutReached, longer: r.longer })), res.filter(r => !r.missing).flatMap(r => [`F82-${r.cs.toLowerCase()}-1-cut.png`, `F82-${r.cs.toLowerCase()}-2-opened.png`]))
  const cinch = res.find(r => r.cs === 'Cinch')
  L.row('F89 (first Outgoing row: the lit jump, no white)', cinch && cinch.litAfter?.join() === 'outgoing' && !(cinch.whites || []).some(Boolean) ? 'PASS' : 'FAIL', { litAfter: cinch?.litAfter, lits: cinch?.lits, whites: cinch?.whites }, ['F82-cinch-2-opened.png'])
  // F84: a row fully in view - opening moves nothing; the last row of the page, half under the band at the page's end
  await L.toTop(s)
  const y0 = await P.evaluate(() => scrollY)
  const rb = await rowBox(s, 'Anvil')
  await L.pressAt(s, { x: rb.tap.x, y: rb.tap.y, w: rb.tap.w, h: rb.tap.h }, 0); await L.settle(s); await L.sleep(400)
  const f84a = { y0, y1: await P.evaluate(() => scrollY), open: (await rowBox(s, 'Anvil')).open }
  await L.shot(s, 'F84-1-anvil-in-view-opened')
  await closeOpen(s)
  // the row cut by the SCREEN's foot: opened, where its Save stands
  await L.toTop(s)
  const low = await P.evaluate(() => { const rows = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => { const b = r.getBoundingClientRect(); return b.height > 1 && b.top < innerHeight && b.bottom > innerHeight }); return rows[0]?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || null })
  let f84b = null
  if (low) {
    const lb = await rowBox(s, low); const yb = await P.evaluate(() => scrollY)
    await P.mouse.click(lb.tap.x + 100, (lb.tap.y + 728) / 2); await L.settle(s); await L.sleep(400)
    const save = await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => b.getBoundingClientRect().width > 1 && /^Save/.test(b.textContent.trim())); if (!b) return null; const r = b.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight } })
    f84b = { low, yBefore: yb, yAfter: await P.evaluate(() => scrollY), save }
    await L.shot(s, 'F84-2-row-cut-by-screen-foot-opened')
    await closeOpen(s)
  }
  // the last row: on the page's end, the last row of the last open list (Mako in 150's fold) half under the band
  await L.toFoot(s)
  const last = await P.evaluate(() => { const rows = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1); const r = rows.at(-1); return r?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || null })
  const lc = await cutRow(s, last)
  const atEnd = await P.evaluate(() => [Math.round(scrollY), Math.round(document.scrollingElement.scrollHeight - innerHeight)])
  let f84c = { last, reachable: lc && !lc.approx, atEnd }
  if (lc && !lc.approx) { const r = await pressCut(s, last); f84c = { ...f84c, after: r.after, nameClear: r.nameClear, gap: r.gap }; await L.shot(s, 'F84-3-last-row-opened') }
  await closeOpen(s)
  say('F84', J({ f84a, f84b, f84c }))
  L.row('F84', f84a.y0 === f84a.y1 && f84a.open ? 'PASS' : 'FAIL', { inView: f84a, cutByScreenFoot: f84b, lastRow: f84c }, ['F84-1-anvil-in-view-opened.png', 'F84-2-row-cut-by-screen-foot-opened.png', 'F84-3-last-row-opened.png'])
  // F85: a press on the band itself where a row lies under it opens nothing; 2 px below the band's foot opens and slides
  await L.toTop(s)
  const c85 = await cutRow(s, 'Raven', 30) || await cutRow(s, 'Outlaw', 30)
  const who85 = (await rowBox(s, 'Raven')) ? 'Raven' : 'Outlaw'
  const foot = await bandFoot(s), rb85 = await rowBox(s, who85)
  const onBand = { x: rb85.tap.x + 100, y: foot - 6 }
  const hit = await P.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.id || e.className || e.tagName).toString().slice(0, 60) : null }, [onBand.x, onBand.y])
  const yb = await P.evaluate(() => scrollY)
  await P.mouse.click(onBand.x, onBand.y); await L.sleep(700)
  const r1 = { hit, opened: (await rowBox(s, who85)).open, y: [yb, await P.evaluate(() => scrollY)] }
  await L.shot(s, 'F85-1-press-on-band')
  const r2 = await pressCut(s, who85, undefined, { dy: 2 })
  await L.shot(s, 'F85-2-press-2px-below-foot')
  say('F85', J({ cut: c85?.row?.top, foot, r1, r2: { after: r2.after, nameClear: r2.nameClear, gap: r2.gap } }))
  L.row('F85', !r1.opened && r2.after?.open && r2.nameClear ? 'PASS' : 'FAIL', { onBand: r1, below2px: { after: r2.after, nameClear: r2.nameClear, gap: r2.gap, pressed: r2.pressed } }, ['F85-1-press-on-band.png', 'F85-2-press-2px-below-foot.png'])
  await closeOpen(s)
  say('ERRS', J(s.errs))
} finally { await L.done(s); await L.closeAll() }
L.dump('f-s5-rows.json')
