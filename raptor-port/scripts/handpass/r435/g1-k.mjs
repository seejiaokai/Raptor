// g1-k v1 (walker G1) — G1-09 (several people) and G1-10 (the drag window on a refused day), each case from its own clean world; desktop only
import * as G from './g1-lib.mjs'
const { sleep, say, press, shot, check, row, T } = G
console.log('g1-k v1'); const J = JSON.stringify
G.lot('k-d', 'g1-k v1')
const N = x => `d-${x}`
const selText = s => s.page.evaluate(() => { const r = document.querySelector('[data-testid="select-sheet"]'); return r ? r.innerText.replace(/\s+/g, ' ').slice(0, 900) : null })
const sel = (s, id) => G.shown(s, T(id))
async function drag(s, pid1, pid2, d1, d2, tag) {
  await press(s, T('month-FEB'), null, 500)
  const a = await G.boxOf(s, `[data-testid="cell-${pid1}-${G.iso(d1)}"]`), b = await G.boxOf(s, `[data-testid="cell-${pid2}-${G.iso(d2)}"]`)
  if (!a || !b) { say('  drag: cell not drawn'); return false }
  const p = s.page
  await p.mouse.move(a.x + a.w / 2, a.y + a.h / 2); await p.mouse.down()
  for (let i = 1; i <= 8; i++) { await p.mouse.move(a.x + a.w / 2 + (b.x - a.x) * i / 8, a.y + a.h / 2 + (b.y - a.y) * i / 8); await sleep(60) }
  await sleep(150); await p.mouse.up(); await sleep(900); await shot(s, N(tag))
  return G.shown(s, T('select-sheet'))
}
const selRem = async (s, t) => { const e = s.page.locator(T('sel-remarks')).filter({ visible: true }).first(); await e.fill(t); await sleep(200); await e.blur().catch(() => {}); await sleep(250) }
const recsR = s => G.recs(s, s.pid).then(a => a.filter(r => r.date >= '2026-02-08' && r.date < '2026-02-25').map(r => `${r.date} ${r.code}${r.half ? ' ' + r.half : ''} ${r.state}${r.remarks ? ' "' + r.remarks.slice(0, 10) + '"' : ''} docs${(r.docIds || []).length}`))
/* a fresh F3 world: R refused 16-18 Feb (Wedding + file 1), R refused whole 10 Feb, R refused halves 19 Feb; returns the session as S */
async function world(tag) {
  const s = await G.mk('d')
  await G.signInWar(s, 'us')
  s.piston = await G.gridPid(s, 'Piston'); s.cinch = await G.gridPid(s, 'Cinch')
  await G.place(s, 10, { remark: 'Wedding', files: ['a1'], tag: N(tag + '-w10') })
  await G.openDay(s, 17, null); await G.setRemarks(s, 'Wedding'); await G.blurRemarks(s); await G.attach(s, 'a1'); await G.pickRange(s, 16, 18, null); await G.bid(s, 'LL', N(tag + '-f3'), 1300)
  await G.place(s, 23, { por: 'am', tag: null }); await G.place(s, 23, { por: 'pm', tag: null })
  await G.swapTo(s, 'ad')
  await G.refuse(s, 10, null); await G.openDay(s, 17, null); if (await G.shown(s, T('decide-refuse'))) await press(s, T('decide-refuse'), null, 1000); await G.closeWin(s)
  await G.refuse(s, 23, null)
  return s
}
/* ---------- G1-09 ---------- */
{
  const s = await world('g09'); const base = await recsR(s); say('  base', J(base))
  const cases = [['Piston + Ranger over Tue 10', [s.piston, s.pid], 10, 10], ['Cinch + Piston + Ranger over Tue 10 (three people)', [s.cinch, s.piston, s.pid], 10, 10]]
  for (const [lab, pids, d1, d2] of cases) {
    const ok = await drag(s, pids[0], pids[pids.length - 1], d1, d2, 'g09-drag')
    const t = ok ? await selText(s) : null; await shot(s, N('G1-09-' + pids.length))
    row(N(`G1-09 ${lab}: the window's words`), ok ? 'RECORD' : 'NOT WALKED', { text: t })
    if (ok) {
      const clUp = await sel(s, 'sel-CL')
      if (clUp) {
        await press(s, T('sel-CL'), N(`g09-CL1-${pids.length}`), 700); const t1 = await selText(s)
        await press(s, T('sel-CL'), N(`g09-CL2-${pids.length}`), 1300)
        row(N(`G1-09 ${lab}: CL twice (group below-zero line, second tap places)`), 'RECORD', { afterFirstTap: t1, windowUpAfterSecond: await G.shown(s, T('select-sheet')), recs: await recsR(s) })
        await press(s, '#undoBtn', null, 1300)
      }
      await G.closeWin(s); await G.settle(s)
    }
  }
  /* one man with two refused halves */
  { const ok = await drag(s, s.pid, s.pid, 23, 23, 'g09-halves'); const t = ok ? await selText(s) : null
    row(N('G1-09 one man with two refused halves: how he is listed (RECORD, D4120)'), ok ? 'RECORD' : 'NOT WALKED', { text: t, dayListUp: await G.dayListUp(s) }); await G.closeWin(s); await G.settle(s) }
  await s.p.ctx.close()
}
/* ---------- G1-10, each case in its own world ---------- */
async function case10(lab, steps) {
  const s = await world('g10' + lab); const base = await recsR(s)
  const ok = await drag(s, s.pid, s.pid, 17, 18, `g10${lab}-drag`)
  if (!ok) { row(N(`G1-10${lab}`), 'NOT WALKED', { why: 'drag window did not open' }); await s.p.ctx.close(); return }
  const w0 = await selText(s)
  const rem0 = await s.page.evaluate(() => (document.querySelector('[data-testid="sel-remarks"]') || {}).value)
  const out = await steps(s)
  return { s, base, w0, rem0, out }
}
{ /* (a) nothing typed, tap OL; Undo */
  const r = await case10('a', async s => { await press(s, T('sel-OL'), N('g10a-OL'), 1300); await G.closeWin(s); return { after: await recsR(s), cells: [await G.cell(s, 16), await G.cell(s, 17), await G.cell(s, 18)] } })
  if (r) { const { s } = r
    await G.openDay(s, 17, N('g10a-reopen')); const win = await G.snap(s); await shot(s, N('G1-10a-new-OL'), T('bid-picker')); await G.closeWin(s)
    await press(s, '#undoBtn', N('g10a-undo'), 1300); const after = await recsR(s)
    row(N('G1-10a drag Tue-Wed, nothing typed, tap OL: the new OL has no remark and no paperclip; the box was never pre-filled'), r.rem0 === '' && win && !win.remarks ? 'PASS' : 'FAIL', { remarksBoxAtOpen: r.rem0, afterTap: r.out, reopenedOL: win && { remarks: win.remarks, doc: win.doc, words: win.words, text: win.text.slice(0, 150) } })
    row(N('G1-10a one Undo brings the LL back with Wedding and its file'), J(after) === J(r.base) ? 'PASS' : 'FAIL', { base: r.base, after })
    await s.p.ctx.close() } }
{ /* (b) type Dentist, attach a 2nd file, X without placing */
  const r = await case10('b', async s => { await selRem(s, 'Dentist'); await G.attach(s, 'a2'); await press(s, T('sel-cancel'), N('g10b-x'), 900); const asked = await s.page.evaluate(() => /Discard what you typed/.test(document.body.innerText)); const up = await G.shown(s, T('select-sheet')); await shot(s, N('G1-10b-after-x')); return { asked, up, rec: await recsR(s), undo: await G.undoTitle(s) } })
  if (r) { row(N('G1-10b typed + file, ✕ without placing (RECORD both sides: A = refused days read Dentist; B = refused unchanged)'), 'RECORD', { base: r.base, ...r.out }); await G.settle(r.s); await r.s.p.ctx.close() } }
{ /* (c) type Dentist, tap OL */
  const r = await case10('c', async s => { await selRem(s, 'Dentist'); await press(s, T('sel-OL'), N('g10c-OL'), 1300); await G.closeWin(s); return { after: await recsR(s), cells: [await G.cell(s, 16), await G.cell(s, 17), await G.cell(s, 18)] } })
  if (r) { const { s } = r
    await G.openDay(s, 17, N('g10c-reopen')); const win = await G.snap(s); await shot(s, N('G1-10c-new-OL'), T('bid-picker')); await G.closeWin(s)
    const mon = r.out.after.filter(x => /02-16/.test(x))
    row(N('G1-10c typed Dentist, tap OL: the OL carries Dentist only; Mon 16 (outside the drag) unchanged'), win && win.remarks === 'Dentist' && !win.doc.match(/\d/) && mon.length === 1 && /refused "Wedding" docs1/.test(mon[0]) ? 'PASS' : 'FAIL', { cells: r.out.cells, mon, reopenedOL: win && { remarks: win.remarks, doc: win.doc, text: win.text.slice(0, 200) }, recs: r.out.after })
    await s.p.ctx.close() } }
{ /* (d) type Dentist, then Approve; then Move */
  const r = await case10('d', async s => { await selRem(s, 'Dentist'); await press(s, T('sel-approve'), N('g10d-approve'), 1200); const o1 = { after: await recsR(s), cells: [await G.cell(s, 16), await G.cell(s, 17), await G.cell(s, 18)], windowUp: await G.shown(s, T('select-sheet')) }; await shot(s, N('G1-10d-after-approve')); await G.closeWin(s); return o1 })
  if (r) { const { s } = r
    await G.openDay(s, 17, N('g10d-reopen')); const win = await G.snap(s); await shot(s, N('G1-10d-approved'), T('bid-picker')); await G.closeWin(s)
    row(N('G1-10d typed Dentist, then Approve on the dragged refused days (RECORD both sides)'), 'RECORD', { base: r.base, ...r.out, approvedLeaveWindowRemarks: win && win.remarks, text: win && win.text.slice(0, 200) })
    await s.p.ctx.close() } }
{ const r = await case10('e', async s => { await selRem(s, 'Dentist'); await press(s, T('sel-move'), N('g10e-move'), 1000); await shot(s, N('G1-10e-after-move')); return { up: await G.shown(s, T('select-sheet')), rec: await recsR(s), toast: await s.page.evaluate(() => (window.__a282notes || []).slice(-2)) } })
  if (r) { row(N('G1-10d2 typed Dentist, then Move (RECORD)'), 'RECORD', { base: r.base, ...r.out }); await G.settle(r.s); await r.s.p.ctx.close() } }
await G.finish()
