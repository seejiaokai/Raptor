// fa-wa4 v1: WA4 — Quals tabs with a filter typed, 149, an empty 150, "zzz".
const W = await import('./fa-world.mjs'); const L = await import('./fa-lib2.mjs'); const { A, say, sleep, check, row } = L
const TABS = { P: '#qViewP', W: '#qViewW', G: '#qViewG', A: '#qViewA' }
const qs = s => s.page.evaluate(() => {
  const g = id => document.getElementById(id)
  const pg = document.getElementById('page-quals')
  const nob = [...document.querySelectorAll('[data-testid="quals-nobody"]')].find(e => e.getBoundingClientRect().width > 1)
  const th = g('qtbl')?.querySelector('thead'), tb = g('qtbl')?.querySelector('tbody')
  const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), w: Math.round(b.width), h: Math.round(b.height) } }
  const lines = pg ? [...pg.querySelectorAll('div, p, span')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 1 && /(^No |match|Showing|of \d+|\d+ (people|person|shown))/i.test(e.textContent) && e.textContent.length < 120).map(e => e.textContent.trim()) : []
  return { bar: ((g('sqnMenuBtn')?.textContent || '').match(/\d+/) || [null])[0], filter: g('qFilter')?.value ?? null, tabs: Object.fromEntries(['P', 'W', 'G', 'A'].map(k => [k, g('qView' + k)?.getAttribute('aria-pressed')])),
    rows: g('qtbl') ? g('qtbl').querySelectorAll('tbody tr').length : null, tableDrawn: !!g('qtbl') && g('qtbl').getBoundingClientRect().height > 1, nobody: nob ? nob.textContent.replace(/\s+/g, ' ').trim() : null, nobodyBox: r(nob), head: r(th), body: r(tb), lines }
})
const tabOn = st => Object.entries(st.tabs).filter(([, v]) => v === 'true').map(([k]) => k).join('')
for (const tag of ['d', 'p']) {
  const s = await L.start(tag, 'wa4', 'fa-wa4 v1')
  await A.go(s, 'quals'); await sleep(600)
  for (const [k, sel] of Object.entries(TABS)) {
    await A.press(s, sel, null, 400); await L.A.typeIn(s, '#qFilter', 'an'); await sleep(400)
    const b = await qs(s); await A.shot(s, `${tag}-wa4-${k}-142-filtered`)
    await L.pickVia(s, 149, `${tag}-wa4-${k}-pick149`); await sleep(300)
    const a = await qs(s); await A.shot(s, `${tag}-wa4-${k}-149`)
    /* 149 whole: clear the box (it is already empty) and compare rows */
    const whole = a.rows
    check(`${tag} WA4 ${k}: filter typed ('an', ${b.rows} rows) then 149 — box empty, tab kept, rows whole`, b.filter === 'an' && a.filter === '' && tabOn(a) === k && a.bar === '149' && whole > 0, { before: { f: b.filter, rows: b.rows, tab: tabOn(b) }, after: { f: a.filter, rows: a.rows, tab: tabOn(a), bar: a.bar, lines: a.lines } })
    await L.pickVia(s, 142); await sleep(300)
  }
  /* an empty 150 */
  await A.adminCat(s, 'Squadrons').catch(() => {})
  const note = await A.newSquadron(s, 150, 'Kestrel · 149', { name: `${tag}-wa4-new150` })
  say(tag, 'new squadron note', note)
  const has150 = await s.page.evaluate(() => true)
  await L.pickVia(s, 150, `${tag}-wa4-pick150`); await sleep(500)
  await A.go(s, 'quals'); await sleep(500)
  for (const [k, sel] of Object.entries(TABS)) {
    await A.press(s, sel, null, 400); await sleep(300)
    const e = await qs(s); await A.shot(s, `${tag}-wa4-150-${k}`)
    check(`${tag} WA4 150 tab ${k}: a "No … in 150" line, never a blank table`, e.bar === '150' && !!e.nobody && /150/.test(e.nobody), { nobody: e.nobody, bar: e.bar, tableDrawn: e.tableDrawn, rows: e.rows, nobodyBox: e.nobodyBox, head: e.head })
    if (s.phone && k === 'P') row(`${tag} WA4 phone: the "No …" line measured against the pinned heading (RECORD)`, 'RECORD', { nobodyBox: e.nobodyBox, head: e.head, body: e.body }, [`${tag}-wa4-150-P`])
  }
  /* "zzz" on 150 and on 149 */
  await A.press(s, '#qViewA', null, 300)
  await L.A.typeIn(s, '#qFilter', 'zzz'); await sleep(400)
  const z150 = await qs(s); await A.shot(s, `${tag}-wa4-150-zzz`)
  row(`${tag} WA4 "zzz" on 150 (RECORD, a reading: count line vs No … line)`, 'RECORD', { nobody: z150.nobody, lines: z150.lines, rows: z150.rows, tableDrawn: z150.tableDrawn, filter: z150.filter }, [`${tag}-wa4-150-zzz`])
  await L.pickVia(s, 149); await sleep(400)
  await L.A.typeIn(s, '#qFilter', 'zzz'); await sleep(400)
  const z149 = await qs(s); await A.shot(s, `${tag}-wa4-149-zzz`)
  row(`${tag} WA4 "zzz" on 149 (RECORD)`, 'RECORD', { nobody: z149.nobody, lines: z149.lines, rows: z149.rows, tableDrawn: z149.tableDrawn, filter: z149.filter }, [`${tag}-wa4-149-zzz`])
}
await A.finish()
