// WB15b — the week's search: typed, then a click on a blank part of the page (proper coordinates), on 149 and on 142.
const L = await import('./fb-lib.mjs')
const { A, sleep, say, mk, check, row, shot } = L
A.lot('wb15b', 'fb-wb15b v1')
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const s = await mk(size, 'base')
  await A.signIn(s, 'ad')
  for (const sq of ['142', '149']) {
    if (sq === '149') await L.pickVia(s, 149)
    await A.go(s, 'editsched'); await sleep(1000)
    await A.typeIn(s, '#searchE', sq === '149' ? 'Kestrel' : 'Reaper'); await sleep(500)
    const w1 = await s.page.evaluate(() => document.querySelectorAll('.puck.hl').length)
    /* a blank point: the first point on a grid in the viewport whose element is the week's background (no button/input/puck/text) */
    const pt = await s.page.evaluate(() => {
      const bad = e => e.closest('button, input, a, .puck, .day, [role=button], select, #topbar, #topnav') || (e.textContent || '').trim().length > 0 && e.children.length === 0
      for (let y = innerHeight - 14; y > innerHeight / 2; y -= 12) for (let x = 10; x < innerWidth - 10; x += 24) { const e = document.elementFromPoint(x, y); if (e && !bad(e)) return [x, y, e.tagName + '.' + String(e.className).slice(0, 30)] }
      return null
    })
    if (!pt) { row(`${tag} WB15b ${sq}`, 'NOT WALKED', { why: 'no blank point' }); continue }
    if (s.phone) await s.page.touchscreen.tap(pt[0], pt[1]); else await s.page.mouse.click(pt[0], pt[1])
    await sleep(700)
    const w2 = { v: await L.val(s, '#searchE'), hl: await s.page.evaluate(() => document.querySelectorAll('.puck.hl').length) }
    const p = await shot(s, `${tag}-${sq}-after-blank-click`)
    row(`${tag} WB15b ${sq}: week word typed (lit ${w1}), blank click at ${pt[2]}`, 'RECORD', { clickedAt: pt, after: w2 }, [p])
    if (sq === '149') await L.pickVia(s, 142)
  }
}
await A.finish()
