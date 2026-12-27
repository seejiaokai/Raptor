// g1-g v3 (walker G1) — G1-08 (tall window), G1-12 (CSE/OD/Attach/Other/Grant OIL), G1-16, G1-17, G1-24 (ways in/out), G1-26 (midnight), one size per run
import * as G from './g1-lib.mjs'
const { sleep, say, press, shot, check, row, T } = G
console.log('g1-g v3'); const J = JSON.stringify
const sz = (process.argv.find(a => a.startsWith('--size=')) || '--size=d').slice(7)
G.lot(`g-${sz}`, 'g1-g v3')
const s = await G.mk(sz)
const N = x => `${sz}-${x}`
const mine = async () => (await G.recs(s, s.pid)).filter(r => r.date >= '2026-02-04').map(r => `${r.date} ${r.code}${r.half ? ' ' + r.half : ''} ${r.state}${r.remarks ? ' "' + r.remarks.slice(0, 14) + '"' : ''} docs${(r.docIds || []).length}`)
const day = async d => (await mine()).filter(x => x.startsWith(G.iso(d)))
const dlg = () => s.page.evaluate(() => {
  const vis = e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
  return { buttons: [...document.querySelectorAll('button')].filter(vis).map(b => b.textContent.replace(/\s+/g, ' ').trim()).filter(t => t && t.length < 30).slice(-40), ids: [...document.querySelectorAll('[data-testid]')].filter(vis).map(e => e.dataset.testid).filter(t => !/^(cell|row|person|head|month|mx|count|counter|manning|lw|my|req|fly|avail|event|grid|cat|bal|group|subcat|span-day)/.test(t)).slice(0, 60) }
})
const D = { f: 10, f2: 16, tall: 17, x: 5, y: 23, z: 25 }
await G.signInWar(s, 'us')
await G.place(s, D.f, { remark: 'Wedding', files: ['a1', 'a2'], tag: N('r-f') })
await G.place(s, D.f2, { remark: 'Wedding', files: ['a1'], tag: N('r-f2') })
await G.place(s, D.x, { remark: 'Wedding', files: ['a1'], tag: N('r-x') })
await G.place(s, D.y, { remark: 'Wedding', files: ['a1'], tag: N('r-y') })
await G.swapTo(s, 'ad')
for (const k of ['f', 'f2', 'x', 'y']) await G.refuse(s, D[k], N('s-' + k))
await G.swapTo(s, 'us')
const base = await mine(); say('  base', J(base))

/* ---- G1-08: the window's rows while the note comes, changes, goes (calendar open) ---- */
{
  await G.openDay(s, D.f, N('g08-open')); await G.proveOnScreen(s, N('g08'))
  await press(s, T('span-range'), N('g08-range'), 800)
  const m = async lab => { const w = await G.snap(s); const sc = await s.page.evaluate(() => { const r = document.querySelector('[data-testid="bid-picker"]'); return { scrollTop: r.scrollTop, scrollH: r.scrollHeight, clientH: r.clientHeight, top: Math.round(r.getBoundingClientRect().top) } }); return { lab, note: w && w.note, fullY: w && w.full && w.full.y, LLY: w && w.LL && w.LL.y, CSEY: w && w.CSE && w.CSE.y, win: w && w.win, ...sc } }
  const A = await m('calendar open, whole day, note shown'); await shot(s, N('G1-08-A'))
  await G.portion(s, 'am', N('g08-am')); const B = await m('AM picked (note changes)'); await shot(s, N('G1-08-B'))
  await G.portion(s, 'full', null)
  /* pick a range that excludes the refused day: the note goes */
  await press(s, T(`span-day-${G.iso(19)}`), null, 300); await press(s, T(`span-day-${G.iso(20)}`), N('g08-rangeout'), 700)
  const C = await m('range 19-20 Feb picked (note goes)'); await shot(s, N('G1-08-C'))
  /* scroll the window by hand, then change Duration again */
  const sc0 = await s.page.evaluate(() => { const r = document.querySelector('[data-testid="bid-picker"]'); r.scrollTop = 60; return r.scrollTop })
  await sleep(300); const E = await m('window scrolled by hand to ' + sc0)
  await G.portion(s, 'pm', N('g08-scrolled-pm')); const F = await m('PM pressed after the hand scroll')
  await shot(s, N('G1-08-F'))
  const ys = [A, B, C].map(x => x.fullY)
  row(N('G1-08 Duration row / leave buttons stay still while the note comes, changes, goes'), ys.every(y => y === ys[0]) && [A, B, C].every(x => x.LLY === A.LLY) ? 'PASS' : 'FAIL', { A, B, C })
  row(N('G1-08 his own scroll is not undone by a Duration change'), E.scrollTop === F.scrollTop ? 'PASS' : 'FAIL', { scrolledTo: sc0, E, F })
  await G.closeWin(s); await G.settle(s); const qd = await s.page.evaluate(() => /Discard/.test(document.body.innerText)); if (qd) { await s.page.evaluate(() => [...document.querySelectorAll('button')].find(b => /^Discard/.test(b.textContent.trim()))?.click()); await sleep(600) }
}

/* ---- G1-16: words + file typed for a new bid, then a range picked ---- */
for (const [lab, a, b] of [['range includes Tue 10', 9, 11], ['range excludes Tue 10', 25, 26]]) {
  await G.openDay(s, D.f, N(`g16-${a}-open`)); await G.setRemarks(s, 'Dentist'); await G.blurRemarks(s); await G.attach(s, 'a3')
  await G.pickRange(s, a, b, N(`g16-${a}`))
  const w = await G.snap(s); await shot(s, N(`G1-16-${a}-picked`), T('bid-picker'))
  await G.bid(s, 'OL', N(`g16-${a}-tap`), 1400); await G.closeWin(s); await G.settle(s)
  const after = (await mine()).filter(x => /02-(09|10|11|25|26)/.test(x))
  row(N(`G1-16 ${lab}: boxes after the pick and what is saved on each date`), 'RECORD', { boxesAfterPick: { remarks: w && w.remarks, doc: w && w.doc, note: w && w.note }, after })
  await press(s, '#undoBtn', N(`g16-${a}-undo`), 1300)
  row(N(`G1-16 Undo restores (${lab})`), J(await mine()) === J(base) ? 'PASS' : 'FAIL', { now: await mine() })
}
/* ---- G1-17: a file dropped, then Delete (F has two old files) ---- */
{
  await G.openDay(s, D.f, N('g17-open')); await G.attach(s, 'a3'); await sleep(500)
  const chips1 = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bid-doc-row"] *')].filter(e => e.getBoundingClientRect().width > 1 && /\.png/.test(e.textContent) && e.children.length < 3).map(e => e.textContent.trim()).slice(0, 4))
  /* remove it with its ✕ chip, add it again */
  const rm = await s.page.evaluate(() => { const row = document.querySelector('[data-testid="bid-doc-row"]'); const b = [...row.querySelectorAll('button')].find(b => /✕|×/.test(b.textContent)); if (!b) return false; b.setAttribute('data-g1rm', '1'); return true })
  if (rm) await press(s, '[data-g1rm="1"]', N('g17-removechip'), 700)
  await G.attach(s, 'a3')
  const delPressed = await G.pressText(s, '^Delete', N('g17-delete1'), 600); await G.pressText(s, 'sure', N('g17-delete2'), 1200)
  await G.closeWin(s); await G.settle(s)
  const afterDel = await day(D.f)
  row(N('G1-17 third file picked, removed, added; then Delete of the refused bid'), 'RECORD', { chipsSeen: chips1, chipRemoved: rm, afterDelete: afterDel, cell: await G.cell(s, D.f) })
  await press(s, '#undoBtn', N('g17-undo'), 1300)
  const back = await day(D.f)
  row(N('G1-17 Undo of the Delete: refusal back with its two original files only'), back.some(x => /refused "Wedding" docs2/.test(x)) ? 'PASS' : 'FAIL', { back, other: (await mine()).filter(x => !/02-10/.test(x)).length === base.filter(x => !/02-10/.test(x)).length })
}
/* ---- G1-24: ways in and out of the refused day's window ---- */
{
  /* out: Escape, tap outside, placing tap */
  for (const how of ['esc', 'out']) {
    await G.openDay(s, D.x, N(`g24-${how}-open`))
    if (how === 'esc') await s.page.keyboard.press('Escape'); else { if (s.phone) await s.page.touchscreen.tap(201, 120); else await s.page.mouse.click(700, 125) }
    await sleep(900); const up = await G.shown(s, T('bid-picker')); await shot(s, N(`G1-24-${how}`))
    row(N(`G1-24 close by ${how}`), 'RECORD', { windowStillUp: up, d5: await day(D.x) }); if (up) await G.closeWin(s); await G.settle(s)
  }
  /* in: the bell line, My leave */
  await G.bellOpen(s); const b = await G.bellRead(s); say('  bell lines', J(b && b.lines.map(l => l.words).slice(0, 5)))
  const refusedLine = b && b.lines.find(l => /refus/i.test(l.words))
  await shot(s, N('G1-24-bell'))
  if (refusedLine) { await G.lineTap(s, /refus/i, N('g24-bellline')); await sleep(900) }
  row(N('G1-24 open from a bell line: which window'), 'RECORD', { line: refusedLine && refusedLine.words, windowUp: await G.shown(s, T('bid-picker')), daylist: await G.dayListUp(s), snap: (await G.snap(s)) && (await G.snap(s)).note }); await shot(s, N('G1-24-after-bell'))
  await G.closeWin(s); await G.settle(s); await G.bellClose(s)
  await press(s, T('my-leave'), N('g24-myleave'), 900)
  const ml = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="ml-"],[data-testid^="my-leave-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid + ':' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 50)).slice(0, 14))
  row(N('G1-24 My leave list'), 'RECORD', { entries: ml }); await shot(s, N('G1-24-myleave'))
  await s.page.keyboard.press('Escape'); await sleep(400)
}
await G.finish()
