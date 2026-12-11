// WB2 — Balances hidden (Help / Edit Schedule shown) at the pick: 149 alone, and 149 then 142; back by the tab / the ☰.
const L = await import('./fb-lib.mjs')
const { A, sleep, say, mk, check, row, shot } = L
A.lot('wb2', 'fb-wb2 v1')
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const s = await mk(size, 'base')
  await A.signIn(s, 'ad')
  for (const [other, route] of [['help', 'only149'], ['editsched', 'there-and-back']]) {
    const t = `${tag}-${other}-${route}`
    await L.toBal(s)
    await A.press(s, L.TT('bal-view-taken'), null, 500)
    const whole = await L.bal(s)
    const nm = whole.first[0].replace(/[A-Z]{2,3}$/, '')
    const nar = await L.balType(s, nm)
    await A.go(s, other); await sleep(800)
    const p1 = await shot(s, `${t}-1-on-${other}`)
    await L.pickVia(s, 149, `${t}-2-pick149`)
    if (route === 'there-and-back') { await sleep(700); await L.pickVia(s, 142, `${t}-2b-pick142`) }
    await sleep(15000)
    await A.go(s, 'leavewar')
    const onTab = await L.shown(s, L.TT('bal-view-bal')); say('  Leave War returns on Balances without a press:', onTab)
    await L.recBal(s)
    if (!onTab) await A.press(s, L.TT('lw-tab-balances'), null, 0)
    // back by the tab (desktop) / the ☰ (phone): A.go does the right route per device
    const first = await L.bal(s)
    const p3 = await shot(s, `${t}-3-leavewar-first`)
    await sleep(900)
    const rec = await L.recStop(s)
    const a = await L.bal(s); const bar = await L.barNum(s)
    const p4 = await shot(s, `${t}-4-leavewar-settled`)
    const wantBar = route === 'only149' ? '149' : '142'
    const boxOk = x => x.box === '' || x.box === null
    check(`${t} WB2: narrowed ${whole.people}->${nar.people} before; after the hidden pick ${route}: bar ${wantBar}, box empty, Days taken kept, whole`, nar.people >= 1 && nar.people < whole.people && bar === wantBar && boxOk(a) && a.viewTaken === 'true' && a.people >= whole.people - 5 && a.people > nar.people, { onTabOnReturn: onTab, whole, nar, first, after: a, bar, frames: L.short(rec).slice(0, 6) }, [p1, p3, p4])
    // the first read after arrival: was there any frame with the old word / narrowed list?
    const badFrames = rec.filter(e => e.page === 'leavewar' && ((e.box && e.box !== '') || e.n === nar.people))
    row(`${t} WB2: frames of the Leave War with the old words or narrowed list`, badFrames.length ? 'FAIL' : 'PASS', { count: badFrames.length, frames: L.short(badFrames).slice(0, 4), allFrames: L.short(rec).slice(0, 8) })
    if (route === 'only149') await L.pickVia(s, 142)
    await A.go(s, 'leavewar'); await sleep(800); if (!(await L.shown(s, L.TT('bal-view-bal')))) await A.press(s, L.TT('lw-tab-balances'), null, 600)
    await A.press(s, L.TT('bal-view-bal'), null, 400)
  }
}
await A.finish()
