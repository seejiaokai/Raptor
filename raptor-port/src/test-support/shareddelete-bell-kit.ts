/* TEST WORLDS ONLY — never imported by the app (test-support/no-app-import.test.ts holds that).

   A shared input filed, changed and deleted by the real doors, and the bell read back in the words it draws — for the
   tests of the bell line a deleted shared input writes (state/shareddelete-bell*.test.ts, ui/shareddelete-belltap.test.tsx;
   his D4347, D4490, D4493, D4495). Call it inside withThird()'s world (test-support/msq-world.ts): Saber is the master
   admin and Hunter 142's other admin; Kestrel is 149's admin, Mako 150's; the five men below are 142's members. */
import { expect } from 'vitest'
import { INPUTS, idsOf } from '../engine/inputs'
import { commitInput, draftOf, removeInput } from '../ui/inputedit'
import { NOTICES, noticeWords, noticeDay, type Notice } from '../state/notices'
import { commit } from '../command'
import { resyncBeforeEnlist, resyncSchedBaseline, schedApplyEnd, schedStore } from '../state/sched-commit'
import { PID, signInAs, type Who } from './msq-world'
import { leaveInputAt } from '../leavewar/sync'
import { setBidStates, setCell } from '../leavewar/state/store'

export const RANGER = PID.ranger, SABER = PID.saber, HUNTER = PID.hunter, KESTREL = PID.kestrel
export const HEX = 'rocky', OUTLAW = 'casper', DRIFTER = 'slipway', TALLY = 'nick', TRIDENT = 'harpoon', NOMAD = 'pike'
export const AVAIL = 'allavail', ALL = 'all'
/* the brief of five, as he drew it: Drifter, Hex, Outlaw, Tally and Ranger himself */
export const FIVE = [RANGER, DRIFTER, HEX, OUTLAW, TALLY]
export const DAY = '2026-07-21'                      // a Tuesday, the week after the world's Wed 15 Jul

export const draft = (o: Record<string, unknown> = {}) => ({
  type: 'Meeting', allday: false, half: '', start: DAY, end: '', sTime: '09:00', eTime: '10:00', title: 'Safety brief', remarks: '', sans: null, docIds: [], ...o,
})
// any: an input record is untyped (a verbatim port, src/engine/inputs.ts)
let IID = ''
export const the = (): any => INPUTS.find((r: any) => r.iid === IID) ?? null
export const iid = (): string => IID
/** `who` signs in and files one input for these people; the bell is then emptied, so a test reads only what follows */
export function filed(who: Who | string, people: readonly string[], over: Record<string, unknown> = {}): any {
  signInAs(who)
  const had = new Set(INPUTS.map((r: any) => r.iid))
  expect(commitInput(null, draft(over), [...people]), 'the premise: filed').toBe(true)
  const r: any = INPUTS.find((x: any) => !had.has(x.iid))
  expect(r, 'the premise: one new input').toBeTruthy()
  IID = String(r.iid)
  NOTICES.length = 0
  return r
}
/** Hunter puts LL on this man's day on the Leave War and approves it: `the()` is that leave from here on */
export function approved(pid: string): void {
  signInAs('hunter')
  expect(setCell(pid, DAY, 'LL'), 'the premise: asked for').toBe(true)
  setBidStates([{ personId: pid, date: DAY }], 'approved')
  IID = String((leaveInputAt(pid, DAY) as { iid?: string } | null)?.iid)
  expect([!!the()?.lw, String(the()?.by)], 'the premise: approved by Hunter').toEqual([true, HUNTER])
  NOTICES.length = 0
}
/** an approved leave made this, in its window: a day's leave has no hours and no title of its own */
export const MEETING = { type: 'Meeting', allday: false, half: '', sTime: '09:00', eTime: '10:00', title: 'Safety brief' }
export const LEAVE = { type: 'LL', allday: true, half: '', sTime: '', eTime: '', title: '' }
/** `who` saves it with exactly these people in it, through its window's own save */
export function people(who: Who | string, want: readonly string[], over: Record<string, unknown> = {}): boolean {
  signInAs(who)
  return commitInput(the(), { ...draftOf(the()), ...over }, [...want])
}
/** `who` adds these to it (its bell lines dropped: they are the set-up's) */
export function added(who: Who | string, more: readonly string[]): void {
  expect(people(who, [...idsOf(the()).map(String), ...more]), 'the premise: added').toBe(true)
  NOTICES.length = 0
}
/** `who` presses Delete on it */
export function deleted(who: Who | string): boolean {
  signInAs(who)
  return removeInput(the())
}
const said = (n: Notice): string => { const w = noticeWords(n); return w.who ? `${w.what} · ${w.who}` : w.what }
/** what is written to this person, oldest first, in the words the bell draws */
export const told = (pid: string): string[] => NOTICES.filter(n => n.to === pid).map(said)
/** …with its bold name and day */
export const toldWhole = (pid: string): string[] => NOTICES.filter(n => n.to === pid).map(n => `${n.name} · ${noticeDay(n.day)} — ${said(n)}`)
/** everyone told anything */
export const readers = (): string[] => [...new Set(NOTICES.map(n => n.to))].sort()
/** the lines of the scheduler's kind alone (`sqinp`) */
export const lines = (): Notice[] => NOTICES.filter(n => (n.what as { k: string }[]).some(p => p.k === 'sqinp'))
/** a command made by hand by whoever is signed in: `body` changes the inputs, the app writes the lines that owes, then
 *  `tamper` changes the bell behind it — what the save check answers */
export function forged(tamper: () => void, body: () => void): { ok: boolean; why: string } {
  const r = commit({ type: 'inputs.batch', scope: { module: 'inputs' }, meta: null,
    apply: txn => { resyncBeforeEnlist(); txn.enlist(schedStore); body(); schedApplyEnd(); tamper(); resyncSchedBaseline() } }) as { ok?: boolean; message?: string }
  return { ok: r.ok !== false, why: String(r.message ?? '') }
}
