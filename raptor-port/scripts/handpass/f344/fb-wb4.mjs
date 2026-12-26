// WB4 — a bell line about a 149 man (Raven) tapped from Inputs, Logic, Balances, Edit Schedule, each filtered; the departed pages reopened;
// then a line about a 142 man — nothing clears.
const L = await import('./fb-lib.mjs')
const P = await import('./fb-pages.mjs')
const { A, sleep, say, mk, check, row, shot } = L
A.lot('wb4', 'fb-wb4 v1')
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const s = await mk(size, 'base')
  /* a 142 line: Hunter (142 admin) posts Reaper out */
  await A.signIn(s, 'ad2')
  const r = await L.postOut(s, 'Reaper', 'sans'); say('  Hunter posted Reaper (142)', r)
  await A.as(s, 'ad')
  const showed = await A.bellOpen(s, `${tag}-bell-all`)
  const b = await A.bellRead(s); say(tag, 'Saber bell', b && b.lines.map(l => l.words))
  await A.bellClose(s)
  for (const pg of P.PAGES) {
    const t = `${tag}-${pg}`
    await P.setFilter(s, pg)
    const before = await P.readFilter(s, pg)
    if (pg === 'inputs') await P.setFilter(s, pg)
    const p1 = await shot(s, `${t}-1-filtered-142`)
    await A.bellOpen(s)
    const hit = await A.lineTap(s, /Raven/, `${t}-2-tap-raven`)
    await sleep(900)
    const w = await A.where(s)
    const p3 = await shot(s, `${t}-3-landed`)
    say(t, 'landed', JSON.stringify(w), 'tap', hit)
    const all = await P.readAll(s)
    const whole = Object.entries(all).filter(([k, v]) => !P.isWhole(v)).map(([k]) => k)
    check(`${t} WB4: Raven (149) line tapped from ${pg}: bar 149, every page whole on reopening`, w.picked === '149' && whole.length === 0, { landed: w, before, all, notWhole: whole }, [p1, p3])
    await L.pickVia(s, 142)
  }
  /* a 142 line: nothing clears */
  for (const pg of ['inputs', 'logic', 'balances', 'editsched']) {
    const t = `${tag}-${pg}-142line`
    await P.setFilter(s, pg)
    const p1 = await shot(s, `${t}-1-filtered`)
    await A.bellOpen(s)
    const hit = await A.lineTap(s, /Reaper/, `${t}-2-tap`)
    await sleep(900)
    const w = await A.where(s)
    const p3 = await shot(s, `${t}-3-landed`)
    const after = await P.readFilter(s, pg)
    row(`${t} WB4: a 142 line (Reaper) tapped from ${pg} — nothing clears`, hit && w.picked === '142' && !P.isWhole(after) ? 'PASS' : (hit ? 'FAIL' : 'NOT WALKED'), { tapped: hit, landed: w, afterOnSamePage: after }, [p1, p3])
    await L.pickVia(s, 142)
  }
}
await A.finish()
