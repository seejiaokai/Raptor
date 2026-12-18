// @vitest-environment jsdom
/* [INSIGHTS-WHICH-COPY] (owner D477, D478, 1 Oct 26; rule IN1) — WHICH SCHEDULE THE INSIGHTS WINDOW COUNTS.
   "It should show the latest copy, so if working copy is the only copy then it will use that, unless its published then
   use Original, if theres an AL1 then use AL1 etc." Day by day: a published day is counted as its LATEST PUBLISHED
   version, a day not yet published as the working copy. Changes waiting on a published day — a hidden warning, a seat,
   a cancelled formation, a leave filed since — move NOTHING in the window until they go out; then every figure moves
   together. One rule on every page (Edit Schedule included), and for every figure: the four tiles, the flying load,
   the work hours, who is not flying, conflicts by type, by day. A hidden warning is not counted (D472), by the hides
   that version went out with (D477: "4 issues and 1 is hidden then 3 issues will show").
   Before this build the window worked every number out from the working copy on every page (found by Astra's scenario
   design for [WARN-HIDE-KEPT], its scenario 1).
   Driven through the doors the screens call (latepub.test.tsx's harness): publishing through setDayApproved /
   publishALDay, the hide through the ✕'s own write, the leave through the Inputs page's commitNewInput. */
import { beforeAll, beforeEach, afterAll, describe, expect, it } from 'vitest'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { setSlotVal } from '../engine/slots'
import { isStandalone } from '../engine/waves'
import { SCHED, signOf, setDayApproved, publishALDay, dayShownPendCount, dayCurVer } from '../engine/publish'
import { validate, workingWarn, WCODE, wlbl } from '../engine/validate'
import { lgT } from '../engine/time'
import { setInsightsAll } from './pops'
import { computeInsights } from '../engine/insights'
import { initStore } from '../state/store'
import { setSession } from '../state/auth'
import { setPage, DPREV, VWORK, WARNOFF, warnMuteKey, toggleWarnOff, setUnpubArm, setRestArm } from '../state/view'
import { dayIssuedHTML } from './html'
import { insightsHTML } from './insights-html'
import { commitNewInput } from './inputedit'
import { addPersonAndAccount } from '../state/accounts'
import { archivePerson } from '../leavewar/sync'


const TUE = 1, WED = 2, TUE_ISO = '2026-07-14'
let pristine: any[], inputs0: string, people0: string
const FOUR: Array<[string, string]> = [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']]
const sign = (di: number) => { const g = signOf(di); for (const [r, w] of FOUR) (g as any)[r] = w }
const publishDay = (di: number) => { sign(di); setDayApproved(di, true); validate() }
const amend = (di: number) => { sign(di); publishALDay(di); validate() }
const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
const warns = (di: number) => (workingWarn().byDay[di] || {}).warns || []
const leaveDraft = (person: string, iso: string, remarks: string) =>
  ({ person, type: 'LL', allday: true, half: '', start: iso, end: '', sTime: '06:00', eTime: '18:00', remarks, sans: null, docIds: [] })
/* everything the window shows, as plain data — so "nothing moved" is one comparison */
const figures = () => JSON.parse(JSON.stringify(computeInsights()))
/* the number View-only Sched prints on a published day's own bar */
const faceIssues = (di: number) => {
  setPage('viewsched')
  try { const m = (el(dayIssuedHTML(di)).textContent || '').match(/⚠\s*(\d+)\s+issue/); return m ? +m[1]! : 0 }
  finally { setPage('editsched') }
}
/* the first crewed seat of a day's ordinary flying, and its formation */
function firstFlown(di: number) {
  const d: any = DAYS[di]
  for (let gi = 0; gi < d.waves.length; gi++) {
    const w = d.waves[gi]; if (isStandalone(w)) continue
    for (let li = 0; li < w.formations.length; li++) {
      const f = w.formations[li]; if (f.cx) continue
      for (let ai = 0; ai < f.aircraft.length; ai++) {
        const a = f.aircraft[ai]; if (!a.cx && a.p) return { key: `${di}.${gi}.${li}.${ai}.p`, id: a.p as string, f }
      }
    }
  }
  throw new Error('no crewed flying seat on day ' + di)
}

beforeAll(() => {
  initStore()
  setSession({ user: 'ad', role: 'admin' } as any)
  pristine = JSON.parse(JSON.stringify(DAYS))
  inputs0 = JSON.stringify(INPUTS)
  people0 = JSON.stringify(PEOPLE)
})
const reset = () => {
  DAYS.length = 0; JSON.parse(JSON.stringify(pristine)).forEach((d: any) => DAYS.push(d))
  INPUTS.length = 0; JSON.parse(inputs0).forEach((i: any) => INPUTS.push(i))
  for (const k of Object.keys(PEOPLE)) delete PEOPLE[k]
  Object.assign(PEOPLE, JSON.parse(people0))
  SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}; SCHED.als = []
  SCHED.al = 0; SCHED.dayOK = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.orig = {}; SCHED.cur = {}
  SCHED.drafts = {}; SCHED.curDraft = {}; SCHED.retired = {}; SCHED.correcting = {}
  DPREV.clear(); VWORK.clear(); WARNOFF.clear()
  setUnpubArm(null); setRestArm(null, null)
  setPage('editsched')
  validate()
}
beforeEach(reset)
afterAll(reset)

describe('IN1 (D478) — a published day is counted as published; what waits on it moves nothing until it goes out', () => {
  it('a hide, a seat, a cancelled formation and a leave waiting on published Tuesday: every figure stays, on both pages — then all move with the amendment', () => {
    publishDay(TUE)
    const before = figures()
    expect(before.dayStats[TUE].warns, 'the window and the published day\'s own bar agree to begin with').toBe(faceIssues(TUE))
    expect(before.dayStats[TUE].warns).toBeGreaterThan(0)

    /* 1 — a warning hidden on the published day (D471: it waits) */
    const long = warns(TUE).find((w: any) => w.code === 'LONGDAY')
    expect(long, 'the demo Tuesday carries a long work day').toBeTruthy()
    toggleWarnOff(warnMuteKey(long)); validate()
    /* 2 — a man taken off a flying seat */
    const seat = firstFlown(TUE)
    setSlotVal(seat.key, ''); validate()
    /* 3 — a formation cancelled */
    seat.f.cx = true; validate()
    /* 4 — a leave filed for a man who is on the programme that day */
    const other = Object.keys(before.hours.reduce((m: any, h: any) => (m[h.id] = 1, m), {})).find(id => id !== seat.id && PEOPLE[id] && !PEOPLE[id].pers)!
    expect(commitNewInput(leaveDraft(other, TUE_ISO, 'FILED AFTER PUBLISHING'))).toBe(true)
    validate()
    expect(dayShownPendCount(TUE), 'all of it is waiting to go out').toBeGreaterThan(0)

    for (const page of ['viewsched', 'editsched']) {
      setPage(page)
      expect(figures(), `on ${page}: nothing in the window has moved`).toEqual(before)
    }
    /* a published day switched to its working draft on View-only Sched is still counted as published (D478 over D477) */
    setPage('viewsched'); VWORK.add(TUE)
    expect(figures(), 'switched to "working draft": still the published day').toEqual(before)
    VWORK.clear(); setPage('editsched')
    expect(figures().dayStats[TUE].warns, 'and it still agrees with the published day\'s bar').toBe(faceIssues(TUE))

    /* the amendment goes out: every figure moves together, to what the day now is */
    amend(TUE)
    expect(dayShownPendCount(TUE)).toBe(0)
    const after = figures()
    expect(after.dayStats[TUE].forms, 'the cancelled formation is gone from the count').toBe(before.dayStats[TUE].forms - 1)
    expect(after.forms).toBe(before.forms - 1)
    expect(after.sorties).toBeLessThan(before.sorties)
    expect(after.dayStats[TUE].ac).toBeLessThan(before.dayStats[TUE].ac)
    const n = (I: any, id: string) => (I.flyers.find((x: any) => x.id === id) || { n: 0 }).n
    expect(n(after, seat.id), 'the man taken off flies one fewer').toBe(n(before, seat.id) - 1)
    const mins = (I: any, id: string) => (I.hours.find((x: any) => x.id === id) || { mins: 0 }).mins
    expect(mins(after, seat.id), 'and works fewer hours').toBeLessThan(mins(before, seat.id))
    expect(after.byType.LONGDAY || 0, 'the hidden warning is out of "by type"').toBeLessThan(before.byType.LONGDAY)
    expect(after.dayStats[TUE].warns, 'and the day agrees with its own bar again').toBe(faceIssues(TUE))
  })

  it('a hide alone (D477): 4 issues with 1 hidden read 3 — but only once the amendment is out', () => {
    publishDay(TUE)
    const n0 = figures().dayStats[TUE].warns, total0 = figures().issues
    toggleWarnOff(warnMuteKey(warns(TUE).find((w: any) => w.code === 'LONGDAY'))); validate()
    expect(figures().dayStats[TUE].warns, 'waiting: the published day still shows it, so it is still counted').toBe(n0)
    expect(figures().issues).toBe(total0)
    amend(TUE)
    expect(figures().dayStats[TUE].warns, 'out: one fewer').toBe(n0 - 1)
    expect(figures().issues).toBe(total0 - 1)
    expect(dayCurVer(TUE), 'as AL1').not.toBeNull()
  })

  it('a day NOT yet published moves at once — beside a published one that does not', () => {
    publishDay(TUE)
    const before = figures()
    const tue = firstFlown(TUE), wed = firstFlown(WED)
    setSlotVal(tue.key, ''); setSlotVal(wed.key, ''); validate()
    wed.f.cx = true; validate()
    const now = figures()
    expect(now.dayStats[TUE], 'published Tuesday: as it went out').toEqual(before.dayStats[TUE])
    expect(now.dayStats[WED].forms, 'draft Wednesday: counted as it stands').toBe(before.dayStats[WED].forms - 1)
    expect(now.forms).toBe(before.forms - 1)
    /* a hide on the draft day is counted at once too (it is the only copy) */
    const w = warns(WED)[0]
    if (w) {
      const n = figures().dayStats[WED].warns
      toggleWarnOff(warnMuteKey(w)); validate()
      expect(figures().dayStats[WED].warns).toBe(n - 1)
    }
  })

  it('with nothing published the window counts the working copy, as it always has', () => {
    const before = figures()
    const s = firstFlown(TUE)
    setSlotVal(s.key, ''); validate()
    const n = (I: any, id: string) => (I.flyers.find((x: any) => x.id === id) || { n: 0 }).n
    expect(n(figures(), s.id)).toBe(n(before, s.id) - 1)
  })
})

describe('the window itself — its tiles read the same count as its lists', () => {
  it('the issues tile is the sum of "By day", and neither moves for a hide waiting on a published day', () => {
    publishDay(TUE)
    const tile = () => +(el(insightsHTML()).querySelectorAll('.itile .n')[3]!.textContent || 'x')
    const sum = () => computeInsights().dayStats.reduce((a: number, s: any) => a + s.warns, 0)
    const t0 = tile()
    expect(t0).toBe(sum())
    toggleWarnOff(warnMuteKey(warns(TUE).find((w: any) => w.code === 'LONGDAY'))); validate()
    for (const page of ['viewsched', 'editsched', 'inputs']) {
      setPage(page)
      expect(tile(), `the tile on ${page}`).toBe(t0)
      expect(sum()).toBe(t0)
    }
    setPage('editsched')
    amend(TUE)
    expect(tile()).toBe(t0 - 1)
    expect(sum()).toBe(t0 - 1)
  })
})

/* Astra's final read, finding 1 (1 Oct 26): "Not on the flying programme" was listed from TODAY's roster, so a man added
   or archived moved a figure of the window with every day published. Each published version keeps the roster it went out
   with (publish.ts `snap.ros` — the day panel's "free all day" already counts it); the window now lists the men of those
   rosters, and today's roster only for a day not yet published. A rename is a label and shows at once. */
describe("IN1 — who is 'not on the flying programme' follows the published days' own rosters", () => {
  const idle = () => computeInsights().idle as string[]
  const newMan = (cs: string) => {
    expect(addPersonAndAccount(cs.toLowerCase() + '@mail', { cs, ini: 'NB', seat: 'FCP', cat: 'C' } as any, 'main', '2026-07-01')).toBeNull()
    validate()
    return Object.keys(PEOPLE).find(id => PEOPLE[id].cs === cs)!
  }
  it('every day published: a man added since is not listed, and a man archived since still is — until a day goes out again', () => {
    for (let di = 0; di < DAYS.length; di++) publishDay(di)
    const before = idle()
    const gone = before[0]!
    const id = newMan('Newbie')
    expect(id, 'he is on the roster').toBeTruthy()
    expect(idle(), 'the published week does not know him').toEqual(before)
    expect(archivePerson(gone).bad, "archived through Admin → Users' own door").toBeNull()
    validate()
    expect(idle(), 'and still lists the man archived since').toEqual(before)
    /* an amendment needs something to carry (D98): a man off a Tuesday seat */
    setSlotVal(firstFlown(TUE).key, ''); validate()
    expect(idle(), 'waiting: still the rosters as published').toEqual(before)
    amend(TUE)
    expect(idle(), 'the man archived since is off the list once every day he was on has gone out again — not yet').toContain(gone)
    expect(idle(), "a day issued since carries today's roster: the new man is listed").toContain(id)
  })
  it("with a day not yet published the roster is today's: a new man is listed at once", () => {
    publishDay(TUE)
    const id = newMan('Rookie')
    expect(idle()).toContain(id)
  })
})

/* ── Held-by-tests cases (chat A279, 5 Dec 26, D3306 / D3307): each holds one claim of a rulings-page line whole; docs/held-by-tests.md names them ── */
describe('IN1 (D478) — the same rule with the Scheduler Board open and on the pages with no schedule', () => {
  it('D478 — with changes waiting on published Tuesday, every figure is the published one with the Board open and on Inputs and Logic', async () => {
    const { setBoardDay } = await import('../state/view')
    publishDay(TUE)
    const before = figures()
    /* the window as drawn (Opus F11): the same builder the Insights window prints, so a drawing that read the working
       copy on one page would be caught even if the figures underneath held */
    const drawnBefore = insightsHTML()
    const seat = firstFlown(TUE)
    setSlotVal(seat.key, ''); seat.f.cx = true; validate()
    expect(dayShownPendCount(TUE), 'set-up: the changes are waiting to go out').toBeGreaterThan(0)
    setBoardDay(TUE)
    try {
      expect(figures(), 'with the Scheduler Board open on the day: nothing in the window has moved').toEqual(before)
      expect(insightsHTML(), 'with the Scheduler Board open on the day: the drawn window has not moved').toBe(drawnBefore)
    }
    finally { setBoardDay(null) }
    for (const page of ['inputs', 'logic']) {
      setPage(page)
      expect(figures(), `on ${page}: nothing in the window has moved`).toEqual(before)
      expect(insightsHTML(), `on ${page}: the drawn window has not moved`).toBe(drawnBefore)
    }
    setPage('editsched')
  })
})
/* D478, figure by figure (Astra's notes read, 7): each figure its row names — sorties, formations, hours, issues by day and
   by type, who is not flying — held apart, so a figure that read the working copy, or stayed at the version before the
   amendment, fails its own assertion. Each case: (a) waiting on published Tuesday, the figure has not moved; (b) once the
   amendment goes out, it has. */
describe('IN1 (D478) — each figure on its own: waiting moves it not, the amendment moves it', () => {
  /* D478 is about every figure OF THE WINDOW (Astra's rescue read, 3): the computed figures alone would let the window
     print something else. This reads the window as the Insights builder draws it — the tiles, the flying-load and
     work-hours rows by callsign, the "By day" and "Conflicts by type" rows, the not-flying chips. A row that is not
     drawn reads as 0 (or '' for hours): that is what the window shows for it. */
  const shown = () => {
    const d = el(insightsHTML())
    const tiles = [...d.querySelectorAll('.itile .n')].map((x: any) => Number(x.textContent))
    const bars = [...d.querySelectorAll('.ibar')] as any[]
    const nm = (r: any) => r.querySelector('.nm')?.textContent
    const flying = (cs: string) => { const r = bars.find((x: any) => x.querySelector('.mix-numbers') && nm(x) === cs); return r ? Number(r.querySelector('.mix-numbers .v').textContent) : 0 }
    const hours = (cs: string) => { const r = bars.find((x: any) => !x.querySelector('.mix-numbers') && nm(x) === cs); return r ? String(r.querySelector('.v').textContent) : '' }
    const irow = (label: string) => ([...d.querySelectorAll('.irow')] as any[]).find((x: any) => x.firstElementChild?.textContent === label)
    const day = (di: number) => {
      const m = String(irow(DAYS[di].dow)?.lastElementChild?.textContent || '').match(/(\d+) sorties · (\d+) formations · (?:(\d+) issues?|clear)/)
      return m ? { ac: +m[1]!, forms: +m[2]!, warns: m[3] ? +m[3] : 0 } : null
    }
    const byType = (code: string) => { const r = irow(wlbl(WCODE[code] || code)); return r ? Number(r.lastElementChild.textContent) : 0 }
    const idle = ([...d.querySelectorAll('.ichip')] as any[]).map((x: any) => x.textContent)
    return { sorties: tiles[0], forms: tiles[1], issues: tiles[3], flying, hours, day, byType, idle }
  }
  it('D478 — a formation cancelled on published Tuesday: the sorties and formations, for the week and for the day, move only with the amendment', () => {
    publishDay(TUE)
    const before = figures()
    const pub = { ac: before.dayStats[TUE].ac, forms: before.dayStats[TUE].forms }
    const s0 = shown()
    expect(s0.sorties, 'baseline: the displayed sorties tile is the published figure').toBe(before.sorties)
    expect(s0.forms, 'baseline: the displayed formations tile is the published figure').toBe(before.forms)
    expect(s0.day(TUE), "baseline: Tuesday's displayed row is the published figure").toMatchObject(pub)
    const f = firstFlown(TUE).f, k = f.aircraft.filter((a: any) => !a.cx).length
    expect(k, 'set-up: the formation has aircraft that fly').toBeGreaterThan(0)
    f.cx = true; validate()
    expect(dayShownPendCount(TUE), 'set-up: the cancellation waits to go out').toBeGreaterThan(0)
    const wait = figures()
    expect(wait.sorties, "waiting: the week's sorties have not moved").toBe(before.sorties)
    expect(wait.forms, "waiting: the week's formations have not moved").toBe(before.forms)
    expect(wait.dayStats[TUE].ac, "waiting: Tuesday's sorties have not moved").toBe(before.dayStats[TUE].ac)
    expect(wait.dayStats[TUE].forms, "waiting: Tuesday's formations have not moved").toBe(before.dayStats[TUE].forms)
    const sw = shown()
    expect(sw.sorties, 'waiting: the displayed sorties tile still as published').toBe(before.sorties)
    expect(sw.forms, 'waiting: the displayed formations tile still as published').toBe(before.forms)
    expect(sw.day(TUE), "waiting: Tuesday's displayed row still as published").toMatchObject(pub)
    amend(TUE)
    const after = figures()
    expect(after.sorties, "amended: the week's sorties are fewer by the formation's aircraft").toBe(before.sorties - k)
    expect(after.forms, "amended: the week's formations are one fewer").toBe(before.forms - 1)
    expect(after.dayStats[TUE].ac, "amended: Tuesday's sorties are fewer by the formation's aircraft").toBe(before.dayStats[TUE].ac - k)
    expect(after.dayStats[TUE].forms, "amended: Tuesday's formations are one fewer").toBe(before.dayStats[TUE].forms - 1)
    const sa = shown()
    expect(sa.sorties, 'amended: the displayed sorties tile follows the amendment').toBe(before.sorties - k)
    expect(sa.forms, 'amended: the displayed formations tile follows the amendment').toBe(before.forms - 1)
    expect(sa.day(TUE), "amended: Tuesday's displayed row follows the amendment").toMatchObject({ ac: pub.ac - k, forms: pub.forms - 1 })
  })
  it('D478 — a man taken off a seat on published Tuesday: his sorties and his work hours move only with the amendment', () => {
    const n = (I: any, id: string) => (I.flyers.find((x: any) => x.id === id) || { n: 0 }).n
    const mins = (I: any, id: string) => (I.hours.find((x: any) => x.id === id) || { mins: 0 }).mins
    /* a controlled man (Astra's rescue read, 4): the demo pilot of the first seat may have other work that day spanning
       the flight, so his hours need not drop. Instead a man with NO work this week is put on that seat before Tuesday
       goes out — his one timed flight is then his only activity, so his hours must fall to nothing with it. */
    const seat = firstFlown(TUE)
    const I0 = figures()
    const man = (I0.idle as string[]).find(id => PEOPLE[id] && !PEOPLE[id].special && mins(I0, id) === 0)!
    expect(man, 'set-up: someone on the roster has no flying and no work this week').toBeTruthy()
    setSlotVal(seat.key, man); validate()
    publishDay(TUE)
    const before = figures(), cs = PEOPLE[man].cs
    expect(n(before, man), 'set-up: the one flight is his only sortie').toBe(1)
    expect(mins(before, man), 'set-up: the sole flight gives him work hours').toBeGreaterThan(0)
    setInsightsAll(true)   // every flyer drawn: one sortie may sit below the first twelve
    try {
      const s0 = shown()
      expect(s0.flying(cs), 'baseline: his displayed sorties are the published figure').toBe(1)
      expect(s0.hours(cs), 'baseline: his displayed work hours are the published figure').toBe(lgT(mins(before, man)))
      setSlotVal(seat.key, ''); validate()
      expect(dayShownPendCount(TUE), 'set-up: the change waits to go out').toBeGreaterThan(0)
      const wait = figures()
      expect(n(wait, man), 'waiting: his sorties have not moved').toBe(n(before, man))
      expect(mins(wait, man), 'waiting: his work hours have not moved').toBe(mins(before, man))
      const sw = shown()
      expect(sw.flying(cs), 'waiting: the displayed sorties still as published').toBe(1)
      expect(sw.hours(cs), 'waiting: the displayed work hours still as published').toBe(lgT(mins(before, man)))
      amend(TUE)
      const after = figures()
      expect(n(after, man), 'amended: his sole sortie is gone').toBe(0)
      expect(mins(after, man), 'amended: his sole work activity is gone').toBe(0)
      const sa = shown()
      expect(sa.flying(cs), 'amended: the displayed sorties follow the amendment').toBe(0)
      expect(sa.hours(cs), 'amended: the displayed work hours follow the amendment').toBe('')
    } finally { setInsightsAll(false) }
  })
  it('D478 — a warning hidden on published Tuesday: the issues, by day and by type, move only with the amendment', () => {
    publishDay(TUE)
    const before = figures()
    expect(before.byType.LONGDAY, 'set-up: the week has a long work day warning').toBeGreaterThan(0)
    const s0 = shown()
    expect(s0.issues, 'baseline: the displayed issues tile is the published figure').toBe(before.issues)
    expect(s0.day(TUE)?.warns, "baseline: Tuesday's displayed issues (by day) are the published figure").toBe(before.dayStats[TUE].warns)
    expect(s0.byType('LONGDAY'), 'baseline: the displayed long work day row (by type) is the published figure').toBe(before.byType.LONGDAY)
    toggleWarnOff(warnMuteKey(warns(TUE).find((w: any) => w.code === 'LONGDAY'))); validate()
    expect(dayShownPendCount(TUE), 'set-up: the hide waits to go out').toBeGreaterThan(0)
    const wait = figures()
    expect(wait.issues, "waiting: the week's issues have not moved").toBe(before.issues)
    expect(wait.dayStats[TUE].warns, "waiting: Tuesday's issues (by day) have not moved").toBe(before.dayStats[TUE].warns)
    expect(wait.byType.LONGDAY, 'waiting: the long work day count (by type) has not moved').toBe(before.byType.LONGDAY)
    const sw = shown()
    expect(sw.issues, 'waiting: the displayed issues tile still as published').toBe(before.issues)
    expect(sw.day(TUE)?.warns, "waiting: Tuesday's displayed issues (by day) still as published").toBe(before.dayStats[TUE].warns)
    expect(sw.byType('LONGDAY'), 'waiting: the displayed long work day row (by type) still as published').toBe(before.byType.LONGDAY)
    amend(TUE)
    const after = figures()
    expect(after.issues, "amended: the week's issues are one fewer").toBe(before.issues - 1)
    expect(after.dayStats[TUE].warns, "amended: Tuesday's issues (by day) are one fewer").toBe(before.dayStats[TUE].warns - 1)
    expect(after.byType.LONGDAY || 0, 'amended: the long work day count (by type) is one fewer').toBe(before.byType.LONGDAY - 1)
    const sa = shown()
    expect(sa.issues, 'amended: the displayed issues tile follows the amendment').toBe(before.issues - 1)
    expect(sa.day(TUE)?.warns, "amended: Tuesday's displayed issues (by day) follow the amendment").toBe(before.dayStats[TUE].warns - 1)
    expect(sa.byType('LONGDAY'), 'amended: the displayed long work day row (by type) follows the amendment').toBe(before.byType.LONGDAY - 1)
  })
  it('D478 — a man not flying put on a seat on published Tuesday: he leaves the list of who is not flying only with the amendment', () => {
    publishDay(TUE)
    const before = figures()
    const man = (before.idle as string[]).find(id => PEOPLE[id] && !PEOPLE[id].special)!
    expect(man, 'set-up: someone on the roster is not flying this week').toBeTruthy()
    const cs = PEOPLE[man].cs
    expect(shown().idle, 'baseline: his name is displayed among those not flying').toContain(cs)
    const seat = firstFlown(TUE)
    setSlotVal(seat.key, man); validate()
    expect(dayShownPendCount(TUE), 'set-up: the change waits to go out').toBeGreaterThan(0)
    expect(figures().idle, 'waiting: he is still listed as not flying').toContain(man)
    expect(shown().idle, 'waiting: his name is still displayed among those not flying').toContain(cs)
    amend(TUE)
    expect(figures().idle, 'amended: he is no longer listed as not flying').not.toContain(man)
    const sa = shown().idle
    expect(sa.length, 'amended: the displayed list still names the others not flying').toBe(figures().idle.length)
    expect(sa, 'amended: his name is no longer displayed among those not flying').not.toContain(cs)
  })
})
