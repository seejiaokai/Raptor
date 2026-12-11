// ra-wa5 v1 — WA5 nothing of the war while away; WA6 squadron changes
const L = await import('./ra-lib.mjs')
const { sleep, say, shot, press, tabs, goTo, goLWFirst, goLW, check, row, leak } = L
L.lot('wa5', 'ra-wa5 v1')
const names = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="bal-name-"]')].filter(n => n.getBoundingClientRect().width > 1).map(n => (n.getAttribute('aria-label') || '').split(':')[0]).slice(0, 6))
const over = s => s.page.evaluate(() => {
  const out = []; const chk = (sel, nm) => { const e = document.querySelector(sel); if (!e) return; const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return; const h = document.elementFromPoint(Math.min(innerWidth - 2, r.left + r.width / 2), Math.min(innerHeight - 2, Math.max(2, r.top + r.height / 2))); if (h && h.closest('#page-leavewar')) out.push(nm) }
  chk('.mx-hbar', 'hbar'); chk('.mx-hscroll', 'hscroll'); chk('[data-testid="bal-search"]', 'bal-search'); chk('[data-testid="balances-page"]', 'balances'); chk('[data-testid="manning-bubble"]', 'bubble'); chk('.lw-bubble', 'bubble2'); chk('[data-testid="lw-tab-grid"]', 'tabrow')
  return out })
const typeTime = async s => { const sel = 'input[type="text"]:not([disabled]), textarea'; const ok = await s.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(n => { const r = n.getBoundingClientRect(); return r.width > 40 && r.height > 8 && r.top > 0 && r.top < innerHeight && !n.closest('#page-leavewar') }); if (!e) return false; e.setAttribute('data-ra-t', '1'); return true }, sel); if (!ok) return null
  const loc = s.page.locator('[data-ra-t="1"]'); await loc.focus().catch(() => {}); const t0 = Date.now(); await s.page.keyboard.type('abcdefghijklmnopqrstuvwxyz', { delay: 0 }); const dt = Date.now() - t0; await s.page.evaluate(() => { const e = document.querySelector('[data-ra-t="1"]'); e && e.removeAttribute('data-ra-t') }); return dt }
for (const [tag, size, dz] of [['d', L.DESK, 1.25], ['p', L.PHONE, null]]) {
  const p = await L.profile({ size, dz }); const s = await L.win(p)
  await L.signIn(s, 'ad'); await L.go(s, 'leavewar'); await sleep(2000)
  const timing = {}
  for (const from of ['balances', 'grid']) {
    for (const pg of ['help', 'editsched', 'inputs', 'quals', 'tracker']) {
      await L.go(s, 'leavewar'); await sleep(500)
      await s.page.evaluate(() => scrollTo(0, 0)); await sleep(400); await press(s, `[data-testid="lw-tab-${from}"]`, null, 900)
      if (from === 'balances') await L.search(s, 'Reaper')
      await goTo(s, pg); await sleep(1200)
      const lk = await leak(s), ov = await over(s); const y = await s.page.evaluate(() => Math.round(scrollY))
      await shot(s, `${tag}-wa5-${from}-${pg}`)
      let tt = null
      if (pg === 'editsched') { tt = await typeTime(s); timing[from] = tt }
      check(`WA5 ${tag} left from ${from} to ${pg}: nothing of the Leave War on top (scroll bar, bubble, bars, search)`, lk.length === 0 && ov.length === 0, { lk, ov, y, typeMs: tt })
    }
  }
  row(`WA5 ${tag}: typing 26 chars on Edit Schedule, from Balances vs from Grid (ms)`, 'RECORD', timing, [])
}
// WA6
for (const [tag, size, dz] of [['d', L.DESK, 1.25], ['p', L.PHONE, null]]) {
  const p = await L.profile({ size, dz }); const s = await L.win(p)
  await L.signIn(s, 'ad'); await L.go(s, 'leavewar'); await sleep(2000)
  const n150 = await L.newSquadron(s, 150, 'Kestrel · 149', { name: `${tag}-wa6-new150` }); say('new150', JSON.stringify(n150))
  const order = await L.menuOrder(s); say('picker', JSON.stringify(order))
  const toBalT = async (q) => { await L.go(s, 'leavewar'); await sleep(700); await press(s, '[data-testid="lw-tab-balances"]', null, 1000); await press(s, '[data-testid="bal-view-taken"]', null, 500); if (q) await L.search(s, q) }
  // (a) on the page
  await L.pick(s, 142); await sleep(800)
  await toBalT('Reaper')
  await shot(s, `${tag}-wa6a-before`)
  await L.pick(s, 149); await sleep(1200); await shot(s, `${tag}-wa6a-after`)
  let st = await tabs(s); const nm149 = await names(s)
  check(`WA6a ${tag}: on the page, 142 -> 149: Balances, Days taken, box empty${s.phone ? ' and folded' : ''}, 149's people`, st.bal === 'true' && st.view === 'taken' && (st.q ?? '') === '' && (!s.phone || st.searchOpen !== 'true') && st.rows > 0, { st, nm149 })
  // (b) while away
  await L.pick(s, 142); await sleep(800); await toBalT('Reaper')
  await goTo(s, 'help'); await sleep(500)
  await L.pick(s, 149); await sleep(1200)
  await goLWFirst(s, `${tag}-wa6b-back149`)
  st = await tabs(s); const nb = await names(s)
  check(`WA6b ${tag}: 142 -> 149 while away: back on Balances, Days taken kept, box empty${s.phone ? ', folded' : ''}, 149's people`, st.bal === 'true' && st.view === 'taken' && (st.q ?? '') === '' && (!s.phone || st.searchOpen !== 'true') && st.rows > 0, { st, nb })
  const nm = (nb[0] || '').trim()
  if (nm) {
    await L.search(s, nm.slice(0, 4), `${tag}-wa6b-typed149`)
    await goTo(s, 'help'); await sleep(500); await goLWFirst(s, `${tag}-wa6b-typed149-back`)
    const t2 = await tabs(s)
    check(`WA6b ${tag}: a 149 name typed ("${nm.slice(0, 4)}") is kept over a trip in 149`, t2.bal === 'true' && (t2.q ?? '') === nm.slice(0, 4), t2)
  }
  // (c) 142 -> 149 -> 150 -> 142 while away
  await L.pick(s, 142); await sleep(800); await toBalT('Reaper')
  await goTo(s, 'help'); await sleep(500)
  for (const n of [149, 150, 142]) { await L.pick(s, n); await sleep(900) }
  await goLWFirst(s, `${tag}-wa6c-back142`)
  st = await tabs(s)
  check(`WA6c ${tag}: 142 -> 149 -> 150 -> 142 while away: Balances, Days taken, box empty (Reaper not revived)`, st.bal === 'true' && st.view === 'taken' && (st.q ?? '') === '', st)
  // (c2) 150 shown while away
  await L.pick(s, 142); await sleep(800); await toBalT('Reaper')
  await goTo(s, 'help'); await sleep(500); await L.pick(s, 150); await sleep(1200)
  await goLWFirst(s, `${tag}-wa6c2-back150`)
  st = await tabs(s)
  row(`WA6 ${tag}: back on 150 (period?) Balances state`, 'RECORD', st, [])
  // (d) there and back while away, war not opened (question e)
  await L.pick(s, 142); await sleep(800); await toBalT('Reaper')
  await goTo(s, 'help'); await sleep(500); await L.pick(s, 149); await sleep(900); await L.pick(s, 142); await sleep(900)
  await goLWFirst(s, `${tag}-wa6d-back`)
  st = await tabs(s)
  row(`WA6d ${tag}: 142 -> 149 -> 142 while away, war never opened: what shows (question (e)); D3317 says a 149 -> 142 -> 149 opens whole`, 'RECORD', st, [])
  // (e) 149 -> 142 -> 149 with a 149 filter typed
  await L.pick(s, 149); await sleep(900); await toBalT(null); if (nm) await L.search(s, nm.slice(0, 4))
  await goTo(s, 'help'); await sleep(500); await L.pick(s, 142); await sleep(900); await L.pick(s, 149); await sleep(900)
  await goLWFirst(s, `${tag}-wa6e-back`)
  st = await tabs(s)
  row(`WA6e ${tag}: 149 (filter typed) -> 142 -> 149 while away: filter gone? (D3317)`, (st.q ?? '') === '' ? 'PASS' : 'FAIL', st, [])
}
await L.finish()
