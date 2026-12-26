// rr-c-w1415 v1 (walker C) — W14 a folded group, W15 SANS off the war: Undo of a change whose man's row is not drawn (RECORD both)
// node scripts/handpass/r375/rr-c-w1415.mjs --out <folder> --dist <build> [--phone]
import * as C from './rr-c-lib.mjs'
const { sleep, say, press, shown, TT, shot } = C
console.log('rr-c-w1415 v1')
const phone = process.argv.includes('--phone')
const d = phone ? 'p' : 'd'
C.lot(`w1415-${d}`, 'rr-c-w1415 v1')
const s = await C.newRun(phone ? C.PHONE : C.DESK)
const { pid, ids } = await C.openWar(s)
const info = async (pidX, iso) => ({ page: await C.curPage(s), scroll: await C.scrollNow(s), rows: (await C.rowIds(s)).length, rowDrawn: (await C.rowPlace(s, pidX, iso)).drawn, fold: await s.page.evaluate(() => document.querySelector('[data-testid="groupfold-PERS"]')?.getAttribute('aria-expanded') ?? null), toast: await C.note(s), cell: await C.cellState(s, pidX, iso) })

await C.runIt('W14', async () => {
  const iso = '2026-02-09'
  await C.openCell(s, pid, iso); await C.setAuto(s, true); await press(s, TT('bid-LL'), `${d}-W14-1-ll`, 1000); await C.closeWin(s)
  say('  cell', await C.cellState(s, pid, iso))
  await C.toTop(s)
  await press(s, TT('groupfold-PERS'), `${d}-W14-2-fold`, 800)
  const f = await info(pid, iso); say('  after fold', f)
  C.row(`${d}-W14 precondition: his group folded, his row not drawn`, f.fold === 'false' && !f.rowDrawn ? 'PASS' : 'FAIL', f, [`${d}-W14-2-fold.png`])
  await C.goTo(s, 'inputs'); await sleep(800)
  await C.undo(s, `${d}-W14-3-undo`, 1600)
  const a = await info(pid, iso)
  C.row(`${d}-W14 W14 folded group, Undo on Inputs: RECORD — does it unfold, does the page move, is his change shown anywhere`, 'RECORD', { before: f, after: a, undoneState: 'cell state after (null = not drawn): ' + JSON.stringify(a.cell) }, [`${d}-W14-3-undo-0.png`, `${d}-W14-3-undo.png`])
  await C.redo(s, `${d}-W14-4-redo`, 1400)
  const b = await info(pid, iso)
  C.row(`${d}-W14 W14 folded group, Redo on the war: RECORD`, 'RECORD', b, [`${d}-W14-4-redo.png`])
  await C.toTop(s)
  await C.undo(s, `${d}-W14-5-undo-onwar`, 1600)
  const c2 = await info(pid, iso)
  C.row(`${d}-W14 W14 folded group, Undo pressed on the war itself (page at top): RECORD`, 'RECORD', c2, [`${d}-W14-5-undo-onwar.png`])
  // unfold so the next scenario starts plain
  if (c2.fold === 'false') await press(s, TT('groupfold-PERS'), `${d}-W14-6-unfold`, 700)
  const e = await info(pid, iso)
  C.row(`${d}-W14 after unfolding by hand, the LL is ${e.cell ? JSON.stringify(e.cell) : 'not drawn'}`, 'RECORD', e, [`${d}-W14-6-unfold.png`])
})

await C.runIt('W15', async () => {
  await C.goTo(s, 'leavewar'); await C.toTop(s)
  await press(s, TT('settings-open'), `${d}-W15-1-set`, 900)
  await C.pressText(s, /^\+\s*SANS$/, `${d}-W15-2-addsans`, 900)
  await s.page.keyboard.press('Escape'); await sleep(700)
  await shot(s, `${d}-W15-3-closed`)
  const sansPid = await s.page.evaluate(() => { const g = document.querySelector('[data-testid="group-SANS"]'); if (!g) return null; let n = g.nextElementSibling; while (n && !(n.dataset.testid || '').startsWith('row-')) n = n.nextElementSibling; return n ? n.dataset.testid.slice(4) : null })
  say('  first SANS man', sansPid)
  if (!sansPid) { C.row(`${d}-W15 SANS on the war`, 'NOT WALKED', 'no SANS group or no row after it appeared'); return }
  const iso = '2026-02-10'
  const cs = await s.page.evaluate(id => document.querySelector(`[data-testid="person-${id}"]`)?.textContent.trim(), sansPid)
  say('  SANS man', cs)
  await C.openCell(s, sansPid, iso); await C.setAuto(s, true); await press(s, TT('bid-LL'), `${d}-W15-4-ll`, 1000); await C.closeWin(s)
  say('  cell', await C.cellState(s, sansPid, iso))
  await C.toTop(s)
  await press(s, TT('settings-open'), `${d}-W15-5-set`, 900)
  const ok = await s.page.evaluate(() => { document.querySelectorAll('[data-rrc]').forEach(e => e.removeAttribute('data-rrc')); const rg = [...document.querySelectorAll('button')].find(b => /Rearrange the grid/.test(b.textContent) && b.getBoundingClientRect().width > 1); if (!rg) return 'no settings'; let win = rg; for (let i = 0; i < 12 && win.parentElement; i++) { win = win.parentElement; if (/add a group/i.test(win.textContent)) break } const leaf = [...win.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim() === 'SANS' && e.getBoundingClientRect().width > 1); if (!leaf) return 'no leaf'; let r = leaf; for (let i = 0; i < 6 && r.parentElement; i++) { r = r.parentElement; const bs = [...r.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1); if (bs.length) { bs[bs.length - 1].setAttribute('data-rrc', '1'); return 'ok ' + bs.length } } return 'no button' })
  say('  SANS group ✕', ok)
  if (!/^ok/.test(ok)) { C.row(`${d}-W15 SANS off`, 'NOT WALKED', ok); return }
  await press(s, '[data-rrc="1"]', `${d}-W15-6-off`, 900)
  await s.page.keyboard.press('Escape'); await sleep(700)
  const f = { page: await C.curPage(s), rows: (await C.rowIds(s)).length, rowDrawn: (await C.rowPlace(s, sansPid, iso)).drawn, scroll: await C.scrollNow(s) }
  C.row(`${d}-W15 precondition: SANS off, his row not drawn`, !f.rowDrawn ? 'PASS' : 'FAIL', f, [`${d}-W15-6-off.png`])
  await C.goTo(s, 'inputs'); await sleep(800)
  await C.undo(s, `${d}-W15-7-undo`, 1600)
  const a = { page: await C.curPage(s), rows: (await C.rowIds(s)).length, rowDrawn: (await C.rowPlace(s, sansPid, iso)).drawn, scroll: await C.scrollNow(s), sansGroup: await shown(s, TT('group-SANS')), toast: await C.note(s), cell: await C.cellState(s, sansPid, iso) }
  C.row(`${d}-W15 W15 SANS off, Undo on Inputs: RECORD — is SANS back on, does the page move, is his change shown`, 'RECORD', { before: f, after: a }, [`${d}-W15-7-undo-0.png`, `${d}-W15-7-undo.png`])
  /* the next Undo takes back the SANS man's leave itself, SANS now on again, the page scrolled to its top first */
  await C.toTop(s)
  const b0 = await C.rowPlace(s, sansPid, iso)
  await C.undo(s, `${d}-W15-7b-undo2`, 1500)
  const b1 = await C.rowPlace(s, sansPid, iso); const cb = await C.cellState(s, sansPid, iso)
  C.row(`${d}-W15 W15 second Undo (takes back the SANS man's leave, SANS on again): his row comes into view`, !b0.inView && b1.inView && !/LL/.test(cb?.t || '') ? 'PASS' : 'FAIL', { before: { rowTop: b0.rowTop, scrollY: b0.scrollY, inView: b0.inView }, after: { rowTop: b1.rowTop, rowBottom: b1.rowBottom, band: [b1.bandTop, b1.bandBottom], scrollY: b1.scrollY, inView: b1.inView }, cell: cb }, [`${d}-W15-7b-undo2.png`])
  await C.redo(s, null, 900)
  await C.redo(s, `${d}-W15-8-redo`, 1400)
  const b = { page: await C.curPage(s), rows: (await C.rowIds(s)).length, scroll: await C.scrollNow(s), sansGroup: await shown(s, TT('group-SANS')), cell: await C.cellState(s, sansPid, iso) }
  C.row(`${d}-W15 W15 SANS off, Redo on the war: RECORD`, 'RECORD', b, [`${d}-W15-8-redo.png`])
})
await C.finish()
