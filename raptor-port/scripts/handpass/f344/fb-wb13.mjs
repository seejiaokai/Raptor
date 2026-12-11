// WB13 — the Tracker's "Find event…" and All events' "filter…" typed on 142; pick 149 — RECORD both.
const L = await import('./fb-lib.mjs')
const { A, sleep, say, mk, check, row, shot } = L
A.lot('wb13', 'fb-wb13 v1')
const boxes = s => s.page.evaluate(() => [...document.querySelectorAll('input')].filter(e => e.getBoundingClientRect().width > 1).map(e => ({ id: e.id, ph: e.placeholder, v: e.value, aria: e.getAttribute('aria-label') })))
const btns = s => s.page.evaluate(() => [...document.querySelectorAll('#page-tracker button, [data-page-body] button, button')].filter(e => e.getBoundingClientRect().width > 1 && /event|all/i.test(e.textContent)).map(e => (e.id || e.dataset.testid || '') + ':' + e.textContent.trim().slice(0, 30)).slice(0, 12))
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const s = await mk(size, 'base')
  await A.signIn(s, 'ad')
  await A.go(s, 'tracker'); await sleep(2000)
  say(tag, 'tracker boxes', JSON.stringify(await boxes(s)), 'btns', JSON.stringify(await btns(s)))
  await shot(s, `${tag}-0-tracker`)
  const find = s.page.locator('input[placeholder^="Find event"]').filter({ visible: true }).first()
  let f1 = null
  if (await find.count()) { await find.fill('zz'); await sleep(500); f1 = await find.inputValue() } else say(tag, 'no Find event box drawn here; in DOM:', await s.page.evaluate(() => !!document.getElementById('hSearch')))
  /* All events */
  const allBtn = await s.page.evaluate(() => { const b = document.getElementById('showAllBtn') || document.getElementById('showAllTab'); if (!b || b.getBoundingClientRect().width < 1) return null; b.setAttribute('data-f344all', '1'); return b.textContent.trim() })
  say(tag, 'all events button', allBtn)
  let a1 = null
  if (allBtn) { await A.press(s, '[data-f344all="1"]', `${tag}-1-all-events`, 700); const fl = s.page.locator('input[placeholder^="filter"]').filter({ visible: true }).first(); if (await fl.count()) { await fl.fill('zz'); await sleep(400); a1 = await fl.inputValue() } else say(tag, 'no filter box', JSON.stringify(await boxes(s))) }
  await shot(s, `${tag}-2-typed`)
  const openBefore = allBtn ? (await boxes(s)).filter(b => /filter/i.test(b.ph)).length : 0
  if (allBtn) { await s.page.keyboard.press('Escape'); await sleep(600); say(tag, 'after Escape, filter boxes drawn:', (await boxes(s)).filter(b => /filter/i.test(b.ph)).length) }
  await shot(s, `${tag}-2b-all-events-shut`)
  await L.pickVia(s, 149, `${tag}-3-pick149`); await sleep(1200)
  const w = await A.where(s)
  const bxA = await boxes(s)
  await shot(s, `${tag}-4-tracker-149`)
  /* reopen All events if shut */
  let a2 = null
  if (allBtn && !bxA.some(b => /^filter/i.test(b.ph))) { const again = await s.page.evaluate(() => { const b = document.getElementById('showAllBtn') || document.getElementById('showAllTab'); if (!b || b.getBoundingClientRect().width < 1) return false; b.setAttribute('data-f344all', '2'); return true }); if (again) await A.press(s, '[data-f344all="2"]', null, 700) }
  const bxB = await boxes(s)
  await shot(s, `${tag}-5-all-events-149`)
  row(`${tag} WB13: Tracker boxes typed on 142 ("Find event" ${f1}, All events' filter ${a1}) then pick 149 (reading F-R5)`, 'RECORD', { landed: w, boxesAfterPick: bxA, boxesAfterReopeningAllEvents: bxB })
}
await A.finish()
