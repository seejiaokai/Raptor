// g1-j v1 (walker G1) — clean re-run of G1-11 and G1-13 (v1 leaked a window), and G1-18 / G1-19 with the bell and "Changes" read before any Undo; one size per run
import * as G from './g1-lib.mjs'
const { sleep, say, press, shot, check, row, T } = G
console.log('g1-j v1'); const J = JSON.stringify
const sz = (process.argv.find(a => a.startsWith('--size=')) || '--size=d').slice(7)
G.lot(`j-${sz}`, 'g1-j v1')
const s = await G.mk(sz)
const N = x => `${sz}-${x}`
const mine = async () => (await G.recs(s, s.pid)).filter(r => r.date >= '2026-02-04').map(r => `${r.date} ${r.code}${r.half ? ' ' + r.half : ''} ${r.state}${r.remarks ? ' "' + r.remarks.slice(0, 14) + '"' : ''} docs${(r.docIds || []).length}`)
const day = async d => (await mine()).filter(x => x.startsWith(G.iso(d)))
const qNow = () => s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.trim()); return b.includes('Discard') ? { asked: true, buttons: b.filter(t => /Discard|Keep/.test(t)) } : { asked: false } })
const boxNow = () => s.page.evaluate(() => { const t = document.querySelector('[data-testid="bid-remarks"]'); const chips = [...document.querySelectorAll('[data-testid="bid-doc-row"] *')].filter(e => e.getBoundingClientRect().width > 1 && /\.png/.test(e.textContent) && e.children.length < 3).length; return { box: t ? t.value : null, fileChips: chips } })
const D = { f: 10, h: 5, ap: 23, dd: 106, au: 118 }
await G.signInWar(s, 'us')
await G.place(s, D.f, { remark: 'Wedding', files: ['a1'], tag: N('r-f') })
await G.place(s, D.h, { por: 'am', remark: 'Wedding', files: ['a1'], tag: N('r-h') })
await G.place(s, D.ap, { remark: 'Wedding', files: ['a1'], tag: N('r-ap') })
await G.place(s, D.au, { remark: 'Wedding', files: ['a1'], tag: N('r-au') })
await G.swapTo(s, 'ad')
for (const k of ['f', 'h', 'ap', 'au']) await G.refuse(s, D[k], N('s-' + k))
await G.swapTo(s, 'us')
const base = await mine(); say('  base', J(base))
/* ---------- G1-11, each case from a clean state ---------- */
async function closeTry(id, how, typed, file) {
  await G.settle(s)
  await G.openDay(s, D.f, N(`g11${id}-open`))
  const atOpen = await boxNow()
  if (typed) { await G.setRemarks(s, 'Dentist'); await G.blurRemarks(s) }
  if (file) await G.attach(s, 'a2')
  if (how === 'x') await press(s, T('bid-cancel'), N(`g11${id}-x`), 900)
  else if (how === 'esc') { await s.page.keyboard.press('Escape'); await sleep(900) }
  else { if (s.phone) await s.page.touchscreen.tap(201, 120); else await s.page.mouse.click(700, 125); await sleep(900) }
  const q = await qNow(); const up = await G.shown(s, T('bid-picker')); await shot(s, N(`G1-11${id}-after`))
  const rec = await day(D.f)
  let pickedDiscard = null
  if (q.asked) { /* answer Keep editing first: the draft must still be there */
    await s.page.evaluate(() => [...document.querySelectorAll('button')].find(b => /^Keep editing/.test(b.textContent.trim()))?.click()); await sleep(600)
    pickedDiscard = await boxNow()
  }
  row(N(`G1-11${id} ${typed ? 'typed ' : ''}${file ? 'file ' : ''}closed by ${how}`), 'RECORD', { boxAtOpen: atOpen, question: q, windowUpAfterClose: up, afterKeepEditing: pickedDiscard, d10Saved: rec, refusedUnchanged: J(rec) === J(base.filter(x => x.startsWith('2026-02-10'))) })
  await G.settle(s)
  /* after Discard: is the box empty at next open? */
  await G.openDay(s, D.f, N(`g11${id}-reopen`)); const again = await boxNow(); await G.settle(s)
  row(N(`G1-11${id} reopened after the case`), 'RECORD', { boxNow: again })
}
await closeTry('a', 'x', true, false)
await closeTry('b', 'x', false, true)
await closeTry('c', 'out', true, true)
await closeTry('d', 'esc', true, true)
/* ---------- G1-13: refused AM beside a free PM ---------- */
{
  await G.settle(s)
  await G.openDay(s, D.h, N('g13-open')); const o = await G.snap(s); await G.portion(s, 'pm'); const w0 = await G.snap(s)
  await G.setRemarks(s, 'Dentist'); await G.attach(s, 'a2'); await G.blurRemarks(s)
  await G.portion(s, 'am'); await G.portion(s, 'pm')
  const w1 = await G.snap(s); await shot(s, N('G1-13-typed'), T('bid-picker'))
  await G.bid(s, 'OL', N('g13-tap'), 1300)
  const after = await day(D.h)
  row(N('G1-13 free PM beside refused AM: AM unchanged, PM has Dentist + file 2 only, no note for the PM'), after.some(x => /OL/.test(x) && /Dentist/.test(x) && /docs1/.test(x)) && after.some(x => /LL.*refused "Wedding" docs1/.test(x)) && !w0.note ? 'PASS' : 'FAIL', { titleAtOpen: o && o.text.slice(0, 60), noteAtOpen: o && o.note, notePMLit: w0 && w0.note, afterTypingAndDurationChange: { remarks: w1 && w1.remarks, note: w1 && w1.note }, after, cell: await G.cell(s, D.h) })
  await G.closeWin(s); await G.settle(s); await press(s, '#undoBtn', N('g13-undo'), 1200)
  row(N('G1-13 Undo restores'), J(await day(D.h)) === J(base.filter(x => x.startsWith('2026-02-05'))) ? 'PASS' : 'FAIL', { now: await day(D.h) })
}
/* ---------- G1-18 (approve, read the bell and Changes before any Undo), G1-19 (bell lines) ---------- */
await G.swapTo(s, 'ad')
{
  const finder = await s.page.evaluate(() => [...document.querySelectorAll('button,a,[role=button]')].filter(e => e.getBoundingClientRect().width > 1 && /chang|histor/i.test(e.textContent + ' ' + (e.title || '') + ' ' + (e.getAttribute('aria-label') || ''))).map(e => (e.id || e.dataset.testid || '') + ':' + e.textContent.trim().slice(0, 20) + ':' + (e.title || '')).slice(0, 8))
  say('  buttons naming Changes/history', J(finder))
  await G.openDay(s, D.ap, N('g18-open'))
  if (await G.shown(s, T('decide-approve'))) await press(s, T('decide-approve'), N('g18-approve'), 1200); await G.closeWin(s)
  /* S's Insights / history? record what the page offers */
  row(N('G1-18 after Approve (before Undo): cell and records'), 'RECORD', { cell: await G.cell(s, D.ap), recs: await day(D.ap), findChangesControls: finder })
  await G.openDay(s, D.au, N('g19-open')); await G.bid(s, 'LL', N('g19-LL'), 1300); await G.closeWin(s)
  row(N('G1-19a after S\'s fresh LL (Auto-approve on)'), 'RECORD', { cell: await G.cell(s, D.au), recs: await day(D.au) })
}
await G.swapTo(s, 'us')
await G.bellOpen(s); const bl = await G.bellRead(s); await shot(s, N('G1-18-bell-R'))
row(N('G1-18/19 R\'s bell after S approved d23 and placed an approved LL on d118 over the refused bid'), 'RECORD', { lines: bl && bl.lines.map(l => l.words).slice(0, 8) })
await G.bellClose(s)
await G.finish()
