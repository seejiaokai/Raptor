// WB15 — plain-user round on 149 after a pick: Balances (magnifier open/closed, type/clear, Balances <-> Days taken, a person's window opened and closed by each way); the week (type, clear by a blank click).
const L = await import('./fb-lib.mjs')
const { A, sleep, say, mk, check, row, shot } = L
A.lot('wb15', 'fb-wb15 v1')
const winUp = s => s.page.evaluate(() => [...document.querySelectorAll('.bidsheet')].filter(w => w.getBoundingClientRect().width > 1).length)
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const s = await mk(size, 'base')
  await A.signIn(s, 'ad')
  await L.pickVia(s, 149)
  await L.toBal(s)
  const b0 = await L.bal(s)
  say(tag, 'Balances on 149', JSON.stringify({ people: b0.people, first: b0.first, magnifier: b0.magnifier, box: b0.boxDrawn }))
  /* magnifier open and closed (phone) */
  if (s.phone) {
    await A.press(s, L.TT('bal-search-open'), `${tag}-1-magnifier-open`, 500); const o = await L.bal(s)
    await A.press(s, L.TT('bal-search-open'), `${tag}-2-magnifier-closed`, 500); const c = await L.bal(s)
    check(`${tag} WB15: magnifier opens the box and closes it`, o.boxDrawn && !c.boxDrawn, { opened: o.boxDrawn, closed: !c.boxDrawn }, [])
    await A.press(s, L.TT('bal-search-open'), null, 500)
  }
  /* type and clear */
  await A.typeIn(s, L.TT('bal-search'), 'Osprey'); await sleep(400)
  const t1 = await L.bal(s); await shot(s, `${tag}-3-typed`)
  await A.typeIn(s, L.TT('bal-search'), ''); await sleep(400)
  const t2 = await L.bal(s)
  check(`${tag} WB15: type a 149 name (${b0.people} -> ${t1.people}) then clear (-> ${t2.people})`, t1.people === 1 && t2.people === b0.people, { t1: t1.first, t2: t2.people }, [])
  await A.typeIn(s, L.TT('bal-search'), 'Osprey'); await sleep(300)
  /* Balances <-> Days taken */
  await A.press(s, L.TT('bal-view-taken'), `${tag}-4-days-taken`, 500)
  const d1 = await L.bal(s)
  await A.press(s, L.TT('bal-view-bal'), `${tag}-5-balances`, 500)
  const d2 = await L.bal(s)
  check(`${tag} WB15: Days taken and back — box "${d2.box}" kept, ${d2.people} person`, d1.viewTaken === 'true' && d2.viewBal === 'true' && d2.box === 'Osprey' && d2.people === 1, { d1: { taken: d1.viewTaken, box: d1.box, people: d1.people }, d2: { box: d2.box, people: d2.people } }, [])
  /* a person's window, opened and closed each way */
  const nameBtn = '[data-testid^="bal-name-"]'
  for (const how of ['x', 'escape', 'outside']) {
    await A.press(s, nameBtn, null, 700)
    const up = await winUp(s)
    await shot(s, `${tag}-6-window-open-${how}`)
    if (how === 'x') await A.press(s, '.bidsheet .win-x, .bidsheet [aria-label*="lose"], .bidsheet button', null, 500)
    else if (how === 'escape') { await s.page.keyboard.press('Escape'); await sleep(500) }
    else { const vp = await s.page.evaluate(() => [innerWidth, innerHeight]); if (s.phone) await s.page.touchscreen.tap(vp[0] / 2, vp[1] - 8); else await s.page.mouse.click(vp[0] - 20, vp[1] - 20); await sleep(500) }
    const down = await winUp(s)
    row(`${tag} WB15: person's window opened (${up}) and closed by ${how} (${down})`, up > 0 && down === 0 ? 'PASS' : 'FAIL', { up, down }, [])
    if (down > 0) { await s.page.keyboard.press('Escape'); await sleep(300) }
  }
  /* the week: type, clear by a blank click */
  await A.go(s, 'editsched'); await sleep(1000)
  await A.typeIn(s, '#searchE', 'Kestrel'); await sleep(500)
  const w1 = { v: await L.val(s, '#searchE'), hl: await s.page.evaluate(() => document.querySelectorAll('.puck.hl').length) }
  await shot(s, `${tag}-7-week-typed`)
  /* "clear by a blank click": a click on empty week background */
  const blank = await s.page.evaluate(() => { const e = document.querySelector('#vWeek, .weekwrap, main'); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left + 6), Math.round(r.bottom - 6)] })
  if (blank) { if (s.phone) await s.page.touchscreen.tap(blank[0], blank[1]); else await s.page.mouse.click(blank[0], blank[1]); await sleep(600) }
  const w2 = { v: await L.val(s, '#searchE'), hl: await s.page.evaluate(() => document.querySelectorAll('.puck.hl').length) }
  await shot(s, `${tag}-8-week-after-blank-click`)
  row(`${tag} WB15: week search typed on 149 (lit ${w1.hl}) then a blank click`, 'RECORD', { typed: w1, afterBlankClick: w2, clickedAt: blank }, [])
  await A.typeIn(s, '#searchE', ''); await sleep(400)
  const w3 = { v: await L.val(s, '#searchE'), hl: await s.page.evaluate(() => document.querySelectorAll('.puck.hl').length) }
  check(`${tag} WB15: week box cleared by hand — nothing lit`, w3.v === '' && w3.hl === 0, w3, [])
}
await A.finish()
