// WB8 control — no switch, no pick: a word typed on Edit Schedule, then View-only Sched opened by its tab: its box and lit pucks.
const L = await import('./fb-lib.mjs')
const P = await import('./fb-pages.mjs')
const { A, sleep, say, mk, check, row, shot } = L
A.lot('wb8c', 'fb-wb8c v1')
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const s = await mk(size, 'base')
  await A.signIn(s, 'ad')
  await P.setFilter(s, 'editsched', 'Reaper')
  const e1 = { v: await L.val(s, '#searchE'), hl: await s.page.evaluate(() => document.querySelectorAll('.puck.hl').length) }
  await A.go(s, 'viewsched'); await sleep(1000)
  const v = { box: await L.val(s, '#searchV'), hl: await s.page.evaluate(() => document.querySelectorAll('.puck.hl').length) }
  const p = await shot(s, `${tag}-ctl-viewsched`)
  row(`${tag} WB8 control: word typed on Edit Schedule, View-only Sched opened by its tab (no pick, no switch)`, 'RECORD', { editSched: e1, viewOnly: v }, [p])
  await A.go(s, 'editsched'); await sleep(1000)
  const e2 = { v: await L.val(s, '#searchE'), hl: await s.page.evaluate(() => document.querySelectorAll('.puck.hl').length) }
  row(`${tag} WB8 control: back on Edit Schedule`, 'RECORD', { editSched: e2 })
}
await A.finish()
