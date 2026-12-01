// p-s5 - walker P (phone 402, WebKit, touch), D3004-D3007 walk: S5 (a man under another squadron's fold - world E),
// S6 (a man in two places - world A), S10 (a line that opens nothing; "Edit on 142 →" - world A). ONLY=S5,S6,S10
import { say, FACT, close, closeAll, sleep, shot, dump, tap, users, pick, rowSel, foldSel, foldUnit, openRow } from './p-lib.mjs'
import { ck, rec, typeFind } from './p-more.mjs'
import { openAs, six, lineId, tapLine, tickOnly, rings, headOf, showOf, foldsOf, archOf, bellLines, openBell, closeBell, pressV, ticksNow } from './p-wlib.mjs'
say('p-s5 v1')
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const run = id => !ONLY.length || ONLY.includes(id)
const ERRS = []
const done = w => { if (w.errs.length) ERRS.push(...w.errs); say('  errs', JSON.stringify(w.errs)) }
const one = (L, pid, at) => L.ring.length === 1 && L.ring[0].pid === pid && L.ring[0].at.startsWith(at) && L.ring[0].whole
const foldWords = (L, n) => foldsOf(L.tree).find(f => new RegExp('[▸▾] ' + n + ' ').test(f)) || ''
const foldRows = (t, n) => { const m = t.match(new RegExp('FOLD:▾ ' + n + '[^|]*\\| F\\[([^\\]]*)\\]')); return m ? m[1] : null }

if (run('S5')) {
  const w = await openAs('E', 'ad9')
  try {
    const H = await lineId(w, /^Hunter.*Plan of 149 ended · Saber/)
    const u = await foldUnit(w, 142)
    FACT('S5.line', H); FACT('S5.unit', u)
    /* 1 - Member hides Hunter (an admin) */
    await tickOnly(w, ['role:member'])
    const B1 = await six(w, { panel: false })
    const p1 = await tapLine(w, H.id, 'S5-1-ended-line-member-tick', 1400)
    const L1 = await six(w)
    ck('S5.1 Member ticked (hides Hunter), tap "Plan of 149 ended · Saber": ticks gone; "▾ 142" open; Hunter ringed inside it, whole ring in sight; all of 142\'s men listed', L1.ticks.length === 0 && /^Filter \(unlit\)/.test(L1.filter) && /^▾/.test(foldWords(L1, 142).replace('FOLD:', '')) && one(L1, 'prowler', 'fold') && /F\[61 rows/.test(L1.tree), { before: { filter: B1.filter, tree: B1.tree }, after: L1 }, p1)
    await sleep(6000)
    /* 2 - fold shut by hand, Admin ticked (keeps Hunter) */
    if (/▾/.test(foldWords(await six(w, { panel: false }), 142))) await tap(w, foldSel(u), 500)
    await tickOnly(w, ['role:admin'])
    const B2 = await six(w, { panel: false })
    const p2 = await tapLine(w, H.id, 'S5-2-admin-tick-keeps', 1400)
    const L2 = await six(w)
    ck('S5.2 fold shut, Admin ticked (keeps Hunter): the tick STAYS, "Filter · 1" lit; "▾ 142" opens under the tick, showing only the men it keeps, Hunter ringed (a shut fold alone is not a tick hiding him - A5)', L2.ticks.join() === 'role:admin*' && /^Filter · 1 \(lit\)/.test(L2.filter) && /▾ 142/.test(foldWords(L2, 142)) && one(L2, 'prowler', 'fold') && !/F\[61 rows/.test(L2.tree), { before: { filter: B2.filter, fold: foldWords(B2, 142) }, after: L2, foldRows: foldRows(L2.tree, 142) }, p2)
    await sleep(6000)
    /* 3 - "Plans 149" ticked: Hunter no longer plans 149 */
    if (/▾/.test(foldWords(await six(w, { panel: false }), 142))) await tap(w, foldSel(u), 500)
    await tickOnly(w, ['role:plans'])
    const B3 = await six(w, { panel: false })
    const chip = await w.page.evaluate(() => document.querySelector('#accFilterPanel [data-ftick="role:plans"]')?.textContent.trim() ?? null)
    const p3 = await tapLine(w, H.id, 'S5-3-plans-tick-hides-today', 1400)
    const L3 = await six(w)
    ck('S5.3 "Plans" ticked (Hunter no longer plans 149): judged by what he is today, it hides him, so it goes; "▾ 142" open, Hunter ringed', L3.ticks.length === 0 && /▾ 142/.test(foldWords(L3, 142)) && one(L3, 'prowler', 'fold'), { chip, before: { filter: B3.filter, tree: B3.tree }, after: L3 }, p3)
  } finally { done(w); await close(w) }
}

if (run('S6')) {
  const w = await openAs('A', 'ad9')
  try {
    const H = await lineId(w, /^Hunter.*Given Plan of 149 · Saber/)
    FACT('S6.line', H)
    await tickOnly(w, ['role:member'])
    const u = await foldUnit(w, 142)
    await tap(w, foldSel(u), 500)
    const B1 = await six(w, { panel: false }); const pb = await shot(w, 'S6-1-before-member-fold-open')
    const hunterHidden = !/Hunter/.test(B1.tree)
    await tap(w, foldSel(u), 500)
    const p1 = await tapLine(w, H.id, 'S6-1-given-line-member-tick', 1400)
    const L1 = await six(w)
    ck('S6.1 Member ticked (Hunter gone from People and from "▾ 142"), tap "Given Plan of 149 · Saber": ticks gone; Hunter ringed on People and brought into view there', hunterHidden && L1.ticks.length === 0 && L1.ring.some(r => r.pid === 'prowler' && r.at === 'people' && r.whole), { hunterHiddenBefore: hunterHidden, after: L1 }, [pb, ...p1])
    rec('S6.1 is "▾ 142" opened as well, and is his row there ringed too?', { fold142: foldWords(L1, 142), rings: L1.ring })
    await sleep(6000)
    await tickOnly(w, ['role:plans'])
    const B2 = await six(w, { panel: false })
    const p2 = await tapLine(w, H.id, 'S6-2-plans-tick-keeps', 1400)
    const L2 = await six(w)
    ck('S6.2 "Plans" ticked (keeps Hunter on People): the tick stays, "Filter · 1", People shows him ringed with its Showing line', L2.ticks.join() === 'role:plans*' && /^Filter · 1 \(lit\)/.test(L2.filter) && !!showOf(L2.tree) && one(L2, 'prowler', 'people'), { before: { tree: B2.tree }, after: L2 }, p2)
  } finally { done(w); await close(w) }
}

if (run('S10')) {
  let w = await openAs('A', 'ad9')
  try {
    const D = await lineId(w, /^Walkdel.*deleted/)
    FACT('S10.line', D)
    await tickOnly(w, ['seat:Pilots', 'role:member'])
    await typeFind(w, 'Osprey')
    const B = await six(w, { panel: false }); const pb = await shot(w, 'S10-1-before')
    const p1 = await tapLine(w, D.id, 'S10-1-deleted-line', 1400)
    /* (a line that opens nothing leaves the bell open: read the page, shut the bell by its own button, then the panel) */
    const bellAfter = await w.page.locator('[data-testid="bell-list"]').filter({ visible: true }).count()
    const L1 = await six(w, { panel: false })
    await closeBell(w); L1.ticks = await ticksNow(w)
    ck('S10.1 Pilots and Member ticked, "Osprey" typed, tap the line about Walkdel (deleted): it opens nothing and rings nothing; both ticks still ticked, "Filter · 2" lit', L1.ring.length === 0 && L1.ticks.join() === 'seat:Pilots*,role:member*' && /^Filter · 2 \(lit\)/.test(L1.filter) && !L1.row, { before: { find: B.find, filter: B.filter, tree: B.tree, sy: B.sy }, after: L1, bellStillOpen: bellAfter }, [pb, ...p1])
    rec('S10.1 did the page move at all, and was the search emptied?', { findBefore: B.find, findAfter: L1.find, treeSame: B.tree === L1.tree, syBefore: B.sy, syAfter: L1.sy, bellStillOpen: bellAfter })
    const p2 = await tapLine(w, D.id, 'S10-1b-deleted-line-again', 1400)
    const L2 = await six(w, { panel: false }); await closeBell(w); L2.ticks = await ticksNow(w)
    await openBell(w); const still = (await bellLines(w)).find(l => l.id === D.id); const p3 = await shot(w, 'S10-1c-bell-line-still-there'); await closeBell(w)
    ck('S10.1 (A8) tapped a second time: still no destination, the ticks as they were; the line stays on the bell as the record', L2.ring.length === 0 && L2.ticks.join() === 'seat:Pilots*,role:member*' && !!still, { after: L2, line: still?.t }, [...p2, p3])
  } finally { done(w); await close(w) }
  /* 2 - Hunter, "Edit on 142 →" */
  w = await openAs('A', 'ad2', 149)
  try {
    await tickOnly(w, ['seat:Pilots', 'cat:IP'])
    const u = await foldUnit(w, 142)
    await tap(w, foldSel(u), 600)
    await tap(w, rowSel('bane', u), 700)
    const r0 = await openRow(w)
    const B = await six(w, { panel: false })
    const p = await pressV(w, '#accEdEditOn', 'S10-2-edit-on-142', 1300)
    const L = await six(w)
    ck('S10.2 Hunter on 149, Pilots and IP ticked (both keep Ranger), "Edit on 142 →" on Ranger\'s short row: 142\'s page, every tick gone, the search empty, Ranger\'s row open and ringed', /^142/.test(L.bar) && L.ticks.length === 0 && L.find === '' && L.row === 'bane' && L.ring.some(x => x.pid === 'bane'), { short: r0?.short, before: { filter: B.filter }, after: L }, p)
    /* A10 - Cancel, then an ordinary pick: not taken for another "Edit on" landing */
    await tap(w, '#accEdCancel', 500)
    await sleep(6000)
    await tickOnly(w, ['seat:Pilots'])
    await pick(w, 149); await users(w)
    const L2 = await six(w); const p2 = await shot(w, 'S10-2b-ordinary-pick-149')
    ck('S10.2 (A10) Cancel, then an ordinary pick of 149 with Pilots ticked: no row opened, nothing ringed, the tick kept across the pick', !L2.row && L2.ring.length === 0 && L2.ticks.join() === 'seat:Pilots*' && /^149/.test(L2.bar), L2, [p2])
  } finally { done(w); await close(w) }
}

say('ALL ERRS', JSON.stringify(ERRS))
dump('p-s5-results.json')
await closeAll()
