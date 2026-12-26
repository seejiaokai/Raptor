/* Test-only: the shared hands of the tests of his D4590 (Undo of who may do what, one squadron at a time; a new change ends Redo). Every hand is a real door of the
   app, and a hand whose door refused says so at once, so no test goes on without its set-up. */
import { expect } from 'vitest'
import { ACCT, PID, signInAs, third } from './msq-world'
import { rawEnter } from './raw-entry'
import { INPUTS } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { mkNote } from '../engine/note'
import { txtGet, txtSet } from '../engine/slots'
import { dayApproved, setSign } from '../engine/publish'
import { globalRedo, globalUndo, undoState } from '../undo'
import { _resetTimeline, _timelineEntries } from '../undo/timeline'
import { installGlobalUndo } from '../state/undo-wire'
import { accountById, addAccount, linkablePeople, saveAccess, updateAccount } from '../state/accounts'
import { addUnit, grantOfOn, moveUnit, placeById, places, setPlace, unitById } from '../state/units'
import { updatePersonField } from '../state/quals-write'
import { commitNewInput } from '../ui/inputedit'
import { afterSchedMutate, writeText } from '../state/store'
import { commitSchedValue, commitSetDayApproved, commitUnpublish, schedWrite, SCHED_TYPES } from '../state/sched-commit'
export { ACCT, PID, signInAs, third, rawEnter, INPUTS, PEOPLE, DAYS, txtGet, dayApproved, undoState, accountById, addAccount, linkablePeople, saveAccess, updateAccount, addUnit, moveUnit, placeById, places, setPlace, unitById, updatePersonField, writeText, commitSetDayApproved, commitUnpublish }

export const said = (r: any): string => (r.ok ? 'goes' : String(r.reason))
export const undo = () => said(globalUndo())
export const redo = () => said(globalRedo())
export const ok = (x: any) => { if (x !== null) throw new Error('SET-UP ' + JSON.stringify(x)) }
export const done = (r: any) => { expect(r.ok, 'SET-UP ' + JSON.stringify(r)).toBe(true); return r }
export const same = (a: unknown, b: unknown) => { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error(`SEEN ${x} EXPECTED ${y}`) }
export const right = (a: string, u: string) => grantOfOn(accountById(a) as any, u)?.level ?? null
export const give = (a: string, u: string, l: 'none' | 'view' | 'plan') => ok(saveAccess(a, { grants: { [u]: l } }))
export const name = (a: string, n: string) => ok(saveAccess(a, { name: n }))
export const role = (a: string, r: 'main' | 'admin') => ok(updateAccount(a, { role: r }))
export const call = (pid: string, c: string) => ok(updatePersonField(pid, { callsign: c } as any))
export const tick = (pid: string, t: string) => ok(updatePersonField(pid, { tick: t } as any))
export const cs = (pid: string) => String((PEOPLE as any)[pid].cs)
export const noteOn = (di: number) => txtGet(`dn:${di}.0`)
/* the first note line of a day. Only the demo's own week has such lines: on 149, or another week, the day has none, and the words written to it went nowhere (Fable's
   read, 27 Dec 26). So the line is added in the same save, as one step: "a day note" */
export const note = (di: number, t: string) => {
  if ((DAYS as any)[di].notes?.length) return writeText(`dn:${di}.0`, t)
  if (!t) return false
  const moved = commitSchedValue(SCHED_TYPES.text, () => { const d = (DAYS as any)[di]; (d.notes ??= []).push(mkNote('')); const m = txtSet(`dn:${di}.0`, t); afterSchedMutate(); return m }, { key: `dn:${di}.0` })
  expect(noteOn(di), 'SET-UP the note was not written').toBe(t)
  return moved
}
const entry = (person: string, remarks: string, day: string) => commitNewInput({ person, type: 'Duty', allday: true, half: '', start: day, end: day, sTime: '', eTime: '', remarks, sans: null, docIds: [] } as any)
export const file = (person: string, remarks: string, day = '2026-07-20') => expect(entry(person, remarks, day)).toBeTruthy()
/* (for the random walk: a filing the door may refuse) */
export const tryFile = entry
export const has = (r: string) => INPUTS.some((x: any) => x.remarks === r)
const signCmd = (di: number, r: string, who: string) => schedWrite(SCHED_TYPES.sign, () => { setSign(di, r, who); HOOKS.histPush() })
export const sign = (di: number) => { signCmd(di, 'cur', 'ignite'); signCmd(di, 'sked', 'bane'); signCmd(di, 'plan', 'stiff'); signCmd(di, 'appr', 'pump') }
export const publish = (di: number) => { sign(di); done(commitSetDayApproved(di, true)); expect(dayApproved(di)).toBe(true) }
export const steps = () => _timelineEntries().length
/* the note of a change that can no longer be undone here (his drawings 1a and 1b, D4611) */
export const ENDED = /^(Can’t undo that, because you’ve |Already undone\.|.+ has been deleted — that change can’t be undone\.)/
export const isEnded = (t: string | null) => ENDED.test(String(t))
/* …or redone; as one word, and whether it promises the next press */
export const seen = (t: string | null): string =>
  (/^(Can’t (undo|redo) that, because you’ve .* since\.|Already (undone|redone)\.|.+ has been deleted — that change can’t be (undone|redone)\.)/.test(String(t)) ? (/ Press (Undo|Redo) again for/.test(String(t)) ? 'ENDED THEN' : 'ENDED') : String(t))
/* the tail of a note said once: the change the next press takes */
export const AGAIN = / Press Undo again for your older change: (.*)\.$/
export const older = (t: string): string | null => AGAIN.exec(t)?.[1] ?? null
/* a squadron named as the way */
export const GO = /^(Undo|Redo) your changes on (\S+?) first\./
/* signed in, 142 picked, nothing in the list. (The demo's own day notes, and those a test before it left on the days, are emptied first; no step of that is kept.) */
export const start = (who: 'saber' | 'hunter' = 'saber') => { signInAs(who); rawEnter('u142'); for (let d = 0; d < 5; d++) if (noteOn(d)) note(d, ''); _resetTimeline(); installGlobalUndo() }
