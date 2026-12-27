// p-s11 - walker P (phone 402, WebKit, touch), D3004-D3007 walk: S11 (the tap arrives from another squadron, another
// card, another page) on world H (Hunter's bell carries 149's line O and line K), and S12 (a second tap, his own tick put
// back, Undo of nothing) on world A as Kestrel. ONLY=S11,S12
import { say, FACT, close, closeAll, sleep, shot, go, users, dump, tap, navPages, curPage } from './p-lib.mjs'
import { ck, rec } from './p-more.mjs'
import { openAs, six, lineId, tapLine, tickSet, tickOnly, rings, headOf, showOf, foldsOf, bellOpen, openBell, closeBell, pressV, ticksNow } from './p-wlib.mjs'
say('p-s11 v1')
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const run = id => !ONLY.length || ONLY.includes(id)
const ERRS = []
const done = w => { if (w.errs.length) ERRS.push(...w.errs); say('  errs', JSON.stringify(w.errs)) }
const cleared = L => L.find === '' && /^Filter \(unlit\)/.test(L.filter) && L.ticks.length === 0 && !showOf(L.tree)
const ringOn = (L, pid, at = 'people') => L.ring.length === 1 && L.ring[0].pid === pid && L.ring[0].at.startsWith(at) && L.ring[0].whole

if (run('S11')) {
  const w = await openAs('H', 'ad2')
  try {
    const O = await lineId(w, /^Osprey149.*now SANS/), K = await lineId(w, /^Kestrel.*Given Plan of 142 · Saber/)
    FACT('S11.lines', { O, K })
    /* 1 */
    await tickSet(w, ['seat:Personnel'])
    const B1 = await six(w); const p1b = await shot(w, 'S11-1-before-142-personnel')
    const p1 = await tapLine(w, O.id, 'S11-1-osprey-line-from-142', 1400)
    const L1 = await six(w)
    ck('S11.1 Hunter on 142 with Personnel ticked taps 149\'s line about Osprey: 149 in view, search empty, every tick gone, Osprey ringed on People, whole ring in sight', /^149/.test(L1.bar) && cleared(L1) && ringOn(L1, 'osp9'), { before: { bar: B1.bar, filter: B1.filter, ticks: B1.ticks, head: headOf(B1.tree), show: showOf(B1.tree) }, after: L1 }, [p1b, ...p1])
    await sleep(6000)
    /* 2 - on 149 now; WSOs hides Kestrel (a Pilot) */
    await tickSet(w, ['seat:WSOs'])
    const B2 = await six(w); const p2b = await shot(w, 'S11-2-before-149-wsos')
    const p2 = await tapLine(w, K.id, 'S11-2-kestrel-line-from-149', 1400)
    const L2 = await six(w)
    ck('S11.2 Hunter on 149 with WSOs ticked (hides Kestrel) taps line K: 142 in view, every tick gone, search empty, Kestrel ringed on People', /^142/.test(L2.bar) && cleared(L2) && ringOn(L2, 'kes9'), { before: { bar: B2.bar, filter: B2.filter, ticks: B2.ticks, kesShown: /Kestrel/.test(B2.tree) }, after: L2 }, [p2b, ...p2])
    await sleep(6000)
    /* 3 - on 142; Pilots keeps Osprey */
    await tickSet(w, ['seat:Pilots'])
    const B3 = await six(w)
    const p3 = await tapLine(w, O.id, 'S11-3-osprey-line-keeping-tick', 1400)
    const L3 = await six(w)
    ck('S11.3 a tick that keeps Osprey (Pilots) on 142: the tick stays across the move to 149, "Filter · 1" lit, Osprey ringed', /^149/.test(L3.bar) && /^Filter · 1 \(lit\)/.test(L3.filter) && L3.ticks.join() === 'seat:Pilots*' && ringOn(L3, 'osp9') && L3.find === '', { before: { bar: B3.bar, filter: B3.filter, ticks: B3.ticks }, after: L3 }, p3)
    await sleep(6000)
    /* 4 - a hiding tick, then Admin's list of cards (the phone's back), the line tapped from there */
    await tickOnly(w, ['seat:WSOs'])
    const B4 = await six(w)
    const pb = await pressV(w, '.adm-back', 'S11-4-a-back-to-cards', 600)
    const cards = await w.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))
    const p4 = await tapLine(w, O.id, 'S11-4-osprey-line-from-cards', 1400)
    const L4 = await six(w)
    ck('S11.4 from Admin\'s list of cards, with WSOs ticked on Users: Users drilled straight in, ticks gone, Osprey ringed', L4.page === 'admin' && /TOP/.test(L4.tree) && cleared(L4) && ringOn(L4, 'osp9'), { before: { filter: B4.filter, ticks: B4.ticks }, cards, after: L4 }, [...pb, ...p4])
    await sleep(6000)
    /* 5 - the control: a tick across leaving Admin with no tap; then the line from the schedule */
    const pages = await navPages(w); FACT('S11.pages', pages)
    const other = (pages.find(p => /^viewsched:/.test(p)) || pages.find(p => !/^admin:/.test(p)) || '').split(':')[0]
    await tickOnly(w, ['seat:WSOs'])
    const C0 = await six(w)
    await go(w, other); await sleep(600); await users(w)
    const C1 = await six(w); const pc = await shot(w, 'S11-5-control-back-on-users')
    rec('S11.5 control: a WSOs tick set on Users, then the ' + other + ' page and back with no bell tap - does the tick survive leaving Admin?', { before: { filter: C0.filter, ticks: C0.ticks }, after: { filter: C1.filter, ticks: C1.ticks, show: showOf(C1.tree), head: headOf(C1.tree) } }, [pc])
    ck('S11.5 control: the Filter button, the panel and the Showing line agree after the trip', (C1.ticks.length ? /Filter · \d/.test(C1.filter) && !!showOf(C1.tree) : /^Filter \(unlit\)/.test(C1.filter) && !showOf(C1.tree)), { filter: C1.filter, ticks: C1.ticks, show: showOf(C1.tree) })
    if (!C1.ticks.length) await tickSet(w, ['seat:WSOs'])
    await go(w, other); await sleep(600)
    const at = await curPage(w)
    const p5 = await tapLine(w, O.id, 'S11-5-osprey-line-from-' + other, 1500)
    const L5 = await six(w)
    ck('S11.5 from the ' + other + ' page with a hiding tick set: Admin → Users opens, Osprey ringed and in view; button, panel and Showing line agree (no tick)', L5.page === 'admin' && cleared(L5) && ringOn(L5, 'osp9'), { from: at, after: L5 }, p5)
  } finally { done(w); await close(w) }
}

if (run('S12')) {
  const w = await openAs('A', 'ad9')
  try {
    const O = await lineId(w, /^Osprey.*now SANS/)
    const undo = () => w.page.evaluate(() => [...document.querySelectorAll('#undoBtn, #redoBtn')].map(b => b.id + ':' + (b.disabled ? 'greyed' : 'live') + ':' + (b.title || '') + ':' + (b.getAttribute('aria-label') || '')).join(' | '))
    const U0 = await undo()
    /* 1 */
    await tickSet(w, ['seat:WSOs'])
    const p1 = await tapLine(w, O.id, 'S12-1-landing', 1200)
    const t0 = Date.now()
    const L1 = await six(w, { panel: false })
    const U1 = await undo()
    ck('S12.1 a fresh sign-in, WSOs ticked, tap line O: ticks gone, Osprey ringed; Undo and Redo exactly as before (greyed)', L1.find === '' && /^Filter \(unlit\)/.test(L1.filter) && L1.ring.length === 1 && L1.ring[0].pid === 'osp9' && U0 === U1 && /undoBtn:greyed/.test(U1), { U0, U1, L1 }, p1)
    /* 2 - within the six seconds, his own tick back */
    await tickSet(w, ['seat:WSOs'])
    const t2 = Date.now() - t0
    const L2a = await six(w, { panel: false }); const p2a = await shot(w, 'S12-2-tick-back')
    await sleep(1500)
    const L2b = await six(w, { panel: false }); const p2b = await shot(w, 'S12-2-tick-back-1500ms-on')
    const hidden = L => !/Osprey/.test(L.tree) && /^Filter · 1 \(lit\)/.test(L.filter) && L.ring.length === 0
    ck(`S12.2 WSOs ticked again by hand ${t2} ms after the landing: Osprey hides at once and stays hidden, "Filter · 1" lit, no ringed row`, hidden(L2a) && hidden(L2b), { t2, L2a: { filter: L2a.filter, ring: L2a.ring, tree: L2a.tree }, L2b: { filter: L2b.filter, ring: L2b.ring, tree: L2b.tree } }, [p2a, p2b])
    /* 3 - still inside the six seconds: another Admin card and back; another page and back */
    const pb = await pressV(w, '.adm-back', 'S12-3-a-back-to-cards', 400)
    await users(w)
    const t3a = Date.now() - t0
    const L3a = await six(w); const p3a = await shot(w, 'S12-3-b-into-users-again')
    const pages = await navPages(w); const other = (pages.find(p => /^viewsched:/.test(p)) || '').split(':')[0] || 'viewsched'
    await go(w, other); await users(w)
    const t3b = Date.now() - t0
    const L3b = await six(w); const p3b = await shot(w, 'S12-3-c-back-from-' + other)
    const kept = L => L.ticks.join() === 'seat:WSOs*' && !/Osprey/.test(L.tree) && L.ring.length === 0 && !foldsOf(L.tree).some(f => /▾/.test(f))
    ck(`S12.3 back from the cards (${t3a} ms after the landing): his tick as he left it, Osprey hidden, no ring, no fold re-opened (not the landing run twice)`, kept(L3a), { L3a }, [...pb, p3a])
    /* (S11.5's control: a tick does not survive a trip to another page even with no bell tap - so on the page trip the
       landing running twice shows only as a ring or a fold opened by itself) */
    ck(`S12.3 back from the ${other} page (${t3b} ms after the landing): no ring and no fold re-opened (the landing not run twice); RECORD the ticks (the control says a page trip clears them)`, L3b.ring.length === 0 && !foldsOf(L3b.tree).some(f => /▾/.test(f)), { ticks: L3b.ticks, filter: L3b.filter, L3b }, [p3b])
    /* the page trip again, fast, so it falls inside the six seconds */
    await sleep(6500)
    const pq = await tapLine(w, O.id, 'S12-3-d-landing-again', 100)
    const tq = Date.now()
    /* the trip by its fastest presses: the ☰ menu, the page, the ☰ menu, Admin, the Users card */
    const fast = async page => { await w.page.locator('#burger').tap(); await w.page.locator(`#drawerNav a[data-page="${page}"]`).waitFor({ state: 'visible', timeout: 3000 }); await w.page.locator(`#drawerNav a[data-page="${page}"]`).tap(); await w.page.waitForFunction(x => window.CURPAGE === x, page, { timeout: 4000 }) }
    await fast(other); await fast('admin')
    const usersCard = w.page.locator('#page-admin button.adm-cat').filter({ visible: true }).filter({ hasText: /^\s*Users/ }).first()
    if (await usersCard.count()) await usersCard.tap()
    await w.page.locator('#accTop').waitFor({ state: 'visible', timeout: 4000 })
    const t3c = Date.now() - tq
    const L3c = await six(w, { panel: false }); const p3c = await shot(w, 'S12-3-e-fast-page-trip')
    const t3d = Date.now() - tq
    ck(`S12.3 (fast) landing, then the ${other} page and back ${t3c} ms after the landing (read by ${t3d} ms): no ring, no fold re-opened, Osprey not ringed by itself`, L3c.ring.length === 0 && !foldsOf(L3c.tree).some(f => /▾/.test(f)), { t3c, t3d, filter: L3c.filter, tree: L3c.tree }, [...pq, p3c])
    /* 4 - past six seconds, the same line again */
    await sleep(6500)
    await tickSet(w, ['seat:WSOs'])
    const p4 = await tapLine(w, O.id, 'S12-4-second-tap', 100)
    const t4 = Date.now()
    const r40 = await rings(w); await sleep(Math.max(0, t4 + 3000 - Date.now())); const r4a = await rings(w); await sleep(Math.max(0, t4 + 7000 - Date.now())); const r4b = await rings(w)
    const L4 = await six(w)
    ck('S12.4 past six seconds, WSOs ticked again, the same line a second time: the ticks go again, Osprey ringed again', L4.ticks.length === 0 && /^Filter \(unlit\)/.test(L4.filter) && r40.length === 1 && r40[0].pid === 'osp9' && r40[0].whole, { atLanding: r40, L4 }, p4)
    ck('S12.4 the second ring lasts its own six seconds (there at 3 s after the tap, gone by 7 s)', r4a.length === 1 && r4b.length === 0, { at3s: r4a, at7s: r4b })
    /* 5 - two taps quickly on the line (a phone's two taps) */
    await tickSet(w, ['seat:WSOs'])
    await openBell(w)
    const box = await w.page.locator(`[data-testid="${O.id}"]`).boundingBox()
    const watch = w.page.evaluate(() => new Promise(res => { const log = []; const t0 = performance.now(); const f = () => { const n = document.querySelector('#accNoMatch'); const r = n && n.getBoundingClientRect(); log.push([Math.round(performance.now() - t0), !!(r && r.height > 0), document.querySelectorAll('.acc-ring').length]); if (performance.now() - t0 < 2500) requestAnimationFrame(f); else res(log) }; requestAnimationFrame(f) }))
    await w.page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
    await sleep(130)
    const hit2 = await w.page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.id || e.className || e.tagName).toString().slice(0, 60) : null }, [box.x + box.width / 2, box.y + box.height / 2])
    await w.page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
    await sleep(40); const p5a = await shot(w, 'S12-5-two-taps-tap')
    const log = await watch
    await sleep(600); const p5b = await shot(w, 'S12-5-two-taps')
    const L5 = await six(w)
    const nm = log.filter(x => x[1]).length, maxRing = Math.max(...log.map(x => x[2]))
    ck('S12.5 two quick taps on the line: one landing\'s result - ticks gone, one ringed row, "Nobody matches." never drawn in the frames watched', L5.ticks.length === 0 && L5.ring.length === 1 && L5.ring[0].pid === 'osp9' && nm === 0 && maxRing <= 1, { secondTapLandedOn: hit2, framesWithNobodyMatches: nm, frames: log.length, maxRings: maxRing, L5 }, [p5a, p5b])
    rec('S12.5 where the second tap landed: the bell had shut after the first, so the second fell on the page under the finger - the row it opened, if any', { secondTapLandedOn: hit2, rowOpen: L5.row })
    /* 6 */
    const U6 = await undo()
    rec('S12.6 Undo after a landing: NOT WALKED as a press - on a fresh sign-in the top bar\'s Undo is greyed (the set-up\'s post out was made in another session, and Undo clears at sign-out, D148); the landing left Undo and Redo as they were', { before: U0, now: U6 })
  } finally { done(w); await close(w) }
}

say('ALL ERRS', JSON.stringify(ERRS))
dump('p-s11-results.json')
await closeAll()
