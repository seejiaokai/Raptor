// @vitest-environment jsdom
/* DESIGN 9: UNDO GIVES THE DAY BACK. One squadron, ordinary presses. Every way an input can be off its day and come back, with
   a press on the day between: Undo to the start gives the day exactly as it was, Redo to the end exactly as it ended, and no
   press is refused. Runs on the cured copy and, unchanged, on today's code (where the cases with a press between fail). */
import { afterEach, describe, expect, it } from 'vitest'
import { withThird, PID, ACCT } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { acceptInput, unacceptInput } from '../engine/slots'
import { stripPersonFromDay, hisLanded } from '../engine/overlay'
import { dayDrafts, draftDup, curDraftId, loadVersionToWorkingCopy } from '../engine/drafts'
import { dayApproved, dayCurVer, daySnapOf, SCHED } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { inView } from '../engine/unitview'
import { CURWEEK } from '../engine/waves'
import { SCHED_TYPES, commitPublishALDay, commitSchedVoid, commitSetDayApproved, commitUnpublish, schedStore, schedApplyEnd, schedWrite } from '../state/sched-commit'
import { commitAs } from '../command/commit'
import { writeInputs, writeText, writeFill } from '../state/store'
import { afterSchedMutate } from '../state/view'
import * as view from '../state/view'
import { globalUndo } from '../undo'
import { switchDraft } from '../ui/board'
import { commitInput, commitInputEdit, draftOf, removeInput } from '../ui/inputedit'
import '../ui/reqrow'
import '../ui/reqdoor'
import { A, B, THU, FRI, day, inp, start, meeting, lay, publish, signed, four, item, signBox, rows, pic, hid, steps, undoN, redoN, oks, roundTrip, report } from './kit9'

withThird()
const EDIT = HOOKS.editMode
afterEach(() => { stashClear(); HOOKS.editMode = EDIT })

/* the published Friday every case starts from: BRIEF, the meeting, TAIL — the meeting in the middle, so its place is told */
const friday = (pub = true, iid = 'own') => { start(); meeting(iid); lay(FRI, ['BRIEF', iid, 'TAIL']); if (pub) publish(FRI) }
const srcRows = (di: number) => rows(di).filter(r => /^(own|s[123]|fri|own2)=/.test(r))

/* ---- THE WAYS AN INPUT GOES OFF ITS DAY (each through the door a person uses), and whether this one took ---- */
const WAYS: Record<string, () => unknown> = {
  'deleted': () => removeInput(inp('own')),
  're-dated to the 24th (another week)': () => writeInputs(() => { inp('own').date = 'Jul 24' }),
  're-dated to Thursday (this week)': () => writeInputs(() => { inp('own').date = 'Jul 16' }),
  'retyped to a leave': () => { if (!commitInputEdit(inp('own'), { ...draftOf(inp('own')), type: 'LL' } as any)) writeInputs(() => { inp('own').type = 'LL' }) },
  'taken off (the row’s own cross), then filed under Unavailable': () => {
    schedWrite(SCHED_TYPES.mutate, () => { unacceptInput(FRI, inp('own')); afterSchedMutate() })
    schedWrite(SCHED_TYPES.mutate, () => { acceptInput(FRI, inp('own'), 'u'); afterSchedMutate() })
  },
}
const BETWEEN: Record<string, Array<() => unknown>> = {
  'nothing': [],
  'a sign-off': [() => signBox(FRI)],
  'an item added': [() => item(FRI, 'NEW')],
  'an item added, then a sign-off, then a note typed': [() => item(FRI, 'NEW'), () => signBox(FRI), () => writeText(`dn:${FRI}.0`, 'NOTE')],
}
describe.each([['a PUBLISHED Friday', true], ['a Friday NOT published', false]])('on %s', (_n, pub) => {
  for (const way of Object.keys(WAYS)) for (const b of Object.keys(BETWEEN)) {
    it(`the meeting ${way}, then ${b}, then Undo to the start, Redo to the end, Undo again`, () => {
      friday(pub as boolean)
      const was = srcRows(FRI)
      let off = false
      const r = roundTrip([() => { WAYS[way]!(); off = srcRows(FRI).length === 0 }, ...BETWEEN[b]!], [THU, FRI])
      report(pub ? 'pub' : 'unpub', way, b, { steps: r.n, wentOff: off, back: srcRows(FRI) })
      expect(off, 'the premise: the press took the meeting off Friday').toBe(true)
      expect(was.length).toBe(1)
      expect([hid(THU), hid(FRI)], 'back at the start, the days keep nothing off their programmes').toEqual([[], []])
    })
  }
})

/* ---- THE ROW WITH ITS HAND-SET TIMES AND AN EXTRA MAN, ITS PLACE AND ITS ID ---- */
it('a row with times the scheduler typed on it and a man he added: deleted, a sign-off, an item, Undo to the start: the same row, place, id, times, people', () => {
  start()
  meeting('own', { allday: false, s: 600, e: 660 })
  lay(FRI, ['BRIEF', 'own', 'TAIL'])
  const ri = () => (day(FRI).ground as any[]).findIndex((g: any) => g.src === 'own')
  writeText(`gr:${FRI}.${ri()}.str`, '07:00')
  writeText(`gr:${FRI}.${ri()}.rmks`, 'SCHEDULER WORDS')
  writeFill(`g:${FRI}.${ri()}.+`, 'pike')
  publish(FRI)
  const row0 = JSON.stringify((day(FRI).ground as any[])[ri()])
  report('hand-set', rows(FRI))
  expect(row0).toMatch(/07:00/); expect(row0).toMatch(/SCHEDULER WORDS/); expect(row0).toMatch(/pike/)
  expect(ri()).toBe(1)
  roundTrip([() => removeInput(inp('own')), () => signBox(FRI), () => item(FRI, 'NEW')])
  /* (roundTrip went one step further back: the publish is undone; the row is asked of the day as it then stands) */
  expect(JSON.stringify((day(FRI).ground as any[])[ri()])).toBe(row0)
})

/* ---- SEVERAL INPUTS OFF ONE DAY, and each coming back to its own place whatever the order ---- */
const three = (pub: boolean) => { start(); meeting('s1'); meeting('s2'); meeting('s3'); lay(FRI, ['BRIEF', 's1', 's2', 'TAIL', 's3']); if (pub) publish(FRI) }
const order = (di: number) => (day(di).ground as any[]).map((g: any) => g.src || g.prog).filter((n: string) => /^(own|s[123]|fri|own2|[A-Z0-9]+)$/.test(n)).join(' ')
it.each([['published', true], ['not published', false]])('three meetings off one %s Friday, presses between, Undo one at a time: each back in its own place', (_n, pub) => {
  three(pub as boolean)
  const P0 = pic(FRI)
  expect(order(FRI)).toBe('BRIEF s1 s2 TAIL s3')
  removeInput(inp('s2')); signBox(FRI)
  removeInput(inp('s1')); item(FRI, 'NEW')
  removeInput(inp('s3')); signBox(FRI)
  expect(order(FRI)).toBe('BRIEF TAIL NEW')
  const seen: string[] = []
  for (let i = 0; i < 6; i++) { const u = undoN(1)[0]!; seen.push(`${u}: ${order(FRI)}`) }
  report('three', pub, seen)
  expect(seen).toEqual([
    'ok: BRIEF TAIL NEW',                 // the sign-off
    'ok: BRIEF TAIL s3 NEW',              // s3 back, after TAIL
    'ok: BRIEF TAIL s3',                  // the item
    'ok: BRIEF s1 TAIL s3',               // s1 back, after BRIEF, s2 still off
    'ok: BRIEF s1 TAIL s3',               // the sign-off
    'ok: BRIEF s1 s2 TAIL s3',            // s2 back, after s1
  ])
  expect(pic(FRI)).toEqual(P0)
})
it('two meetings side by side both off, the SECOND comes back first: it stands where it stood, and the first then goes before it', () => {
  three(true)
  /* another person's two deletes (never Saber's steps), so either can come back first: 142's other admin, on another device */
  const s1 = JSON.parse(JSON.stringify(inp('s1'))), s2 = JSON.parse(JSON.stringify(inp('s2')))
  other('inputs.batch', () => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === 's1'), 1); INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === 's2'), 1) })
  expect(order(FRI)).toBe('BRIEF TAIL s3')
  signBox(FRI)
  other('inputs.batch', () => { INPUTS.push(s2) })
  expect(order(FRI)).toBe('BRIEF s2 TAIL s3')
  other('inputs.batch', () => { INPUTS.push(s1) })
  expect(order(FRI)).toBe('BRIEF s1 s2 TAIL s3')
})

/* ---- THE PRESSES IN EVERY ORDER ---- */
it('DAY FIRST: an item added to the published Friday, then the meeting deleted, then a sign-off', () => {
  friday()
  roundTrip([() => item(FRI, 'NEW'), () => removeInput(inp('own')), () => signBox(FRI)])
})
it('TWO DAYS: the meeting deleted, a sign-off on Thursday, an item on Friday, a sign-off on Friday', () => {
  friday()
  roundTrip([() => removeInput(inp('own')), () => signBox(THU), () => item(FRI, 'NEW'), () => signBox(FRI)], [THU, FRI])
})
it('A MEETING OF TWO DAYS (Thu and Fri, its row on Thursday) cut back to Friday alone, presses on both days', () => {
  start(); meeting('own', { date: 'Jul 16', endDate: 'Jul 17' }); lay(THU, ['BRIEF', 'own', 'TAIL']); lay(FRI, ['BRIEF', 'TAIL'])
  publish(THU)
  expect(order(THU)).toBe('BRIEF own TAIL')
  roundTrip([() => writeInputs(() => { const r = inp('own'); r.date = 'Jul 17'; delete r.endDate }), () => signBox(THU), () => item(THU, 'NEW'), () => item(FRI, 'NEW')], [THU, FRI])
})
it('PUT ELSEWHERE AND BACK: the meeting of Saturday (its row placed by hand, Saturday published) re-dated to Friday and Saturday by another person, an item on each day, then re-dated to Saturday alone again: Saturday as it was', () => {
  const SAT = 5
  start(); meeting('own', { date: 'Jul 18' }); lay(SAT, ['BRIEF', 'own', 'TAIL']); meeting('fri', { date: 'Jul 17' }); lay(FRI, ['BRIEF', 'fri', 'TAIL']); publish(SAT)
  /* Friday once held it: re-dated to Friday (its row lands there), Friday saved, and back to Saturday — so Friday keeps a row of it off its programme */
  writeInputs(() => { inp('own').date = 'Jul 17' }); item(FRI, 'X1')
  writeInputs(() => { inp('own').date = 'Jul 18' }); item(FRI, 'X2')
  const P0 = [pic(FRI), pic(SAT)]
  expect(order(SAT)).toBe('BRIEF own TAIL')
  report('elsewhere-0', order(FRI), order(SAT), hid(FRI), hid(SAT))
  other('inputs.batch', () => { const r = inp('own'); r.date = 'Jul 17'; r.endDate = 'Jul 18' })
  report('elsewhere-1', order(FRI), order(SAT), hid(FRI), hid(SAT))
  item(FRI, 'NEW'); item(SAT, 'NEW')
  other('inputs.batch', () => { const r = inp('own'); r.date = 'Jul 18'; delete r.endDate })
  report('elsewhere-2', order(FRI), order(SAT), hid(FRI), hid(SAT))
  expect(order(SAT), 'Saturday has its row where it stood').toBe('BRIEF own TAIL NEW')
  expect(undoN(2)).toEqual(['ok', 'ok'])
  expect([pic(FRI), pic(SAT)]).toEqual(P0)
})
it('THE SAME INPUT OFF AND ON TWICE: deleted, Undo, deleted again, a sign-off, Undo twice', () => {
  friday()
  const P0 = pic(FRI)
  removeInput(inp('own')); expect(undoN(1)).toEqual(['ok']); expect(pic(FRI)).toEqual(P0)
  roundTrip([() => removeInput(inp('own')), () => signBox(FRI)])
})
it('BACK BY A TYPED DATE, not by Undo: moved to the 24th, a sign-off, and its date typed back to the 17th', () => {
  friday()
  const P0 = pic(FRI)
  writeInputs(() => { inp('own').date = 'Jul 24' }); signBox(FRI)
  expect(srcRows(FRI)).toEqual([])
  writeInputs(() => { inp('own').date = 'Jul 17' })
  /* (the sign-off stands: only what the day holds is compared) */
  expect(pic(FRI).day).toEqual(P0.day)
  expect(pic(FRI).list, 'nothing waits to go out').toEqual([])
})

/* ---- A PUBLISH, AN UNPUBLISH AND AN AMENDMENT HALF WAY ---- */
it('AN AMENDMENT HALF WAY: the meeting deleted, the four names, "Publish AL1" without it, then Undo to the start', () => {
  friday()
  const P0 = pic(FRI), s0 = steps()
  removeInput(inp('own')); four(FRI)
  expect(commitPublishALDay(FRI).ok, 'AL1 goes out').toBe(true)
  const al1 = daySnapOf(FRI, dayCurVer(FRI)) as any
  expect(JSON.stringify(al1)).not.toMatch(/"groundOff":/)
  expect(((al1.d.ground || []) as any[]).some((g: any) => g.src === 'own'), 'AL1 holds no row of it').toBe(false)
  const END = pic(FRI), n = steps() - s0
  const u = undoN(n)
  report('amend', u, rows(FRI), pic(FRI).names, P0.names)
  expect(u).toEqual(oks(n))
  expect({ ...pic(FRI), names: 0 }).toEqual({ ...P0, names: 0 })
  expect(redoN(n)).toEqual(oks(n))
  expect({ ...pic(FRI), names: 0 }).toEqual({ ...END, names: 0 })
  expect(undoN(n)).toEqual(oks(n))
  expect({ ...pic(FRI), names: 0 }).toEqual({ ...P0, names: 0 })
})
it('AN UNPUBLISH HALF WAY: the meeting deleted, a sign-off, the day unpublished, an item added, then Undo to the start', () => {
  friday()
  const P0 = pic(FRI), s0 = steps()
  removeInput(inp('own')); signBox(FRI)
  expect(commitUnpublish(FRI).ok, 'unpublished').toBe(true)
  expect(dayApproved(FRI)).toBe(false)
  item(FRI, 'NEW')
  const n = steps() - s0, u = undoN(n)
  report('unpublish', u, rows(FRI), pic(FRI).names, P0.names)
  expect(u).toEqual(oks(n))
  expect({ ...pic(FRI), names: 0 }).toEqual({ ...P0, names: 0 })
})
it('A PUBLISH HALF WAY: on a Friday not published the meeting is deleted, an item added, the day published without it, then Undo to the start', () => {
  friday(false)
  const P0 = pic(FRI), s0 = steps()
  removeInput(inp('own')); item(FRI, 'NEW')
  signed(FRI); expect(commitSetDayApproved(FRI, true).ok).toBe(true); expect(dayApproved(FRI)).toBe(true)
  expect(JSON.stringify(daySnapOf(FRI, dayCurVer(FRI)))).not.toMatch(/"groundOff":/)
  const n = steps() - s0, u = undoN(n)
  report('publish', u, rows(FRI))
  expect(u).toEqual(oks(n))
  expect(pic(FRI).day).toEqual(P0.day)
  expect(pic(FRI).pub).toEqual(P0.pub)
})
it('THE INPUT BACK AFTER AN AMENDMENT WENT OUT WITHOUT IT (another person puts it back): it stands again in its place, one line waiting', () => {
  friday()
  const P0 = pic(FRI), own = JSON.parse(JSON.stringify(inp('own')))
  other('inputs.batch', () => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === 'own'), 1) })
  four(FRI); expect(commitPublishALDay(FRI).ok).toBe(true)
  other('inputs.batch', () => { INPUTS.push(own) })
  report('after AL', rows(FRI), pic(FRI).list)
  expect(pic(FRI).day).toEqual(P0.day)
  expect(pic(FRI).list.length, 'it waits to go out, as one line').toBe(1)
})

/* ---- ANOTHER PERSON'S CHANGE BETWEEN (142's other admin, Hunter, on another device: never one of Saber's steps) ---- */
function other(type: string, fn: () => void): void {
  const scope: any = type.startsWith('inputs') ? { module: 'inputs' } : { module: 'sched', weekId: inView(CURWEEK) }
  const r: any = commitAs({ type, scope, apply: (txn: any) => { txn.enlist(schedStore); fn(); schedApplyEnd() } } as any,
    { actor: { id: ACCT.hunter, role: 'admin', personId: PID.hunter, session: null } as any, origin: 'remote' })
  expect(r.ok, `the other admin's change went through: ${JSON.stringify(r)}`).not.toBe(false)
}
it('Saber deletes the meeting, HUNTER adds an item to that Friday, Saber presses Undo: the meeting is back in its place, Hunter’s item stays', () => {
  friday()
  const P0 = pic(FRI)
  removeInput(inp('own'))
  other(SCHED_TYPES.mutate, () => { day(FRI).ground = [...(day(FRI).ground || []), { prog: 'HUNTERS', str: '13:00', end: '14:00', who: A, more: [], rmks: '' }] })
  const u = undoN(1)
  report('other-day', u, rows(FRI))
  expect(u).toEqual(['ok'])
  expect(order(FRI)).toBe('BRIEF own TAIL HUNTERS')
  expect((day(FRI).ground as any[])[1]).toEqual(P0.day.ground[1])
})
it('HUNTER deletes the meeting, Saber signs one box and adds an item, HUNTER puts it back: the meeting is back in its place; Saber’s Undo of his item and his sign-off then go', () => {
  friday()
  const P0 = pic(FRI), own = JSON.parse(JSON.stringify(inp('own')))
  other('inputs.batch', () => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === 'own'), 1) })
  signBox(FRI); item(FRI, 'NEW')
  other('inputs.batch', () => { INPUTS.push(own) })
  expect(order(FRI)).toBe('BRIEF own TAIL NEW')
  const u = undoN(2)
  report('other-input', u, rows(FRI))
  expect(u).toEqual(['ok', 'ok'])
  expect(pic(FRI)).toEqual(P0)
})
it('Saber adds an item, HUNTER deletes the meeting, Saber undoes his item (its picture is from before the delete) and redoes it; HUNTER puts the meeting back', () => {
  friday()
  const own = JSON.parse(JSON.stringify(inp('own')))
  item(FRI, 'NEW')
  other('inputs.batch', () => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === 'own'), 1) })
  expect(undoN(1)).toEqual(['ok']); expect(order(FRI)).toBe('BRIEF TAIL')
  expect(redoN(1)).toEqual(['ok']); expect(order(FRI)).toBe('BRIEF TAIL NEW')
  other('inputs.batch', () => { INPUTS.push(own) })
  expect(order(FRI)).toBe('BRIEF own TAIL NEW')
})

/* ---- A SAVED PLAN OPENED BETWEEN ---- */
it.each([['published', true], ['not published', false]])('A SAVED PLAN BETWEEN, %s: two plans, the meeting deleted, a sign-off, Plan A opened, an item, Plan B opened again; Undo to the start', (_n, pub) => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL'])
  commitSchedVoid(SCHED_TYPES.mutate, () => { draftDup(FRI) })
  if (pub) publish(FRI)
  const [a, b] = dayDrafts(FRI); expect(curDraftId(FRI)).toBe(b.id)
  HOOKS.editMode = () => true
  const r = roundTrip([
    () => removeInput(inp('own')), () => signBox(FRI),
    () => { switchDraft(FRI, a.id); expect(curDraftId(FRI), 'Plan A opened').toBe(a.id) },
    () => item(FRI, 'NEW'),
    () => { switchDraft(FRI, b.id); expect(curDraftId(FRI), 'Plan B opened again').toBe(b.id) },
  ])
  report('plan', pub, r.n, rows(FRI))
})
it('A SAVED PLAN BETWEEN, another person’s delete: Plan B live, HUNTER deletes the meeting, Saber opens Plan A and comes back to Plan B, HUNTER puts it back: Plan B has its row where it was', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL'])
  commitSchedVoid(SCHED_TYPES.mutate, () => { draftDup(FRI) }); publish(FRI)
  const [a, b] = dayDrafts(FRI), own = JSON.parse(JSON.stringify(inp('own')))
  HOOKS.editMode = () => true
  const P0 = pic(FRI)
  other('inputs.batch', () => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === 'own'), 1) })
  signBox(FRI)
  switchDraft(FRI, a.id); const onA = rows(FRI)
  switchDraft(FRI, b.id); const onB = rows(FRI)
  other('inputs.batch', () => { INPUTS.push(own) })
  report('plan-other', { onA, onB, back: rows(FRI) })
  expect(order(FRI)).toBe('BRIEF own TAIL')
  expect({ ...pic(FRI).day, today: 0 }).toEqual({ ...P0.day, today: 0 })
})

/* ---- WHAT A ROW THAT IS OFF THE DAY NEVER REACHES ---- */
it('while the meeting is off the published Friday and the day has been pressed: no reader of the programme meets its row', () => {
  friday()
  removeInput(inp('own')); signBox(FRI); item(FRI, 'NEW')
  const d = day(FRI)
  report('off', d.groundOff, rows(FRI))
  expect((d.ground as any[]).some((g: any) => g.src === 'own'), 'not on the programme').toBe(false)
  expect(Array.isArray(d.groundOff) && d.groundOff.length === 1 && d.groundOff[0].row.src === 'own', 'kept by the day, off the programme').toBe(true)
  /* the published version, and the next one */
  expect(JSON.stringify(SCHED.orig)).not.toMatch(/"groundOff":/)
  four(FRI); expect(commitPublishALDay(FRI).ok).toBe(true)
  expect(JSON.stringify([SCHED.orig, SCHED.als])).not.toMatch(/"groundOff":/)
  /* a row of the same request made anew (the date typed to another week and back is the same row; a NEW filing is another) */
  const before = (day(FRI).ground as any[]).length
  meeting('own2')
  expect((day(FRI).ground as any[]).length, 'a new filing lands its own row').toBe(before + 1)
  expect(new Set(rows(FRI).map(r => r.split('#')[1])).size, 'every row its own id').toBe(before + 1)
})
it('a version loaded onto the working copy while the meeting is off: the day is that version, the row stands dead as today (D363), and Undo of the load gives the off row back', () => {
  friday()
  HOOKS.editMode = () => true; view.setPage('editsched')
  removeInput(inp('own')); signBox(FRI)
  const before = pic(FRI)
  const ver = dayCurVer(FRI) as string
  const s0 = steps()
  expect(commitSchedVoid(SCHED_TYPES.mutate, () => { loadVersionToWorkingCopy(FRI, ver) }).ok).toBe(true)
  const n = steps() - s0
  report('load', n, rows(FRI), day(FRI).groundOff ?? null)
  expect(rows(FRI).filter(r => /own=/.test(r)).length, 'the version’s row stands (dead)').toBe(1)
  expect(undoN(n)).toEqual(oks(n))
  expect(pic(FRI)).toEqual(before)
  expect(hid(FRI).length, 'the day keeps the row off its programme again').toBe(1)
  expect(undoN(2)).toEqual(['ok', 'ok'])
  expect(order(FRI)).toBe('BRIEF own TAIL')
})

/* ---- WHAT STAYS OFF, AND THE NAMES ---- */
it('TAKEN OFF STAYS OFF: the meeting re-dated to Thursday, taken off there by its row’s cross, Friday signed; another person types its date back to Friday: no row comes back by itself; Accept puts one', () => {
  friday(false)
  writeInputs(() => { inp('own').date = 'Jul 16' })
  expect(srcRows(THU).length, 'the premise: it landed on Thursday').toBe(1)
  schedWrite(SCHED_TYPES.mutate, () => { unacceptInput(THU, inp('own')); afterSchedMutate() })
  expect(inp('own').acc, 'the premise: taken off').toBe('r')
  signBox(FRI)
  expect(hid(FRI).length, 'Friday keeps its row').toBe(1)
  other('inputs.batch', () => { inp('own').date = 'Jul 17' })
  expect([srcRows(THU), srcRows(FRI)], 'taken off: on neither day').toEqual([[], []])
  schedWrite(SCHED_TYPES.mutate, () => { acceptInput(FRI, inp('own'), 'g'); afterSchedMutate() })
  expect(srcRows(FRI).length, 'accepted: one row').toBe(1)
})
it('A ROW THAT LANDS WHILE ANOTHER OF ITS REQUEST IS KEPT OFF A DAY IS NEVER NAMED AS THAT ONE: re-dated to Thursday, both days saved', () => {
  friday(false)
  writeInputs(() => { inp('own').date = 'Jul 16' }); signBox(FRI); item(THU, 'X')
  const ids = [...rows(THU), ...rows(FRI)].map(r => r.split('#')[1]).concat(hid(FRI).map(h => h.split('#')[1]))
  report('names', ids, hid(FRI))
  expect(hid(FRI).length).toBe(1)
  expect(new Set(ids).size, 'every row its own id, the one kept off too').toBe(ids.length)
})
it('A DELETED MAN: his own request’s row leaves the rows a day keeps off, and his name leaves another’s row kept there (the calculation, on a hand-built day)', () => {
  start()
  meeting('his', { people: [{ p: B }] }); meeting('theirs', { people: [{ p: A }, { p: B }] })
  const d: any = { dt: 'Jul 17', ground: [], groundOff: [
    { row: { rid: 'r1', src: 'his', prog: 'SYNC', who: B, more: [] }, after: '', at: 0 },
    { row: { rid: 'r2', src: 'theirs', prog: 'SYNC', who: A, more: [B] }, after: 'r1', at: 1 },
  ] }
  expect(stripPersonFromDay(d, B, hisLanded({ ground: d.groundOff.map((e: any) => e.row) }, B))).toBe(true)
  expect(d.groundOff.map((e: any) => [e.row.src, e.row.who, e.row.more])).toEqual([['theirs', A, []]])
})
