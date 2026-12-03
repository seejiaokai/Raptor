// n244 d-s2 v1 - walker D, his PC: D2 (A3, F3 PC part; F9, F10 in the drag window) the drag window's Post out.
// Kestrel (149's admin) on `cards` posting 149 men; Hunter on 142 for the second run.
import * as L from './d-lib.mjs'
import * as W from './d-lw.mjs'
import { run } from './d-run.mjs'
const { say, sleep, TT, row } = L
say('d-s2 v1')
const st = async s => W.sstr(await W.sheet(s, 'sel-po'))
const pic = async (s, name) => L.shot(s, name, await W.sheetBox(s, 'select-sheet'))
/* the grid's men in order, each with the group heading above him */
const roster = s => s.page.evaluate(() => { let g = ''; const out = []; for (const e of document.querySelectorAll('[data-testid^="group-"], [data-testid^="person-"]')) { if (e.getBoundingClientRect().height < 1) continue; if (e.dataset.testid.startsWith('group-')) g = e.dataset.testid.slice(6); else out.push({ pid: e.dataset.testid.slice(7), cs: e.textContent.replace(/\s+/g, ' ').trim(), g }) } return out })
const who = s => L.textOf(s, 'sel-who')

await run('d-s2', {
  async D2a(s) {
    await L.signIn(s, 'ad9'); await W.toLW(s)
    const r = await roster(s); say('  149 roster', r.map(x => x.cs + '/' + x.g).join(' '))
    const air = r.filter(x => x.g !== 'PERS'), gc = r.filter(x => x.g === 'PERS')
    const A = air.find(x => /IW|W\b/.test(x.cs)) || air[0]
    // slowly, left to right across 7-10 Dec
    await W.dragDays(s, A.pid, '2026-12-07', '2026-12-10', 25, 300)
    const span = await L.textOf(s, 'sel-span'); const w0 = await who(s)
    const m = await W.dragPostOut(s); const a = await W.sheet(s, 'sel-po'); const p1 = await pic(s, 'D2-1-drag-window-opens-overseas')
    row('D2 A3 slow drag 7-10 Dec on one 149 man -> ⋯ -> Post out', a.nLit === 1 && /overseas\*/.test(a.chips) && !a.transfer ? 'PASS' : 'FAIL', `man ${A.cs}; window before: "${w0}" "${span}"; ⋯ ${m && m.items}; sheet: who "${await who(s)}" ${W.sstr(a)}`, [p1])
    const h0 = await L.storeHash(s)
    await W.chip(s, 'sel-po', 'overseas', 1, 500); const b = await st(s)
    await W.chip(s, 'sel-po', 'overseas', 5, 70); await sleep(400); const c = await st(s)
    await W.chip(s, 'sel-po', 'sans', 1, 500); const d = await st(s)
    await W.chip(s, 'sel-po', 'sans', 5, 70); await sleep(400); const e = await st(s)
    await W.chip(s, 'sel-po', 'delete', 1, 500); const f = await st(s)
    await W.chip(s, 'sel-po', 'delete', 1, 500); const g = await st(s); const p2 = await pic(s, 'D2-2-delete-lit-tapped-again')
    const h1 = await L.storeHash(s)
    row('D2 A3/F3 lit chip taps in the drag window (Overseas x1, x5; SANS x1, x5; Delete, again)', [b, c].every(x => /overseas\*/.test(x) && x.includes('lit=1')) && [d, e].every(x => /sans\*/.test(x) && x.includes('lit=1')) && [f, g].every(x => /delete\*/.test(x) && x.includes('lit=1') && !/ASK=/.test(x)) && h0 === h1 ? 'PASS' : 'FAIL', `O x1 ${b}; O x5 ${c}; S x1 ${d}; S x5 ${e}; D ${f}; D again ${g}; store unchanged ${h0 === h1}`, [p2])
    await L.pressAt(s, TT('sel-po-confirm'), 700); const h = await st(s); const p3 = await L.shot(s, 'D2-3-drag-delete-card-up')
    await W.chip(s, 'sel-po', 'delete', 1, 500); const i = await st(s)
    await W.chip(s, 'sel-po', 'delete', 5, 70); await sleep(400); const j = await st(s)
    const asks = await s.page.evaluate(() => document.querySelectorAll('[data-testid="sel-po-delete-ask"]').length); const still = await L.pidOf(s, A.cs.split(' ')[0])
    const p4 = await L.shot(s, 'D2-4-drag-card-up-lit-delete-tapped-x6')
    row('D2 F3/S7 drag window: card up, lit Delete tapped x1 and x5: card stays, one card, nobody deleted', [h, i, j].every(x => /ASK=/.test(x) && /delete\*/.test(x)) && asks === 1 && !!still && h0 === await L.storeHash(s) ? 'PASS' : 'FAIL', `card ${h}; x1 ${i}; x5 ${j}; cards ${asks}; man still on grid ${!!still}`, [p3, p4])
    await W.chip(s, 'sel-po', 'overseas', 1, 600); const k = await st(s); const p5 = await pic(s, 'D2-5-drag-card-up-overseas-tapped')
    row('D2 F3 drag window: card up, Overseas tapped: card goes, Overseas lit, nothing posted', !/ASK=/.test(k) && /overseas\*/.test(k) && h0 === await L.storeHash(s) ? 'PASS' : 'FAIL', k, [p5])
    const outs = []
    for (const how of ['cancel', 'escape']) {
      await W.chip(s, 'sel-po', 'delete', 1, 400); await L.pressAt(s, TT('sel-po-confirm'), 600); const up = await st(s)
      if (how === 'cancel') await L.pressAt(s, TT('sel-po-delete-cancel'), 500); else { await s.page.keyboard.press('Escape'); await sleep(500) }
      const after = await st(s); const open = await L.shown(s, 'select-sheet'); outs.push(`${how}: up ${/ASK=/.test(up)} -> open ${open} ${after}`)
      if (!open) break
      await W.chip(s, 'sel-po', 'overseas', 1, 400)
    }
    const p6 = await L.shot(s, 'D2-6-drag-card-cancel-escape')
    row('D2 S7 drag window: the card left by Cancel and by Escape', outs.every(o => /up true/.test(o) && !/ASK=/.test(o.split('->')[1]) && /lit=1|open false/.test(o)) ? 'PASS' : 'FAIL', outs.join(' ;; '), [p6])
    // the date changed, then Post out
    if (await L.shown(s, 'select-sheet')) {
      if (!/overseas\*/.test(await st(s))) await W.chip(s, 'sel-po', 'overseas', 1, 400)
      await W.pickDate(s, 'sel-po-date', '2026-12-22'); const pre = await st(s); const p7 = await pic(s, 'D2-7-drag-before-post-22dec')
      await L.pressAt(s, TT('sel-po-confirm'), 1000)
      const closed = !(await L.shown(s, 'select-sheet')); const note = await L.noteNow(s); const sn = await L.textOf(s, 'sel-note')
      await W.cellPress(s, A.pid, '2026-12-23'); const ex = await W.sheet(s, 'postout'); const p8 = await L.shot(s, 'D2-8-drag-posted-existing-sheet', await W.sheetBox(s, 'postout-sheet'))
      row('D2 A3 drag window: date moved to 22 Dec, Post out: one posting, Overseas', closed && ex.nLit === 1 && /overseas\*/.test(ex.chips) && ex.date === '2026-12-22' ? 'PASS' : 'FAIL', `before ${pre}; closed ${closed}; note "${note}" ${sn ?? ''}; existing sheet ${W.sstr(ex)}`, [p7, p8])
      if (await L.shown(s, 'postout-sheet')) await L.pressAt(s, TT('postout-cancel'), 500)
    }
    // quick drag right to left on another man (A3 opposite direction, ordinary speed)
    const B = air.find(x => x.pid !== A.pid)
    await W.dragDays(s, B.pid, '2026-12-17', '2026-12-14', 3, 0)
    const span2 = await L.textOf(s, 'sel-span'); const m2 = await W.dragPostOut(s); const q = m2 && m2.ok ? await W.sheet(s, 'sel-po') : null
    const p9 = await pic(s, 'D2-9-quick-drag-right-to-left-postout')
    row('D2 A3 quick drag right to left 17->14 Dec -> Post out: who and date match', q && q.nLit === 1 && /overseas\*/.test(q.chips) ? 'PASS' : 'FAIL', `man ${B.cs}; window "${span2}"; sheet who "${await who(s)}" ${q ? W.sstr(q) : 'no Post out ' + (m2 && m2.items)}`, [p9])
    if (await L.shown(s, 'select-sheet')) await L.pressAt(s, TT('sel-cancel'), 500)
    // several people: a drag down across two men's rows
    const C = air[2] || gc[0]
    await W.dragDays(s, B.pid, '2026-12-15', '2026-12-16', 6, 0)
    const ws = await who(s); await L.pressAt(s, TT('sel-cancel'), 400)
    const a1 = await W.cellBox(s, A.pid, '2026-12-15'); const c1 = await s.page.evaluate(sel => { const e = document.querySelector(sel); const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } }, TT(`cell-${C.pid}-2026-12-16`))
    await s.page.mouse.move(a1.x + a1.w / 2, a1.y + a1.h / 2); await s.page.mouse.down(); await s.page.mouse.move(c1.x + c1.w / 2, c1.y + c1.h / 2, { steps: 10 }); await sleep(60); await s.page.mouse.up(); await sleep(800)
    const ws2 = await who(s); const sp2 = await L.textOf(s, 'sel-span')
    let items = null
    if (await L.shown(s, 'sel-more')) { await L.pressAt(s, TT('sel-more'), 500); items = await W.menuItems(s) }
    const p10 = await L.shot(s, 'D2-10-several-people-more-menu')
    row('D2 A3 several people selected: ⋯ offers no Post out', items && !items.some(x => /postout|Post out/.test(x)) ? 'PASS' : 'FAIL', `drag ${A.cs} -> ${C.cs}: who "${ws2}" "${sp2}"; ⋯ ${items}`, [p10])
  },
  async D2b(s) {
    // F9 and F10 in the drag window, Hunter on 142: SANS on an aircrew man, then (window left open) a ground crewman's days
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const r = await roster(s); const air = r.filter(x => x.g !== 'PERS'), gc = r.filter(x => x.g === 'PERS')
    const A = r.find(x => x.cs.startsWith('Havoc')), G = gc[1] || gc[0], B = r.find(x => x.cs.startsWith('Trident'))
    await W.dragDays(s, A.pid, '2026-12-07', '2026-12-09', 10, 0); await W.dragPostOut(s); await W.chip(s, 'sel-po', 'sans', 1, 500); const a = await st(s)
    // the window is not modal: drag the ground crewman's days with it still open
    await W.dragDays(s, G.pid, '2026-12-07', '2026-12-09', 10, 0)
    const w1 = await who(s); const m = await W.dragPostOut(s); const b = m && m.ok ? await W.sheet(s, 'sel-po') : null
    const p1 = await pic(s, 'D2-11-ground-crew-after-sans-on-aircrew')
    row('D2 F9 SANS on Havoc in the drag window, then (left open) Ratchet\'s days dragged -> Post out', b && b.nLit === 1 && /overseas\*/.test(b.chips) && !/sans/.test(b.chips) ? 'PASS' : 'FAIL', `Havoc: ${a}; then ${G.cs}: window "${w1}" ${b ? W.sstr(b) : 'no Post out ' + (m && m.items)}`, [p1])
    if (b) { await W.pickDate(s, 'sel-po-date', '2026-12-28'); await L.pressAt(s, TT('sel-po-confirm'), 1000); row('D2 F9 the ground crewman posted 28 Dec by the drag window', !(await L.shown(s, 'select-sheet')) ? 'PASS' : 'FAIL', `window closed ${!(await L.shown(s, 'select-sheet'))}; note "${await L.noteNow(s)}" ${await L.textOf(s, 'sel-note') ?? ''} ${await L.textOf(s, 'sel-po-blocked') ?? ''}`) }
    // F10: Delete on Havoc, closed; Trident -> Post out
    await W.dragDays(s, A.pid, '2026-12-14', '2026-12-15', 6, 0); await W.dragPostOut(s); await W.chip(s, 'sel-po', 'delete', 1, 500); const c = await st(s)
    await L.pressAt(s, TT('sel-cancel'), 500)
    await W.dragDays(s, B.pid, '2026-12-14', '2026-12-15', 6, 0); await W.dragPostOut(s); const d = await W.sheet(s, 'sel-po'); const p2 = await pic(s, 'D2-12-trident-after-delete-on-havoc')
    row('D2 F10 Delete on Havoc in the drag window never carried to Trident', d.nLit === 1 && /overseas\*/.test(d.chips) ? 'PASS' : 'FAIL', `Havoc ${c}; Trident ${W.sstr(d)}`, [p2])
  }
})
