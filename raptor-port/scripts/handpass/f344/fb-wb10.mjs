// WB10 — sign out on 149 with Balances and the week's boxes filtered; Kestrel signs in on the same browser, then Saber again: no box holds the earlier words.
const L = await import('./fb-lib.mjs')
const P = await import('./fb-pages.mjs')
const { A, sleep, say, mk, check, row, shot } = L
A.lot('wb10', 'fb-wb10 v1')
const readBox = async (s, pg) => { const r = await P.readFilter(s, pg); return r }
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const s = await mk(size, 'base')
  await A.signIn(s, 'ad')
  await L.pickVia(s, 149)
  await P.setFilter(s, 'viewsched', 'Osprey')
  const set = { viewsched: await L.val(s, '#searchV') }
  await P.setFilter(s, 'balances', 'Osprey')
  set.balances = (await L.bal(s)).box
  await P.setFilter(s, 'editsched', 'Osprey')
  set.editsched = await L.val(s, '#searchE')
  const hl = await s.page.evaluate(() => document.querySelectorAll('.puck.hl').length)
  const p0 = await shot(s, `${tag}-0-saber-149-filtered`)
  say(tag, 'set before sign-out', JSON.stringify(set), 'lit', hl)
  for (const [who, pw] of [['ad9', 'Kestrel'], ['ad', 'Saber again']]) {
    await A.as(s, who)
    const p1 = await shot(s, `${tag}-1-${pw.split(' ')[0]}-in`)
    const bar = await L.barNum(s)
    const reads = {}
    for (const pg of ['editsched', 'viewsched', 'balances']) { reads[pg] = await P.readFilter(s, pg); await shot(s, `${tag}-2-${pw.split(' ')[0]}-${pg}`) }
    const bad = Object.entries(reads).filter(([k, v]) => !P.isWhole(v)).map(([k]) => k)
    check(`${tag} WB10: after sign-in as ${pw} (bar ${bar}) no box holds Saber's earlier words`, bad.length === 0, { bar, reads, bad }, [p1])
  }
}
await A.finish()
