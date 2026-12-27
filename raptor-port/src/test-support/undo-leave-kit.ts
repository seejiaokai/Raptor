/* TEST-ONLY — the set-up and the words of the table "may his own Undo or Redo of leave go?" (state/undo-leave-table*.test.ts; his D148, D4093, D4069,
   D4097, D4510). A plain .ts beside the other test worlds, never imported by the app (no-app-import.test.ts holds that).
   One question answers every row (state/undo-wire.ts leaveConflict): would it put on the same hours two entries of one man that the app's rules
   keep apart, and that stood together neither when he pressed nor now? Then one of the two is newer than his step: it is refused, and the line
   names whoever made it so. Otherwise it goes.
   A row: what Ranger's Monday morning holds, Saber's press, what others do since, and the answer.
     Dentist 08:00–09:00, Bank 10:00–11:00, approved on the Leave War; "Dentist?" waiting; "Dentist-" refused; "Trip@" 08:00–09:00, filed on the
     Inputs page; "Bank&" the same, one input for Ranger and Hunter; "Flu+" a medical of 08:00–09:00; "Bank<" from the Friday before to this Monday.
   A bid keeps no hours and holds its half (until D4510's own build), so "Dentist?" and "Bank" share a morning though their hours never met. */
import { expect, vi } from 'vitest'
import { deriveActor } from '../command'
import { commitAs } from '../command/commit'
import { INPUTS } from '../engine/inputs'
import { ownInputOf } from '../engine/inputown'
import { changeAbsenceById, clearRecordById, decideRequestById, moveRecords, openDates, recordsAt, setBidStates, setCell, setRequestWords } from '../leavewar/state/store'
import { leaveInputsAt } from '../leavewar/sync'
import { SESSION, setMe, setSession } from '../state/auth'
import { me } from '../state/perms'
import { writeInputs } from '../state/store'
import { PID, signInAs } from './msq-world'
import { rawEnter } from './raw-entry'

/* whose rows they are: Ranger of 142, or Osprey of 149, told with 149 picked (state/undo-leave-other-war.test.ts) */
export let R: string = PID.ranger
let HIS: 'ranger' | 'osprey' = 'ranger'
export const toldOf = (who: 'ranger' | 'osprey') => { HIS = who; R = PID[who] }
export const MON = '2026-07-20', TUE = '2026-07-21', SAT = '2026-07-18'
const SUN = '2026-07-19'
const HOURS: Record<string, string> = { Dentist: '08:00-09:00', Bank: '10:00-11:00', Trip: '08:00-09:00', Flu: '08:00-09:00', Noon: '11:00-12:00', Shop: '14:00-15:00', Lunch: '10:00-14:00', School: '16:00-17:00' }
const mins = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3)
const span = (h: string) => h.split('-').map(mins) as [number, number]
const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const label = (d: string) => `Jul ${+d.slice(8)}`

export const row = (n: string) => INPUTS.find(x => String(x.remarks ?? '').startsWith(n)) as any
export const bids = (d = MON) => recordsAt(R, d).filter((r: any) => r.kind === 'request') as any[]
export const bid = (n: string, d = MON) => bids(d).find(b => String(b.remarks ?? '').startsWith(n))
/** what the day holds, in words */
export const day = (d = MON) => [
  ...leaveInputsAt(R, d).map((x: any) => `${x.remarks} ${x.s != null && !x.half ? `${clock(x.s)}-${clock(x.e)}` : x.half ?? 'day'}`),
  ...INPUTS.filter((x: any) => x.type === 'ATT C' && x.date === label(d) && x.people?.some((q: any) => q.p === R)).map((x: any) => `${x.remarks} medical`),
  ...bids(d).map(b => `${b.remarks} ${b.state} ${b.code}`),
].sort().join(', ')
/** every record of his on the days a row touches, as kept (a list's order aside, and the order of a bid's own fields: a war loaded again reads them in its own) */
export const kept = () => JSON.stringify([INPUTS.filter((x: any) => x.people?.some((q: any) => q.p === R)).map((x: any) => ({ ...x, ord: 0 })).sort((a: any, b: any) => (String(a.iid) < String(b.iid) ? -1 : 1)),
  ['2026-07-17', SAT, SUN, MON, TUE].map(d => bids(d).map((b): any => Object.fromEntries(Object.entries({ ...b, ord: 0 }).sort(([x], [y]) => (x < y ? -1 : 1)))).sort((a, b) => (a.id < b.id ? -1 : 1)))])

/* (each press at its own minute: a refusal made again is told from the first by its moment) */
const later = () => vi.setSystemTime(new Date(Date.now() + 60_000))
/** one press, in the words of the rows; it must do something */
export function press(words: string) {
  later()
  const [verb, n = '', more = ''] = words.trim().split(' '), was = kept()
  const at = `${n} ${more}`, d = at.endsWith('@tue') ? TUE : MON, hours = more.replace('@tue', '')
  const input = (type: string, h: string, shared = false) => writeInputs(() => { INPUTS.unshift({ iid: `x${n}`, people: shared ? [{ p: R }, { p: 'prowler' }] : [{ p: R }], by: R, at: Date.now(), type, date: label(d), yr: 2026, allday: false, s: span(h)[0], e: span(h)[1], remarks: n } as any) })
  const lv = row(n), b = bid(n, d)
  switch (verb) {
    case 'refuse': case 'wait': { const to = verb === 'wait' ? 'pending' : 'refused'; if (b) decideRequestById(R, d, b.id, to); else expect(changeAbsenceById(R, d, String(lv.iid), to), words).toBeNull(); break }
    case 'approve': decideRequestById(R, d, b.id, 'approved'); break
    /* (the drag window's button over Sunday and Monday, or Monday alone: what a refused bid or another leave keeps out stays as it was) */
    case 'window': setBidStates((more === 'two' ? [SUN, MON] : [MON]).map(date => ({ personId: R, date })), n === 'pending' ? 'pending' : 'refused'); break
    case 'delete': if (b) clearRecordById(R, MON, b.id); else writeInputs(() => { INPUTS.splice(INPUTS.indexOf(lv), 1) }); break
    case 'time': writeInputs(() => { const x = row(n); delete x.half; x.allday = false; x.s = span(hours)[0]; x.e = span(hours)[1] }); break
    case 'word': if (b) setRequestWords(R, MON, b.id, { remarks: `${n}!` }); else writeInputs(() => { row(n).remarks = `${n}!` }); break
    case 'move': expect(moveRecords([b ? { personId: R, date: MON, id: b.id, kind: 'request' } : { personId: R, date: MON, id: String(lv.iid), kind: 'absence' }] as any, 1), words).toBe('moved'); break
    case 'cut': expect(changeAbsenceById(R, SAT, String(row(n).iid), 'refused'), words).toBeNull(); break
    case 'file': input('OL', hours); break
    case 'sick': input('ATT C', hours); break
    /* (an ATT B and a course keep no leave out; "type" makes an input another kind, its hours kept) */
    case 'attb': input('ATT B', hours); break
    case 'course': input('Course', hours); break
    case 'type': writeInputs(() => { row(n).type = more.replace('_', ' ') }); break
    case 'share': input('OL', hours, true); break
    case 'own': writeInputs(() => { ownInputOf(row(n), R).remarks = `${n}!` }); break
    case 'bid': setCell(R, d, more.replace('@tue', '').trim(), { remarks: n }); break
    case 'kind': setCell(R, MON, more); break
    default: throw new Error(`no such press: ${words}`)
  }
  expect(kept() === was, `"${words}" did nothing on: ${day()}`).toBe(false)
}

export let hunter: ReturnType<typeof deriveActor>, ranger: ReturnType<typeof deriveActor>
export function morning(list: string) {
  signInAs('hunter'); hunter = deriveActor(); signInAs(HIS); ranger = deriveActor()   /* (asked first: a sign-in empties the Undo list) */
  signInAs('saber'); if (HIS === 'osprey') rawEnter('u149')
  openDates('2026-07-13', '2026-07-31')
  const names = list.split(' ').filter(Boolean)
  for (const w of names) {
    const n = w.replace(/\W/g, ''), [s, e] = span(HOURS[n]!)
    later()
    const filed = ({ '@': 'file', '+': 'sick', '&': 'share' } as Record<string, string>)[w.slice(-1)]
    if (filed) { press(`${filed} ${n} ${HOURS[n]}`); continue }
    /* (bid for another day, approved a minute later, and brought here with its hours: two of one morning cannot be placed side by side) */
    setCell(R, '2026-07-29', 'LL', { remarks: n }); later(); decideRequestById(R, '2026-07-29', bids('2026-07-29')[0]!.id, 'approved')
    expect(writeInputs(() => { const x = row(n); delete x.half; delete x.endDate; x.date = w.endsWith('<') ? 'Jul 17' : 'Jul 20'; if (w.endsWith('<')) x.endDate = 'Jul 20'; x.allday = false; x.s = s; x.e = e }), n).toBe(true)
  }
  for (const w of names) { if (w.endsWith('?')) press(`wait ${w.slice(0, -1)}`); if (w.endsWith('-')) press(`refuse ${w.slice(0, -1)}`) }
}
/** what others do since, each press a command of its own: "Hunter: …" and "Ranger: …" from their own devices, "Hunter here: …" at the same PC,
 *  Saber's own Undo list kept (as the older tests do) */
export function since(words: string) {
  if (!words) return
  const [who, list] = words.split(': ') as [string, string]
  if (who === 'Hunter here') {
    const was = SESSION, here = me(); setSession({ user: 'ad2', role: 'admin' } as any); setMe('prowler')
    try { for (const w of list.split('; ')) press(w) } finally { setSession(was); setMe(here) }
    return
  }
  const actor = who === 'Hunter' ? hunter : ranger
  for (const w of list.split('; ')) {
    const n = w.split(' ')[1]!, decides = /^(refuse|wait|approve|cut)/.test(w), onBid = decides || /^(bid|kind)/.test(w) || !!bid(n)
    /* (his own device stamps a refusal: what arrives from elsewhere is not stamped again here, so the test writes his name) */
    const apply = () => { press(w); for (const d of [SAT, MON, TUE]) for (const b of bids(d)) if (b.state === 'refused') b.decidedBy ??= String(actor.personId) }
    expect(commitAs({ type: decides ? 'lw.decide' : onBid ? 'lw.edit' : 'inputs.batch', scope: { module: onBid ? 'lw' : 'inputs' }, apply } as any, { actor, origin: 'remote' }), w).toMatchObject({ ok: true })
  }
}
export const said = (r: any) => (r.ok ? 'goes' : String(r.reason ?? ''))
const NAMED: Record<string, string> = {
  'Hunter refused': 'Hunter refused a bid for Mon 20 Jul after your action — it can’t be undone now.',
  'Hunter refused Tue': 'Hunter refused a bid for Tue 21 Jul after your action — it can’t be undone now.',
  'Hunter approved': 'Hunter approved the bid for Mon 20 Jul after your action — it can’t be undone now.',
  'Hunter added': 'Hunter added leave for Mon 20 Jul after your action — it can’t be undone now.',
  'Hunter added Tue': 'Hunter added leave for Tue 21 Jul after your action — it can’t be undone now.',
  'Hunter changed': 'Hunter changed this after your action — it can’t be undone now.',
  'Ranger added': 'Ranger added leave for Mon 20 Jul after your action — it can’t be undone now.',
  'Osprey added': 'Osprey added leave for Mon 20 Jul after your action — it can’t be undone now.',
  'Ranger added Tue': 'Ranger added leave for Tue 21 Jul after your action — it can’t be undone now.',
  'Ranger changed': 'Ranger changed this after your action — it can’t be undone now.',
  'medical, undo': 'Can’t undo that — Ranger’s ATT C now holds 20 Jul, and a bid can’t go over it.',
  'medical, redo': 'Can’t redo that — Ranger’s ATT C now holds 20 Jul, and a bid can’t go over it.',
  'medical, leave': 'Ranger is on ATT C on 20 Jul',
}
export type Row = [holds: string, press: string, since: string, answer: string]
/** the answer, and the day after it: "goes" gives the day it must leave, a refusal leaves the day as it was */
export function check(r: any, answer: string, before: string) {
  const goes = answer.startsWith('goes')
  if (goes) return expect(`${said(r)} | ${day()}`).toBe(`goes | ${answer.slice(6)}`)
  expect(said(r)).toMatch(new RegExp(`^${NAMED[answer]!.replace(/[.]/g, '\\.')}`)); expect(kept(), 'nothing changed').toBe(before)
}
