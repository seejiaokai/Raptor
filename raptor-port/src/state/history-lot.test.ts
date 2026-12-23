// @vitest-environment jsdom
/* PRESSES NOBODY CHOSE, IN WORLDS NOBODY CHOSE (D263, D2243, D3461; round 15, 23 Dec 26). Four mends of the change history
   passed every press somebody had thought of. Here the lot draws them, from the shapes that once escaped as well: two leaves
   of one day with set hours either side of noon; a bid re-typed and re-halved; one man's part of a shared input; an input
   handed over, and handed over as its hours change; ALL AVAIL alone or beside men; a press on days that lie in two squadrons. Nothing is said here of what the history should read: after every
   press, Undo and Redo the standing rule (testing/history-rule.ts) works that out from the saved records and holds it: true,
   whole, once, in the right squadron, under the right man, with a tap that goes where the line says. This file only sees to
   it that every shape was really pressed. */
import { expect, it } from 'vitest'
import { moveMan, signInAs, useMsqWorld } from '../test-support/msq-world'
import { ELOG, elogFlush } from '../engine/editlog'
import { INPUT_META, INPUTS, holds, idsOf } from '../engine/inputs'
import { LEAVE_TYPES, type Portion } from '../leavewar/engine/codes'
import type { RequestState } from '../leavewar/engine/dayview'
import { clearCells, movableRecords, moveRecords, placeApproved, setBidStates, setCell, setRequestWords, recordsAt } from '../leavewar/state/store'
import { commitInput, draftOf, setInpField } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { enterSquadron, writeInputs } from './store'

useMsqWorld()
const RANGER = 'bane', HUNTER = 'prowler', ALL = 'allavail'
const D = (n: number) => `2026-07-${n}`
/* a half as the grid writes it: a new part of a day does not compile until it is given here, nor a new state of a bid */
const HALF: Record<Portion, (code: string) => string> = { full: c => c, am: c => `*${c}`, pm: c => `${c}*` }
const STATES: Record<RequestState, true> = { pending: true, refused: true }
/* every kind of input the app files but sickness and SANS availability, which are typed in windows of their own */
const KINDS = Object.keys(INPUT_META).filter(k => (INPUT_META as any)[k].grp !== 'medical' && !/^SANS/.test(k))

type Shape = 'crowd' | 'hand over, more' | 'men, more' | 'noon' | 'bid' | 'retype' | 'file' | 'share' | 'own part' | 'hand over' | 'dates' | 'hours' | 'words' | 'kind' | 'men' | 'delete' | 'place' | 'decide' | 'approve' | 'move' | 'clear'
const SHAPES: readonly Shape[] = ['crowd', 'hand over, more', 'men, more', 'noon', 'bid', 'retype', 'file', 'share', 'own part', 'hand over', 'dates', 'hours', 'words', 'kind', 'men', 'delete', 'place', 'decide', 'approve', 'move', 'clear']
const DONE = new Map<Shape, number>()

it.each([1, 2, 3, 4, 5, 6])('eighty presses drawn by lot, world %i', seed => {
  let s = seed * 7919
  const n = (k: number) => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor((s / 2147483648) * k) }
  const pick = <T,>(xs: readonly T[]): T => xs[n(xs.length)]!
  signInAs('saber')
  /* in every other world Ranger is 149's from the 16th, and the presses lie across it */
  const moves = seed % 2 === 0
  if (moves) expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true })
  const FIRST = moves ? 13 : 20, day = () => FIRST + n(7)
  const words = () => pick(['', 'Trip', 'Private', 'Dentist']), files = () => pick([[], [], ['a'], ['b'], ['a', 'b']])
  const cells = () => { const a = day(); return Array.from({ length: 1 + n(3) }, (_, i) => ({ personId: RANGER, date: D(a + i) })) }
  const mine = () => INPUTS.filter(x => (holds(x, RANGER) || holds(x, HUNTER) || holds(x, ALL)) && x.yr === 2026 && /^Jul/.test(String(x.date)) && KINDS.includes(String(x.type))) as any[]
  const save = (r: any, change: object, men?: string[]) => !!r && commitInput(r, { ...draftOf(r), ...change }, men ?? idsOf(r).map(String))
  const more = () => ({ remarks: words(), allday: false, half: '', sTime: pick(['09:00', '10:00']), eTime: '14:00' })
  let made = 0
  const file = (men: string[], more: object) => writeInputs(() => { INPUTS.push({ iid: `lot${seed}.${++made}`, people: men.map(p => ({ p })), date: `Jul ${day()}`, yr: 2026, allday: true, type: pick(KINDS), remarks: words(), ...more } as any) })
  const press: Record<Shape, () => unknown> = {
    noon: () => { const at = `Jul ${day()}`; return writeInputs(() => { for (const [a, b, remarks] of [[600, 840, 'Dentist'], [900, 960, 'Bank']] as const) INPUTS.push({ iid: `lot${seed}.${++made}`, people: [{ p: RANGER }], date: at, yr: 2026, allday: false, s: a, e: b, type: 'LL', remarks, docIds: [remarks], lw: '2026' } as any) }) },
    bid: () => setCell(RANGER, D(day()), HALF[pick(Object.keys(HALF) as Portion[])](pick(LEAVE_TYPES).type), { remarks: words(), docIds: files() }),
    retype: () => { const c = pick(bidDays()); return !!c && setCell(RANGER, c.date, HALF[pick(Object.keys(HALF) as Portion[])](pick(LEAVE_TYPES).type), { docIds: files() }) },
    file: () => { const c = pick(bidDays()); return !!c && setRequestWords(RANGER, c.date, c.id, { docIds: files() }) },
    share: () => file(pick([[RANGER, HUNTER], [HUNTER, RANGER]]), { endDate: undefined }),
    'own part': () => { const r = pick(mine().filter(x => idsOf(x).length > 1)); return !!r && setInpField(r, 'rmks', words(), RANGER) },
    'hand over': () => { const r = pick(mine().filter(x => idsOf(x).length === 1)); return save(r, {}, [holds(r, RANGER) ? HUNTER : RANGER]) },
    'hand over, more': () => { const r = pick(mine().filter(x => idsOf(x).length === 1)); return save(r, more(), [holds(r, RANGER) ? HUNTER : RANGER]) },
    'men, more': () => save(pick(mine()), more(), pick([[RANGER], [HUNTER], [RANGER, HUNTER], [HUNTER, RANGER, ALL], [ALL, RANGER]])),
    crowd: () => file(pick([[ALL], [ALL, RANGER], [RANGER, ALL], [HUNTER, ALL, RANGER], [ALL, HUNTER, RANGER]]), { type: pick(['Meeting', 'Training', 'Duty']) }),
    dates: () => { const a = day(); return save(pick(mine()), { start: D(a), end: D(a + n(3)) }) },
    hours: () => save(pick(mine()), pick([{ allday: true }, { allday: false, half: 'am' }, { allday: false, half: 'pm' }, { allday: false, half: '', sTime: '10:00', eTime: '14:00' }])),
    words: () => save(pick(mine()), { remarks: words() }),
    kind: () => save(pick(mine()), { type: pick(KINDS) }),
    men: () => save(pick(mine()), {}, pick([[RANGER], [HUNTER], [RANGER, HUNTER]])),
    delete: () => { const r = pick(mine()); return !!r && writeInputs(() => { INPUTS.splice(INPUTS.indexOf(r), 1) }) },
    place: () => placeApproved(cells(), HALF[pick(Object.keys(HALF) as Portion[])](pick(LEAVE_TYPES).type), { remarks: words(), docIds: files() }).approved > 0,
    decide: () => setBidStates(cells(), pick(Object.keys(STATES) as RequestState[])).decided > 0,
    approve: () => setBidStates(cells(), 'approved').decided > 0,
    move: () => moveRecords(movableRecords(cells()), pick([1, 2, -1])) === 'moved',
    clear: () => clearCells(cells()),
  }
  const bidDays = () => Array.from({ length: 9 }, (_, i) => D(FIRST + i)).flatMap(date => recordsAt(RANGER, date).filter(r => r.kind === 'request').map(r => ({ date, id: r.id })))
  for (let i = 0; i < 80; i++) {
    const shape = pick(SHAPES), before = store()
    press[shape]()
    elogFlush()
    if (store() === before) continue
    DONE.set(shape, (DONE.get(shape) ?? 0) + 1)
    if (n(4) === 0) for (const f of [globalUndo, globalRedo]) { expect(f().ok, `${shape} ${f.name}`).toBe(true); elogFlush() }
  }
  enterSquadron('u142')
  expect(ELOG.rows.length).toBeGreaterThan(20)
  function store(): string { return JSON.stringify([INPUTS, Array.from({ length: 12 }, (_, i) => recordsAt(RANGER, D(FIRST + i)))]) }
})
it('every shape was pressed, and did something, more than once', () => {
  expect(SHAPES.filter(x => (DONE.get(x) ?? 0) < 2).map(x => [x, DONE.get(x) ?? 0])).toEqual([])
})
