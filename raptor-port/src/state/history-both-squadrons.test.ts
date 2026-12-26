// @vitest-environment jsdom
/* TAKEN OUT OF, OR PUT INTO, ANOTHER SQUADRON'S MEETING: BOTH SQUADRONS' "CHANGES" SAY SO, THE MEETING'S AND THE PERSON'S (D4514). The meeting's
   squadron is asked of the people who stay in it, day by day: every one of theirs where nobody of his own squadron stays, else that of the first
   named of them. Ranger is 142's and 149's from Thu 16 Jul,
   Hunter stays 142's, Osprey is 149's; it is Wed the 15th. Every press is one the app has. */
import { describe, expect, it } from 'vitest'
import { moveMan, on, pastMidnight, PID, signInAs, third, withThird, type Who } from '../test-support/msq-world'
import { elogClear, elogFlush, elogLoad, rowTouches, weekDates } from '../engine/editlog'
import { store } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { jumpOf } from '../ui/changesjump'
import { linesFor } from '../ui/changesmodel'
import { commitInput, draftOf } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { enterSquadron, writeInputs } from './store'

withThird()
const RANGER = 'bane', HUNTER = 'prowler', OSPREY = 'osp9', ALL = 'allavail'
const D = (n: number) => `2026-07-${n}`
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
const all = (): any[] => { elogFlush(); return store.keys('elog:').map(k => store.get(k, null) as any).filter(r => r?.lbl) }
const num = (u: string) => (u === third.u150 ? '150' : u.slice(1))
/* every line kept: its squadron, whose, what it says happened, its days of 13 to 24 Jul */
const kept = (want = /./) => all().filter(r => want.test(r.lbl)).map(r => [num(r.u), r.rv ?? `${r.sub} ${r.lbl.split(' · ').pop()}`, Array.from({ length: 12 }, (_, i) => 13 + i).filter(n => rowTouches(r, D(n)))])
  .sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1))
const own = () => INPUTS.find(x => x.remarks === 'Trip' || x.remarks === 'Private') as any
/* filed by the master admin, Ranger's move saved (`moves`), and the one who presses signed in */
const world = (men: string[], from: number, to: number, more: object = {}, who: Who = 'saber', moves = true) => {
  signInAs('saber')
  expect(commitInput(null, draftOf({ person: men[0], type: 'Meeting', title: 'Sync', date: `Jul ${from}`, endDate: to > from ? `Jul ${to}` : undefined, yr: 2026, allday: true, remarks: 'Trip', ...more } as any), men)).toBe(true)
  if (moves) expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true })
  signInAs(who); wipe()
}
const save = (men: string[], change: object = {}) => expect(commitInput(own(), { ...draftOf(own()), ...change } as any, men)).toBe(true)
const OUT = `${RANGER} taken out`, IN = `${RANGER} added`
/* its Undo and its Redo: in each squadron told, on the days it was told */
const both = () => {
  const units = (want: RegExp) => ['142', '149', '150'].map(u => [...new Set(kept(want).filter(r => r[0] === u).flatMap(r => r[2] as number[]))].sort((a, b) => a - b))
  const told = units(/./)
  expect(globalUndo().ok).toBe(true); expect(units(/^Undo/), 'its Undo').toEqual(told)
  expect(globalRedo().ok).toBe(true); expect(units(/^Redo/), 'its Redo').toEqual(told)
}

describe('142’s meeting of Hunter and Ranger, by the master admin', () => {
  it('on the 17th, Ranger taken out, and put back in: both squadrons on that day, in the same words', () => {
    world([HUNTER, RANGER], 17, 17)
    save([HUNTER]); expect(kept()).toEqual([['142', OUT, [17]], ['149', OUT, [17]]])
    expect(new Set(all().map(r => r.lbl))).toEqual(new Set(['Ranger · Sync 17 Jul · taken out'])); both(); wipe()
    save([HUNTER, RANGER]); expect(kept()).toEqual([['142', IN, [17]], ['149', IN, [17]]]); both()
  })
  it.each([[[HUNTER, RANGER]], [[RANGER, HUNTER]]])('over 15 to 17 Jul, listed %j: one line in 142 for all three days, 149 its two', men => {
    world(men, 15, 17); save([HUNTER])
    expect(kept()).toEqual([['142', OUT, [15, 16, 17]], ['149', OUT, [16, 17]]]); both()
  })
  it('moved from the 15th to the 16th as he is put in: told of the 16th in both', () => {
    world([HUNTER], 15, 15); save([HUNTER, RANGER], { start: D(16), end: D(16) })
    expect(kept(/ · added$/)).toEqual([['142', IN, [16]], ['149', IN, [16]]])
  })
  it('taken out as it moves from 16 and 17 to 20 and 21 Jul: told of the days he had', () => {
    world([HUNTER, RANGER], 16, 17); save([HUNTER], { start: D(20), end: D(21) })
    expect(kept(/ · taken out$/)).toEqual([['142', OUT, [16, 17]], ['149', OUT, [16, 17]]])
  })
  it('taken out as its hours, title and remark change: 149 hears he is out, by the name it had, and no more', () => {
    world([HUNTER, RANGER], 17, 17); save([HUNTER], { title: 'Board', remarks: 'Private', allday: false, sTime: '10:00', eTime: '11:00' })
    expect(all().filter(r => r.u === 'u149').map(r => r.lbl)).toEqual(['Ranger · Sync 17 Jul · taken out'])
    expect(kept().filter(r => r[0] === '142').map(r => r[1]).sort()).toEqual([OUT, `${HUNTER} remarks`, `${HUNTER} times`, `${HUNTER} title`].sort())
  })
  it('in 142 the line opens the meeting; in 149, which has no day of it left, it opens nothing', () => {
    world([HUNTER, RANGER], 17, 17); save([HUNTER])
    const tap = (u: string) => { elogFlush(); enterSquadron(u); elogLoad(); return jumpOf(linesFor([D(17)]).find(l => / · taken out$/.test(l.rows[0]!.lbl))!, weekDates('13/07/2026'), D(17))?.di ?? null }
    expect([tap('u142'), tap('u149')]).toEqual([4, null])
  })
})

/* (24 Dec 26: one of his own squadron who stayed silenced the meeting's squadron too. The meeting's own squadron on a day is that of the first
   named of those who stay) */
describe('one of the leaver’s own squadron stays in it: the meeting’s own squadron still hears', () => {
  it('142’s Hunter, 149’s Osprey and Ranger, 149’s that day: Ranger out, and put back in, told in both', () => {
    world([HUNTER, OSPREY, RANGER], 17, 17)
    save([HUNTER, OSPREY]); expect(kept()).toEqual([['142', OUT, [17]], ['149', OUT, [17]]]); both(); wipe()
    save([HUNTER, OSPREY, RANGER]); expect(kept()).toEqual([['142', IN, [17]], ['149', IN, [17]]]); both()
  })
  it('over 15 to 17 Jul: on the 15th he is 142’s, as the meeting is; on the 16th and 17th both hear', () => {
    world([HUNTER, OSPREY, RANGER], 15, 17); save([HUNTER, OSPREY])
    expect(kept()).toEqual([['142', OUT, [15, 16, 17]], ['149', OUT, [16, 17]]]); both()
  })
  it('Osprey named first, so the meeting is 149’s: Ranger out is 149’s news alone; Saber, 142’s, out is told in both, though Hunter stays', () => {
    world([OSPREY, HUNTER, RANGER, 'stiff'], 17, 17)
    save([OSPREY, HUNTER, 'stiff']); expect(kept()).toEqual([['149', OUT, [17]]]); both(); wipe()
    save([OSPREY, HUNTER]); expect(kept()).toEqual([['142', 'stiff taken out', [17]], ['149', 'stiff taken out', [17]]]); both()
  })
  it('three squadrons, and one of his own stays: the first named’s and his, never the third’s', () => {
    world([PID.mako, HUNTER, OSPREY, RANGER], 17, 17); save([PID.mako, HUNTER, OSPREY])
    expect(kept()).toEqual([['149', OUT, [17]], ['150', OUT, [17]]]); both()
  })
  it('three squadrons, and nobody of his stays: every squadron of those who do, as before', () => {
    world([PID.mako, HUNTER, RANGER], 17, 17); save([PID.mako, HUNTER])
    expect(kept()).toEqual([['142', OUT, [17]], ['149', OUT, [17]], ['150', OUT, [17]]])
  })
  it('Ranger takes himself out, 149’s by now and with no rights in 142: told in both, his Undo and Redo too', () => {
    world([HUNTER, OSPREY, RANGER], 20, 20, {}, 'ranger'); pastMidnight(); save([HUNTER, OSPREY])
    expect(kept()).toEqual([['142', OUT, [20]], ['149', OUT, [20]]]); both()
  })
})

describe('no more than he chose', () => {
  it('Saber out of a meeting of 142’s that also names 149’s Osprey: 142’s own man, told in 142 alone', () => {
    world([HUNTER, 'stiff', OSPREY], 17, 17); save([HUNTER, OSPREY])
    expect(kept()).toEqual([['142', 'stiff taken out', [17]]])
  })
  it('the meeting moved wholly off 142’s days as Ranger is taken out: 142 hears its days changed, and nothing of him (D4432)', () => {
    /* (Hunter goes to 150 from the 18th: on the 17th the meeting is 142’s by him, on the 20th it is not) */
    world([HUNTER, RANGER], 17, 17); on(17); signInAs('saber'); expect(moveMan(HUNTER, third.u150)).toMatchObject({ ok: true }); wipe()
    save([HUNTER], { start: D(20), end: D(20) })
    expect(kept(/ · taken out$/)).toEqual([['149', OUT, [17]]])
    expect(kept(/ · dates$/).map(r => [r[0], r[2]])).toEqual([['142', [17]], ['150', [20]]])
  })
  it('one man replaced by one other: a hand-over, told as ever, and no line that anyone left', () => {
    world([RANGER], 17, 17); save([HUNTER])
    expect(kept()).toEqual([['142', `${HUNTER} whose`, [17]], ['149', `${RANGER} whose`, [17]]])
  })
  it('two replaced by two others: nobody stays, so each is told in the squadron that is theirs, and in no other', () => {
    world([HUNTER, 'stiff'], 17, 17); save([OSPREY, RANGER])
    expect(kept(/ · (added|taken out)$/)).toEqual([['142', `${HUNTER} taken out`, [17]], ['142', 'stiff taken out', [17]], ['149', `${RANGER} added`, [17]], ['149', `${OSPREY} added`, [17]]])
  })
  it('ALL AVAIL put in beside Hunter: 142’s own, told there alone', () => {
    world([HUNTER], 17, 17); save([HUNTER, ALL])
    expect(kept()).toEqual([['142', `${ALL} added`, [17]]])
  })
})

describe('whose meeting it is', () => {
  it('ALL AVAIL’s, 142’s, with Ranger in it: Ranger out is told in both', () => {
    world([ALL, RANGER], 17, 17); save([ALL])
    expect(kept()).toEqual([['142', OUT, [17]], ['149', OUT, [17]]])
  })
  it('Hunter’s, who goes to 150 from the 16th: over 15 to 17 Jul, Ranger, still 142’s, out: 142 all three days, 150 the two that are Hunter’s there', () => {
    world([HUNTER, RANGER], 15, 17, {}, 'saber', false); signInAs('saber'); expect(moveMan(HUNTER, third.u150)).toMatchObject({ ok: true }); wipe(); save([HUNTER])
    expect(kept()).toEqual([['142', OUT, [15, 16, 17]], ['150', OUT, [16, 17]]])
  })
  it('a leave of two, Ranger out: 142, whose Hunter goes on with it, on all its days', () => {
    world([HUNTER, RANGER], 15, 17, { type: 'LL', title: '' }); save([HUNTER])
    expect(kept()).toEqual([['142', OUT, [15, 16, 17]], ['149', OUT, [16, 17]]])
  })
})

/* (a permission: the man himself may write nothing in the squadron he has left, or never was of) */
describe('he takes himself out', () => {
  it('Ranger, the day before he moves, a meeting of 15 to 17 Jul', () => {
    world([HUNTER, RANGER], 15, 17, {}, 'ranger'); save([HUNTER])
    expect(kept()).toEqual([['142', OUT, [15, 16, 17]], ['149', OUT, [16, 17]]]); both()
  })
  it('Ranger, once he is 149’s, a meeting of the 20th: his Undo and his Redo too', () => {
    world([HUNTER, RANGER], 20, 20, {}, 'ranger'); pastMidnight(); save([HUNTER])
    expect(kept()).toEqual([['142', OUT, [20]], ['149', OUT, [20]]]); both()
  })
  it('Ranger before midnight, his Undo after it', () => {
    world([HUNTER, RANGER], 15, 17, {}, 'ranger'); save([HUNTER]); pastMidnight()
    expect(globalUndo().ok).toBe(true)
    expect(kept(/^Undo/)).toEqual([['142', 'undo', [15, 16, 17]], ['149', 'undo', [16, 17]]])
  })
  it('Osprey, 149’s all along, out of a meeting they share with Hunter', () => {
    world([HUNTER, OSPREY], 17, 17, {}, 'osprey', false); save([HUNTER])
    expect(kept()).toEqual([['142', `${OSPREY} taken out`, [17]], ['149', `${OSPREY} taken out`, [17]]]); both()
  })
  /* (from TODAY on: a day past is told in no squadron he has no rights in, D2194) */
  it.each([[16, [17]], [14, [17]]])('Ranger, on the 17th, out of a meeting of the %ith to the 17th: 142 hears of that day, 149 of its own', (from, days) => {
    world([HUNTER, RANGER], from, 17, {}, 'ranger'); on(17); signInAs('ranger'); wipe(); save([HUNTER])
    expect(kept().filter(r => r[0] === '142')).toEqual([['142', OUT, days]])
    expect(kept().filter(r => r[0] === '149')).toEqual([['149', OUT, [16, 17]]])
  })
})
