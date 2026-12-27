// rr-a-w16 v1 (walker A) — W16 Approvals / Balances in front (RECORD), W1n the note over the changed cell (RECORD),
// W20 five fast Undos then five fast Redos, W21 leave and come back, reload, another person
import * as L from './rr-a-lib.mjs'
const { sleep, say, shot, check, row, G, brief, setView, press, dayAt } = L
console.log('rr-a-w16 v1')
const DAY = '2026-02-09'
const maxY = s => s.page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
const where = s => s.page.evaluate(() => ({ page: window.CURPAGE, y: Math.round(scrollY),
  tab: ['grid', 'approvals', 'balances'].filter(t => { const e = document.querySelector(`[data-testid="lw-tab-${t}"]`); return e && (e.classList.contains('on') || e.getAttribute('aria-selected') === 'true' || e.classList.contains('active')) }),
  gridDrawn: [...document.querySelectorAll('#page-leavewar [data-testid^="row-"]')].some(e => e.getBoundingClientRect().height > 0) }))

// ---- W16: Approvals / Balances in front
for (const tab of ['approvals', 'balances']) {
  const { s, ids } = await L.world(L.DESK, 'w16-' + tab)
  const pid = ids[ids.length - 1]
  await L.placeLL(s, pid, DAY, `w16${tab[0]}-01`)
  await setView(s, { y: 0 })
  const g0 = await G(s, pid, DAY)
  await press(s, `[data-testid="lw-tab-${tab}"]`, `w16${tab[0]}-02-tab`, 1200)
  const w0 = await where(s)
  await shot(s, `w16${tab[0]}-02b-before-undo`)
  await L.undo(s, `w16${tab[0]}-03-undo`, 1800)
  const w1 = await where(s)
  await shot(s, `w16${tab[0]}-03b-after-undo`)
  row(`W16 ${tab} in front, Undo pressed there (RECORD what moves): the page y ${w0.y} -> ${w1.y}; what is up: ${JSON.stringify(w1.tab)} grid drawn ${w1.gridDrawn}`, 'RECORD', { before: w0, after: w1 })
  await sleep(3500)
  const w2 = await where(s)
  row(`W16 ${tab} later (3.5 s): anything moved? y ${w1.y} -> ${w2.y}`, 'RECORD', { w1, w2 })
  // now the Grid tab: where does the grid stand?
  await press(s, '[data-testid="lw-tab-grid"]', `w16${tab[0]}-04-grid`, 1500)
  const g1 = await G(s, pid, DAY)
  row(`W16 ${tab}: Grid pressed afterwards (RECORD): his row in view ${g1.inView}, y ${g0.y} -> ${g1.y}, x ${g0.x} -> ${g1.x}, cell "${g1.col?.text}"`, 'RECORD', { before: brief(g0), after: brief(g1) })
  await sleep(4000)
  const g2 = await G(s, pid, DAY)
  row(`W16 ${tab}: Grid after 4 s more (does it jump later?) y ${g1.y} -> ${g2.y}`, 'RECORD', { g1: brief(g1), g2: brief(g2) })
  // Redo with the grid in front and his row out of view
  await L.redo(s, `w16${tab[0]}-05-redo-grid`, 1800)
  const g3 = await G(s, pid, DAY)
  row(`W16 ${tab}: Redo pressed on the Grid afterwards: row in view ${g3.inView}, cell "${g3.col?.text}"`, 'RECORD', { g2: brief(g2), g3: brief(g3) })
}

// ---- W1n: the passing note against the changed cell — the day under the note's place, the row landing at the foot
{
  const { s, ids } = await L.world(L.DESK, 'w1n')
  const pid = ids[ids.length - 1]
  await L.placeLL(s, pid, DAY, 'w1n-01')
  await setView(s, { y: 0 })
  // put the day's column about 150px left of the window's middle
  const g = await G(s, pid, DAY)
  const want = Math.round(innerWidthOf(await s.page.evaluate(() => innerWidth)) / 2 - 20)
  await setView(s, { x: g.x + (g.col.left - want) })
  const b = await G(s, pid, DAY)
  await shot(s, 'w1n-02-before')
  await L.undo(s, 'w1n-03-undo', 1200)
  const a = await G(s, pid, DAY)
  row(`W1n Undo landing the row at the foot with its day under the note: the note covers the changed cell: ${a.cellCovered}`, 'RECORD', { before: brief(b), after: brief(a), toast: a.toast, dayCell: a.col && [a.col.left, a.col.right], row: [a.rowTop, a.rowBottom] })
  await sleep(6000)
  const c = await G(s, pid, DAY)
  row('W1n 6 s later: the note gone?', 'RECORD', { toast: c.toast })
}
function innerWidthOf(w) { return w }

// ---- W20: five fast Undos, then five fast Redos
{
  const { s, ids } = await L.world(L.DESK, 'w20')
  const men = [ids[0], ids[ids.length - 1], ids[24], ids[2], ids[ids.length - 4]]
  const days = ['2026-02-09', '2026-02-10', '2026-02-11', '2026-02-12', '2026-02-13']
  for (let i = 0; i < 5; i++) await L.placeLL(s, men[i], days[i], `w20-p${i}`)
  const txt = async () => { const o = []; for (let i = 0; i < 5; i++) o.push(await L.cellText(s, men[i], days[i])); return o }
  say('  placed:', await txt(), men)
  await setView(s, { y: 0 })
  const ub = await L.boxOf(s, '#undoBtn'), rb = await L.boxOf(s, '#redoBtn')
  const click = async b => { await s.page.mouse.click(b.x + b.w / 2, b.y + b.h / 2) }
  await shot(s, 'w20-01-before')
  for (let i = 0; i < 5; i++) { await click(ub); await sleep(120) }
  await shot(s, 'w20-02-after5undo-0')
  await sleep(2500)
  const u = await txt()
  const gU = await G(s, men[0], days[0])
  const gU2 = await (async () => { await sleep(1200); return G(s, men[0], days[0]) })()
  const btn = await s.page.evaluate(() => ({ undoDis: document.getElementById('undoBtn').disabled, redoDis: document.getElementById('redoBtn').disabled }))
  await shot(s, 'w20-03-after5undo')
  check('W20 five fast Undos: all five LLs gone, the last step (first placed man) in view, grid settled, Undo greyed / Redo lit', u.every(t => !/LL/.test(t || '')) && gU.inView && Math.abs(gU.y - gU2.y) < 2 && btn.undoDis && !btn.redoDis, { cells: u, firstMan: brief(gU), later: brief(gU2), btn })
  for (let i = 0; i < 5; i++) { await click(rb); await sleep(120) }
  await shot(s, 'w20-04-after5redo-0')
  await sleep(2500)
  const r = await txt()
  const last = men[4]
  const gR = await G(s, last, days[4])
  const gR2 = await (async () => { await sleep(1200); return G(s, last, days[4]) })()
  const btn2 = await s.page.evaluate(() => ({ undoDis: document.getElementById('undoBtn').disabled, redoDis: document.getElementById('redoBtn').disabled }))
  await shot(s, 'w20-05-after5redo')
  check('W20 five fast Redos: all five LLs back, the last step (fifth man) in view and his day in view, grid settled, Redo greyed', r.every(t => /LL/.test(t || '')) && gR.inView && gR.col && gR.col.inView && Math.abs(gR.y - gR2.y) < 2 && btn2.redoDis && !btn2.undoDis, { cells: r, lastMan: brief(gR), later: brief(gR2), btn: btn2 })
  // blank months? count drawn cells in view
  const cells = await s.page.evaluate(() => [...document.querySelectorAll('#page-leavewar [data-testid^="cell-"]')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.right > 0 && b.left < innerWidth && b.bottom > 0 && b.top < innerHeight }).length)
  row('W20 cells drawn in view after the Redos (not blank)', cells > 100 ? 'PASS' : 'FAIL', { cells })
}

// ---- W21: leave and come back, no re-ask; a reload; another person
{
  const { s, ids } = await L.world(L.DESK, 'w21')
  const pid = ids[ids.length - 1]
  await L.placeLL(s, pid, DAY, 'w21-01')
  await setView(s, { y: 0 })
  await L.goTo(s, 'inputs'); await sleep(800)
  await L.undo(s, 'w21-02-undo', 1800)
  const a = await G(s, pid, DAY)
  say('  after Undo', brief(a))
  await sleep(6000)
  await setView(s, { y: 0 })
  const away = await G(s, pid, DAY)
  await L.goTo(s, 'inputs'); await sleep(900)
  await L.goTo(s, 'leavewar'); await sleep(1800)
  await shot(s, 'w21-03-back')
  const back = await G(s, pid, DAY)
  check('W21 leave the war and come back without Undo: it reopens where he left it (y unchanged), no second move', Math.abs(back.y - away.y) < 2 && !back.inView, { left: brief(away), back: brief(back) })
  // reload
  await s.page.reload(); await s.page.waitForSelector('#luser, #vWeek .day', { timeout: 30000 }); await sleep(1200)
  const needSign = await L.shown(s, '#luser')
  if (needSign) { await L.signIn(s, 'ad') }
  await L.goTo(s, 'leavewar'); await sleep(1800)
  const rl = await G(s, pid, DAY)
  const btn = await s.page.evaluate(() => ({ undoDis: document.getElementById('undoBtn')?.disabled, redoDis: document.getElementById('redoBtn')?.disabled }))
  await shot(s, 'w21-04-reload')
  check(`W21 reload (sign-in asked again: ${needSign}): the Undo list greyed and the page moved nothing (y ${rl.y})`, btn.undoDis === true && rl.y === 0 && !rl.inView, { rl: brief(rl), btn })
  // another person
  await L.as(s, 'us'); await L.goTo(s, 'leavewar'); await sleep(1800)
  const ur = await s.page.evaluate(() => ({ y: Math.round(scrollY), page: window.CURPAGE }))
  await shot(s, 'w21-05-ranger')
  check('W21 sign out and in as another person (Ranger): the war opens at its normal landing, y 0', ur.page === 'leavewar' && ur.y === 0, ur)
}
await L.finish()
