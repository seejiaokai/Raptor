// @vitest-environment jsdom
/* LEAVE SAYS ITS WORDS BY ITS DAYS (D263, D4417; state/changelines.ts wordLines — the redesign of 23 Dec 26).

   THE PROMISE, held here for every press in the table, with its Undo and Redo: each old value of an approved leave or of a bid
   (its remark, its till date, its documents) that changed is told ONCE, on exactly the days that held it, in the history of the
   squadron each day is the man's; nothing is told that did not change; the decision keeps its own line.

   Each case is checked two ways: against the lines written by hand in the table, and against a picture the test takes
   itself, day by day and half by half, of what each approved leave said before the press and what stands on that half-day
   after it (a leave or a bid, whatever record carries it). The second check knows nothing of records, so a new way of
   joining or cutting them cannot pass it by accident. */
import { describe, expect, it } from 'vitest'
import { acrossMove, signInAs, useMsqWorld } from '../test-support/msq-world'
import { ELOG, elogClear, elogFlush, rowTouches, type ELogRow } from '../engine/editlog'
import { INPUTS, remarksTyped, tillShown } from '../engine/inputs'
import { enterSquadron } from '../state/store'
import { rowDocIds } from '../state/docs'
import { commitInput, draftOf } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { parseCell } from './engine/codes'
import { clearCells, movableRecords, moveRecords, placeApproved, recordsAt, setBidStates, setCell, type ReqWords } from './state/store'
import { leaveInputsAt } from './sync'
import { pressWithWords, saveWordsAlone, type TypedWords } from './ui/wordskeeper'

useMsqWorld()
const P = 'bane'                                    // Ranger, 142's member
const iso = (d: number) => `2026-07-${String(d).padStart(2, '0')}`
const DAYS = Array.from({ length: 17 }, (_, i) => 13 + i)   // 13 to 29 Jul: every day a case touches
const cells = (...ds: number[]) => ds.map(d => ({ personId: P, date: iso(d) }))
const typed = (t = '', till?: boolean, docs: string[] = []): TypedWords => ({ t, till, docs })

/* ---- set-up ---- */
const hold = (ds: number[], code: string, words: ReqWords = {}) => expect(placeApproved(cells(...ds), code, words).approved, `approved ${code} on ${ds}`).toBe(ds.length)
const bid = (d: number, code = 'LL', words?: ReqWords) => expect(setCell(P, iso(d), code, words), `a bid on ${d}`).toBe(true)

/* ---- the presses, as the drag window makes them (leavewar/ui/SelectSheet.tsx) ---- */
const approve = (ds: number[], w: TypedWords) => expect(pressWithWords({ type: 'lw.decide', cells: cells(...ds), words: w, order: 'words first',
  act: () => setBidStates(cells(...ds), 'approved', w.till === undefined ? undefined : { till: w.till }), did: o => o.decided > 0 }).went, 'Approve went').toBe(true)
const refuse = (ds: number[], w: TypedWords) => expect(pressWithWords({ type: 'lw.decide', cells: cells(...ds), words: w, order: 'words first', putsBack: true,
  act: () => setBidStates(cells(...ds), 'refused'), did: o => o.decided > 0 }).went, 'Refuse went').toBe(true)
const backToBid = (ds: number[], w: TypedWords) => expect(pressWithWords({ type: 'lw.decide', cells: cells(...ds), words: w, order: 'words first', putsBack: true,
  act: () => setBidStates(cells(...ds), 'pending'), did: o => o.decided > 0 }).went, 'back to a bid went').toBe(true)
const wordsAlone = (ds: number[], w: TypedWords) => expect(saveWordsAlone(cells(...ds), w), 'the words saved alone').toMatchObject({ kept: 'saved' })
const del = (ds: number[]) => expect(pressWithWords({ type: 'lw.edit', cells: cells(...ds), words: typed(), order: 'act first',
  act: () => clearCells(cells(...ds)), did: o => o.written > 0 }).went, 'Delete went').toBe(true)
const move = (ds: number[], by: number) => expect(moveRecords(movableRecords(cells(...ds)), by), 'Move went').toBe('moved')
const autoApprove = (ds: number[], code: string, w: TypedWords) => expect(pressWithWords({ type: 'lw.placeApproved', cells: cells(...ds), words: w, order: 'act first', places: code,
  act: () => placeApproved(cells(...ds), code, { ...(w.t ? { remarks: w.t } : {}) }, w.till), did: o => o.placed > 0 || o.approved > 0 }).went, 'Auto-approve went').toBe(true)

/* ---- the test's own picture: what each half-day says, whatever record carries it ---- */
type Said = { remarks: string; till: string; documents: string; kind: string; whole: boolean; refused?: string }
const docsWords = (n: number) => (n ? `${n} document${n === 1 ? '' : 's'}` : 'none')
const halvesOfRow = (r: any): string[] => (r.allday ? ['am', 'pm'] : r.half === 'am' ? ['am'] : r.half === 'pm' ? ['pm'] : ['am', 'pm'])
/* every half-day of approved leave of his, by `day|half` */
function leavePicture(): Map<string, Said> {
  const out = new Map<string, Said>()
  for (const d of DAYS) for (const r of leaveInputsAt(P, iso(d)) as any[]) for (const h of halvesOfRow(r))
    out.set(`${d}|${h}`, { remarks: remarksTyped(r.remarks, r) || '—', till: tillShown(r) ? 'shown' : 'hidden', documents: docsWords(rowDocIds(r).length), kind: String(r.type), whole: !!r.allday })
  return out
}
/* …and what stands on every half-day: the approved leave, else a bid of his */
function standingPicture(): Map<string, Said> {
  const out = new Map<string, Said>()
  for (const d of DAYS) for (const r of recordsAt(P, iso(d)) as any[]) {
    if (r.kind !== 'request') continue
    const c = parseCell(r.code)!
    for (const h of c.portion === 'am' ? ['am'] : c.portion === 'pm' ? ['pm'] : ['am', 'pm'])
      out.set(`${d}|${h}`, { remarks: remarksTyped(r.remarks ?? '') || '—', till: (r.till ?? true) ? 'shown' : 'hidden', documents: docsWords((r.docIds ?? []).length), kind: c.type, whole: c.portion === 'full', ...(r.state === 'refused' ? { refused: String(r.id) } : {}) })
  }
  for (const [k, v] of leavePicture()) out.set(k, v)
  return out
}
const FIELDS = ['remarks', 'till date', 'documents'] as const
const fieldOf = (s: Said, f: typeof FIELDS[number]) => (f === 'till date' ? s.till : f === 'remarks' ? s.remarks : s.documents)
/* what the promise owes: `kind|field|from|to|day` for every day a half of which said one thing and now says another, leave or
   bid (D4417), the kind with its half unless the day was whole and still is (D4419). A refused bid that new leave replaced is owed nothing: it has a line of its own (D4098) */
function owed(after: Map<string, Said>, stood: Map<string, Said>): string[] {
  const out = new Set<string>()
  for (const [k, b] of stood) {
    const a = after.get(k)
    if (!a) continue                                // the leave left that half-day: its own line says so
    if (b.refused && a.refused !== b.refused) continue
    const kind = b.whole && a.whole ? a.kind : `${a.kind} (${k.split('|')[1]!.toUpperCase()})`
    for (const f of FIELDS) if (fieldOf(b, f) !== fieldOf(a, f)) out.add(`${kind}|${f}|${fieldOf(b, f)}|${fieldOf(a, f)}|${k.split('|')[0]}`)
  }
  return [...out].sort()
}

/* ---- the history, as its readers find a line: by the days it touches ---- */
const WORDS = / · (remarks|till date|documents)$/
const lines = (): ELogRow[] => { elogFlush(); return ELOG.rows.filter(r => r.sect === 'abs' && r.sub === P) }
const wordLines = () => lines().filter(r => !r.rv && WORDS.test(r.lbl))
const daysOf = (r: ELogRow) => DAYS.filter(d => rowTouches(r, iso(d)))
/* (a bid's line speaks in the war's voice, "Leave War · Ranger · LL 20 Jul · remarks", and names no input) */
const BIDS = /^Leave War · Ranger · /
const kindOf = (r: ELogRow) => /^(?:Leave War · )?Ranger · (\w+(?: \([AP]M\))?) /.exec(r.lbl)![1]!
/* what the history tells: the same `kind|field|from|to|day`, one a day a line touches — and never the same thing twice */
function toldNow(): string[] {
  const out: string[] = []
  for (const r of wordLines()) for (const d of daysOf(r)) out.push(`${kindOf(r)}|${WORDS.exec(r.lbl)![1]}|${r.from}|${r.to}|${d}`)
  expect(new Set(out).size, `nothing told twice: ${JSON.stringify(out)}`).toBe(out.length)
  return out.sort()
}
/* days as a line's words name them: "20 Jul", "20 Jul–22 Jul", "20 Jul, 22 Jul" */
const named = (ds: number[]): string => {
  const runs: number[][] = []
  for (const d of ds) { const last = runs[runs.length - 1]; if (last && last[last.length - 1] === d - 1) last.push(d); else runs.push([d]) }
  return runs.map(r => (r.length > 1 ? `${r[0]} Jul–${r[r.length - 1]} Jul` : `${r[0]} Jul`)).join(', ')
}
/* the lines as the table writes them: [kind, field, from, to, days] — and each line's WORDS name exactly the days a reader
   finds it on (a line found from 22 Jul that reads "20 Jul" tells the day wrong) */
type Line = [string, string, string, string, number[]]
const wrote = (): Line[] => wordLines().map(r => {
  expect(r.lbl, 'its words name its days').toBe(`${BIDS.test(r.lbl) ? 'Leave War · ' : ''}Ranger · ${kindOf(r)} ${named(daysOf(r))} · ${WORDS.exec(r.lbl)![1]}`)
  return [kindOf(r), WORDS.exec(r.lbl)![1]!, r.from, r.to, daysOf(r)] as Line
}).sort((x, y) => JSON.stringify(x) < JSON.stringify(y) ? -1 : 1)
const DECISION = / approved on the Leave War · | approval taken back — | approved leave deleted on the Leave War · | moved on the Leave War · /
const decisions = () => lines().filter(r => !r.rv && DECISION.test(r.lbl)).length
const undoDays = (dir: 'undo' | 'redo') => { elogFlush(); return [...new Set(ELOG.rows.filter(r => r.rv === dir).flatMap(daysOf))].sort((a, b) => a - b) }

type Case = {
  name: string
  /** the world before the press */
  given: () => void
  press: () => void
  /** the words' lines, by hand: [kind, field, from, to, days] */
  lines: Line[]
  /** the decision's own lines */
  decisions: number
  /** a Move carries days: the day-by-day picture cannot be read across it, and a Move changes no words */
  moved?: boolean
  /** days no line of the step may touch — its Undo's and its Redo's own lines too */
  untouched?: number[]
}
const TRIP = { remarks: 'Trip' }, DENTIST = { remarks: 'Dentist' }
const three = () => hold([20, 21, 22], 'LL', TRIP)
const table: Case[] = [
  /* ---- an approval that joins (the bid's own changed remark and tick are told on its own day: D4417) ---- */
  { name: 'join the leave before: each on its own day', given: () => { hold([20], 'LL', DENTIST); bid(21) }, press: () => approve([20, 21], typed('Private')),
    lines: [['LL', 'remarks', 'Dentist', 'Private', [20]], ['LL', 'remarks', '—', 'Private', [21]]], decisions: 1 },
  { name: 'join the leave after', given: () => { bid(20); hold([21], 'LL', TRIP) }, press: () => approve([20, 21], typed('Private')),
    lines: [['LL', 'remarks', 'Trip', 'Private', [21]], ['LL', 'remarks', '—', 'Private', [20]]], decisions: 1 },
  { name: 'join both sides, different old words: each on its own day', given: () => { hold([20], 'LL', DENTIST); bid(21); hold([22], 'LL', TRIP) }, press: () => approve([20, 21, 22], typed('Private')),
    lines: [['LL', 'remarks', 'Dentist', 'Private', [20]], ['LL', 'remarks', 'Trip', 'Private', [22]], ['LL', 'remarks', '—', 'Private', [21]]], decisions: 1 },
  { name: 'join both sides, the same old words: one line, on the two days that held them', given: () => { hold([20], 'LL', TRIP); bid(21); hold([22], 'LL', TRIP) }, press: () => approve([20, 21, 22], typed('Private')),
    lines: [['LL', 'remarks', 'Trip', 'Private', [20, 22]], ['LL', 'remarks', '—', 'Private', [21]]], decisions: 1 },
  { name: 'join both sides, only one side\'s words change', given: () => { hold([20], 'LL', { remarks: 'Private' }); bid(21); hold([22], 'LL', TRIP) }, press: () => approve([21, 22], typed('Private')),
    lines: [['LL', 'remarks', 'Trip', 'Private', [22]], ['LL', 'remarks', '—', 'Private', [21]]], decisions: 1 },
  { name: 'join both sides, nobody\'s words change: no words line', given: () => { hold([20], 'LL', TRIP); bid(21, 'LL', TRIP); hold([22], 'LL', TRIP) }, press: () => approve([21], typed()),
    lines: [], decisions: 1 },
  { name: 'join with the remark, the till date and a document changed', given: () => { hold([20], 'LL', TRIP); bid(21) }, press: () => approve([20, 21], typed('Private', false, ['doc-a'])),
    lines: [['LL', 'documents', 'none', '1 document', [20, 21]], ['LL', 'remarks', 'Trip', 'Private', [20]], ['LL', 'remarks', '—', 'Private', [21]], ['LL', 'till date', 'shown', 'hidden', [20, 21]]], decisions: 1 },
  /* ---- a refusal that cuts ---- */
  { name: 'refuse the first day with words: one line, on all three days', given: three, press: () => refuse([20], typed('Private')),
    lines: [['LL', 'remarks', 'Trip', 'Private', [20, 21, 22]]], decisions: 1 },
  { name: 'refuse the middle day with words', given: three, press: () => refuse([21], typed('Private')),
    lines: [['LL', 'remarks', 'Trip', 'Private', [20, 21, 22]]], decisions: 1 },
  { name: 'refuse the last day with words', given: three, press: () => refuse([22], typed('Private')),
    lines: [['LL', 'remarks', 'Trip', 'Private', [20, 21, 22]]], decisions: 1 },
  { name: 'refuse the middle day without words: no words line', given: three, press: () => refuse([21], typed()),
    lines: [], decisions: 1 },
  { name: 'refuse the whole leave with words: its days are bids now, and still told', given: three, press: () => refuse([20, 21, 22], typed('Private')),
    lines: [['LL', 'remarks', 'Trip', 'Private', [20, 21, 22]]], decisions: 1 },
  { name: 'refuse the middle day with the till date turned and a document added', given: three, press: () => refuse([21], typed('', false, ['doc-a'])),
    lines: [['LL', 'documents', 'none', '1 document', [20, 21, 22]], ['LL', 'till date', 'shown', 'hidden', [20, 21, 22]]], decisions: 1 },
  { name: 'the middle day sent back to a bid with words', given: three, press: () => backToBid([21], typed('Private')),
    lines: [['LL', 'remarks', 'Trip', 'Private', [20, 21, 22]]], decisions: 1 },
  /* ---- two halves of one day ---- */
  { name: 'two approved halves of two kinds refused with words: a line each', given: () => { hold([20], '*LL', { remarks: 'Old' }); hold([20], 'OL*', { remarks: 'Old' }) }, press: () => refuse([20, 21], typed('Private')),
    lines: [['LL (AM)', 'remarks', 'Old', 'Private', [20]], ['OL (PM)', 'remarks', 'Old', 'Private', [20]]], decisions: 2 },
  { name: 'two approved halves of one kind, different old words, refused with words', given: () => { hold([20], '*LL', DENTIST); hold([20], 'LL*', TRIP) }, press: () => refuse([20], typed('Private')),
    lines: [['LL (AM)', 'remarks', 'Dentist', 'Private', [20]], ['LL (PM)', 'remarks', 'Trip', 'Private', [20]]], decisions: 2 },
  { name: 'two approved halves of one kind, the same old words: a line each, by its half (D4419)', given: () => { hold([20], '*LL', { remarks: 'Old' }); hold([20], 'LL*', { remarks: 'Old' }) }, press: () => wordsAlone([20], typed('Private')),
    lines: [['LL (AM)', 'remarks', 'Old', 'Private', [20]], ['LL (PM)', 'remarks', 'Old', 'Private', [20]]], decisions: 0 },
  { name: 'two approved halves refused without words: no words line', given: () => { hold([20], '*LL', { remarks: 'Old' }); hold([20], 'OL*', { remarks: 'Old' }) }, press: () => refuse([20], typed()),
    lines: [], decisions: 2 },
  /* ---- words alone ---- */
  { name: 'words alone over two leaves with a gap between: one line, the gap day untouched', given: () => { hold([20], 'LL', TRIP); hold([22], 'LL', TRIP) }, press: () => wordsAlone([20, 21, 22], typed('Private')),
    lines: [['LL', 'remarks', 'Trip', 'Private', [20, 22]]], decisions: 0, untouched: [21] },
  { name: 'the till date alone turned on a two-day leave, one of its days dragged: told on both its days', given: () => hold([20, 21], 'LL', TRIP), press: () => wordsAlone([20], typed('', false)),
    lines: [['LL', 'till date', 'shown', 'hidden', [20, 21]]], decisions: 0 },
  { name: 'words alone over a leave and a bid: each tells its own words', given: () => { hold([20], 'LL', TRIP); bid(22, 'LL', { remarks: 'Mine' }) }, press: () => wordsAlone([20, 21, 22], typed('Private')),
    lines: [['LL', 'remarks', 'Mine', 'Private', [22]], ['LL', 'remarks', 'Trip', 'Private', [20]]], decisions: 0 },
  /* ---- Move, Delete, a replaced refusal ---- */
  { name: 'two leaves moved together, one landing on the other\'s old day: no words line', given: () => { hold([20], 'LL', { remarks: 'Wedding' }); hold([22], 'LL', DENTIST) }, press: () => move([20, 22], 2),
    lines: [], decisions: 1, moved: true },
  { name: 'the middle day of a leave moved away: no words line', given: three, press: () => move([21], 3),
    lines: [], decisions: 1, moved: true },
  { name: 'the middle day deleted: no words line', given: three, press: () => del([21]),
    lines: [], decisions: 1 },
  { name: 'Auto-approve over a refused bid beside approved leave: the refusal\'s words are no line', given: () => { hold([20], 'LL', DENTIST); bid(21, 'LL', { remarks: 'No' }); expect(setBidStates(cells(21), 'refused').decided).toBe(1) },
    press: () => autoApprove([20, 21], 'LL', typed('Private')),
    lines: [['LL', 'remarks', 'Dentist', 'Private', [20]]], decisions: 1 },
]

describe('every press: each old value told once, on the days that held it; Undo and Redo the same', () => {
  it.each(table)('$name', c => {
    signInAs('saber')
    c.given()
    elogClear()
    const stood = standingPicture()
    c.press()
    const after = standingPicture()
    /* by hand, and by the test's own picture of the days */
    expect(wrote()).toEqual(c.lines)
    if (!c.moved) expect(toldNow()).toEqual(owed(after, stood))
    expect(decisions(), JSON.stringify(lines().map(r => r.lbl))).toBe(c.decisions)
    const first = lines().filter(r => !r.rv).map(r => [r.lbl, r.from, r.to, daysOf(r)])
    const touched = [...new Set(lines().filter(r => !r.rv).flatMap(daysOf))].sort((a, b) => a - b)
    /* Undo: everything back, the forward lines kept, its own line on every day the step told */
    expect(globalUndo().ok).toBe(true)
    expect([...standingPicture()]).toEqual([...stood])
    expect(undoDays('undo')).toEqual(expect.arrayContaining(touched))
    /* Redo: the same again, nothing told a second time, its own line on the same days as the Undo's */
    expect(globalRedo().ok).toBe(true)
    expect([...standingPicture()]).toEqual([...after])
    expect(lines().filter(r => !r.rv).map(r => [r.lbl, r.from, r.to, daysOf(r)])).toEqual(first)
    expect(undoDays('redo')).toEqual(undoDays('undo'))
    elogFlush()
    for (const d of c.untouched ?? []) expect(ELOG.rows.filter(r => rowTouches(r, iso(d))).map(r => r.lbl), `${d} Jul is no day of this step`).toEqual([])
  })
})

describe('a leave across the day he changes squadron: each squadron\'s history tells its own days', () => {
  /* Ranger's approved LL 15 to 17 Jul; he is 149's from Thu 16 Jul */
  const world = () => {
    signInAs('saber')
    hold([15, 16, 17], 'LL', TRIP)
    expect(acrossMove(P, 'u142', 'u149')).toMatchObject({ moveDay: iso(16) })
    elogClear()
  }
  const inUnit = (u: string) => { enterSquadron(u); return wrote() }
  it.each([
    ['his words saved alone', () => wordsAlone([15], typed('Private'))],
    ['the day before his move refused with words', () => refuse([15], typed('Private'))],
  ] as const)('%s', (_name, press) => {
    world()
    press()
    expect(inUnit('u142')).toEqual([['LL', 'remarks', 'Trip', 'Private', [15]]])
    expect(inUnit('u149')).toEqual([['LL', 'remarks', 'Trip', 'Private', [16, 17]]])
    enterSquadron('u142')
    expect(globalUndo().ok).toBe(true)
    expect(globalRedo().ok).toBe(true)
    for (const u of ['u142', 'u149']) {
      enterSquadron(u)
      expect(wrote(), `${u}: nothing told a second time`).toHaveLength(1)
      elogFlush()
      expect(ELOG.rows.filter(r => r.rv).map(r => r.rv), `${u}: the Undo and the Redo are told here too`).toEqual(['undo', 'redo'])
    }
  })
})

describe('leave changed on the Inputs page says its words by its days too', () => {
  const file = (from: string, to: string, remarks: string) => {
    expect(commitInput(null, draftOf({ person: P, type: 'LL', date: from, endDate: to, yr: 2026, allday: true, remarks }), [P])).toBe(true)
    const r = INPUTS.find((x: any) => x.remarks === remarks && String(x.type) === 'LL')!
    elogClear()
    return r
  }
  it('its remark changed: one line, on its days', () => {
    signInAs('saber')
    const r = file('Jul 20', 'Jul 21', 'Trip')
    expect(commitInput(r, { ...draftOf(r), remarks: 'Private' }, [P])).toBe(true)
    expect(wrote()).toEqual([['LL', 'remarks', 'Trip', 'Private', [20, 21]]])
  })
  it('made longer and its remark changed in one save: the remark is told on the days that held the old one', () => {
    signInAs('saber')
    const r = file('Jul 20', 'Jul 21', 'Trip')
    expect(commitInput(r, { ...draftOf(r), end: iso(23), remarks: 'Private' }, [P])).toBe(true)
    expect(wrote()).toEqual([['LL', 'remarks', 'Trip', 'Private', [20, 21]]])
    expect(lines().filter(x => / · dates$/.test(x.lbl))).toHaveLength(1)
  })
  it('moved to other days and its remark changed in one save: still told, on the days that held the old one', () => {
    signInAs('saber')
    const r = file('Jul 20', 'Jul 21', 'Trip')
    expect(commitInput(r, { ...draftOf(r), start: iso(23), end: iso(24), remarks: 'Private' }, [P])).toBe(true)
    expect(wrote()).toEqual([['LL', 'remarks', 'Trip', 'Private', [20, 21]]])
  })
  it('a medical filed over the middle day cuts the leave in two: no words changed, no words line', () => {
    signInAs('saber')
    hold([20, 21, 22], 'LL', TRIP)
    elogClear()
    expect(commitInput(null, draftOf({ person: P, type: 'HL', date: 'Jul 21', yr: 2026, allday: true, remarks: 'Flu' }), [P])).toBe(true)
    expect([20, 21, 22].map(d => leaveInputsAt(P, iso(d)).filter((x: any) => x.type === 'LL').map((x: any) => x.remarks))).toEqual([['Trip'], [], ['Trip']])
    expect(wrote()).toEqual([])
  })
})
