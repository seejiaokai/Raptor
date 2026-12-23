// fa-wa7 v1: WA7 (an input's window over a filtered List at a pick) and WA8 (what must NOT clear).
const W = await import('./fa-world.mjs'); const L = await import('./fa-lib2.mjs'); const { A, say, sleep, check, row } = L
const same = (a, b) => ['person', 'type', 'search', 'range', 'tab', 'fbtn'].every(k => a[k] === b[k])
const brief = x => `${x.bar} ${x.tab} person ${x.person} type ${x.type} search "${x.search}" dates ${x.range} btn "${x.fbtn}"`
const winOpen = s => s.page.evaluate(() => { const w = [...document.querySelectorAll('.floatwin.inpedwin')].find(w => w.getBoundingClientRect().width > 1); return w ? { text: w.textContent.replace(/\s+/g, ' ').slice(0, 60), type: document.getElementById('inpEditType')?.value ?? null, person: document.getElementById('inpEditPerson')?.value ?? null } : null })
for (const tag of ['d', 'p']) {
  const s = await L.start(tag, 'wa7', 'fa-wa7 v1')
  const w = await W.makeWorld(s)
  await A.go(s, 'inputs'); await A.press(s, '#inListBtn', null, 500)
  await W.setBoxes(s, { person: 'Anvil', type: 'Training', search: 'a' }); await W.setDates(s, '2026-12-14', '2026-12-16')
  const filt = await L.inState(s)
  /* ---------------- WA7 */
  await A.press(s, '#inNew', null, 700)
  await s.page.locator('#inpEditType').selectOption({ label: 'Meeting' }); await sleep(300)
  const w0 = await winOpen(s); await A.shot(s, `${tag}-wa7-window-changed`)
  say(tag, 'WA7 window', w0, 'filters', brief(await L.inState(s)))
  await L.pickVia(s, 149, `${tag}-wa7-pick`); await sleep(500)
  const card = await L.cardNow(s); await A.shot(s, `${tag}-wa7-card`)
  row(`${tag} WA7 a field changed in an input's window: the card asks (RECORD)`, 'RECORD', { card, bar: (await L.inState(s)).bar, win: await winOpen(s) }, [`${tag}-wa7-card`])
  if (card) {
    await L.pressText(s, /Keep editing/i, `${tag}-wa7-keep`, 700)
    const k = await L.inState(s), kw = await winOpen(s)
    check(`${tag} WA7 Keep editing: still 142, window and typing kept, filters kept`, k.bar === '142' && !!kw && kw.type === 'Meeting' && same(k, filt), { k: brief(k), kw })
    await L.pickVia(s, 149); await sleep(500)
    await L.pressText(s, /^\s*Discard/i, `${tag}-wa7-discard`, 1000)
    await W.panel(s, true); await sleep(300)
    const d = await L.inState(s), dw = await winOpen(s); await A.shot(s, `${tag}-wa7-149`)
    check(`${tag} WA7 Discard: 149, window gone, List whole (filters clear)`, d.bar === '149' && !dw && d.person.endsWith('=all') && d.type.endsWith('=all') && d.search === '' && d.tab === 'List' && d.range === w.r149, { d: brief(d), dw })
    await L.pickVia(s, 142); await sleep(400)
  } else {
    if (s.phone) {
      await A.shot(s, `${tag}-wa7-sheet-covers-screen`)
      row(`${tag} WA7 phone: the input's window is a full-screen sheet; the ☰ and the squadron button are under it, so no pick can be made with it open (NOT WALKED, nothing to press)`, 'NOT WALKED', { win: await winOpen(s) }, [`${tag}-wa7-sheet-covers-screen`])
      await A.press(s, '.floatwin.inpedwin .win-x', `${tag}-wa7-close-sheet`, 600)
      say(tag, 'after ✕', await L.dump(s, 'Close|Discard|Keep|lose'))
      await L.pressText(s, /^\s*(Cancel)/i, null, 700); say(tag, 'after cancel', await L.dump(s, 'Close|Discard|Keep|lose|Cancel')); await L.pressText(s, /(Close|Discard|Lose|Yes)/i, null, 700)
    } else row(`${tag} WA7 no card appeared`, 'FAIL', { st: await L.inState(s), win: await winOpen(s) })
    await sleep(300)
  }
  /* ---------------- WA8 */
  await A.go(s, 'inputs'); await A.press(s, '#inListBtn', null, 500)
  await W.setBoxes(s, { search: 'a' }); await sleep(300)
  /* only the search typed, keys up, then a pick: no card, the page clears */
  await s.page.locator('#inFSearch').focus()
  await L.pickVia(s, 149, `${tag}-wa8-searchonly-pick`); await sleep(500)
  const cs = await L.cardNow(s); await W.panel(s, true); const so = await L.inState(s); await A.shot(s, `${tag}-wa8-searchonly-after`)
  check(`${tag} WA8 only the search typed (focused), pick: no card, page clears`, !cs && so.bar === '149' && so.search === '', { card: cs, so: brief(so) })
  await L.pickVia(s, 142); await sleep(400)
  /* on one squadron, filters kept through everything */
  await A.go(s, 'inputs'); await A.press(s, '#inListBtn', null, 500)
  await W.setBoxes(s, { person: 'Anvil', type: 'Training', search: 'a' }); await W.setDates(s, '2026-12-14', '2026-12-16')
  const base = await L.inState(s)
  const stepCheck = async (name, pre) => {
    await W.panel(s, true); await sleep(300)
    const x = await L.inState(s); await A.shot(s, `${tag}-wa8-${name}`)
    check(`${tag} WA8 ${name}: every filter, the dates and the tab as left`, same(x, base) && x.bar === '142', { now: brief(x), base: brief(base) })
  }
  /* add an input */
  await A.press(s, '#inCalBtn', null, 600); await A.press(s, '[data-icday="2026-12-17"]', null, 600); await A.press(s, '#icPopAdd', null, 700)
  await s.page.locator('#inpEditPerson').selectOption({ label: 'Basher' }); await s.page.locator('#inpEditType').selectOption({ label: 'Training' }); await A.press(s, '#inpEditSave', null, 900)
  for (const x of ['.floatwin.inpedwin .win-x', '[data-testid="win-inputsday-x"]']) if (await A.shown(s, x)) await A.press(s, x, null, 500)
  await A.press(s, '#inListBtn', null, 600)
  await stepCheck('add-input')
  /* undo / redo of an ordinary change */
  await A.undo(s, null); await stepCheck('undo'); await A.redo(s, null); await stepCheck('redo')
  /* the bell opened and closed */
  await A.bellOpen(s, null); await A.bellClose(s); await stepCheck('bell')
  /* a pick of the squadron already shown */
  if (!s.phone || await A.shown(s, '#sqnMenuBtn')) await A.press(s, '#sqnMenuBtn', null, 500); else await A.press(s, '#burger', null, 600)
  const offeredRows = await s.page.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim() + (e.getAttribute('aria-current') || e.className.includes('on') ? ' [current]' : '')))
  await A.shot(s, `${tag}-wa8-picker-open-on-142`)
  row(`${tag} WA8 the picker's rows while 142 is shown (RECORD: is the shown squadron offered?)`, 'RECORD', { offeredRows }, [`${tag}-wa8-picker-open-on-142`])
  const sameRow = await s.page.evaluate(() => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === '142'); if (!r) return false; r.setAttribute('data-f344pick', '1'); return true })
  if (sameRow) { await A.press(s, '.sqm-row[data-f344pick="1"]', `${tag}-wa8-same-pick`, 900); await stepCheck('pick-same-squadron') } else { await s.page.keyboard.press('Escape'); await sleep(300); await stepCheck('picker-opened-and-closed-no-same-row') }
  /* a window resize */
  let rz = 'viewport'
  try { const vp = await s.page.evaluate(() => [innerWidth, innerHeight]); await s.page.setViewportSize({ width: vp[0] - 120, height: vp[1] }); await sleep(600); await stepCheck('resize-narrower'); await s.page.setViewportSize({ width: vp[0], height: vp[1] }); await sleep(500); await stepCheck('resize-back') } catch (e) { rz = String(e).slice(0, 100); say(tag, 'resize failed', rz) }
  /* Clear filters, if the page draws one */
  await W.panel(s, true)
  const clr = await L.pressText(s, /clear/i, `${tag}-wa8-clear-filters`, 600)
  const afterClr = await L.inState(s)
  row(`${tag} WA8 "Clear filters" pressed (RECORD)`, 'RECORD', { pressed: !!clr, after: brief(afterClr) }, [`${tag}-wa8-clear-filters`])
  /* a save: Default window saved with its own value */
  await A.press(s, '#inRangeBtn', null, 400)
  if (await A.shown(s, '#inRangePop')) { await A.press(s, '#inRangeEdit', null, 500); await A.press(s, '#inLookSave', null, 700); if (await A.shown(s, '#inRangePop')) { await s.page.keyboard.press('Escape'); await sleep(300) } }
  row(`${tag} WA8 after a Default window save (RECORD)`, 'RECORD', { st: brief(await L.inState(s)) })
  say(tag, 'resize', rz)
}
await A.finish()
