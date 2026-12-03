// g-c v1 - walker G: G7 (F23 a stored none whose date passed - Comet, 1 Dec 26: date moved ahead -> refused; SANS -> runs
// today; in a fresh context Overseas -> archived today, the bell once); then a lead from G4 checked on NEW data (a SANS
// posting dated in the past, then Delete on its sheet: what the card says); then G10 (F99: the fresh practice data, no
// world laid - every seeded posted-out man's sheet has one chip lit). ONLY=g7|lead|g10.
import * as G from './g-lib.mjs'
const { say, sleep, TT, J } = G
say('g-c v2 (OLDLEAD=1 runs the lead on the old build)')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
const bell = async s => { if (!(await G.boxOf(s, '#notifyBell'))) return null; await G.pressAt(s, '#notifyBell', 800); const lines = await s.page.evaluate(() => [...document.querySelectorAll('.bell-panel *, #bellPanel *, [data-testid^="bell"] *, .notif *')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()).filter(t => t.length > 6)); return lines }
const quals = async (s, cs) => { await G.go(s, 'quals'); await sleep(1200); return s.page.evaluate(cs => { const e = [...document.querySelectorAll('body *')].find(e => e.children.length === 0 && e.textContent.trim() === cs && e.getBoundingClientRect().width > 1); const r = e?.closest('tr, .q-row, [data-person], [role="row"]'); return r ? r.textContent.replace(/\s+/g, ' ').trim().slice(0, 160) : (e ? 'shown, no row' : 'not shown') }, cs) }

if (want('g7')) {
  for (const pick of ['sans', 'overseas']) {
    const s = await G.open('oldnone2'); await G.signIn(s, 'ad'); const o = {}
    await G.dayOf(s, 'Comet', '2026-12-01')
    o.open = { kind: await G.sheetOpen(s), ...(await G.sheet(s, 'exist')) }
    if (pick === 'sans') {
      await G.shot(s, 'G7-1-comet-past-sheet', await G.sheetBox(s))
      await G.pickDate(s, TT('postout-date'), '2026-12-20'); o.moved = await G.sheet(s, 'exist'); await G.shot(s, 'G7-2-comet-date-ahead-refused', await G.sheetBox(s))
    }
    await G.pressAt(s, TT('postout-' + pick), 1200)
    o.picked = { kind: await G.sheetOpen(s), note: await G.noteNow(s), ...(await G.sheet(s, 'exist')) }
    await G.shot(s, `G7-${pick === 'sans' ? 3 : 6}-comet-${pick}-picked`, (await G.sheetBox(s)) || null)
    if (await G.boxOf(s, TT('postout-cancel'))) await G.pressAt(s, TT('postout-cancel'), 600)
    await G.lw(s); await G.period(s, '2026-12-01')
    o.lwRow = await s.page.evaluate(() => { const r = document.querySelector('[data-testid="person-beams"]'); if (!r) return 'no row'; const c = document.querySelector('[data-testid="cell-beams-2026-12-04"]'); return r.textContent.trim() + ' | 4 Dec cell "' + (c?.textContent.trim() || '') + '" ' + (c ? getComputedStyle(c).backgroundColor : '') })
    const rb = await G.boxOf(s, '[data-testid="person-beams"]'); if (rb) { await s.page.locator('[data-testid="person-beams"]').scrollIntoViewIfNeeded(); await sleep(300); const b = await G.boxOf(s, '[data-testid="person-beams"]'); await G.shot(s, `G7-${pick === 'sans' ? 4 : 7}-comet-${pick}-on-war`, { x: 0, y: b.y - 40, w: 1536, h: 100 }) }
    await G.users(s); o.users = { tag: await G.tagOf(s, 'beams'), map: G.compact(await G.map(s)).slice(0, 300) }
    o.archived = await s.page.evaluate(() => { const t = document.getElementById('accArchToggle'); return t ? t.textContent.replace(/\s+/g, ' ').trim() : null })
    o.quals = await quals(s, 'Comet')
    o.bell = await bell(s); await G.shot(s, `G7-${pick === 'sans' ? 5 : 8}-bell-after-${pick}`, { x: 900, y: 0, w: 636, h: 600 })
    await s.page.keyboard.press('Escape'); await sleep(300)
    // reload and read again (each outcome made once)
    await s.page.reload(); await sleep(2500); if (await G.boxOf(s, '#luser')) await G.signIn(s, 'ad')
    o.bellAfterReload = await bell(s); await s.page.keyboard.press('Escape')
    G.row(`G7 / F23 Comet stored none, date passed -> ${pick}`, 'CHECK', { ...o, errs: s.errs }, pick === 'sans' ? ['G7-1-comet-past-sheet.png', 'G7-2-comet-date-ahead-refused.png', 'G7-3-comet-sans-picked.png', 'G7-4-comet-sans-on-war.png', 'G7-5-bell-after-sans.png'] : ['G7-6-comet-overseas-picked.png', 'G7-7-comet-overseas-on-war.png', 'G7-8-bell-after-overseas.png'])
    await G.done(s)
  }
}
if (want('lead')) {
  // NEW data: Ridge (142 pilot, no sign-in) posted SANS on 3 Dec 26 (yesterday) through the one-day sheet; then Delete on
  // his sheet - the card's words; then Delete; then the Leave War row and Users.
  const OL = !!process.env.OLDLEAD; const s = await G.open('cards', { old: OL }); await G.signIn(s, 'ad'); const o = { build: OL ? 'OLD' : 'NEW' }
  await G.oneDay(s, 'Ridge', '2026-12-04')
  await G.pressAt(s, TT('po-sans'), 500)
  await G.pickDate(s, TT('po-date'), '2026-12-03'); o.oneDay = await G.sheet(s, 'one'); await G.shot(s, 'L1-1-ridge-sans-yesterday', await G.sheetBox(s))
  await G.pressAt(s, TT('po-confirm'), 1200); o.posted = { kind: await G.sheetOpen(s), note: await G.noteNow(s) }
  if (await G.sheetOpen(s)) { await s.page.keyboard.press('Escape'); await sleep(400) }
  await G.dayOf(s, 'Ridge', '2026-12-03')
  o.exist = { kind: await G.sheetOpen(s), ...(await G.sheet(s, 'exist')) }
  await G.pressAt(s, TT('postout-delete'), 900); o.ask = await G.textOf(s, 'postout-delete-ask'); o.armed = await G.sheet(s, 'exist'); await G.shot(s, (OL ? 'L1-old-2-ridge-delete-card' : 'L1-2-ridge-delete-card'), { x: 500, y: 450, w: 1036, h: 280 })
  await G.pressAt(s, TT('postout-delete-go'), 1200); o.after = { kind: await G.sheetOpen(s), note: await G.noteNow(s) }
  await G.users(s); o.users = { tag: await G.tagOf(s, 'razer'), ridgeRow: await s.page.evaluate(() => !![...document.querySelectorAll('#page-admin .acc-row[data-person="razer"]')].find(r => r.getBoundingClientRect().height > 1)) }
  await G.lw(s); o.lwRow = await s.page.evaluate(() => !!document.querySelector('[data-testid="person-razer"]'))
  const rb = await G.boxOf(s, '[data-testid="person-razer"]'); if (rb) { await s.page.locator('[data-testid="person-razer"]').scrollIntoViewIfNeeded(); await sleep(300); const b = await G.boxOf(s, '[data-testid="person-razer"]'); await G.shot(s, 'L1-3-ridge-on-war-after-delete', { x: 0, y: b.y - 40, w: 1536, h: 100 }) }
  G.row('LEAD past-date Delete card on NEW data (Ridge SANS 3 Dec)', 'CHECK', { ...o, errs: s.errs }, ['L1-1-ridge-sans-yesterday.png', 'L1-2-ridge-delete-card.png', 'L1-3-ridge-on-war-after-delete.png'])
  await G.done(s)
}
if (want('g10')) {
  // the practice data as a fresh browser has it - no world laid
  const s = await G.open(null); await G.signIn(s, 'ad'); const o = {}
  await G.users(s); o.users142 = G.compact(await G.map(s)).slice(0, 500)
  const out = await s.page.evaluate(() => [...document.querySelectorAll('#accOutList .acc-row[data-person], #page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1 && r.querySelector('[data-testid^="po-tag-"]')).map(r => ({ pid: r.dataset.person, cs: (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim(), tag: r.querySelector('[data-testid^="po-tag-"]').textContent.replace(/\s+/g, ' ').trim() })))
  o.tagged = out; await G.shot(s, 'G10-1-seed-users')
  o.squadrons = await s.page.evaluate(() => [...document.querySelectorAll('.sqm-row .sqm-num, #sqnMenuBtn')].map(e => e.textContent.trim()))
  o.sheets = []
  for (const m of out.filter(m => /posting out|posted out/.test(m.tag))) {
    const mm = m.tag.match(/(\d+) (\w{3})/)
    const months = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' }
    let iso = null
    for (const yr of ['2026', '2027']) { const t = `${yr}-${months[mm[2]]}-${mm[1].padStart(2, '0')}`; if (/posting out/.test(m.tag) ? t >= '2026-12-04' : t <= '2026-12-04') { iso = t; break } }
    const d = await G.dayOf(s, m.cs, iso)
    const r = { ...m, iso, kind: await G.sheetOpen(s), ...(await G.sheet(s, 'exist')) }
    o.sheets.push(r); say('  seed sheet', J(r))
    await G.shot(s, `G10-2-seed-sheet-${m.cs}`, await G.sheetBox(s))
    if (await G.boxOf(s, TT('postout-cancel'))) await G.pressAt(s, TT('postout-cancel'), 500); else { await s.page.keyboard.press('Escape'); await sleep(300) }
  }
  G.row('G10 / F99 fresh practice data', 'CHECK', { ...o, errs: s.errs }, ['G10-1-seed-users.png'])
  await G.done(s)
}
G.dump('g-c' + (ONLY ? '-' + ONLY.replace(/,/g, '') : '') + '.json')
await G.closeAll()
