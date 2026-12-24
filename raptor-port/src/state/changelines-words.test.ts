// @vitest-environment jsdom
/* D263: A CHANGED REMARK, TILL DATE OR DOCUMENT IS TOLD ONCE, ON EXACTLY THE DAYS THAT HELD THE OLD ONE, whatever
   the press did to the leave: joined, split, cut, moved, refused back to a bid, replaced. The answer is not written here by
   hand: `heldNow` reads what each half-day says straight from the stored leaves and bids, before and after, and the history
   must say the difference and nothing else (state/changelines.ts wordLines). A line names its days, and its half where the part
   that changed is half a day (his D4419): a morning's and an afternoon's words are two lines, a whole day's one. */
import { afterEach, describe, expect, it } from 'vitest'
import { moveMan, signInAs, useMsqWorld } from '../test-support/msq-world'
import { ELOG, elogClear, elogFlush, elogLoad, rowTouches, type ELogRow } from '../engine/editlog'
import { store } from '../engine/hooks'
import { INPUTS, holds, idsOf, remarksTyped, tillShown } from '../engine/inputs'
import { codeInWords } from '../leavewar/engine/codes'
import { stashDrop } from '../engine/weekstash'
import { leaveInputsAt, rowDocIds } from '../leavewar/sync'
import { changeAbsenceById, clearCells, movableRecords, moveRecords, placeApproved, recordsAt, setBidState, setBidStates, setCell, type ReqWords } from '../leavewar/state/store'
import { pressWithWords, saveWordsAlone, type TypedWords } from '../leavewar/ui/wordskeeper'
import { commitInput, draftOf, setLeaveRemarks } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { enterSquadron, writeInputs } from './store'

useMsqWorld()
const P = 'bane'                                              // Ranger, 142's
const D = (n: number) => `2026-07-${String(n).padStart(2, '0')}`
const WINDOW = Array.from({ length: 19 }, (_, i) => D(13 + i))
const at = (...ns: number[]) => ns.map(n => ({ personId: P, date: D(n) }))
const typed = (t = '', till?: boolean, docs: string[] = []): TypedWords => ({ t, till, docs })
type Words = { remarks: string; 'till date': string; documents: string; files: string; whole?: boolean; bid?: string }
type Held = Map<string, Words>
const words = (r: any): Words => ({
  remarks: remarksTyped(r.remarks, r) || '—', 'till date': tillShown(r) ? 'shown' : 'hidden',
  documents: ((n: number) => (n ? `${n} document${n > 1 ? 's' : ''}` : 'none'))(rowDocIds(r).length), files: [...rowDocIds(r)].sort().join('|'),
})
/* a bid keeps a date typed into its remark ("Home till 30 Jul"), a leave cuts it out: a bid's is read as it is kept, and only
   against another bid's does the date count (D4417) */
const bidWords = (r: any): Words => ({ ...words(r), bid: String(r.remarks ?? '').trim() || '—' })
const said1 = (w: Words, f: typeof FIELDS[number]) => (f === 'remarks' ? w.bid ?? w.remarks : w[f])
const changed = (b: Words, a: Words, f: typeof FIELDS[number]) =>
  (f === 'documents' ? a.files !== b.files : f === 'remarks' && a.bid && b.bid ? a.bid !== b.bid : a[f] !== b[f])
const halvesOfCode = (c: string) => (c.startsWith('*') ? ['am'] : c.endsWith('*') ? ['pm'] : ['am', 'pm'])
const seen = new Set<string>()
/* what every half-day says now: his leave, and (`came`) a bid that was not there before the press */
function heldNow(came = false): Held {
  const out: Held = new Map()
  for (const date of WINDOW) {
    for (const r of leaveInputsAt(P, date)) for (const h of r.allday ? ['am', 'pm'] : [String(r.half)]) out.set(`${r.type}|${date}|${h}`, { ...words(r), whole: !!r.allday })
    for (const r of recordsAt(P, date)) {
      if (r.kind !== 'request' || (came && seen.has(r.id))) continue
      if (!came) { seen.add(r.id); continue }
      const type = r.code.replace(/\*/g, '')
      for (const h of halvesOfCode(r.code)) out.set(`${type}|${date}|${h}`, { ...bidWords({ type, remarks: r.remarks, till: r.till, docIds: r.docIds }), whole: halvesOfCode(r.code).length > 1 })
    }
  }
  return out
}
const FIELDS = ['remarks', 'till date', 'documents'] as const
/* …named with its half unless the day was whole before and is whole after (his D4419); set hours are neither half */
const named = (type: string, h: string, b: { whole?: boolean }, a: { whole?: boolean }) =>
  (b.whole && a.whole) || (h !== 'am' && h !== 'pm') ? type : `${type} (${h.toUpperCase()})`
/* the difference, a row a day: kind, day, what, old, new. `to`: where a Move took the day */
function difference(before: Held, after: Held, to: (day: string) => string = d => d): string[] {
  const out = new Set<string>()
  for (const [k, b] of before) {
    const [type, date, half] = k.split('|') as [string, string, string]
    const a = after.get(`${type}|${to(date)}|${half}`)
    if (!a) continue
    for (const f of FIELDS) if (changed(b, a, f)) out.add([named(type, half, b, a), date, f, said1(b, f), said1(a, f)].join(' | '))
  }
  return [...out].sort()
}
/* A BID'S WORDS ARE TOLD AS A LEAVE'S ARE (its documents D3247, its remark and its tick D4417): what each half-day's bid said
   before the press, against what stands on that half now, bid or leave, of whatever kind. A refused bid replaced by new leave is
   not (D4098): one that is gone counts only where the press approved it (`approves`). A Move changes no words, so it owes a bid
   nothing. */
type Stand = Words & { kind: string; id: string; refused: boolean }
function standing(bidsAlone: boolean): Map<string, Stand> {
  const out = new Map<string, Stand>()
  const put = (date: string, h: string, kind: string, r: any, id: string, refused: boolean, whole: boolean, read = words) => { out.set(`${date}|${h}`, { ...read(r), kind, id, refused, whole }) }
  for (const date of WINDOW) {
    for (const r of recordsAt(P, date)) if (r.kind === 'request') for (const h of halvesOfCode(r.code)) put(date, h, codeInWords(r.code.replace(/\*/g, '')), { type: 'LL', remarks: r.remarks, till: r.till, docIds: r.docIds }, r.id, r.state === 'refused', halvesOfCode(r.code).length > 1, bidWords)
    if (!bidsAlone) for (const r of leaveInputsAt(P, date)) for (const h of r.allday ? ['am', 'pm'] : [String(r.half)]) put(date, h, String(r.type), r, String(r.iid), false, !!r.allday)
  }
  return out
}
const owedToBids = (were: Map<string, Stand>, approves = false): string[] => {
  const now = standing(false)
  return [...were].flatMap(([k, b]) => {
    const a = now.get(k)
    if (!a || (b.refused && a.id !== b.id && !approves)) return []
    return FIELDS.filter(f => changed(b, a, f)).map(f => [named(a.kind, k.slice(11), b, a), k.slice(0, 10), f, said1(b, f), said1(a, f)].join(' | '))
  })
}
const every = (...xs: string[][]) => [...new Set(xs.flat())].sort()
/* the history emptied, the saved lines too: a reload in `check` reads them back */
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
const WORDY = / · (remarks|till date|documents)$/
const lines = (): ELogRow[] => { elogFlush(); return ELOG.rows.filter(r => !r.rv && WORDY.test(r.lbl)) }
/* …and what the history says, the same way: each line on each day it is found on, by the reader's own rule */
const told = (rows: readonly ELogRow[] = lines()): string[] => rows.flatMap(r => {
  const f = WORDY.exec(r.lbl)![1]!
  expect(r.sub).toBe(P)
  const kind = /^(?:Leave War · )?Ranger(?:, [^·]+)? · (.+?) \d+ Jul/.exec(r.lbl)?.[1] ?? r.itype
  return WINDOW.filter(d => rowTouches(r, d)).map(d => [kind, d, f, r.from, r.to].join(' | '))
}).sort()
const shape = (r: ELogRow) => [r.lbl, r.from, r.to, r.date, r.end, r.days, r.iid, r.iids, r.u]
const decisions = () => ELOG.rows.filter(r => !r.rv && / (approved on the Leave War|approval taken back|deleted on the Leave War|moved on the Leave War) /.test(r.lbl))

/** run one press and hold its history to what the stored leave says; `n`: how many word lines, where the case fixes it */
function check(press: () => unknown, opt: { to?: (d: string) => string; n?: number; undo?: boolean } = {}): string[] {
  seen.clear()
  const before = heldNow(), bids = opt.to ? new Map<string, Stand>() : standing(true)
  wipe()
  press()
  const want = every(difference(before, heldNow(true), opt.to), owedToBids(bids))
  expect(told()).toEqual(want)
  if (opt.n !== undefined) expect(lines().map(r => `${r.lbl}: ${r.from} → ${r.to}`)).toHaveLength(opt.n)
  /* a line opens something that is there, where anything is */
  for (const r of lines()) if ((r.iids ?? [r.iid]).some(i => INPUTS.some(x => x.iid === i))) expect(INPUTS.some(x => x.iid === r.iid)).toBe(true)
  if (opt.undo === false || !ELOG.rows.length) return want
  /* Undo and Redo write their own line on every day the step told, and touch none of its lines */
  const first = lines().map(shape), days = WINDOW.filter(d => lines().some(r => rowTouches(r, d)))
  for (const [act, rv] of [[globalUndo, 'undo'], [globalRedo, 'redo']] as const) {
    expect(act().ok).toBe(true)
    elogFlush()
    expect(lines().map(shape)).toEqual(first)
    for (const d of days) expect(ELOG.rows.filter(r => r.rv === rv && rowTouches(r, d))).toHaveLength(1)
  }
  /* …and the saved history reads the same after a reload */
  elogLoad()
  expect(lines().map(shape)).toEqual(first)
  return want
}
const place = (days: number[], code: string, w: object = {}) =>
  expect(placeApproved(at(...days), code, w as ReqWords).approved).toBe(days.length)
const decide = (days: number[], to: 'approved' | 'refused' | 'pending', w = typed()) => () => expect(pressWithWords({
  type: 'lw.decide', cells: at(...days), words: w, order: 'words first', putsBack: to !== 'approved',
  act: () => setBidStates(at(...days), to, to === 'approved' && w.till !== undefined ? { till: w.till } : undefined), did: o => o.decided > 0,
}).went).toBe(true)
const del = (days: number[], w = typed()) => () => expect(pressWithWords({
  type: 'lw.edit', cells: at(...days), words: w, order: 'act first', act: () => clearCells(at(...days)), did: o => o.written > 0,
}).went).toBe(true)
const leaves = () => new Set(WINDOW.flatMap(d => leaveInputsAt(P, d).map(r => String(r.iid)))).size
afterEach(() => { stashDrop('20/07/2026'); seen.clear() })

/* ---- joined: 20 and 21 approved, 22 a bid, 23 approved; either side may be missing, or say anything ---- */
describe('an approval that joins', () => {
  const says = [
    { remarks: 'Private' }, { remarks: 'Dentist' }, {}, { remarks: 'Trip', till: false }, { remarks: 'Trip', docIds: ['b', 'a'] },
  ]
  const sides: Array<[string, object | null, object | null]> = []
  for (const b of says) sides.push(['before', b, null])
  for (const a of says) sides.push(['after', null, a])
  for (const b of says) for (const a of says) sides.push(['both', b, a])
  const presses: Array<[string, TypedWords]> = [
    ['a remark', typed('Private')], ['everything', typed('Private', false, ['a'])], ['a file', typed('', undefined, ['a'])],
  ]
  it.each(presses)('%s, over every leave it may join: each old value on its own days', (_what, w) => {
    signInAs('saber')
    for (const [, b, a] of sides) {
      if (b) place([20, 21], 'LL', b)
      if (a) place([23], 'LL', a)
      expect(setCell(P, D(22), 'LL')).toBe(true)
      check(decide([...(b ? [20, 21] : []), 22, ...(a ? [23] : [])], 'approved', w), { undo: w.docs.length > 0 && !!w.t })
      expect(decisions().map(r => r.lbl)).toEqual(['Ranger · LL approved on the Leave War · 22 Jul'])
      clearCells(at(20, 21, 22, 23))
      expect(leaves()).toBe(0)
    }
  })
  it('the leave that stays tells its old words on its own days, not on the days it took in (a1-5)', () => {
    signInAs('saber')
    place([20], 'LL', { remarks: 'Dentist' }); place([22], 'LL', { remarks: 'Trip' })
    setCell(P, D(21), 'LL')
    /* (and the bid its own, on the 21st: D4417) */
    check(decide([20, 21, 22], 'approved', typed('Private')), { n: 3 })
    expect(leaves()).toBe(1)
    expect(lines().map(r => [r.lbl, r.from, r.to]).sort()).toEqual([['Ranger · LL 20 Jul · remarks', 'Dentist', 'Private'], ['Ranger · LL 21 Jul · remarks', '—', 'Private'], ['Ranger · LL 22 Jul · remarks', 'Trip', 'Private']])
  })
  it('the same old words on both sides are one line, the gap between named by its absence', () => {
    signInAs('saber')
    place([20], 'LL', { remarks: 'Trip' }); place([22], 'LL', { remarks: 'Trip' })
    setCell(P, D(21), 'LL')
    /* (the bid between them had no remark: a line of its own, D4417) */
    check(decide([20, 21, 22], 'approved', typed('Private')), { n: 2 })
    expect(lines().find(r => r.from === 'Trip')).toMatchObject({ lbl: 'Ranger · LL 20 Jul, 22 Jul · remarks', runs: [[D(20), D(20)], [D(22), D(22)]] })
  })
  it('the same files in another order are no change of documents', () => {
    signInAs('saber')
    place([20], 'LL', { docIds: ['a', 'b'] }); place([22], 'LL', { docIds: ['b', 'a'] })
    setCell(P, D(21), 'LL', { docIds: ['a', 'b'] })
    check(decide([21], 'approved'), { n: 0 })
    expect(leaves()).toBe(1)
  })
})

/* ---- split: 20 to 22 approved, one part refused, put back or deleted ---- */
describe('a leave split', () => {
  const parts: Array<[string, number[]]> = [['first', [20]], ['middle', [21]], ['last', [22]], ['first two', [20, 21]], ['ends', [20, 22]], ['whole', [20, 21, 22]]]
  const cases = parts.flatMap(([p, days]) => (['refused', 'pending'] as const).flatMap(to => [typed(), typed('Private'), typed('Private', false, ['b'])].map(w => [p, to, w, days] as const)))
  it.each(cases)('the %s %s, typed %o: one line for all three days, or none where nothing was typed', (_p, to, w, days) => {
    signInAs('saber')
    place([20, 21, 22], 'LL', { remarks: 'Trip', docIds: ['a'] })
    check(decide([...days], to, w), { n: w.t ? (w.docs.length ? 3 : 1) : 0 })
    expect(decisions()).toHaveLength(1)
    for (const r of lines()) expect(r.lbl).toContain('LL 20 Jul–22 Jul')
  })
  it.each(parts)('the %s deleted, a remark typed: the leave that stays keeps its words, and nothing is told but the delete', (_p, days) => {
    signInAs('saber')
    place([20, 21, 22], 'LL', { remarks: 'Trip' })
    check(del(days, typed('Private')), { n: 0 })
    expect(decisions()).toHaveLength(1)
  })
  it('To go out and History find the changed remark by the new piece too', () => {
    signInAs('saber')
    place([20, 21, 22], 'LL', { remarks: 'Trip' })
    check(decide([21], 'refused', typed('Private')), { undo: false })
    const [first, last] = [20, 22].map(n => String(leaveInputsAt(P, D(n))[0]!.iid))
    expect(first).not.toBe(last)
    expect(lines()[0]).toMatchObject({ iid: first, iids: [first, last] })
  })
})

/* ---- two halves ---- */
describe('two halves', () => {
  const pairs = [['*LL', 'OL*'], ['*OL', 'LL*'], ['*LL', 'LL*']] as const
  const says = [[{ remarks: 'Old' }, { remarks: 'Old' }], [{ remarks: 'Dentist' }, { remarks: 'Trip', docIds: ['a'] }], [{ remarks: 'Private' }, { till: false }], [{}, {}]] as const
  const rows = pairs.flatMap(p => says.flatMap(s => [typed(), typed('Private'), typed('Private', false, ['a'])].map(w => [p, s, w, w.t && s === says[1] ? 'pending' : 'refused'] as const)))
  it.each(rows)('%o saying %o, typed %o, %s: each old value told once', (p, s, w, to) => {
    signInAs('saber')
    place([20], p[0], s[0]); place([20], p[1], s[1])
    check(decide([20, 21], to, w))
    for (const r of lines()) expect(r.lbl).toMatch(/^Ranger · (LL|OL) \((AM|PM)\) 20 Jul · /)
  })
  it('one half of a longer leave beside the other half: neither borrows the other', () => {
    signInAs('saber')
    place([20, 21, 22], '*LL', { remarks: 'Dentist' }); place([21], 'LL*', { remarks: 'Trip' })
    check(decide([21], 'refused', typed('Private')), { n: 2 })
    expect(lines().map(r => r.lbl).sort()).toEqual(['Ranger · LL (AM) 20 Jul–22 Jul · remarks', 'Ranger · LL (PM) 21 Jul · remarks'])
  })
  it('one half alone refused, by the day window: the other is told nothing', () => {
    signInAs('saber')
    place([20], '*LL', { remarks: 'Dentist' }); place([20], 'LL*', { remarks: 'Trip' })
    const am = leaveInputsAt(P, D(20)).find(r => r.half === 'am')!
    check(() => expect(changeAbsenceById(P, D(20), String(am.iid), 'refused')).toBeNull(), { n: 0 })
  })
})

/* ---- moved ---- */
describe('a Move', () => {
  const by = (n: number, days: number[]) => (d: string) => (days.some(x => D(x) === d) ? D(+d.slice(8) + n) : d)
  it.each([[[20], 1], [[21], 4], [[22], 1], [[20, 21, 22], 1], [[20, 21, 22], 2], [[20, 22], 7]] as Array<[number[], number]>)('days %o by %i: no words change, so none are told', (days, n) => {
    signInAs('saber')
    place([20, 21, 22], 'LL', { remarks: 'Trip', docIds: ['a'], till: false })
    const go = moveRecords
    if (days.length === 1 && days[0] !== 22 && n === 1) return void expect(go(movableRecords(at(...days)), n)).not.toBe('moved')
    check(() => expect(go(movableRecords(at(...days)), n)).toBe('moved'), { to: by(n, days), n: 0 })
    expect(decisions()).toHaveLength(1)
  })
  it('one landing on the other’s old day, and a morning landing beside an afternoon', () => {
    signInAs('saber')
    place([20], 'LL', { remarks: 'Wedding' }); place([22], 'LL', { remarks: 'Dentist' })
    check(() => expect(moveRecords(movableRecords(at(20, 22)), 2)).toBe('moved'), { to: by(2, [20, 22]), n: 0 })
    place([27], '*LL', { remarks: 'Am' }); place([28], 'LL*', { remarks: 'Pm' })
    check(() => expect(moveRecords(movableRecords(at(27)), 1)).toBe('moved'), { to: d => (d === D(27) ? D(28) : d), n: 0 })
  })
  it('words typed in the drag window are saved, then the Move: the change is told where the leave stood', () => {
    signInAs('saber')
    place([20, 21], 'LL', { remarks: 'Trip' })
    check(() => {
      expect(saveWordsAlone(at(20, 21), typed('Private'))).toEqual({ kept: 'saved' })
      expect(moveRecords(movableRecords(at(20, 21)), 3)).toBe('moved')
    }, { to: by(3, [20, 21]), n: 1, undo: false })
  })
})

/* ---- replaced: a refused bid was never leave, so its remark is not one that changed (D4098: one line) ---- */
describe('replaced', () => {
  it.each(['OL', 'LL'])('a refused bid replaced by new %s, Auto-approve on: its own line, and no words', code => {
    signInAs('saber')
    setCell(P, D(20), 'LL', { remarks: 'Dentist' }); setBidState(P, D(20), 'refused')
    check(() => place([20], code, { remarks: 'Private' }), { n: 0 })
    expect(ELOG.rows.filter(r => / replaced by new leave$/.test(r.lbl))).toHaveLength(1)
  })
  it('one medical cutting another in two is a different absence: neither certificate is told as changed', () => {
    signInAs('saber')
    const med = (type: string, from: string, to: string, more: object) => expect(commitInput(null, draftOf({ person: P, type, date: from, endDate: to, yr: 2026, allday: true, ...more }), [P])).toBe(true)
    med('ATT B', 'Jul 20', 'Jul 24', { remarks: 'Flu', docIds: ['a'] })
    wipe()
    med('ATT C', 'Jul 22', 'Jul 23', { remarks: 'Fever', docIds: ['b'] })
    expect(INPUTS.filter(r => holds(r, P) && r.type === 'ATT B').map(r => r.date)).toContain('Jul 20')
    expect(lines().map(r => r.lbl)).toEqual([])
  })
})

/* ---- across a squadron move: he is 149's from Thu 16 Jul ---- */
describe('a leave crossing a squadron move', () => {
  const in149 = () => { elogFlush(); enterSquadron('u149'); return lines().map(r => [r.lbl, r.from, r.to]) }
  const rv = () => ELOG.rows.filter(r => r.rv).map(r => [r.rv, WINDOW.filter(d => rowTouches(r, d)).map(d => +d.slice(8))])
  const world = (w: object) => {
    signInAs('saber')
    place([15, 16, 17], 'LL', w)
    expect(moveMan(P, 'u149')).toMatchObject({ ok: true })
  }
  it('each squadron’s history tells its own days, once, and so do Undo and Redo', () => {
    world({ remarks: 'Trip' })
    wipe()
    expect(saveWordsAlone(at(15), typed('Private'))).toEqual({ kept: 'saved' })
    expect(globalUndo().ok).toBe(true)
    expect(globalRedo().ok).toBe(true)
    elogFlush()
    expect(lines().map(r => [r.lbl, r.from, r.to])).toEqual([['Ranger · LL 15 Jul · remarks', 'Trip', 'Private']])
    expect(rv()).toEqual([['undo', [15]], ['redo', [15]]])
    expect(in149()).toEqual([['Ranger · LL 16 Jul–17 Jul · remarks', 'Trip', 'Private']])
    expect(rv()).toEqual([['undo', [16, 17]], ['redo', [16, 17]]])
  })
  it('the 15th refused with a remark: the decision in 142’s, the days after the move in 149’s, Undo and Redo the same', () => {
    world({ remarks: 'Trip' })
    wipe()
    decide([15], 'refused', typed('Private'))()
    expect(decisions()).toHaveLength(1)
    expect(lines().map(r => r.lbl)).toEqual(['Ranger · LL 15 Jul · remarks'])
    expect(globalUndo().ok).toBe(true)
    expect(globalRedo().ok).toBe(true)
    elogFlush()
    expect(rv()).toEqual([['undo', [15]], ['redo', [15]]])
    expect(in149()).toEqual([['Ranger · LL 16 Jul–17 Jul · remarks', 'Trip', 'Private']])
    expect(rv()).toEqual([['undo', [16, 17]], ['redo', [16, 17]]])
  })
  it('leave wholly after his move, changed from 142’s war: told in 149’s, where he is that day, and not in 142’s', () => {
    signInAs('saber')
    place([20], 'LL', { remarks: 'Trip' })
    expect(moveMan(P, 'u149')).toMatchObject({ ok: true })
    wipe()
    expect(saveWordsAlone(at(20), typed('Private'))).toEqual({ kept: 'saved' })
    expect(lines()).toEqual([])
    expect(in149()).toEqual([['Ranger · LL 20 Jul · remarks', 'Trip', 'Private']])
  })
  /* (it was all told in 142's, on the days that are 149's as well: his D4512) */
  it('changed by one who may write nothing in 149’s history, himself the day before he moves: each squadron still told its own days', () => {
    world({ remarks: 'Trip' })
    signInAs('ranger')
    wipe()
    expect(setLeaveRemarks(leaveInputsAt(P, D(15))[0]!, 'Private', P)).toBe(true)
    expect(lines().map(r => [r.lbl, r.from, r.to])).toEqual([['Ranger · LL 15 Jul · remarks', 'Trip', 'Private']])
    expect(in149()).toEqual([['Ranger · LL 16 Jul–17 Jul · remarks', 'Trip', 'Private']])
  })
})

/* ---- the Inputs page: the same rule, no door of its own ---- */
describe('an input edited on the Inputs page', () => {
  const file = (more: object = {}) => {
    const r: any = { iid: 'own', person: P, type: 'LL', date: 'Jul 20', endDate: 'Jul 21', yr: 2026, allday: true, remarks: 'Trip', ...more }
    expect(writeInputs(() => { INPUTS.push(r) })).toBe(true)
    wipe()
    return INPUTS.find(x => x.iid === 'own')!
  }
  const edits: Array<[string, object, string]> = [
    ['stretched', { endDate: 'Jul 24' }, 'LL 20 Jul–21 Jul'], ['shortened', { endDate: undefined }, 'LL 20 Jul–21 Jul'], ['moved', { date: 'Jul 27', endDate: 'Jul 28' }, 'LL 20 Jul–21 Jul'],
    ['made a morning', { allday: false, half: 'am', s: 0, e: 720 }, 'LL (AM) 20 Jul–21 Jul'], ['made OL', { type: 'OL' }, 'OL 20 Jul–21 Jul'], ['as it was', {}, 'LL 20 Jul–21 Jul'],
  ]
  it.each(edits)('%s, its remark changed in the same save: told on the days that held the old remark', (_what, change, where) => {
    signInAs('saber')
    const r = file()
    expect(writeInputs(() => { Object.assign(r, change, { remarks: 'Private' }) })).toBe(true)
    expect(lines().map(x => [x.lbl, x.from, x.to])).toEqual([[`Ranger · ${where} · remarks`, 'Trip', 'Private']])
    expect(WINDOW.filter(d => rowTouches(lines()[0]!, d))).toEqual([D(20), D(21)])
  })
  it('sick leave cutting it in two changes no words', () => {
    signInAs('saber')
    file({ endDate: 'Jul 24' })
    expect(commitInput(null, draftOf({ person: P, type: 'ATT C', date: 'Jul 22', yr: 2026, allday: true, remarks: 'Flu' }), [P])).toBe(true)
    expect(leaves()).toBe(2)
    expect(lines()).toEqual([])
  })
  it('two meetings that change places in one save: neither takes the other’s remark', () => {
    signInAs('saber')
    const m = file({ type: 'Meeting', endDate: undefined, remarks: 'Kit' })
    expect(writeInputs(() => { INPUTS.push({ ...m, iid: 'own2', people: [{ p: P }], date: 'Jul 22', remarks: 'Fuel' }) })).toBe(true)
    wipe()
    expect(writeInputs(() => { m.date = 'Jul 22'; INPUTS.find(x => x.iid === 'own2')!.date = 'Jul 20' })).toBe(true)
    expect(ELOG.rows.length).toBeGreaterThan(0)
    expect(lines()).toEqual([])
  })
  it('one man’s remark on a leave filed for two: his alone, on his days', () => {
    signInAs('saber')
    const r = file({ person: undefined, people: [{ p: P }, { p: 'dusk' }] })
    expect(setLeaveRemarks(r, 'Private', P)).toBe(true)
    expect(INPUTS.filter(x => holds(x, P) && x.type === 'LL' && x.date === 'Jul 20')).toHaveLength(1)
    expect(ELOG.rows.filter(x => WORDY.test(x.lbl)).map(x => [x.lbl, x.from, x.to, x.sub])).toEqual([['Ranger · LL 20 Jul–21 Jul · remarks', 'Trip', 'Private', P]])
  })
})

/* ---- the blind reader's cases of 22 Dec 26: what a comparison by record, or by half alone, gets wrong ---- */
describe('an input handed over, and leave of set hours', () => {
  const add = (more: object): any => {
    expect(writeInputs(() => { INPUTS.push({ iid: 'own', type: 'LL', date: 'Jul 20', yr: 2026, allday: true, remarks: 'Trip', ...more } as any) })).toBe(true)
    wipe()
    return INPUTS.find(x => x.iid === 'own')!
  }
  const said = () => { elogFlush(); return ELOG.rows.filter(r => WORDY.test(r.lbl)).map(r => [r.lbl.split(' · ').pop(), r.from, r.to]) }
  it.each([
    ['a meeting of two given to a third man', { type: 'Meeting', people: [{ p: P }, { p: 'dusk' }], allday: false, s: 540, e: 600 }, ['stiff']],
    ['a meeting of one given to two others', { type: 'Meeting', people: [{ p: P }], allday: false, s: 540, e: 600 }, ['stiff', 'dusk']],
    ['a course of two given to a third man', { type: 'CSE', people: [{ p: P }, { p: 'dusk' }] }, ['stiff']],
  ])('%s, its remark changed in the same save: the remark is told, once', (_what, more, to) => {
    signInAs('saber')
    const r = add(more)
    expect(commitInput(r, { ...draftOf(r), remarks: 'Private' }, to)).toBe(true)
    expect(said()).toEqual([['remarks', 'Trip', 'Private']])
  })
  it('one of two taken out while the remark changes: told of the man who stays, nobody else', () => {
    signInAs('saber')
    const r = add({ people: [{ p: P }, { p: 'dusk' }] })
    expect(commitInput(r, { ...draftOf(r), remarks: 'Private' }, ['dusk'])).toBe(true)
    elogFlush()
    expect(ELOG.rows.filter(x => WORDY.test(x.lbl)).map(x => x.sub)).toEqual(['dusk'])
    expect(idsOf(INPUTS.find(x => x.iid === r.iid) as any)).toEqual(['dusk'])
  })
  it.each([['with a file added', ['z']], ['with nothing typed', []]])('two leaves of set hours in one morning refused together, %s: the first is refused with its own remark, the second stays approved, and no remark is told (D4510)', (_what, docs) => {
    signInAs('saber')
    place([20], '*LL', { remarks: 'Dentist' })
    const id = leaveInputsAt(P, D(20))[0]!.iid
    expect(writeInputs(() => {
      const r: any = INPUTS.find(x => x.iid === id)
      delete r.half; r.s = 480; r.e = 540
      INPUTS.push({ ...r, iid: 'two', s: 600, e: 660, remarks: 'Bank', people: [{ p: P }] })
    })).toBe(true)
    wipe()
    decide([20], 'refused', typed('', undefined, [...docs]))()
    /* (one bid once stood for both, and "Dentist → Bank" was told of it) */
    expect(recordsAt(P, D(20)).filter(r => r.kind === 'request').map(r => (r as any).remarks)).toEqual(['Dentist'])
    expect(leaveInputsAt(P, D(20)).map(r => r.remarks)).toEqual(['Bank'])
    expect(said().filter(x => x[0] === 'remarks')).toEqual([])
  })
  it('two meetings of one man with the same remark, changed in one save: a line each', () => {
    signInAs('saber')
    const m = add({ type: 'Meeting', people: [{ p: P }], allday: false, s: 540, e: 600 })
    expect(writeInputs(() => { INPUTS.push({ ...m, iid: 'own2', people: [{ p: P }], date: 'Jul 22' }) })).toBe(true)
    wipe()
    expect(writeInputs(() => { for (const x of INPUTS) if (x.iid === 'own' || x.iid === 'own2') x.remarks = 'Private' })).toBe(true)
    expect(lines().map(r => r.lbl)).toEqual(['Ranger · Meeting 20 Jul · remarks', 'Ranger · Meeting 22 Jul · remarks'])
  })
})

/* ---- any presses, one after another ---- */
it.each([1, 2])('two weeks of presses drawn by lot (%i): every one tells the difference and nothing else', seed => {
  let s = seed * 7919
  const n = (k: number) => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor((s / 2147483648) * k) }
  const pick = <T,>(xs: readonly T[]): T => xs[n(xs.length)]!
  signInAs('saber')
  let went = 0
  for (let i = 0; i < 45; i++) {
    const from = 20 + n(8), days = Array.from({ length: 1 + n(4) }, (_, k) => from + k)
    const w = typed(pick(['', 'Private', 'Trip', 'Dentist', 'Home till 30 Jul']), pick([undefined, undefined, true, false]), pick([[], [], ['a'], ['b']]))
    const code = pick(['LL', 'LL', '*LL', 'LL*', 'OL', '*OL', 'OL*'])
    const by = pick([1, 2, 3, -1, -2])
    const kind = pick(['bid', 'bid', 'place', 'approve', 'approve', 'approve', 'refuse', 'refuse', 'back', 'delete', 'words', 'move'])
    seen.clear()
    const before = heldNow(), bids = kind === 'move' ? new Map<string, Stand>() : standing(true)
    wipe()
    const cells = at(...days)
    const act = { type: 'lw.decide', cells, words: w, order: 'words first', did: (o: { decided: number }) => o.decided > 0 } as const
    let to = (d: string) => d
    if (kind === 'bid') { for (const c of cells) setCell(P, c.date, code, w.t ? { remarks: w.t } : undefined); continue }
    if (kind === 'place') pressWithWords({ type: 'lw.placeApproved', cells, words: w, order: 'act first', places: code, act: () => placeApproved(cells, code, { ...(w.t ? { remarks: w.t } : {}), ...(w.till !== undefined ? { till: w.till } : {}), docIds: [...w.docs] }), did: o => o.placed > 0 || o.approved > 0 })
    if (kind === 'approve') pressWithWords({ ...act, act: () => setBidStates(cells, 'approved', w.till === undefined ? undefined : { till: w.till }) })
    if (kind === 'refuse' || kind === 'back') pressWithWords({ ...act, putsBack: true, act: () => setBidStates(cells, kind === 'back' ? 'pending' : 'refused') })
    if (kind === 'delete') del0(cells, w)
    if (kind === 'words') saveWordsAlone(cells, w)
    if (kind === 'move') {
      const recs = movableRecords(cells), gone = new Set(recs.filter(r => r.kind === 'absence').map(r => `${r.date}`))
      const whole = WINDOW.every(d => !gone.has(d) || leaveInputsAt(P, d).every(r => recs.some(x => x.date === d && String(x.id) === String(r.iid))))
      if (!whole || moveRecords(recs, by) !== 'moved') continue
      to = d => (gone.has(d) ? D(+d.slice(8) + by) : d)
    }
    const want = every(difference(before, heldNow(true), to), owedToBids(bids, kind === 'approve'))
    expect({ i, kind, code, days, w, told: told() }).toEqual({ i, kind, code, days, w, told: want })
    if (want.length) went++
  }
  expect(went).toBeGreaterThan(3)
})
function del0(cells: ReturnType<typeof at>, w: TypedWords): void {
  pressWithWords({ type: 'lw.edit', cells, words: w, order: 'act first', act: () => clearCells(cells), did: o => o.written > 0 })
}
