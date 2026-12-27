// @vitest-environment jsdom
/* history-lot.test.ts's second half: PRESSES DRAWN BY LOT, BY WHOEVER MAY PRESS THEM, on whichever page he may open, of men moving
   between three squadrons, their moves saved before the lines, among them, and put off or taken back after (the seven blind reads of
   24 Dec 26: every test had saved the move first). Every fault of 23 and 24 Dec 26 but one needed somebody other than 142's admin on
   142's page. What the
   history should read is said by the standing check alone (testing/history-rule.ts); each thing it finds is named with its world,
   the man and the press. */
import { expect, it } from 'vitest'
import { moveMan, pastMidnight, signInAs, third, withThird, type Who } from '../test-support/msq-world'
import { elogFlush } from '../engine/editlog'
import { store as kv } from '../engine/hooks'
import { INPUTS, holds, idsOf } from '../engine/inputs'
import { homeUnitOf } from '../engine/roster'
import { UNIT } from '../engine/unitview'
import { LEAVE_TYPES, type Portion } from '../leavewar/engine/codes'
import { clearCells, movableRecords, moveRecords, openDates, placeApproved, recordsAt, setBidStates, setCell, setRequestWords } from '../leavewar/state/store'
import { postOut, undoPostOut } from '../leavewar/sync'
import { takeFinds } from '../testing/history-rule'
import { commitInput, draftOf, setInpField } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { enterSquadron, writeInputs } from './store'

withThird()
const RANGER = 'bane', HUNTER = 'prowler', OSPREY = 'osp9'
const D = (n: number) => `2026-07-${n}`
const HALF: Record<Portion, (code: string) => string> = { full: c => c, am: c => `*${c}`, pm: c => `${c}*` }
/* who may press, and the pages they may open */
const ACTORS: ReadonlyArray<[Who, readonly string[]]> = [['saber', ['u142', 'u149']], ['hunter', ['u142', 'u149']], ['kestrel', ['u149']], ['ranger', ['u142']], ['osprey', ['u149']]]
/* each kind of press that changed something: by whom, and how often */
const DONE = new Map<string, Who[]>()
let KINDS: string[] = []

it.each(Array.from({ length: 16 }, (_, i) => i + 1))('presses by whoever may, world %i', seed => {
  let s = seed * 7919
  const n = (k: number) => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor((s / 2147483648) * k) }
  const pick = <T,>(xs: readonly T[]): T => xs[n(xs.length)]!
  for (const [who, u] of [['saber', 'u142'], ['kestrel', 'u149']] as const) { signInAs(who); enterSquadron(u); openDates(D(13), D(31)) }
  signInAs('saber')
  /* Ranger goes to 149, Osprey to 150, Hunter to 150, by the world */
  if (seed % 2) expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true })
  if (seed % 3) expect(moveMan(OSPREY, third.u150)).toMatchObject({ ok: true })
  if (seed % 4 === 1) expect(moveMan(HUNTER, third.u150)).toMatchObject({ ok: true })
  const day = () => 13 + n(8), words = () => pick(['', 'Trip', 'Private', 'Dentist']), files = () => pick([[], ['a'], ['b']])
  const code = () => HALF[pick(Object.keys(HALF) as Portion[])](pick(LEAVE_TYPES).type)
  let man = RANGER, made = 0
  const cells = () => { const a = day(); return Array.from({ length: 1 + n(3) }, (_, i) => ({ personId: man, date: D(a + i) })) }
  const mine = () => INPUTS.filter(x => holds(x, man) && x.yr === 2026 && /^Jul/.test(String(x.date))) as any[]
  const save = (r: any, change: object, men?: string[]) => !!r && commitInput(r, { ...draftOf(r), ...change }, men ?? idsOf(r).map(String))
  const add = (men: string[], more: object) => writeInputs(() => { INPUTS.push({ iid: `who${seed}.${++made}`, people: men.map(p => ({ p })), date: `Jul ${day()}`, yr: 2026, allday: true, type: pick(['LL', 'OL', 'CCL', 'Meeting', 'Event']), remarks: words(), ...more } as any) })
  const bids = () => Array.from({ length: 12 }, (_, i) => D(13 + i)).flatMap(date => recordsAt(man, date).filter(r => r.kind === 'request').map(r => ({ date, id: r.id })))
  /* (a day he has bid for, half the time) */
  const aBid = () => { const c = pick(bids()); return c && n(2) ? [{ personId: man, date: c.date }] : cells() }
  const part = () => pick([{}, { allday: false, half: 'am', s: 0, e: 720 }, { allday: false, half: 'pm', s: 721, e: 1439 }, { allday: false, s: 480, e: 540 }, { allday: false, s: 600, e: 660 }])
  const press: Record<string, () => unknown> = {
    bid: () => cells().map(c => setCell(man, c.date, code(), { remarks: words(), docIds: files() })).some(Boolean),
    retype: () => { const c = pick(bids()); return !!c && setCell(man, c.date, code()) },
    unbid: () => { const c = pick(bids()); return !!c && setCell(man, c.date, '') },
    reword: () => { const c = pick(bids()); return !!c && setRequestWords(man, c.date, c.id, { remarks: words() }) },
    own: () => add([man], { ...part(), ...(n(2) ? { endDate: 'Jul 21' } : {}) }),
    shared: () => add(pick([[RANGER, HUNTER], [HUNTER, RANGER], [OSPREY, RANGER], [OSPREY, HUNTER]]), { endDate: 'Jul 21' }),
    'own part': () => { const r = pick(mine().filter(x => idsOf(x).length > 1)); return !!r && setInpField(r, 'rmks', words(), man) },
    leave: () => { const r = pick(mine().filter(x => idsOf(x).length > 1)); return save(r, {}, r ? idsOf(r).map(String).filter((p: string) => p !== man) : []) },
    'cut, more': () => save(pick(mine()), { end: D(15), ...pick([{ type: 'OL' }, { type: 'ATT C' }, { remarks: 'Private' }, { allday: false, half: '', sTime: '10:00', eTime: '12:00' }, { title: 'Secret' }]) }),
    'on, more': () => { const a = 16 + n(5); return save(pick(mine()), { start: D(a), end: D(a + n(2)), ...pick([{ type: 'OL' }, { type: 'ATT C' }, { type: 'Meeting' }, { title: 'Secret' }]) }) },
    dates: () => { const a = day(); return save(pick(mine()), { start: D(a), end: D(a + n(4)) }) },
    title: () => save(pick(mine()), { title: words(), remarks: words() }),
    'hand over': () => { const r = pick(mine().filter(x => idsOf(x).length === 1)); return save(r, pick([{}, { type: 'OL' }, { title: 'Secret' }]), [pick([RANGER, HUNTER, OSPREY])]) },
    delete: () => { const r = pick(mine()); return !!r && writeInputs(() => { INPUTS.splice(INPUTS.indexOf(r), 1) }) },
    place: () => placeApproved(cells(), code(), { remarks: words(), docIds: files() }).approved > 0,
    decide: () => setBidStates(aBid(), pick(['pending', 'refused', 'approved'] as const)).decided > 0,
    move: () => moveRecords(movableRecords(aBid()), pick([1, 2, -1])) === 'moved',
    clear: () => clearCells(aBid()),
    post: () => postOut(man, D(17 + n(8)), pick(['overseas', 'delete', 'none'] as const)),
    unpost: () => undoPostOut(man),
    /* (to another squadron, or back to the one he was in: a move that has not begun is put off so) */
    'post to a squadron': () => moveMan(man, pick(['u142', 'u149', third.u150])).ok,
  }
  const SHAPES = KINDS = Object.keys(press), found: string[] = []
  const state = () => JSON.stringify([INPUTS, kv.keys('elog:').length, [RANGER, HUNTER, OSPREY].flatMap(p => Array.from({ length: 14 }, (_, i) => [homeUnitOf(p, D(13 + i)), recordsAt(p, D(13 + i))]))])
  for (let i = 0; i < 150; i++) {
    const [who, pages] = pick(ACTORS), page = pick(pages)
    signInAs(who); if (UNIT !== page) enterSquadron(page)
    man = who === 'ranger' ? RANGER : who === 'osprey' ? OSPREY : pick([RANGER, HUNTER, OSPREY])
    const shape = pick(SHAPES), before = state()
    press[shape]!(); elogFlush()
    const did = state() !== before
    /* (from here the first moves count: what was pressed the day before is undone the day after) */
    if (i === 90) pastMidnight()
    if (did) {
      DONE.set(shape, [...(DONE.get(shape) ?? []), who])
      if (i === 90 || (n(3) === 0 && !/post/.test(shape))) for (const f of [globalUndo, globalRedo]) { f(); elogFlush() }
    }
    for (const f of takeFinds()) found.push(`${who} on ${page}, press ${i}, ${shape}: ${f}`)
  }
  expect(found, found.join('\n')).toEqual([])
}, 60_000)
it('every kind of press did something, at least twice, by at least two different people', () => {
  expect(KINDS.length).toBeGreaterThan(15)
  expect(KINDS.filter(k => (DONE.get(k)?.length ?? 0) < 2 || new Set(DONE.get(k)).size < 2).map(k => `${k}: ${DONE.get(k) ?? 'never'}`).join('; ')).toBe('')
})
