// rb-wb11 v1 — WB11: the plain-user round on Balances after a return (Saber, then Ranger in the same profile)
import * as L from './rb-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row, check } = L
console.log('rb-wb11 v1')
const vis = (s, sel) => s.page.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }).length, sel)
const raw = (s, id) => s.page.evaluate(id => { const e = document.querySelector(`[data-testid="${id}"]`); return e ? (e.tagName === 'INPUT' ? e.value : e.textContent.replace(/\s+/g, ' ').trim()) : null }, id)
const focusId = s => s.page.evaluate(() => document.activeElement ? (document.activeElement.getAttribute('data-testid') || document.activeElement.id || document.activeElement.tagName) : null)
async function back(s, tag) { // the WA1 route: search typed, Help, back
  if (s.phone && !(await shown(s, TT('bal-search')))) await press(s, TT('bal-search-open'), null, 500)
  await A.typeIn(s, TT('bal-search'), 'Re'); await sleep(500)
  await L.goTo(s, 'help'); await sleep(500); await L.goTo(s, 'leavewar'); await sleep(1300)
  const b = await L.bal(s); await shot(s, `${tag}-00-returned`); return b
}
async function windows(s, tag, pid) {
  const out = {}
  // person window: closed by ✕, Escape (desktop), a tap outside
  for (const how of s.phone ? ['x', 'outside'] : ['x', 'esc', 'outside']) {
    await press(s, TT(`bal-name-${pid}`), null, 700)
    const open = await shown(s, TT('person-window'))
    if (how === 'x') await press(s, TT('person-window') + ' [aria-label="Close"], ' + TT('pw-close'), null, 500)
    if (how === 'esc') { await s.page.keyboard.press('Escape'); await sleep(500) }
    if (how === 'outside') { await s.page.mouse.click ? await (s.phone ? s.page.touchscreen.tap(8, 400) : s.page.mouse.click(8, 400)) : 0; await sleep(500) }
    out[`pw-${how}`] = { opened: open, stillOpen: await shown(s, TT('person-window')) }
    if (await shown(s, TT('person-window'))) { await s.page.keyboard.press('Escape'); await sleep(400) }
  }
  for (const how of s.phone ? ['x', 'outside'] : ['x', 'esc', 'outside']) {
    await press(s, TT('bal-grades'), null, 700)
    const open = (await vis(s, '[role="dialog"]')) > 0
    if (how === 'x') await s.page.evaluate(() => { const d = [...document.querySelectorAll('[role="dialog"]')].find(e => e.getBoundingClientRect().width > 1); const b = d && [...d.querySelectorAll('button')].find(e => /Close|✕|×/.test(e.getAttribute('aria-label') || e.textContent)); if (b) b.click() })
    if (how === 'esc') { await s.page.keyboard.press('Escape'); await sleep(500) }
    if (how === 'outside') { await (s.phone ? s.page.touchscreen.tap(8, 300) : s.page.mouse.click(8, 300)); await sleep(500) }
    await sleep(400)
    out[`grades-${how}`] = { opened: open, stillOpen: (await vis(s, '[role="dialog"]')) > 0 }
    if ((await vis(s, '[role="dialog"]')) > 0) { await s.page.keyboard.press('Escape'); await sleep(400) }
  }
  return out
}
for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`wb11-${d}`, 'rb-wb11 v1'); const s = await L.newRun(size)
  await A.signIn(s, 'ad'); await L.toBal(s, `${d}-s-00`)
  const ret = await back(s, `${d}-s`)
  row(`${d}-WB11 Saber returned by the WA1 route`, ret.box === 'Re' && ret.page === 'leavewar' ? 'PASS' : 'FAIL', ret)
  // views both ways
  await press(s, TT('bal-view-taken'), `${d}-s-01-taken`, 600); const v1 = await L.bal(s)
  await press(s, TT('bal-view-bal'), `${d}-s-02-bal`, 600); const v2 = await L.bal(s)
  check(`${d}-WB11 Balances / Days taken both ways`, v1.viewTaken === 'true' && v2.viewBal === 'true', { taken: v1.viewTaken, bal: v2.viewBal, rowsTaken: v1.people, rowsBal: v2.people })
  // search typed, cleared by hand, folded
  if (s.phone && !(await shown(s, TT('bal-search')))) await press(s, TT('bal-search-open'), null, 500)
  await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(400); const s1 = await L.bal(s)
  await A.typeIn(s, TT('bal-search'), ''); await sleep(400); const s2 = await L.bal(s); await shot(s, `${d}-s-03-search-cleared`)
  if (s.phone) { await press(s, TT('bal-search-open'), `${d}-s-04-folded`, 500) }
  check(`${d}-WB11 search typed then cleared`, s1.people === 1 && s2.people > s1.people, { typed: s1.people, cleared: s2.people })
  // Tab reaches the box (desktop)
  if (!s.phone) { await s.page.evaluate(() => document.activeElement?.blur()); await s.page.keyboard.press('Tab'); let hit = false; for (let i = 0; i < 12 && !hit; i++) { hit = (await focusId(s)) === 'bal-search'; if (!hit) await s.page.keyboard.press('Tab') } row(`${d}-WB11 Tab reaches the search box`, hit ? 'PASS' : 'FAIL', { focus: await focusId(s) }) }
  // a grade picked, Grades…
  if (s.phone && !(await shown(s, TT('bal-search')))) await press(s, TT('bal-search-open'), null, 400)
  await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(500)
  const pid = await L.pidOf(s, 'Reaper')
  await press(s, TT(`bal-grade-${pid}`), `${d}-s-05-grade-list`, 600)
  const opt = await s.page.evaluate(() => { const o = [...document.querySelectorAll('[data-testid^="bal-grade-opt-"]')].filter(e => e.getBoundingClientRect().width > 1 && e.dataset.testid !== 'bal-grade-opt-none' && e.getAttribute('aria-checked') !== 'true')[0]; if (o) { o.setAttribute('data-rbo', '1'); return o.textContent.trim() } return null })
  if (opt) await press(s, '[data-rbo="1"]', `${d}-s-06-grade-picked`, 800)
  row(`${d}-WB11 a grade picked`, opt ? 'PASS' : 'FAIL', { picked: opt, now: await s.page.evaluate(pid => document.querySelector(`[data-testid="bal-grade-${pid}"]`)?.getAttribute('aria-label'), pid) })
  // windows closed three ways
  const w = await windows(s, d, pid); const bad = Object.entries(w).filter(([, v]) => !v.opened || v.stillOpen)
  row(`${d}-WB11 windows closed by x / Escape / tap outside`, bad.length ? 'FAIL' : 'PASS', w)
  // figure typed and entered, then person window and grid show it
  const sel = TT(`bal-LVE-${pid}`)
  await s.page.evaluate(sel => { const e = document.querySelector(sel); e.scrollIntoView({ block: 'center' }); e.focus() }, sel); await sleep(300)
  await s.page.keyboard.press('Control+A'); await s.page.keyboard.type('31', { delay: 40 }); await s.page.keyboard.press('Enter'); await sleep(700)
  const f1 = await raw(s, `bal-LVE-${pid}`)
  await press(s, TT(`bal-name-${pid}`), `${d}-s-07-pw-after-figure`, 800)
  const pwTxt = await s.page.evaluate(() => document.querySelector('[data-testid="person-window"]')?.textContent.replace(/\s+/g, ' ').slice(0, 160))
  await s.page.keyboard.press('Escape'); await sleep(400)
  if (await shown(s, TT('person-window'))) await press(s, TT('person-window') + ' [aria-label="Close"]', null, 400)
  await press(s, TT('lw-tab-grid'), `${d}-s-08-grid-after-figure`, 1000)
  const gridTxt = await s.page.evaluate(() => { const r = [...document.querySelectorAll('[data-testid^="row-"]')].find(e => e.textContent.trim().startsWith('Reaper')); return r ? r.textContent.replace(/\s+/g, ' ').slice(0, 60) : null })
  row(`${d}-WB11 a figure typed and entered`, f1 === '31' && /31/.test(pwTxt || '') && /31/.test(gridTxt || '') ? 'PASS' : 'FAIL', { box: f1, personWindow: pwTxt, gridRow: gridTxt })
  // each tab
  const tabs = {}
  for (const t of ['lw-tab-approvals', 'lw-tab-balances', 'oil-tracker', 'lw-tab-grid']) { await press(s, TT(t), `${d}-s-09-${t}`, 900); tabs[t] = await L.tabSel(s); if (t === 'oil-tracker') { if (await shown(s, TT('oil-close'))) await press(s, TT('oil-close'), null, 600); tabs['after-oil-x'] = await L.tabSel(s) } }
  row(`${d}-WB11 each tab of the tab row`, 'RECORD', tabs)
  // lock on/off then Ranger
  await press(s, TT('lw-tab-balances'), null, 900)
  await press(s, TT('bal-lock'), `${d}-s-10-lock-on`, 700); const lk1 = await s.page.evaluate(() => document.querySelector('[data-testid="bal-lock"]')?.getAttribute('aria-checked'))
  await L.A.signOut(s); await A.signIn(s, 'us'); await L.toBal(s, `${d}-r-00`)
  const r1 = { locked: await shown(s, TT('bal-locked')), padlockShown: await vis(s, '[data-testid="bal-locked"]'), boxesEditable: await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="bal-LVE-"]')].filter(e => e.getBoundingClientRect().width > 1 && e.tagName === 'INPUT' && !e.readOnly && !e.disabled).length) }
  await shot(s, `${d}-r-01-locked`)
  const rr = await back(s, `${d}-r`)
  row(`${d}-WB11 Ranger: lock on, returned by the WA1 route`, r1.locked && rr.box === 'Re' ? 'PASS' : 'FAIL', { lockOnSaber: lk1, ranger: r1, returned: rr })
  await L.A.signOut(s); await A.signIn(s, 'ad'); await L.toBal(s, `${d}-s2-00`)
  await press(s, TT('bal-lock'), `${d}-s2-01-lock-off`, 700); const lk2 = await s.page.evaluate(() => document.querySelector('[data-testid="bal-lock"]')?.getAttribute('aria-checked'))
  await L.A.signOut(s); await A.signIn(s, 'us'); await L.toBal(s, `${d}-r2-00`)
  const r2 = { locked: await shown(s, TT('bal-locked')), boxesEditable: await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="bal-LVE-"]')].filter(e => e.getBoundingClientRect().width > 1 && e.tagName === 'INPUT' && !e.readOnly && !e.disabled).length) }
  row(`${d}-WB11 Ranger: lock off`, !r2.locked && r2.boxesEditable > 0 ? 'PASS' : 'FAIL', { lockOffSaber: lk2, ranger: r2 })
}
await A.finish()
