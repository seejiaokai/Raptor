// WB7 — roles. Ranger (View of 149): his Balances filtered, pick 149 — View-only Sched's box; pick back; Balances kept? Hunter (Plan 149, View 150).
const L = await import('./fb-lib.mjs')
const P = await import('./fb-pages.mjs')
const { A, sleep, say, mk, check, row, shot } = L
A.lot('wb7', 'fb-wb7 v1')
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const s = await mk(size, 'w150')
  /* Ranger */
  await A.signIn(s, 'us')
  say(tag, 'Ranger offered', JSON.stringify(await A.menuOrder(s).catch(() => null)), 'page', await A.curPage(s))
  const hasLW = await (async () => { await A.go(s, 'leavewar'); await sleep(1200); return L.shown(s, L.TT('lw-tab-balances')) })()
  let balSet = null
  if (hasLW) { await A.press(s, L.TT('lw-tab-balances'), null, 700); balSet = await L.balType(s, 'Reaper'); await shot(s, `${tag}-r1-balances-142`) }
  say(tag, 'Ranger leave war balances', hasLW, JSON.stringify(balSet))
  await L.pickVia(s, 149, `${tag}-r2-pick149`); await sleep(800)
  const w1 = await A.where(s)
  const pv = await L.shown(s, '#searchV')
  let v1 = null
  if (pv) { await A.typeIn(s, '#searchV', 'Kestrel'); await sleep(500); v1 = { v: await L.val(s, '#searchV'), hl: await s.page.evaluate(() => document.querySelectorAll('.puck.hl').length) } }
  await shot(s, `${tag}-r3-viewsched-149-typed`)
  await L.pickVia(s, 142, `${tag}-r4-pick142`); await sleep(800)
  const w2 = await A.where(s)
  await A.go(s, 'viewsched'); await sleep(900)
  const v2 = await L.val(s, '#searchV')
  await shot(s, `${tag}-r5-viewsched-142`)
  let balAfter = null
  if (hasLW) { await A.go(s, 'leavewar'); await sleep(900); if (!(await L.shown(s, L.TT('bal-view-bal')))) await A.press(s, L.TT('lw-tab-balances'), null, 600); balAfter = await L.bal(s); await shot(s, `${tag}-r6-balances-after`) }
  check(`${tag} WB7 Ranger: View-only Sched's box clears on arriving at 149 and on return to 142`, pv && v1 && v1.hl > 0 && (v2 === '' || v2 === null), { landed149: w1, typed: v1, landed142: w2, viewsched142: v2 }, [])
  row(`${tag} WB7 Ranger: his own Balances after a View pick (reading shown to him)`, 'RECORD', { hasLW, before: balSet && { box: balSet.box, people: balSet.people }, after: balAfter && { box: balAfter.box, people: balAfter.people, taken: balAfter.viewTaken } })
  await A.signOut(s)
  /* Hunter */
  await A.signIn(s, 'ad2')
  say(tag, 'Hunter offered', JSON.stringify(await A.menuOrder(s).catch(() => null)))
  await P.setFilter(s, 'inputs', 'Reaper')
  const inb = await L.val(s, '#inFSearch'); const ib = await L.txt(s, '#inFiltersBtn')
  await L.pickVia(s, 149, `${tag}-h1-inputs-149`); await sleep(700)
  const wi = await A.where(s)
  const ia = await P.readFilter(s, 'inputs')
  check(`${tag} WB7 Hunter: Inputs 142 -> 149 cleared`, wi.picked === '149' && P.isWhole(ia), { before: { inb, ib }, landed: wi, after: ia }, [])
  await P.setFilter(s, 'quals' === 'x' ? 'inputs' : 'logic', 'Kestrel')
  const lgb = await L.val(s, '#lgSearch'); await shot(s, `${tag}-h2-logic-149-typed`)
  await L.pickVia(s, 150, `${tag}-h3-pick150`); await sleep(900)
  const w150 = await A.where(s); const nav = await s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.page))
  row(`${tag} WB7 Hunter: 149 -> 150 (View only) — where he lands`, 'RECORD', { landed: w150, bar: await L.barNum(s), pagesOffered: nav, logicTypedBefore: lgb }, [])
  await shot(s, `${tag}-h4-150-landed`)
  await L.pickVia(s, 142, `${tag}-h5-pick142`); await sleep(700)
  await P.setFilter(s, 'logic', 'rest')
  await L.pickVia(s, 149, `${tag}-h6-logic-142-to-149`); await sleep(700)
  const la = await P.readFilter(s, 'logic')
  check(`${tag} WB7 Hunter: Logic 142 -> 149 cleared`, P.isWhole(la), { after: la, bar: await L.barNum(s) }, [])
  await A.signOut(s)
}
await A.finish()
