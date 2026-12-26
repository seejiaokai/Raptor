// @vitest-environment jsdom
/* WHICH NEW PART AN OLD PART BECAME IS SAID BY THE BODY THAT RE-FILED IT, NEVER WORKED OUT (D263, D3247; round 15, 23 Dec 26).
   The history once followed a leave through a refusal by the hours it held. Two leaves of set hours in one morning have the
   same half, and one whose hours cross noon has the other's: it told a remark that nobody changed. */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { activeEnvelope, setConflictChecker } from '../command'
import { ELOG, elogClear, elogFlush, rowTouches } from '../engine/editlog'
import { store } from '../engine/hooks'
import { INPUTS, holds } from '../engine/inputs'
import { lineInputOn } from '../engine/lineinput'
import { leaveInputsAt } from '../leavewar/sync'
import { openDates, placeApproved, recordsAt, setBidStates, setCell, setCells, setRequestWords } from '../leavewar/state/store'
import { personLeave } from '../leavewar/ui/personleave'
import { pressWithWords, type TypedWords } from '../leavewar/ui/wordskeeper'
import { applyMedPlan, commitInput, draftOf, mintMedSegments, setInpField } from '../ui/inputedit'
import { writeInputs } from './store'

useMsqWorld()
const P = 'bane', HUNTER = 'prowler'
const D = (n: number) => `2026-07-${n}`
const at = (...ns: number[]) => ns.map(n => ({ personId: P, date: D(n) }))
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
const typed = (t = '', docs: string[] = []): TypedWords => ({ t, till: undefined, docs })
/* the lines of one field: old, new, whose, and the days of 13 to 31 Jul they are on */
const told = (field: 'remarks' | 'documents') => {
  elogFlush()
  return ELOG.rows.filter(r => !r.rv && r.lbl.endsWith(` · ${field}`))
    .map(r => [r.from, r.to, r.sub, Array.from({ length: 19 }, (_, i) => 13 + i).filter(n => rowTouches(r, D(n)))])
}
const bids = (n: number): any[] => recordsAt(P, D(n)).filter(r => r.kind === 'request')
const refuse = (n: number, w = typed()) => expect(pressWithWords({
  type: 'lw.decide', cells: at(n), words: w, order: 'words first', putsBack: true, act: () => setBidStates(at(n), 'refused'), did: o => o.decided > 0,
}).went).toBe(true)

/* two leaves of one day, "Dentist" and "Bank", each given its own hours on the Inputs page */
type Hours = readonly [string, string]
const twoLeaves = (first: 'Dentist' | 'Bank', hours: Record<'Dentist' | 'Bank', Hours>, moves: ReadonlyArray<'Dentist' | 'Bank'>) => {
  signInAs('saber')
  const file = (t: 'Dentist' | 'Bank') => expect(placeApproved(at(20), t === 'Dentist' ? '*LL' : 'LL*', { remarks: t, docIds: [t] }).approved).toBe(1)
  for (const t of first === 'Dentist' ? ['Dentist', 'Bank'] as const : ['Bank', 'Dentist'] as const) file(t)
  /* (`moves`: whose hours are typed first, so neither passes over the other on its way) */
  for (const t of moves) {
    const r = INPUTS.find(x => holds(x, P) && x.type === 'LL' && x.remarks === t)!
    expect(commitInput(r, { ...draftOf(r), allday: false, half: '', sTime: hours[t][0], eTime: hours[t][1] }, [P])).toBe(true)
  }
  expect(leaveInputsAt(P, D(20))).toHaveLength(2)
  wipe()
}
describe.each(['Dentist', 'Bank'] as const)('two leaves of one day refused in one press, "%s" entered first', first => {
  const NOON = { Dentist: ['10:00', '14:00'], Bank: ['15:00', '16:00'] } as const, MORNING = { Dentist: ['08:00', '09:00'], Bank: ['10:00', '11:00'] } as const
  it('either side of noon, the first running past it: two bids, each with its own words, and nothing told of them', () => {
    twoLeaves(first, NOON, ['Bank', 'Dentist'])
    refuse(20)
    expect(bids(20).map(r => [r.remarks, r.docIds]).sort()).toEqual([['Bank', ['Bank']], ['Dentist', ['Dentist']]])
    expect([told('remarks'), told('documents')]).toEqual([[], []])
  })
  it('…and a remark typed for both: each old one told, once', () => {
    twoLeaves(first, NOON, ['Bank', 'Dentist'])
    refuse(20, typed('Private'))
    expect(told('remarks').sort()).toEqual([['Bank', 'Private', P, [20]], ['Dentist', 'Private', P, [20]]])
  })
  it('both in the morning: the one that starts first is refused, the other stays approved, and nothing is told of either’s words (D4510)', () => {
    twoLeaves(first, MORNING, ['Dentist', 'Bank'])
    refuse(20)
    expect(bids(20).map(r => [r.remarks, r.docIds])).toEqual([['Dentist', ['Dentist']]])
    expect(leaveInputsAt(P, D(20)).map(r => r.remarks)).toEqual(['Bank'])
    expect([told('remarks'), told('documents')]).toEqual([[], []])
  })
})

/* (a blind read of 23 Dec 26, finding 2: the second half was told as deleted, and struck through in his own window) */
describe('two half-day bids typed over by one whole day', () => {
  const lines = () => { elogFlush(); return ELOG.rows.map(r => `${r.lbl}${r.from || r.to ? `: ${r.from} → ${r.to}` : ''}`).sort() }
  const halves = () => {
    signInAs('saber')
    expect(setCell(P, D(20), '*LL', { docIds: ['a'] })).toBe(true); expect(setCell(P, D(20), 'LL*', { docIds: ['b'] })).toBe(true)
    wipe()
  }
  it.each(['LL', 'OL'])('as %s: each is told as changed, once, and neither as deleted', code => {
    halves()
    expect(setCells(at(20), code).written).toBe(1)
    expect(bids(20).map(r => [r.code, [...r.docIds].sort()])).toEqual([[code, ['a', 'b']]])
    expect(lines().filter(l => !/ · documents/.test(l))).toEqual(['AM', 'PM'].map(h => `Leave War · Ranger · ${code} 20 Jul: kind changed: LL (${h}) → ${code}`))
  })
  it('his own window: the bid there now, and nothing struck through', () => {
    halves()
    expect(setCells(at(20), 'OL').written).toBe(1)
    elogFlush()
    /* (read with Saber still signed in, so the marks are named another man's: one's own are never news) */
    for (const r of ELOG.rows) if (r.fld) r.pid = 'prowler'
    expect(personLeave(P, 0).filter(l => l.from === D(20)).map(l => [l.code, l.half, l.state])).toEqual([['OL', '', 'pending']])
  })
  it('one bid of the two typed over, the other left: one line, about it alone', () => {
    halves()
    expect(setCells(at(20), 'OL*').written).toBe(1)
    expect(lines()).toEqual(['Leave War · Ranger · OL (PM) 20 Jul: kind changed: LL (PM) → OL (PM)'])
  })
})

/* (a blind read of 23 Dec 26: the date was cut out of both sides, and the change told nobody anything) */
describe('a date typed into a bid’s remark, which a bid keeps', () => {
  const change = (remarks: string) => { wipe(); expect(setRequestWords(P, D(20), bids(20)[0].id, { remarks })).toBe(true); expect(bids(20)[0].remarks).toBe(remarks) }
  const held = (remarks: string) => { signInAs('saber'); expect(setCell(P, D(20), 'LL', { remarks })).toBe(true); wipe() }
  it('added, changed, and taken out: each told as it reads', () => {
    held('Trip')
    change('Trip till 11 Feb'); expect(told('remarks')).toEqual([['Trip', 'Trip till 11 Feb', P, [20]]])
    change('Trip till 12 Feb'); expect(told('remarks')).toEqual([['Trip till 11 Feb', 'Trip till 12 Feb', P, [20]]])
    change('Trip'); expect(told('remarks')).toEqual([['Trip till 12 Feb', 'Trip', P, [20]]])
  })
  it('approved: the leave prints its own date, so nobody’s words have changed', () => {
    held('Trip till 11 Feb')
    expect(setBidStates(at(20), 'approved').decided).toBe(1)
    expect(leaveInputsAt(P, D(20))[0]!.remarks).toBe('Trip')
    expect(told('remarks')).toEqual([])
  })
  it('refused with other words: told from the words it had', () => {
    held('Trip till 11 Feb')
    refuse(20, typed('Private'))
    expect(told('remarks')).toEqual([['Trip till 11 Feb', 'Private', P, [20]]])
  })
})

/* (Astra's finding 4: a remark typed on one man's row of a shared input gives him an input of his own) */
describe('one man’s part of a shared input re-worded', () => {
  it.each(['LL', 'Meeting', 'CSE', 'OD', 'Other', 'Attach', 'Training', 'Duty', 'Event', 'Appointment', 'Personal'])('%s: his remark is told, once, on his own input', type => {
    signInAs('saber')
    expect(writeInputs(() => { INPUTS.push({ iid: 'two', people: [{ p: P }, { p: HUNTER }], date: 'Jul 17', yr: 2026, allday: false, s: 480, e: 540, type, remarks: 'Old', acc: 'u' } as any) })).toBe(true)
    wipe()
    expect(setInpField(INPUTS.find(x => x.iid === 'two')!, 'rmks', 'New', P)).toBe(true)
    const his = INPUTS.find(x => holds(x, P) && x.type === type && x.remarks === 'New')!
    expect([his.iid === 'two', holds(INPUTS.find(x => x.iid === 'two')!, P)]).toEqual([false, false])
    expect(told('remarks')).toEqual([['Old', 'New', P, [17]]])
    expect(ELOG.rows.find(r => r.lbl.endsWith(' · remarks'))!.iid).toBe(his.iid)
  })
})

it('a leave moved a week on and re-worded in one save: told on the days that held the old remark', () => {
  signInAs('saber')
  expect(placeApproved(at(20, 21, 22), 'LL', { remarks: 'Trip' }).approved).toBe(3)
  wipe()
  const r = INPUTS.find(x => holds(x, P) && x.type === 'LL' && x.remarks === 'Trip')!
  expect(commitInput(r, { ...draftOf(r), start: D(27), end: D(29), remarks: 'Private' }, [P])).toBe(true)
  expect(told('remarks')).toEqual([['Trip', 'Private', P, [20, 21, 22]]])
})

/* (D3247, "the same History line as a leave's": Opus's finding 1, Astra's 2) */
describe('a waiting bid’s documents', () => {
  const bid = (code = 'LL') => { signInAs('saber'); expect(setCell(P, D(20), code, { docIds: ['a'] })).toBe(true); wipe() }
  it('a file added to it: told in the war’s own words', () => {
    signInAs('saber')
    expect(setCell(P, D(20), 'LL')).toBe(true)
    wipe()
    expect(setRequestWords(P, D(20), bids(20)[0].id, { docIds: ['a'] })).toBe(true)
    expect(told('documents')).toEqual([['none', '1 document', P, [20]]])
    expect(ELOG.rows.map(r => r.lbl)).toEqual(['Leave War · Ranger · LL 20 Jul · documents'])
  })
  it.each(['OL', '*LL'])('re-typed as %s with a file added', code => {
    bid()
    expect(pressWithWords({ type: 'lw.edit', cells: at(20), words: typed('', ['b']), order: 'act first', act: () => setCells(at(20), code, { docIds: ['b'] }), did: o => o.written > 0 }).went).toBe(true)
    expect([...bids(20)[0].docIds].sort()).toEqual(['a', 'b'])
    expect(told('documents')).toEqual([['1 document', '2 documents', P, [20]]])
  })
  it.each(['OL', '*LL'])('re-typed as %s by itself, outside any window', code => {
    bid()
    expect(setCell(P, D(20), code, { docIds: ['b'] })).toBe(true)
    expect(told('documents')).toEqual([['1 document', '2 documents', P, [20]]])
  })
  it('replaced by another kind and approved in the same press', () => {
    bid()
    expect(placeApproved(at(20), 'OL', { docIds: ['b'] }).approved).toBe(1)
    expect(leaveInputsAt(P, D(20))).toHaveLength(1)
    expect(told('documents')).toEqual([['1 document', '2 documents', P, [20]]])
  })
  it('approved with a file added, then refused: the file told once', () => {
    bid()
    expect(pressWithWords({ type: 'lw.decide', cells: at(20), words: typed('', ['b']), order: 'words first', act: () => setBidStates(at(20), 'approved'), did: o => o.decided > 0 }).went).toBe(true)
    refuse(20)
    expect(told('documents')).toEqual([['1 document', '2 documents', P, [20]]])
  })
  it('placed with a file, or re-typed with nothing changed in it: no line', () => {
    signInAs('saber')
    wipe()
    expect(setCell(P, D(20), 'LL', { docIds: ['a'] })).toBe(true)
    expect(setCell(P, D(20), 'OL')).toBe(true)
    expect(told('documents')).toEqual([])
  })
})

/* (D4417: "Changes" lists a changed remark or "till" tick on a waiting or refused bid as it does for approved leave, whoever
   changed it. The words are the page's own example) */
describe('a waiting or refused bid’s remark and “till” tick', () => {
  /* every line of the press: its words, old and new, who pressed */
  const all = () => (elogFlush(), ELOG.rows.filter(r => !r.rv).map(r => [r.lbl, r.from ?? '', r.to ?? '', r.pid]))
  const said = () => all().map(r => r.slice(0, 3)).sort()
  const bid = (n: number, remarks = 'Trip', code = 'LL') => expect(setCell(P, D(n), code, { remarks })).toBe(true)
  const world = (...ns: number[]) => { signInAs('saber'); for (const n of ns) bid(n); wipe() }
  const change = (n: number, w: object) => expect(setRequestWords(P, D(n), bids(n)[0].id, w)).toBe(true)
  const decide = (ns: number[], to: 'approved' | 'refused', w: TypedWords) => expect(pressWithWords({
    type: 'lw.decide', cells: at(...ns), words: w, order: 'words first', putsBack: to === 'refused', act: () => setBidStates(at(...ns), to), did: o => o.decided > 0,
  }).went).toBe(true)
  it('an admin changes the remark: who, the old and the new', () => {
    world(20)
    change(20, { remarks: 'Family' })
    expect(all()).toEqual([['Leave War · Ranger · LL 20 Jul · remarks', 'Trip', 'Family', 'stiff']])
  })
  it('the member changes the remark of their own bid: told the same, as theirs', () => {
    world(20)
    openDates(D(20), D(24)); signInAs('ranger'); wipe()
    change(20, { remarks: 'Family' })
    expect(all()).toEqual([['Leave War · Ranger · LL 20 Jul · remarks', 'Trip', 'Family', P]])
  })
  it('the tick', () => {
    world(20)
    change(20, { till: false })
    expect(all()).toEqual([['Leave War · Ranger · LL 20 Jul · till date', 'shown', 'hidden', 'stiff']])
  })
  it('a refused bid’s remark, changed twice: a line each time', () => {
    world(20)
    refuse(20); wipe()
    for (const t of ['Family', 'Wedding']) change(20, { remarks: t })
    expect(said()).toEqual([['Leave War · Ranger · LL 20 Jul · remarks', 'Family', 'Wedding'], ['Leave War · Ranger · LL 20 Jul · remarks', 'Trip', 'Family']])
  })
  it('approved with a new remark: two lines, the decision and the remark', () => {
    world(20)
    decide([20], 'approved', typed('Family'))
    expect(said()).toEqual([['Ranger · LL 20 Jul · remarks', 'Trip', 'Family'], ['Ranger · LL approved on the Leave War · 20 Jul', '', '']])
  })
  it('refused with a new remark: two lines, the decision and the remark', () => {
    world(20)
    decide([20], 'refused', typed('Family'))
    expect(said()).toEqual([['Leave War · Ranger · LL 20 Jul · remarks', 'Trip', 'Family'], ['Leave War · Ranger · LL 20 Jul: refused', '', '']])
  })
  it('several days at once: one line for one old remark, a line each for two', () => {
    world(20, 21)
    bid(22, 'Dentist'); wipe()
    decide([20, 21, 22], 'refused', typed('Family'))
    expect(said().filter(r => r[1])).toEqual([
      ['Leave War · Ranger · LL 20 Jul–21 Jul · remarks', 'Trip', 'Family'], ['Leave War · Ranger · LL 22 Jul · remarks', 'Dentist', 'Family']])
  })
  it('a bid placed with a remark, and a member’s own bid re-typed as another kind: nothing', () => {
    signInAs('saber'); openDates(D(20), D(24)); signInAs('ranger'); wipe()
    bid(20); bid(20, 'Trip', 'OL')
    expect(bids(20).map(r => [r.code, r.remarks])).toEqual([['OL', 'Trip']])
    expect(all()).toEqual([])
  })
})

describe('re-filed more than once in one press', () => {
  const press = (act: () => void) => expect(pressWithWords({ type: 'lw.edit', cells: at(20), words: typed(), order: 'act first', act: () => { act(); return { written: 1 } }, did: o => o.written > 0 }).went).toBe(true)
  it('a bid re-typed twice, a file each time: its first files against its last, once', () => {
    signInAs('saber')
    expect(setCell(P, D(20), 'LL', { docIds: ['a'] })).toBe(true)
    wipe()
    press(() => { expect(setCell(P, D(20), 'OL', { docIds: ['b'] })).toBe(true); expect(setCell(P, D(20), '*LL', { docIds: ['c'] })).toBe(true) })
    expect(told('documents')).toEqual([['1 document', '3 documents', P, [20]]])
  })
  it('a leave sent back to a bid, and that bid re-typed: the leave’s remark against the last bid’s', () => {
    signInAs('saber')
    expect(placeApproved(at(20), 'LL', { remarks: 'Trip' }).approved).toBe(1)
    wipe()
    press(() => { expect(setBidStates(at(20), 'pending').decided).toBe(1); expect(setCell(P, D(20), 'OL', { remarks: 'Private' })).toBe(true) })
    expect(bids(20).map(r => [r.code, r.remarks])).toEqual([['OL', 'Private']])
    expect(told('remarks')).toEqual([['Trip', 'Private', P, [20]]])
  })
  it('two approvals between three leaves join them all, the second swallowing what the first made: each old remark on its own day', () => {
    signInAs('saber')
    for (const [n, remarks] of [[20, 'Trip'], [22, 'Dentist'], [24, 'Trip']] as const) expect(placeApproved(at(n), 'LL', { remarks }).approved).toBe(1)
    for (const n of [21, 23]) expect(setCell(P, D(n), 'LL')).toBe(true)
    wipe()
    const cells = at(20, 21, 22, 23, 24)
    expect(pressWithWords({ type: 'lw.decide', cells, words: typed('Private'), order: 'words first', act: () => setBidStates(cells, 'approved'), did: o => o.decided > 0 }).went).toBe(true)
    expect(new Set(cells.flatMap(c => leaveInputsAt(P, c.date).map(r => r.iid))).size).toBe(1)
    /* (…and the two bids' own, which had none: D4417) */
    expect(told('remarks').sort()).toEqual([['Dentist', 'Private', P, [22]], ['Trip', 'Private', P, [20, 24]], ['—', 'Private', P, [21, 23]]])
  })
})

/* An approval that joins the leave beside it names a leave that is there before and after, so a refused one's note could be
   believed by the next command that changes both */
describe('what a refused command said is read by no other', () => {
  afterEach(() => setConflictChecker(null))
  it('an approval joined to the day before it, refused; then the leave is stretched over the bid with a file added', () => {
    signInAs('saber')
    expect(placeApproved(at(20), 'LL', { docIds: ['a'] }).approved).toBe(1)
    expect(setCell(P, D(21), 'LL', { docIds: ['a'] })).toBe(true)
    const leave = leaveInputsAt(P, D(20))[0]!.iid, asked: string[] = []
    setConflictChecker(() => { asked.push(String(activeEnvelope()?.type)); return 'Changed by somebody else' })
    setBidStates(at(21), 'approved')
    setConflictChecker(null)
    expect(asked.length).toBeGreaterThan(0)
    expect([bids(21).map(r => r.state), leaveInputsAt(P, D(21))]).toEqual([['pending'], []])
    wipe()
    expect(writeInputs(() => { const r: any = INPUTS.find(x => x.iid === leave)!; r.endDate = 'Jul 21'; r.docIds = ['a', 'b']; delete r.docId })).toBe(true)
    expect(bids(21)).toEqual([])
    expect(told('documents')).toEqual([['1 document', '2 documents', P, [20]]])
  })
})

describe('a medical entry split by another', () => {
  const file = () => {
    signInAs('saber')
    expect(writeInputs(() => { INPUTS.push({ iid: 'med', people: [{ p: P }], date: 'Jul 13', endDate: 'Jul 20', yr: 2026, allday: true, type: 'ATT C', remarks: 'Old' } as any) })).toBe(true)
    wipe()
    return INPUTS.find(x => x.iid === 'med')! as any
  }
  const ord = (n: number) => 20260700 + n
  const his = () => INPUTS.filter(x => holds(x, P) && x.type === 'ATT C').map(x => String(x.iid))
  it('its first days taken, the rest going on as an entry of its own, re-worded in the same save', () => {
    const r = file()
    expect(writeInputs(() => { r.remarks = 'New'; applyMedPlan([{ row: r, action: 'delete', tail: { startOrd: ord(17), endOrd: ord(20) } }]) })).toBe(true)
    expect(his()).toHaveLength(1)
    expect(told('remarks')).toEqual([['Old', 'New', P, [17, 18, 19, 20]]])
    expect(ELOG.rows.find(x => x.lbl.endsWith(' · remarks'))!.iid).toBe(his()[0])
  })
  it('its middle given up, the piece after it an entry of its own: one line, which leads to each on its own days', () => {
    const r = file()
    expect(writeInputs(() => { r.remarks = 'New'; r.endDate = 'Jul 14'; mintMedSegments(r, [{ startOrd: ord(17), endOrd: ord(20) }]) })).toBe(true)
    expect(his()).toHaveLength(2)
    const line = (elogFlush(), ELOG.rows.filter(x => x.lbl.endsWith(' · remarks')))
    expect(line.map(x => [x.from, x.to])).toEqual([['Old', 'New']])
    expect([13, 19].map(n => String(lineInputOn(line[0]!, D(n))?.iid))).toEqual(['med', his().find(i => i !== 'med')])
  })
})

/* EVERY PLACE THAT MINTS AN ID SAYS WHAT IT CAME FROM, found from the code and not from a list someone keeps: a body that
   makes a record's next id and says nothing leaves its words untold, and no one would see it */
it('every body that mints an input’s or a bid’s id says what became of the old one', () => {
  const SRC = join(__dirname, '..')
  const files = (dir: string): string[] => readdirSync(dir).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? files(p) : [p] })
  const MINTS = /\bnewRecId\(\)|\bnewId\('i'\)|\bdelete \w+\.iid\b/
  const found: Record<string, boolean> = {}
  for (const p of files(SRC)) {
    const f = relative(SRC, p).split('\\').join('/')
    if (!/\.tsx?$/.test(f) || /\.test\.tsx?$|^test-support\/|^testing\/|^zz-/.test(f)) continue
    let name = '', body = ''
    const done = () => { if (MINTS.test(body)) found[`${f} ${name}`] = /\bnoteBecame\(|\bHOOKS\.became\(/.test(body) }
    for (const line of readFileSync(p, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').split('\n')) {
      const fn = /^(?:export )?(?:async )?function (\w+)/.exec(line)
      if (fn) { done(); name = fn[1]!; body = '' }
      body += line.replace(/(^|\s)\/\/.*$/, '') + '\n'
    }
    done()
  }
  expect(found).toEqual({
    'engine/inputs.ts inpId': false,                  // the mint itself: a record that had no id
    'engine/inputown.ts ownInputOf': true,
    'leavewar/state/store.ts setCell': true,
    'leavewar/sync.ts sliceInput': true,
    'leavewar/sync.ts doorDecideApproved': true,
    'ui/inputedit.tsx applyMedPlan': true,
    'ui/inputedit.tsx mintMedSegments': true,
  })
})
