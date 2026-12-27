// WB9 — midnight with no move: the clock run past 00:00 with Inputs and Balances open and narrowed: every filter kept, the dates follow the day.
const L = await import('./fb-lib.mjs')
const P = await import('./fb-pages.mjs')
const { A, sleep, say, mk, check, row, shot } = L
A.lot('wb9', 'fb-wb9 v1')
const T0 = new Date(Date.UTC(2026, 11, 11, 15, 58, 30)) // 23:58:30 Singapore on 11 Dec 26
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const s = await mk(size, 'base', { clock: T0 })
  await A.signIn(s, 'ad')
  say(tag, 'clock now', await s.page.evaluate(() => new Date().toString()))
  /* Inputs, List: dates button, search typed */
  await A.go(s, 'inputs'); await sleep(800)
  if (await L.shown(s, '[data-testid="in-list"], #inListBtn')) {}
  const listBtn = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => e.getBoundingClientRect().width > 1 && e.textContent.trim() === 'List'); if (!b) return false; b.setAttribute('data-f344list', '1'); return true })
  if (listBtn) await A.press(s, '[data-f344list="1"]', null, 600)
  const range0 = await L.txt(s, '#inRangeBtn')
  const inSet = async () => { if (s.phone && !(await L.shown(s, '#inFSearch'))) await A.press(s, '#inFiltersBtn', null, 400); await A.typeIn(s, '#inFSearch', 'Reaper'); await sleep(300); const v = await L.val(s, '#inFSearch'); if (s.phone && await L.shown(s, '#inFiltersBtn')) { await shot(s, `${tag}-0-panel`); await A.press(s, '#inFiltersBtn', null, 400) } return v }
  const inVal = await inSet()
  const p1 = await shot(s, `${tag}-1-inputs-before`)
  const rangeBefore = await L.txt(s, '#inRangeBtn')
  /* Balances narrowed (the Leave War stays built) */
  await L.toBal(s); await L.balType(s, 'Reaper')
  const p2 = await shot(s, `${tag}-2-balances-before`)
  const bBefore = await L.bal(s)
  await A.go(s, 'inputs'); await sleep(800)
  if (listBtn) await A.press(s, '[data-f344list="1"]', null, 600)
  await inSet()
  say(tag, 'inputs re-set after the Balances visit', await L.val(s, '#inFSearch'), 'range', await L.txt(s, '#inRangeBtn'))
  /* past midnight */
  await s.p.ctx.clock.fastForward(120000); await sleep(1500)
  say(tag, 'clock now', await s.page.evaluate(() => new Date().toString()))
  const rangeAfter = await L.txt(s, '#inRangeBtn')
  const inAfter = await (async () => { if (s.phone && !(await L.shown(s, '#inFSearch')) && await L.shown(s, '#inFiltersBtn')) { await A.press(s, '#inFiltersBtn', null, 400); const v = await L.val(s, '#inFSearch'); await A.press(s, '#inFiltersBtn', null, 300); return v } return L.val(s, '#inFSearch') })()
  const p3 = await shot(s, `${tag}-3-inputs-after-midnight`)
  const btnAfter = await L.txt(s, '#inFiltersBtn')
  await A.go(s, 'leavewar'); await sleep(1000)
  const onBal = await L.shown(s, L.TT('bal-view-bal'))
  if (!onBal) await A.press(s, L.TT('lw-tab-balances'), null, 700)
  const bAfter = await L.bal(s)
  const p4 = await shot(s, `${tag}-4-balances-after`)
  row(`${tag} WB9: Inputs List — search kept across midnight; dates "${range0}"/"${rangeBefore}" -> "${rangeAfter}"`, inAfter === 'Reaper' ? 'PASS' : 'FAIL', { rangeBefore, rangeAfter, searchBefore: inVal, searchAfter: inAfter, filtersBtnAfter: btnAfter }, [p1, p3])
  row(`${tag} WB9: Balances — box across midnight (page rebuilt by leaving it; RECORD)`, 'RECORD', { before: { box: bBefore.box, people: bBefore.people }, after: { box: bAfter.box, people: bAfter.people, onBalancesOnReturn: onBal } }, [p2, p4])
  /* Balances kept alive: stay ON Balances across midnight */
  await L.balType(s, 'Reaper')
  await s.p.ctx.clock.fastForward(60000); await sleep(1200)
  const bStay = await L.bal(s)
  const p5 = await shot(s, `${tag}-5-balances-stayed`)
  row(`${tag} WB9: Balances narrowed, left on screen across another minute — box kept`, bStay.box === 'Reaper' ? 'PASS' : 'FAIL', { bStay: { box: bStay.box, people: bStay.people } }, [p5])
}
await A.finish()
