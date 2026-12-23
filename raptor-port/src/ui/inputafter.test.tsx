// @vitest-environment jsdom
/* THE SAVE IS THE JUDGE (23 Dec 26, the sixth redesign of the open window). The window says before a save where the input will stand,
   which days and hours it will have, which of its OIL answers will stand and whether anything changes at all — from bodies
   that are not the save (ui/inputedit.tsx inputAfter and draftSaved; ui/inputparts.ts changedParts). Four rounds of fixes
   each found one such answer that had fallen behind the save. So every answer is held to the save itself here: both of the
   window's saves are run, for a scheduler and for a member, and what they left is compared with what was said before them.
   · THE KINDS ARE THE APP'S OWN LIST (INPUT_TYPES), never one written here: a new kind is judged the day it is added.
   · A PART OF THE WINDOW WITH NO LINE IN `REAL` FAILS THE FILE (ui/inputparts.ts PARTS).
   Every pair of kinds is run once, its place and its "Goes to" taken in turn rather than each with each, to keep it quick. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PID, signInAs, withThird } from '../test-support/msq-world'
import { guardTeardown } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUT_TYPES, INPUTS, idsOf, isOther, isUpchit, oilAsks, placeOf } from '../engine/inputs'
import { postOut } from '../leavewar/sync'
import { mayMovePlace } from '../state/perms'
import { commitInput, commitInputEdit, draftOf, draftSaved, inputAfter, saveBatchX } from './inputedit'
import { changedParts, PARTS, type PartKey } from './inputparts'

withThird()
const realToast = HOOKS.toast
let said: string[] = []
beforeEach(() => { HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any })
afterEach(async () => { HOOKS.toast = realToast; await guardTeardown() })
const HEX = 'rocky', ACE = 'dj', SABER = 'nick', PH = 'allavail', SAT = '2026-07-18', SUN = '2026-07-19'
const SANS = 'SANS Availability'
/* (the schedule's own landing mark 'g' is never set by a save: the week on screen writes it after one) */
const STANDS: { acc?: string; held?: boolean }[] = [{}, { acc: 'u' }, { acc: 'r' }, { acc: 'u', held: true }, { held: true }]
const GOES = [undefined, 'g', 'u'] as const
const row = () => INPUTS[0] as any

/* the window's two saves: of one man (ui/InputWindow.tsx saveNow) and of several */
type Door = (rec: any, draft: any, people: string[]) => boolean
const ONE: Door = (rec, draft, people) => saveBatchX(() => commitInputEdit(rec, { ...draft, person: people[0] })).ok
const SEVERAL: Door = (rec, draft, people) => commitInput(rec, draft, people)
const DOORS: [string, Door][] = [['the one-person window’s', ONE], ['the several-person window’s', SEVERAL]]

/* what of a record the window speaks of before a save. WHERE IT STANDS, not the raw mark: a duty landed on the loaded week's
   programme is marked by the schedule after the save, and stands where one with no mark stands */
const told = (x: any) => ({
  type: x.type, people: idsOf(x).map(String), date: x.date, endDate: x.endDate ?? null, allday: !!x.allday, s: x.s ?? null, e: x.e ?? null,
  place: placeOf(x), under: x.acc === 'u', rejected: x.acc === 'r', od: x.odGround ? 1 : 0, oil: x.oil && Object.keys(x.oil).length ? x.oil : null,
})
/* the record without the stamps any save moves, and without the schedule's own landing mark */
const body = (x: any) => { const { mod: _m, modBy: _b, modAt: _a, acc, ...rest } = x; return JSON.stringify({ ...rest, acc: acc === 'g' ? undefined : acc }) }
function make(people: string[], type: string, st: { acc?: string; held?: boolean } = {}, x: any = {}): boolean {
  INPUTS.length = 0
  if (!commitInput(null, { ...draftOf({ person: people[0], type, date: 'Jul 18', endDate: 'Jul 19', yr: 2026, allday: true, remarks: '', sans: { f: true } }), ...x }, people)) return false
  const r = row()
  if (st.acc) r.acc = st.acc; else delete r.acc
  if (st.held) r.schedPlaced = true; else delete r.schedPlaced
  if (oilAsks(type)) r.oil = { [SAT]: 1, [SUN]: 0 }                   // (a leave, a medical or a Personal is never asked: D804)
  return true
}
type Tally = { ran: number; wrong: string[]; kinds: Set<string> }
const tally = (): Tally => ({ ran: 0, wrong: [], kinds: new Set() })
/* one save, judged: what was said of it before, and "it changes something" against what it changed */
function judge(t: Tally, what: string, draft: any, people: string[], door: Door): void {
  const rec = row()
  const changed: string[] = changedParts(draftSaved(rec, draft, people).draft, draftOf(rec))
  if ([...people].sort().join() !== idsOf(rec).map(String).sort().join()) changed.push('people')
  const before = told(changed.length ? inputAfter(rec, draft, people) : rec), was = body(rec), whole = JSON.stringify(rec)
  if (!door(rec, draft, people)) return                               // refused: the save says why, and nothing was promised
  t.ran++; t.kinds.add(draft.type)
  const after = told(row())
  if (JSON.stringify(after) !== JSON.stringify(before)) t.wrong.push(`${what}: said ${JSON.stringify(before)}, saved ${JSON.stringify(after)}`)
  if (changed.length && body(row()) === was) t.wrong.push(`${what}: called changed (${changed}), and nothing changed but its stamps`)
  /* (the window closes without a save where nothing is changed; the several-person save is asked it all the same) */
  if (!changed.length && door === SEVERAL && JSON.stringify(row()) !== whole) t.wrong.push(`${what}: called unchanged, and the save wrote`)
}
const judged = (t: Tally, least: number) => {
  expect(t.wrong.slice(0, 8), `${t.wrong.length} of ${t.ran} saves differ`).toEqual([])
  expect(t.ran, 'the saves that went through').toBeGreaterThanOrEqual(least)
}

describe.each([['a scheduler', 'saber', () => HEX], ['the member whose input it is', 'ranger', () => PID.ranger]])('%s saves', (_n, reader, whose) => {
  const enter = () => { signInAs('saber'); expect(postOut(whose(), '2026-07-01', 'sans')).toBe(true); signInAs(reader as any) }
  it('every kind made every other, and re-timed: the input is left as it was said it would be', () => {
    enter()
    const t = tally(), who = whose()
    INPUT_TYPES.forEach((k0: string, i: number) => INPUT_TYPES.forEach((k1: string, j: number) => {
      const st = STANDS[(i + j) % STANDS.length]!
      if (!make([who], k0, st)) return
      const goes = isOther(k0) || isOther(k1) ? GOES[(i + 2 * j) % GOES.length] : undefined
      const draft = { ...draftOf(row()), type: k1, ...(goes ? { goes } : {}), ...(k0 === k1 ? { allday: false, sTime: '09:00', eTime: '10:00' } : {}) }
      judge(t, `${k0} ${JSON.stringify(st)} → ${k1} goes ${goes}`, draft, [who], DOORS[j % 2]![1])
    }))
    judged(t, 100)
    /* (an upchit is filed only against a medical it closes, which this input is not) */
    expect(INPUT_TYPES.filter((k: string) => !t.kinds.has(k) && !isUpchit(k)), 'a kind no save here ever left').toEqual([])
  }, 120_000)                                                          // (every kind by every kind: some hundreds of saves)
  it('an Other in every place, with every "Goes to"', () => {
    enter()
    const t = tally(), who = whose(), other = INPUT_TYPES.find((k: string) => isOther(k))!
    for (const k0 of [other, 'Duty', 'CSE']) for (const st of STANDS) for (const goes of GOES) for (const [dn, door] of DOORS) {
      if (!make([who], k0, st)) continue
      /* (a member's "Goes to" cannot be pressed once a scheduler has placed the input — D1388: ui/InputWindow.tsx goesLocked) */
      if (goes && !mayMovePlace(row())) continue
      judge(t, `${k0} ${JSON.stringify(st)} → ${other} goes ${goes}, ${dn}`, { ...draftOf(row()), type: other, ...(goes ? { goes } : {}) }, [who], door)
    }
    judged(t, 40)
  })
  it('a draft whose boxes differ and whose save would not is no change, and that save writes nothing', () => {
    enter()
    const who = whose()
    const noise: ((d: any) => any)[] = [
      d => ({ ...d, sTime: '08:00', eTime: '09:30' }), d => ({ ...d, half: 'AM' }), d => ({ ...d, title: `  ${d.type}  ` }),
      d => ({ ...d, to: '   ' }), d => ({ ...d, remarks: (d.remarks || '') + '  ' }), d => ({ ...d, sans: { ...d.sans, o: false } }),
    ]
    let ran = 0
    INPUT_TYPES.forEach((k: string) => {
      if (!make([who], k)) return
      const rec = row(), was = JSON.stringify(rec), draft = noise.reduce((d, f) => f(d), draftOf(rec) as any)
      expect([k, changedParts(draft, draftOf(rec))]).toEqual([k, []])
      expect(commitInput(rec, draft, [who]), k).toBe(true)
      expect(JSON.stringify(row()), k).toBe(was)
      ran++
    })
    expect(ran).toBeGreaterThan(10)
  })
})

describe('who is in it, and its dates (a scheduler)', () => {
  const WHO: [string, string[], string[]][] = [
    ['a man added', [HEX], [HEX, ACE]], ['a man taken out', [HEX, ACE], [HEX]], ['the first man taken out', [HEX, ACE], [ACE]],
    ['handed over', [HEX], [ACE]], ['both replaced', [HEX, ACE], [SABER]], ['ALL AVAIL joins', [HEX], [HEX, PH]],
    ['ALL AVAIL alone', [HEX], [PH]], ['ALL AVAIL taken out', [HEX, PH], [HEX]],
  ]
  const DATES: ((d: any) => any)[] = [
    d => d, d => ({ ...d, start: SUN, end: '' }), d => ({ ...d, end: '2026-07-20' }), d => ({ ...d, allday: false, sTime: '09:00', eTime: '10:00' }),
  ]
  it('as it was said, for every kind', () => {
    signInAs('saber')
    const t = tally(), seen = new Set<string>()
    INPUT_TYPES.forEach((k: string, i: number) => WHO.forEach(([wn, had, want], j) => {
      const st = STANDS[(i + j) % 3]!, ph = had.concat(want).includes(PH), f = (i * 3 + j) % DATES.length
      if (!make(had, k, st, ph ? { end: '' } : {})) return              // (ALL AVAIL's inputs are of one day)
      const ran = t.ran
      judge(t, `${k} ${JSON.stringify(st)} ${wn}, dates ${f}`, (ph && f !== 3 ? DATES[0]! : DATES[f]!)(draftOf(row())), want, SEVERAL)
      if (t.ran > ran) seen.add(wn)
    }))
    judged(t, 60)
    expect(WHO.map(w => w[0]).filter(w => !seen.has(w)), 'a change of people no save here made').toEqual([])
  }, 60_000)                                                           // (14 s on GitHub, 23.5 s on a slow machine of its: over the usual 20, 23 Dec 26)
  it('handed over in the one-person window, to a man and to ALL AVAIL', () => {
    signInAs('saber')
    const t = tally()
    for (const k of ['Duty', 'Meeting', 'CSE', 'Other']) for (const st of STANDS.slice(0, 3)) for (const to of [ACE, PH]) {
      if (make([HEX], k, st, { end: '' })) judge(t, `${k} ${JSON.stringify(st)} → ${to}`, draftOf(row()), [to], ONE)
    }
    judged(t, 12)
  })
  it.each(DOORS)('one man’s SANS run cut to his date: the days said are the days saved, by %s save', (_n, door) => {
    signInAs('saber'); expect(postOut(HEX, '2026-07-17', 'sans')).toBe(true)
    const t = tally()
    expect(make([HEX], SANS)).toBe(true)
    judge(t, 'stretched both ways, over a day he is not SANS', { ...draftOf(row()), start: '2026-07-15', end: '2026-07-20' }, [HEX], door)
    judged(t, 1)
    expect([row().date, row().endDate]).toEqual(['Jul 17', 'Jul 20'])
  })
  it('…and cut back to the very days it has: no change, though his boxes differ', () => {
    signInAs('saber'); expect(postOut(HEX, '2026-07-18', 'sans')).toBe(true)
    expect(make([HEX], SANS)).toBe(true)
    const saved = draftOf(row()), draft = { ...saved, start: '2026-07-16' }
    const { draft: d, note } = draftSaved(row(), draft, [HEX])
    expect([changedParts(draft, saved), changedParts(d, saved), note]).toEqual([['start'], [], expect.stringContaining('left out because Hex is SANS from Sat 18 Jul')])
  })
})

/* EVERY PART OF THE WINDOW: a real change of it is seen as that one change and is written; and put back to its default from a
   saved hand choice, the same. `kind`: a kind that draws its box; `hand`: the value set by hand; the default is the
   record's own as it was filed */
const REAL: Record<PartKey, { kind: string; hand: any; file?: any }> = {
  person: { kind: 'Duty', hand: { person: ACE } },
  type: { kind: 'Duty', hand: { type: 'Meeting' } },
  title: { kind: 'Duty', hand: { title: 'New name' } },
  to: { kind: 'Attach', hand: { to: 'Base' } },
  goes: { kind: 'Other', hand: { goes: 'u' } },
  sans: { kind: SANS, hand: { sans: { f: true, o: true } } },
  hours: { kind: 'Duty', hand: { allday: false, sTime: '09:00', eTime: '10:00' } },
  docs: { kind: 'Duty', hand: { docIds: ['doc-1'] } },
  remarks: { kind: 'Duty', hand: { remarks: 'kit' } },
  till: { kind: 'Duty', hand: { till: false } },
  start: { kind: 'Duty', hand: { start: '2026-07-17' } },
  end: { kind: 'Duty', hand: { end: '2026-07-21' }, file: { end: '' } },
}
describe('every part of the window', () => {
  it('has its line here', () => { expect(Object.keys(REAL).sort()).toEqual(PARTS.map(p => p.k).sort()) })
  it.each(PARTS.flatMap(p => DOORS.map(([n, door]) => [p.k, n, door] as const)))('%s: set by hand, then put back to its default, each seen and written by %s save', (k, _n, door) => {
    signInAs('saber'); expect(postOut(HEX, '2026-07-01', 'sans')).toBe(true)
    const { kind, hand, file } = REAL[k]
    expect(make([HEX], kind, {}, file)).toBe(true)
    const first: any = draftOf(row()), keys = PARTS.find(p => p.k === k)!.keys
    const back = Object.fromEntries(keys.map(x => [x, first[x]]))        // a till-date tick at its default is `undefined`, stated
    for (const [step, change] of [['set', hand], ['put back', back]] as const) {
      const rec = row(), was = body(rec), draft: any = { ...draftOf(rec), ...change }
      expect([step, changedParts(draft, draftOf(rec))]).toEqual([step, [k]])
      expect([step, door(rec, draft, [String(draft.person)])]).toEqual([step, true])
      expect(body(row()), `${step}: written`).not.toBe(was)
      const now: any = draftOf(row())
      expect([step, changedParts({ ...now, ...change }, now)], 'what was asked for is what it now has').toEqual([step, []])
    }
  })
})
