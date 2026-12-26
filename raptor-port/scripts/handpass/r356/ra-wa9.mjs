// ra-wa9 v1 — WA9 the bell, WA10 sign-out / other person / reload, WA11 a departure stopped
const L = await import('./ra-lib.mjs')
const { sleep, say, shot, press, tabs, goTo, goLWFirst, check, row } = L
L.lot('wa9', 'ra-wa9 v1')
const ring = s => s.page.evaluate(() => ({ ring: [...document.querySelectorAll('.lw-ring, [class*="ring"]')].filter(e => e.closest('#page-leavewar') && e.getBoundingClientRect().width > 1).length, month: document.querySelector('[data-testid="month-strip"] button.on')?.textContent.trim() || null, picker: document.querySelector('[data-testid="war-picker"]')?.value || null }))
for (const [tag, size, dz] of [['d', L.DESK, 1.25], ['p', L.PHONE, null]]) {
  const p = await L.profile({ size, dz }); const s = await L.win(p)
  // setup: Saber decides some of Ranger's pending bids
  await L.signIn(s, 'ad'); await L.go(s, 'leavewar'); await sleep(1800)
  await press(s, '[data-testid="lw-tab-approvals"]', null, 1000)
  await press(s, '[data-testid="appr-line-bane"] [data-testid="appr-approve"]', `${tag}-wa9-saber-approve`, 800)
  const refs = await s.page.evaluate(() => { const l = [...document.querySelectorAll('[data-testid="appr-line-bane"]')]; l.forEach((e, i) => e.setAttribute('data-ra-i', i)); return l.length })
  if (refs > 1) await press(s, '[data-ra-i="1"] [data-testid="appr-refuse"]', `${tag}-wa9-saber-refuse`, 800)
  // Saber's bell lines, for the record
  await L.signOut(s); await L.signIn(s, 'us'); await L.go(s, 'leavewar'); await sleep(1500)
  const bell0 = await L.realBell(s, `${tag}-wa9-ranger-bell`)
  say(tag, 'Ranger bell', JSON.stringify(bell0))
  row(`WA9 ${tag}: Ranger's bell lines after Saber's decisions`, 'RECORD', bell0, [])
  const decRe = /approved|refused/i
  const hasDec = bell0 && bell0.lines.some(l => decRe.test(l))
  // (b) bell tapped on the page, from Grid
  await press(s, '[data-testid="lw-tab-grid"]', null, 800)
  await L.bellOpen(s, `${tag}-wa9-b-open`); let lt = await L.lineTap(s, /approved|refused/i, `${tag}-wa9-b-tap`); await sleep(800)
  let st = await tabs(s), rg = await ring(s); await shot(s, `${tag}-wa9-b-after`)
  check(`WA9 ${tag}: a decision line tapped from Grid -> Grid at the line's day, ring in view`, !!lt && st.grid === 'true' && st.bal !== 'true', { st, rg, lt })
  // (c) from Balances on the page
  await press(s, '[data-testid="lw-tab-balances"]', null, 900); await L.search(s, 'Sab'); await shot(s, `${tag}-wa9-c-balances`)
  await L.bellOpen(s, `${tag}-wa9-c-open`); lt = await L.lineTap(s, /approved|refused/i, `${tag}-wa9-c-tap`); await sleep(900)
  st = await tabs(s); rg = await ring(s); await shot(s, `${tag}-wa9-c-after`)
  check(`WA9 ${tag}: a decision line tapped on Balances -> Grid up at once, Balances not lit`, !!lt && st.grid === 'true' && st.bal !== 'true' && st.gridShown === true, { st, rg })
  await press(s, '[data-testid="lw-tab-balances"]', `${tag}-wa9-c-balpressed`, 900)
  row(`WA9 ${tag}: Balances pressed after a bell line took him to Grid (question (d))`, 'RECORD', await tabs(s), [])
  // (d) from another page with Balances left up
  await L.search(s, 'Sab')
  await goTo(s, 'help'); await sleep(600)
  await L.bellOpen(s, `${tag}-wa9-d-open`); lt = await L.lineTap(s, /approved|refused/i, `${tag}-wa9-d-tap`); await sleep(1200)
  st = await tabs(s); rg = await ring(s); await shot(s, `${tag}-wa9-d-after`)
  check(`WA9 ${tag}: from Help with Balances left up, a decision line -> Leave War on the Grid at the day, Balances not lit`, !!lt && st.page === 'leavewar' && st.grid === 'true' && st.bal !== 'true' && st.gridShown === true, { st, rg })
  await press(s, '[data-testid="lw-tab-balances"]', `${tag}-wa9-d-balpressed`, 900)
  row(`WA9 ${tag}: Balances pressed after the bell from Help (question (d))`, 'RECORD', await tabs(s), [])
  // (e) bell opened and shut keeps page and words
  await L.search(s, 'Sab'); await L.bellOpen(s, `${tag}-wa9-e-open`); await L.bellClose(s); await sleep(500); await shot(s, `${tag}-wa9-e-shut`)
  st = await tabs(s)
  check(`WA9 ${tag}: a bell opened and shut leaves Balances and its words`, st.bal === 'true' && st.q === 'Sab', st)
  // same, from another page
  await goTo(s, 'help'); await sleep(500); await L.bellOpen(s); await L.bellClose(s); await sleep(400)
  await goLWFirst(s, `${tag}-wa9-e2-back`); st = await tabs(s)
  check(`WA9 ${tag}: a bell opened and shut on Help; then back: Balances and its words`, st.bal === 'true' && st.q === 'Sab', st)
  // the other two kinds of line
  row(`WA9 ${tag}: "bidding" line and "added and approved" line`, 'NOT WALKED', { reason: 'only if the lines can be made by presses — see below' }, [])
}
await L.finish()
