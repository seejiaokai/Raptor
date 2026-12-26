// wd-wd3 v2 — WD3: the bell lines not walked ("bidding opens", "bidding closes", "added and approved") tapped from Help with Balances left up; a line whose target is gone.
// v2: each Saber act is followed by Ranger's tap at once (v1 read the lines after open AND close, and the "opens" line had been replaced by the "closes" one)
import * as L from './ra-lib.mjs'
const { sleep, say, shot, press, tabs, goTo, check, row } = L
const TT = id => `[data-testid="${id}"]`
console.log('wd-wd3 v2')
const phone = process.argv.includes('--phone')
const size = phone ? L.PHONE : L.DESK
const d = phone ? 'p' : 'd'
const DAY = phone ? '2026-12-12' : '2026-12-22'
L.lot(`wd3-${d}`, 'wd-wd3 v2')
const p = await L.profile({ size, dz: phone ? null : 1.25 }); const s = await L.win(p)
const ring = () => s.page.evaluate(() => ({ ring: [...document.querySelectorAll('.lw-ring, [class*="ring"]')].filter(e => e.closest('#page-leavewar') && e.getBoundingClientRect().width > 1).length, month: document.querySelector('[data-testid="month-strip"] button.on')?.textContent.trim() || null, picker: document.querySelector('[data-testid="war-picker"]')?.value || null }))
const saber = async act => { await L.as(s, 'ad'); await goTo(s, 'leavewar'); await sleep(1500); await act() }
const closeIf = async sel => { if (await L.shown(s, sel)) await press(s, sel, null, 500) }
const openDec = async tag => { await press(s, TT('open-chip'), null, 900); await press(s, TT('od-month-2026-12'), `${d}-wd3-${tag}`, 900); say('  open lines:', await s.page.evaluate(() => document.querySelector('[data-testid="od-lines"]')?.textContent.replace(/\s+/g, ' ').trim())); await closeIf(TT('open-dates-close')) }
const ranger = async (k, re, { mayBeGone = false } = {}) => {
  await L.as(s, 'us'); await goTo(s, 'leavewar'); await sleep(1500)
  await press(s, TT('lw-tab-balances'), null, 900); await L.search(s, 'Sab'); await goTo(s, 'help'); await sleep(500)
  await L.bellOpen(s, `${d}-wd3-${k}-bell`); const bl = await L.bellRead(s); say(`  Ranger's bell (${k}):`, JSON.stringify(bl && bl.lines.map(l => (l.unread ? '* ' : '') + l.words)))
  const lt = await L.lineTap(s, re, `${d}-wd3-${k}-tap`); await sleep(1200)
  const st = await tabs(s), rg = await ring(); await shot(s, `${d}-wd3-${k}-after`)
  if (mayBeGone) row(`${d}-WD3 ${k}: a line whose target is gone, tapped from Help with Balances left up`, 'RECORD', { tapped: !!lt, st, rg, note: await L.note(s), bell: bl && bl.lines.map(l => l.words) })
  else check(`${d}-WD3 ${k}: tapped from Help with Balances left up -> Leave War on the Grid, Balances not lit`, !!lt && st.page === 'leavewar' && st.grid === 'true' && st.bal !== 'true' && st.gridShown === true, { lt: !!lt, st, rg, bell: bl && bl.lines.map(l => l.words) })
  await press(s, TT('lw-tab-balances'), `${d}-wd3-${k}-balpressed`, 900)
  row(`${d}-WD3 ${k}: Balances pressed after`, 'RECORD', await tabs(s))
}
await L.signIn(s, 'ad'); await goTo(s, 'leavewar'); await sleep(1500); await openDec('01-open-dec')
await ranger('bidding-opens', /open/i)
await saber(async () => { await press(s, TT('month-DEC'), null, 900); await press(s, `[data-testid="cell-bane-${DAY}"]`, `${d}-wd3-02-cell`, 900); await press(s, TT('bid-LL'), `${d}-wd3-03-placed`, 1100); await closeIf(TT('bid-cancel')) })
await ranger('added-and-approved', /added and approved/i)
await saber(async () => { await press(s, TT('open-chip'), null, 900); await press(s, TT('od-month-2026-12'), `${d}-wd3-04-close-dec`, 900); say('  open lines after close:', await s.page.evaluate(() => document.querySelector('[data-testid="od-lines"]')?.textContent.replace(/\s+/g, ' ').trim())); await closeIf(TT('open-dates-close')) })
await ranger('bidding-closes', /Bidding closed/i)
await saber(async () => { await press(s, TT('month-DEC'), null, 900); await press(s, `[data-testid="cell-bane-${DAY}"]`, `${d}-wd3-05-saber-cell`, 900); await press(s, TT('bid-clear'), `${d}-wd3-06-del`, 900); say('  after delete: picker', await L.shown(s, TT('bid-picker'))); await closeIf(TT('bid-cancel')) })
await ranger('target-gone-added-and-approved', /added and approved/i, { mayBeGone: true })
await L.finish()
