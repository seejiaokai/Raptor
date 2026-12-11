// WB1 — Balances: Days taken pressed, "Find a person" narrowed; pick 149, back; the same from the Balances view.
const L = await import('./fb-lib.mjs')
const { A, sleep, say, mk, check, row, shot } = L
A.lot('wb1', 'fb-wb1 v1')
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const s = await mk(size, 'base')
  await A.signIn(s, 'ad')
  for (const view of ['taken', 'bal']) {
    const t = `${tag}-${view}`
    await L.toBal(s)
    if (view === 'taken') await A.press(s, L.TT('bal-view-taken'), null, 600)
    const whole = await L.bal(s)
    const nm = whole.first[0].replace(/[A-Z]{2,3}$/, '')
    const nar = await L.balType(s, nm)
    const p1 = await shot(s, `${t}-1-142-narrowed`)
    const focusBefore = nar.focus
    await L.pickVia(s, 149, `${t}-2-pick149`)
    await sleep(500)
    const a = await L.bal(s); const bar = await L.barNum(s)
    const p2 = await shot(s, `${t}-3-149-settled`)
    const wantTaken = view === 'taken' ? 'true' : 'false'
    const okBox = a.box === '' || a.box === null
    check(`${t} WB1: 142 narrowed (people ${whole.people} -> ${nar.people}) and the pick to 149 clears the box, view kept, 149 whole`, nar.people >= 1 && nar.people < whole.people && bar === '149' && okBox && (s.phone ? !a.boxDrawn : a.boxDrawn) && a.viewTaken === wantTaken && a.people > nar.people, { whole, nar, after149: a, bar, focusBefore }, [p1, p2])
    await L.pickVia(s, 142, `${t}-4-back142`); await sleep(500)
    const b = await L.bal(s); const bar2 = await L.barNum(s)
    const p4 = await shot(s, `${t}-5-142-settled`)
    check(`${t} WB1: back on 142 whole, box empty, view kept`, bar2 === '142' && (b.box === '' || b.box === null) && b.viewTaken === wantTaken && b.people === whole.people, { b, bar2 }, [p4])
    if (view === 'taken') await A.press(s, L.TT('bal-view-bal'), null, 500)
  }
}
await A.finish()
