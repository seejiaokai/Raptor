/* PHASE 1 of the published-schedule flagging build (spec §5.1/§5.5, F-1/CRP-002/
   CRP-004). validate() now computes TWO result bundles: WORKING (the live desk
   copy — the module globals, unchanged) and OFFICIAL (each approved day judged at
   its ISSUED/signed version). An unpublished amendment to a published day changes
   WORKING but NOT OFFICIAL until it is published. When no approved day diverges,
   OFFICIAL is the very same object as WORKING (the alias — drift-proof by
   construction, zero cost).

   Mock mechanics mirror weekctx.test.ts (a hand-built previous week seeds the
   loaded Monday's crew rest); approval mirrors publish.test.ts (sign + approve). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DAYS } from './data'
import { INPUTS } from './inputs'
import { setCurWeek } from './waves'
import { validate, officialWarn, officialRaw, workingWarn, restIfPlaced, runIfPlaced } from './validate'
import { SCHED, signOf, setDayApproved, dayCurVer, dayDelta } from './publish'
import { dayIssuedHTML, dayHTML, viewDayHTML } from '../ui/html'
import { DWOPEN, WFOCUS, focusWarn, setPage, VWORK } from '../state/view'
import { stashPut, stashClear } from './weekstash'
import { inpShow } from './events'
import { windowDiverges } from './weekctx'
import { autoAcceptInput } from './slots'
import { notYetSigned, dayHasChanges } from './publish'
import { verId, dayIso } from './verid'
import { setWorld, setFiling, clearFiling } from './world'
import { seedRunIn } from './weekctx'
import { VCONF } from './rules'
import { PEOPLE } from './people'

const { MOCKS, weekBundleMock } = vi.hoisted(() => {
  const MOCKS: Record<string, any> = {}
  const weekBundleMock = vi.fn((v: any) => MOCKS[v])
  return { MOCKS, weekBundleMock }
})
vi.mock('./weeks-data', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./weeks-data')>()
  return { ...actual, weekBundle: (v: any) => weekBundleMock(v) ?? actual.emptyWeek(v) }
})
// eslint-disable-next-line import/first
import { weekDateLabels, shiftWeekKey } from './weeks-data'
import { coverSans } from '../testing/sanscover'


const DOWS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const blankDay = (dow: string, dt: string): any =>
  ({ dow, dt, wc: '0 X 0 X 0', notes: [], allhands: [], waves: [], sims: { amt: [], oft: [] }, dutywaves: [], ground: [] })
const weekOf = (labels: string[], overrides: Record<number, any> = {}) => ({
  days: DOWS.map((dow, i) => ({ ...blankDay(dow, labels[i]), ...(overrides[i] || {}) })),
  dates: labels.slice(), inputs: [], seedSans: false,
})
const dutyRow = (id: string, str: string, end: string) =>
  ({ dutywaves: [{ label: 'Duty', rows: [{ role: 'SDO', id, str, end }] }] })

const BASE = '03/08/2026'
const wkFor = (i: number) => shiftWeekKey(BASE, i * 10)
const sign = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }

const DSNAP = JSON.stringify(DAYS)
const ISNAP = JSON.stringify(INPUTS)
function resetSched() {
  SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}; SCHED.als = []
  ;(SCHED as any).al = 0; SCHED.dayOK = {}; SCHED.sign = {}; SCHED.orig = {}; SCHED.cur = {}
  SCHED.drafts = {}; (SCHED as any).curDraft = {}
}
beforeEach(() => {
  DAYS.length = 0; JSON.parse(DSNAP).forEach((d: any) => DAYS.push(d))
  INPUTS.length = 0; JSON.parse(ISNAP).forEach((i: any) => INPUTS.push(i))
  resetSched()
})
afterEach(() => {
  DAYS.length = 0; JSON.parse(DSNAP).forEach((d: any) => DAYS.push(d))
  INPUTS.length = 0; JSON.parse(ISNAP).forEach((i: any) => INPUTS.push(i))
  resetSched()
  setCurWeek('13/07/2026'); validate()
})

/* puts `id` on the loaded Monday (DAYS[0]) wave 1 / formation 0, RCP seat.
   A ~06:00 report against a Sunday duty ending 23:00 (clear at 11:00) breaches;
   a mid-afternoon report (≥ 13:20 T/O with a blank brief) is clear. */
function flyMonday(id: string, to: string, ld: string, br = '') {
  ;(DAYS[0] as any).waves[0].intimes = [] // no instructed report in this default-brief/rest fixture
  const f = (DAYS[0] as any).waves[0].formations[0]
  f.to = to; f.ld = ld; f.br = br
  f.aircraft[0].w = id
}
const crMon = (w: any, id: string) => w.all.find((x: any) => x.code === 'CREW_REST' && (x.who || []).includes(id) && x.di === 0)

describe('Phase 1 — validate() computes WORKING and OFFICIAL bundles', () => {
  it('HIDDEN FIX — an unpublished amendment clears a breach in WORKING but OFFICIAL still shows it', () => {
    const WK = wkFor(0)
    MOCKS[shiftWeekKey(WK, -1)] = weekOf(weekDateLabels(shiftWeekKey(WK, -1)), { 6: dutyRow('waldo', '1900', '2300') })
    setCurWeek(WK)
    flyMonday('waldo', '06:00', '07:25')              // report ~03:40 vs clear 11:00 → breach
    expect(crMon(validate(), 'waldo'), 'baseline breach before publish').toBeTruthy()
    sign(0); setDayApproved(0, true)                  // freeze Monday at T/O 06:00
    ;(DAYS[0] as any).waves[0].formations[0].to = '14:00'   // working: pushed to a clear report
    ;(DAYS[0] as any).waves[0].formations[0].ld = '15:25'
    const w = validate()
    expect(crMon(w, 'waldo'), 'WORKING no longer breaches').toBeFalsy()
    expect(crMon(officialWarn(), 'waldo'), 'OFFICIAL still shows the frozen breach').toBeTruthy()
  })

  it('FRESH BREACH — an unpublished amendment ADDS a breach in WORKING that OFFICIAL does not have', () => {
    const WK = wkFor(1)
    MOCKS[shiftWeekKey(WK, -1)] = weekOf(weekDateLabels(shiftWeekKey(WK, -1)), { 6: dutyRow('waldo', '1900', '2300') })
    setCurWeek(WK)
    flyMonday('waldo', '14:00', '15:25')              // clear report → no breach
    validate()
    sign(0); setDayApproved(0, true)                  // freeze the clean Monday
    ;(DAYS[0] as any).waves[0].formations[0].to = '06:00'  // working: pulled early → breach
    ;(DAYS[0] as any).waves[0].formations[0].ld = '07:25'
    const w = validate()
    expect(crMon(w, 'waldo'), 'WORKING now breaches').toBeTruthy()
    expect(crMon(officialWarn(), 'waldo'), 'OFFICIAL (frozen clean) does not').toBeFalsy()
  })

  it('NO DIVERGENCE — with no unpublished amendment, OFFICIAL is the very same object as WORKING (aliased)', () => {
    const WK = wkFor(2)
    setCurWeek(WK)
    flyMonday('waldo', '12:00', '13:25')
    sign(0); setDayApproved(0, true)                  // approved, working == issued
    const w = validate()
    expect(officialRaw()).toBe(w)                     // same ref — zero cost, cannot drift
    /* …and the issued face's frozen warnings ([LEAVE-LATE-PUBLISHED], D179) read exactly what the day went out with,
       which on an unchanged day is WORKING's own slice — no phantom "warnings changed" */
    expect(JSON.parse(JSON.stringify(officialWarn().byDay[0] || null))).toEqual(JSON.parse(JSON.stringify(w.byDay[0] || null)))
    expect(dayDelta(0), 'nothing pending on the unchanged day').toEqual([])
  })

  it('NO APPROVED DAY — OFFICIAL aliases WORKING (nothing signed, no second document exists)', () => {
    const WK = wkFor(3)
    setCurWeek(WK)
    flyMonday('waldo', '06:00', '07:25')
    const w = validate()
    expect(officialWarn()).toBe(w)
  })
})

/* PHASE 2 (spec §5.4/§8, F-3/CRP-007). The view page's frozen issued face now
   OVERLAYS the OFFICIAL flags — the warning list, the puck rings and the trace
   box — on top of byte-frozen content. dayIssuedHTML is a pure string builder, so
   the whole surface is asserted on the rendered string here (no DOM needed). */
describe('Phase 2 — the published (view) face shows OFFICIAL flags on frozen content', () => {
  afterEach(() => DWOPEN.clear())

  it('a published day with a frozen crew-rest breach shows the warning on its issued face', () => {
    const WK = wkFor(10)
    MOCKS[shiftWeekKey(WK, -1)] = weekOf(weekDateLabels(shiftWeekKey(WK, -1)), { 6: dutyRow('waldo', '1900', '2300') })
    setCurWeek(WK)
    flyMonday('waldo', '06:00', '07:25')
    validate()
    sign(0); setDayApproved(0, true)
    DWOPEN.add(0)                                        // open the list so the row prose renders
    const issued = dayIssuedHTML(0)
    expect(issued, 'the warning header now renders on the frozen face').toContain('daywarn')
    expect(issued, "waldo's puck flags crew rest on the frozen face").toMatch(/data-person="waldo"[^>]*Crew rest/)
  })

  it('an unpublished fix clears WORKING but the issued face still shows the breach (the whole point)', () => {
    const WK = wkFor(11)
    MOCKS[shiftWeekKey(WK, -1)] = weekOf(weekDateLabels(shiftWeekKey(WK, -1)), { 6: dutyRow('waldo', '1900', '2300') })
    setCurWeek(WK)
    flyMonday('waldo', '06:00', '07:25')
    validate()
    sign(0); setDayApproved(0, true)                    // freeze the breach into the issued version
    ;(DAYS[0] as any).waves[0].formations[0].to = '14:00'   // working: fixed
    ;(DAYS[0] as any).waves[0].formations[0].ld = '15:25'
    validate()
    DWOPEN.add(0)
    const issued = dayIssuedHTML(0)
    const working = dayHTML(0, false)                    // the live working face (no official overlay)
    expect(issued, 'official/frozen face still flags waldo').toMatch(/data-person="waldo"[^>]*Crew rest/)
    expect(working, 'the working copy is clean — no crew-rest flag on waldo').not.toMatch(/data-person="waldo"[^>]*Crew rest/)
  })
})

/* PHASE 3 (spec §5.3/§14.1/§14.2, F-2/CRP-001). The OFFICIAL world resolves each
   NEIGHBOUR week's days at their SIGNED version too, so an unpublished amendment to
   a prior Sunday cannot silence the loaded Monday's official crew-rest bust — and
   the alias gate must widen over the whole dependency window, or a delta-free
   loaded week would alias OFFICIAL=WORKING and miss it. The prev week is hand-built
   as a STASH entry carrying both a WORKING Sunday and its issued snapshot. */
describe('Phase 3 — cross-week: OFFICIAL judges the loaded Monday against the SIGNED previous Sunday', () => {
  afterEach(() => stashClear())

  /* a stashed previous week whose Sunday is PUBLISHED (issued end `issuedEnd`)
     but whose WORKING copy has been amended to `workEnd` — the stash blob shape
     state/store.ts:weekStashSnap writes (short keys d/ok/cv/a/o/dr). */
  function stashPrevSunday(prevKey: string, workEnd: string, issuedEnd: string) {
    const labels = weekDateLabels(prevKey)
    const days = DOWS.map((dow, i) => ({ ...blankDay(dow, labels[i]) })) as any[]
    days[6] = { ...blankDay('Sunday', labels[6]), ...dutyRow('waldo', '08:00', workEnd) }
    const iso = dayIso(prevKey, 6)
    const id = verId(iso, 0)
    const issued = { ...blankDay('Sunday', labels[6]), ...dutyRow('waldo', '08:00', issuedEnd) }
    const sc = { dayOK: { 6: 1 }, cur: { 6: id }, als: [], orig: { 6: { id, d: issued, c: {}, fil: {} } }, drafts: {} }
    stashPut(prevKey, JSON.stringify({ d: days, ok: sc.dayOK, cv: sc.cur, a: sc.als, o: sc.orig, dr: sc.drafts }))
  }

  it("an unpublished amendment to the prev Sunday does NOT silence the loaded Monday's official bust", () => {
    const WK = wkFor(20)
    stashPrevSunday(shiftWeekKey(WK, -1), '15:20', '23:00')   // working amended clear; signed ends late
    setCurWeek(WK)
    flyMonday('waldo', '06:00', '07:25')                      // loaded Monday, NOT approved (delta-free loaded week)
    const w = validate()
    expect(crMon(w, 'waldo'), 'WORKING: the amended Sunday clears it').toBeFalsy()
    expect(crMon(officialWarn(), 'waldo'), 'OFFICIAL: the signed Sunday still busts it').toBeTruthy()
  })

  it("a signed prev Sunday's late finish flags the loaded Monday on BOTH worlds when working matches", () => {
    const WK = wkFor(21)
    stashPrevSunday(shiftWeekKey(WK, -1), '23:00', '23:00')   // working == signed, both late
    setCurWeek(WK)
    flyMonday('waldo', '06:00', '07:25')
    const w = validate()
    expect(crMon(w, 'waldo')).toBeTruthy()
    expect(crMon(officialWarn(), 'waldo')).toBeTruthy()
  })
})

/* PHASE 3b (Fable FR-002). The cross-week alias gate compares each neighbour approved
   day's FROZEN filing against the LIVE input acc — but navigation clears the live acc of
   every input not on the loaded week (store.ts applyWeekModel), so a published neighbour
   carrying an accepted activity ('g', now live '') would read as diverging on EVERY
   keystroke, forcing the second validate() pass with no amendment anywhere. A 'g' is
   per-week landing state; treat it as the same signed state as a navigation-cleared ''
   for the cross-week comparison (a real removal 'r' still diverges). */
describe('Phase 3b — a navigation-cleared neighbour landing does not force the official pass', () => {
  afterEach(() => stashClear())

  const stashSignedTraining = (prevKey: string, liveAcc: string) => {
    const labels = weekDateLabels(prevKey)
    const row = { prog: 'TRAINING', str: '08:00', end: '10:00', who: 'waldo', rmks: '', src: 'iTRN' }
    const working = DOWS.map((dow, i) => ({ ...blankDay(dow, labels[i]) })) as any[]
    working[6] = { ...blankDay('Sunday', labels[6]), ground: [row] }
    const id = verId(dayIso(prevKey, 6), 0)
    const issued = { ...blankDay('Sunday', labels[6]), ground: [row] }   // working == signed (no content delta)
    const sc = { dayOK: { 6: 1 }, cur: { 6: id }, als: [], orig: { 6: { id, d: issued, c: {}, fil: { iTRN: 'g' } } }, drafts: {} }
    stashPut(prevKey, JSON.stringify({ d: working, ok: sc.dayOK, cv: sc.cur, a: sc.als, o: sc.orig, dr: sc.drafts }))
    // the GLOBAL input still covers the Sunday; navigation has cleared its acc to `liveAcc`
    INPUTS.push({ person: 'waldo', date: labels[6], allday: false, s: 480, e: 600, type: 'Training', acc: liveAcc, remarks: '', mod: '', iid: 'iTRN' })
  }

  it("a signed 'g' read live as '' (navigation-cleared) does NOT diverge — the pass aliases", () => {
    const WK = wkFor(60)
    stashSignedTraining(shiftWeekKey(WK, -1), '')
    setCurWeek(WK)
    expect(windowDiverges(WK, VCONF.maxRun), 'same signed state → no cross-week divergence').toBe(false)
  })

  it("a signed 'g' genuinely removed to 'r' still diverges — the pass runs", () => {
    const WK = wkFor(61)
    stashSignedTraining(shiftWeekKey(WK, -1), 'r')
    setCurWeek(WK)
    expect(windowDiverges(WK, VCONF.maxRun), 'a real removal is a real filing change').toBe(true)
  })
})

/* PHASE 4 (spec §14.3, Codex V2-002/003). Filing (an input's acc) is a fourth
   publication axis that day content does not carry. The OFFICIAL run must read each
   approved date's FROZEN filing (snapshot.fil), so marking an input 'r' (removed)
   on the working copy does NOT clear a signed warning until it is published. */
describe('Phase 4 — the OFFICIAL run honours the SIGNED filing state', () => {
  const leaveFly = (w: any, id: string) => w.all.find((x: any) => x.code === 'LEAVE_FLY' && (x.who || []).includes(id) && x.di === 0)

  it("filing an input 'r' after publish keeps the OFFICIAL warning; WORKING clears it", () => {
    const WK = wkFor(30)
    setCurWeek(WK)
    const dt = (DAYS[0] as any).dt
    flyMonday('waldo', '06:00', '07:25')                 // waldo is flying Monday
    INPUTS.push({ person: 'waldo', date: dt, allday: true, type: 'LL', acc: '', remarks: '', mod: '', iid: 'iLL1' })
    expect(leaveFly(validate(), 'waldo'), 'baseline: on leave + flying').toBeTruthy()
    sign(0); setDayApproved(0, true)                     // freeze the filing (iLL1 → '')
    ;(INPUTS.find((i: any) => i.iid === 'iLL1') as any).acc = 'r'   // file it removed on the working copy
    const w = validate()
    expect(leaveFly(w, 'waldo'), 'WORKING: removed → the warning clears').toBeFalsy()
    expect(leaveFly(officialWarn(), 'waldo'), 'OFFICIAL: the signed filing keeps it').toBeTruthy()
  })

  /* trap (a) / CRPF-007: the 7-day RUN count (workedSet) hypothesises the auto-landing
     of an activity input only on an UNSIGNED seed date — on a SIGNED date the frozen
     document's events are authoritative (matching a loaded day's RUNLEN on-set), so an
     unlanded/cancelled activity must NOT be counted off its input. */
  it('the RUN count derives a SIGNED date from events only, not a hypothetical input landing', () => {
    const WK = wkFor(31)
    const labels = weekDateLabels(shiftWeekKey(WK, -1))
    setCurWeek(WK)
    INPUTS.push({ person: 'waldo', date: labels[6], allday: true, type: 'Training', acc: 'g', remarks: '', mod: '', iid: 'iTR1' })
    expect(seedRunIn(WK, VCONF.maxRun), 'UNSIGNED seed: the input would auto-land → counts').toEqual({ waldo: 1 })
    setWorld('official'); setFiling({ [labels[6]]: { iTR1: 'g' } })       // this date is signed
    /* D1993 (11 Nov 26, [RULES-CHECK-FIXES]): a row with no times counts as a day on the programme. The read of this
       never-saved week lands the all-day Training as a Ground Programme row with no times (overlay.ts viewOfWeek), so the
       signed date now counts by that ROW — the input itself is still never counted there (the next test isolates it). */
    try { expect(seedRunIn(WK, VCONF.maxRun), 'SIGNED date: counted by its landed row with no times (D1993), not by its input').toEqual({ waldo: 1 }) }
    finally { setWorld('working'); clearFiling() }
  })
  it('…and with no row of it on the date, a SIGNED date never counts the input off its own record (the trap above, isolated)', () => {
    const WK = wkFor(32)
    const labels = weekDateLabels(shiftWeekKey(WK, -1))
    setCurWeek(WK)
    /* filed under Unavailable: the read of last week lands no row for it (overlay.ts landRequests skips 'u'), so only
       the unsigned hypothesis (workedSet) can count him */
    INPUTS.push({ person: 'waldo', date: labels[6], allday: true, type: 'Training', acc: 'u', remarks: '', mod: '', iid: 'iTR2' })
    expect(seedRunIn(WK, VCONF.maxRun), 'UNSIGNED seed: the hypothesis counts the input').toEqual({ waldo: 1 })
    setWorld('official'); setFiling({ [labels[6]]: { iTR2: 'u' } })
    try { expect(seedRunIn(WK, VCONF.maxRun), 'SIGNED date: no row there, so not counted').toEqual({}) }
    finally { setWorld('working'); clearFiling() }
  })
})

/* PHASE 4b (Fable FR-001). The accepted-row deferral (a timed accepted input speaks
   as its landed ground row, NOT twice) must run on the FROZEN acc during the official
   pass, not the live one. Sequence: a timed input was accepted 'g' onto an approved day
   and SIGNED (its ground row + fil='g' frozen into the snapshot), then UNACCEPTED on the
   working copy (row spliced, acc→'r'). On the official pass DAYS is the snapshot (row
   present), so the input must still defer to that frozen row. The bug: the deferral read
   the LIVE 'r' — acceptedDay returned -1 — so the input was ALSO shown in day.input,
   double-speaking against the sortie (INPUT_FLY / brief clash) on a face that carried
   only the row's DOUBLE_BOOK at sign time. Tested at the unit boundary (inpShow) because
   the exact downstream symptom depends on the input's window; the defect is the input
   wrongly entering day.input on the official face. */
describe('Phase 4b — the accepted-row deferral honours the FROZEN row, not the live acc', () => {
  const groundRow = { prog: 'MEETING', str: '12:00', end: '13:00', who: 'waldo', rmks: '', src: 'iMTG1' }
  const inp = (): any => ({ person: 'waldo', date: (DAYS[0] as any).dt, allday: false, s: 720, e: 780, type: 'Meeting', acc: 'r', remarks: '', mod: '', iid: 'iMTG1' })

  afterEach(() => { setWorld('working'); clearFiling() })

  it("the frozen 'g' row a working unaccept spliced still DEFERS its input on the official pass", () => {
    ;(DAYS[0] as any).ground = [groundRow]                 // the official pass runs against the snapshot: the row is present
    const dt = (DAYS[0] as any).dt
    setWorld('official'); setFiling({ [dt]: { iMTG1: 'g' } }) // signed at 'g'; working has since removed it (live acc 'r')
    expect(inpShow(inp(), dt), 'signed as a landed row → deferred to that row, not shown again').toBe(false)
  })

  it("off the official pass the same live 'r' is dormant (unchanged behaviour)", () => {
    ;(DAYS[0] as any).ground = [groundRow]
    const dt = (DAYS[0] as any).dt
    expect(inpShow(inp(), dt), 'a removed input is dormant on the working copy').toBe(false)
  })
})

/* DECISION #1 (owner 16 Sep 26 — supersedes the flagged filing-membership question).
   A request filed LIVE on a PUBLISHED day auto-accepts onto the WORKING COPY as a
   pending amendment (the pending/changes count goes up), so the scheduler sees that
   something changed and can publish or remove it. The published/ISSUED face stays
   FROZEN until published: the new request does NOT appear on it, and it carries no
   "Not Yet Signed" marker (that is a working-copy affordance only). */
describe('Decision #1 — a request filed on a published day is a working-copy pending amendment', () => {
  it('auto-lands on the working copy (pending + Not-Yet-Signed there) while the issued face stays frozen (AM40, AM41)', () => {
    const WK = wkFor(70)
    setCurWeek(WK)
    const dt = (DAYS[0] as any).dt
    flyMonday('waldo', '12:00', '13:25')
    validate()
    sign(0); setDayApproved(0, true)                     // published, clean
    expect(notYetSigned(0), 'clean at publish').toBe(false)
    const inp: any = { person: 'waldo', date: dt, allday: false, s: 900, e: 960, type: 'Meeting', remarks: 'LATEASK42', mod: 'now', iid: 'iLATE1' }
    INPUTS.push(inp)
    expect(autoAcceptInput(inp, true), 'the interactive filing lands it on the published day').toBe(true)
    validate()
    expect(dayHasChanges(0), 'it registers as a pending change — the count goes up').toBe(true)
    expect(notYetSigned(0), 'the working copy is now Not Yet Signed').toBe(true)
    expect(dayHTML(0, false), 'the working face carries the new request').toContain('LATEASK42')
    expect(dayHTML(0, false), 'and the working-copy marker').toContain('>To sign</span>')
    expect(dayIssuedHTML(0), 'the issued face is FROZEN — the new request is not on it').not.toContain('LATEASK42')
    expect(dayIssuedHTML(0), 'and no marker on the published face').not.toContain('class="nysmark')
  })
})

/* PHASE 5 (spec §14.4, F-3/CRP-007, test #9). The click/focus path must resolve a
   clicked warning against the SAME bundle its rendered list came from: a view-page
   tap on a published-only warning opens THAT (official) warning, and a stale index
   is a defined no-op, never a throw. */
describe('Phase 5 — a view-page tap on a published-only warning focuses the OFFICIAL warning', () => {
  afterEach(() => { setPage('editsched') })

  it('focuses the official crew-rest warning even though WORKING has cleared it', () => {
    const WK = wkFor(40)
    MOCKS[shiftWeekKey(WK, -1)] = weekOf(weekDateLabels(shiftWeekKey(WK, -1)), { 6: dutyRow('waldo', '1900', '2300') })
    setCurWeek(WK)
    flyMonday('waldo', '06:00', '07:25')
    validate()
    sign(0); setDayApproved(0, true)                    // freeze the breach
    ;(DAYS[0] as any).waves[0].formations[0].to = '14:00'
    ;(DAYS[0] as any).waves[0].formations[0].ld = '15:25'
    validate()
    const off = officialWarn()
    const ix = (off.byDay[0].warns as any[]).findIndex((x: any) => x.code === 'CREW_REST' && (x.who || []).includes('waldo'))
    expect(ix, 'the official list carries the breach').toBeGreaterThanOrEqual(0)
    setPage('viewsched')                                // the published day shows OFFICIAL flags
    focusWarn(0, ix)
    expect(WFOCUS && (WFOCUS as any).ids.includes('waldo'), 'focus landed on the official warning').toBe(true)
  })
})

/* PHASE 6 (spec §6/§14.5, refined by owner 16 Sep 26). The "Not Yet Signed" marker is a
   WORKING-COPY affordance ONLY: the published/issued face stays TRUE until the working
   copy is published, so marking the published face "not yet signed" was confusing — it
   belongs on the live working copy, where the divergence actually lives. (The in-list
   "goes away / new once signed" markings on the working view are the companion cue.) */
describe('Phase 6 — "Not Yet Signed" marker (working copy only)', () => {
  it('shows on the working face of a published day with an unpublished amendment; the ISSUED face never shows it; absent when clean (AM24)', () => {
    const WK = wkFor(50)
    setCurWeek(WK)
    flyMonday('waldo', '14:00', '15:25')
    validate()
    sign(0); setDayApproved(0, true)                     // published, clean
    expect(dayHTML(0, false), 'clean published day: no marker on the working copy').not.toContain('class="nysmark')
    expect(dayIssuedHTML(0), 'clean published day: no marker on the issued face').not.toContain('class="nysmark')
    ;(DAYS[0] as any).waves[0].formations[0].to = '06:00'  // unpublished amendment
    validate()
    expect(dayHTML(0, false), 'the working copy warns that newer unsigned edits exist').toContain('>To sign</span>')
    expect(dayIssuedHTML(0), 'the published/issued face stays TRUE — no marker').not.toContain('class="nysmark')
  })

  it('is absent on a never-published (draft) day', () => {
    const WK = wkFor(51)
    setCurWeek(WK)
    flyMonday('waldo', '06:00', '07:25')
    validate()
    expect(dayHTML(0, true), 'a draft day has no signed version to diverge from').not.toContain('class="nysmark')
  })
})

/* §4 — REVERSED 25 Sep 26 by the owner's D179 ("freeze everything for now", provisional): a qualification or a rule
   change used to re-flag a published day's face at once, because PEOPLE and VCONF are not part of the frozen day. Then
   the issued face showed the warnings it went out with (the version stores them — publish.ts "THE DAY'S WARNINGS AS
   ISSUED"), and the official pass — today's judgement of the issued day — became the DETECTOR.
   AND AGAIN 26 Sep 26 by D184 / D185 ("The 7 day warning as well"; "2 & 3 make it live"): a crew-rest breach, the 7-day
   run and a lapsed qualification on the published day stay LIVE — the face draws them from today's judgement, and they
   are not compared, so they alone make nothing pending. A man's CAT / posting change still reads pending through the
   roster comparison (snap.pa); a warning that freezes (a double booking, a long day …) still reads "warnings changed". */
describe('§4 — quals and rules on a published day: the live warnings show at once (D184/D185); what freezes reads pending', () => {
  const qual = (b: any, id: string) => b.all.find((x: any) => x.code === 'QUAL' && (x.who || []).includes(id) && x.di === 0)
  const cr = (b: any, id: string) => b.all.find((x: any) => x.code === 'CREW_REST' && (x.who || []).includes(id) && x.di === 0)

  it('a QUALIFICATION change: the illegal seat shows on the issued face at once (D185), and the posting change reads pending', () => {
    const WK = wkFor(70)
    setCurWeek(WK)
    const dt = (DAYS[0] as any).dt
    const PILOT = 'stiff'                                 // a seed IP pilot — legal in a front seat
    ;(DAYS[0] as any) = { ...blankDay('Monday', dt), waves: [{ kind: 'fly', formations: [{ to: '08:00', ld: '10:00', br: '', aircraft: [{ p: PILOT, w: '' }] }] }] }
    expect(qual(validate(), PILOT), 'legal at publish — no QUAL').toBeFalsy()
    sign(0); setDayApproved(0, true)                      // freeze the (legal) seat
    ;(DAYS[0] as any).waves[0].formations[0].msn = 'XREF' // unrelated amendment → force a separate official pass
    const savedPers = (PEOPLE as any)[PILOT].pers
    ;(PEOPLE as any)[PILOT].pers = true                   // "qual lapse": now ground crew — cannot fly a front seat
    try {
      const w = validate()
      expect(qual(w, PILOT), 'WORKING flags the illegal seat').toBeTruthy()
      expect(qual(officialRaw(), PILOT), 'the detector (today\'s judgement) sees the illegal seat').toBeTruthy()
      expect(qual(officialWarn(), PILOT), 'a lapsed qualification is LIVE on the issued face (D185)').toBeTruthy()
      expect(officialWarn().sev[0]?.[PILOT], 'with its red ring').toBe('hard')
      expect(officialWarn().chip[0]?.[PILOT], 'and its Q flag').toBe('Q')
      expect(dayDelta(0).some((e: any) => e.kind === 'warn'), 'Monday reads pending — his posting changed (the roster comparison)').toBe(true)
    } finally { (PEOPLE as any)[PILOT].pers = savedPers }
  })

  /* SINCE D2005 (owner, 12 Nov 26 — "a published day is checked by all the Logic settings it was published under"; the
     ruling followed, over D184's reading pinned here that a rule change shows on the issued face at once, 26 Sep 26):
     a raised crew rest reaches the published day only with its next amendment. The crew-rest breach itself stays LIVE
     on the face (D184) — what it is measured BY is the day's kept settings. A version that kept no settings (issued
     before D2005, demo data — D56) still falls back to today's, so D184's live breach shows there at once. */
  it('a RULE (crew-rest threshold) change: the published day keeps the rule it went out with; the edited working copy reads today\'s (D2005)', () => {
    const WK = wkFor(71)
    MOCKS[shiftWeekKey(WK, -1)] = weekOf(weekDateLabels(shiftWeekKey(WK, -1)), { 6: dutyRow('waldo', '0800', '1520') })
    setCurWeek(WK)
    flyMonday('waldo', '06:00', '07:25')                 // report 03:40 vs clear 03:20 at 12h → clear
    expect(cr(validate(), 'waldo'), 'clear at the default 12h rule').toBeFalsy()
    sign(0); setDayApproved(0, true)                      // freeze the (clear) day
    ;(DAYS[0] as any).waves[0].formations[0].msn = 'XREF' // unrelated amendment → force a separate official pass
    const savedRest = VCONF.crewRest
    VCONF.crewRest = 14 * 60                              // squadron raises crew rest 12h → 14h (clear now 05:20)
    try {
      expect(cr(validate(), 'waldo'), 'the edited WORKING copy breaches under the new rule').toBeTruthy()
      expect(cr(officialRaw(), 'waldo'), 'the published day is judged by the 12h it went out with (D2005)').toBeFalsy()
      expect(cr(officialWarn(), 'waldo'), 'its face stays clean (D2005)').toBeFalsy()
      expect(dayDelta(0).some((e: any) => e.kind === 'warn'), 'not compared — no "warnings changed" item').toBe(false)
      delete (SCHED.orig as any)[0].rv                    // a version that kept no settings: today's rule, at once (D184)
      validate()
      expect(cr(officialWarn(), 'waldo'), 'a crew-rest breach on such a day is LIVE on its face (D184)').toBeTruthy()
      expect(officialWarn().sev[0]?.waldo, 'with its red ring').toBe('hard')
      expect(officialWarn().chip[0]?.waldo, 'and its CR flag').toBe('CR')
      expect(dayDelta(0).some((e: any) => e.kind === 'warn'), 'not compared — no "warnings changed" item').toBe(false)
    } finally { VCONF.crewRest = savedRest }
  })
})

/* CODE-REVIEW ROUND 2 completions. */
describe('CRPF-R2-001 — a fresh unaccepted commitment on an approved loaded day is excluded from OFFICIAL', () => {
  const inpFly = (b: any, id: string) => b.all.find((x: any) => x.code === 'INPUT_FLY' && (x.who || []).includes(id) && x.di === 0)
  it('the loaded gate is membership-aware, so a new empty-acc input does not alias into OFFICIAL (AM43b)', () => {
    const WK = wkFor(64)
    setCurWeek(WK)
    const dt = (DAYS[0] as any).dt
    flyMonday('waldo', '08:00', '10:00')
    validate()
    sign(0); setDayApproved(0, true)                     // clean publish
    /* a timed activity input overlapping the flight — refused auto-land on an approved
       day, so acc stays '' (the coarse filingDelta would call this "no delta") */
    INPUTS.push({ person: 'waldo', date: dt, allday: false, s: 8 * 60, e: 9 * 60, type: 'Meeting', acc: '', remarks: '', mod: '', iid: 'iMTG1' })
    const w = validate()
    expect(inpFly(w, 'waldo'), 'WORKING flags the clash').toBeTruthy()
    expect(inpFly(officialWarn(), 'waldo'), 'OFFICIAL excludes the fresh unpublished commitment').toBeFalsy()
  })
})

/* CODE-REVIEW ROUND 1 fixes (Codex GPT-6 Astra). */
describe('CRPF-005 — an unresolvable published day is PROTECTED, not left as a live draft', () => {
  it("a published day whose snapshot cannot resolve does not bust its neighbour on OFFICIAL", () => {
    const WK = wkFor(62)
    setCurWeek(WK)
    const dt0 = (DAYS[0] as any).dt, dt1 = (DAYS[1] as any).dt
    ;(DAYS[0] as any) = { ...blankDay('Monday', dt0), ...dutyRow('waldo', '1900', '2300') }   // late duty
    ;(DAYS[1] as any) = { ...blankDay('Tuesday', dt1), waves: [{ kind: 'fly', formations: [{ to: '06:00', ld: '07:25', br: '', aircraft: [{ p: '', w: 'waldo' }] }] }] }
    validate()
    const cr1 = (b: any) => b.all.find((x: any) => x.code === 'CREW_REST' && (x.who || []).includes('waldo') && x.di === 1)
    expect(cr1(validate()), 'baseline: Monday late duty busts Tuesday').toBeTruthy()
    sign(0); setDayApproved(0, true); sign(1); setDayApproved(1, true)
    /* corrupt day 0 to an UNRESOLVABLE approved state (a legacy/damaged book) */
    delete (SCHED.orig as any)[0]; delete (SCHED.cur as any)[0]
    SCHED.als = SCHED.als.filter((a: any) => +a.di !== 0)
    const w = validate()
    expect(dayCurVer(0) == null, 'day 0 is now unresolvable').toBe(true)
    expect(cr1(w), 'WORKING still busts Tuesday off the live Monday').toBeTruthy()
    expect(cr1(officialRaw()), 'OFFICIAL protects the unresolvable Monday — no derived breach').toBeFalsy()
    /* a crew-rest breach is LIVE on a published face (D184): Tuesday's face follows the official pass, which protects the
       unresolvable Monday — so no derived breach there either */
    expect(cr1(officialWarn()), 'Tuesday\'s face follows the official pass (D184)').toBeFalsy()
  })
})

describe('CRPF-001 — a current medical fact flags OFFICIAL immediately (§4, unversioned)', () => {
  const dnif = (b: any, id: string) => b.all.find((x: any) => x.code === 'DNIF_FLY' && (x.who || []).includes(id) && x.di === 0)

  /* REVERSED 25 Sep 26 by the owner's D179 ("freeze everything for now" — medical included, provisional): §4's "current
     safety facts are never versioned" was a design decision, never a ruling of his, and the newer word wins. A downchit
     filed after publishing moves the WORKING copy at once and reads pending for the admin; the issued face keeps the
     fitness it went out with until the next AL. The test keeps its setup and now pins the new rule. */
  it('a downchit added after publish flags WORKING at once but NOT the issued face — it waits for the admin (D179)', () => {
    const WK = wkFor(60)
    setCurWeek(WK)
    const dt = (DAYS[0] as any).dt
    flyMonday('waldo', '06:00', '07:25')
    validate()
    sign(0); setDayApproved(0, true)                          // clean publish (no medical yet)
    ;(DAYS[0] as any).waves[0].formations[0].msn = 'XREF'     // unrelated content amendment → forces the official pass
    INPUTS.push({ person: 'waldo', date: dt, allday: true, type: 'ATT C', acc: '', remarks: 'Medically down', mod: '', iid: 'iMED1' })
    const w = validate()
    expect(dnif(w, 'waldo'), 'WORKING flags the downchit').toBeTruthy()
    expect(dnif(officialWarn(), 'waldo'), 'the issued face keeps the fitness it went out with (D179)').toBeFalsy()
    expect(dayDelta(0).some((e: any) => e.kind === 'input' && /^inv:0\./.test(e.addr)), 'the downchit reads pending on Monday').toBe(true)
  })
})

describe('CRPF-012 — the "goes away" row survives when the working list empties', () => {
  afterEach(() => DWOPEN.clear())

  it('a hidden fix that clears the ONLY warning still shows a "to clear once signed" box', () => {
    const WK = wkFor(61)
    MOCKS[shiftWeekKey(WK, -1)] = weekOf(weekDateLabels(shiftWeekKey(WK, -1)), { 6: dutyRow('waldo', '1900', '2300') })
    setCurWeek(WK)
    const dt = (DAYS[0] as any).dt
    /* a MINIMAL day 0 — one flying seat that busts crew rest off the mocked Sunday,
       and nothing else, so clearing it empties the working warning list entirely. */
    ;(DAYS[0] as any) = { ...blankDay('Monday', dt), waves: [{ kind: 'fly', formations: [{ to: '06:00', ld: '07:25', br: '', aircraft: [{ p: '', w: 'waldo' }] }] }] }
    validate()
    sign(0); setDayApproved(0, true)                     // freeze the breach
    ;(DAYS[0] as any).waves[0].formations[0].to = '14:00'
    ;(DAYS[0] as any).waves[0].formations[0].ld = '15:25'  // working clears it — now zero working warnings
    validate()
    expect((officialWarn().byDay[0].warns as any[]).some((x: any) => x.code === 'CREW_REST'), 'official still has the breach').toBe(true)
    DWOPEN.add(0)
    const h = dayHTML(0, true, true)
    expect(h, 'the box renders even with no working warnings').toContain('to clear once signed')
    expect(h, 'and shows the cleared warning struck-through').toContain('goes away once signed')
  })
})

describe('Phase 6 — in-list "goes away / new once signed" markings on the working view', () => {
  afterEach(() => { DWOPEN.clear(); setPage('editsched') })

  it('a HIDDEN FIX marks the cleared warning "goes away once signed" on the working list', () => {
    const WK = wkFor(52)
    MOCKS[shiftWeekKey(WK, -1)] = weekOf(weekDateLabels(shiftWeekKey(WK, -1)), { 6: dutyRow('waldo', '1900', '2300') })
    setCurWeek(WK)
    flyMonday('waldo', '06:00', '07:25')
    validate()
    sign(0); setDayApproved(0, true)                     // freeze the breach
    ;(DAYS[0] as any).waves[0].formations[0].to = '14:00'
    ;(DAYS[0] as any).waves[0].formations[0].ld = '15:25'  // working clears it
    validate()
    DWOPEN.add(0); setPage('editsched')
    const h = dayHTML(0, true, true)                     // the edit-week working render
    expect(h, 'the warning the edit will clear is marked').toContain('goes away once signed')
  })

  it('a FRESH BREACH marks the added warning "new once signed" on the working list', () => {
    const WK = wkFor(53)
    MOCKS[shiftWeekKey(WK, -1)] = weekOf(weekDateLabels(shiftWeekKey(WK, -1)), { 6: dutyRow('waldo', '1900', '2300') })
    setCurWeek(WK)
    flyMonday('waldo', '14:00', '15:25')                 // clean at sign time
    validate()
    sign(0); setDayApproved(0, true)
    ;(DAYS[0] as any).waves[0].formations[0].to = '06:00'
    ;(DAYS[0] as any).waves[0].formations[0].ld = '07:25'  // working adds a breach
    validate()
    DWOPEN.add(0); setPage('editsched')
    const h = dayHTML(0, true, true)
    expect(h, 'the warning the edit introduces is marked').toContain('new once signed')
  })
})

/* [CRP-FLAG] — the three of the plan's §11 / §14 cases the build left without a test (the D994 small fixes, 18 Oct 26).
   No fault was found in any of them; each is pinned so a later change cannot open one. */
describe('[CRP-FLAG] the crew list, an undo past a publish and a trace into a working-draft day', () => {
  afterEach(() => { setPage('editsched'); VWORK.clear(); DWOPEN.clear(); VCONF.maxRun = MAXRUN })
  const MAXRUN = VCONF.maxRun

  /* §11.6 [F-1]: the OFFICIAL pass writes no global — the crew list's "would break his crew rest / his run" asks the
     desk copy (WORKING), whichever way the issued day differs from it */
  it('the crew list asks the WORKING copy for crew rest after a diverging OFFICIAL pass (issued 06:00, desk copy 14:00)', () => {
    const WK = wkFor(90)
    MOCKS[shiftWeekKey(WK, -1)] = weekOf(weekDateLabels(shiftWeekKey(WK, -1)), { 6: dutyRow('waldo', '1900', '2300') })
    setCurWeek(WK)
    flyMonday('waldo', '06:00', '07:25')
    validate()
    sign(0); setDayApproved(0, true)                       // the issued Monday
    const f = (DAYS[0] as any).waves[0].formations[0]
    f.to = '14:00'; f.ld = '15:25'; f.aircraft[0].w = '' // the desk copy: re-timed, and his seat empty again
    const w = validate()
    expect(officialRaw(), 'the OFFICIAL pass really ran (or this test proves nothing)').not.toBe(w)
    expect(!!restIfPlaced('waldo', '0.0.0.0.w'), 'the desk copy is late: he would not').toBe(false)
  })
  it('the crew list asks the WORKING copy for crew rest after a diverging OFFICIAL pass (issued 14:00, desk copy 06:00)', () => {
    const WK = wkFor(91)
    MOCKS[shiftWeekKey(WK, -1)] = weekOf(weekDateLabels(shiftWeekKey(WK, -1)), { 6: dutyRow('waldo', '1900', '2300') })
    setCurWeek(WK)
    flyMonday('waldo', '14:00', '15:25')
    validate()
    sign(0); setDayApproved(0, true)                       // the issued Monday
    const f = (DAYS[0] as any).waves[0].formations[0]
    f.to = '06:00'; f.ld = '07:25'; f.aircraft[0].w = '' // the desk copy: re-timed, and his seat empty again
    const w = validate()
    expect(officialRaw(), 'the OFFICIAL pass really ran (or this test proves nothing)').not.toBe(w)
    expect(!!restIfPlaced('waldo', '0.0.0.0.w'), 'the desk copy is early: he would break crew rest').toBe(true)
  })
  it('the crew list asks the WORKING copy for his run of days after a diverging OFFICIAL pass', () => {
    const WK = wkFor(92)
    setCurWeek(WK)
    VCONF.maxRun = 2
    flyMonday('waldo', '12:00', '13:25')
    for (const di of [0, 1, 2, 3, 4, 5, 6]) if (di !== 0) (DAYS[di] as any).waves.forEach((w: any) => w.formations.forEach((f: any) => f.aircraft.forEach((a: any) => { if (a.p === 'waldo') a.p = ''; if (a.w === 'waldo') a.w = '' })))
    ;(DAYS[2] as any).dutywaves = [...((DAYS[2] as any).dutywaves || []), { label: 'Duty', rows: [{ role: 'SDO', id: 'waldo', str: '08:00', end: '10:00' }] }]
    validate()
    sign(0); setDayApproved(0, true)                          // issued: he is on Monday
    ;(DAYS[0] as any).waves[0].formations[0].aircraft[0].w = ''   // the desk copy: Monday off
    validate()
    expect(officialRaw(), 'the OFFICIAL pass really ran (or this test proves nothing)').not.toBe(validate())
    /* Tuesday then Wednesday is two in a row — at the limit, not over it; the issued Monday would make it three */
    expect(runIfPlaced('waldo', 1), 'judged on the desk copy: Monday off').toBeNull()
    ;(DAYS[0] as any).waves[0].formations[0].aircraft[0].w = 'waldo'; validate()
    expect(runIfPlaced('waldo', 1), 'and with Monday back on the desk copy, three in a row').toBeTruthy()
  })

  /* §14.4 [Codex V2-004, Fable LOW9]: a "Breaks Tuesday" line on Monday's published face points at Tuesday's OFFICIAL
     warning; with Tuesday shown as its working draft that warning is not there. The tap is a defined no-op or lands on
     a warning Tuesday really shows — never a throw, never a focus on nothing */
  it("a tap on Monday's \"Breaks Tuesday\" line, with Tuesday shown as its working draft, never throws", () => {
    const WK = wkFor(93)
    setCurWeek(WK)
    ;(DAYS[0] as any).dutywaves = [...((DAYS[0] as any).dutywaves || []), { label: 'Duty', rows: [{ role: 'SDO', id: 'waldo', str: '19:00', end: '23:00' }] }]
    const t = (DAYS[1] as any).waves[0]; t.intimes = []
    const f = t.formations[0]; f.to = '06:00'; f.ld = '07:25'; f.br = ''; f.aircraft[0].w = 'waldo'
    validate()
    sign(0); setDayApproved(0, true); sign(1); setDayApproved(1, true)   // both published, Tuesday's breach with them
    f.to = '14:00'; f.ld = '15:25'                           // Tuesday's desk copy: fixed, not yet published
    validate()
    const ix = ((officialWarn().byDay[1] || {}).warns || []).findIndex((x: any) => x.code === 'CREW_REST' && (x.who || []).includes('waldo'))
    expect(ix, "Tuesday's OFFICIAL list carries the breach (or this test proves nothing)").toBeGreaterThanOrEqual(0)
    setPage('viewsched'); VWORK.add(1); DWOPEN.add(0)
    const monday = viewDayHTML(0)
    const row = /<div class="witem hard wtr[^"]*"([^>]*)><span class="wbar"><\/span><span><span class="wcode">Breaks Tuesday/.exec(monday)
    expect(row, 'Monday’s published face draws the "Breaks Tuesday" line').toBeTruthy()
    /* its breach is not in the list Tuesday shows, so the line carries no jump: a tap on it does nothing (§14.4) */
    expect(row![1], 'the line does not point into the working draft').not.toMatch(/data-wdi/)
    expect(row![1]).toMatch(/As published/)
    /* and a jump drawn before Tuesday was opened as its draft — the OFFICIAL index, now stale — lands on nothing or on a
       warning Tuesday really shows */
    expect(() => focusWarn(1, ix)).not.toThrow()
    const shown = ((workingWarn().byDay[1] || {}).warns || []) as any[]
    if (WFOCUS) expect((WFOCUS as any).ids, 'a focus lands only on a warning Tuesday shows').toEqual((shown[ix].who || []).slice())
    expect(() => viewDayHTML(1)).not.toThrow()
  })
})

/* Its subject is not SANS availability, yet the seed plans SANS men (waldo among them) with nothing filed, which since
   owner D2579 (25 Nov 26) raises an amber line and an "A" chip that outranks TT and DT: every SANS man is covered after
   the world is reset, so the test reads the world it was written for (testing/sanscover.ts). Registered last, so it
   runs after the reset above. */
beforeEach(() => { coverSans() })
