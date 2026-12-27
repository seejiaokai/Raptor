// ra-wa4b v1 — WA4 rest: does the Grid's downward place survive a plain tab switch (no leaving)? and hover ring / day window by a tap after a return on Balances
const L = await import('./ra-lib.mjs')
const { sleep, say, shot, press, tabs, goTo, goLWFirst, check, row } = L
L.lot('wa4b', 'ra-wa4b v1')
const WKD = { eng: 'webkit', w: 1536, h: 864, scale: 1, touch: false }
const gy = s => s.page.evaluate(() => Math.round(scrollY))
const cellPoint = s => s.page.evaluate(() => { const r = [...document.querySelectorAll('[data-testid^="lw-row-"], .mx-wrap tr, .mx-wrap .row')].find(e => /Anvil/.test(e.textContent) && e.getBoundingClientRect().height > 10 && e.getBoundingClientRect().height < 60); if (!r) return null; const b = r.getBoundingClientRect(); return { x: Math.min(innerWidth - 80, 620), y: b.top + b.height / 2 } })
for (const [tag, size, dz] of [['d', L.DESK, 1.25], ['wk', WKD, null], ['p', L.PHONE, null]]) {
  const p = await L.profile({ size, dz }); const s = await L.win(p)
  await L.signIn(s, 'ad'); await L.go(s, 'leavewar'); await sleep(2000)
  await press(s, '[data-testid="month-AUG"]', null, 1200)
  await s.page.evaluate(() => scrollTo(0, 400)); await sleep(700)
  const y0 = await gy(s)
  await L.balTab(s); await sleep(500)
  await s.page.evaluate(() => scrollTo(0, 0)); await press(s, '[data-testid="lw-tab-grid"]', `${tag}-wa4b-plain-switch`, 1000)
  const y1 = await gy(s)
  row(`WA4b ${tag}: Grid y ${y0} -> Balances -> Grid (no leaving, no Help): y after`, 'RECORD', { y0, y1 }, [])
  // leave from Balances after a Grid visit at y=400, return, Grid, then hover + tap on a person's cell
  await L.balTab(s); await goTo(s, 'help'); await sleep(800); await goLWFirst(s, `${tag}-wa4b-back`)
  await press(s, '[data-testid="lw-tab-grid"]', `${tag}-wa4b-grid`, 1500)
  await s.page.evaluate(() => scrollTo(0, 300)); await sleep(800); await shot(s, `${tag}-wa4b-grid-scrolled`)
  const c = await cellPoint(s)
  say('cell', JSON.stringify(c))
  if (c) {
    if (!s.phone) { await s.page.mouse.move(c.x, c.y); await sleep(600); await shot(s, `${tag}-wa4b-hover`); await s.page.mouse.click(c.x, c.y) } else { await s.page.touchscreen.tap(c.x, c.y); await shot(s, `${tag}-wa4b-tap-0`) }
    await sleep(1000); await shot(s, `${tag}-wa4b-tap`)
    const win = await s.page.evaluate(() => [...document.querySelectorAll('.floatwin, [role="dialog"], .sheet')].filter(w => w.getBoundingClientRect().width > 1).map(w => (w.getAttribute('aria-label') || w.className).slice(0, 50)))
    row(`WA4b ${tag}: after a return on Balances then Grid: a tap on Anvil's cell opens`, 'RECORD', { win }, [])
  } else row(`WA4b ${tag}: no Anvil cell found`, 'NOT WALKED', {}, [])
}
await L.finish()
