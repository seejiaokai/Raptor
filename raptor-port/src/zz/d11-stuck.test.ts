// @vitest-environment jsdom
/* DESIGN 11, FAULT 1: a meeting that names another squadron's man, off its published day after the Undos. Nobody is stuck: Accept
   puts the row back exactly, the older Undos go, the Redos go, and the note says which button. */
import { afterEach, expect } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { SCHED_TYPES, commitSchedVoid, commitPublishALDay } from '../state/sched-commit'
import { writeInputs } from '../state/store'
import { draftDup, dayDrafts, curDraftId, loadVersionToWorkingCopy } from '../engine/drafts'
import { dayCurVer, dayApproved } from '../engine/publish'
import { switchDraft } from '../ui/board'
import { removeInput } from '../ui/inputedit'
import { A, THU, FRI, day, inp, start, meeting, lay, publish, item, signBox, list, four, steps, undoN, redoN, oks } from './kit9'
import { it, report, diff, other, drop, re, order, both, cross, accept, seen, pressAccept, note, MIX, TRIO, OSPREY } from './d11kit'

withThird()
const EDIT = HOOKS.editMode
afterEach(() => { stashClear(); HOOKS.editMode = EDIT })

const HOW: Record<string, (iid: string) => unknown> = {
  deleted: iid => removeInput(inp(iid)),
  'moved to Thursday': iid => writeInputs(() => re(iid, 'Jul 16')),
  'moved to the 24th': iid => writeInputs(() => re(iid, 'Jul 24')),
}
const setUp = (iid: string, pub: boolean) => {
  start(); meeting(iid, iid === 'mix' ? MIX : {}); lay(FRI, ['BRIEF', iid, 'TAIL']); if (pub) { publish(FRI); four(FRI) }
}
for (const iid of ['mix', 'own']) for (const how of Object.keys(HOW)) {
  it(`1 ${iid}, ${how}, a box signed, Undo twice, then the button: the day is exactly as it was, and the app says it worked`, () => {
    setUp(iid, true); const P0 = seen(FRI)
    HOW[how]!(iid); signBox(FRI)
    expect(undoN(2)).toEqual(['ok', 'ok']); const off = order(FRI), l = list(FRI)
    const said = pressAccept(FRI, iid); report(off, l, said, order(FRI))
    expect(off).toBe('BRIEF TAIL'); expect(l).toHaveLength(1)
    expect(diff(seen(FRI), P0)).toEqual([])
    expect(said.at(-1)).toMatch(/added to the ground programme$/)
  })
  it(`2 ${iid}, an item added before, ${how}, a box signed, Undo twice, the button, then Undo of everything and Redo of everything: no press refused, the start and the end exact`, () => {
    setUp(iid, true); const P0 = seen(FRI), s0 = steps()
    item(FRI, 'NEW'); const P1 = seen(FRI); HOW[how]!(iid); signBox(FRI)
    expect(undoN(2)).toEqual(['ok', 'ok']); pressAccept(FRI, iid)
    expect(diff(seen(FRI), P1), 'after the button').toEqual([])
    const u = undoN(2); report(u, order(FRI))
    expect(u, 'the button and the item').toEqual(['ok', 'ok']); expect(diff(seen(FRI), P0)).toEqual([])
    expect(steps()).toBe(s0)
    const r = redoN(1); report(r, order(FRI)); expect(r).toEqual(['ok'])
  })
  it(`3 ${iid}, an item added before, ${how}, a box signed, Undo three times and the button never pressed: the oldest Undo goes and the day is as it was`, () => {
    setUp(iid, true); const P0 = seen(FRI)
    item(FRI, 'NEW'); HOW[how]!(iid); signBox(FRI)
    const u = undoN(3); report(u, order(FRI))
    expect(u).toEqual(oks(3)); expect(diff(seen(FRI), P0)).toEqual([])
    const r = redoN(3); expect(r).toEqual(oks(3)); expect(order(FRI)).toBe('BRIEF TAIL NEW')
    const u2 = undoN(3); expect(u2).toEqual(oks(3)); expect(diff(seen(FRI), P0), 'again').toEqual([])
  })
  it(`4 ${iid}, not published, an item, ${how}, a box signed, Undo three times: the row comes back by itself`, () => {
    setUp(iid, false); item(FRI, 'NEW'); HOW[how]!(iid); signBox(FRI)
    const u = undoN(3); report(u, order(FRI)); expect(u).toEqual(oks(3)); expect(order(FRI)).toBe('BRIEF ' + iid + ' TAIL')
  })
  it(`5 ${iid}, ${how}, a box signed, Undo twice, then the amendment instead of the button: it goes out without the row and the row can still be put back`, () => {
    setUp(iid, true); HOW[how]!(iid); signBox(FRI); expect(undoN(2)).toEqual(['ok', 'ok'])
    four(FRI); expect((commitPublishALDay(FRI) as any).ok).not.toBe(false); report(order(FRI), list(FRI))
  })
}
/* THE NOTE: only where the meeting is back in the Inputs and its row is not on the published day */
it('6 the Undo that brings the meeting back says the row is not back, and which button puts it back', () => {
  setUp('mix', true); HOW.deleted!('mix'); signBox(FRI)
  undoN(1); const n1 = note(); undoN(1); const n2 = note(); report(n1, n2)
  expect(n1).not.toMatch(/programme/)
  expect(n2).toMatch(/not back on Friday/); expect(n2).toMatch(/Ground/)
})
it('6b no such words where the row is back: nothing pressed between, or a day not published', () => {
  setUp('mix', true); HOW.deleted!('mix'); undoN(1); const n1 = note(); expect(order(FRI)).toBe('BRIEF mix TAIL')
  report(n1); expect(n1).not.toMatch(/programme/)
})
it('6c nor on a day not published', () => {
  setUp('mix', false); HOW.deleted!('mix'); signBox(FRI); undoN(2); const n = note(); report(n, order(FRI)); expect(n).not.toMatch(/programme/)
})
/* THE CROSS, then Accept: today's code refuses it; the Undo of the cross too */
for (const pub of [true, false]) {
  it(`7 the meeting naming Osprey taken off by its cross on a ${pub ? 'published' : 'not published'} Friday, a box signed, then the button: it is back, naming both`, () => {
    setUp('mix', pub); cross(FRI, 'mix'); signBox(FRI); expect(order(FRI)).toBe('BRIEF TAIL')
    const said = pressAccept(FRI, 'mix'); report(said, order(FRI))
    expect((day(FRI).ground as any[]).filter(g => g.src === 'mix').map(g => [g.who, ...(g.more || [])])).toEqual([[A, OSPREY]])
  })
  it(`7b ${pub ? 'published' : 'not published'}: the cross, a box signed, Undo twice: both go, the day as it was`, () => {
    setUp('mix', pub); const P0 = seen(FRI); cross(FRI, 'mix'); signBox(FRI)
    const u = undoN(2); report(u, order(FRI)); expect(u).toEqual(['ok', 'ok']); expect(diff(seen(FRI).day, P0.day)).toEqual([])
  })
}
/* A SAVED PLAN AND A LOADED VERSION that hold the row */
for (const pub of [true, false]) it(`8 two plans hold the meeting naming Osprey, ${pub ? 'published' : 'not published'}; deleted, a box signed, Undo twice; Plan A opened: it opens with its row`, () => {
  setUp('mix', false); commitSchedVoid(SCHED_TYPES.mutate, () => { draftDup(FRI) }); if (pub) publish(FRI)
  const other1 = dayDrafts(FRI).find((x: any) => x.id !== curDraftId(FRI))!; HOOKS.editMode = () => true
  HOW.deleted!('mix'); signBox(FRI); expect(undoN(2)).toEqual(['ok', 'ok'])
  switchDraft(FRI, other1.id); report(curDraftId(FRI) === other1.id, order(FRI))
  expect(curDraftId(FRI)).toBe(other1.id); expect(order(FRI)).toBe('BRIEF mix TAIL')
})
it('8b the published version loaded back after the two Undos: the row is back', () => {
  setUp('mix', true); HOW.deleted!('mix'); signBox(FRI); expect(undoN(2)).toEqual(['ok', 'ok'])
  const r: any = commitSchedVoid(SCHED_TYPES.mutate, () => { loadVersionToWorkingCopy(FRI, dayCurVer(FRI)) }); report(r.ok, order(FRI))
  expect(r.ok).not.toBe(false); expect(order(FRI)).toBe('BRIEF mix TAIL'); expect(list(FRI)).toEqual([])
})
/* TWO ADMINS: every way Hunter's change to the meeting falls between Saber's own two steps */
const THEN: Record<string, () => void> = {
  'takes Osprey out': () => other(() => { inp('mix').people = inp('mix').people.filter((x: any) => x.p !== OSPREY) }),
  'takes Osprey out and deletes it': () => { other(() => { inp('mix').people = inp('mix').people.filter((x: any) => x.p !== OSPREY) }); signBox(FRI); other(() => drop('mix')) },
  'deletes it': () => other(() => drop('mix')),
  're-dates it to Thursday': () => other(() => re('mix', 'Jul 16')),
  're-dates it to Thursday and takes it off there': () => { other(() => re('mix', 'Jul 16')); accept(THU, 'mix'); cross(THU, 'mix') },
  'deletes it and files it again': () => { const m = JSON.parse(JSON.stringify(inp('mix'))); other(() => drop('mix')); signBox(FRI); other(() => { delete m.acc; INPUTS.push(m) }) },
}
for (const pub of [true, false]) for (const t of Object.keys(THEN)) it(`9 ${pub ? 'published' : 'not published'}: Saber adds an item, HUNTER ${t}, Saber signs; Saber's Undos all go, and Redo`, () => {
  start(); meeting('mix', TRIO); lay(FRI, ['BRIEF', 'mix', 'TAIL']); lay(THU, ['BRIEF']); if (pub) publish(FRI)
  const s0 = steps(); item(FRI, 'NEW'); THEN[t]!(); signBox(FRI)
  const n = steps() - s0, u = undoN(n), o = both(); report(n, u, o, inp('mix')?.acc)
  expect(u).toEqual(oks(n)); expect(o[1]).not.toMatch(/NEW/)
  const r = redoN(n); report(r, both()); expect(r).toEqual(oks(n)); expect(order(FRI)).toMatch(/NEW/)
  expect(dayApproved(FRI)).toBe(pub)
})
it('9b Accept writes its own day and no other: HUNTER’s Thursday item and Saber’s Friday Accept do not block each other', () => {
  start(); meeting('mix', { ...MIX, date: 'Jul 16', endDate: 'Jul 17' }); lay(THU, ['BRIEF', 'mix', 'TAIL']); lay(FRI, ['BRIEF'])
  cross(THU, 'mix'); accept(FRI, 'mix'); expect(both()).toEqual(['BRIEF TAIL', 'BRIEF mix'])
  other(() => { day(THU).ground = [...day(THU).ground, { prog: 'HUNTERS', str: '13:00', end: '14:00', who: A, more: [], rmks: '' }] }, SCHED_TYPES.mutate)
  const u = undoN(1); report(u, both()); expect(u).toEqual(['ok']); expect(both()).toEqual(['BRIEF TAIL HUNTERS', 'BRIEF'])
})
