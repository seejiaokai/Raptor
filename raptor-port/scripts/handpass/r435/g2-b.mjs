// g2-b v1 (walker G2, chat 435) — rows G2-06 .. G2-12
import * as G from './g2-lib.mjs'
const { sleep, say, shot, check, row } = G
console.log('g2-b v1')
const phone = process.argv.includes('--phone')
const d = phone ? 'p' : 'd'
const SIZE = phone ? G.PHONE : G.DESK14
G.lot(`b-${d}`, 'g2-b v1')
const noteNow = async s => (await G.apprNote(s)).find(n => n.id === 'appr-note')
const decideFirst = async (s, which = 'a', name = null) => { const ls = await G.lines(s); await G.tap(s, ls[0][which], name, 0); return ls[0] }
const inView = async (s, box) => { const [w, h] = await G.vp(s); return box && box.y >= 0 && box.y + box.h <= h && box.x >= 0 && box.x + box.w <= w }
const overlap = (a, b) => a && b && !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y)
const winY = s => s.page.evaluate(() => Math.round(scrollY))

/* ---- G2-06 the last line at the foot */
{
  const s = await G.start(SIZE)
  await G.scrollTo(s, 'foot'); await sleep(400)
  const w0 = await winY(s); let ls = await G.lines(s); const n0 = ls.length; const last = ls[n0 - 1]
  const [cx, cy] = G.center(last.a)
  await G.pressAt(s, cx, cy); await sleep(90); await G.pressAt(s, cx, cy)
  await sleep(900)
  const c1 = await G.counts(s); const sc1 = await G.scrollTo(s, 'foot'); await sleep(300)
  ls = await G.lines(s); const nt = await noteNow(s); const newLast = ls[ls.length - 1]
  const hit = newLast && await G.atPoint(s, ...G.center(newLast.a))
  const [vw, vh] = await G.vp(s)
  check(`${d}-G2-06 decide the last line, tap the same spot at once: one decision only`, c1.nlines === n0 - 1, { n0, c1, last: last.dates })
  check(`${d}-G2-06 the note never hides the new last line's button`, newLast && nt && newLast.a.y + newLast.a.h <= nt.y && /appr-approve/.test(hit || ''), { newLastBox: newLast && newLast.a, noteTop: nt && nt.y, hit })
  row(`${d}-G2-06 the page behind`, 'RECORD', { winYBefore: w0, winYAfter: await winY(s), list: sc1 })
  await shot(s, `${d}-06-foot`)
  await sleep(700)
  ls = await G.lines(s); const sl = ls[ls.length - 2]
  const cc = await G.counts(s); await G.tap(s, sl.a, `${d}-06-second-last`, 900); const cc2 = await G.counts(s)
  check(`${d}-G2-06 then decide the second-last line`, cc2.nlines === cc.nlines - 1, { cc, cc2 })
  const nt2 = await noteNow(s); const ls3 = await G.lines(s); const l3 = ls3[ls3.length - 1]
  row(`${d}-G2-06 note over the foot after the second-last`, 'RECORD', { noteTop: nt2 && nt2.y, lastBottom: l3 && l3.top + l3.h, lastButtonBottom: l3 && l3.a.y + l3.a.h })
}

/* ---- G2-07 a blocked press and its red reason */
row(`${d}-G2-07 a line whose Approve is refused (blocked press, red reason, guards, Back)`, 'NOT WALKED', { why: 'no control made one: tried an OD posting and a CSE posting on the day of a waiting LL, and a medical (ATT B, no document) on the day of a waiting LL — Approve succeeded each time; Upchit filing refused ("already closed"); HL replaced the bid. Carried by plan §8 cases 7 and 17 tests.' })
/* ---- G2-08 the note's Undo */
{
  const s = await G.start(SIZE)
  const N = (await G.counts(s)).nlines
  /* (a) Undo inside 0.6 s */
  let first = await decideFirst(s); await sleep(200)
  let u = (await G.apprNote(s)).find(n => n.id === 'appr-note-undo')
  await G.tap(s, u, null, 0); await sleep(500)
  let c = await G.counts(s); const ntA = await noteNow(s)
  check(`${d}-G2-08 Undo tapped 0.2 s after the decision does nothing`, c.nlines === N - 1 && ntA && /^Approved/.test(ntA.text), { N, c, note: ntA && ntA.text })
  /* (b) hold begun inside the guard, released after it */
  await sleep(900)
  first = await decideFirst(s); await sleep(150)
  u = (await G.apprNote(s)).find(n => n.id === 'appr-note-undo')
  const [ux, uy] = G.center(u)
  if (!phone) { await s.page.mouse.move(ux, uy); await s.page.mouse.down(); await sleep(800); await s.page.mouse.up() } else { await sleep(800); say('  phone (WebKit): a held finger cannot be scripted; the hold is replaced by waiting') }
  await sleep(400)
  c = await G.counts(s); const ntB = await noteNow(s)
  check(`${d}-G2-08 a hold started inside the guard and lifted after it does nothing (phone: not held, see log)`, c.nlines === N - 2 && ntB && /^Approved/.test(ntB.text), { N, c, note: ntB && ntB.text })
  /* (c) tap after the guard */
  await sleep(300)
  const before = await G.lines(s)
  u = (await G.apprNote(s)).find(n => n.id === 'appr-note-undo')
  await G.tap(s, u, `${d}-08-undo`, 900)
  c = await G.counts(s); const after = await G.lines(s); const ntC = await s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return null; const r = t.getBoundingClientRect(); return r.width > 1 ? { text: t.textContent.trim(), x: r.left, y: r.top, w: r.width, h: r.height } : null })
  const back = after.filter(l => !before.some(b => b.dates === l.dates && b.id === l.id))
  const lb = back[0]
  const inV = lb ? await inView(s, { x: 0, y: lb.top, w: 1, h: lb.h }) : false
  check(`${d}-G2-08 Undo after the guard restores exactly one request, outlined and in view, note says Undid`, c.nlines === N - 1 && back.length === 1 && lb.outlined && inV && ntC && /^Undid/.test(ntC.text), { N, c, restored: back.map(l => l.dates), outlined: lb && lb.outlined, inView: inV, note: ntC && ntC.text, noteOverRestored: lb && ntC ? overlap({ x: 0, y: lb.top, w: 9999, h: lb.h }, ntC) : null })
  if (lb && ntC) check(`${d}-G2-08 "Undid" never covers the restored line`, !overlap({ x: 0, y: lb.top, w: 9999, h: lb.h }, ntC), { lineY: [lb.top, lb.top + lb.h], noteY: [ntC.y, ntC.y + ntC.h] })
  /* (d) double tap on the note Undo */
  await sleep(900)
  const c0 = await G.counts(s); await decideFirst(s); await sleep(800)
  u = (await G.apprNote(s)).find(n => n.id === 'appr-note-undo')
  await G.dbl(s, u, 70); await sleep(900)
  const c2 = await G.counts(s); const ntD = await noteNow(s)
  check(`${d}-G2-08 a double tap on the note's Undo takes back one and decides nothing`, c2.nlines === c0.nlines, { c0, c2, note: ntD && ntD.text })
  await shot(s, `${d}-08-end`)
}

/* ---- G2-09 two decisions, two Undo buttons */
{
  const s = await G.start(SIZE)
  const N = (await G.counts(s)).nlines
  const l0 = await G.lines(s); const A = l0[0].dates, B = l0[1].dates
  await decideFirst(s); await sleep(800)
  const ls = await G.lines(s); await G.tap(s, ls[0].a, null, 0); await sleep(500)
  const nt = await noteNow(s); let c = await G.counts(s)
  check(`${d}-G2-09 one note, B's, after A then B`, c.nlines === N - 2 && nt && nt.text.includes((await Promise.resolve(B)).replace(/ ›$/, '').split(',')[0].replace(/^\w{3} /, '')), { note: nt && nt.text, A, B, c })
  await sleep(700)
  const u = (await G.apprNote(s)).find(n => n.id === 'appr-note-undo'); await G.tap(s, u, `${d}-09-noteUndo`, 800)
  c = await G.counts(s); let after = await G.lines(s)
  check(`${d}-G2-09 the note's Undo restores B only`, c.nlines === N - 1 && after.some(l => l.dates === B) && !after.some(l => l.dates === A), { c, dates: after.map(l => l.dates) })
  const ub = await G.pressAt; await G.press(s, phone ? '#undoBtn' : '#undoBtn', `${d}-09-topUndo`, 900)
  c = await G.counts(s); after = await G.lines(s)
  check(`${d}-G2-09 the top bar's Undo then restores A (no third step)`, c.nlines === N && after.some(l => l.dates === A), { c, dates: after.map(l => l.dates) })
  const ud = await G.undoTitle(s); say('  top Undo after', ud)
  row(`${d}-G2-09 top bar Undo state after A and B are back`, 'RECORD', ud)
  /* the stale press: down on A's note Undo, decide B by the keyboard, then up */
  if (!phone) {
    await sleep(900)
    await decideFirst(s); await sleep(800)
    let u2 = (await G.apprNote(s)).find(n => n.id === 'appr-note-undo'); const [ux, uy] = G.center(u2)
    await s.page.locator('[data-testid^="appr-line-"] >> nth=0').locator(G.sel('appr-approve')).focus()
    const c0 = await G.counts(s)
    await s.page.mouse.move(ux, uy); await s.page.mouse.down()
    await s.page.keyboard.press('Enter'); await sleep(300)
    const cMid = await G.counts(s)
    await s.page.mouse.up(); await sleep(600)
    c = await G.counts(s); const ntS = await noteNow(s)
    if (cMid.nlines !== c0.nlines - 1) row(`${d}-G2-09 stale press: B was not decided by Enter while the mouse was down`, 'NOT WALKED', { c0, cMid, c })
    else check(`${d}-G2-09 a press begun on A's note Undo, finished after B's note replaced it, does nothing`, c.nlines === c0.nlines - 1 && ntS && /^Approved/.test(ntS.text), { c0, c, note: ntS && ntS.text })
  } else row(`${d}-G2-09 stale press`, 'NOT WALKED', { why: 'WebKit touch cannot hold one finger while a second decides; the desktop run used mouse-down + keyboard Enter' })
  row(`${d}-G2-09 note Undo started, top-bar Undo finished first (and the reverse)`, 'NOT WALKED', { why: 'one mouse/finger cannot be down on two controls at once; no scripted way to hold one and press the other' })
  /* scroll and ignored presses do not extend the 6 s */
  await sleep(7000)
  await decideFirst(s); const t0 = Date.now(); await sleep(2500)
  await G.scrollTo(s, 60); await sleep(100); const lsx = await G.lines(s)
  await G.pressAt(s, 5, 400); await sleep(100)
  let gone = null
  for (let i = 0; i < 60; i++) { await sleep(150); if (!(await noteNow(s))) { gone = Date.now() - t0; break } }
  row(`${d}-G2-09 note closes about 6 s after the decision though scrolled (2.5 s) and an ignored press (2.6 s)`, gone && gone > 5400 && gone < 7000 ? 'PASS' : 'FAIL', { goneAfterMs: gone })
}

/* ---- G2-10 another step in between */
{
  const s = await G.start(SIZE)
  const N = (await G.counts(s)).nlines
  const l0 = await G.lines(s); await decideFirst(s); await sleep(900)
  /* an unrelated allowed edit on the grid and its take-back */
  await G.openGrid(s)
  const pid = await G.gridPid(s, 'Cinch')
  await G.press(s, G.sel('month-APR'), null, 900)
  await G.tapCell(s, pid, '2026-04-08', null)
  await G.press(s, G.sel('bid-LL'), null, 1000)
  if (await G.shown(s, G.sel('bid-cancel'))) await G.press(s, G.sel('bid-cancel'), null, 500)
  const c1 = await G.cellText(s, pid, '2026-04-08')
  await G.press(s, '#undoBtn', null, 900)
  const c2 = await G.cellText(s, pid, '2026-04-08')
  row(`${d}-G2-10 an unrelated edit on the grid (Cinch 8 Apr) and its Undo`, 'RECORD', { placed: c1, afterUndo: c2 })
  await G.openAppr(s, `${d}-10-back`)
  const nt = await noteNow(s); const c = await G.counts(s)
  row(`${d}-G2-10 back on Approvals: the old note, and its list`, 'RECORD', { note: nt && nt.text, c, N })
  const ud = await G.undoTitle(s); row(`${d}-G2-10 the top bar Undo now offers`, 'RECORD', ud)
  row(`${d}-G2-10 an edit between decision and Undo on the same page`, 'NOT WALKED', { why: 'no Approvals-page control makes an unrelated edit while the note stands; the closest route (a grid edit) retires the note by leaving the page' })
}

/* ---- G2-11 OIL Earn */
row(`${d}-G2-11 OIL Earn kept on at Approvals`, 'NOT WALKED', { why: 'OIL Earn is a mode of the schedule board; no route was found from Approvals; carried by m4list.test.tsx "12 OIL Earn armed at the boundary, %s Undo"' })

/* ---- G2-12 how the note leaves */
{
  let s = await G.start(SIZE)
  const surface = async (nm) => { const nt = await noteNow(s); const lsx = await G.lines(s); const last = lsx[lsx.length - 1]; return { nm, note: nt && nt.text, under: nt ? await G.atPoint(s, nt.x + nt.w / 2, nt.y + nt.h / 2) : null } }
  const ensure = async () => {
    if (!(await G.shown(s, G.sel('approvals-page')))) await G.openAppr(s)
    const el = await s.page.evaluate(() => document.querySelector('[data-testid="appr-elsewhere"]')?.textContent || '')
    if (/in JAN - DEC 26/.test(el)) { await G.press(s, G.sel('appr-elsewhere'), null, 800) }
    await G.press(s, G.sel('appr-all'), null, 500)
    await G.scrollTo(s, 0); await sleep(200)
  }
  const trial = async (nm, act, expectGone, gap = 800) => {
    await ensure()
    let c = await G.counts(s); if (c.nlines < 3) { row(`${d}-G2-12 ${nm}`, 'NOT WALKED', { why: 'list used up' }); return }
    await decideFirst(s); await sleep(gap)
    const before = await noteNow(s)
    const under0 = before ? await G.atPoint(s, before.x + before.w / 2, before.y + before.h / 2) : null
    await act()
    await sleep(500)
    const after = await noteNow(s)
    const verdict = expectGone === null ? 'RECORD' : ((expectGone ? !after : !!after) ? 'PASS' : 'FAIL')
    row(`${d}-G2-12 ${nm}`, verdict, { noteBefore: before && before.text, underNoteBefore: under0, noteAfter: after && after.text, page: await s.page.evaluate(() => window.CURPAGE) })
    await shot(s, `${d}-12-${nm.replace(/\W+/g, '').slice(0, 20)}`)
  }
  await trial('wait 6 s', async () => { await sleep(6000) }, true)
  await trial('tap a chip (Feb)', async () => { await G.press(s, G.sel('appr-m-2026-02'), null, 0) }, true)
  await trial('scroll', async () => { await G.scrollTo(s, 40) }, false)
  await trial('an ignored tap on a guarded line (inside 0.6 s)', async () => { const ls = await G.lines(s); await G.tap(s, ls[0].a, null, 0) }, null, 150)
  await trial('tap All chip', async () => { await G.press(s, G.sel('appr-all'), null, 0) }, null)
  await trial('period link (+n pending in JAN - DEC 27)', async () => { await G.press(s, G.sel('appr-elsewhere'), null, 600) }, true)
  await ensure(); await G.press(s, G.sel('war-picker'), null, 600)
  row(`${d}-G2-12 period control opened`, 'RECORD', { buttons: await s.page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => /JAN - DEC 2[67]/.test(e.textContent) && e.children.length === 0 && e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()).slice(0, 8) ) })
  await s.page.keyboard.press('Escape'); await sleep(300)
  await trial('tap a line\'s dates (the grid goes behind)', async () => { const ls = await G.lines(s); await G.tap(s, ls[0].d, null, 900) }, true)
  await trial('open the bell', async () => { await G.bellOpen(s, null) }, null)
  await G.bellClose(s)
  await trial('open Pick dates', async () => { await G.press(s, G.sel('appr-pick'), null, 700) }, null)
  await s.page.keyboard.press('Escape'); await sleep(300)
  if (phone) { await trial('open the phone menu', async () => { await G.press(s, '#burger', null, 700) }, null); await s.page.keyboard.press('Escape'); await sleep(300) }
  s = await G.start(SIZE)
  await trial('open My leave', async () => { await G.press(s, G.sel('my-leave'), null, 800) }, null)
  await s.page.keyboard.press('Escape'); await sleep(300)
  await trial('open the OIL tracker', async () => { await G.press(s, G.sel('oil-tracker'), null, 800) }, null)
  await G.openAppr(s)
  row(`${d}-G2-12 person window from a puck, passing note ordering, slim bar's place`, 'NOT WALKED', { why: 'an Approvals line has no puck; a passing note arrival is not drivable from here without another page' })
}
await G.finish()
