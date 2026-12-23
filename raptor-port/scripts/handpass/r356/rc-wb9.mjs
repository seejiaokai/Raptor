// rc-wb9 v1 — WB9: midnight (and past 31 Dec) with Balances showing and with the war hidden behind Help
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('rc-wb9 v1')
const runAt = async (size, clock) => { const p = await A.profile({ size, dz: size.touch ? null : 1.25, clock }); return A.win(p) }
const todayProbe = s => s.page.evaluate(() => {
  const els = [...document.querySelectorAll('#page-leavewar [class]')].filter(e => { const c = typeof e.className === 'string' ? e.className : ''; return /today|\btod\b|tdy/i.test(c) && e.getBoundingClientRect().width > 1 })
  const dateTxt = e => (e.closest('[data-iso],[data-date]')?.getAttribute('data-iso') || e.closest('[data-iso],[data-date]')?.getAttribute('data-date') || '')
  return { n: els.length, items: els.slice(0, 4).map(e => `${e.className.toString().slice(0, 40)} | ${e.textContent.replace(/\s+/g, ' ').trim().slice(0, 16)} | ${dateTxt(e)}`), now: new Date().toString().slice(0, 33) }
})
const lockProbe = s => s.page.evaluate(() => ({ locks: [...document.querySelectorAll('#page-leavewar [class*="lock"], #page-leavewar [class*="closed"]')].filter(e => e.getBoundingClientRect().width > 1).length, chip: [...document.querySelectorAll('#page-leavewar button,#page-leavewar span')].map(e => e.textContent.trim()).filter(t => /Bidding|open/i.test(t) && t.length < 40).slice(0, 3) }))
const reaperRow = s => s.page.evaluate(() => { const r = [...document.querySelectorAll('[data-testid^="bal-row-"]')].find(e => e.getBoundingClientRect().width > 1); return r ? r.textContent.replace(/\s+/g, ' ').trim().slice(0, 140) : null })
const full = async s => ({ ...(await L.snap(s)), head: await L.val(s, TT('bal-taken-head')) || (await s.page.evaluate(() => { const m = document.body.innerText.match(/DAYS TAKEN IN [A-Z0-9 -]+/i); return m ? m[0] : null })), row: await reaperRow(s), periodPicked: await s.page.evaluate(() => { const e = document.querySelector('[data-testid="war-picker"]'); return e ? e.options[e.selectedIndex]?.textContent.trim() : null }) })
const setup = async (s, user, d, n) => {
  await A.signIn(s, user); await L.toBal(s, null); await press(s, TT('bal-view-taken'), null, 600); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Ranger'); await sleep(500)
  await shot(s, `${d}-wb9-${n}-00-before`)
}
for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`wb9-${d}`, 'rc-wb9 v1')
  for (const [name, clock, hidden, user] of [
    ['mid-showing', '2026-12-11T23:57:00+08:00', false, 'ad'],
    ['mid-hidden', '2026-12-11T23:57:00+08:00', true, 'ad'],
    ['newyear-hidden', '2026-12-31T23:57:00+08:00', true, 'ad'],
    ['newyear-showing', '2026-12-31T23:57:00+08:00', false, 'ad'],
    ['mid-hidden-member', '2026-12-11T23:57:00+08:00', true, 'us'],
  ]) {
    const s = await runAt(size, clock)
    try {
      await setup(s, user, d, name)
      const b0 = await full(s); const t0 = await todayProbe(s)
      // the grid's own today before: press Grid then back to Balances
      await press(s, TT('lw-tab-grid'), null, 900); const g0 = await todayProbe(s); const k0 = await lockProbe(s); await shot(s, `${d}-wb9-${name}-01-grid-before`)
      await press(s, TT('lw-tab-balances'), null, 700); await press(s, TT('bal-view-taken'), null, 600); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Ranger'); await sleep(400)
      const b0b = await full(s); say('  premise', name, JSON.stringify({ view: b0b.viewTaken, box: b0b.box }))
      if (hidden) { await L.goTo(s, 'help'); await sleep(500) }
      await s.page.context().clock.fastForward('05:00'); await sleep(1200)
      if (hidden) { await shot(s, `${d}-wb9-${name}-02-help-after`); await L.goTo(s, 'leavewar'); await sleep(1500) }
      await shot(s, `${d}-wb9-${name}-03-balances-after`)
      const b1 = await full(s)
      await press(s, TT('lw-tab-grid'), `${d}-wb9-${name}-04-grid-after`, 1000)
      const g1 = await todayProbe(s); const k1 = await lockProbe(s)
      row(`${d}-WB9 ${name}`, 'RECORD', { before: b0, balancesAfter: b1, gridTodayBefore: g0, gridTodayAfter: g1, locksBefore: k0, locksAfter: k1, balancesTodayProbe: t0, expect: 'view+words kept; figures/ring/locks follow the new day without reload' })
      L.check(`${d}-WB9 ${name} view and words kept`, b1.viewTaken === b0b.viewTaken && b0b.viewTaken === 'true' && (b1.box === b0.box || (s.phone && b1.box === null)) && b1.tab === 'lw-tab-balances', { b0, b1 })
    } catch (e) { row(`${d}-WB9 ${name}`, 'NOT WALKED', { err: String(e).slice(0, 300) }) }
  }
}
await A.finish()
