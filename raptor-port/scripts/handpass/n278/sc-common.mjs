// sc-common v1 (chat A278's helper, 5 Dec 26) - the steps the three D3315 walk scripts share: the narrowings made by
// presses, the whole-list judge, the baselines read off the screen, the device loop. Assertions of the RIGHT behaviour
// (his D3315): a PASS means the app behaves so, so re-running a script on a fixed build is its re-walk.
import { mk, done, signIn, users, pick, sleep, say, J, state, stStr, isWhole, tick, find, blur, filterOpen, filterClose, ticks, topShot, row, pf, W, map, rowsIn, recStart, recStop, recJudge, want } from './sc-lib.mjs'
export const DEVS = (process.env.SC_DEV || 'd,p').split(',').filter(Boolean)
/* the narrowings, each made by the app's own controls: the Filter panel's ticks, the search typed */
export const NARROW = {
  wsoR: { ticks: ['seat:WSOs'], find: 'r', fb: 'Filter · 1' },
  rWso: { find: 'r', ticks: ['seat:WSOs'], fb: 'Filter · 1', findFirst: true },
  three: { ticks: ['seat:Pilots', 'role:member'], cat: true, find: 'a', fb: 'Filter · 3' },
  findOnly: { ticks: [], find: 'r', fb: 'Filter' },
  tickOnly: { ticks: ['seat:WSOs'], find: '', fb: 'Filter · 1' },
  nobody: { ticks: [], find: 'zzq', fb: 'Filter' },
}
/* make a narrowing; `cat` adds the first CAT chip the panel offers. Returns the state, or null when it did not land */
export async function narrow(s, n = NARROW.wsoR) {
  const doTicks = async () => {
    for (const t of n.ticks) await tick(s, t)
    if (n.cat) { await filterOpen(s); const c = await s.page.evaluate(() => [...document.querySelectorAll('#accFilterPanel [data-ftick^="cat:"]')].map(b => b.dataset.ftick)[0]); await filterClose(s); if (c) await tick(s, c) }
  }
  if (n.findFirst) { await find(s, n.find); await doTicks() } else { await doTicks(); if (n.find) await find(s, n.find) }
  await blur(s); await sleep(300)
  const x = await state(s)
  const ok = x.fb === n.fb + (n.fb === 'Filter' ? '' : '*') && x.find === n.find
  if (!ok) say('  narrow: did not land', J(n), stStr(x))
  return ok ? x : null
}
/* what each squadron's whole list holds, read once per world off the screen (a fresh open of Users) */
export async function baseline(s, nums) {
  const b = {}
  for (const n of nums) { await pick(s, n); await users(s); const x = await state(s); b[n] = { people: x.people, head: x.head, ids: await peopleIds(s) } }
  say('  baseline', J(Object.fromEntries(Object.entries(b).map(([k, v]) => [k, { people: v.people, head: v.head }]))))
  return b
}
export const peopleIds = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => r.dataset.person))
/* WHOLE against the baseline: the Filter plain, the search empty, no Showing line, no "Nobody matches.", the rows the
   squadron's fresh open drew */
export function wholeVs(x, base) { return isWhole(x) && (!base || (x.people === base.people && x.head === base.head)) }
/* the panel's ticks read by opening it (a press - done only at a step's end), then shut again */
export async function panelTicks(s) { await filterOpen(s); const t = await ticks(s); await filterClose(s); return t }
/* one device's fresh world, signed in, on Users */
export async function open(dev, who = 'saber', world = 'lines', opts = {}) {
  const s = await mk({ phone: dev === 'p', state: W(world), ...opts })
  await signIn(s, who); await users(s)
  return s
}
export const tag = (dev, id) => `${dev}-${id}`
/* the record of frames around an action, judged against the old and new squadrons' rows */
export async function recorded(s, act, oldIds, newIds) {
  await recStart(s); await act(); await sleep(900)
  const log = await recStop(s)
  return recJudge(log, oldIds, newIds)
}
export { row, pf, say, J, sleep, state, stStr, isWhole, topShot, want, done, map, rowsIn }
