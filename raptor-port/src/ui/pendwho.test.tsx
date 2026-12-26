// @vitest-environment jsdom
/* A WAITING LINE NAMES WHO MADE THAT CHANGE (D99, D119, D4165; the last read of 27 Dec 26, both Astras, and the cloud walk's
   F4): "To go out" took the newest line of the whole input, or of the whole row, so one scheduler's edit stood under the next
   one's name, and the newest change was not first. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { useMsqWorld, signInAs, PID, on } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { weekDates } from '../engine/editlog'
import { CURWEEK } from '../engine/waves'
import { INPUTS, idsOf } from '../engine/inputs'
import { SCHED } from '../engine/publish'
import { fillSlot, setSlotVal } from '../engine/slots'
import { setPage, setBoardDay, VWORK, DPREV } from '../state/view'
import { commitSchedVoid, commitSetDayApproved } from '../state/sched-commit'
import { globalUndo, globalRedo } from '../undo/timeline'
import { writeSign } from './oilsign'
import { commitInput, draftOf } from './inputedit'
import { pendListHTML } from './pendlist'

const WEEK0 = JSON.stringify(DAYS)
const clear = () => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  SCHED.drafts = {}; SCHED.curDraft = {}
  VWORK.clear(); DPREV.clear()
}
beforeEach(clear)
afterEach(clear)
useMsqWorld()

const FRI = 4
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const as = (who: 'saber' | 'hunter', hour: number) => { signInAs(who); setPage('editsched'); setBoardDay(null as any); on(15, hour, 0) }
const publish = async () => {
  for (const role of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, role, PID.saber)
  expect((commitSetDayApproved(FRI, true) as { ok?: boolean }).ok).toBe(true); await settle()
}
const meeting = () => (INPUTS as any[]).find(r => r.title === 'Review')
const people = () => idsOf(meeting()).map(String)
const file = async (who: string[]) => {
  const day = weekDates(CURWEEK)[FRI]!, draft = draftOf({ person: who[0], type: 'Meeting', title: 'Review', date: 'Jul 17', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitInput(null, { ...draft, start: day, end: day } as any, who)).toBe(true); await settle()
}
const save = async (patch: object, who = people()) => { expect(commitInput(meeting(), { ...draftOf(meeting()), ...patch } as any, who)).toBe(true); await settle() }
const write = (fn: () => void) => { expect((commitSchedVoid('sched.slot', fn) as { ok?: boolean }).ok).toBe(true) }
/* the list as it stands: what each line of the meeting, or of the row, says, then who */
const list = () => {
  const d = document.createElement('div'); d.innerHTML = pendListHTML(FRI)
  return [...d.querySelectorAll('.pl-item')].filter(r => /Review|MASS BRIEF/.test(r.querySelector('.pl-where')?.textContent || '')).map(r => [[...r.querySelectorAll('.pl-chg')].map(c => c.textContent).join(' '), r.querySelector('.pl-who')?.firstChild?.textContent])
}
const like = (rows: [string, string][]) => rows.map(([what, who]) => [expect.stringContaining(what), who])

it('Saber moves a meeting\'s start, Hunter then changes its remark: each line its own name, the newest first; Undo and Redo too', async () => {
  as('saber', 9); await file([PID.ranger]); await publish()
  as('saber', 10); await save({ sTime: '09:30' })
  as('hunter', 11); await save({ remarks: 'Room 4' })
  const both = like([['Room 4', 'Hunter'], ['09:30', 'Saber']])
  expect(list()).toEqual(both)
  expect(globalUndo().ok).toBe(true); await settle()
  expect(list()).toEqual(like([['09:30', 'Saber']]))
  expect(globalRedo().ok).toBe(true); await settle()
  expect(list()).toEqual(both)
})

it('the other way round: Hunter\'s remark, then Saber\'s times', async () => {
  as('saber', 9); await file([PID.ranger]); await publish()
  as('hunter', 10); await save({ remarks: 'Room 4' })
  as('saber', 11); await save({ sTime: '09:30' })
  expect(list()).toEqual(like([['09:30', 'Saber'], ['Room 4', 'Hunter']]))
})

it('a meeting of two: Hunter puts a third person in, Saber then changes its times', async () => {
  as('saber', 9); await file([PID.ranger, 'rocky']); await publish()
  as('hunter', 10); await save({}, [PID.ranger, 'rocky', 'pike'])
  as('saber', 11); await save({ sTime: '09:30' })
  expect(list()).toEqual(like([['09:30', 'Saber'], ['added', 'Hunter']]))
})

it('one row\'s list: Hunter puts one person on, then Saber another', async () => {
  DAYS[FRI].allhands = [{ rid: 'mb', prog: 'MASS BRIEF', str: '0600', end: '0630', who: ['bane'] }]
  as('saber', 9); await publish()
  as('hunter', 10); write(() => fillSlot(`a:${FRI}.0.+`, 'pike'))
  as('saber', 11); write(() => fillSlot(`a:${FRI}.0.+`, 'split'))
  expect(list()).toEqual(like([['added', 'Saber'], ['added', 'Hunter']]))
})

it('one person for another by two hands is one line, and the later hand\'s: Hunter puts one on, Saber takes the first off', async () => {
  DAYS[FRI].allhands = [{ rid: 'mb', prog: 'MASS BRIEF', str: '0600', end: '0630', who: ['bane'] }]
  as('saber', 9); await publish()
  as('hunter', 10); write(() => fillSlot(`a:${FRI}.0.+`, 'pike'))
  as('saber', 11); write(() => setSlotVal(`a:${FRI}.0.0`, ''))
  expect(list()).toEqual(like([['replaces', 'Saber']]))
})
