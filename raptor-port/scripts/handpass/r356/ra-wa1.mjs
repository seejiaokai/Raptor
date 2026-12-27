// ra-wa1 v1 — WA1 the ruled case, every search state
const L = await import('./ra-lib.mjs')
const { sleep, say, shot, press, tabs, goTo, goLWFirst, check, row, leak } = L
L.lot('wa1', 'ra-wa1 v1')
const PH375 = { ...L.PHONE, w: 375 }
const sizes = [['d', L.DESK, 1.25], ['p402', L.PHONE, null], ['p375', PH375, null]]
const okBack = (st, want) => st.page === 'leavewar' && st.bal === 'true' && st.grid !== 'true' && st.gridShown === false && st.view === want.view && (st.q ?? '') === (want.q ?? '') && (!want.open || st.searchOpen === 'true' || st.searchOpen === null)
for (const [tag, size, dz] of sizes) {
  const p = await L.profile({ size, dz }); const s = await L.win(p)
  for (const user of ['ad', 'us']) {
    const u = user === 'ad' ? 'S' : 'R'
    await L.as(s, user)
    await L.go(s, 'leavewar'); await sleep(1500)
    // states: [name, view, q, phoneOpen]
    const states = [['empty-open', 'bal', '', true], ['several', 'taken', 'a', true], ['nobody', 'bal', 'zzzq', true], ['typed-view-taken', 'taken', 'Reaper', true]]
    if (s.phone) states.push(['closed-by-magnifier', 'bal', 'Reaper', 'close'])
    if (s.phone) states.push(['folded', 'taken', '', false])
    for (const [nm, view, q, op] of states) {
      const id = `${tag}-${u}-${nm}`
      await L.go(s, 'leavewar'); await sleep(600)
      await press(s, '[data-testid="lw-tab-balances"]', null, 900)
      await press(s, `[data-testid="bal-view-${view}"]`, null, 500)
      // reset search to empty/folded first
      if (s.phone) { const ex = await s.page.evaluate(() => document.querySelector('[data-testid="bal-search-open"]')?.getAttribute('aria-expanded')); if (ex === 'true') { await L.typeIn(s, '[data-testid="bal-search"]', ''); await press(s, '[data-testid="bal-search-open"]', null, 400) } }
      else await L.typeIn(s, '[data-testid="bal-search"]', '')
      let want = { view, q: q }
      if (s.phone) {
        if (op === true || op === 'close') { await press(s, '[data-testid="bal-search-open"]', null, 400); if (q) await L.typeIn(s, '[data-testid="bal-search"]', q); await sleep(500) }
        if (op === 'close') { await press(s, '[data-testid="bal-search-open"]', null, 500); want = { view, q: '' } }
      } else if (q) { await L.typeIn(s, '[data-testid="bal-search"]', q); await sleep(500) }
      await shot(s, `${id}-before`)
      const before = await tabs(s)
      const pages = nm === 'typed-view-taken' ? ['help', 'inputs', 'viewsched', 'quals'] : ['help']
      for (const pg of pages) {
        await goTo(s, pg); await sleep(700)
        const lk = await leak(s)
        await goLWFirst(s, `${id}-via-${pg}`)
        const st = await tabs(s)
        const exp = s.phone ? { view, q: want.q, open: op === true } : { view, q: want.q }
        let ok = okBack(st, exp)
        if (s.phone && op === true && st.searchOpen !== 'true') ok = false
        if (s.phone && (op === false || op === 'close') && st.searchOpen === 'true') ok = false
        if (nm === 'nobody') ok = ok && st.none
        check(`${id} via ${pg}: back on Balances, ${view}, words "${want.q}" kept, grid hidden; away nothing of the war on top`, ok && lk.length === 0, { before, st, leak: lk })
      }
      if (s.phone && op === true && q) {
        // magnifier and Escape still fold after a return
        await press(s, '[data-testid="bal-search-open"]', `${id}-mag`, 500)
        const a = await tabs(s)
        check(`${id}: magnifier after return clears and folds`, a.searchOpen !== 'true' && (a.q ?? '') === '', a)
        // type again, Escape
        await press(s, '[data-testid="bal-search-open"]', null, 400); await L.typeIn(s, '[data-testid="bal-search"]', q)
        await goTo(s, 'help'); await goLWFirst(s, `${id}-again`)
        await s.page.locator('[data-testid="bal-search"]').filter({ visible: true }).first().focus().catch(() => {})
        await s.page.keyboard.press('Escape'); await sleep(500); await shot(s, `${id}-esc`)
        const b = await tabs(s)
        check(`${id}: Escape after return clears and folds`, b.searchOpen !== 'true' && (b.q ?? '') === '', b)
      }
      if (!s.phone && q) {
        await L.typeIn(s, '[data-testid="bal-search"]', ''); await sleep(400)
      }
    }
  }
}
for (const [tag, size, dz] of [sizes[0], sizes[1]]) {
  const p = await L.profile({ size, dz }); const s = await L.win(p); await L.signIn(s, 'ad'); await L.go(s, 'leavewar'); await sleep(1200)
  await press(s, '[data-testid="lw-tab-balances"]', null, 700)
  await goTo(s, 'help'); await sleep(500)
  const urlBefore = s.page.url()
  await s.page.goBack().catch(() => {}); await sleep(1200); await shot(s, `${tag}-browser-back`)
  row(`WA1 browser Back from Help (${tag})`, 'RECORD', { urlBefore, urlAfter: s.page.url() }, [])
}
await L.finish()
