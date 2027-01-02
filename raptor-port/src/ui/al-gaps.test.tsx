// @vitest-environment jsdom
/* [AL-LOOK] STEP 7 — [AL-MARK-GAPS] (plan 2026-11-27-al-look-plan.md §3 step 7; roll-call 24, 24a, 24b). A change counted
   and listed as pending on a published day that wore no amendment mark in any look:
   - a wave's Traffic (its airspace bookings, filed under `tr:<day>.<wave>` by the Traffic window, Modals.tsx airEdit):
     the word "Traffic" on the wave's button takes the colour and line (his D2976) on EVERY page that shows the day —
     Edit Schedule, View-only Sched, the working board — and where the board draws no button (a look back, a read-only
     board) the word "Traffic" itself, marked, a word not a button (his D3014, narrowing D2976).
   Each in its three states: waiting (data-aln), newest (data-alc), older (data-alc + data-alo); nothing on a draft day. */
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { noRecordAsked } from '../testing/record-rule'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED, signOf, setDayApproved, markEdit, dayShownPendCount } from '../engine/publish'
import { validate } from '../engine/validate'
import { initStore, writeText } from '../state/store'
import { commitPublishALDay, schedWrite, SCHED_TYPES } from '../state/sched-commit'
import { setSession } from '../state/auth'
import { setPage, DPREV, VWORK, setUnpubArm, setRestArm } from '../state/view'
import { dayHTML, viewDayHTML, withDaySnap } from './html'
import { boardHTML } from './board'
import { toggleOilMode, oilModeOn } from './oilmode'

const MON = 0
const TRAFFIC = `tr:${MON}.0`, TIME = `gr:${MON}.0.str`
let pristine: any[], inputs0: string

const sign = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }
const publishDay = (di: number) => { sign(di); setDayApproved(di, true) }
const publishAL = (di: number) => { sign(di); expect((commitPublishALDay(di) as any).ok, 'AL published').toBe(true) }
const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
const weekEdit = () => { setPage('editsched'); return el(dayHTML(MON, true, true)) }
const board = () => { setPage('editsched'); return el(boardHTML(MON)) }
const viewFace = () => { setPage('viewsched'); try { return el(viewDayHTML(MON)) } finally { setPage('editsched') } }
const alId = (n: number) => SCHED.als.find((a: any) => +a.di === MON && +a.seq === n).id
const state = (e: Element | null | undefined) => !e ? 'none'
  : e.getAttribute('data-aln') ? `W${e.getAttribute('data-aln')}` : e.getAttribute('data-alc') ? `${e.getAttribute('data-alo') ? 'O' : 'N'}${e.getAttribute('data-alc')}` : 'unmarked'
/* the published day, the change waiting (W1), out as AL1 (N1), then AL2 changes something else (O1) */
function walk(change: () => void, read: () => (Element | null | undefined)[]) {
  publishDay(MON)
  change()
  const w = read().map(state)
  publishAL(MON)
  const n = read().map(state)
  writeText(TIME, '0915'); publishAL(MON)
  const o = read().map(state)
  return { w, n, o }
}

beforeAll(() => {
  initStore()
  setSession({ user: 'ad', role: 'admin' } as any)
  pristine = structuredClone(DAYS)
  inputs0 = JSON.stringify(INPUTS)
})
beforeEach(() => {
  DAYS.length = 0; structuredClone(pristine).forEach((d: any) => DAYS.push(d))
  INPUTS.length = 0; JSON.parse(inputs0).forEach((i: any) => INPUTS.push(i))
  SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}; SCHED.als = []
  SCHED.al = 0; SCHED.dayOK = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.orig = {}; SCHED.cur = {}
  SCHED.drafts = {}; SCHED.curDraft = {}; SCHED.retired = {}; SCHED.correcting = {}
  DPREV.clear(); VWORK.clear()
  setUnpubArm(null); setRestArm(null, null)
  if (oilModeOn(MON)) toggleOilMode(MON)
  setPage('editsched')
  validate()
})

/* The outside squadron's typed sim crew name (a sim row's free-text `who`, roll-call 25): no screen types it, but a change
   that arrives through the text funnel (`sr:<day>.<kind>.<row>.who`) left no mark to read — the day's check of its
   waiting marks (engine/drafts.ts reconcileIssuedMarks) dropped that key as in neither document, because the day's record
   (engine/restore.ts dayKeys) files the crew name inside the row's label key, with its CX, flag and CX reason. So it is
   marked under that label key — the key the record, the pending list and a plan switch's re-marking already file it
   under (engine/slots.ts txtSet) — and the crew name's words read their mark from it, on the week and the board. */
describe('[AL-LOOK] step 7 — the typed sim crew name (roll-call 25)', () => {
  const ri = () => (DAYS[MON] as any).sims.oft.findIndex((r: any) => typeof r.who === 'string' && r.who)
  const WHO = () => `sr:${MON}.oft.${ri()}.who`
  const crew = (root: Element) => [...root.querySelectorAll('.itxt')].find(e => /SQN/.test(e.textContent || ''))
  it('the seed has a sim row with a typed crew name', () => expect(ri()).toBeGreaterThanOrEqual(0))
  it('changed on a published day: the crew name on Edit Schedule, the working draft and the board carries W, N, O', () => {
    const r = walk(() => expect(writeText(WHO(), 'OTHER SQN')).toBe(true), () => {
      VWORK.add(MON); const draft = crew(viewFace()); VWORK.clear()
      return [crew(weekEdit()), draft, crew(viewFace()), crew(board())]
    })
    expect(r.w, 'waiting: Edit Schedule, the working draft, the issued face (unmarked, still the old name), the board').toEqual(['W1', 'W1', 'unmarked', 'W1'])
    expect(r.n).toEqual(['N1', 'N1', 'N1', 'N1'])
    expect(r.o).toEqual(['O1', 'O1', 'O1', 'O1'])
    expect(crew(weekEdit())?.textContent).toBe('OTHER SQN')
    const look = el(withDaySnap(MON, alId(1), () => boardHTML(MON, true)))
    expect(state(crew(look)), 'a look back at AL1 on the board: its newest').toBe('N1')
  })
  it('typed back to what was published: the waiting mark goes; a draft day: no mark', () => {
    publishDay(MON)
    expect(writeText(WHO(), 'OTHER SQN')).toBe(true)
    expect(state(crew(weekEdit()))).toBe('W1')
    expect(writeText(WHO(), 'EXT SQN')).toBe(true)
    expect(state(crew(weekEdit())), 'back as published: nothing waits').toBe('unmarked')
    expect(state(crew(board()))).toBe('unmarked')
    SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.pending = {}; SCHED.changes = {}; SCHED.als = []
    expect(writeText(WHO(), 'DRAFT SQN')).toBe(true)
    expect(state(crew(weekEdit())), 'a draft day').toBe('unmarked')
    expect(state(crew(board()))).toBe('unmarked')
  })
  /* THE FIX LIST'S ITEM 2 (Astra 7): the crew name's mark is raised under the row's label key so a published day can
     mark it, but on a day never published that folded two edits into one: a sim's label typed over and its crew name
     typed over counted ONE change. A draft day counts each edit, as before the look */
  it('a day never published: the label and the crew name typed over count two changes, as before', () => {
    expect(writeText(`sr:${MON}.oft.${ri()}.label`, 'EP-9')).toBe(true)
    expect(writeText(WHO(), 'OTHER SQN')).toBe(true)
    expect(dayShownPendCount(MON), 'two edits, two changes').toBe(2)
  })
})

describe('[AL-LOOK] step 7 — a wave\'s changed Traffic (D2976, D3014)', () => {
  /* the Traffic window's own write (Modals.tsx airEdit): the list changed in place, its key marked, one command */
  const setTraffic = (lines: string[]) => {
    const w = (DAYS[MON] as any).waves[0], was = ((w.traffic || []) as string[]).join(' · ')
    schedWrite(SCHED_TYPES.text, () => { w.traffic = lines; markEdit(TRAFFIC, was, lines.join(' · ')) }, { key: TRAFFIC })
  }
  const btn = (root: Element) => root.querySelector(`.airbtn[data-air="${MON}|0"]`)
  it('the "Traffic" button on Edit Schedule, View-only Sched and the working board carries W, N, O', () => {
    const r = walk(() => setTraffic(['R2501 0900-1100 FL100-250']), () => {
      VWORK.add(MON); const draft = btn(viewFace()); VWORK.clear()
      return [btn(weekEdit()), draft, btn(viewFace()), btn(board())]
    })
    expect(r.w, 'waiting: Edit Schedule, the working draft, the issued face (unmarked), the board').toEqual(['W1', 'W1', 'unmarked', 'W1'])
    expect(r.n).toEqual(['N1', 'N1', 'N1', 'N1'])
    expect(r.o).toEqual(['O1', 'O1', 'O1', 'O1'])
    expect(btn(weekEdit())?.textContent, 'its words unchanged').toBe('Traffic')
  })
  it('a look back on the board: the word "Traffic", marked, not a button; an untouched wave shows none, as today', () => {
    walk(() => setTraffic(['R2501 0900-1100 FL100-250']), () => [])
    const look = el(withDaySnap(MON, alId(1), () => boardHTML(MON, true)))
    expect(look.querySelector('.airbtn'), 'no button in a look').toBeNull()
    const word = look.querySelector('.airw')
    expect(word?.textContent).toBe('Traffic')
    expect(word?.tagName, 'a word, not a button').toBe('SPAN')
    expect(state(word), 'AL1, that look\'s newest').toBe('N1')
    expect(look.querySelectorAll('.airw').length, 'only the changed wave').toBe(1)
  })
  it('the board in OIL mode draws no Traffic word, as before; leaving the mode brings the marked button back (D3019)', () => {
    walk(() => setTraffic(['R2501 0900-1100 FL100-250']), () => [])
    expect(state(btn(board())), 'out of the mode: the marked button').toBe('O1')
    toggleOilMode(MON)
    expect(oilModeOn(MON)).toBe(true)
    const b = board()
    expect(b.querySelector('.airw'), 'no Traffic word in the mode').toBeNull()
    expect(btn(b), 'no Traffic button in the mode').toBeNull()
    expect([...b.querySelectorAll('[data-alc],[data-aln]')].some(e => /Traffic/.test(e.textContent || '')), 'no marked Traffic').toBe(false)
    toggleOilMode(MON)
    expect(state(btn(board())), 'back after it').toBe('O1')
  })
  it('a draft day: no mark on the button', () => {
    setTraffic(['R2501 0900-1100 FL100-250'])
    expect(state(btn(weekEdit()))).toBe('unmarked')
    expect(state(btn(board()))).toBe('unmarked')
  })
})

/* THE FIX LIST'S ITEM 9 (Astra 8; performance.md Part 1): every waiting mark asked for the next amendment's number, and
   that number walks the whole amendment list — once per waiting cell, each paint. It is worked out once per day per
   paint: the walks of the list during one paint of the day do not grow with the number of waiting changes */
describe('[AL-LOOK] fix 9 — the next amendment\'s number once per day per paint', () => {
  const walks = (n: number) => {
    publishDay(MON); publishAL(MON)                                   // AL1 out: the list holds an amendment
    for (let i = 0; i < n; i++) expect(writeText(`gr:${MON}.${i}.str`, `0${i + 1}15`)).toBe(true)
    const a = SCHED.als as any, f = a.forEach; let c = 0
    a.forEach = function (...x: any[]) { c++; return f.apply(this, x) }
    try { setPage('editsched'); dayHTML(MON, true, true) } finally { a.forEach = f }
    return c
  }
  it('one waiting change and six: the same number of walks', () => {
    noRecordAsked('the week is put back by hand between the two counts')
    const one = walks(1)
    DAYS.length = 0; structuredClone(pristine).forEach((d: any) => DAYS.push(d))
    SCHED.pending = {}; SCHED.changes = {}; SCHED.als = []; SCHED.dayOK = {}; SCHED.sign = {}; SCHED.orig = {}; SCHED.cur = {}
    const six = walks(6)
    expect(six, `walks of the amendment list in one paint (one waiting: ${one})`).toBe(one)
  })
})

/* THE WALK'S FAULT 3 (1 Dec 26, docs/handpass/2026-12-01-al-look.md; his D2977, D2618, D2619): one changed in-time line
   marked the whole in-time block — the unchanged line beside it, the ✕ buttons and the warning under them all underlined,
   while the changed words kept their own cream colour. A wave's in-time lines are filed under ONE key (`it:<day>.<wave>`,
   ui/textedit.ts), so the block carries no mark now: each line that differs from the version before the amendment (the
   issued version, for a change still waiting) carries the key's mark on its own words, the others none. Where no line's
   words differ — a line deleted, or the lines only put in another order — every line left carries it, as the one change
   it is (a choice put to him with the fix). Each face in its three states, and a look back. */
describe('[AL-LOOK] walk fault 3 — a changed in-time line is marked alone (D2977, D2618, D2619)', () => {
  const IT = `it:${MON}.0`
  const setLines = (lines: string[]) => {
    const w = (DAYS[MON] as any).waves[0], was = ((w.intimes || []) as string[]).join(', ')
    schedWrite(SCHED_TYPES.text, () => { w.intimes = lines; markEdit(IT, was, lines.join(', ')) }, { key: IT })
  }
  const block = (root: Element) => root.querySelector(`.intimes[data-warnkey="${IT}"]`)
  /* the block, then each line's own element: a read-only <span>, Edit Schedule's .itline, the board's .itline in its row */
  const parts = (root: Element) => { const b = block(root)
    return b ? [b, ...b.querySelectorAll(':scope > span:not(.reporting-feedback), .itline')] : [] }
  const read = (root: Element) => parts(root).map(state)
  const U = 'unmarked'
  it('the seed\'s first wave has two in-time lines', () => expect(((DAYS[MON] as any).waves[0].intimes || []).length).toBe(2))
  it('Edit Schedule, View-only Sched\'s two faces and the board: the changed line carries W, N, O; the block and the other line nothing', () => {
    const two = (DAYS[MON] as any).waves[0].intimes[1]
    const r = walk(() => setLines(['0945H: FIRST WAVE VL IN TIME + WX/NOTAMS', two]), () => {
      VWORK.add(MON); const draft = viewFace(); VWORK.clear()
      return [weekEdit(), draft, viewFace(), board()].flatMap(f => { const p = parts(f); return [p[0], p[1], p[2]] })
    })
    expect(r.w, 'waiting: Edit Schedule, the working draft, the issued face, the board — block, line 1, line 2').toEqual([U, 'W1', U, U, 'W1', U, U, U, U, U, 'W1', U])
    expect(r.n, 'AL1 out').toEqual([U, 'N1', U, U, 'N1', U, U, 'N1', U, U, 'N1', U])
    expect(r.o, 'AL2 out: AL1 older').toEqual([U, 'O1', U, U, 'O1', U, U, 'O1', U, U, 'O1', U])
    const wk = weekEdit()
    expect([...block(wk)!.querySelectorAll('.itx,.reporting-feedback')].some(e => e.hasAttribute('data-alc') || e.hasAttribute('data-aln')), 'the ✕ and the warning carry no mark').toBe(false)
    expect(read(el(withDaySnap(MON, alId(1), () => boardHTML(MON, true)))), 'a look back on the board at AL1').toEqual([U, 'N1', U])
  })
  it('a line deleted, none changed: the line left carries the mark, the block none', () => {
    publishDay(MON)
    setLines([(DAYS[MON] as any).waves[0].intimes[0]])
    expect(read(weekEdit())).toEqual([U, 'W1'])
  })
  it('a draft day: no mark on the block or a line', () => {
    setLines(['0945H: FIRST WAVE VL IN TIME + WX/NOTAMS', (DAYS[MON] as any).waves[0].intimes[1]])
    expect(read(weekEdit()).every(s => s === U)).toBe(true)
  })
  /* THE FIX READS' CASE A (1 Dec 26, docs/superpowers/briefs/2026-12-01-al-look-fix-reads.md — Fable's finding 1, Opus's
     finding 2): the book keeps one number per key, so once AL2 changes line 2 the key reads AL2 and line 1 — changed at
     AL1, found unchanged in AL1's own version — lost every mark, where the step-2 table keeps it an older mark (AL1's
     colour, no line). Each line found in the version before the key's mark walks back through the day's versions by that
     version's own mark for the key, and carries the amendment it first differs at, older or newest by the version on
     screen. */
  it('AL1 changes line 1, AL2 changes line 2: line 1 keeps AL1\'s mark, older; line 2 AL2\'s, newest — every face, and a look back at AL1 and at AL2', () => {
    const [one, two] = (DAYS[MON] as any).waves[0].intimes as string[]
    publishDay(MON)
    setLines(['0945H: FIRST WAVE VL IN TIME + WX/NOTAMS', two!]); publishAL(MON)
    setLines(['0945H: FIRST WAVE VL IN TIME + WX/NOTAMS', '1015H: SECOND LINE CHANGED']); publishAL(MON)
    expect(one).not.toBe('0945H: FIRST WAVE VL IN TIME + WX/NOTAMS')
    VWORK.add(MON); const draft = viewFace(); VWORK.clear()
    for (const [face, f] of [['Edit Schedule', weekEdit()], ['the working draft', draft], ['the issued face', viewFace()], ['the board', board()]] as const)
      expect(read(f), face).toEqual([U, 'O1', 'N2'])
    expect(read(el(withDaySnap(MON, alId(2), () => boardHTML(MON, true)))), 'a look back at AL2, the board').toEqual([U, 'O1', 'N2'])
    expect(read(el(withDaySnap(MON, alId(2), () => dayHTML(MON, false, true)))), 'a look back at AL2, the week').toEqual([U, 'O1', 'N2'])
    expect(read(el(withDaySnap(MON, alId(1), () => boardHTML(MON, true)))), 'a look back at AL1, the board').toEqual([U, 'N1', U])
    expect(read(el(withDaySnap(MON, alId(1), () => dayHTML(MON, false, true)))), 'a look back at AL1, the week').toEqual([U, 'N1', U])
  })
  it('AL1 changes line 1, then line 2 is edited and waits: line 1 AL1\'s mark (the newest out), line 2 the waiting AL2', () => {
    const two = (DAYS[MON] as any).waves[0].intimes[1]
    publishDay(MON)
    setLines(['0945H: FIRST WAVE VL IN TIME + WX/NOTAMS', two]); publishAL(MON)
    setLines(['0945H: FIRST WAVE VL IN TIME + WX/NOTAMS', '1015H: SECOND LINE CHANGED'])
    VWORK.add(MON); const draft = viewFace(); VWORK.clear()
    for (const [face, f] of [['Edit Schedule', weekEdit()], ['the working draft', draft], ['the board', board()]] as const)
      expect(read(f), face).toEqual([U, 'N1', 'W2'])
    expect(read(viewFace()), 'the issued face: AL1 as issued, nothing waiting').toEqual([U, 'N1', U])
  })
  it('AL1 changes line 1, AL2 deletes line 2: the line left carries AL2\'s mark, as the one change (unchanged rule)', () => {
    const two = (DAYS[MON] as any).waves[0].intimes[1]
    publishDay(MON)
    setLines(['0945H: FIRST WAVE VL IN TIME + WX/NOTAMS', two]); publishAL(MON)
    setLines(['0945H: FIRST WAVE VL IN TIME + WX/NOTAMS']); publishAL(MON)
    expect(read(weekEdit())).toEqual([U, 'N2'])
  })
})
