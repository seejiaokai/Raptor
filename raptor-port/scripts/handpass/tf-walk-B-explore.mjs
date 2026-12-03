/* walker B: first look at the screen — what Monday holds, where the Traffic buttons are, what the window draws */
const T = await import('./tf-walk-B-lib.mjs')
const { L, log, pic, air, world, head, btns, openAir } = T
log('tf-walk-B-explore v1')
const { b, p } = await L.world('D')
p._scen = 'explore'
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
for (const di of [0, 1, 2, 3, 4, 5, 6]) {
  const d = await p.evaluate(di => { const d = window.DAYS[di]; return d ? { dow: d.dow, date: d.date || d.iso, waves: d.waves.map(w => ({ label: w.label, sa: !!w.sa, kind: w.kind, tr: w.traffic, rid: w.rid })) } : null }, di)
  log('day', di, d)
}
log('buttons day0', await btns(p, 0))
log('head day0', await head(p, 0))
log('world', await world(p, 0))
/* the day's wave-level controls */
const ctl = await p.evaluate(() => {
  const s = document.querySelector('#eWeek section.day[data-day="0"]')
  const out = new Set()
  for (const e of s.querySelectorAll('button, [role=button], [data-wgrip], [draggable]')) {
    if (e.getBoundingClientRect().width <= 0) continue
    const attrs = [...e.attributes].filter(a => a.name.startsWith('data-')).map(a => a.name).join(',')
    out.add(e.tagName + ' ' + attrs + ' "' + (e.textContent || '').trim().slice(0, 18) + '" ' + (e.getAttribute('title') || '').slice(0, 50))
  }
  return [...out].slice(0, 120)
})
for (const c of ctl) log('  ctl', c)
await pic(p, 'explore', 'week-day0')
const r = await openAir(p, T.dayAir(0, 0))
log('window gi0', r)
log('airpop html', await p.evaluate(() => (document.getElementById('airpop') || {}).outerHTML?.slice(0, 1500)))
await pic(p, 'explore', 'air-open')
log('errors', p.errs)
await b.close()
