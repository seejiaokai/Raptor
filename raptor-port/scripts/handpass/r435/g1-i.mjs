// g1-i v1 (walker G1) — G1-26 (midnight) and G1-38 (the plain-user round), one size per run
import * as G from './g1-lib.mjs'
const { sleep, say, press, shot, check, row, T } = G
console.log('g1-i v1'); const J = JSON.stringify
const sz = (process.argv.find(a => a.startsWith('--size=')) || '--size=d').slice(7)
const only = (process.argv.find(a => a.startsWith('--only=')) || '--only=').slice(7).split(',').filter(Boolean)
const want = k => !only.length || only.includes(k)
G.lot(`i-${sz}`, 'g1-i v1')
const N = x => `${sz}-${x}`
const mineOf = s => async () => (await G.recs(s, s.pid)).filter(r => r.date >= '2026-01-04').map(r => `${r.date} ${r.code}${r.half ? ' ' + r.half : ''} ${r.state}${r.remarks ? ' "' + r.remarks.slice(0, 12) + '"' : ''}`)
const q = s => s.page.evaluate(() => /Discard what you typed/.test(document.body.innerText))
const discard = async s => { if (await q(s)) { await s.page.evaluate(() => [...document.querySelectorAll('button')].find(b => /^Discard/.test(b.textContent.trim()))?.click()); await sleep(600) } }

/* ============ G1-26: midnight with the window open on today's refused bid ============ */
if (want('midnight')) {
  const p = await G.profile({ size: G.SIZES[sz], clock: new Date('2026-01-05T23:49:00+08:00') })
  const s = await G.win(p); s.key = sz
  const TODAY = '2026-01-05'
  await G.signIn(s, 'us'); await G.goTo(s, 'leavewar'); await sleep(1800); s.pid = await G.gridPid(s, 'Ranger')
  await press(s, T('month-JAN'), null, 700)
  await G.tapCell(s, s.pid, TODAY, N('mid-open')); await sleep(300)
  if (await G.shown(s, T('bid-picker'))) { await G.bid(s, 'LL', N('mid-bid'), 1200) }
  say('  cell today:', await G.cell0?.(s) ?? '')
  await G.signOut(s); await G.signIn(s, 'ad'); await G.goTo(s, 'leavewar'); await sleep(1800); await press(s, T('month-JAN'), null, 700)
  await G.tapCell(s, s.pid, TODAY, N('mid-s')); if (await G.shown(s, T('decide-refuse'))) await press(s, T('decide-refuse'), N('mid-refuse'), 900); await G.closeWin(s)
  await G.signOut(s); await G.signIn(s, 'us'); await G.goTo(s, 'leavewar'); await sleep(1800); await press(s, T('month-JAN'), null, 700)
  await G.tapCell(s, s.pid, TODAY, N('mid-r'))
  const up = await G.shown(s, T('bid-picker')); const w0 = up ? await G.snap(s) : null
  await shot(s, N('G1-26-before'))
  const now0 = await s.page.evaluate(() => new Date().toString())
  say('  page time', now0)
  /* cross midnight: let the clock run past it (fast-forward the remaining minutes) */
  await p.ctx.clock.fastForward(12 * 60 * 1000); await sleep(2500)
  const now1 = await s.page.evaluate(() => new Date().toString())
  const up1 = await G.shown(s, T('bid-picker')); const w1 = up1 ? await G.snap(s) : null
  await shot(s, N('G1-26-after'))
  const before = await mineOf(s)()
  let tapRes = null
  if (up1 && w1 && w1.LL) { await G.bid(s, 'OL', N('mid-tap'), 1200); tapRes = (await mineOf(s)()) }
  row(N('G1-26 midnight: window open on today\'s refused bid; for a member the day becomes past'), 'RECORD', { windowBefore: up ? { note: w0 && w0.note, hasLeaveButtons: !!(w0 && w0.LL) } : 'window not up', timeBefore: now0, timeAfter: now1, windowAfter: up1 ? { note: w1 && w1.note, hasLeaveButtons: !!(w1 && w1.LL), text: w1 && w1.text.slice(0, 200) } : 'window gone', tapPlacedAnything: tapRes && JSON.stringify(tapRes) !== JSON.stringify(before), recsAfterTap: tapRes })
  await p.ctx.close()
}

/* ============ G1-38: the plain-user round ============ */
if (want('plain')) {
  const s = await G.mk(sz)
  await G.signInWar(s, 'us')
  const mine = mineOf(s)
  await G.place(s, 10, { remark: 'Wedding', files: ['a1'], tag: N('pu-w10') })
  await G.place(s, 16, { tag: N('pu-w16') })               // stays waiting
  await G.swapTo(s, 'ad'); await G.refuse(s, 10, N('pu-s10')); await G.swapTo(s, 'us')
  const log = []
  /* R: refused day, read the note, bid OL, open again, Undo, Redo */
  await G.openDay(s, 10, N('pu-r-open')); const w = await G.snap(s); await G.proveOnScreen(s, N('pu'))
  await G.bid(s, 'OL', N('pu-r-OL'), 1300)
  await G.openDay(s, 10, N('pu-r-reopen')); const w2 = await G.snap(s); await G.closeWin(s)
  await press(s, '#undoBtn', N('pu-undo'), 1200); const c1 = await G.cell(s, 10)
  await press(s, '#redoBtn', N('pu-redo'), 1200); const c2 = await G.cell(s, 10)
  await press(s, '#undoBtn', N('pu-undo2'), 1200); const c3 = await G.cell(s, 10)
  row(N('G1-38a R: refused day note, OL, reopen, Undo, Redo'), 'RECORD', { note: w && w.note, afterOLReopen: { cell: 'OL expected', windowNote: w2 && w2.note, placed: w2 && w2.placed }, cellAfterUndo: c1, cellAfterRedo: c2, cellAfterUndo2: c3 })
  /* waiting day: type, close by X, Escape and a tap outside */
  for (const how of ['x', 'esc', 'out']) {
    await G.openDay(s, 16, N(`pu-wait-${how}`)); await G.setRemarks(s, 'typed ' + how)
    if (how === 'x') await press(s, T('bid-cancel'), N('pu-wait-x-press'), 800); else if (how === 'esc') { await s.page.keyboard.press('Escape'); await sleep(800) } else { if (s.phone) await s.page.touchscreen.tap(201, 120); else await s.page.mouse.click(700, 125); await sleep(800) }
    const asked = await q(s); const up = await G.shown(s, T('bid-picker')); await shot(s, N(`G1-38-wait-${how}`)); await discard(s)
    log.push({ how, asked, windowStillUp: up, saved: (await mine()).filter(x => /02-16/.test(x)) }); if (up) await G.closeWin(s); await discard(s)
  }
  row(N('G1-38b R: a waiting day, remark typed, closed by ✕ / Escape / tap outside'), 'RECORD', { log })
  /* S: drags a block, places, Undo (desktop) */
  await G.swapTo(s, 'ad')
  if (sz === 'd') {
    await press(s, T('month-FEB'), null, 500)
    const a = await G.boxOf(s, `[data-testid="cell-${s.pid}-${G.iso(19)}"]`), b = await G.boxOf(s, `[data-testid="cell-${s.pid}-${G.iso(20)}"]`)
    if (a && b) { const p = s.page; await p.mouse.move(a.x + a.w / 2, a.y + a.h / 2); await p.mouse.down(); for (let i = 1; i <= 6; i++) { await p.mouse.move(a.x + a.w / 2 + (b.x - a.x) * i / 6, a.y + a.h / 2); await sleep(60) } await p.mouse.up(); await sleep(900); await shot(s, N('pu-s-drag')) }
    if (await G.shown(s, T('bid-LL'))) { await G.bid(s, 'LL', N('pu-s-place'), 1300); await G.closeWin(s); await press(s, '#undoBtn', N('pu-s-undo'), 1200) }
    row(N('G1-38c S: drags a block, places, Undo'), 'RECORD', { cellsAfterUndo: [await G.cell(s, 19), await G.cell(s, 20)], dragWindowUp: !!(a && b) })
  } else row(N('G1-38c S: drags a block (phone)'), 'NOT WALKED', { why: 'a finger drag-select is not driven by the test browser\'s WebKit touches (walk-scripts.md §4); the desktop size walks it' })
  /* the other surfaces: Approvals, My leave, person window, bell, Inputs, schedule, another period */
  const seen = {}
  const txt = sel => s.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 1); return e ? e.innerText.replace(/\s+/g, ' ').slice(0, 500) : null }, sel)
  if (await G.shown(s, T('lw-tab-approvals'))) { await press(s, T('lw-tab-approvals'), N('pu-approvals'), 1200); seen.approvals = await txt('#page-leavewar'); await shot(s, N('G1-38-approvals')); await press(s, T('lw-tab-grid'), null, 800) }
  await press(s, T('my-leave'), N('pu-myleave'), 900); await shot(s, N('G1-38-myleave')); seen.myLeave = (await txt('[data-testid^="my-leave"]')); await s.page.keyboard.press('Escape'); await sleep(400)
  await press(s, `[data-testid="person-${s.pid}"]`, N('pu-person'), 900); await shot(s, N('G1-38-person')); await s.page.keyboard.press('Escape'); await sleep(400)
  await G.swapTo(s, 'us')
  await G.bellOpen(s); const b = await G.bellRead(s); await shot(s, N('G1-38-bell')); seen.bellR = b && b.lines.map(l => l.words).slice(0, 6); await G.bellClose(s)
  await G.goTo(s, 'inputs'); await sleep(1500); await shot(s, N('G1-38-inputs')); seen.inputsHasWeek = await s.page.evaluate(() => document.body.innerText.length)
  await G.goTo(s, 'viewsched'); await sleep(1500); await shot(s, N('G1-38-schedule'))
  await G.goTo(s, 'leavewar'); await sleep(1500)
  if (await G.shown(s, T('war-picker'))) { await press(s, T('war-picker'), N('pu-period'), 800); await shot(s, N('G1-38-period')); await s.page.keyboard.press('Escape') }
  row(N('G1-38d the other surfaces after the round (Approvals, My leave, person window, bell, Inputs, schedule, another period): texts and pictures'), 'RECORD', seen)
}
await G.finish()
