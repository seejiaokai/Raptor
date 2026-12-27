// g1-h v2 (walker G1) — G1-09 / G1-10 (drag windows, desktop only), G1-15 [2TAB], G1-26 (midnight), G1-38 (plain-user round); one size per run
import * as G from './g1-lib.mjs'
const { sleep, say, press, shot, check, row, T } = G
console.log('g1-h v2'); const J = JSON.stringify
const sz = (process.argv.find(a => a.startsWith('--size=')) || '--size=d').slice(7)
const only = (process.argv.find(a => a.startsWith('--only=')) || '--only=').slice(7).split(',').filter(Boolean)
const want = k => !only.length || only.includes(k)
G.lot(`h-${sz}`, 'g1-h v2')
const N = x => `${sz}-${x}`
const mineOf = s => async () => (await G.recs(s, null)).filter(r => ['bane', s.piston].includes(r.pid) && r.date >= '2026-02-04').map(r => `${r.pid === 'bane' ? 'R' : 'P'} ${r.date} ${r.code}${r.half ? ' ' + r.half : ''} ${r.state}${r.remarks ? ' "' + r.remarks.slice(0, 14) + '"' : ''} docs${(r.docIds || []).length}`)
const overlayText = s => s.page.evaluate(() => {
  const vis = e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
  const ids = [...document.querySelectorAll('[data-testid]')].filter(vis).map(e => e.dataset.testid).filter(t => /^(bid|sheet|drag|multi|sel)/.test(t) && !/^bid-(LL|OL|OIL|CCL|FCL|PL|EL|CL)/.test(t))
  const root = document.querySelector('[data-testid="bid-box"]') || document.querySelector('[data-testid="bid-picker"]')
  return { ids: ids.slice(0, 40), text: root ? root.innerText.replace(/\s+/g, ' ').slice(0, 700) : null }
})
const selRem = async t => { const e = G.T('sel-remarks'); await sPage().locator(e).filter({ visible: true }).first().fill(t); await sleep(200); await sPage().locator(e).blur().catch(() => {}); await sleep(250) }
let SP = null; const sPage = () => SP.page
async function drag(s, pid1, pid2, d1, d2, tag) {
  const a = await G.boxOf(s, `[data-testid="cell-${pid1}-${G.iso(d1)}"]`), b = await G.boxOf(s, `[data-testid="cell-${pid2}-${G.iso(d2)}"]`)
  if (!a || !b) { say('  drag: cell not drawn', pid1, pid2); return false }
  const p = s.page
  await p.mouse.move(a.x + a.w / 2, a.y + a.h / 2); await p.mouse.down()
  for (let i = 1; i <= 8; i++) { await p.mouse.move(a.x + a.w / 2 + (b.x - a.x) * i / 8, a.y + a.h / 2 + (b.y - a.y) * i / 8); await sleep(60) }
  await sleep(150); await p.mouse.up(); await sleep(900); await shot(s, N(tag))
  return true
}

/* ============ G1-09 and G1-10: drag windows (desktop only) ============ */
if (sz === 'd' && (want('drag'))) {
  const s = await G.mk('d')
  await G.signInWar(s, 'us')
  SP = s; s.piston = await G.gridPid(s, 'Piston'); say('  Piston id', s.piston, 'Cinch', await G.gridPid(s, 'Cinch'))
  const mine = mineOf(s)
  /* F: R refused whole Tue 10 (Wedding+file); F3 refused 16-18 for the drag-window rows */
  await G.place(s, 10, { remark: 'Wedding', files: ['a1'], tag: N('dr-w10') })
  await G.openDay(s, 17, N('dr-f3-open')); await G.setRemarks(s, 'Wedding'); await G.blurRemarks(s); await G.attach(s, 'a1')
  await G.pickRange(s, 16, 18, null); await G.bid(s, 'LL', N('dr-f3-bid'), 1300)
  await G.swapTo(s, 'ad')
  await G.refuse(s, 10, N('dr-s10')); await G.openDay(s, 17, N('dr-s17')); if (await G.shown(s, T('decide-refuse'))) await press(s, T('decide-refuse'), null, 1000); await G.closeWin(s)
  say('  base', J(await mine()))
  const base = await mine()
  /* G1-09 */
  await press(s, T('month-FEB'), null, 600)
  const pP = s.piston, pR = s.pid
  const ok = await drag(s, pP, pR, 10, 10, 'g09-drag')
  const o1 = await overlayText(s)
  row(N('G1-09 drag Piston + Ranger over Tue 10 (only Ranger refused): the window'), ok ? 'RECORD' : 'NOT WALKED', o1)
  const w1 = o1.text || ''
  say('  drag window text', w1)
  row(N('G1-09 note names only Ranger, not Piston'), /Ranger/.test(w1) && !/Piston'?s? refused|Piston/.test((w1.match(/replaces[^.]*/) || [''])[0]) ? 'PASS' : 'RECORD', { replacesSentence: (w1.match(/(Placing|replaces)[^.]*\./) || [null])[0] })
  /* two taps of CL at 0 CL for both */
  const cl = await G.shown(s, T('bid-CL'))
  if (cl) {
    await G.bid(s, 'CL', N('g09-CL1'), 700); const t1 = (await overlayText(s)).text
    await G.bid(s, 'CL', N('g09-CL2'), 1300)
    row(N('G1-09 group below-zero line: one line in the note place; the second tap places both'), 'RECORD', { afterFirstTap: t1 && t1.slice(0, 500), after: await mine() })
    await press(s, '#undoBtn', N('g09-undo'), 1300)
  }
  await G.closeWin(s); const dq = await s.page.evaluate(() => /Discard/.test(document.body.innerText)); if (dq) { await s.page.evaluate(() => [...document.querySelectorAll('button')].find(b => /^Discard/.test(b.textContent.trim()))?.click()); await sleep(600) }
  /* G1-10: drag Tue-Wed (17-18) on Ranger's row only */
  const run10 = async (lab, steps) => {
    await press(s, T('month-FEB'), null, 500)
    await drag(s, pR, pR, 17, 18, `g10${lab}-drag`)
    const up = await G.shown(s, T('bid-picker')) || (await overlayText(s)).text
    const w0 = await overlayText(s)
    await steps()
    return w0
  }
  /* (a) nothing typed, tap OL; Undo */
  { const w0 = await run10('a', async () => { await press(s, T('sel-OL'), N('g10a-OL'), 1300) }); const b = await G.snap(s).catch(() => null)
    const aft = await mine(); await G.closeWin(s)
    row(N('G1-10a drag Tue-Wed, nothing typed, tap OL: new OL clean; refused LL gone'), 'RECORD', { windowText: w0.text && w0.text.slice(0, 400), remarksPrefilled: await s.page.evaluate(() => (document.querySelector('[data-testid="bid-remarks"]') || {}).value), after: aft.filter(x => /02-1[678]/.test(x)) })
    await press(s, '#undoBtn', N('g10a-undo'), 1300)
    row(N('G1-10a one Undo brings the LL back with Wedding and its file'), J((await mine()).filter(x => /R 2026-02-1[678]/.test(x))) === J(base.filter(x => /R 2026-02-1[678]/.test(x))) ? 'PASS' : 'FAIL', { now: (await mine()).filter(x => /02-1[678]/.test(x)), base: base.filter(x => /02-1[678]/.test(x)) }) }
  /* (b) type Dentist, attach 2nd file, X without placing */
  { await run10('b', async () => { await selRem('Dentist'); await G.attach(s, 'a2'); await press(s, T('sel-cancel'), N('g10b-x'), 900) })
    const q = await s.page.evaluate(() => /Discard what you typed/.test(document.body.innerText)); await shot(s, N('G1-10b-after-x'))
    if (q) await s.page.evaluate(() => [...document.querySelectorAll('button')].find(b => /^Discard/.test(b.textContent.trim()))?.click()); await sleep(700)
    row(N('G1-10b typed + file, ✕ without placing: refused bids (RECORD both sides)'), 'RECORD', { discardAsked: q, rec: (await mine()).filter(x => /02-1[678]/.test(x)) }) }
  /* (c) type Dentist, tap OL */
  { await run10('c', async () => { await selRem('Dentist'); await press(s, T('sel-OL'), N('g10c-OL'), 1300) }); await G.closeWin(s)
    const aft = (await mine()).filter(x => /02-1[678]/.test(x))
    row(N('G1-10c typed Dentist, tap OL: OL carries Dentist only; Mon 16 unchanged'), aft.some(x => /02-17 OL.*Dentist/.test(x)) && aft.some(x => /02-16 LL refused "Wedding" docs1/.test(x)) ? 'PASS' : 'FAIL', { aft })
    await press(s, '#undoBtn', N('g10c-undo'), 1300) }
  /* (d) type Dentist then Approve; then Move */
  { await run10('d', async () => { await selRem('Dentist'); if (await G.shown(s, T('sel-approve'))) await press(s, T('sel-approve'), N('g10d-approve'), 1100) }); await G.closeWin(s)
    row(N('G1-10d typed Dentist, then Approve on the dragged refused days (RECORD)'), 'RECORD', { rec: (await mine()).filter(x => /02-1[678]/.test(x)) })
    await press(s, '#undoBtn', N('g10d-undo'), 1300) }
  await s.p.ctx.close()
}

/* ============ G1-15 [2TAB] ============ */
if (sz === 'd' && want('twotab')) {
  const p = await G.profile({ size: G.SIZES.d, clock: G.CLOCK })
  const t1 = await G.win(p); t1.key = 'd'
  await G.signInWar(t1, 'us')
  await G.place(t1, 10, { remark: 'Wedding', files: ['a1'], tag: N('tt-w10') })
  const t2 = await G.win(p); t2.key = 'd'
  await G.signInWar(t2, 'ad')
  const t1Still = await G.cell(t1, 10)
  say('  tab1 cell after tab2 sign-in', t1Still, 'tab1 session user box:', await t1.page.evaluate(() => !!document.querySelector('#luser') && document.querySelector('#luser').getBoundingClientRect().width > 1))
  await G.openDay(t2, 10, N('tt-s-open')); if (await G.shown(t2, T('decide-refuse'))) await press(t2, T('decide-refuse'), N('tt-s-refuse'), 1000); await G.closeWin(t2)
  await sleep(1500)
  /* does tab 1 see the refusal without a reload? */
  await t1.page.bringToFront().catch(() => {})
  const seen = await G.openDay(t1, 10, N('tt-r-open')).then(async up => up ? (await G.snap(t1)) : null)
  await shot(t1, N('G1-15-tab1-after-refusal'))
  const refused = seen && !!seen.note
  row(N('G1-15 [2TAB] an edit in tab 2 (refusal) reaches tab 1 without a reload'), 'RECORD', { tab1NoteShown: refused, tab1Placed: seen && seen.placed, tab1Words: seen && seen.words })
  if (!refused) row(N('G1-15 [2TAB] the scenario (refusal turning to waiting under R\'s open window)'), 'NOT WALKED', { why: 'tab 1 does not show tab 2\'s change without a reload (two live tabs are two devices that never sync); nearest test round3.test.tsx "C1 — held remarks and files in the bid window" (the reverse order is its case "guard — pending at open, refused before OL…"); the host must confirm a test holds this order, else GAP' })
  await p.ctx.close()
}
await G.finish()
