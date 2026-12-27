// fa-world v1: the world walker A's steps start from, made by presses in the run's own fresh profile.
// 142: Anvil Training 14 Dec, Basher Training 15 Dec, Anvil Meeting 16 Dec; look-ahead 3 weeks (to 1 Jan 27).
// 149: its first two men one Training each 14 / 15 Dec; look-ahead 1 week.
import * as L from './fa-lib2.mjs'
const { A, say, sleep } = L
export async function makeWorld(s) {
  const w = {}
  w.a1 = await L.mkInput(s, '2026-12-14', 1, 'Training')
  w.a2 = await L.mkInput(s, '2026-12-15', 2, 'Training')
  w.a3 = await L.mkInput(s, '2026-12-16', 1, 'Meeting')
  await L.setLook(s, 3)
  w.r142 = (await L.inState(s)).range
  await L.pickVia(s, 149); await sleep(600)
  w.b1 = await L.mkInput(s, '2026-12-14', 1, 'Training')
  w.b2 = await L.mkInput(s, '2026-12-15', 2, 'Training')
  await L.setLook(s, 1)
  w.r149 = (await L.inState(s)).range
  await L.pickVia(s, 142); await sleep(600)
  say('world', w)
  return w
}
/* open the phone's Filters panel (no-op on desktop or when already open) */
export async function panel(s, want = true) {
  if (!s.phone) return
  const open = await A.shown(s, '#inFSearch')
  if (open !== want) await A.press(s, '#inFiltersBtn', null, 450)
}
/* set the boxes: person / type by option label, search typed */
export async function setBoxes(s, { person, type, search }) {
  await panel(s, true)
  if (person) await s.page.locator('#inFPerson').selectOption({ label: person })
  if (type) await s.page.locator('#inFType').selectOption({ label: type })
  if (search !== undefined) await s.page.locator('#inFSearch').fill(search)
  await sleep(500)
}
export async function setDates(s, d1, d2) {
  await A.press(s, '#inRangeBtn', null, 450)
  await A.press(s, `[data-testid="inRangeCal-day-${d1}"]`, null, 300)
  await A.press(s, `[data-testid="inRangeCal-day-${d2}"]`, null, 500)
  if (await A.shown(s, '#inRangePop')) { await s.page.keyboard.press('Escape'); await sleep(300) }
}
export const brief = x => `bar ${x.bar} · ${x.tab} · person ${x.person} · type ${x.type} · search "${x.search}" · dates ${x.range} · btn "${x.fbtn}" · rows ${x.rows} · empty "${x.empty}"`
