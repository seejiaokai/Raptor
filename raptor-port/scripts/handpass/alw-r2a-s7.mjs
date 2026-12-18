/* [AL-LOOK] answers' walk, walker A — S7 (F9 + A09): words follow the mark through a refill, Undo, Redo and a put-back,
   on the AL1-emptied rear seat 2.0.0.1.w and the AL1-emptied desk d:2.0.0; then ALL put on Ground row g:2.1 while
   waiting (F7/A08: the count beside a numbered corner); and the board read after each. Also reads what Chromium gives
   for an emptied place's own node (its hover title as a description?).
   ALW_SIZE=D|P node scripts/handpass/alw-r2a-s7.mjs */
import { L, counts, aria } from './alw-r2a-lib.mjs'
const SIZE = process.env.ALW_SIZE || 'D', SCR = process.env.ALW_SCR
const DI = 2, day = L.daySel(DI)
const { b, p } = await L.world(SIZE, `${SCR}/r2a-busy.json`)
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, DI)
const place = (sel) => p.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); if (!e) return null; const w = e.querySelectorAll('.alsr'); const m = e.matches('[data-alc],[data-aln]') ? e : e.querySelector('[data-alc],[data-aln]'); return { who: (e.querySelector('[data-person] .nm') || {}).textContent || '', mark: m ? (m.getAttribute('data-aln') ? 'wait' + m.getAttribute('data-aln') : (m.hasAttribute('data-alo') ? 'old' : 'new') + m.getAttribute('data-alc')) : '', corner: m ? getComputedStyle(m, '::after').content : '', words: [...w].map(x => x.textContent) } }, sel)
const both = async (tag, seatSel, deskSel) => {
  const s = await place(seatSel), d = await place(deskSel), c = await counts(p, day)
  L.log(`[${tag}] seat ${JSON.stringify(s)} | desk ${JSON.stringify(d)} | day drawn ${c.drawn} said ${c.said}`)
  return { s, d, c }
}
const SEAT = `${day} .seat[data-slot="2.0.0.1.w"]`, DESK = `${day} [data-fill="d:2.0.0.+"]`
const r = {}
r.start = await both('start', SEAT, DESK)
const undo = async () => { await p.locator('#undoBtn').filter({ visible: true }).first().click(); await L.wait(p, 700) }
const redo = async () => { await p.locator('#redoBtn').filter({ visible: true }).first().click(); await L.wait(p, 700) }
/* (1) refill the seat */
const man = await L.putAny(p, SEAT, ['rocky']); L.log('refill seat with', man)
r.refill = await both('refill', SEAT, DESK); await L.pic(p, `S7-${SIZE}-1-refill`, SEAT, 40)
await undo(); r.undo = await both('undo', SEAT, DESK); await L.pic(p, `S7-${SIZE}-2-undo`, SEAT, 40)
await redo(); r.redo = await both('redo', SEAT, DESK)
/* (5) take him off again: the seat is back to what AL2 issued (empty) */
L.log('off again', await L.takeOff(p, '2.0.0.1.w'))
r.offAgain = await both('off again = as issued', SEAT, DESK); await L.pic(p, `S7-${SIZE}-3-off-again`, SEAT, 40)
/* (7) the desk: refill through its + add, Undo */
const dm = await L.putAny(p, DESK, [man]); L.log('refill desk with', dm)
r.deskRefill = await both('desk refill', SEAT, DESK); await L.pic(p, `S7-${SIZE}-4-desk-refill`, DESK, 40)
await undo(); r.deskUndo = await both('desk undo', SEAT, DESK); await L.pic(p, `S7-${SIZE}-5-desk-undo`, DESK, 40)
/* ALL on the Ground row g:2.1 (waiting) */
const al = await L.put(p, `${day} [data-fill="g:2.1.+"]`, ['all']); L.log('ALL on g:2.1', al)
const allSeat = await p.evaluate(d => { const e = [...document.querySelectorAll(d + ' .seat')].find(s => s.querySelector('[data-person="all"]')); return e ? e.getAttribute('data-slot') : null }, day)
r.all = allSeat ? { place: await place(`${day} .seat[data-slot="${allSeat}"]`), aria: await aria(p, `${day} [data-fill="g:2.1.+"]`) } : null
L.log('ALL', JSON.stringify(r.all))
if (allSeat) await L.pic(p, `S7-${SIZE}-6-all-waiting`, `${day} .seat[data-slot="${allSeat}"]`, 40)
/* Chromium: what the browser gives an emptied place's own node and a marked seat */
if (SIZE === 'D') {
  const cdp = await p.context().newCDPSession(p); await cdp.send('DOM.enable'); await cdp.send('Accessibility.enable')
  const ax = async sel => { await p.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); e && e.setAttribute('data-r2aq', '1') }, sel); const { root } = await cdp.send('DOM.getDocument', { depth: -1 }); const q = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '[data-r2aq="1"]' }); if (!q.nodeId) return null; const d = await cdp.send('DOM.describeNode', { nodeId: q.nodeId }); await p.evaluate(() => document.querySelectorAll('[data-r2aq]').forEach(e => e.removeAttribute('data-r2aq'))); const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { backendNodeId: d.node.backendNodeId, fetchRelatives: false }); const n = nodes[0]; return { role: n.role && n.role.value, name: n.name && n.name.value, desc: n.description && n.description.value, ignored: n.ignored } }
  r.axGoneSim = await ax(`${day} [data-fill="s:2.oft.0.+"] .algone`)
  r.axGoneCommon = await ax(`${day} [data-fill="a:2.0.+"] .algone`)
  r.axSeatEmpty = await ax(`${day} .seat[data-slot="2.1.1.0.w"]`)
  r.axSeatNew = await ax(`${day} .seat[data-slot="2.0.1.0.p"]`)
  L.log('AX emptied sim place', JSON.stringify(r.axGoneSim), '| common', JSON.stringify(r.axGoneCommon), '| empty RCP seat', JSON.stringify(r.axSeatEmpty), '| marked seat', JSON.stringify(r.axSeatNew))
}
/* the board after it all */
await L.openBoard(p, DI)
const bc = await counts(p, '#schedBoard')
L.log('board drawn', bc.drawn, 'said', bc.said, JSON.stringify(bc.drawnInfo.map(d => d.st + ':' + d.words)))
const ok = (x, mark, w) => x && x.mark === mark && x.words.length === (w ? 1 : 0) && (!w || x.words[0] === w)
L.check('S7-refill-' + SIZE, ok(r.refill.s, 'wait3', ', changed, waiting to go out as AL3') && !!r.refill.s.who, 'refill: the man, then ", changed, waiting to go out as AL3"; the "Empty" words gone', r.refill.s)
L.check('S7-undo-' + SIZE, ok(r.undo.s, 'old1', ', Empty, changed in AL1'), 'Undo: back to ", Empty, changed in AL1"', r.undo.s)
L.check('S7-redo-' + SIZE, ok(r.redo.s, 'wait3', ', changed, waiting to go out as AL3'), 'Redo: as the refill', r.redo.s)
L.check('S7-putback-' + SIZE, ok(r.offAgain.s, 'old1', ', Empty, changed in AL1') && r.offAgain.c.drawn === r.start.c.drawn, 'taken off again (as issued): the AL1 mark and words return, nothing waiting on it', { seat: r.offAgain.s, drawn: r.offAgain.c.drawn, startDrawn: r.start.c.drawn })
L.check('S7-desk-' + SIZE, r.deskRefill.d && /wait3/.test(r.deskRefill.d.mark) && r.deskRefill.d.words.length === 1 && !/Empty/.test(r.deskRefill.d.words[0]) && ok(r.deskUndo.d, 'old1', ', Empty, changed in AL1'), 'desk refilled: the man, waiting words, no "Empty"; Undo: "Empty, changed in AL1" back', { refill: r.deskRefill.d, undo: r.deskUndo.d })
L.check('S7-matches-' + SIZE, Object.values(r).filter(x => x && x.c).every(x => x.c.drawn === x.c.said) && bc.drawn === bc.said, 'at every step, as many words as drawn marks (week and board)', Object.fromEntries(Object.entries(r).filter(([k, x]) => x && x.c).map(([k, x]) => [k, [x.c.drawn, x.c.said]])))
L.log('errors', JSON.stringify(p.errs))
await b.close()
