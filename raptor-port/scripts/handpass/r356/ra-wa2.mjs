// ra-wa2 v1 — WA2 left from Grid, WA3 left from Approvals, WA4 grid's first showing after a Balances return
const L = await import('./ra-lib.mjs')
const { sleep, say, shot, press, tabs, goTo, goLWFirst, check, row, leak } = L
L.lot('wa2', 'ra-wa2 v1')
const WKD = { eng: 'webkit', w: 1536, h: 864, scale: 1, touch: false }
const gs = s => s.page.evaluate(() => { const w = document.querySelector('.mx-wrap'); const m = document.querySelector('[data-testid="month-strip"] button.on'); const hb = document.querySelector('.mx-hbar'); const hr = hb ? hb.getBoundingClientRect() : null
  const g = document.querySelector('#page-leavewar .lw-gridhost')
  return { y: Math.round(scrollY), x: w ? Math.round(w.scrollLeft) : null, month: m ? m.textContent.trim() : null, hbar: hr ? [Math.round(hr.width), Math.round(hr.top)] : null, ww: w ? w.scrollWidth : null, gridShown: g ? (!g.hidden && g.getBoundingClientRect().height > 1) : null, slim: !!document.querySelector('[data-testid="appr-slim"]') && document.querySelector('[data-testid="appr-slim"]').getBoundingClientRect().height > 1, lit: document.querySelectorAll('[data-testid^="appr-line-"].lit-approved, [data-testid^="appr-line-"].lit-refused').length, lines: document.querySelectorAll('[data-testid^="appr-line-"]').length, cnt: document.querySelector('[data-testid="lw-approvals-count"]')?.textContent || null } })
const sizes = [['d', L.DESK, 1.25], ['p', L.PHONE, null]]
for (const [tag, size, dz] of sizes) {
  const p = await L.profile({ size, dz }); const s = await L.win(p)
  await L.signIn(s, 'ad'); await L.go(s, 'leavewar'); await sleep(2000)
  const first = await gs(s); say('fresh first visit', tag, JSON.stringify(first)); await shot(s, `${tag}-fresh-first`)
  row(`WA2 ${tag} a fresh session's first visit lands (month lit)`, 'RECORD', first, [])
  // WA2
  await press(s, '[data-testid="month-JUN"]', null, 1200)
  await s.page.evaluate(() => scrollTo(0, 420)); await sleep(700)
  const b4 = await gs(s); await shot(s, `${tag}-wa2-grid-before`)
  await goTo(s, 'help'); await sleep(500); await goTo(s, 'inputs'); await sleep(500)
  await goLWFirst(s, `${tag}-wa2-back`)
  const af = await gs(s); const st = await tabs(s)
  check(`WA2 ${tag}: left from Grid, back on Grid where he was (month ${b4.month}, y ${b4.y}, x ${b4.x})`, st.grid === 'true' && af.month === b4.month && Math.abs(af.y - b4.y) < 6 && Math.abs(af.x - b4.x) < 8 && st.bal !== 'true', { b4, af, st })
  await L.balTab(s, `${tag}-wa2-then-balances`)
  row(`WA2 ${tag}: Balances pressed after the Grid return (question (d))`, 'RECORD', await tabs(s), [])
  // WA3: Approvals
  await press(s, '[data-testid="lw-tab-approvals"]', `${tag}-wa3-appr`, 1000)
  const a0 = await gs(s)
  await press(s, '[data-testid="appr-line-wolf"] [data-testid="appr-approve"]', `${tag}-wa3-approved`, 700)
  await press(s, '[data-testid="appr-line-gambit"] [data-testid="appr-refuse"], [data-testid="appr-line-bruise"] [data-testid="appr-refuse"]', null, 700)
  const a1 = await gs(s)
  await goTo(s, 'help'); await sleep(500); await goLWFirst(s, `${tag}-wa3-back`)
  const a2 = await gs(s); const s2 = await tabs(s)
  check(`WA3 ${tag}: left from Approvals -> Grid on return, Approvals not lit`, s2.grid === 'true' && s2.appr !== 'true', { a0, a1, a2, s2 })
  await press(s, '[data-testid="lw-tab-approvals"]', `${tag}-wa3-reopen`, 1000)
  const a3 = await gs(s)
  check(`WA3 ${tag}: reopening Approvals is a fresh visit (no lit lines); count only pending`, a3.lit === 0, { a0, a1, a3 })
  row(`WA3 ${tag}: counts`, 'RECORD', { before: a0.cnt, afterDecisions: a1.cnt, reopened: a3.cnt, linesBefore: a0.lines, linesAfterReopen: a3.lines }, [])
  // Back to Approvals keeps the visit
  await press(s, '[data-testid="appr-line-slash"] [data-testid="appr-approve"]', null, 700)
  const k0 = await gs(s)
  const dts = await s.page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="appr-line-bane"] [data-testid="appr-dates"]')][0]; if (b) b.setAttribute('data-ra-d', '1'); return !!b })
  await press(s, '[data-testid="appr-line-bane"] [data-testid="appr-dates"]', `${tag}-wa3-keep-dates`, 1200)
  await press(s, '[data-testid="appr-back"]', `${tag}-wa3-keep-back`, 900)
  const k1 = await gs(s)
  check(`WA3 ${tag}: "Back to Approvals" after a decision keeps the visit (decided line still lit)`, k1.lit >= 1 && (await tabs(s)).appr === 'true', { k0, k1 })
  // slim bar
  await press(s, '[data-testid="appr-dates"]', `${tag}-wa3-dates`, 1200)
  const sl = await gs(s); const sls = await tabs(s)
  row(`WA3 ${tag}: after a request's dates tap`, 'RECORD', { sl, sls }, [])
  if (sl.slim) {
    await press(s, '[data-testid="appr-back"]', `${tag}-wa3-backtoappr`, 900)
    const bk = await gs(s)
    check(`WA3 ${tag}: "Back to Approvals" returns to Approvals`, (await tabs(s)).appr === 'true', bk)
    await press(s, '[data-testid="appr-dates"]', null, 1200)
    await goTo(s, 'help'); await sleep(500); await goLWFirst(s, `${tag}-wa3-slim-away`)
    const z = await gs(s); const zt = await tabs(s)
    check(`WA3 ${tag}: left with the slim bar up -> Grid, no bar`, zt.grid === 'true' && !z.slim && zt.appr !== 'true', { z, zt })
  } else row(`WA3 ${tag}: slim bar not found`, 'NOT WALKED', sl, [])
  // Balances -> Grid -> away
  await L.balTab(s); await L.search(s, 'Reaper')
  await press(s, '[data-testid="lw-tab-grid"]', null, 900)
  await goTo(s, 'help'); await sleep(500); await goLWFirst(s, `${tag}-wa3-bal-grid-away`)
  const g1 = await tabs(s)
  check(`WA3 ${tag}: Balances -> Grid -> away -> back: Grid`, g1.grid === 'true' && g1.bal !== 'true', g1)
  await L.balTab(s, `${tag}-wa3-bal-pressed`)
  row(`WA3 ${tag}: Balances pressed after Balances -> Grid -> away (question (d))`, 'RECORD', await tabs(s), [])
  // Balances -> Approvals -> away
  await L.search(s, 'Reaper')
  await press(s, '[data-testid="lw-tab-approvals"]', null, 900)
  await goTo(s, 'help'); await sleep(500); await goLWFirst(s, `${tag}-wa3-bal-appr-away`)
  const g2 = await tabs(s)
  check(`WA3 ${tag}: Balances -> Approvals -> away -> back: Grid`, g2.grid === 'true' && g2.bal !== 'true', g2)
  await L.balTab(s, `${tag}-wa3-bal-pressed2`)
  row(`WA3 ${tag}: Balances pressed after Balances -> Approvals -> away (question (d))`, 'RECORD', await tabs(s), [])
}
// WA4
for (const [tag, size, dz] of [['d', L.DESK, 1.25], ['wk', WKD, null], ['p', L.PHONE, null]]) {
  const p = await L.profile({ size, dz }); const s = await L.win(p)
  await L.signIn(s, 'ad'); await L.go(s, 'leavewar'); await sleep(2000)
  await press(s, '[data-testid="month-AUG"]', null, 1200)
  await s.page.evaluate(() => scrollTo(0, 400)); await sleep(700)
  const b4 = await gs(s); await shot(s, `${tag}-wa4-grid-before`)
  await press(s, '[data-testid="lw-tab-balances"]', null, 900)
  await goTo(s, 'help'); await sleep(60000)
  await goLWFirst(s, `${tag}-wa4-back-bal`)
  const bl = await tabs(s)
  check(`WA4 ${tag}: return lands on Balances`, bl.bal === 'true' && bl.gridShown === false, bl)
  await press(s, '[data-testid="lw-tab-grid"]', `${tag}-wa4-grid`, 1200)
  const af = await gs(s)
  await shot(s, `${tag}-wa4-grid-settled`)
  // fill: scroll to start and end
  const lr = await s.page.evaluate(async () => { const w = document.querySelector('.mx-wrap'); const out = {}; w.scrollLeft = 0; await new Promise(r => setTimeout(r, 1500)); out.janHeads = [...document.querySelectorAll('.mx-wrap *')].filter(e => /^JAN\b/.test(e.textContent.trim()) && e.children.length === 0 && e.getBoundingClientRect().width > 1).length; out.start = Math.round(w.scrollLeft); w.scrollLeft = w.scrollWidth; await new Promise(r => setTimeout(r, 1500)); out.decHeads = [...document.querySelectorAll('.mx-wrap *')].filter(e => /^DEC\b/.test(e.textContent.trim()) && e.children.length === 0 && e.getBoundingClientRect().width > 1).length; out.end = Math.round(w.scrollLeft); return out })
  await shot(s, `${tag}-wa4-end-dec`)
  await s.page.evaluate(() => { document.querySelector('.mx-wrap').scrollLeft = 0 }); await sleep(1200); await shot(s, `${tag}-wa4-start-jan`)
  row(`WA4 ${tag}: grid after the return (month lit ${af.month}, was ${b4.month}; y ${af.y} was ${b4.y}; hbar ${JSON.stringify(af.hbar)})`, 'RECORD', { b4, af, lr }, [])
  check(`WA4 ${tag}: same place (month ${b4.month}) and bottom bar present`, af.month === b4.month && Math.abs(af.y - b4.y) < 8 && !!af.hbar && af.hbar[0] > 50, { b4, af })
  check(`WA4 ${tag}: January and December headings drawn at the two ends`, lr.janHeads > 0 && lr.decHeads > 0, lr)
  if (!s.phone) { // hover ring + day window by a tap
    await s.page.evaluate(() => { const w = document.querySelector('.mx-wrap'); w.scrollLeft = 3500 }); await sleep(900)
    const c = await s.page.evaluate(() => { const cells = [...document.querySelectorAll('.mx-wrap [data-day], .mx-wrap .cell, .mx-wrap td')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 10 && r.top > 300 && r.top < innerHeight - 60 && r.left > 300 && r.left < innerWidth - 100 }); const e = cells[0]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, cls: e.className } })
    if (c) { await s.page.mouse.move(c.x, c.y); await sleep(500); await shot(s, `${tag}-wa4-hover`); await s.page.mouse.click(c.x, c.y); await sleep(900); await shot(s, `${tag}-wa4-tap-day`); row(`WA4 ${tag}: hover ring + a tap on a cell (see pictures)`, 'RECORD', c, []) }
    else row(`WA4 ${tag}: no cell found for hover`, 'NOT WALKED', {}, [])
  } else {
    const c = await s.page.evaluate(() => { const cells = [...document.querySelectorAll('.mx-wrap [data-day], .mx-wrap .cell, .mx-wrap td')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 10 && r.top > 300 && r.top < innerHeight - 200 && r.left > 120 && r.left < innerWidth - 40 }); const e = cells[0]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
    if (c) { await s.page.touchscreen.tap(c.x, c.y); await sleep(100); await shot(s, `${tag}-wa4-tap-day-0`); await sleep(900); await shot(s, `${tag}-wa4-tap-day`); row(`WA4 ${tag}: tap a day (see pictures)`, 'RECORD', c, []) }
  }
}
await L.finish()
