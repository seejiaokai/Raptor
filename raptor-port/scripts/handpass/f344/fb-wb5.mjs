// WB5 — "Edit on 142 →" from 149's Admin → Users after Balances, Logic, Edit Schedule, Inputs filtered on 149.
const L = await import('./fb-lib.mjs')
const P = await import('./fb-pages.mjs')
const { A, sleep, say, mk, check, row, shot } = L
A.lot('wb5', 'fb-wb5 v1')
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const s = await mk(size, 'base')
  await A.signIn(s, 'ad')
  await L.pickVia(s, 149)
  const set = {}
  for (const pg of ['inputs', 'logic', 'balances', 'editsched']) {
    await P.setFilter(s, pg, 'Kestrel')
    if (pg === 'balances') set[pg] = await L.bal(s)
    else if (pg === 'editsched') set[pg] = { v: await L.val(s, '#searchE'), hl: await s.page.evaluate(() => document.querySelectorAll('.puck.hl').length) }
    else if (pg === 'logic') set[pg] = await L.val(s, '#lgSearch')
    else set[pg] = await L.val(s, '#inFSearch')
    await shot(s, `${tag}-0-set-${pg}`)
  }
  say(tag, 'set on 149 (read in place)', JSON.stringify(set))
  await A.users(s)
  const sel = await A.openRow(s, 'Hunter')
  const p1 = await shot(s, `${tag}-1-hunter-short-row`)
  const btn = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button, a')].find(e => e.getBoundingClientRect().width > 1 && /Edit on 142/.test(e.textContent)); if (!b) return null; b.setAttribute('data-f344edit', '1'); return b.textContent.trim() })
  say(tag, 'row', sel, 'button', btn)
  if (!btn) { row(`${tag} WB5 Edit on 142`, 'NOT WALKED', { why: 'no button', sel }, [p1]); continue }
  await A.press(s, '[data-f344edit="1"]', `${tag}-2-edit-on-142`, 1200)
  const w = await A.where(s)
  const p3 = await shot(s, `${tag}-3-landed`)
  const all = await P.readAll(s, ['balances', 'logic', 'inputs', 'editsched'])
  const q = await (async () => { await A.go(s, 'quals'); await sleep(700); return { filter: await L.val(s, '#qFilter') } })()
  const notWhole = Object.entries(all).filter(([k, v]) => !P.isWhole(v)).map(([k]) => k)
  check(`${tag} WB5: Edit on 142 from 149's Users — Admin opens (${w.page}), bar ${w.picked}, Balances/Logic/Inputs/Edit Schedule/Quals whole on 142`, w.picked === '142' && w.page === 'admin' && notWhole.length === 0 && q.filter === '', { landed: w, all, quals: q, notWhole }, [p1, p3])
}
await A.finish()
