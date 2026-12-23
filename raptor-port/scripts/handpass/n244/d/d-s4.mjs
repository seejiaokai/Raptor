// n244 d-s4 v1 - walker D, his PC: D7 (F12, F13, F14, F30, F31) refusals keep a chip lit and name the real reason;
// D8 (F28, F29) quick taps and double posts; D9 (A9) the top bar's Undo/Redo is not a posting door. Hunter on `cards`.
import * as L from './d-lib.mjs'
import * as W from './d-lw.mjs'
import { run } from './d-run.mjs'
import { makePost } from './d-s3x.mjs'
const { say, sleep, TT, row } = L
const T = '2026-12-04', D20 = '2026-12-20', D21 = '2026-12-21'
say('d-s4 v1')
const st = async (s, pre = 'po') => W.sstr(await W.sheet(s, pre))
const pic = async (s, name, id = 'bid-picker') => L.shot(s, name, await W.sheetBox(s, id))
async function openEx(s, pid, day = D21) { if (await L.shown(s, 'postout-sheet')) await L.pressAt(s, TT('postout-cancel'), 400); await W.cellPress(s, pid, day); return L.shown(s, 'postout-sheet') }
/* every refusal line drawn in the open sheet, read for 1.2 s after a press (catches a flash) */
const watch = s => s.page.evaluate(() => new Promise(r => { const seen = new Set(); const t0 = performance.now(); const f = () => { for (const e of document.querySelectorAll('.po-warn .note, [data-testid="post-err"], [data-testid="po-blocked"], [data-testid="sel-note"], [data-testid="postout-err"]')) if (e.getBoundingClientRect().width > 1) seen.add(e.textContent.trim()); if (performance.now() - t0 < 1200) requestAnimationFrame(f); else r([...seen]) }; f() }))

await run('d-s4', {
  async D7a(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    // F13 - Saber (a master admin) posted by Hunter (not master)
    const saber = await L.pidOf(s, 'Saber')
    await W.oneDay(s, saber, T); const a = await W.sheet(s, 'po'); await W.pickDate(s, 'po-date', D20); const a2 = await st(s); const p1 = await pic(s, 'D7-1-saber-master-opens-overseas')
    const w = watch(s); await L.pressAt(s, TT('po-confirm'), 0); const seen = await w; await sleep(300)
    const b = await st(s); const open = await L.shown(s, 'bid-picker'); const p2 = await pic(s, 'D7-2-saber-overseas-refused')
    row('D7 F13 Hunter posts Saber (master) Overseas: refused with the master sentence, Overseas still lit, sheet up', open && /overseas\*/.test(b) && b.includes('lit=1') && seen.length > 0 ? 'PASS' : 'FAIL', `opened ${W.sstr(a)}; 20 Dec ${a2}; after Post out: open ${open} ${b}; refusal lines seen ${JSON.stringify(seen)}`, [p1, p2])
    await W.chip(s, 'po', 'sans', 1, 500); const c = await st(s); const w2 = watch(s); await L.pressAt(s, TT('po-confirm'), 0); const seen2 = await w2; await sleep(300)
    const closed = !(await L.shown(s, 'bid-picker'))
    row('D7 F13 then SANS picked: the posting goes through', closed ? 'PASS' : 'FAIL', `SANS ${c}; closed ${closed}; lines ${JSON.stringify(seen2)}; ${closed ? '' : await st(s)}`)
    if (!closed) await L.pressAt(s, '[data-testid="bid-picker"] button.x', 400)
    // F14 - Hunter on himself: Delete, Post out, the card's Delete
    const hunter = await L.pidOf(s, 'Hunter')
    await W.oneDay(s, hunter, T); await W.pickDate(s, 'po-date', D20); await W.chip(s, 'po', 'delete', 1, 400)
    await L.pressAt(s, TT('po-confirm'), 600); const q = await st(s)
    const w3 = watch(s); await L.pressAt(s, TT('po-delete-go'), 0); const seen3 = await w3; await sleep(300)
    const d = await st(s); const p3 = await pic(s, 'D7-3-hunter-delete-himself-refused')
    await L.pressAt(s, TT('po-confirm'), 600); const w4 = watch(s); if (await L.shown(s, 'po-delete-go')) await L.pressAt(s, TT('po-delete-go'), 0); const seen4 = await w4; await sleep(300)
    const e = await st(s); const nLines = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bid-picker"] .po-warn .note, [data-testid="post-err"]')].filter(x => x.getBoundingClientRect().width > 1).map(x => x.textContent.trim()))
    const p4 = await pic(s, 'D7-4-hunter-delete-himself-again')
    row('D7 F14 Hunter deletes himself: refused, Delete still lit, sheet up; again: the same sentence, once', /delete\*/.test(d) && d.includes('lit=1') && /delete\*/.test(e) && nLines.length === 1 ? 'PASS' : 'FAIL', `card ${q}; refusal ${JSON.stringify(seen3)} -> ${d}; again ${JSON.stringify(seen4)} -> ${e}; lines drawn ${JSON.stringify(nLines)}`, [p3, p4])
    await W.chip(s, 'po', 'delete', 1, 500); const f = await st(s); await W.chip(s, 'po', 'overseas', 1, 500); const g = await st(s); const p5 = await pic(s, 'D7-5-hunter-overseas-himself')
    row('D7 F14 then the lit Delete tapped, then Overseas: one lit; the refusal leaves or stays', 'RECORD', `Delete tapped: ${f}; Overseas: ${g}`, [p5])
    await L.pressAt(s, '[data-testid="bid-picker"] button.x', 400)
  },
  async D7b(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    // F30 - Basher posts in 14 Dec: a post-out date before that
    const basher = await L.pidOf(s, 'Basher')
    await W.oneDay(s, basher, '2026-12-16'); const a = await st(s)
    await W.pickDate(s, 'po-date', '2026-12-10'); const b = await st(s); const p1 = await pic(s, 'D7-6-basher-date-before-post-in')
    const w = watch(s); await L.pressAt(s, TT('po-confirm'), 0); const seen = await w; await sleep(300); const c = await st(s); const p2 = await pic(s, 'D7-7-basher-refused')
    const w2 = watch(s); await L.pressAt(s, TT('po-confirm'), 0); const seen2 = await w2; await sleep(300); const d = await st(s)
    const lines = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bid-picker"] .po-warn .note')].filter(x => x.getBoundingClientRect().width > 1).map(x => x.textContent.trim()))
    await W.chip(s, 'po', 'overseas', 1, 500); const e = await st(s); const p3 = await pic(s, 'D7-8-basher-lit-chip-tapped-after-refusal')
    await W.pickDate(s, 'po-date', '2026-12-27'); const f = await st(s); await L.pressAt(s, TT('po-confirm'), 900); const closed = !(await L.shown(s, 'bid-picker'))
    row('D7 F30 a refused date (before his post-in): the reason named, chip lit; again: once; the lit chip tapped; a good date posts', seen.length > 0 && !seen.some(x => /Pick Overseas Sqn/.test(x)) && /overseas\*/.test(c) && lines.length <= 1 && closed ? 'PASS' : 'FAIL', `opened ${a}; 10 Dec ${b}; refused: ${JSON.stringify(seen)} -> ${c}; again ${JSON.stringify(seen2)} -> ${d} (lines ${JSON.stringify(lines)}); lit chip tapped -> ${e}; 27 Dec ${f}; posted ${closed}`, [p1, p2, p3])
    // F31 - can the date be emptied? the keys on the box: Backspace, Delete
    const anvil = await L.pidOf(s, 'Anvil')
    await W.oneDay(s, anvil, T)
    await L.pressAt(s, TT('po-date'), 500); const calUp = !!(await L.boxOf(s, '.dcal-card'))
    await s.page.keyboard.press('Escape'); await sleep(300)
    await s.page.evaluate(() => document.querySelector('[data-testid="po-date"]')?.focus())
    for (const k of ['Backspace', 'Delete']) { await s.page.keyboard.press(k); await sleep(250) }
    const g = await st(s); const dis = await s.page.evaluate(() => { const b = document.querySelector('[data-testid="po-confirm"]'); return b ? b.disabled : null })
    const kinds = await s.page.evaluate(() => { const e = document.querySelector('[data-testid="po-date"]'); return e ? e.tagName + (e.type ? ':' + e.type : '') : null })
    const p4 = await pic(s, 'D7-9-date-box-after-backspace-delete')
    row('D7 F31 the date box emptied? (keys Backspace, Delete on it)', /date=2026-12-04/.test(g) ? 'PASS' : 'RECORD', `the box is a ${kinds} opening the calendar (${calUp}); after Backspace/Delete: ${g}; Post out disabled ${dis}`, [p4])
  },
  async D7c(s) {
    // F12 - Hunter (Plan of 149) on a 149 man, from 149's Leave War
    await L.signIn(s, 'ad2'); await L.pick(s, 149); await W.toLW(s)
    const falcon = await L.pidOf(s, 'Falcon')
    if (!falcon) { row('D7 F12 Hunter (Plan of 149) on a 149 man', 'NOT WALKED', 'no Falcon on 149\'s Leave War for Hunter'); return }
    await W.oneDay(s, falcon, T); const a = await W.sheet(s, 'po'); const p1 = await pic(s, 'D7-10-hunter-plan149-falcon')
    await W.pickDate(s, 'po-date', D20); const w = watch(s); await L.pressAt(s, TT('po-confirm'), 0); const seen = await w; await sleep(300)
    const closed = !(await L.shown(s, 'bid-picker'))
    row('D7 F12 Hunter (Plan of 149) posts a 149 man: one lit, no stray "Pick …" sentence', a.nLit === 1 && /overseas\*/.test(a.chips) && !seen.some(x => /Pick Overseas Sqn/.test(x)) ? 'PASS' : 'FAIL', `sheet ${W.sstr(a)}; Post out 20 Dec: closed ${closed}, lines ${JSON.stringify(seen)}`, [p1])
  },
  async D8(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    // F28 - an existing Overseas posting ahead: SANS, Overseas, SANS within a second
    const O = await makePost(s, 'Blade', 'overseas', D20)
    await openEx(s, O); const h0 = await L.storeHash(s)
    await W.chip(s, 'postout', 'sans', 1, 200); await W.chip(s, 'postout', 'overseas', 1, 200); await W.chip(s, 'postout', 'sans', 1, 700)
    const a = await st(s, 'postout'); await L.pressAt(s, TT('postout-cancel'), 300); await openEx(s, O); const b = await st(s, 'postout'); const p1 = await pic(s, 'D8-1-quick-sans-overseas-sans', 'postout-sheet')
    row('D8 F28 quick SANS, Overseas, SANS (date ahead): the last tap stands, one lit', /sans\*/.test(a) && a.includes('lit=1') && /sans\*/.test(b) ? 'PASS' : 'FAIL', `after taps ${a}; reopened ${b}; saved ${h0 !== await L.storeHash(s)}`, [p1])
    await L.pressAt(s, TT('postout-cancel'), 300)
    // F29 - a double click on Post out, the one-day sheet
    const forge = await L.pidOf(s, 'Forge')
    await W.oneDay(s, forge, T); await W.pickDate(s, 'po-date', D20)
    const cb = await L.boxOf(s, TT('po-confirm')); const w = watch(s); await s.page.mouse.dblclick(cb.x + cb.w / 2, cb.y + cb.h / 2); const seen = await w; await sleep(400)
    const closed = !(await L.shown(s, 'bid-picker')); const note = await L.noteNow(s)
    const cells = await s.page.evaluate(pid => [...document.querySelectorAll(`[data-testid^="cell-${pid}-2026-12-"]`)].filter(e => /pofin/.test(e.className)).length, forge)
    await openEx(s, forge); const ex = await st(s, 'postout'); const p2 = await pic(s, 'D8-2-double-click-post-out-one-day', 'postout-sheet')
    row('D8 F29 a double click on the one-day sheet\'s Post out: one posting, no refusal flashing', closed && seen.length === 0 && cells === 1 && /overseas\*/.test(ex) ? 'PASS' : 'FAIL', `closed ${closed}; lines seen ${JSON.stringify(seen)}; note "${note}"; posting ends drawn ${cells}; sheet ${ex}`, [p2])
    await L.pressAt(s, TT('postout-cancel'), 300)
    // the drag window
    const gambit = await L.pidOf(s, 'Gambit')
    await W.dragDays(s, gambit, '2026-12-08', '2026-12-09', 6); await W.dragPostOut(s); await W.pickDate(s, 'sel-po-date', D20)
    const sb = await L.boxOf(s, TT('sel-po-confirm')); const w2 = watch(s); await s.page.mouse.dblclick(sb.x + sb.w / 2, sb.y + sb.h / 2); const seen2 = await w2; await sleep(400)
    const closed2 = !(await L.shown(s, 'select-sheet'))
    const cells2 = await s.page.evaluate(pid => [...document.querySelectorAll(`[data-testid^="cell-${pid}-2026-12-"]`)].filter(e => /pofin/.test(e.className)).length, gambit)
    const p3 = await L.shot(s, 'D8-3-double-click-post-out-drag')
    row('D8 F29 a double click on the drag window\'s Post out: one posting, no refusal flashing', closed2 && seen2.length === 0 && cells2 === 1 ? 'PASS' : 'FAIL', `closed ${closed2}; lines ${JSON.stringify(seen2)}; posting ends drawn ${cells2}; note "${await L.noteNow(s)}"`, [p3])
    // a double click on the card's Delete, a date that deletes now
    const nomad = await L.pidOf(s, 'Nomad')
    await W.oneDay(s, nomad, T); await W.chip(s, 'po', 'delete', 1, 400); await L.pressAt(s, TT('po-confirm'), 600)
    const db = await L.boxOf(s, TT('po-delete-go')); const n0 = s.errs.length; const w3 = watch(s); await s.page.mouse.dblclick(db.x + db.w / 2, db.y + db.h / 2); const seen3 = await w3; await sleep(500)
    const gone = !(await L.pidOf(s, 'Nomad')); const note3 = await L.noteNow(s); const p4 = await L.shot(s, 'D8-4-double-click-card-delete-today')
    row('D8 F29 a double click on the card\'s Delete (today): one delete, no error', gone && seen3.length === 0 && s.errs.length === n0 && !(await L.shown(s, 'bid-picker')) ? 'PASS' : 'FAIL', `Nomad gone from grid ${gone}; lines ${JSON.stringify(seen3)}; note "${note3}"; new errors ${s.errs.length - n0}; sheet open ${await L.shown(s, 'bid-picker')}`, [p4])
  },
  async D9(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const undo = () => L.boxOf(s, '#undoBtn'), redo = () => L.boxOf(s, '#redoBtn')
    const btn = async id => s.page.evaluate(id => { const b = document.getElementById(id); return b ? { dis: b.disabled || b.getAttribute('aria-disabled') === 'true', t: b.getAttribute('title') || b.getAttribute('aria-label') || '' } : null }, id)
    // an ordinary leave on Piston's 9 Dec
    const piston = await L.pidOf(s, 'Piston')
    const leave = async (pid, iso) => { await W.cellPress(s, pid, iso); const b = await s.page.evaluate(() => { const bs = [...document.querySelectorAll('[data-testid="bid-actions"] button')].filter(e => e.getBoundingClientRect().width > 1); const ol = bs.find(e => /^\s*OL\b/.test(e.textContent)) || bs[0]; if (!ol) return null; ol.setAttribute('data-dw', 'leave'); return ol.textContent.trim() }); if (b) await L.pressAt(s, '[data-dw="leave"]', 800); if (await L.shown(s, 'bid-picker')) await L.pressAt(s, '[data-testid="bid-picker"] button.x', 400); return b }
    const l1 = await leave(piston, '2026-12-09')
    const P = await makePost(s, 'Warden', 'overseas', D20)
    const l2 = await leave(piston, '2026-12-10')
    const cellsOf = pid => s.page.evaluate(pid => ['2026-12-09', '2026-12-10', '2026-12-19', '2026-12-20'].map(d => { const e = document.querySelector(`[data-testid="cell-${pid}-${d}"]`); return d.slice(8) + ':' + (e ? e.textContent.trim() + '/' + (/pofin|gone/.test(e.className) ? 'PO' : '-') : '?') }).join(' '), pid)
    const s0 = `Piston ${await cellsOf(piston)} | Warden ${await cellsOf(P)}`
    const u0 = await btn('undoBtn')
    await L.pressAt(s, '#undoBtn', 800); const s1 = `Piston ${await cellsOf(piston)} | Warden ${await cellsOf(P)} note "${await L.noteNow(s)}"`
    await L.pressAt(s, '#undoBtn', 800); const s2 = `Piston ${await cellsOf(piston)} | Warden ${await cellsOf(P)} note "${await L.noteNow(s)}"`
    const u2 = await btn('undoBtn'); const p1 = await L.shot(s, 'D9-1-after-two-undos')
    await L.pressAt(s, '#redoBtn', 800); const s3 = `Piston ${await cellsOf(piston)} | Warden ${await cellsOf(P)} note "${await L.noteNow(s)}"`
    await L.pressAt(s, '#redoBtn', 800); const s4 = `Piston ${await cellsOf(piston)} | Warden ${await cellsOf(P)}`
    row('D9 A9 top-bar Undo x2 / Redo x2 around a posting: the posting never undone or redone', [s1, s2, s3, s4].every(x => /Warden.*20:[^ ]*\/PO/.test(x)) ? 'PASS' : 'FAIL', `leaves "${l1}" "${l2}"; start ${s0}; undo was ${J(u0)}; Undo1 ${s1}; Undo2 ${s2}; undo then ${J(u2)}; Redo1 ${s3}; Redo2 ${s4}`, [p1])
    // Undo post out on its sheet, then the top bar again
    await openEx(s, P); const before = await st(s, 'postout')
    await L.pressAt(s, TT('postout-undo'), 900); const open = await L.shown(s, 'postout-sheet'); const a = `Warden ${await cellsOf(P)} note "${await L.noteNow(s)}" sheet open ${open}`
    const p2 = await L.shot(s, 'D9-2-after-undo-post-out')
    await L.pressAt(s, '#undoBtn', 800); const b = `Warden ${await cellsOf(P)} note "${await L.noteNow(s)}"`
    await L.pressAt(s, '#redoBtn', 800); const c = `Warden ${await cellsOf(P)} note "${await L.noteNow(s)}"`
    row('D9 A9 "Undo post out" takes it back; the top bar then neither restores nor changes it', !/20:[^ ]*\/PO/.test(a) && !/20:[^ ]*\/PO/.test(b) && !/20:[^ ]*\/PO/.test(c) ? 'PASS' : 'FAIL', `sheet ${before}; after Undo post out ${a}; top Undo ${b}; top Redo ${c}`, [p2])
    // Delete armed, then the sheet left: the card never returns armed
    const P2 = await makePost(s, 'Warden', 'overseas', D20)
    await openEx(s, P2); await W.chip(s, 'postout', 'delete', 1, 600); const armed = await st(s, 'postout')
    await L.pressAt(s, TT('postout-cancel'), 400); await L.pressAt(s, '#undoBtn', 700); await L.pressAt(s, '#redoBtn', 700)
    await openEx(s, P2); const re = await st(s, 'postout'); const p3 = await L.shot(s, 'D9-3-reopened-after-armed-delete-and-top-bar')
    row('D9 A9 an abandoned Delete card does not come back armed', /ASK=/.test(armed) && !/ASK=/.test(re) && /overseas\*/.test(re) ? 'PASS' : 'FAIL', `armed ${armed}; reopened ${re}`, [p3])
  }
})
function J(x) { return JSON.stringify(x) }
