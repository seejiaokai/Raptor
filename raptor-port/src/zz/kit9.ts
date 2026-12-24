/* design 9: what every case file shares. One squadron (142), its own Friday 17 Jul, Saber (142's master admin) pressing. */
import { expect } from 'vitest'
import { signInAs } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED, dayApproved, dayCurVer, markStructuralAdd, setSign, signOf, signShown } from '../engine/publish'
import { keyDay } from '../engine/keys'
import { SCHED_TYPES, commitSchedVoid, commitSetDayApproved, schedBaselineClean } from '../state/sched-commit'
import { elogFlush, elogLoad } from '../engine/editlog'
import { enterSquadron, writeInputs } from '../state/store'
import { globalRedo, globalUndo } from '../undo'
import { _timelineEntries } from '../undo/timeline'
import { pendKeysFor, pendListHTML } from '../ui/pendlist'

export const A = 'prowler', B = 'bane', THU = 3, FRI = 4
export const day = (di: number) => DAYS[di] as any
export const inp = (iid: string) => INPUTS.find((x: any) => x.iid === iid) as any
export const start = () => { elogFlush(); signInAs('saber'); enterSquadron('u142'); elogLoad() }
/* a meeting filed for Hunter and Ranger (both 142's), all day, on Friday unless told */
export const meeting = (iid: string, more: any = {}) => {
  expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid, type: 'Meeting', title: 'Sync ' + iid, date: 'Jul 17', remarks: 'Trip', people: [{ p: A }, { p: B }], ...more } as any) }), `filed ${iid}`).toBe(true)
}
/* the day's Ground Programme laid out in the order given: an input's id is its landed row, any other name a plain timed item */
export const lay = (di: number, order: string[]) => {
  expect(commitSchedVoid(SCHED_TYPES.mutate, () => {
    const g: any[] = day(di).ground || []
    const of = (n: string) => g.find((x: any) => x.src === n) || { prog: n, str: '08:00', end: '09:00', who: A, more: [], rmks: '' }
    Object.assign(day(di), { waves: [], dutywaves: [], sims: {}, allhands: [], ground: order.map(of) })
  }).ok, 'laid out').toBe(true)
}
export const signed = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'stiff'; g.plan = 'stiff'; g.appr = 'pump' }
export const four = (di: number) => expect(commitSchedVoid(SCHED_TYPES.sign, () => { setSign(di, 'cur', 'ignite'); setSign(di, 'sked', 'stiff'); setSign(di, 'plan', 'stiff'); setSign(di, 'appr', 'pump') }).ok, 'four names').toBe(true)
export const publish = (di: number) => { signed(di); commitSetDayApproved(di, true); expect(dayApproved(di), 'the premise: published').toBe(true) }
/* an item added to the Ground Programme as the board's "+" adds one (ui/board.ts): the row at the end, and its mark */
export const item = (di: number, name: string) => expect(commitSchedVoid(SCHED_TYPES.mutate, () => {
  day(di).ground = [...(day(di).ground || []), { prog: name, str: '11:00', end: '12:00', who: A, more: [], rmks: '' }]
  markStructuralAdd(`gr:${di}.${day(di).ground.length - 1}.prog`)
}).ok, `item ${name}`).toBe(true)
export const signBox = (di: number) => expect(commitSchedVoid(SCHED_TYPES.sign, () => { setSign(di, 'cur', 'ignite') }).ok, 'one sign-off').toBe(true)

/* ---- what is read ---- */
export const rows = (di: number) => (day(di).ground || []).map((g: any) => `${g.src ? g.src + '=' : ''}${g.prog}[${[g.str, g.end].join('-')}] ${[g.who, ...(g.more ?? [])].join('+')}${g.kept ? ' (dead)' : ''} #${g.rid}`)
export const marks = (di: number) => {
  const out: any = {}
  for (const f of ['pending', 'changes', 'added']) out[f] = Object.keys((SCHED as any)[f] || {}).filter(k => keyDay(k) === di).sort().map(k => `${k}=${(SCHED as any)[f][k]}`)
  return out
}
/* "To go out": whose and what, the names, what changed, and whether it is a button */
export const list = (di: number) => {
  const box = document.createElement('div'); box.innerHTML = dayApproved(di) ? pendListHTML(di) : ''
  const t = (e: Element, c: string) => e.querySelector(c)?.textContent ?? ''
  return [...box.querySelectorAll('.pl-item')].map(e => [t(e, '.pl-where'), t(e, '.pl-names'), t(e, '.pl-chg'), pendKeysFor(e as HTMLElement) ? 'button' : 'still'].join(' | '))
}
/* THE DAY EXACTLY: the day whole (every row, its place, its id, its times, its people, every other field), its marks, the four
   names shown, "To go out", and whether and at which version it is published. The rows the day keeps OFF its programme
   (`groundOff`) are no part of what anyone sees and are asked about by `hid`, apart. */
export const pic = (di: number) => {
  const d = JSON.parse(JSON.stringify(day(di))); delete d.groundOff
  return { day: d, marks: marks(di), names: JSON.parse(JSON.stringify(signShown(di))), list: list(di), pub: [dayApproved(di), dayCurVer(di) ?? null] }
}
export const hid = (di: number): string[] => ((day(di).groundOff || []) as any[]).map(e => `${e.row.src}#${e.row.rid}`)
export const steps = () => _timelineEntries().filter((e: any) => !e.undone).length
export const undoN = (n: number) => Array.from({ length: n }, () => { const u: any = globalUndo(); return u.ok ? 'ok' : `REFUSED ${u.reason ?? ''}` })
export const redoN = (n: number) => Array.from({ length: n }, () => { const u: any = globalRedo(); return u.ok ? 'ok' : `REFUSED ${u.reason ?? ''}` })
export const oks = (n: number) => Array.from({ length: n }, () => 'ok')
/* THE ROUND TRIP: the presses, then Undo back to the start (the days exactly as they were), Redo to the end (exactly as they
   ended), Undo to the start again, and one more Undo, of the step before them all, which must go */
export function roundTrip(press: Array<() => unknown>, days: number[] = [FRI], older = true): { n: number; end: any } {
  const P0 = days.map(pic), s0 = steps()
  for (const p of press) p()
  const END = days.map(pic), n = steps() - s0
  expect(n, 'every press is a step of his').toBeGreaterThan(0)
  expect(undoN(n), 'Undo back to the start: no press refused').toEqual(oks(n))
  expect(days.map(pic), 'after Undo to the start: the days exactly as they were').toEqual(P0)
  if (!schedBaselineClean()) report('BASELINE NOT CLEAN after Undo to the start')
  expect(redoN(n), 'Redo to the end: no press refused').toEqual(oks(n))
  expect(days.map(pic), 'after Redo to the end: exactly as it ended').toEqual(END)
  expect(undoN(n), 'Undo to the start again').toEqual(oks(n))
  expect(days.map(pic), 'the start again').toEqual(P0)
  if (older) expect(undoN(1), 'and the step before them all still goes').toEqual(['ok'])
  return { n, end: END }
}
export function report(...x: unknown[]) { console.log('CASE', JSON.stringify(x)) }
