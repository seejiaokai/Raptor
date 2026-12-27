// r357-host-gridy v1 (chat 357, 11 Dec 26) — the host reproduces walker A's possible fault 1 of [LW-RETURN-KEEPS-SEARCH]:
// "the Grid's down place is lost after a visit to Balances". Walker A's balTab() scrolls the window to the top BEFORE it
// presses the Balances tab, so the grid's remembered place became 0 by the script's own scroll. Here the tab is pressed
// with the page left where it was: (a) the tab row read for whether a person could press it at that place; (b) Grid ->
// Balances -> Grid; (c) Grid -> Balances -> Help -> Leave War (Balances) -> Grid. Over the c299 library, never edited.
//   node scripts/handpass/r356/r357-host-gridy.mjs --dist <dist> --out <dir>
const A = await import('../c299/c299-a-lib.mjs')
const { row, check, sleep, say } = A
A.lot('host-gridy', 'r357-host-gridy v1')
async function goTo(s, name) {
  if (!s.phone) return A.go(s, name)
  await A.press(s, '#burger', null, 700)
  await A.press(s, `#drawerNav a[data-page="${name}"]`, null, 900)
  await s.page.waitForFunction(x => window.CURPAGE === x, name, { timeout: 8000 }).catch(() => say('  goTo: CURPAGE never', name))
}
/* a press where the tab is, by a real pointer, never scrolling first — the tab must be on screen */
async function tapTab(s, id, name) {
  const r = await s.page.evaluate(id => { const e = document.querySelector(`[data-testid="${id}"]`); if (!e) return null; const b = e.getBoundingClientRect(); const h = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return { x: b.left + b.width / 2, y: b.top + b.height / 2, top: b.top, onTop: !!h && !!h.closest(`[data-testid="${id}"]`) } }, id)
  if (!r || !r.onTop) { say('  tab not pressable here', id, JSON.stringify(r)); return false }
  if (s.phone) await s.page.touchscreen.tap(r.x, r.y); else await s.page.mouse.click(r.x, r.y)
  await sleep(900); if (name) await A.shot(s, name)
  return true
}
const y = s => s.page.evaluate(() => Math.round(window.scrollY))
/* the furthest down the tab row stays pressable: the row's top in the page */
const tabRowTop = s => s.page.evaluate(() => { const e = document.querySelector('[data-testid="lw-tab-grid"]'); return e ? Math.round(e.getBoundingClientRect().top + window.scrollY) : null })

for (const size of [{ ...A.DESK }, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const p = await A.profile({ size, dz: size.touch ? null : 1.25 }); const s = await A.win(p)
  await A.signIn(s, 'ad')
  await A.go(s, 'leavewar'); await sleep(1500)
  const top = await tabRowTop(s)
  /* down as far as the tab row stays on screen, under the top bar — what a person can press without scrolling back */
  const sticky = await s.page.evaluate(() => { const e = document.querySelector('[data-testid="lw-tab-grid"]'); let n = e; while (n) { const p = getComputedStyle(n).position; if (p === 'sticky' || p === 'fixed') return p; n = n.parentElement } return 'none' })
  row(`${tag} the tab row's top in the page`, 'RECORD', { top, sticky })
  /* v2: the tab row is not pinned (v1: at y 47 on a desktop the top bar already covers it), so the second place is a small
     scroll that leaves the tab pressable; no mouse wheel (mobile WebKit has none) */
  for (const want of [400, 20]) {
    await A.press(s, '[data-testid="lw-tab-grid"]', null, 600).catch(() => {})
    await s.page.evaluate(v => scrollTo(0, v), want); await sleep(700)
    const at = await y(s)
    const ok = await tapTab(s, 'lw-tab-balances', `${tag}-${want}-01-balances`)
    if (!ok) { row(`${tag} at y ${at}: the Balances tab is off screen — a person scrolls up to it first`, 'RECORD', { at }); continue }
    await tapTab(s, 'lw-tab-grid', `${tag}-${want}-02-grid`)
    const back = await y(s)
    check(`${tag} Grid at y ${at} -> Balances -> Grid: back at the same place`, Math.abs(back - at) <= 2, { at, back })
    /* the same with a trip away from Balances */
    await s.page.evaluate(v => scrollTo(0, v), at); await sleep(700)
    await tapTab(s, 'lw-tab-balances', null)
    await goTo(s, 'help'); await sleep(800)
    await goTo(s, 'leavewar'); await sleep(1200)
    const onBal = await s.page.evaluate(() => document.querySelector('[data-testid="lw-tab-balances"]')?.getAttribute('aria-selected'))
    await tapTab(s, 'lw-tab-grid', `${tag}-${want}-03-grid-after-trip`)
    const back2 = await y(s)
    check(`${tag} Grid at y ${at} -> Balances -> Help -> back (on Balances) -> Grid: back at the same place`, onBal === 'true' && Math.abs(back2 - at) <= 2, { at, onBal, back2 })
  }
}
await A.finish()
