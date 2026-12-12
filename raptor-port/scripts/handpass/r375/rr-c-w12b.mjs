// rr-c-w12b v1 (walker C) — W12 rest: deleting an OIL award; a leave for several men made by a drag across three rows (desktop)
// node scripts/handpass/r375/rr-c-w12b.mjs --out <folder> --dist <build> [--phone]
import * as C from './rr-c-lib.mjs'
const { sleep, say, press, shown, TT, shot } = C
console.log('rr-c-w12b v1')
const phone = process.argv.includes('--phone')
const d = phone ? 'p' : 'd'
C.lot(`w12b-${d}`, 'rr-c-w12b v1')
const s = await C.newRun(phone ? C.PHONE : C.DESK)
const { pid, ids } = await C.openWar(s)
const undone = (S0, S1, S2) => C.same(S2, S0) && !C.same(S1, S0)
const redone = (S0, S1, S3) => C.same(S3, S1)

await C.runIt('K7', async () => {
  const iso = '2026-04-07'
  await C.openCell(s, pid, iso); await press(s, TT('bid-oil'), `${d}-K7-g`, 900)
  await s.page.locator('input[placeholder^="why"]').filter({ visible: true }).first().fill('walk reason').catch(() => {})
  await C.pressText(s, /^Give FO$/, null, 1200); await C.closeWin(s)
  say('  award cell', await C.cellState(s, pid, iso))
  await C.kindRun(s, d, `${d}-K7`, 'W12 deleting an OIL award (its Delete)', { pid, isoCell: iso, expectUndo: undone, expectRedo: redone,
    step: async () => {
      await C.openCell(s, pid, iso, `${d}-K7-open`)
      const btns = await s.page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1 && b.getBoundingClientRect().top > 100 && /Delete|Move/.test(b.textContent)).map(b => (b.dataset.testid || '') + '|' + b.textContent.trim()))
      say('  award window delete/move buttons', btns)
      await C.pressText(s, /^Delete$/, `${d}-K7-del1`, 700)
      await C.pressText(s, /^Delete — sure\?$|^Really delete\?$|^Sure\?$/, `${d}-K7-del2`, 900)
    } })
})

if (!phone) await C.runIt('K8', async () => {
  // a leave for several men: a drag across the last three rows on one day, then the leave button
  const rows = await C.rowIds(s); const last3 = rows.slice(-3)
  const iso = '2026-05-11'
  await C.month(s, iso)
  const S0 = {}; for (const p of last3) S0[p] = await C.cellState(s, p, iso)
  const box = async p => { const b = await C.boxOf(s, TT(`cell-${p}-${iso}`)); return b }
  await s.page.locator(TT(`cell-${last3[2]}-${iso}`)).first().scrollIntoViewIfNeeded(); await sleep(400)
  const a = await box(last3[0]), z = await box(last3[2])
  if (!a || !z) { C.row(`${d}-K8 group drag`, 'NOT WALKED', { why: 'cells not measured', a, z }); return }
  await s.page.mouse.move(a.x + a.w / 2, a.y + a.h / 2); await s.page.mouse.down()
  for (let i = 1; i <= 8; i++) await s.page.mouse.move(z.x + z.w / 2, a.y + a.h / 2 + (z.y - a.y) * i / 8 + 1); await sleep(60)
  await s.page.mouse.up(); await sleep(900); await shot(s, `${d}-K8-drag`)
  say('  window after drag', await shown(s, TT('bid-cancel')))
  await C.setAuto(s, true)
  await s.page.evaluate(() => { document.querySelectorAll('[data-rrc]').forEach(e => e.removeAttribute('data-rrc')); const b = [...document.querySelectorAll('button')].find(b => { const r = b.getBoundingClientRect(); if (!(r.width > 1 && /^LL/.test(b.textContent.trim()))) return false; const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h && (h === b || b.contains(h)) }); if (b) b.setAttribute('data-rrc', '1') })
  await press(s, '[data-rrc="1"]', `${d}-K8-ll`, 1300); await s.page.keyboard.press('Escape'); await sleep(600); await shot(s, `${d}-K8-closed`)
  const S1 = {}; for (const p of last3) S1[p] = await C.cellState(s, p, iso)
  say('  S0', S0, 'S1', S1)
  const placed = last3.filter(p => /LL/.test(S1[p]?.t || '')).length
  if (placed < 2) { C.row(`${d}-K8 a leave for several men by a drag`, 'NOT WALKED', { placed, S1 }, [`${d}-K8-ll.png`]); return }
  await C.toTop(s)
  const pre = await Promise.all(last3.map(p => C.rowPlace(s, p, iso)))
  await C.goTo(s, 'inputs'); await sleep(800)
  await C.undo(s, `${d}-K8-undo`, 1600)
  const pl = await Promise.all(last3.map(p => C.rowPlace(s, p, iso)))
  const S2 = {}; for (const p of last3) S2[p] = await C.cellState(s, p, iso)
  C.row(`${d}-K8 W12 a leave for ${placed} men (drag across rows, one leave step): Undo on Inputs — which rows come into view`, pl.some(x => x.inView) && last3.every(p => !/LL/.test(S2[p]?.t || '')) ? 'PASS' : 'FAIL', { men: last3, preInView: pre.map(x => x.inView), afterInView: pl.map(x => [x.rowTop, x.rowBottom, x.inView]), band: [pl[0].bandTop, pl[0].bandBottom], scrollY: [pre[0].scrollY, pl[0].scrollY], undone: S2 }, [`${d}-K8-undo.png`])
  await C.redo(s, `${d}-K8-redo`, 1300)
})
await C.finish()
