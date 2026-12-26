// rr-c-lib v1 (walker C, chat 375, 12 Dec 26) — helpers over rr-lib for walker C's scenarios
export * from './rr-lib.mjs'
import * as L from './rr-lib.mjs'
const { sleep, say, press, shown, shot } = L
export const TT = L.TT
export const MON = iso => ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][Number(iso.slice(5, 7)) - 1]
/* a cell's state: its text and the class that says where the entry stands (s-w waiting, s-a approved …) */
export const cellState = (s, pid, iso) => s.page.evaluate(sel => { const c = document.querySelector(sel); if (!c) return null; const k = c.querySelector('*') || c; return { t: c.textContent.replace(/\s+/g, ' ').trim(), cls: (k.className || '').toString().replace(/\b(act|selcell|evoff)\b/g, '').replace(/\s+/g, ' ').trim() } }, `[data-testid="cell-${pid}-${iso}"]`)
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
/* the war open, the last man named */
export async function openWar(s, who = 'ad') {
  await L.signIn(s, who)
  await L.goTo(s, 'leavewar'); await sleep(1500)
  const ids = await L.rowIds(s)
  return { ids, pid: ids[ids.length - 1] }
}
export async function month(s, iso) { await press(s, TT('month-' + MON(iso)), null, 900) }
/* open a cell's window by a tap on the cell; true when the window's ✕ stands */
export async function openCell(s, pid, iso, tag = null) {
  await month(s, iso)
  await L.tapCell(s, pid, iso, tag)
  await sleep(300)
  return shown(s, TT('bid-cancel'))
}
export async function closeWin(s, tag = null) { if (await shown(s, TT('bid-cancel'))) await press(s, TT('bid-cancel'), tag, 500) }
/* the Auto-approve switch: set to `on` */
export async function setAuto(s, on) {
  const cur = await s.page.evaluate(() => document.querySelector('[data-testid="bid-approve-tick"]')?.getAttribute('aria-checked'))
  if (cur === null || cur === undefined) { say('  setAuto: switch not drawn'); return null }
  if ((cur === 'true') !== on) await press(s, TT('bid-approve-tick'), null, 400)
  return on
}
/* where a man's row stands in the numbers */
export const place = (s, pid, iso) => L.rowPlace(s, pid, iso)
/* every thing that can stand over the row: boxes of the top bar, pinned date row, note, bubble, slim bar */
export const overlays = (s, pid) => s.page.evaluate(id => {
  const row = document.querySelector(`#page-leavewar [data-testid="row-${id}"]`)
  const rr = row ? row.getBoundingClientRect() : null
  const box = e => { const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) } }
  const out = []
  const cands = [['topbar', '.topbar'], ['toast', '#toastEl'], ['bubble', '[data-testid="manning-bubble"], .mbubble, .manbub'], ['slimbar', '[data-testid="approvals-bar"], .apbar, .slimbar'], ['bidwin', '[data-testid="bid-cancel"]']]
  for (const [n, sel] of cands) for (const e of document.querySelectorAll(sel)) { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.opacity === '0') continue; const b = box(e); const over = rr ? (b.bottom > rr.top && b.top < rr.bottom) : null; out.push({ n, ...b, overRow: over }) }
  return { row: rr ? { top: Math.round(rr.top), bottom: Math.round(rr.bottom) } : null, ih: innerHeight, out }
}, pid)
export const scrollNow = s => s.page.evaluate(() => ({ y: Math.round(scrollY), x: Math.round(scrollX) }))
export async function runIt(name, fn) { try { await fn() } catch (e) { say('  STEP ERROR', name, String(e).slice(0, 300)); L.row(name + ' (script error)', 'NOT WALKED', String(e).slice(0, 300)) } }
/* press a visible button by its words (marked, then pressed at its measured middle) */
export async function pressText(s, re, tag = null, settle = 800, scope = 'button') {
  const ok = await s.page.evaluate(([src, scope]) => { document.querySelectorAll('[data-rrc]').forEach(e => e.removeAttribute('data-rrc')); const r = new RegExp(src); const e = [...document.querySelectorAll(scope)].find(b => { const x = b.getBoundingClientRect(); return x.width > 1 && x.height > 1 && r.test(b.textContent.trim()) }); if (!e) return false; e.setAttribute('data-rrc', '1'); return true }, [re.source, scope])
  if (!ok) { say('  pressText: not drawn', String(re)); return null }
  return press(s, '[data-rrc="1"]', tag, settle)
}
/* the whole sequence for one kind of step, as a person does: step on the war, page to its top, Inputs, Undo; Redo on the war */
export async function kindRun(s, d, id, label, { pid, isoCell, isoCell2 = null, step, expectUndo, expectRedo }) {
  const days = [isoCell, ...(isoCell2 ? [isoCell2] : [])]
  const read = async () => { const o = {}; for (const i of days) o[i] = await cellState(s, pid, i); return o }
  await month(s, isoCell)
  const S0 = await read()
  await step()
  await closeWin(s)
  await sleep(300)
  const S1 = await read()
  say(`  ${id} S0`, S0, 'S1', S1)
  await L.toTop(s)
  const before = await L.rowPlace(s, pid, isoCell)
  await shot(s, `${id}-1-top`)
  L.row(`${id} precondition: his row out of view at the page's top`, before.inView ? 'FAIL' : 'PASS', { rowTop: before.rowTop, rowBottom: before.rowBottom, bandTop: before.bandTop, bandBottom: before.bandBottom, scrollY: before.scrollY })
  await L.goTo(s, 'inputs'); await sleep(900)
  await L.undo(s, `${id}-2-undo`, 250)
  const page = await L.curPage(s)
  const pl = await L.rowPlace(s, pid, isoCell)
  const ov = await overlays(s, pid)
  const S2 = await read()
  const okState = expectUndo(S0, S1, S2)
  const covered = ov.out.filter(o => o.overRow && o.n !== 'topbar')
  const cellBox = pl.col
  const hitsCell = covered.filter(o => cellBox && o.right > cellBox.left && o.left < cellBox.right && o.bottom > cellBox.top && o.top < cellBox.bottom)
  await sleep(1500); await shot(s, `${id}-2-undo-late`)
  L.row(`${id} ${label}: Undo on Inputs → the war forward, his row in view, the change undone`, page === 'leavewar' && pl.inView && okState ? 'PASS' : 'FAIL',
    { page, rowTop: pl.rowTop, rowBottom: pl.rowBottom, band: [pl.bandTop, pl.bandBottom], inView: pl.inView, scrollY: [before.scrollY, pl.scrollY], stateUndone: okState, S2 }, [`${id}-2-undo.png`])
  L.row(`${id} ${label}: after that Undo, nothing stands over the changed cell (note, bubble, bar)`, hitsCell.length ? 'FAIL' : 'PASS', { rowBox: ov.row, coversRow: covered.map(o => `${o.n} ${o.top}-${o.bottom} x ${o.left}-${o.right}`), coversTheCell: hitsCell.length, cell: cellBox ? [cellBox.left, cellBox.right, cellBox.top, cellBox.bottom] : null, ih: ov.ih }, [`${id}-2-undo-0.png`])
  await sleep(300)
  const y0 = (await L.rowPlace(s, pid, isoCell)).scrollY, x0 = (await scrollNow(s)).x
  await L.redo(s, `${id}-3-redo`, 1500)
  const pr = await L.rowPlace(s, pid, isoCell)
  const S3 = await read()
  const okR = expectRedo(S0, S1, S3)
  L.row(`${id} ${label}: Redo on the war with his row in view → nothing moves, the change back`, Math.abs(pr.scrollY - y0) < 2 && Math.abs(pr.scrollX - x0) < 2 && pr.inView && okR ? 'PASS' : 'FAIL',
    { scrollY: [y0, pr.scrollY], scrollX: [x0, pr.scrollX], inView: pr.inView, stateRedone: okR, S3 }, [`${id}-3-redo.png`])
  /* extra: Undo again pressed on the war itself with the row out of view (page to top first) */
  await L.toTop(s)
  const b2 = await L.rowPlace(s, pid, isoCell)
  await L.undo(s, `${id}-4-undo-onwar`, 1500)
  const p2 = await L.rowPlace(s, pid, isoCell)
  const S4 = await read()
  L.row(`${id} ${label}: (extra) Undo pressed on the war with his row out of view → row comes into view`, !b2.inView && p2.inView && expectUndo(S0, S1, S4) ? 'PASS' : 'FAIL', { before: { rowTop: b2.rowTop, scrollY: b2.scrollY }, after: { rowTop: p2.rowTop, rowBottom: p2.rowBottom, scrollY: p2.scrollY, inView: p2.inView }, S4 }, [`${id}-4-undo-onwar.png`])
  /* put the step back, so the world holds it for the next kind */
  await L.redo(s, null, 900)
  return { S0, S1 }
}
