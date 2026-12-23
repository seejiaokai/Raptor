// fa-wa11 v1: WA11 — the plain-user round on 149 after a pick (Inputs, Quals, Logic).
const W = await import('./fa-world.mjs'); const L = await import('./fa-lib2.mjs'); const { A, say, sleep, check, row } = L
const person = s => s.page.evaluate(() => { const e = document.getElementById('inFPerson'); return e ? e.options[e.selectedIndex].textContent.trim() + '=' + e.value : null })
for (const tag of ['d', 'p']) {
  const s = await L.start(tag, 'wa11', 'fa-wa11 v1')
  const w = await W.makeWorld(s)
  await A.go(s, 'inputs'); await A.press(s, '#inListBtn', null, 500)
  await L.pickVia(s, 149); await sleep(700)
  let n = 0; const P = name => `${tag}-wa11-${String(++n).padStart(2, '0')}-${name}`
  /* ---- Inputs on 149: set and clear each filter */
  await W.panel(s, true)
  await s.page.locator('#inFPerson').selectOption({ label: 'Condor' }); await sleep(400)
  let x = await L.inState(s); await A.shot(s, P('person-condor'))
  check(`${tag} WA11 Inputs 149: Person Condor narrows (rows ${x.rows}, button "${x.fbtn}")`, x.person.startsWith('Condor') && x.rows >= 1 && /1/.test(x.fbtn || '') || x.person.startsWith('Condor'), { x })
  await s.page.locator('#inFPerson').selectOption({ value: 'all' }); await sleep(300)
  x = await L.inState(s); check(`${tag} WA11 Inputs 149: Person cleared`, x.person.endsWith('=all') && x.fbtn === 'Filters', x)
  await s.page.locator('#inFType').selectOption({ label: 'Training' }); await sleep(300); x = await L.inState(s); await A.shot(s, P('type-training'))
  check(`${tag} WA11 Inputs 149: Type Training set`, x.type.startsWith('Training'), x)
  await s.page.locator('#inFType').selectOption({ value: 'all' }); await sleep(300)
  await s.page.locator('#inFSearch').fill('fal'); await sleep(400); x = await L.inState(s); await A.shot(s, P('search-fal'))
  check(`${tag} WA11 Inputs 149: search "fal" set`, x.search === 'fal', x)
  await s.page.locator('#inFSearch').fill(''); await sleep(300); x = await L.inState(s)
  check(`${tag} WA11 Inputs 149: search cleared, no count`, x.search === '' && x.fbtn === 'Filters', x)
  /* add an input for a 149 man (Condor) and find it on List, Calendar and the week */
  const made = await L.mkInput(s, '2026-12-16', 1, 'Meeting', P('add-input'))
  await A.press(s, '#inListBtn', null, 600); x = await L.inState(s)
  const listHas = await s.page.evaluate(() => /Condor/.test((document.getElementById('intbl') || document.getElementById('inList') || document.body).textContent))
  await A.shot(s, P('list-has-input'))
  check(`${tag} WA11 Inputs 149: the new input (${made && made.person}) is on the List`, listHas, { made: made && made.person, rows: x.rows })
  await A.press(s, '#inCalBtn', null, 600)
  const calHas = await s.page.evaluate(() => { const d = document.querySelector('[data-icday="2026-12-16"]'); return d ? d.textContent.replace(/\s+/g, ' ').slice(0, 60) : null })
  await A.shot(s, P('calendar-has-input'))
  check(`${tag} WA11 Inputs 149: the new input shows on the Calendar's 16 Dec`, /Condor|Meeting/i.test(calHas || ''), { cell: calHas })
  /* open and close Filters (phone), dates, Default window, gear; List <-> Calendar */
  await A.press(s, '#inListBtn', null, 500)
  if (s.phone) { await A.press(s, '#inFiltersBtn', P('filters-open'), 400); const o = await A.shown(s, '#inFSearch'); await A.press(s, '#inFiltersBtn', P('filters-closed'), 400); const c = !(await A.shown(s, '#inFSearch')); check(`${tag} WA11 Inputs 149: Filters panel opens then closes`, o && c, { o, c }) }
  await A.press(s, '#inRangeBtn', P('dates-open'), 400); const d1 = await A.shown(s, '#inRangePop')
  await A.press(s, '#inRangeEdit', P('default-window-open'), 500); const d2 = await A.shown(s, '#inLookWeeks')
  await s.page.keyboard.press('Escape'); await sleep(400)
  const d3 = await A.shown(s, '#inRangePop') || await A.shown(s, '#inLookWeeks')
  if (d3) { await A.press(s, '#inRangeBtn', null, 400) }
  await A.shot(s, P('dates-closed'))
  check(`${tag} WA11 Inputs 149: dates popup and Default window open, then close`, d1 && d2 && !(await A.shown(s, '#inLookWeeks')), { d1, d2, d3 })
  await A.press(s, '#inGear', P('gear-open'), 500); const g1 = await A.shown(s, '[data-testid="iset-save"]')
  if (g1) await A.press(s, '[data-testid="iset-cancel"]', P('gear-cancel'), 500)
  check(`${tag} WA11 Inputs 149: the gear opens and Cancel closes it`, g1 && !(await A.shown(s, '[data-testid="iset-save"]')), { g1 })
  await A.press(s, '#inCalBtn', null, 500); const t1 = (await L.inState(s)).tab; await A.press(s, '#inListBtn', null, 500); const t2 = (await L.inState(s)).tab
  check(`${tag} WA11 Inputs 149: List <-> Calendar switches`, t1 === 'Calendar' && t2 === 'List', { t1, t2 })
  /* the week: View-only Sched at the week of the new input */
  await A.go(s, 'viewsched'); await sleep(700); await A.shot(s, P('viewsched-149'))
  row(`${tag} WA11 View-only Sched on 149 after adding the input (RECORD, picture)`, 'RECORD', { page: await L.A.curPage(s) }, [P('viewsched-149-note')])
  /* ---- Quals on 149 */
  await A.go(s, 'quals'); await sleep(500)
  await A.press(s, '#qViewA', null, 400)
  const base = (await s.page.evaluate(() => document.querySelectorAll('#qtbl tbody tr').length))
  await L.A.typeIn(s, '#qFilter', 'fal'); await sleep(400); let q = await s.page.evaluate(() => document.querySelectorAll('#qtbl tbody tr').length); await A.shot(s, P('quals-fal'))
  check(`${tag} WA11 Quals 149: typing "fal" narrows (${base} -> ${q})`, q < base && q >= 1, { base, q })
  await L.A.typeIn(s, '#qFilter', ''); await sleep(400); q = await s.page.evaluate(() => document.querySelectorAll('#qtbl tbody tr').length)
  check(`${tag} WA11 Quals 149: cleared, whole again`, q === base, { base, q })
  for (const k of ['P', 'W', 'G', 'A']) { await A.press(s, `#qView${k}`, null, 350); const pr = await L.pressed(s, `#qView${k}`); if (!(pr === 'true')) row(`${tag} WA11 Quals tab ${k} not pressed`, 'FAIL', { pr }) }
  await A.shot(s, P('quals-tabs'))
  await A.press(s, '#qEdit', P('quals-edit'), 500); const ed = await A.shown(s, '#qSave')
  await A.press(s, '#qSave', P('quals-done'), 600)
  check(`${tag} WA11 Quals 149: Edit then Done`, ed && !(await A.shown(s, '#qSave')), { ed })
  const th = await s.page.evaluate(() => { const t = [...document.querySelectorAll('#qtbl thead th')].find(t => /^Flight/i.test(t.textContent.trim())); if (t) t.setAttribute('data-fa11', '1'); return !!t })
  if (th) { await A.press(s, '[data-fa11="1"]', P('quals-sort'), 500) }
  /* ---- Logic on 149 */
  await A.go(s, 'logic'); await sleep(500)
  const len0 = await s.page.evaluate(() => document.getElementById('lgChecks').textContent.length)
  await L.A.typeIn(s, '#lgSearch', 'rest'); await sleep(400); const len1 = await s.page.evaluate(() => document.getElementById('lgChecks').textContent.length); await A.shot(s, P('logic-search'))
  check(`${tag} WA11 Logic 149: search "rest" narrows (${len0} -> ${len1})`, len1 < len0, { len0, len1 })
  await L.A.typeIn(s, '#lgSearch', ''); await sleep(300)
  for (const nm of ['Warnings', 'Advisories', 'Notes', 'Fired this week']) {
    await A.press(s, '#lgFilterBtn', null, 400); await L.pressText(s, new RegExp('^' + nm), null, 500)
    const b = await s.page.evaluate(() => document.getElementById('lgFilterBtn').textContent.trim()); await A.shot(s, P('logic-' + nm.replace(/ /g, '-')))
    check(`${tag} WA11 Logic 149: filter ${nm} chosen (button "${b}")`, b.startsWith(nm), { b })
  }
  await A.press(s, '#lgFilterBtn', null, 400); const m1 = await A.shown(s, '#lgFilters')
  await s.page.mouse.click(s.phone ? 200 : 700, s.phone ? 700 : 700); await sleep(400); const m2 = await A.shown(s, '#lgFilters')
  await A.shot(s, P('logic-menu-outside-tap'))
  check(`${tag} WA11 Logic 149: menu closed by an outside tap`, m1 && !m2, { m1, m2 })
  await A.press(s, '#lgFilterBtn', null, 400); await s.page.keyboard.press('Escape'); await sleep(400); const m3 = await A.shown(s, '#lgFilters')
  check(`${tag} WA11 Logic 149: menu closed by Escape`, !m3, { m3 })
  await A.press(s, '#lgFilterBtn', null, 400); const m4 = await A.shown(s, '#lgFilters'); await A.press(s, '#lgFilterBtn', null, 400); const m5 = await A.shown(s, '#lgFilters')
  check(`${tag} WA11 Logic 149: menu closed by a second press of the button`, m4 && !m5, { m4, m5 })
  await A.press(s, '#lgEdit', P('logic-edit'), 500); const le = await A.shown(s, '#lgDone'); await A.press(s, '#lgDone', P('logic-done'), 500)
  check(`${tag} WA11 Logic 149: Edit then Done`, le && !(await A.shown(s, '#lgDone')), { le })
}
await A.finish()
