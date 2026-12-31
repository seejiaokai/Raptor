// kit: the recipes the host proved on the built app (29 Dec 26). SAT 2026-07-18 is day 5 of the demo week.
import * as L from './lib.mjs'
export const { say, shot, hit, vis, has, sleep, check, world, as, go, reload, end, undo } = L
export { L }
export const SAT = '2026-07-18', SUN = '2026-07-19', T = t => `[data-testid="${t}"]`
export const ON = 'Marked info only, which earns no OIL · Saber', OFF = 'No longer info only, so it earns OIL again · Saber'
export const duty = (s, o = {}) => L.file(s, { type: 'Duty', title: 'Range duty', day: SAT, people: ['Hex', 'Outlaw', 'Tally'], drop: ['Ranger'], start: '09:00', until: '12:00', onOil: () => L.oil(s, o.ans || 'yes'), ...o })
export const rec = (s, t = 'Range duty') => s.page.evaluate(t => window.INPUTS.filter(r => r.title === t).map(r => ({ iid: String(r.iid), info: !!r.info, cx: !!r.cx, acc: r.acc, oil: r.oil || null }))[0], t)
/* the board on a day of the demo week, from the day's own button on Edit Schedule */
export async function board(s, di = 5) {
  await go(s, 'editsched')
  const b = s.page.locator(`#eWeek [data-sbday="${di}"]`).first()
  await b.scrollIntoViewIfNeeded(); await sleep(300); await hit(s, b, 900)
  await s.page.locator('#schedBoard .sb-sec').first().waitFor({ state: 'attached' })
}
/* one of the board row's own buttons (grinfo, grcx, grflag, grdel) for an input's row */
export async function rowBtn(s, attr, di = 5, t = 'Range duty') {
  const { iid } = await rec(s, t)
  const ri = await s.page.evaluate(([d, i]) => window.DAYS[d].ground.findIndex(g => String(g.src) === i), [di, iid])
  if (ri < 0) throw new Error('not on the programme of day ' + di)
  const b = s.page.locator(`#schedBoard [data-${attr}="${di}.${ri}"]`).first()
  await b.scrollIntoViewIfNeeded(); await sleep(250); return b
}
/* press the row's own (i); the passing note is read back */
export async function info(s, di = 5, t = 'Range duty') {
  await L.notes(s); await hit(s, await rowBtn(s, 'grinfo', di, t), 100); await shot(s, 'pressed')
  await sleep(500); await shot(s, 'info-settled')
  const n = await L.notes(s); say('   note:', n, 'saved:', await rec(s, t)); return n
}
export const done = s => hit(s, '#sbDone', 700)
export async function bell(s, name) {
  await hit(s, '#notifyBell', 700); await shot(s, 'bell-' + name)
  const l = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(l => (l.classList.contains('unread') ? 'UNREAD ' : 'read ') + l.innerText.replace(/[\u00a0\s]+/g, ' ').trim()))
  say('BELL', name, '| list open:', await has(s, T('bell-list')), '| OIL question:', await has(s, T('oilconf')))
  for (const x of l) say('   | ' + x)
  return l
}
export async function tapLine(s, words) { await hit(s, vis(s, `${T('bell-list')} .bl-line`).filter({ hasText: words }).first(), 900); await shot(s, 'line-tapped') }
/* the row's CX: on, with its reason; off, "Un-cancel" */
export async function cx(s, on, di = 5, t = 'Range duty') {
  await L.notes(s); await hit(s, await rowBtn(s, 'grcx', di, t), 500)
  if (on) { await vis(s, '#cxReason').first().fill('WX'); await hit(s, '#cxSave', 700) } else await hit(s, '#cxUn', 700)
  await shot(s, 'cx-' + on); const n = await L.notes(s); say('   note:', n, 'saved:', await rec(s, t)); return n
}
/* OIL Earn on or off, desktop or phone; and one person's puck tapped in it */
export async function oilEarn(s) { const a = s.page.locator('#sbOil'); await hit(s, (await a.count()) && await a.isVisible() ? a : s.page.locator('#schedBoard [data-oilmode]').first(), 800) }
export async function tapPuck(s, pid, t = 'Range duty') {
  const { iid } = await rec(s, t), l = s.page.locator(`#schedBoard .oilpk[data-oilp="${pid}"][data-oilitem="i:${iid}"]`).first()
  await l.scrollIntoViewIfNeeded(); await sleep(200); await hit(s, l, 600); await shot(s, 'tapped-' + pid)
}
