// @vitest-environment jsdom
/* A LINE, AND A MOVE SAVED ON EITHER SIDE OF IT (the seven blind reads of 24 Dec 26). Every earlier test saved the man's move BEFORE
   the line was written. In life leave is filed first and the move is saved after, or put off, or taken back; a line's squadron was
   then worked out again from the roster as it had become, and an old line followed the leave out of its squadron (D2243, D4432).
   Beside it, the two other faults of the same reads: his own leave made longer, or made of something else, across his move (D4512,
   D4432), and an input handed over and moved in one save (D2243).
   Ranger is 142's member and goes to 149 from Thu 16 Jul; it is Wed the 15th. Hunter is 142's admin, Kestrel 149's, Osprey 149's
   member, Saber the master admin. The standing check (testing/history-rule.ts) looks at every press here too. */
import { afterEach, describe, expect, it } from 'vitest'
import { moveMan, on, signInAs, third, withThird, type Who } from '../test-support/msq-world'
import { elogClear, elogFlush, elogLoad, rowTouches, weekDates, type ELogRow } from '../engine/editlog'
import { store } from '../engine/hooks'
import { INPUTS, inputTouches } from '../engine/inputs'
import { homeUnitOf } from '../engine/roster'
import { stashDrop } from '../engine/weekstash'
import { jumpOf } from '../ui/changesjump'
import { entriesOf, linesFor } from '../ui/changesmodel'
import { commitInput, draftOf } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { enterSquadron, writeInputs } from './store'

withThird()
const RANGER = 'bane', HUNTER = 'prowler', SABER = 'stiff'
const D = (n: number) => `2026-07-${n}`
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
const num = (u: string | undefined) => (u === third.u150 ? '150' : String(u).slice(1))
const all = (): ELogRow[] => { elogFlush(); return store.keys('elog:').map(k => store.get(k, null) as ELogRow).filter(r => r?.lbl) }
/* every line kept, whichever squadron's: [squadron, words, its days of 13 to 24 Jul] */
const kept = (want = /./) => all().filter(r => want.test(r.lbl)).map(r => [num(r.u), r.lbl, Array.from({ length: 12 }, (_, i) => 13 + i).filter(n => rowTouches(r, D(n)))] as const)
  .sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1))
const lines = (u: string, want = /./) => kept(want).filter(r => r[0] === u).map(r => r.slice(1))
/* what a squadron's own reader sees of a day: each line's words, the item it stands under, and whether a tap leads anywhere */
const reads = (who: Who, unit: string, n: number, week = '13/07/2026') => {
  elogFlush(); signInAs(who); enterSquadron(unit); elogLoad()
  return linesFor([D(n)]).map(l => [l.rows[0]!.lbl, entriesOf(l, [D(n)])[0]!.title, !!jumpOf(l, weekDates(week), D(n))])
}
const own = () => INPUTS.find(x => x.iid === 'own') as any
const file = (x: object, men = [RANGER]) => { signInAs('saber'); expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', people: men.map(p => ({ p })), remarks: 'Trip', ...x } as any) })).toBe(true) }
const goes = (unit = 'u149') => { signInAs('saber'); expect(moveMan(RANGER, unit)).toMatchObject({ ok: true }) }
const save = (change: object, men = [RANGER]) => expect(commitInput(own(), { ...draftOf(own()), ...change } as any, men)).toBe(true)
afterEach(() => { stashDrop('20/07/2026') })

describe('filed while he is 142’s, his move saved after: 142’s old line keeps its own words and opens nothing (D2243, D4432)', () => {
  it.each<[string, () => void]>([['on the 15th', () => {}], ['on the 16th, once he is 149’s', () => on(16)]])('leave of the 17th made a medical by 149’s admin %s', (_when, wait) => {
    file({ type: 'LL', date: 'Jul 17' }); goes(); wait()
    signInAs('kestrel'); enterSquadron('u149'); save({ type: 'ATT C' })
    expect(reads('hunter', 'u142', 17)).toEqual([[expect.stringMatching(/ added /), 'Input · Ranger · LL', false]])
  })
  it('a meeting of the 17th re-titled by 149’s admin', () => {
    file({ type: 'Meeting', title: 'Sync', date: 'Jul 17' })
    expect(reads('hunter', 'u142', 17), 'as filed, it opens').toEqual([[expect.stringMatching(/Sync added/), 'Input · Ranger · Sync', true]])
    goes(); on(16); signInAs('kestrel'); enterSquadron('u149'); save({ title: 'Board of inquiry' })
    expect(lines('142', /Sync|Board/), 'and 142 hears no more of it').toHaveLength(1)
    expect(reads('hunter', 'u142', 17)).toEqual([[expect.stringMatching(/Sync added/), 'Input · Ranger · Sync', false]])
  })
  it('an appointment in the week after, re-typed by the master admin', () => {
    file({ type: 'Other', title: 'Dentist', date: 'Jul 20', endDate: 'Jul 21' }); goes()
    save({ type: 'ATT C', title: '', remarks: 'Medically down' })
    expect(inputTouches(own(), 'u142'), 'the premise: no day of it is 142’s').toBe(false)
    expect(reads('hunter', 'u142', 20, '20/07/2026')).toEqual([[expect.stringMatching(/Dentist added/), 'Input · Ranger · Dentist', false]])
  })
})

/* (the walk of 24 Dec 26, W16's H-13: 142 has the 15th of it still, so the whole input was asked, and answered for the 17th too) */
describe('leave or a meeting of Ranger and Hunter over 15 to 17 Jul, Hunter taken out: on the 17th 142 has nobody of it left, and its older line keeps its own names and opens nothing; on the 15th it still opens', () => {
  it.each<[string, string[], object]>([
    ['leave, Ranger first', [RANGER, HUNTER], { type: 'LL' }], ['leave, Hunter first', [HUNTER, RANGER], { type: 'LL' }],
    ['a meeting, Ranger first', [RANGER, HUNTER], { type: 'Meeting', title: 'Sync' }], ['a meeting, Hunter first', [HUNTER, RANGER], { type: 'Meeting', title: 'Sync' }],
  ])('%s', (_what, men, x) => {
    file({ ...x, date: 'Jul 15', endDate: 'Jul 17' }, men); goes(); wipe()
    save({ remarks: 'Private' }, men); save({}, [RANGER])
    const older = (n: number) => reads('hunter', 'u142', n).find(r => / · remarks$/.test(String(r[0])))!
    expect(older(17)[2], 'on the 17th').toBe(false)
    if (men[0] === HUNTER) expect(older(17)[1]).toContain('Hunter')
    expect(older(15)[2], 'on the 15th, 142’s own').toBe(true)
  })
})
it('a leave of 15 to 17 Jul cut to the 15th while he was 142’s, his move saved after: the line of the cut still leads, from the 17th it left, to the 15th, which is 142’s', () => {
  file({ type: 'LL', date: 'Jul 15', endDate: 'Jul 17' }); wipe(); save({ end: D(15) }); goes()
  expect(reads('hunter', 'u142', 17)).toEqual([['Ranger · LL · dates', 'Input · Ranger · LL', true]])
})

describe('149 is told while he is to come, and then he stays 142’s: 149’s old line keeps its own words and opens nothing (D2243, D4432)', () => {
  it.each<[string, object, number[]]>([['wholly on days that were to be 149’s', { date: 'Jul 16', endDate: 'Jul 17' }, [16, 17]], ['across the move', { date: 'Jul 15', endDate: 'Jul 17' }, [16, 17]]])('leave %s, re-worded, the move taken back, then made a medical', (_what, dates, days) => {
    file({ type: 'LL', ...dates }); goes(); wipe()
    save({ remarks: 'Family' })
    expect(lines('149'), 'the premise: 149 is told').toEqual([['Ranger · LL 16 Jul–17 Jul · remarks', days]])
    goes('u142'); expect(homeUnitOf(RANGER, D(16)), 'the premise: he is 142’s after all').toBe('u142')
    save({ type: 'ATT C', remarks: 'Knee' })
    expect(lines('149'), 'no new line in 149').toHaveLength(1)
    expect(reads('osprey', 'u149', 16)).toEqual([['Ranger · LL 16 Jul–17 Jul · remarks', 'Input · Ranger · LL', false]])
  })
})

/* ONE RULE, ASKED OF TODAY (24 Dec 26): a line is headed by its input, and opens it, on a day that is its squadron's of that input NOW, and
   on no other. Whether the line was that squadron's own or only stood in for another when it was written is asked of nobody: four rounds
   each found one more order of events in which that was answered wrongly */
describe('a line is headed by its input and opens it only on a day that is its squadron’s of that input now (D2243, D4432, D2194)', () => {
  const remark = (who: Who, unit: string, n: number) => reads(who, unit, n).find(r => / · remarks$/.test(String(r[0])))!
  /* (each line is one of 142's kept before the move was saved. Until his D4512 a member's own meeting was told in 142 after it too, and that
     is how these lines came to be there) */
  it('142’s line of his meeting, his move saved since: no day of the meeting is 142’s, and the line is read and opens nothing', () => {
    file({ type: 'Meeting', title: 'Sync', date: 'Jul 17' }); signInAs('ranger'); wipe(); save({ remarks: 'Private' }); goes()
    expect(kept()).toEqual([['142', 'Ranger · Sync 17 Jul · remarks', [17]]])
    expect(remark('hunter', 'u142', 17)).toEqual(['Ranger · Sync 17 Jul · remarks', 'Input · Ranger · Sync', false])
  })
  it('his meeting of 15 to 17 Jul re-worded by him, one line in 142, his move saved after: it opens from the 15th, 142’s own, and not from the 16th or 17th, 149’s; once the meeting goes from the 15th, from nowhere', () => {
    file({ type: 'Meeting', title: 'Sync', date: 'Jul 15', endDate: 'Jul 17' }); signInAs('ranger'); wipe(); save({ remarks: 'Private' }); goes()
    expect(kept()).toEqual([['142', 'Ranger · Sync 15 Jul–17 Jul · remarks', [15, 16, 17]]])
    expect([15, 16, 17].map(n => remark('hunter', 'u142', n)[2])).toEqual([true, false, false])
    signInAs('saber'); save({ title: 'Board of inquiry', start: D(16) })
    expect(remark('hunter', 'u142', 15)).toEqual(['Ranger · Sync 15 Jul–17 Jul · remarks', 'Input · Ranger · Sync', false])
  })
  it('two moves (149 from the 16th, 150 from the 18th), his meeting of 16 to 19 re-worded on the 17th: 149’s line opens it on the 17th, and not on the 18th or 19th', () => {
    file({ type: 'Meeting', title: 'Sync', date: 'Jul 16', endDate: 'Jul 19' }); goes()
    on(17); signInAs('ranger'); wipe(); save({ remarks: 'Hall 3' })
    signInAs('saber'); expect(moveMan(RANGER, third.u150)).toMatchObject({ ok: true })
    expect(all().map(r => r.u)).toEqual(['u149'])
    expect([17, 18, 19].map(n => remark('osprey', 'u149', n)[2])).toEqual([true, false, false])
  })
  it('149’s admin re-titles it once he is 149’s: 142’s older line does not read the new title', () => {
    file({ type: 'Meeting', title: 'Sync', date: 'Jul 17' }); signInAs('ranger'); wipe(); save({ remarks: 'Private' }); goes()
    on(16); signInAs('kestrel'); enterSquadron('u149'); save({ title: 'Board of inquiry' })
    const r = reads('hunter', 'u142', 17)
    expect(JSON.stringify(r)).not.toMatch(/Board of inquiry/)
    expect(r.map(x => x[2])).toEqual([false])
  })
  it('his move saved, taken back, saved again: both of 142’s lines, the one from before it and the one in between, keep their own words and open nothing', () => {
    file({ type: 'Meeting', title: 'Sync', date: 'Jul 17' }); signInAs('ranger'); wipe(); save({ remarks: 'Private' }); goes()
    goes('u142'); expect(homeUnitOf(RANGER, D(17)), 'the move taken back: the 17th is 142’s').toBe('u142')
    expect(remark('hunter', 'u142', 17)[2], 'while the 17th is 142’s, the older line opens it').toBe(true)
    signInAs('saber'); save({ remarks: 'Hall 2' })
    goes(); expect(inputTouches(own(), 'u142'), 'saved again: no day of it is 142’s').toBe(false)
    signInAs('kestrel'); enterSquadron('u149'); save({ title: 'Board of inquiry' })
    const r = reads('hunter', 'u142', 17)
    expect(JSON.stringify(r), 'D4432, D2243: 142 hears no more of it').not.toMatch(/Board of inquiry/)
    expect(r.map(x => x[2])).toEqual([false, false])
  })
  it('his meeting of 15 and 16 Jul made a day longer by him, one line in 142 for all three days, his move saved after: picked on the 17th, 149’s, it opens nothing; with the week looked at it leads to the 15th, 142’s own', () => {
    file({ type: 'Meeting', title: 'Sync', date: 'Jul 15', endDate: 'Jul 16' }); signInAs('ranger'); wipe(); save({ end: D(17) }); goes()
    expect(kept()).toEqual([['142', 'Ranger · Sync · dates', [15, 16, 17]]])
    elogFlush(); signInAs('hunter'); enterSquadron('u142'); elogLoad()
    const l = linesFor([D(17)]).find(x => / · dates$/.test(x.rows[0]!.lbl))!
    expect([jumpOf(l, weekDates('13/07/2026'), D(17)), jumpOf(l, weekDates('13/07/2026'), D(16)), jumpOf(l, weekDates('13/07/2026'), null)?.di]).toEqual([null, null, 2])
  })
  it('leave of the 17th, 149’s, moved to the 15th and 16th: from the 17th it left, 149’s line leads to the 16th, its own, never to the 15th, 142’s', () => {
    file({ type: 'LL', date: 'Jul 17' }); goes(); wipe(); save({ start: D(15), end: D(16) })
    elogFlush(); signInAs('osprey'); enterSquadron('u149'); elogLoad()
    const l = linesFor([D(17)]).find(x => / · dates$/.test(x.rows[0]!.lbl))!
    expect(jumpOf(l, weekDates('13/07/2026'), D(17))?.di).toBe(3)
  })
})

/* (149 was told on the days that are, or were, leave, and on no other, until his D4512: what is his own is told whatever it is) */
describe('Ranger’s own leave, longer than it was or made of something else: 149 hears it on all its days, and 142, which never had a day of it, hears nothing (D4512, D4432)', () => {
  const turn = (x: object, change: object) => { file(x); goes(); signInAs('ranger'); wipe(); save(change) }
  const LL = { type: 'LL', date: 'Jul 16', endDate: 'Jul 17' }
  it('made a medical on the very same days', () => {
    turn(LL, { type: 'ATT C' })
    expect(kept()).toEqual([['149', 'Ranger · 16 Jul–17 Jul · type', [16, 17]]])
  })
  it('made a medical a day longer', () => {
    turn(LL, { type: 'ATT C', end: D(18) })
    expect(kept()).toEqual([['149', 'Ranger · 16 Jul–18 Jul · type', [16, 17, 18]], ['149', 'Ranger · ATT C · dates', [16, 17, 18]]])
  })
  it('made a medical on the two days after', () => {
    turn(LL, { type: 'ATT C', start: D(18), end: D(19) })
    expect(lines('142')).toEqual([])
    expect(lines('149', / · dates$/)).toEqual([['Ranger · ATT C · dates', [16, 17, 18, 19]]])
  })
  it('a meeting of 15 to 18 Jul made leave on the 17th: 142 hears only that it left the 15th', () => {
    turn({ type: 'Meeting', date: 'Jul 15', endDate: 'Jul 18' }, { type: 'LL', start: D(17), end: D(17) })
    expect(lines('142')).toEqual([['Ranger · Meeting · dates', [15]]])
    /* (each line reached the 17th and left 149's other two) */
    expect(lines('149')).toEqual([['Ranger · 17 Jul · type', [16, 17, 18]], ['Ranger · LL · dates', [16, 17, 18]]])
    expect(all().filter(r => num(r.u) === '149').map(r => [r.date, r.end])).toEqual([[D(17), undefined], [D(17), undefined]])
  })
  it.each<[string, object, object, number]>([
    ['a meeting of 15 to 17 Jul made leave on the 17th', { type: 'Meeting', title: 'Sync', date: 'Jul 15', endDate: 'Jul 17' }, { type: 'LL', title: '', start: D(17), end: D(17) }, 17],
    ['an appointment of 14 to 17 Jul made leave on the 16th', { type: 'Other', title: 'Dentist', date: 'Jul 14', endDate: 'Jul 17' }, { type: 'LL', title: '', start: D(16), end: D(16) }, 16],
  ])('%s: 149, whose man is on leave that day, is told, and of the days of its own it left', (_what, x, change, day) => {
    turn(x, change)
    expect(lines('149', / · (dates|type|title)$/).map(r => r[1])).toEqual([[16, 17], [16, 17], [16, 17]])
    expect(all().filter(r => num(r.u) === '149').every(r => r.date === D(day) && !r.end), 'each reached that day alone').toBe(true)
  })
  /* (found by the presses by lot, 24 Dec 26: the days of 149's behind him refused the whole of 149's copy, those ahead of him with it) */
  it('Osprey, 149’s, was 150’s for the 16th alone and files leave of 14 to 21 Jul that day: 149 hears of it on the days ahead, 150 on its own', () => {
    signInAs('saber'); expect(moveMan('osp9', third.u150)).toMatchObject({ ok: true })
    on(16); signInAs('saber'); expect(moveMan('osp9', 'u149')).toMatchObject({ ok: true })
    expect([15, 16, 17].map(n => num(homeUnitOf('osp9', D(n)) ?? undefined)), 'the premise').toEqual(['149', '150', '149'])
    signInAs('osprey'); wipe()
    expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', people: [{ p: 'osp9' }], type: 'LL', date: 'Jul 14', endDate: 'Jul 21' } as any) })).toBe(true)
    expect(kept(/ added /).map(r => [r[0], r[2]])).toEqual([['149', [17, 18, 19, 20, 21]], ['150', [16]]])
  })
  it.each<[string, object, object, RegExp]>([
    ['his leave made a medical a day longer', LL, { type: 'ATT C', end: D(18) }, /^149 16,17,18$/],
    ['his meeting made leave on the 17th', { type: 'Meeting', date: 'Jul 15', endDate: 'Jul 18' }, { type: 'LL', start: D(17), end: D(17) }, /^(142 15|149 16,17,18)$/],
  ])('%s: its Undo and its Redo are told where the change was, and nowhere else (D3461)', (_what, x, change, where) => {
    turn(x, change)
    /* (a squadron's days over all its lines: an Undo has one line for them) */
    const days = (want: RegExp) => ['142', '149', '150'].map(u => [u, [...new Set(kept(want).filter(r => r[0] === u).flatMap(r => r[2]))].sort((p, q) => p - q).join()]).filter(x => x[1]).map(x => x.join(' '))
    const told = days(/./)
    expect(told.every(t => where.test(t)), told.join('; ')).toBe(true)
    expect(globalUndo().ok).toBe(true); expect(days(/^Undo/)).toEqual(told)
    expect(globalRedo().ok).toBe(true); expect(days(/^Redo/)).toEqual(told)
  })
})

describe('handed to another man and moved in one save: the days it left are told of the man who had them (D2243)', () => {
  it.each(['Meeting', 'LL'])('Hunter’s %s of 14 to 15 Jul, now Ranger’s on 17 to 18: 142’s line names Hunter and is under him', type => {
    file({ type, date: 'Jul 14', endDate: 'Jul 15' }, [HUNTER]); goes(); wipe()
    save({ start: D(17), end: D(18) })
    const left = all().filter(r => r.u === 'u142' && / · dates$/.test(r.lbl))
    expect(left.map(r => [r.lbl, r.sub, r.all])).toEqual([[`Hunter · ${type} · dates`, HUNTER, undefined]])
  })
  it.each<[string, object]>([['a meeting', { type: 'Meeting', title: 'Sync' }], ['leave', { type: 'LL' }]])('%s of Hunter’s on the 17th, now Ranger’s on the 15th: 149, which never had a day of it, hears nothing', (_what, x) => {
    file({ ...x, date: 'Jul 17' }, [HUNTER]); goes(); wipe()
    expect(inputTouches(own(), 'u149'), 'the premise: no day of 149’s before').toBe(false)
    save({ start: D(15), end: D(15) })
    expect(inputTouches(own(), 'u149'), 'the premise: nor after').toBe(false)
    expect(lines('142').length).toBeGreaterThan(0)
    expect(lines('149')).toEqual([])
  })
  it('its remark changed in the same save: told where it now is, and not in 149', () => {
    file({ type: 'Meeting', title: 'Sync', date: 'Jul 17' }, [HUNTER]); goes(); wipe()
    save({ start: D(15), end: D(15), remarks: 'Private' })
    expect(kept(/ · remarks$/)).toEqual([['142', 'Ranger · Sync 15 Jul · remarks', [15]]])
    expect(lines('149')).toEqual([])
  })
  it('Hunter’s and Saber’s of the 15th, now Ranger’s alone on the 17th: 142’s line names the two it was', () => {
    file({ type: 'Meeting', title: 'Sync', date: 'Jul 15' }, [HUNTER, SABER]); goes(); wipe()
    save({ start: D(17), end: D(17) })
    expect(all().filter(r => r.u === 'u142' && / · dates$/.test(r.lbl)).map(r => [r.lbl, r.all, r.sub === HUNTER || r.sub === SABER])).toEqual([['Hunter, Saber · Sync · dates', 1, true]])
  })
})
