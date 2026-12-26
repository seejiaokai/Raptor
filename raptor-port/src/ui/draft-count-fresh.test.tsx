// @vitest-environment jsdom
/* [DRAFT-COUNT-HANDOVER] step (2), "the count" — THROUGH THE APP'S OWN DOORS. The day's "N new" compares what you last
   knew with what stands now, place by place (ui/changesmodel.ts; the design
   docs/superpowers/briefs/2026-12-12-draft-count-fresh-count-design.md). Its cases on made-up history lines are in
   changes-fresh.test.ts; here the lines are the ones the app itself writes — a drag's drop, the board's buttons, an
   input's save, a sign-off, Publish day — with "Mark all as seen" as the window presses it (state/changes.ts markSeen),
   and the count is read where a person reads it: the day's heading and the ⓘ Day details panel.
   His rulings: D3466, D3462, D3461, D170, D118 (the count); D3954, D4569, D3956 (round 4's N1–N3); D4192 (no sign-off
   counts), D4296 (publishing adds nothing), D4292 with D4202 (a withdrawal that stands); D3960 (the panel shows "N new" when something is new to you, otherwise no count, as on the heading); D3501, D3958 (every line of
   the window stays, and its own numbers are not changed). */
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { ELOG, elogLoad, rowTouches, weekDates, logAction, elogFlush } from '../engine/editlog'
import { CURWEEK, makeStandalone } from '../engine/waves'
import { PEOPLE } from '../engine/people'
import { ensureRowIds } from '../engine/rowids'
import { draftDup, dayDrafts, curDraftId } from '../engine/drafts'
import { hideDetail, hideKey } from '../engine/warnhide'
import { setMissionTracking } from '../engine/insights-config'
import { roleTarget, setMissionRole } from '../state/mission-roles'
import { changeLinesFor } from '../state/changelines'
import { afterSchedMutate, writeText, writeSlot, writeInputsAs, writeInputsBatch } from '../state/store'
import { PLANPUCKS, DAYRMK, addPlanPuck, addPuckPeople, editPlanPuck, movePlanPuck, movePlanSection, movePuckPerson, removePlanPuck, setDayRemark, togglePuckPerson } from '../state/plan'
import { rowDocIds } from '../state/docs'
import { globalUndo, globalRedo } from '../undo/timeline'
import { placeOnRow, rowPut } from './reqdoor'
import { routeClick } from './interactions'
import { renderToStaticMarkup } from 'react-dom/server'
import { DayPop } from './Modals'
import { setDayPop } from './pops'
import { INPUTS, idsOf } from '../engine/inputs'
import { HOOKS } from '../engine/hooks'
import { setPage, setBoardDay, setLateOff, VWORK, DPREV, toggleWarnOff, setHistMode } from '../state/view'
import { isNewToMe, markSeen } from '../state/changes'
import { applyDrop, setDrag } from './drag'
import { addWave, askSortAll, boardMbtn, cxCommit, sortAllCommit, switchDraft } from './board'
import { byItem, chgDayCounts, chgDayNew, dayCounts, linesFor, weekNew, weekRows, type Entry } from './changesmodel'
import { jumpOf } from './changesjump'
import { hideHistBub, pinHistBubAt, refreshHistDots } from './histbubble'
import { dayStatHTML, dayInfoHTML, viewDayHTML } from './html'
import { writeSign, signNow } from './oilsign'
import { commitNewInput, commitInput, draftOf, clearHistoryData, removeInput } from './inputedit'
import { SCHED, dayApproved, dayCurVer, dayShownPendCount, dayPendingItems, markInTimes, signShown } from '../engine/publish'
import { setUnitsV2ForTest } from '../engine/unitswitch'
import { commitPublishALDay, commitSetDayApproved, commitUnpublish, schedWriteValue, SCHED_TYPES } from '../state/sched-commit'
import { setMe } from '../state/auth'
import { histKind } from '../engine/histclass'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()

const FRI = 4
const fri = () => weekDates(CURWEEK)[FRI]!
const freeRows = (): number[] => ((DAYS[FRI] as any).allhands as any[]).map((r, i) => (!r.who ? i : -1)).filter(i => i >= 0)
const cellOn = (row: number): HTMLElement => {
  const cell = document.createElement('div'); cell.dataset.fill = `a:${FRI}.${row}.+`
  document.body.append(cell)
  return cell
}
const fromCrewList = (pid: string, row: number) => { setDrag({ kind: 'roster', id: pid }); expect(applyDrop(cellOn(row), 0, 0), `${pid} lands on row ${row}`).toBe(true) }
const fromRow = (from: number, to: number) => { setDrag({ kind: 'slot', key: `a:${FRI}.${from}.0` }); expect(applyDrop(cellOn(to), 0, 0), `row ${from} → row ${to}`).toBe(true) }
const as = (who: 'saber' | 'hunter' | 'ranger', page: 'editsched' | 'viewsched' = 'editsched') => { signInAs(who); setPage(page); if (page === 'editsched') setBoardDay(FRI) }
const press = (data: Record<string, string>) => { const b = document.createElement('button'); b.className = 'mbtn'; Object.assign(b.dataset, data); document.body.appendChild(b); boardMbtn({ target: b } as any); b.remove() }
/* a line given just after its command is kept at the end of the turn (engine/editlog.ts flushHeld) */
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
/* what the window lists as NEW on a day, for whoever is signed in */
const news = (di = FRI) => linesFor([weekDates(CURWEEK)[di]!]).filter(l => l.fresh)
/* the day's "N new" for whoever is signed in — and, each time it is read, the invariant: a day reads new only where
   "New to you" lists a line, each of them new to you (an input you moved brings its filing to its new day, D4571); one that reads nothing lists nothing (D4296, his answer 4 of 25 Dec 26) */
const fresh = (di = FRI): number => {
  const wk = weekDates(CURWEEK)
  wk.forEach((d, i) => {
    if (chgDayNew(i) > 0) {
      expect(news(i).every(l => l.rows.some(r => isNewToMe(r))), `${d} reads new, and every line it lists as NEW is new to you`).toBe(true)
      expect(news(i).length, `${d} reads new, so "New to you" is not empty`).toBeGreaterThan(0)
    } else expect(news(i).map(l => l.title), `${d} reads nothing new`).toEqual([])
  })
  expect(dayCounts()[wk[di]!]!.fresh, 'the window\'s day picker reads the same number').toBe(chgDayNew(di))
  return chgDayNew(di)
}
const markAll = () => markSeen(weekRows())
const signAll = (who: string) => { for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, r, who) }
const publish = () => { signAll(PID.saber); expect((commitSetDayApproved(FRI, true) as { ok?: boolean }).ok, 'Publish day').toBe(true); expect(dayApproved(FRI)).toBe(true) }
const signShownNow = () => signShown(FRI) as Record<string, string>
const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
const words = (root: HTMLElement, sel: string) => [...root.querySelectorAll(sel)].filter(e => (e as HTMLElement).style.visibility !== 'hidden').map(e => e.textContent!.replace(/\s+/g, ' ').trim()).filter(Boolean)
const headWords = (ed: boolean) => words(el(dayStatHTML(FRI, ed)), '.dpend')
const panelWords = () => words(el(dayInfoHTML(FRI)), '.dip-chg, .dip-pend')

describe('seen, then put back by someone else (D3466); never seen (D3462); put back by yourself', () => {
  it('Hunter moves a man; Saber marks it seen; Hunter drags him back by hand: "1 new"; marked again: nothing', () => {
    as('hunter')
    const [x, y] = freeRows()
    fromCrewList(PID.ranger, x!)
    fromRow(x!, y!)
    as('saber')
    expect(fresh(), 'the man put on row Y, unseen').toBe(1)
    expect(markAll()).toBe(true)
    expect(fresh()).toBe(0)
    as('hunter')
    fromRow(y!, x!)
    as('saber')
    expect(fresh(), 'the day is not as Saber last saw it').toBe(1)
    expect(weekNew(), 'the clock\'s number').toBe(1)
    expect(markAll()).toBe(true)
    for (let di = 0; di < 7; di++) expect(fresh(di), `day ${di} after "Mark all as seen"`).toBe(0)
    expect(weekNew()).toBe(0)
  })
  it('Hunter moves a man and drags him back, never seen: nothing new — the window still lists every line (D3501)', () => {
    as('saber')
    const [x, y] = freeRows()
    fromCrewList(PID.ranger, x!)
    as('hunter')
    fromRow(x!, y!)
    fromRow(y!, x!)
    as('saber')
    expect(fresh()).toBe(0)
    expect(linesFor([fri()]).length, 'the put-on, the move, the move back').toBe(3)
  })
  it('Hunter moves a man; Saber drags him back himself: nothing new', () => {
    as('saber')
    const [x, y] = freeRows()
    fromCrewList(PID.ranger, x!)
    as('hunter')
    fromRow(x!, y!)
    as('saber')
    expect(fresh()).toBe(1)
    fromRow(y!, x!)
    expect(fresh()).toBe(0)
  })
})

describe('your own changes (D3954, D4569)', () => {
  it('D3954: Saber puts a man on a row; Hunter takes him somewhere else: "1 new" — the day is not as Saber left it', () => {
    as('saber')
    const [x, y] = freeRows()
    fromCrewList(PID.ranger, x!)
    expect(fresh(), 'his own change').toBe(0)
    as('hunter')
    fromRow(x!, y!)
    as('saber')
    expect(fresh()).toBe(1)
  })
  it('D4569: Hunter moves a man X → Y (unseen); Saber moves him on himself, Y → Z: Y and Z are not new and wear no tag; X, which he left, still counts 1', () => {
    as('saber')
    const [x, y, z] = freeRows()
    fromCrewList(PID.ranger, x!)
    as('hunter')
    fromRow(x!, y!)
    as('saber')
    expect(fresh()).toBe(1)
    expect(HOOKS.newToMe(`a:${FRI}.${y}.0`), 'the place Hunter put him on wears the tag').toBe(true)
    fromRow(y!, z!)
    expect(HOOKS.newToMe(`a:${FRI}.${z}.0`), 'the place Saber put him on himself wears none').toBe(false)
    expect(fresh(), 'the row he left — Saber never put him back there').toBe(1)
    fromRow(z!, x!)
    expect(fresh(), 'back where Saber first put him: nothing differs from what he knew').toBe(0)
  })
})

describe('lines that name no cell have a place: a thing added and removed, cancelled and restored, never seen, is nothing', () => {
  it('Hunter adds a ground item and removes it: nothing new; the lines carry their place, and so does a reload', async () => {
    as('hunter')
    press({ gradd: `${FRI}` }); await settle()
    const ri = (DAYS[FRI] as any).ground.length - 1
    as('saber')
    expect(fresh(), 'the row added').toBe(1)
    as('hunter')
    press({ grdel: `${FRI}.${ri}` }); await settle()
    const mine = ELOG.rows.filter(r => /^Ground item (added|removed)/.test(r.lbl))
    expect(mine.map(r => r.pv), 'the row there, then not').toEqual([['', '1'], ['1', '']])
    expect(mine[0]!.pl, 'a row\'s place').toMatch(/^row:\S+$/)
    expect(mine[1]!.pl, 'the same place on both').toBe(mine[0]!.pl)
    as('saber')
    expect(fresh()).toBe(0)
    elogLoad()
    expect(ELOG.rows.filter(r => /^Ground item/.test(r.lbl)).map(r => [r.pl, r.pv]), 'read back whole').toEqual(mine.map(r => [r.pl, r.pv]))
    expect(fresh(), 'after a reload').toBe(0)
  })
  it('Hunter cancels an item and restores it: nothing new; cancelled, seen, then restored: "1 new"', async () => {
    as('hunter')
    const [x] = freeRows()
    const cx = async (on: boolean) => { press({ pcx: `${FRI}.${x}` }); cxCommit(on, on ? 'WX' : ''); await settle() }
    await cx(true)
    expect((DAYS[FRI] as any).allhands[x!].cx).toBe(true)
    await cx(false)
    as('saber')
    expect(fresh(), 'cancelled and restored, never seen').toBe(0)
    as('hunter')
    await cx(true)
    as('saber')
    expect(fresh()).toBe(1)
    markAll()
    as('hunter')
    await cx(false)
    as('saber')
    expect(fresh(), 'the cancel he saw is gone').toBe(1)
  })
  it('every structural add and its removal net to nothing: a line, a programme item, a duty row, a sim row, a note', async () => {
    as('hunter')
    const d = () => DAYS[FRI] as any
    const acts: Array<[string, () => Record<string, string>, () => Record<string, string>]> = [
      ['a programme item', () => ({ padd: `${FRI}` }), () => ({ pdel: `${FRI}.${d().allhands.length - 1}` })],
      ['a sim row', () => ({ sradd: `${FRI}.oft` }), () => ({ srdel: `${FRI}.oft.${d().sims.oft.length - 1}` })],
      ['a note', () => ({ nadd: `${FRI}` }), () => ({ ndel: `${FRI}.${d().notes.length - 1}` })],
    ]
    if ((d().waves || []).length) acts.push(['a line', () => ({ gline: `${FRI}.0` }), () => { const w = d().waves[0], li = w.formations.length - 1; return { ldel: `${FRI}.0.${li}.0` } }])
    if ((d().dutywaves || []).length) acts.push(['a duty row', () => ({ dradd: `${FRI}.0` }), () => ({ drdel: `${FRI}.0.${d().dutywaves[0].rows.length - 1}` })])
    for (const [what, add, del] of acts) {
      as('hunter')
      const n = ELOG.rows.length
      press(add()); await settle()
      expect(ELOG.rows.length, `${what}: its line`).toBe(n + 1)
      expect(ELOG.rows[n]!.pl, `${what}: the line carries its place`).toMatch(/^row:/)
      as('saber')
      expect(fresh(), `${what} added`).toBe(1)
      as('hunter')
      press(del()); await settle()
      as('saber')
      expect(fresh(), `${what} added and removed`).toBe(0)
    }
  })
})

describe('D3956 — one changed input counts once, as "N pending" does', () => {
  const file = () => expect(commitNewInput(draftOf({ person: PID.ranger, type: 'Meeting', title: 'Dentist', date: 'Jul 17', yr: 2026, allday: false, s: 540, e: 600, remarks: '' }))).toBe(true)
  const rec = () => (INPUTS as any[]).find(x => x.title === 'Dentist')
  const retime = () => expect(commitInput(rec(), { ...draftOf(rec()), s: 600, e: 660, sTime: '10:00', eTime: '11:00', remarks: 'Back by noon' }, [PID.ranger])).toBe(true)
  it('Ranger moves his dentist appointment and rewrites its remark (one save, two lines): Saber sees "1 new"', async () => {
    as('ranger', 'viewsched')
    file(); await settle()
    as('saber')
    expect(fresh(), 'the appointment, filed').toBe(1)
    markAll()
    as('ranger', 'viewsched')
    const n = ELOG.rows.length
    retime(); await settle()
    expect(ELOG.rows.length - n, 'the save wrote two lines: its times and its remarks').toBe(2)
    expect(fresh(), 'never new to Ranger himself').toBe(0)
    as('saber')
    expect(fresh()).toBe(1)
    expect(weekNew()).toBe(1)
    expect(linesFor([fri()]).filter(l => l.fresh).length, 'the window still marks both lines new (D3958)').toBe(2)
    elogLoad()
    expect(fresh(), 'the same after a reload').toBe(1)
  })
  /* the twin of the next case with the new count on ([DRAFT-COUNT-HANDOVER] step 2; it ships off) */
  it('with the new count ON, the same edit on a published day is "2 pending": the times one, the remark one (D4165)', async () => {
    setUnitsV2ForTest(true)
    try {
      as('ranger', 'viewsched')
      file(); await settle()
      as('saber')
      publish(); await settle()
      as('ranger', 'viewsched')
      retime(); await settle()
      as('saber')
      expect([dayPendingItems(FRI).length, dayShownPendCount(FRI)]).toEqual([2, 2])
    } finally { setUnitsV2ForTest(null) }
  })
  it('the same edit on a published day: "1 pending", and what is new to Saber is 1 too — the two count alike', async () => {
    as('ranger', 'viewsched')
    file(); await settle()
    as('saber')
    publish(); await settle()
    markAll()
    as('ranger', 'viewsched')
    retime(); await settle()
    as('saber')
    expect(dayPendingItems(FRI).length, 'one input changed is one thing waiting').toBe(1)
    expect(fresh(), 'and one thing new').toBe(dayShownPendCount(FRI))
  })
  it('filed and then changed before Saber looks: still "1 new" — the one input', async () => {
    as('ranger', 'viewsched')
    file(); await settle()
    retime(); await settle()
    as('saber')
    expect(fresh()).toBe(1)
  })
})

describe('a published day (D4192, D4296, and parity with "N pending" on the ruled cases)', () => {
  it('D4192, D4296: Hunter signs and publishes Friday, nothing else changed: nothing is new to Saber, and the window still lists all five lines', async () => {
    as('hunter')
    signAll(PID.saber)                               // an admin picks all four names (D212); the names are schedulers'
    expect((commitSetDayApproved(FRI, true) as { ok?: boolean }).ok, 'Publish day').toBe(true); await settle()
    as('saber')
    expect(dayShownPendCount(FRI), 'nothing waits').toBe(0)
    expect(fresh()).toBe(0)
    expect(weekNew(), 'nor on the clock').toBe(0)
    expect([headWords(true), panelWords()], 'no count: the History button alone').toEqual([[], []])
    expect([linesFor([fri()]).length, news().length]).toEqual([5, 0])
  })
  it('two starts, then signed and published by Hunter: "2 new", to a member too — never 3 or 7', async () => {
    as('hunter')
    writeText(`ap:${FRI}.0.str`, '07:11'); writeText(`ap:${FRI}.1.str`, '07:12')
    signAll(PID.saber); expect((commitSetDayApproved(FRI, true) as { ok?: boolean }).ok).toBe(true); await settle()
    as('saber')
    expect([fresh(), news().length, headWords(true)]).toEqual([2, 2, ['2 new']])
    as('ranger', 'viewsched'); VWORK.add(FRI)
    expect([fresh(), headWords(false)]).toEqual([2, ['2 new']])
  })
  it('published and unpublished by Hunter, never seen: nothing new', async () => {
    as('hunter')
    signAll(PID.saber)                               // an admin picks all four names (D212); the names are schedulers'
    expect((commitSetDayApproved(FRI, true) as { ok?: boolean }).ok).toBe(true); await settle()
    expect((commitUnpublish(FRI) as { ok?: boolean }).ok, 'the Unpublish button').toBe(true); await settle()
    as('saber')
    /* the publish spent the four sign-offs and the Unpublish leaves the boxes empty (as its Undo does), writing no line */
    expect(Object.values(SCHED.sign?.[FRI] || {}).filter(Boolean), 'the four boxes are empty').toEqual([])
    expect(fresh()).toBe(0)
    expect(ELOG.rows.filter(r => /^Published|withdrawn$/.test(r.lbl)).length, 'both lines are in the history').toBe(2)
  })
  it('a move on a published day: "1 pending" and 1 new to Saber; put back: nothing pending, and nothing new — he never saw it', async () => {
    as('saber')
    const [x, y] = freeRows()
    fromCrewList(PID.ranger, x!)
    publish(); await settle()
    as('hunter')
    fromRow(x!, y!)
    as('saber')
    expect(dayShownPendCount(FRI)).toBe(1)
    expect(fresh(), 'the same edit, the same number').toBe(1)
    expect(headWords(true), '"1 pending", its gold dot inside').toEqual(['1 pending'])
    expect(el(dayStatHTML(FRI, true)).querySelectorAll('.dnewdot').length, 'the gold dot: some of it is new to you').toBe(1)
    markAll()
    expect(el(dayStatHTML(FRI, true)).querySelectorAll('.dnewdot').length, 'seen: no dot').toBe(0)
    as('hunter')
    fromRow(y!, x!)
    as('saber')
    expect(dayShownPendCount(FRI), 'back to what was published').toBe(0)
    expect(fresh(), 'not as Saber last saw it').toBe(1)
    expect(headWords(true)).toEqual(['1 new'])
  })
})

describe('D4292, D4202 — a withdrawal that stands counts 1, by the real commands', () => {
  const START = `ap:${FRI}.0.str`
  const out = async () => {
    signAll(PID.saber)
    expect((commitSetDayApproved(FRI, true) as { ok?: boolean }).ok, 'Publish day').toBe(true); await settle()
  }
  const amend = async () => {
    signAll(PID.saber)
    expect((commitPublishALDay(FRI) as { ok?: boolean }).ok, 'Publish AL').toBe(true); await settle()
  }
  const back = async () => { expect((commitUnpublish(FRI) as { ok?: boolean }).ok, 'the Withdraw button').toBe(true); await settle() }
  const start = async (at: string) => { expect(writeText(START, at)).toBe(true); await settle() }
  /* the press, as the window makes it: the listed lines of a day, or of the week */
  const press = (dates: string[]) => { const l = linesFor(dates); return l.some(x => x.fresh) && markSeen(l.flatMap(x => x.rows)) }
  /* Saber's own page while Hunter stays signed in on his: a sign-in would empty Hunter's Undo list */
  const saberSees = <T,>(fn: () => T): T => { setMe(PID.saber); try { return fn() } finally { setMe(PID.hunter) } }
  const NOTHING = [0, []]
  const seesNew = () => [fresh(), news().map(l => l.title)]

  it.each(['her day', 'her week'])('AL1 marked seen on %s, then withdrawn: "1 pending" with the gold dot, "AL1 withdrawn" alone in "New to you"; a reload the same; marked: the dot goes', async which => {
    as('hunter'); await out(); await start('07:11'); await amend()
    as('saber')
    expect(fresh(), 'the start').toBe(1)
    expect(press(which === 'her day' ? [fri()] : weekDates(CURWEEK))).toBe(true)
    expect(ELOG.rows.filter(r => isNewToMe(r)), 'the press marked the signings and publishes with it').toEqual([])
    as('hunter'); await back()
    as('saber')
    expect(seesNew()).toEqual([1, ['AL1 withdrawn']])
    elogLoad()
    expect(seesNew(), 'after a reload').toEqual([1, ['AL1 withdrawn']])
    expect(weekNew(), 'the clock').toBe(1)
    expect(headWords(true)).toEqual(['1 pending'])
    expect(el(dayStatHTML(FRI, true)).querySelectorAll('.dnewdot').length, 'the gold dot').toBe(1)
    expect(press([fri()])).toBe(true)
    expect(seesNew()).toEqual(NOTHING)
    expect(el(dayStatHTML(FRI, true)).querySelectorAll('.dnewdot').length).toBe(0)
    as('hunter'); await amend()
    as('saber'); expect(seesNew(), 'out again: the start she knows').toEqual(NOTHING)
  })
  it('the Original marked seen, then withdrawn: the draft reads "1 new", on the ⓘ panel too', async () => {
    as('hunter'); await start('07:11'); await out()
    as('saber'); expect(press([fri()])).toBe(true)
    as('hunter'); await back()
    as('saber')
    expect(seesNew()).toEqual([1, ['The Original withdrawn']])
    expect([headWords(true), panelWords()]).toEqual([['1 new'], ['1 new']])
  })
  it('the same by Undo; and out again by Redo before she looks: nothing', async () => {
    as('hunter'); await start('07:11'); await out()
    expect(saberSees(() => press([fri()]))).toBe(true)
    expect(globalUndo().ok).toBe(true); await settle()
    expect(dayApproved(FRI)).toBe(false)
    const [count, lines] = saberSees(seesNew) as [number, string[]]
    expect(count).toBe(1); expect(lines).toHaveLength(1); expect(lines[0]).toMatch(/^Undo — /)
    expect(globalRedo().ok).toBe(true); await settle()
    expect(dayApproved(FRI)).toBe(true)
    expect(saberSees(seesNew)).toEqual(NOTHING)
  })
  it('never marked seen — nothing was new when she looked, so there was no button (T4): the withdrawal is not new', async () => {
    as('hunter'); await start('07:11')
    as('saber'); expect(press([fri()])).toBe(true)
    as('hunter'); await out()
    as('saber'); expect(press([fri()]), 'nothing to press').toBe(false)
    as('hunter'); await back()
    as('saber'); expect(seesNew()).toEqual(NOTHING)
  })
  it('withdrawn, a start changed and AL1 out again before she looks: the start alone', async () => {
    as('hunter'); await out(); await start('07:11'); await amend()
    as('saber'); press([fri()])
    as('hunter'); await back(); await start('07:12'); await amend()
    as('saber')
    expect(fresh()).toBe(1)
    expect(news().map(l => l.to)).toEqual(['07:12'])
  })
  it('AL2 marked seen, then AL2 and AL1 withdrawn: 1', async () => {
    as('hunter'); await out(); await start('07:11'); await amend(); await start('07:12'); await amend()
    as('saber'); expect(press([fri()])).toBe(true)
    as('hunter'); await back(); await back()
    as('saber'); expect(seesNew()).toEqual([1, ['AL2 withdrawn']])
  })
  it('issued by Saber herself, no press, withdrawn by Hunter: 1; her own withdrawal: nothing', async () => {
    as('saber'); await out()
    as('hunter'); await back()
    as('saber'); expect(seesNew()).toEqual([1, ['The Original withdrawn']])
    press([fri()]); await out(); await back()
    expect(seesNew()).toEqual(NOTHING)
  })
  it('a member the same', async () => {
    as('hunter'); await start('07:11'); await out()
    as('ranger', 'viewsched'); expect(press([fri()])).toBe(true)
    as('hunter'); await back()
    as('ranger', 'viewsched'); expect(seesNew()).toEqual([1, ['The Original withdrawn']])
    expect(headWords(false)).toEqual(['1 new'])
  })
  it('"Mark" on Tuesday does not mark the issue of Friday', async () => {
    as('hunter'); expect(writeText('ap:1.0.str', '07:31')).toBe(true); await start('07:11'); await out()
    as('saber'); expect(press([weekDates(CURWEEK)[1]!])).toBe(true)
    expect([fresh(1), fresh()]).toEqual([0, 1])
    as('hunter'); await back()
    as('saber'); expect(news().map(l => l.to), 'the start alone').toEqual(['07:11'])
    expect(fresh()).toBe(1)
  })
  it('a signed day, one start moved so its four boxes empty: the start alone', async () => {
    as('hunter'); signAll(PID.saber); await settle()
    as('saber'); expect(fresh()).toBe(0)
    as('hunter'); await start('07:11')
    expect(Object.values(signShownNow()).filter(Boolean), 'the boxes are empty').toEqual([])
    as('saber'); expect([fresh(), news().length]).toEqual([1, 1])
  })
})

/* D4296, brought into the simple count by his D4567 (BUILT WITH IT): what the Inputs page's own marks do to the number */
describe('D4296 — a calendar note, an input\'s documents, its LATE mark and a day title add nothing, by the real commands', () => {
  beforeEach(() => { PLANPUCKS.length = 0; for (const k of Object.keys(DAYRMK)) delete DAYRMK[k] })
  const THU = 3
  const thu = () => weekDates(CURWEEK)[THU]!
  const inputs = (fn: () => unknown) => { expect(writeInputsBatch(() => { fn() })).toBeTruthy() }
  const note = (text = 'Room 2', ids?: string[]) => inputs(() => addPlanPuck(fri(), text, ids))
  const puck = (text = 'Room 2') => PLANPUCKS.find(p => p.text === text)!.id as string
  const zed = () => (INPUTS as any[]).find(r => r.title === 'Zed')
  /* over Thursday and Friday, so each case is read on both its days */
  const fileZed = (docIds?: string[]) => {
    const d = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Zed', date: 'Jul 16', endDate: 'Jul 17', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
    expect(commitNewInput({ ...d, start: thu(), end: fri(), ...(docIds ? { docIds } : {}) })).toBe(true)
  }
  const saveZed = (patch: object) => { expect(commitInput(zed(), { ...draftOf(zed()), ...patch }, [PID.ranger])).toBe(true) }
  const late = (off: boolean) => { expect(writeInputsAs(SCHED_TYPES.lateOff, () => { setLateOff(zed(), off) })).toBe(true) }
  /* read as another person while Hunter stays signed in on his page: a sign-in would empty his Undo list */
  const sees = (who: string) => { setMe(who); try { return [fresh(THU), fresh(), weekNew(), news(THU).length, news().length, headWords(true), panelWords()] } finally { setMe(PID.hunter) } }
  const NOTHING = [0, 0, 0, 0, 0, [], []]
  type Case = [name: string, setUp: () => void, change: () => void, wrote: boolean]
  const pair = () => { note('Room 2', [PID.ranger, PID.hunter]); note('Room 3') }
  const CASES: Case[] = [
    ['a note added', () => {}, () => note(), true],
    ['its words', () => note(), () => inputs(() => editPlanPuck(puck(), 'Room 9')), true],
    ['a note moved', () => note(), () => inputs(() => movePlanPuck(puck(), thu())), true],
    ['a note taken away', () => note(), () => inputs(() => removePlanPuck(puck())), true],
    ['a person added to it', () => note(), () => inputs(() => addPuckPeople(puck(), [PID.ranger])), true],
    ['a person taken off it', () => note('Room 2', [PID.ranger]), () => inputs(() => togglePuckPerson(puck(), PID.ranger)), true],
    ['a note put above another', pair, () => inputs(() => movePlanSection(PLANPUCKS[1]!.id, PLANPUCKS[0]!.id)), false],
    ['its people put in another order', pair, () => inputs(() => movePuckPerson(puck(), 0, 1)), false],
    ['a document added', () => fileZed(), () => saveZed({ docIds: ['d1'] }), true],
    ['a document replaced', () => fileZed(['d1']), () => saveZed({ docIds: ['d2'] }), true],
    ['a document removed', () => fileZed(['d1']), () => saveZed({ docIds: [] }), true],
    ['the LATE mark hidden', () => fileZed(), () => late(true), true],
    ['the LATE mark shown again', () => { fileZed(); late(true) }, () => late(false), true],
    ['a day title', () => {}, () => inputs(() => setDayRemark(fri(), 'Ops day')), false],
    ['old notes and day titles cleared on Admin → Data', () => inputs(() => { addPlanPuck('2026-01-10', 'old'); setDayRemark('2026-01-11', 'old title') }),
      () => { expect(clearHistoryData('before', '2026-02-01')).toBe(2) }, true],
  ]
  it.each(CASES)('%s: no number, no line NEW, for an admin and a member — nor its Undo and Redo', async (_name, setUp, change, wrote) => {
    as('hunter'); setUp(); await settle()
    for (const who of [PID.saber, PID.ranger]) { setMe(who); markAll(); setMe(PID.hunter); expect(sees(who), 'before').toEqual(NOTHING) }
    const n = ELOG.rows.length
    change(); await settle()
    expect(ELOG.rows.length > n, 'the change writes a line').toBe(wrote)
    for (const who of [PID.saber, PID.ranger]) expect(sees(who), 'changed').toEqual(NOTHING)
    expect(globalUndo().ok).toBe(true); await settle()
    for (const who of [PID.saber, PID.ranger]) expect(sees(who), 'undone').toEqual(NOTHING)
    expect(globalRedo().ok).toBe(true); await settle()
    for (const who of [PID.saber, PID.ranger]) expect(sees(who), 'done again').toEqual(NOTHING)
    elogLoad()
    for (const who of [PID.saber, PID.ranger]) expect(sees(who), 'after a reload').toEqual(NOTHING)
  })
  it('Ranger puts a document on an input Saber has seen, over two days: nothing new to her, its line still listed on both', async () => {
    as('hunter'); fileZed(); await settle()
    as('saber'); markAll()
    as('ranger', 'viewsched'); saveZed({ docIds: ['d1'] }); await settle()
    as('saber')
    expect([fresh(THU), fresh(), weekNew()]).toEqual([0, 0, 0])
    for (const d of [thu(), fri()]) expect(linesFor([d]).filter(l => / · documents$/.test(l.title)), d).toHaveLength(1)
  })
  it('its times and its document in one save: 1 on each of its days and 1 for the week, the times line NEW alone; the one Undo counts for the time', async () => {
    as('hunter'); fileZed(); await settle()
    setMe(PID.saber); markAll(); setMe(PID.hunter)
    const n = ELOG.rows.length
    saveZed({ s: 600, e: 660, sTime: '10:00', eTime: '11:00', docIds: ['d1'] }); await settle()
    expect([ELOG.rows.length - n, rowDocIds(zed())], 'one save, two lines').toEqual([2, ['d1']])
    setMe(PID.saber)
    expect([fresh(THU), fresh(), weekNew(), headWords(true), panelWords()]).toEqual([1, 1, 1, ['1 new'], ['1 new']])
    expect(news().map(l => l.title)).toEqual([expect.stringMatching(/ · times$/)])
    markAll(); setMe(PID.hunter)
    expect(globalUndo().ok).toBe(true); await settle()
    setMe(PID.saber)
    expect([fresh(THU), fresh(), weekNew()]).toEqual([1, 1, 1])
    expect(news().map(l => l.title)).toEqual([expect.stringMatching(/^Undo — /)])
  })
  it('an input newly filed with a document, or given one after: 1 — the filing', async () => {
    as('hunter'); fileZed(['d1']); await settle()
    as('saber'); expect([fresh(THU), fresh(), weekNew(), news().length]).toEqual([1, 1, 1, 1])
    as('hunter'); saveZed({ docIds: ['d1', 'd2'] }); await settle()
    as('saber'); expect([fresh(THU), fresh(), weekNew(), news().length]).toEqual([1, 1, 1, 1])
  })
  it.each<[string, () => void]>([['document', () => saveZed({ docIds: ['d1'] })], ['LATE mark', () => late(true)]])('Saber\'s own %s on an input she never marked leaves it "1 new" (D4571), and shows she knew it was there: Hunter deleting it is "1 new" (D3954)', async (_n, own) => {
    as('hunter'); fileZed(); await settle()
    as('saber'); expect(fresh()).toBe(1)
    own(); await settle()
    expect([fresh(THU), fresh(), weekNew()]).toEqual([1, 1, 1])
    as('hunter'); removeInput(zed()); await settle()
    expect(zed()).toBeUndefined()
    as('saber'); expect([fresh(THU), fresh(), weekNew()]).toEqual([1, 1, 1])
    expect(news().some(l => / deleted · /.test(l.title))).toBe(true)
  })
  it('a schedule note, scheduler-only as it is, still counts beside a calendar note', async () => {
    as('hunter'); note(); writeText(`pn:${FRI}`, 'Vault open late'); await settle()
    as('saber')
    expect([fresh(), news().length, headWords(true)]).toEqual([1, 1, ['1 new']])
  })
})

describe('D3960 — the heading and the ⓘ Day details panel read one number, so they can never disagree', () => {
  /* the real-browser check of 12 Dec 26: on View-only Sched, as the member Ranger, a published day with nothing waiting
     read "7 new" in its heading on the Working-draft face while the ⓘ panel showed no count — the panel worked "new" out
     only on a day not yet published */
  it('a published day with nothing waiting, its Working-draft face on View-only Sched: the panel says "N new" as the heading does', async () => {
    as('saber')
    const [x, y] = freeRows()
    fromCrewList(PID.hunter, x!)
    fromCrewList(PID.saber, y!)
    publish(); await settle()
    as('ranger', 'viewsched')
    VWORK.add(FRI)
    expect(dayShownPendCount(FRI), 'nothing waits').toBe(0)
    const n = fresh()
    expect(n, 'Saber\'s two changes are new to Ranger; his publish adds nothing (D4296)').toBe(2)
    expect(headWords(false), 'the heading').toEqual([`${n} new`])
    expect(panelWords(), 'the panel, the same').toEqual([`${n} new`])
  })
  it('its issued face shows no count in either (D338 (10), D3959)', async () => {
    as('saber')
    fromCrewList(PID.hunter, freeRows()[0]!)
    publish(); await settle()
    as('ranger', 'viewsched')
    VWORK.clear()
    expect(words(el(viewDayHTML(FRI)), '.day-head .dpend:not(.dhist)'), 'the heading').toEqual([])
    expect(panelWords(), 'the panel').toEqual([])
  })
  it('a published day with a change waiting: both say what waits, never "new" beside it', async () => {
    as('saber')
    const [x, y] = freeRows()
    fromCrewList(PID.ranger, x!)
    publish(); await settle()
    as('hunter')
    fromRow(x!, y!)
    as('saber')
    expect(headWords(true)).toEqual(['1 pending'])
    expect(panelWords()).toEqual(['1 unpublished edit'])
  })
  it('a day not yet published: the same number in both; nothing new: no count in either', () => {
    as('hunter')
    const [x, y] = freeRows()
    fromCrewList(PID.ranger, x!)
    fromCrewList(PID.saber, y!)
    as('saber')
    expect(headWords(true)).toEqual(['2 new'])
    expect(panelWords()).toEqual(['2 new'])
    markAll()
    expect(headWords(true)).toEqual([])
    expect(panelWords()).toEqual([])
  })
})

describe('a member, and a reload', () => {
  it('Ranger, a member: the same rules, his own cursor — what Saber marked seen is still new to him', () => {
    as('hunter')
    fromCrewList(PID.saber, freeRows()[0]!)
    as('saber'); markAll()
    expect(fresh()).toBe(0)
    as('ranger', 'viewsched')
    expect(fresh()).toBe(1)
    expect(markAll()).toBe(true)
    expect(fresh()).toBe(0)
  })
  it('the same counts after the history is read back from what was saved', async () => {
    as('hunter')
    const [x, y] = freeRows()
    fromCrewList(PID.ranger, x!)
    fromRow(x!, y!)
    press({ gradd: `${FRI}` }); await settle()
    press({ pcx: `${FRI}.${freeRows()[0]}` }); cxCommit(true, 'WX'); await settle()
    writeSign(FRI, 'cur', PID.hunter); await settle()
    as('saber')
    const before = weekDates(CURWEEK).map((_, di) => fresh(di)), wk = weekNew()
    expect(before[FRI], 'the man, the row, the cancel — the sign-off counts nothing (D4192)').toBe(3)
    elogLoad()
    expect(weekDates(CURWEEK).map((_, di) => fresh(di))).toEqual(before)
    expect(weekNew()).toBe(wk)
  })
})

const meeting = () => (INPUTS as any[]).find(r => r.title === 'Review')
const fileMeeting = (start = fri()) => {
  const draft = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 17', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitNewInput({ ...draft, start })).toBe(true)
}
const changeMeeting = (start: string, people = [PID.ranger] as string[]) => {
  expect(commitInput(meeting(), { ...draftOf(meeting()), start }, people)).toBe(true)
}
const meetingRow = () => DAYS[FRI].ground.findIndex((r: any) => r.src === meeting().iid)
const replace = (pid: string, key: string) => {
  const c = document.createElement('div')
  c.className = 'seat'
  c.dataset.slot = key
  document.body.append(c)
  setDrag({ kind: 'roster', id: pid })
  expect(applyDrop(c, 0, 0)).toBe(true)
}

describe('the count after another person edits the day', () => {
  it('A1 (D3466) — Undo and Redo each reach both non-neighbour days, seen separately', async () => {
    as('hunter')
    const tue = '2026-07-14', thu = '2026-07-16'
    fileMeeting(thu)
    changeMeeting(tue)
    await settle()
    const seen = new Set(ELOG.rows.map(r => r.seq))
    const counts = () => {
      const c = dayCounts(r => !seen.has(r.seq))
      return [c[tue]!.fresh, c[thu]!.fresh]
    }
    for (const act of [globalUndo, globalRedo]) {
      expect(act().ok).toBe(true)
      await settle()
      expect.soft(counts()).toEqual([1, 1])
      ELOG.rows.filter(r => rowTouches(r, tue)).forEach(r => seen.add(r.seq))
      expect.soft(counts()).toEqual([0, 1])
      ELOG.rows.forEach(r => seen.add(r.seq))
      expect(counts()).toEqual([0, 0])
    }
  })

  it('A2 (D3956) — moving earned leave to another day counts even with the same OIL words', () => {
    as('hunter')
    const before = { iid: 'i1', p: PID.ranger, type: 'Duty', date: 'Jul 14', endDate: 'Jul 15', yr: 2026, allday: true, oil: { '2026-07-14': 1, '2026-07-15': 0 } }
    const after = { ...before, oil: { '2026-07-14': 0, '2026-07-15': 1 } }
    changeLinesFor({ origin: 'user', type: 'inputs.save', seq: 7, changes: [{ collection: 'inputs', id: 'i1', before, after }] } as any)
    elogFlush()
    const line = ELOG.rows.find(r => r.pl === 'inp:i1:oil')!
    expect(line.from).toBe(line.to)
    as('saber')
    expect(fresh(1)).toBe(1)
  })

  it.each([false, true])('A3 (D3466) — a typed day note removed, seen first = %s', async seen => {
    as('hunter')
    press({ nadd: '4' })
    const i = DAYS[FRI].notes.length - 1
    writeText('dn:4.' + i, 'Weather')
    await settle()
    if (seen) {
      as('saber')
      markAll()
      as('hunter')
    }
    press({ ndel: '4.' + i })
    await settle()
    as('saber')
    expect.soft(fresh()).toBe(seen ? 1 : 0)
    markAll()
    expect(fresh()).toBe(0)
  })

  it('A5 (D3466) — putting MAIN back leaves the Flies tick new', async () => {
    as('hunter')
    const gi = DAYS[FRI].waves.push(makeStandalone('sc')) - 1
    ensureRowIds(DAYS)
    for (const attr of ['sarole', 'safly', 'sarole']) {
      const target = document.createElement('button')
      target.dataset[attr] = '4.' + gi + '.0.0'
      routeClick({ target, detail: 1, stopPropagation() {}, preventDefault() {} } as any)
      await settle()
    }
    expect(DAYS[FRI].waves[gi].formations[0].aircraft[0].fly).toBe(true)
    as('saber')
    expect(fresh()).toBe(1)
  })

  it('A6 (D3466) — Undo restores the original cancel reason', async () => {
    as('hunter')
    const x = freeRows()[0]!
    const cancel = async (s: string) => { press({ pcx: '4.' + x }); cxCommit(true, s); await settle() }
    await cancel('WX')
    const seen = new Set(ELOG.rows.map(r => r.seq))
    const count = () => dayCounts(r => !seen.has(r.seq))[fri()]!.fresh
    await cancel('Crew')
    expect.soft(count()).toBe(1)
    expect(globalUndo().ok).toBe(true)
    await settle()
    expect(count()).toBe(0)
  })

  it('A7 (D109) — two men moving through one occupied place count twice', () => {
    as('saber')
    const [x, y, z] = freeRows()
    fromCrewList(PID.ranger, x!)
    fromCrewList(PID.saber, y!)
    as('hunter')
    fromRow(y!, z!)
    fromRow(x!, y!)
    as('saber')
    expect(fresh()).toBe(2)
  })

  it('A8 (D3466, D736) — an input restored through a shared list counts nothing', async () => {
    as('saber')
    fileMeeting()
    as('hunter')
    for (const people of [[PID.saber], [PID.ranger, PID.saber], [PID.ranger]]) changeMeeting(fri(), people)
    await settle()
    as('saber')
    expect(fresh()).toBe(0)
  })

  it('A9 (D113) — one man out of a programme crowd and another in counts two', () => {
    as('saber')
    const x = freeRows()[0]!
    fromCrewList(PID.ranger, x)
    as('hunter')
    replace(PID.saber, 'a:4.' + x + '.0')
    as('saber')
    expect(fresh()).toBe(2)
  })

  it('A11 (D172, D3466) — switching back leaves no change or OG on the original man', async () => {
    as('saber')
    const x = freeRows()[0]!, key = 'a:4.' + x + '.0'
    fromCrewList(PID.ranger, x)
    as('hunter')
    expect(draftDup(FRI)).toBeTruthy()
    afterSchedMutate()
    await settle()
    replace(PID.saber, key)
    await settle()
    const a = dayDrafts(FRI).find(p => p.id !== curDraftId(FRI))
    expect(switchDraft(FRI, a.id)).not.toBe(false)
    await settle()
    as('saber')
    expect.soft(HOOKS.newToMe(key)).toBe(false)
    expect(fresh(), 'only the plan action remains').toBe(1)
  })

  it('A12 (D3466) — a removed line takes its Blue/Red answer with it', async () => {
    as('hunter')
    setMissionTracking(true)
    DAYS[FRI].waves.push({ label: '1', night: false, intimes: [], formations: [] })
    ensureRowIds(DAYS)
    press({ gline: '4.0' })
    const fs = DAYS[FRI].waves[0].formations, i = fs.length - 1
    writeText('ff:4.0.' + i + '.msn', 'ACM')
    writeText('fr:4.0.' + i + '.0', 'DS for EAGLE')
    await settle()
    // the result may also be "queued", which has no `ok`: the answer must have been written now
    expect(setMissionRole(roleTarget(FRI, fs[i].rid)!, 'red')).toMatchObject({ ok: true })
    press({ ldel: '4.0.' + i + '.0' })
    await settle()
    as('saber')
    expect(fresh()).toBe(0)
  })

  it('A14 (D170) — a member\'s history line naming a row that is not on the day cannot hide real programme changes', () => {
    as('hunter')
    const [x, y] = freeRows()
    fromCrewList(PID.ranger, x!)
    fromCrewList(PID.saber, y!)
    as('ranger', 'viewsched')
    logAction(FRI, 'Note removed', { pl: 'row:a', pv: ['1', ''] })
    elogFlush()
    as('saber')
    expect(fresh()).toBe(3)
  })

  it('A21d (D170, D3461) — a row with title and times is one new row', async () => {
    as('hunter')
    press({ gradd: '4' })
    const key = 'gr:4.' + (DAYS[FRI].ground.length - 1)
    writeText(key + '.prog', 'Review')
    writeText(key + '.str', '09:00')
    writeText(key + '.end', '10:00')
    await settle()
    as('saber')
    expect(fresh()).toBe(1)
  })

  it('A21f (D4192) — a sign-off cleared and restored by the same renamed person', async () => {
    as('hunter')
    writeSign(FRI, 'cur', PID.saber)
    as('saber')
    markAll()
    as('hunter')
    writeSign(FRI, 'cur', '')
    const signer = PEOPLE[PID.saber], old = signer.cs
    try {
      signer.cs = 'Comet'
      writeSign(FRI, 'cur', PID.saber)
      await settle()
      as('saber')
      expect(fresh()).toBe(0)
    } finally { signer.cs = old }
  })

  it('A22 (D3466) — Monday to Tuesday to Wednesday leaves Tuesday unchanged', async () => {
    as('saber')
    fileMeeting('2026-07-13')
    as('hunter')
    changeMeeting('2026-07-14')
    changeMeeting('2026-07-15')
    await settle()
    as('saber')
    expect([fresh(0), fresh(1), fresh(2)]).toEqual([1, 0, 1])
  })

  it('A22 (D3466) — filed and taken off the programme unseen', async () => {
    as('hunter')
    fileMeeting()
    expect(meetingRow()).toBeGreaterThanOrEqual(0)
    press({ grdel: '4.' + meetingRow() })
    await settle()
    expect(meetingRow()).toBe(-1)
    as('saber')
    expect(fresh()).toBe(0)
  })

  it('A23 (D4192) — the same man signing a box last seen empty counts nothing', () => {
    as('hunter')
    writeSign(FRI, 'cur', PID.saber)
    expect(signNow(FRI, 'cur')).toBe(PID.saber)
    fromCrewList(PID.ranger, freeRows()[0]!)
    expect(signNow(FRI, 'cur')).toBe('')
    as('saber')
    markAll()
    as('hunter')
    writeSign(FRI, 'cur', PID.saber)
    as('saber')
    expect(fresh()).toBe(0)
  })

  it('A25 (D3954) — deleting a new row whose title I typed counts one', async () => {
    as('hunter')
    press({ gradd: '4' })
    await settle()
    const i = DAYS[FRI].ground.length - 1
    as('saber')
    writeText('gr:4.' + i + '.prog', 'Review')
    as('hunter')
    press({ grdel: '4.' + i })
    await settle()
    as('saber')
    expect(fresh()).toBe(1)
  })

  it('A26 (D172) — a person added through an input row wears OG', async () => {
    as('saber')
    fileMeeting()
    as('hunter')
    const row = 'g:4.' + meetingRow()
    rowPut(row + '.+', PID.saber)
    await settle()
    as('saber')
    expect(fresh()).toBe(1)
    const key = placeOnRow(row + '.+', PID.saber)
    expect(key).toBeTruthy()
    expect(HOOKS.newToMe(key)).toBe(true)
  })

  const mute = (items: string[], msg: string, hide: boolean) => {
    const key = hideKey({ di: FRI, code: 'clash', who: [PID.ranger], items, msg })
    schedWriteValue(SCHED_TYPES.warnMute, () => toggleWarnOff(key), { key: hideDetail(hide, FRI, msg) })
  }

  it('A28 (D2001, D3466) — a clash shown again after its time changed counts nothing', () => {
    as('hunter')
    mute(['r1', 'r2'], 'Overlap 09:00', true)
    mute(['r1', 'r2'], 'Overlap 10:00', false)
    as('saber')
    expect(fresh()).toBe(0)
  })

  it('A28 (D2001) — two clashes worded alike are two changes', () => {
    as('hunter')
    mute(['r1', 'r2'], 'Overlap', true)
    mute(['r1', 'r3'], 'Overlap', true)
    as('saber')
    expect(fresh()).toBe(2)
  })

  it('A29 (D109, D3501) — off and back on the same place keeps both history lines, neither NEW (D4296, answer 4)', () => {
    as('saber')
    const x = freeRows()[0]!
    fromCrewList(PID.ranger, x)
    as('hunter')
    writeSlot('a:4.' + x + '.0', '')
    fromCrewList(PID.ranger, x)
    as('saber')
    expect(fresh()).toBe(0)
    expect(linesFor([fri()]).map(l => l.fresh), 'her put-on, his take-off, his put-back').toEqual([false, false, false])
  })

  it('A31 (D3960) — Day details over a saved plan omits the live new count', async () => {
    as('hunter')
    expect(draftDup(FRI)).toBeTruthy()
    afterSchedMutate()
    await settle()
    const saved = dayDrafts(FRI).find(p => p.id !== curDraftId(FRI))
    fromCrewList(PID.ranger, freeRows()[0]!)
    as('saber', 'viewsched')
    expect(fresh()).toBeGreaterThan(0)
    DPREV.set(FRI, 'd:' + saved.id)
    setDayPop(FRI)
    try {
      expect(words(el(renderToStaticMarkup(<DayPop />)), '.dip-chg')).toEqual([])
    } finally { setDayPop(null) }
  })
})

/* HIS EIGHT ANSWERS OF 25 DEC 26 (docs/superpowers/briefs/2026-12-25-draft-count-release-answers.md) */
const ground = () => (DAYS[FRI] as any).ground as any[]
const planning = async () => {
  as('hunter'); press({ gradd: `${FRI}` }); await settle()
  const r = ground().length - 1
  for (const [f, v] of [['prog', 'PLANNING'], ['str', '11:00'], ['end', '12:00'], ['rmks', 'Room 2']] as const) { writeText(`gr:${FRI}.${r}.${f}`, v); await settle() }
  return r
}

describe('answer 1 (D4569, D4297, D4130) — your own edit on a new row you have not marked keeps it at 1', () => {
  const OWN: [string, (r: number) => void][] = [
    ['cancels it', r => { press({ grcx: `${FRI}.${r}` }); cxCommit(true, 'WX'); expect(ground()[r].cx).toBe(true) }],
    ['types a new end', r => { writeText(`gr:${FRI}.${r}.end`, '12:30') }],
    ['puts a man on it', r => { writeSlot(`g:${FRI}.${r}`, PID.ranger) }],
  ]
  it.each(OWN)('Saber %s: still "1 new", on the clock too', async (_n, own) => {
    const r = await planning()
    as('saber'); expect([fresh(), weekNew()]).toEqual([1, 1])
    own(r); await settle()
    expect([fresh(), weekNew(), headWords(true)]).toEqual([1, 1, ['1 new']])
  })
  it('any number of her own edits, the man Hunter put on it taken off among them: 1; marked: nothing, hers after it too; Hunter\'s next: 1', async () => {
    const r = await planning(); writeSlot(`g:${FRI}.${r}`, PID.ranger); await settle()
    as('saber'); expect(fresh()).toBe(1)
    writeSlot(`g:${FRI}.${r}`, ''); await settle(); expect(fresh(), 'the man off').toBe(1)
    for (const [name, own] of OWN) { own(r); await settle(); expect(fresh(), name).toBe(1) }
    as('hunter'); writeText(`gr:${FRI}.${r}.str`, '10:30'); await settle()
    as('saber'); expect(fresh(), 'the row, whoever last typed on it').toBe(1)
    markAll(); expect(fresh()).toBe(0)
    writeText(`gr:${FRI}.${r}.end`, '13:00'); await settle(); expect(fresh(), 'marked: her own edit').toBe(0)
    as('hunter'); writeText(`gr:${FRI}.${r}.end`, '13:30'); await settle()
    as('saber'); expect(fresh(), 'his later change').toBe(1)
  })
  it('A25 stays (D3954): Hunter deletes the row she typed on: 1; she deletes it herself: nothing', async () => {
    let r = await planning()
    as('saber'); writeText(`gr:${FRI}.${r}.end`, '12:30'); await settle()
    as('hunter'); press({ grdel: `${FRI}.${r}` }); await settle()
    as('saber'); expect(fresh()).toBe(1); markAll(); expect(fresh()).toBe(0)
    r = await planning()
    as('saber'); writeText(`gr:${FRI}.${r}.end`, '12:30'); await settle(); expect(fresh()).toBe(1)
    press({ grdel: `${FRI}.${r}` }); await settle(); expect(fresh()).toBe(0)
  })
  it('a new wave and its line: 1; she types on the line, seats a man, adds a line of her own: still 1', async () => {
    as('hunter'); addWave(FRI, null); await settle()
    const w = (DAYS[FRI] as any).waves.length - 1
    for (const [f, v] of [['cs', 'VL'], ['msn', 'BFM'], ['to', '12:40']] as const) writeText(`ff:${FRI}.${w}.0.${f}`, v)
    await settle()
    as('saber'); expect(fresh()).toBe(1)
    writeText(`ff:${FRI}.${w}.0.to`, '12:50'); await settle(); expect(fresh(), 'a new take-off').toBe(1)
    writeSlot(`${FRI}.${w}.0.0.p`, PID.ranger); await settle(); expect(fresh(), 'a man seated').toBe(1)
    press({ gline: `${FRI}.${w}` }); await settle(); expect(fresh(), 'a line of her own').toBe(1)
  })
  it('a new line on a wave she knows: 1, before and after her own take-off on it', async () => {
    as('saber'); addWave(FRI, null); await settle()
    const w = (DAYS[FRI] as any).waves.length - 1
    as('hunter'); press({ gline: `${FRI}.${w}` }); await settle()
    writeText(`ff:${FRI}.${w}.1.cs`, 'VL'); writeText(`ff:${FRI}.${w}.1.ld`, '14:00'); await settle()
    as('saber'); expect(fresh()).toBe(1)
    writeText(`ff:${FRI}.${w}.1.to`, '12:50'); await settle(); expect(fresh()).toBe(1)
  })
})

/* a day of its own for the board's buttons: a wave of two lines, the second of two jets, a duty block, two sims, two items each
   on the Programme and the Ground Programme, every list out of time order. Saber's, and she has nothing new */
const board = async () => {
  as('saber')
  const d = DAYS[FRI] as any, jet = () => ({ p: '', w: '', area: '', rmks: '', opts: {} })
  d.waves = [{ label: 'AM', night: false, intimes: [], traffic: [], formations: [{ cs: 'VL', msn: 'BFM', to: '14:00', ld: '15:00', aircraft: [jet()] }, { cs: 'RU', msn: 'ACM', to: '09:00', ld: '10:00', aircraft: [jet(), jet()] }] }]
  d.dutywaves = [{ label: 'SC DAY', rows: [{ role: 'SDO', id: '', str: '13:00', end: '19:00' }, { role: 'SXO', id: '', str: '07:00', end: '13:00' }] }]
  d.sims = { amt: [], oft: [{ label: 'EP-9', str: '14:00', end: '15:00' }, { label: 'EP-6', str: '09:00', end: '10:00' }] }
  d.allhands = [{ prog: 'SODB', str: '10:00', end: '11:00', who: '' }, { prog: 'MET', str: '08:00', end: '08:30', who: '' }]
  d.ground = [{ prog: 'PLANNING', str: '11:00', end: '12:00', who: '' }, { prog: 'ACADEMICS', str: '09:00', end: '10:00', who: '' }]
  d.gman = true                                   // his own order, as a drag leaves it
  ensureRowIds(DAYS); afterSchedMutate(); await settle(); markAll()
  expect([fresh(), weekNew()]).toEqual([0, 0])
}
/* read as Saber while Hunter stays signed in on his page: a sign-in would empty his Undo list */
const seenBy = <T,>(who: string, fn: () => T): T => { setMe(who); try { return fn() } finally { setMe(PID.hunter) } }

describe('answer 3 (D4078, D4293 T3) — one section\'s Auto sort writes one line, "‹list› · Auto sorted"', () => {
  const d = () => DAYS[FRI] as any
  const LISTS: [name: string, sec: string, line: string, rows: () => any[]][] = [
    ['a wave', `w.${FRI}.0`, 'AM · Auto sorted', () => d().waves[0].formations],
    ['a duty block', `d.${FRI}.0`, 'Duty block · SC DAY · Auto sorted', () => d().dutywaves[0].rows],
    ['a sims list', `s.${FRI}.oft`, 'Sim · OFT · Auto sorted', () => d().sims.oft],
    ['the Ground Programme', `g.${FRI}`, 'Ground · Auto sorted', () => d().ground],
    ['the Common Programme', `p.${FRI}`, 'Programme · Auto sorted', () => d().allhands],
  ]
  it.each(LISTS)('%s: one line, "1 new" to Saber and nothing to Hunter; its Undo takes the number back, its Redo brings it', async (_n, sec, line, rows) => {
    await board(); as('hunter')
    const order = () => rows().map(r => r.rid).join(), before = order(), n = ELOG.rows.length
    press({ sortsec: sec }); await settle()
    expect(order(), 'the rows moved').not.toBe(before)
    const wrote = ELOG.rows.slice(n)
    expect(wrote.map(r => [r.lbl, r.date, r.page, r.affects, histKind(r)])).toEqual([[line, fri(), 'schedule', true, 'scheduleAct']])
    expect(wrote[0]!.step, 'a line of the sort\'s own step').toBeTruthy()
    expect([fresh(), weekNew()], 'the sorter').toEqual([0, 0])
    const saber = () => seenBy(PID.saber, () => [fresh(), weekNew(), news().map(l => l.title)])
    expect(saber()).toEqual([1, 1, [line]])
    expect(globalUndo().ok).toBe(true); await settle()
    expect(order(), 'back as it was').toBe(before); expect(saber()).toEqual([0, 0, []])
    expect(globalRedo().ok).toBe(true); await settle()
    expect(saber().slice(0, 2)).toEqual([1, 1])
    seenBy(PID.saber, markAll); expect(saber()).toEqual([0, 0, []])
    press({ sortsec: sec }); await settle()
    expect(ELOG.rows.filter(r => / · Auto sorted$/.test(r.lbl)), 'already in order: no line').toHaveLength(1)
  })
  it('a wave whose In-time lines alone move writes it too', async () => {
    await board(); d().waves[0].formations.reverse(); d().waves[0].intimes = ['RU IN TIME 09:00', 'VL IN TIME 07:00']; as('hunter')
    press({ sortsec: `w.${FRI}.0` }); await settle()
    expect(d().waves[0].intimes).toEqual(['VL IN TIME 07:00', 'RU IN TIME 09:00'])
    expect(ELOG.rows.at(-1)!.lbl).toBe('AM · Auto sorted')
  })
  it('the Ground Programme with no row moved on screen writes none: back to time order with the rows already in it, or stored out of an order it was drawn in', async () => {
    await board(); as('hunter'); const n = ELOG.rows.length
    d().ground.reverse(); press({ sortsec: `g.${FRI}` }); await settle()
    expect(d().gman).toBe(false); expect(ELOG.rows).toHaveLength(n)
    d().ground.reverse(); press({ sortsec: `g.${FRI}` }); await settle()
    expect(d().ground.map((r: any) => r.prog)).toEqual(['ACADEMICS', 'PLANNING']); expect(ELOG.rows).toHaveLength(n)
  })
  it('"Sort all" keeps its one line for the day, no section line beside it', async () => {
    await board(); as('hunter'); const n = ELOG.rows.length
    askSortAll(FRI); sortAllCommit(); await settle()
    expect(ELOG.rows.slice(n).map(r => r.lbl)).toEqual(['Every section on Friday sorted'])
  })
})

describe('answer 6 (D346 (1) replaced) — a cancelled or restored row names itself, and its press goes there', () => {
  const d = () => DAYS[FRI] as any
  const groups = (dates = [fri()], week = false) => byItem(linesFor(dates), week, dates)
  const cxEntries = () => groups().flatMap(g => g.entries).filter(e => /^(CX|Restored)/.test(e.text) || /CX|Restored/.test(e.row.lbl))
  const say = (e: Entry) => [e.title, e.detail, e.text, e.from, e.to]
  const goes = (e: Entry) => jumpOf({ ...e.line, key: e.key, date: e.date }, weekDates(CURWEEK), fri())
  /* the button, the item's title as its other changes are titled, the jet where the line has two, and the place a press goes to */
  const KINDS: [name: string, press: Record<string, string>, title: string, jet: string, key: string, other: string][] = [
    ['a flying line', { lcx: `${FRI}.0.0.0` }, 'Flying · VL BFM', '', `fr:${FRI}.0.0.0`, `ff:${FRI}.0.0.to`],
    ['one jet of a line of two', { lcx: `${FRI}.0.1.1` }, 'Flying · RU ACM', '#2', `fr:${FRI}.0.1.1`, `ff:${FRI}.0.1.to`],
    ['a duty', { drcx: `${FRI}.0.0` }, 'Duty · SDO', '', `dr:${FRI}.0.0.role`, `dr:${FRI}.0.0.str`],
    ['a sim', { srcx: `${FRI}.oft.0` }, 'Sim · OFT EP-9', '', `sr:${FRI}.oft.0.label`, `sr:${FRI}.oft.0.str`],
    ['a ground item', { grcx: `${FRI}.0` }, 'Ground · PLANNING', '', `gr:${FRI}.0.prog`, `gr:${FRI}.0.str`],
    ['a programme item', { pcx: `${FRI}.0` }, 'Programme · SODB', '', `ap:${FRI}.0.prog`, `ap:${FRI}.0.str`],
  ]
  it.each(KINDS)('%s: under the row\'s own item, the reason alone, then "Restored"; a press goes to the row', async (_n, btn, title, jet, key, other) => {
    await board(); as('hunter')
    writeText(other, '11:30'); await settle()
    press(btn); cxCommit(true, 'WX'); await settle()
    press(btn); cxCommit(false, ''); await settle()
    const [back, off] = cxEntries()
    expect([off, back].map(e => say(e!))).toEqual([[title, jet, 'CX DUE WX', '', ''], [title, jet, 'Restored', '', '']])
    for (const e of [off, back]) expect(goes(e!)).toEqual({ keys: [key], di: FRI })
    expect(groups().map(g => [g.title, g.entries.length]), 'one item, the time beside them').toEqual([[title, 3]])
    expect(ELOG.rows.at(-1)).toMatchObject({ page: 'schedule', affects: true })
    expect(seenBy(PID.saber, fresh), 'the time alone: cancelled and restored, never seen, is nothing').toBe(1)
  })
  it.each(KINDS)('%s: "1 new", its line NEW; with no reason typed it reads CX', async (_n, btn, title, jet) => {
    await board(); as('hunter')
    press(btn); cxCommit(true, ''); await settle()
    expect(seenBy(PID.saber, () => [fresh(), news().length])).toEqual([1, 1])
    expect(say(cxEntries()[0]!)).toEqual([title, jet, 'CX', '', ''])
  })
  it.each(KINDS)('%s: deleted since, it keeps the name it had when the line was written, a reason with a dot in it too', async (_n, btn, title, jet) => {
    await board(); as('hunter')
    press(btn); cxCommit(true, 'WX · LATE'); await settle()
    d().waves = []; d().dutywaves = []; d().sims = { amt: [], oft: [] }; d().ground = []; d().allhands = []; afterSchedMutate(); await settle()
    expect(say(cxEntries()[0]!)).toEqual([title, jet, 'CX DUE WX · LATE', '', ''])
  })
  it('a row moved since is still found, by its hidden id; one renamed since reads by its name now, as its other lines do', async () => {
    await board(); as('hunter')
    press({ grcx: `${FRI}.0` }); cxCommit(true, 'WX'); await settle()
    press({ sortsec: `g.${FRI}` }); await settle()
    expect(d().ground[1].prog).toBe('PLANNING')
    writeText(`gr:${FRI}.1.prog`, 'MASS PLANNING'); await settle()
    const e = cxEntries()[0]!
    expect(goes(e)).toEqual({ keys: [`gr:${FRI}.1.prog`], di: FRI }); expect(e.title).toBe('Ground · MASS PLANNING')
  })
  it('a line written before this reads as it did, and nets with one written since', async () => {
    await board(); as('hunter')
    d().ground[0].cx = true; d().ground[0].cxr = 'WX'; afterSchedMutate()
    logAction(FRI, 'CX DUE WX — this item', { pl: `cx:gr:${FRI}.${d().ground[0].rid}.prog`, pv: ['', 'cx:WX'] }); elogFlush(); await settle()
    expect(say(cxEntries()[0]!)).toEqual(['The day', '', 'CX DUE WX — this item', '', ''])
    expect(seenBy(PID.saber, fresh)).toBe(1)
    press({ grcx: `${FRI}.0` }); cxCommit(false, ''); await settle()
    expect(seenBy(PID.saber, fresh), 'restored before she looked').toBe(0)
  })
  it('the words of the same row are not mixed with it: retitled by Hunter and cancelled, 2; the cancel seen, the title alone put back: 1', async () => {
    await board(); as('hunter')
    writeText(`gr:${FRI}.0.prog`, 'BRIEFING'); press({ grcx: `${FRI}.0` }); cxCommit(true, 'WX'); await settle()
    expect(seenBy(PID.saber, fresh)).toBe(2)
    seenBy(PID.saber, markAll)
    writeText(`gr:${FRI}.0.prog`, 'PLANNING'); await settle()
    expect(seenBy(PID.saber, fresh)).toBe(1)
  })
  it('on the row, with History on: the dot, and the bubble naming the row and saying why', async () => {
    await board(); as('hunter')
    press({ grcx: `${FRI}.0` }); cxCommit(true, 'WX'); await settle()
    const root = el(`<div class="day" data-day="${FRI}"><span data-bfld="gr:${FRI}.0.prog">PLANNING</span><span data-bfld="gr:${FRI}.1.prog">ACADEMICS</span></div>`)
    document.body.append(root); setHistMode(true)
    try {
      refreshHistDots(root)
      const [row, other] = root.querySelectorAll<HTMLElement>('[data-bfld]')
      expect([row!.hasAttribute('data-histdot'), other!.hasAttribute('data-histdot')]).toEqual([true, false])
      expect(pinHistBubAt(row!)).toBe(true)
      const bubble = () => [document.querySelector('.histbub .hb-what')!.textContent, ...[...document.querySelectorAll('.histbub .hb-chg')].map(e => e.textContent)]
      expect(bubble(), 'the row named once, the reason alone').toEqual(['Ground · PLANNING', 'CX DUE WX'])
      hideHistBub(); press({ grcx: `${FRI}.0` }); cxCommit(false, ''); await settle()
      expect(pinHistBubAt(row!)).toBe(true)
      expect(bubble()).toEqual(['Ground · PLANNING', 'CX DUE WX', 'Restored'])
      hideHistBub(); writeText(`gr:${FRI}.0.prog`, 'BRIEFING'); await settle()
      expect(pinHistBubAt(row!)).toBe(true)
      expect(bubble().slice(1), 'beside the words typed there').toEqual(['CX DUE WX', 'Restored', 'PLANNING → BRIEFING'])
    } finally { hideHistBub(); setHistMode(false); refreshHistDots(root); root.remove() }
  })
})

describe('D4571 — an input is an item too: someone else\'s new one stays "1 new" through your own edits, until you mark it', () => {
  const THU = 3, thu = () => weekDates(CURWEEK)[THU]!
  const save = (patch: object, people: string[] = idsOf(meeting()).map(String)) => { expect(commitInput(meeting(), { ...draftOf(meeting()), ...patch }, people)).toBe(true) }
  const file = async () => { as('hunter'); fileMeeting(); await settle(); as('saber'); expect([fresh(), weekNew()]).toEqual([1, 1]) }
  const row = () => { const r = meetingRow(); expect(r, 'its row on the schedule').toBeGreaterThanOrEqual(0); return r }
  const OWN: [string, () => void][] = [
    ['its time', () => save({ s: 600, e: 660, sTime: '10:00', eTime: '11:00' })],
    ['its remarks', () => save({ remarks: 'Room 2' })],
    ['a person put in', () => save({}, [PID.ranger, PID.saber])],
    ['the only person changed', () => save({}, [PID.saber])],
    ['her document', () => save({ docIds: ['d1'] })],
    ['its LATE mark', () => { expect(writeInputsAs(SCHED_TYPES.lateOff, () => { setLateOff(meeting(), true) })).toBe(true) }],
    ['a person put in on its row', () => { rowPut(`g:${FRI}.${row()}.+`, PID.saber); expect(idsOf(meeting())).toContain(PID.saber) }],
    ['its row\'s start', () => { writeText(`gr:${FRI}.${row()}.str`, '08:30') }],
    ['its row cancelled', () => { press({ grcx: `${FRI}.${row()}` }); cxCommit(true, 'WX'); expect(meeting().cx).toBe(true) }],
    ['a second day', () => save({ start: thu(), end: fri() })],   // last: over two days its row is not Friday's alone
  ]
  it.each(OWN)('%s: still "1 new" with Hunter\'s filing NEW and hers not; marked: nothing, and her next edit nothing', async (_n, own) => {
    await file(); const n = ELOG.rows.length
    own(); await settle()
    expect(ELOG.rows.length, 'her edit is in the history').toBeGreaterThan(n)
    expect([fresh(), weekNew(), headWords(true)]).toEqual([1, 1, ['1 new']])
    expect(news().flatMap(l => l.rows).map(r => [r.pid, r.pl])).toEqual([[PID.hunter, `inp:${meeting().iid}`]])
    markAll(); expect([fresh(), weekNew()]).toEqual([0, 0])
    save({ remarks: 'Bring the file' }); await settle(); expect([fresh(), weekNew()], 'marked: her own edit').toEqual([0, 0])
    as('hunter'); save({ remarks: 'Room 9' }); await settle()
    as('saber'); expect([fresh(), weekNew()], 'his later change').toEqual([1, 1])
  })
  it.each(OWN)('%s, then Hunter deletes it: 1; then nothing once marked. Deleted by her: nothing', async (_n, own) => {
    await file(); own(); await settle()
    as('hunter'); removeInput(meeting()); await settle()
    as('saber'); expect(fresh()).toBe(1); expect(news().some(l => / deleted · /.test(l.title))).toBe(true)
    markAll(); expect([fresh(), weekNew()]).toEqual([0, 0])
    await file(); own(); await settle(); removeInput(meeting()); await settle()
    expect([fresh(THU), fresh(), weekNew()]).toEqual([0, 0, 0])
  })
  it('all of them, one after another, with Hunter\'s own later edits between: 1 throughout', async () => {
    await file()
    for (const [name, own] of OWN) { own(); await settle(); expect([fresh(), weekNew()], name).toEqual([1, 1]) }
    as('hunter'); save({ remarks: 'Room 9' }); await settle()
    as('saber'); expect([fresh(), weekNew()]).toEqual([1, 1])
  })
  it('moved by her to Thursday: the 1 goes with it, its filing listed there; moved back too; marking Thursday clears it', async () => {
    await file()
    save({ start: thu(), end: thu() }); await settle()
    expect([fresh(THU), fresh(), weekNew()]).toEqual([1, 0, 1])
    expect(news(THU).flatMap(l => l.rows).map(r => r.pl)).toEqual([`inp:${meeting().iid}`])
    save({ start: fri(), end: fri() }); await settle(); expect([fresh(THU), fresh(), weekNew()]).toEqual([0, 1, 1])
    save({ start: thu(), end: thu() }); await settle()
    markSeen(linesFor([thu()]).flatMap(l => l.rows)); expect([fresh(THU), fresh(), weekNew()]).toEqual([0, 0, 0])
  })
  it('filed by Hunter for another week and brought into this one by her: 1 on its day; taken out again: nothing here', async () => {
    const next = '2026-07-30'
    as('hunter'); fileMeeting(next); await settle()
    as('saber'); expect(weekNew()).toBe(0)
    save({ start: fri(), end: fri() }); await settle(); expect([fresh(), weekNew(), news().length]).toEqual([1, 1, 1])
    save({ start: next, end: next }); await settle(); expect([fresh(), weekNew()]).toEqual([0, 0])
  })
  it('its filing undone and redone by Hunter: nothing, then 1, her own edit on another input not disturbing it', async () => {
    as('hunter'); fileMeeting(); await settle()
    const saber = () => seenBy(PID.saber, () => [fresh(), weekNew()])
    expect(saber()).toEqual([1, 1])
    expect(globalUndo().ok).toBe(true); await settle(); expect(saber()).toEqual([0, 0])
    expect(globalRedo().ok).toBe(true); await settle(); expect(saber()).toEqual([1, 1])
    seenBy(PID.saber, markAll); expect(saber()).toEqual([0, 0])
    expect(globalUndo().ok).toBe(true); await settle(); expect(saber(), 'seen, then gone').toEqual([1, 1])
  })
  it('the man she put in herself wears no OG; the man Hunter filed it for does', async () => {
    await file()
    rowPut(`g:${FRI}.${row()}.+`, PID.saber); await settle()
    const at = (pid: string) => placeOnRow(`g:${FRI}.${row()}.+`, pid)
    expect([HOOKS.newToMe(at(PID.ranger)), HOOKS.newToMe(at(PID.saber))]).toEqual([true, false])
  })
})

/* A change that stands undone is as if never written, its Undo and Redo lines with it: an Undo puts back what stood, and with it
   what you did or did not know. The design: docs/superpowers/briefs/2026-12-25-draft-count-own-edit-redesign-fable.md.
   People change by setMe here, as a sign-in would empty their Undo lists */
describe('D4571 — an Undo puts back what you knew', () => {
  const THU = 3, thu = () => weekDates(CURWEEK)[THU]!
  const d = () => DAYS[FRI] as any
  const hunter = () => setMe(PID.hunter), saber = () => setMe(PID.saber)
  const undo = async () => { expect(globalUndo().ok, 'Undo').toBe(true); await settle() }
  const redo = async () => { expect(globalRedo().ok, 'Redo').toBe(true); await settle() }
  /* what Saber reads: the day's number and the week's, and the lines that are NEW to her */
  const reads = () => seenBy(PID.saber, () => [fresh(), weekNew()])
  const onBoth = () => seenBy(PID.saber, () => [fresh(THU), fresh(), weekNew()])
  const lit = () => seenBy(PID.saber, () => news().map(l => l.title))
  const litRows = () => seenBy(PID.saber, () => news().flatMap(l => l.rows))
  const mark = () => { seenBy(PID.saber, markAll); expect(reads()).toEqual([0, 0]) }
  const NONE = [0, 0], ONE = [1, 1]
  const file = async () => { as('hunter'); fileMeeting(); await settle() }
  const save = async (patch: object) => { expect(commitInput(meeting(), { ...draftOf(meeting()), ...patch }, idsOf(meeting()).map(String))).toBe(true); await settle() }
  const last = (list: any[]) => list.length - 1

  const KINDS: [name: string, add: () => void, del: () => void][] = [
    ['a ground item', () => press({ gradd: `${FRI}` }), () => press({ grdel: `${FRI}.${last(d().ground)}` })],
    ['a programme item', () => press({ padd: `${FRI}` }), () => press({ pdel: `${FRI}.${last(d().allhands)}` })],
    ['a duty', () => press({ dradd: `${FRI}.0` }), () => press({ drdel: `${FRI}.0.${last(d().dutywaves[0].rows)}` })],
    ['a sim', () => press({ sradd: `${FRI}.oft` }), () => press({ srdel: `${FRI}.oft.${last(d().sims.oft)}` })],
    ['a note', () => press({ nadd: `${FRI}` }), () => press({ ndel: `${FRI}.${last(d().notes)}` })],
    ['a wave', () => { addWave(FRI, null) }, () => press({ gdel: `${FRI}.${last(d().waves)}` })],
    ['a line', () => press({ gline: `${FRI}.0` }), () => press({ ldel: `${FRI}.0.${last(d().waves[0].formations)}.0` })],
    ['a jet', () => press({ lac: `${FRI}.0.0` }), () => press({ ldel: `${FRI}.0.0.${last(d().waves[0].formations[0].aircraft)}` })],
    ['an input', () => fileMeeting(), () => { removeInput(meeting()) }],
  ]
  it.each(KINDS)('%s: Hunter adds it; Saber, unmarked, deletes it: nothing; Undo: 1, his adding NEW, none of hers; Redo: nothing; Undo: 1; marked: nothing', async (_n, add, del) => {
    await board(); hunter(); add(); await settle()
    expect(reads()).toEqual(ONE); const added = lit(); expect(added).toHaveLength(1); expect(added[0]).toMatch(/ added\b/)
    saber(); del(); await settle(); expect(reads(), 'her delete').toEqual(NONE)
    saber(); await undo(); expect([reads(), lit()], 'her Undo').toEqual([ONE, added])
    expect(litRows().every(r => r.pid === PID.hunter)).toBe(true)
    saber(); await redo(); expect(reads(), 'her Redo').toEqual(NONE)
    saber(); await undo(); expect([reads(), lit()], 'her Undo again').toEqual([ONE, added])
    mark()
  })
  it.each(KINDS)('%s, marked first: her delete, its Undo and Redo leave nothing new; Hunter\'s delete after them is 1', async (_n, add, del) => {
    await board(); hunter(); add(); await settle(); mark()
    saber(); del(); await settle(); expect(reads()).toEqual(NONE)
    for (const act of [undo, redo, undo]) { saber(); await act(); expect(reads()).toEqual(NONE) }
    hunter(); del(); await settle(); expect(reads()).toEqual(ONE); expect(lit()[0]).toMatch(/ (removed|deleted)\b/)
  })
  it.each(KINDS)('%s: her delete, though undone, shows she knew of it (D3954): Hunter\'s delete then is 1, the removal NEW; his Undo: 1, his adding', async (_n, add, del) => {
    await board(); hunter(); add(); await settle(); const added = lit()
    saber(); del(); await settle(); await undo(); expect(reads()).toEqual(ONE)
    hunter(); del(); await settle(); expect(reads()).toEqual(ONE)
    expect(lit()).toHaveLength(1); expect(lit()[0]).toMatch(/ (removed|deleted)\b/)
    hunter(); await undo(); expect([reads(), lit()]).toEqual([ONE, added])
    mark()
  })
  it.each(KINDS)('%s she never touched, added and deleted by Hunter: nothing', async (_n, add, del) => {
    await board(); hunter(); add(); await settle(); del(); await settle(); expect(reads()).toEqual(NONE)
  })
  it('an input\'s row on the Ground Programme, deleted by her: nothing; her Undo: 1, his filing NEW', async () => {
    await file(); saber(); press({ grdel: `${FRI}.${meetingRow()}` }); await settle(); expect(reads()).toEqual(NONE)
    saber(); await undo(); expect(reads()).toEqual(ONE)
    expect(litRows().map(r => [r.pid, r.pl])).toEqual([[PID.hunter, `inp:${meeting().iid}`]])
  })
  it('an input she moves to Thursday: 1 there, none on Friday; her Undo: the other way round', async () => {
    await file()
    saber(); await save({ start: thu(), end: thu() }); expect(onBoth()).toEqual([1, 0, 1])
    saber(); await undo(); expect(onBoth()).toEqual([0, 1, 1])
    saber(); await redo(); expect(onBoth()).toEqual([1, 0, 1])
  })
  it('an input Hunter filed and moved to Thursday, moved back by her: 1 on Friday; her Undo: 1 on Thursday, none on Friday', async () => {
    await file(); await save({ start: thu(), end: thu() }); expect(onBoth()).toEqual([1, 0, 1])
    saber(); await save({ start: fri(), end: fri() }); expect(onBoth()).toEqual([0, 1, 1])
    saber(); await undo(); expect(onBoth()).toEqual([1, 0, 1])
  })
  it('Hunter adds PLANNING with its end; Saber changes the end and presses Undo: 1, his End line NEW again', async () => {
    const r = await planning(), all = lit()
    saber(); writeText(`gr:${FRI}.${r}.end`, '12:30'); await settle(); expect([reads(), lit().length], 'the end is hers now (D4569)').toEqual([ONE, all.length - 1])
    saber(); await undo(); expect([reads(), lit()]).toEqual([ONE, all])
    saber(); await redo(); expect([reads(), lit().length]).toEqual([ONE, all.length - 1])
  })
  it('a box on a row she knows: his change 1, hers 0 (D4569), her Undo 1, her Redo 0', async () => {
    await board(); hunter(); writeText(`ap:${FRI}.0.str`, '07:11'); await settle(); expect(reads()).toEqual(ONE); const his = lit()
    saber(); writeText(`ap:${FRI}.0.str`, '07:30'); await settle(); expect(reads()).toEqual(NONE)
    saber(); await undo(); expect([reads(), lit()], 'his value stands there, unseen').toEqual([ONE, his])
    saber(); await redo(); expect(reads()).toEqual(NONE)
  })
  it('his change and its Undo unseen, then his next: 1, one line NEW (D4133); his Redo instead: three (D4150)', async () => {
    await board(); hunter(); writeText(`ap:${FRI}.0.str`, '07:11'); await settle(); await undo(); expect([reads(), lit()]).toEqual([NONE, []])
    hunter(); await redo(); expect([reads(), lit().length]).toEqual([ONE, 3])
    hunter(); await undo(); expect([reads(), lit()]).toEqual([NONE, []])
    writeText(`ap:${FRI}.0.str`, '07:12'); await settle(); expect([reads(), lit().length]).toEqual([ONE, 1])
  })
  it('a row she edited, its adding undone by Hunter once she has taken her edit back (refused till then): 1, his Undo\'s line NEW (D3954)', async () => {
    as('hunter'); press({ gradd: `${FRI}` }); await settle()
    saber(); writeText(`gr:${FRI}.${last(d().ground)}.end`, '12:30'); await settle(); expect(reads()).toEqual(ONE)
    hunter(); expect(globalUndo().ok, 'over her edit').toBe(false); await settle()
    saber(); await undo(); expect(reads()).toEqual(ONE)
    hunter(); await undo(); expect(reads()).toEqual(ONE); expect(litRows().map(r => [r.pid, r.rv])).toEqual([[PID.hunter, 'undo']])
  })
  it('a change she marked, undone by Hunter: 1; redone unseen: nothing (D3466)', async () => {
    await board(); hunter(); writeText(`ap:${FRI}.0.str`, '07:11'); await settle(); mark()
    hunter(); await undo(); expect([reads(), litRows().map(r => r.rv)]).toEqual([ONE, ['undo']])
    hunter(); await redo(); expect(reads()).toEqual(NONE)
  })
})

/* The five cases a fresh reader showed failing on 25 Dec 26, as written there but for the helpers this file already has */
describe('D4571 — the reader\'s five cases', () => {
  const n = () => chgDayCounts(FRI).fresh
  const lit = () => linesFor([weekDates(CURWEEK)[FRI]!]).filter(l => l.fresh).map(l => l.title)
  const d = () => DAYS[FRI] as any
  const dentist = () => (INPUTS as any[]).find(x => x.title === 'Dentist')
  const file = async () => {
    as('hunter')
    expect(commitNewInput(draftOf({ person: PID.ranger, type: 'Meeting', title: 'Dentist', date: 'Jul 17', yr: 2026, allday: false, s: 540, e: 600, remarks: '' }))).toBe(true)
    await settle()
  }
  it('claim 1a: Hunter files Ranger\'s Dentist on the programme; Saber, who has not marked it, adds a remark: still "1 new"', async () => {
    await file(); as('saber'); expect(n()).toBe(1)
    expect(commitInput(dentist(), { ...draftOf(dentist()), remarks: 'Bring card' }, [PID.ranger])).toBe(true); await settle()
    expect([n(), lit().some(t => /Dentist added/.test(t))]).toEqual([1, true])
  })
  it('claim 1b: …or cancels its row on the Ground Programme: still "1 new"', async () => {
    await file(); as('saber'); expect(n()).toBe(1)
    press({ grcx: `${FRI}.${d().ground.findIndex((r: any) => r.src === dentist().iid)}` }); cxCommit(true, 'WX'); await settle()
    expect([n(), lit().some(t => /Dentist added/.test(t))]).toEqual([1, true])
  })
  it('claim 2a: Hunter adds and fills PLANNING; Saber deletes it by mistake and presses Undo: still "1 new"', async () => {
    const r = await planning()
    as('saber'); expect(n()).toBe(1)
    press({ grdel: `${FRI}.${r}` }); await settle(); expect(n()).toBe(0)
    expect(globalUndo().ok).toBe(true); await settle()
    expect([n(), lit().includes('Ground item added')]).toEqual([1, true])
  })
  it('claim 2b: the same with a new empty wave: still "1 new"', async () => {
    as('hunter'); addWave(FRI, null); await settle()
    as('saber'); expect(n()).toBe(1)
    press({ gdel: `${FRI}.${d().waves.length - 1}` }); await settle()
    expect(globalUndo().ok).toBe(true); await settle()
    expect([n(), lit()]).toEqual([1, ['Wave added']])
  })
  it('claim 3: Hunter\'s change and its Undo, both before Saber looks, are never NEW, his next change to that start is (D4133)', async () => {
    as('hunter'); writeText(`ap:${FRI}.0.str`, '07:11'); await settle(); expect(globalUndo().ok).toBe(true); await settle()
    as('saber'); expect([n(), lit()]).toEqual([0, []])
    as('hunter'); writeText(`ap:${FRI}.0.str`, '07:12'); await settle()
    as('saber'); expect([n(), lit().length]).toEqual([1, 1])
  })
})

/* The second redesign's claims (docs/superpowers/briefs/2026-12-26-draft-count-undone-redesign2-opus.md): a change is asked
   whether it stands now, and whether it stood after the last of its lines you knew. The random runs against a second, plain
   reading of the same rule are new-to-you.random.test.tsx. People change by setMe, as a sign-in would empty their Undo lists,
   but where the title says one browser */
describe('D4571 — what stands now, against what stood when you last knew', () => {
  const WED = 2, THU = 3, SAT = 5
  const day = (i: number) => weekDates(CURWEEK)[i]!
  const d = () => DAYS[FRI] as any
  const hunter = () => setMe(PID.hunter), saber = () => setMe(PID.saber)
  const undo = async () => { expect(globalUndo().ok, 'Undo').toBe(true); await settle() }
  const redo = async () => { expect(globalRedo().ok, 'Redo').toBe(true); await settle() }
  const n = () => seenBy(PID.saber, () => fresh())
  const lit = () => seenBy(PID.saber, () => news().map(l => l.title))
  const zz = () => (INPUTS as any[]).find(r => r.title === 'Zz')
  const file = async (a: string, b = a) => {
    expect(commitNewInput({ ...draftOf({ person: PID.ranger, type: 'Meeting', title: 'Zz', date: 'Jul 17', yr: 2026, allday: false, s: 540, e: 600, remarks: '' }), start: a, end: b })).toBe(true); await settle()
  }
  const save = async (patch: object) => { expect(commitInput(zz(), { ...draftOf(zz()), ...patch } as any, idsOf(zz()).map(String))).toBe(true); await settle() }
  const move = (a: number, b = a) => save({ start: day(a), end: day(b) })
  const cancel = async (on: boolean, why = '') => { press({ grcx: `${FRI}.0` }); cxCommit(on, why); await settle() }

  describe('an input he moved, unseen: her own change on it and her Undo do not hide his move (one browser)', () => {
    /* Wednesday, Thursday, Friday, the week, for whoever is signed in */
    const reads = () => [fresh(WED), fresh(THU), fresh(), weekNew()]
    const his = async () => {
      as('hunter'); await file(day(THU)); as('saber'); markAll(); expect(reads()).toEqual([0, 0, 0, 0])
      as('hunter'); await move(FRI); as('saber'); expect(reads(), 'before').toEqual([0, 1, 1, 1])
    }
    it('D4571: she types a remark and presses Undo: still 1 on both days', async () => {
      await his(); const was = news().map(l => l.title); await save({ remarks: 'Room 2' }); await undo()
      expect([reads(), news().map(l => l.title)]).toEqual([[0, 1, 1, 1], was])
    })
    it('D4571: she deletes it and presses Undo: still 1 on both days', async () => {
      await his(); removeInput(zz()); await settle(); await undo(); expect(reads()).toEqual([0, 1, 1, 1])
    })
    it('D4571: he brought it in from another week, she types a remark and presses Undo: still 1', async () => {
      as('hunter'); await file('2026-07-30'); as('saber'); expect(markSeen(ELOG.rows)).toBe(true)
      as('hunter'); await move(FRI); as('saber'); expect(reads(), 'before').toEqual([0, 0, 1, 1])
      await save({ remarks: 'Room 2' }); await undo(); expect(reads()).toEqual([0, 0, 1, 1])
    })
    it('D4571: he lengthened it to Friday, she types a remark and presses Undo: as before', async () => {
      as('hunter'); await file(day(THU)); as('saber'); markAll(); as('hunter'); await move(THU, FRI)
      as('saber'); const was = reads(); expect(was[2]).toBe(1)
      await save({ remarks: 'Room 2' }); await undo(); expect(reads()).toEqual(was)
    })
    it('D4571: a day it stood on only by a move of her own she took back reads nothing', async () => {
      as('hunter'); await file(day(THU), day(FRI)); await move(WED, FRI); await undo()
      as('saber'); expect(reads()).toEqual([0, 1, 1, 1])
      await move(WED, FRI); removeInput(zz()); await settle(); await undo(); await undo(); expect(reads()).toEqual([0, 1, 1, 1])
    })
  })

  describe('her change, his change and his Undo on top of it, then her Undo', () => {
    const start = async () => {
      as('saber'); d().ground = [{ prog: 'PLANNING', str: '11:00', end: '12:00', who: '' }]; d().gman = true
      ensureRowIds(DAYS); afterSchedMutate(); await settle(); markAll(); expect(fresh()).toBe(0)
    }
    it('D4571: she adds a ground item, he deletes it and presses Undo, she undoes her adding: nothing', async () => {
      await start(); saber(); press({ gradd: `${FRI}` }); await settle()
      hunter(); press({ grdel: `${FRI}.1` }); await settle(); await undo(); expect(n()).toBe(0)
      saber(); await undo(); expect(d().ground.length).toBe(1); expect([n(), lit()]).toEqual([0, []])
    })
    it('D4571: he cancels PLANNING unseen, she restores it, he cancels again and presses Undo, she undoes her restore: his cancel stands, 1', async () => {
      await start(); hunter(); await cancel(true, 'WX'); expect(n()).toBe(1)
      saber(); await cancel(false); expect(n()).toBe(0)
      hunter(); await cancel(true, 'OPS'); await undo(); expect(n()).toBe(0)
      saber(); await undo(); expect([d().ground[0].cx, d().ground[0].cxr]).toEqual([true, 'WX']); expect(n()).toBe(1)
    })
    it('D4571: she files an input, he deletes it and presses Undo, she undoes her filing: nothing', async () => {
      as('saber'); await settle(); markAll(); await file(day(FRI))
      hunter(); removeInput(zz()); await settle(); await undo()
      saber(); await undo(); expect(zz()).toBeUndefined(); expect([n(), lit()]).toEqual([0, []])
    })
  })

  /* Friday with one line and one ground item, all of it marked by Saber, and no second plan */
  const start = async () => {
    SCHED.drafts = {}; SCHED.curDraft = {}
    as('saber')
    d().waves = [{ label: 'AM', night: false, intimes: [], traffic: [], formations: [{ cs: 'RU', msn: 'ACM', to: '09:00', ld: '10:00', aircraft: [{ p: '', w: '', area: '', rmks: '', opts: {} }] }] }]
    d().ground = [{ prog: 'ACADEMICS', str: '09:00', end: '10:00', who: '' }]; d().gman = true
    ensureRowIds(DAYS); afterSchedMutate(); await settle(); markAll(); hunter(); expect(n()).toBe(0)
  }
  const write = async (cells: [string, string][]) => { for (const [key, v] of cells) { writeText(key, v); await settle() } }

  describe('a day with several plans', () => {
    const plan = async () => { const t = draftDup(FRI)!; logAction(FRI, `Plan "${t.name}" created — a copy of the day as it stood`); afterSchedMutate(); await settle() }
    const pick = async (name: string) => { expect(switchDraft(FRI, dayDrafts(FRI).find((p: any) => p.name === name)!.id)).not.toBe(false); await settle() }
    const item = async () => {
      hunter(); press({ gradd: `${FRI}` }); await settle(); const at = `gr:${FRI}.${d().ground.length - 1}.`
      await write([[at + 'prog', 'PLANNING'], [at + 'str', '11:00'], [at + 'end', '12:00'], [at + 'rmks', 'Room 2']])
      return d().ground.length - 1
    }
    const line = async () => {
      hunter(); press({ gline: `${FRI}.0` }); await settle(); const at = `ff:${FRI}.0.${d().waves[0].formations.length - 1}.`
      await write([[at + 'cs', 'VL'], [at + 'msn', 'BFM'], [at + 'to', '12:40'], [at + 'ld', '13:40']])
      return d().waves[0].formations.length - 1
    }
    it.each<[string, () => Promise<number>, (r: number) => void]>([
      ['a ground item', item, r => press({ grdel: `${FRI}.${r}` })],
      ['a flying line', line, r => press({ ldel: `${FRI}.0.${r}.0` })],
    ])('D4571: %s of his she deletes on Plan B alone: nothing there, 1 on Plan A with his adding NEW, and the same after her Undos', async (_n, add, del) => {
      await start(); const r = await add(), all = lit(); expect([n(), all.length]).toEqual([1, 5])
      saber(); await plan(); expect([n(), lit()]).toEqual([1, all])
      saber(); del(r); await settle(); expect([n(), lit()]).toEqual([0, []])
      saber(); await pick('Plan A'); expect([n(), lit()], 'Plan A again').toEqual([1, all])
      saber(); await pick('Plan B'); expect([n(), lit()], 'Plan B again').toEqual([0, []])
      saber(); await undo(); expect([n(), lit()]).toEqual([1, all])
      saber(); await undo(); await undo(); expect([n(), lit()], 'the delete undone too').toEqual([1, all])
      seenBy(PID.saber, markAll); expect(n()).toBe(0)
    })
    it('D4569: her edit on Plan B of a box he changed unseen settles it there; Plan A shows his value, still 1', async () => {
      await start(); hunter(); await write([[`gr:${FRI}.0.str`, '09:30']]); expect(n()).toBe(1); const his = lit()
      saber(); await plan(); saber(); await write([[`gr:${FRI}.0.str`, '08:00']]); expect(n()).toBe(0)
      saber(); await pick('Plan A'); expect([d().ground[0].str, n(), lit()]).toEqual(['09:30', 1, his])
    })
    it('D4569: his cancel unseen, restored by her on Plan B: Plan A has it cancelled, still 1', async () => {
      await start(); hunter(); await cancel(true, 'WX'); expect(n()).toBe(1)
      saber(); await plan(); saber(); await cancel(false); expect(n()).toBe(0)
      saber(); await pick('Plan A'); expect([d().ground[0].cx, n()]).toEqual([true, 1])
    })
    it('D4571: his new item on Plan A alone; she goes to a plan made before it: nothing there', async () => {
      await start(); saber(); await plan(); await pick('Plan A'); await item(); expect(n()).toBe(1)
      saber(); await pick('Plan B'); expect([n(), lit()]).toEqual([0, []])
      saber(); await pick('Plan A'); expect([n(), lit().length]).toEqual([1, 5])
    })
  })

  describe('an input he moved: her save settles the day it stands on, her Undo of it unsettles it; its filing waits for a mark', () => {
    /* Wednesday to Saturday, then the week, as Saber reads them */
    const reads = () => seenBy(PID.saber, () => [...[WED, THU, FRI, SAT].map(i => fresh(i)), weekNew()])
    const known = async (a: number, b = a) => { await start(); await file(day(a), day(b)); seenBy(PID.saber, markAll); expect(reads()).toEqual([0, 0, 0, 0, 0]) }
    it('D4569: one she knows, moved by him to Friday: her remark settles Friday, her Undo brings its 1 back, her Redo settles it; Thursday stays 1; marked: nothing', async () => {
      await known(THU); await move(FRI); expect(reads()).toEqual([0, 1, 1, 0, 1])
      saber(); await save({ remarks: 'Room 2' }); expect(reads()).toEqual([0, 1, 0, 0, 1])
      saber(); await undo(); expect(reads()).toEqual([0, 1, 1, 0, 1])
      saber(); await redo(); expect(reads()).toEqual([0, 1, 0, 0, 1])
      seenBy(PID.saber, markAll); expect(reads()).toEqual([0, 0, 0, 0, 0])
    })
    it('D4569: …stretched by her to Friday and Saturday: Friday is hers now, Thursday, which he took it off, still 1; her Undo: as before', async () => {
      await known(THU); await move(FRI)
      saber(); await move(FRI, SAT); expect(reads()).toEqual([0, 1, 0, 0, 1])
      saber(); await undo(); expect(reads()).toEqual([0, 1, 1, 0, 1])
    })
    it('D4571: one he filed on Thursday and Friday, unmarked: 1 on both through her remark; he takes it off Friday: 1 there still, through her next (D3954)', async () => {
      await start(); await file(day(THU), day(FRI)); saber(); await save({ remarks: 'Room 2' }); expect(reads()).toEqual([0, 1, 1, 0, 1])
      hunter(); await move(THU); expect(reads()).toEqual([0, 1, 1, 0, 1])
      saber(); await save({ remarks: 'Room 3' }); expect(reads()).toEqual([0, 1, 1, 0, 1])
    })
    it('D3466: one she knows, taken off the programme by him: 1, and still 1 once she re-dates or deletes it', async () => {
      await known(FRI); press({ grdel: `${FRI}.${d().ground.findIndex((r: any) => r.src === zz().iid)}` }); await settle(); expect(zz().acc).toBe('r')
      expect(reads()).toEqual([0, 0, 1, 0, 1])
      saber(); await move(WED, FRI); expect(reads()).toEqual([0, 0, 1, 0, 1])
      saber(); removeInput(zz()); await settle(); expect(reads()).toEqual([0, 0, 1, 0, 1])
    })
  })

  describe('an Undo\'s line that also names steps with no line here (several squadrons; a step that wrote none)', () => {
    /* the newest line, an Undo's or a Redo's, as a history kept by several squadrons would have it */
    const names = (only = false) => {
      const at = ELOG.rows.length - 1, r = ELOG.rows[at]!; expect(r.rv).toBeTruthy()
      ELOG.rows[at] = { ...r, steps: only ? ['theirs'] : ['theirs', ...r.steps!, 'wrote none'] }
    }
    it('D4133, D4150: they are passed over, and the one that has a line is undone and done again', async () => {
      await start(); await write([[`gr:${FRI}.0.str`, '09:30']]); expect(n()).toBe(1)
      await undo(); names(); expect([n(), lit()]).toEqual([0, []])
      await redo(); names(); expect([n(), lit().length]).toEqual([1, 3])
    })
    it('D4133: a line that names only such steps changes nothing', async () => {
      await start(); await write([[`gr:${FRI}.0.str`, '09:30'], [`gr:${FRI}.0.end`, '10:30']]); expect(n()).toBe(2); const was = lit()
      await undo(); await redo(); names(true); ELOG.rows.splice(-2, 1)
      expect([n(), lit()]).toEqual([2, was])
    })
  })

  describe('the week\'s list names the day a line is new on (the release sheet\'s finding 27)', () => {
    const groups = (days: number[]) => seenBy(PID.saber, () => byItem(linesFor(days.map(day)), days.length > 1, days.map(day)).map(g => [g.title, g.fresh]))
    const WEEK = [0, 1, 2, 3, 4, 5, 6]
    it.each([['her', saber], ['Hunter', hunter]])('D4571: filed by Hunter on Wednesday, moved to Thursday by %s: NEW under Thursday alone', async (_w, by) => {
      await start(); await file(day(WED)); expect(groups(WEEK)[0]).toEqual([expect.stringMatching(/^Wed · Input/), true])
      by(); await move(THU); hunter()
      expect(seenBy(PID.saber, () => [fresh(WED), fresh(THU)])).toEqual([0, 1])
      expect(groups(WEEK).filter(g => g[1])).toEqual([[expect.stringMatching(/^Thu · Input/), true]])
      expect(groups([THU]).filter(g => g[1])).toEqual([[expect.stringMatching(/^Input/), true]])
      expect(groups([WED]).filter(g => g[1])).toEqual([])
    })
  })
})

/* The last try (his D4580; docs/superpowers/briefs/2026-12-26-draft-count-new-last-try.md): the fifth reader's two ways a change
   was hidden (docs/superpowers/briefs/2026-12-26-count-read5/report.md) */
describe('D4580 — a meeting moved to another day and changed in other ways in the one Save stays new', () => {
  const WED = 2, THU = 3
  const day = (i: number) => weekDates(CURWEEK)[i]!
  const zz = () => (INPUTS as any[]).find(r => /^Zz/.test(r.title || ''))
  const file = async (a: number, b = a) => {
    as('hunter'); expect(commitNewInput({ ...draftOf({ person: PID.ranger, type: 'Meeting', title: 'Zz', date: 'Jul 17', yr: 2026, allday: false, s: 540, e: 600, remarks: '' }), start: day(a), end: day(b) })).toBe(true); await settle()
    as('saber'); markAll(); expect(reads()).toEqual([0, 0, 0, 0]); as('hunter')
  }
  const save = async (patch: object, people?: string[]) => { expect(commitInput(zz(), { ...draftOf(zz()), ...patch } as any, people ?? idsOf(zz()).map(String))).toBe(true); await settle() }
  /* Wednesday to Saturday, as Saber reads them */
  const reads = () => { as('saber'); return [WED, THU, FRI, 5].map(i => fresh(i)) }
  const BOTH = [PID.ranger, PID.hunter], toFri = () => ({ start: day(FRI), end: day(FRI) })

  it('with a man added, who is then taken off again: Thursday lost it, Friday has it', async () => {
    await file(THU); await save(toFri(), BOTH); expect(reads()).toEqual([0, 1, 1, 0])
    as('hunter'); await save({}, [PID.ranger]); expect(reads()).toEqual([0, 1, 1, 0])
  })
  it('with a man added: the line that says it moved is NEW on Friday', async () => {
    await file(THU); await save(toFri(), BOTH); as('saber')
    expect(news(FRI).some(l => / dates$/.test(l.title))).toBe(true)
  })
  it.each([
    ['its kind', { type: 'Event' }, { type: 'Meeting' }], ['its title', { title: 'Zz B' }, { title: 'Zz' }],
    ['its time', { sTime: '10:00', eTime: '11:00' }, { sTime: '09:00', eTime: '10:00' }], ['its remarks', { remarks: 'Room 2' }, { remarks: '' }],
  ])('with %s changed, then changed back: the same', async (_w, to, back) => {
    await file(THU); await save({ ...toFri(), ...to }); expect(reads()).toEqual([0, 1, 1, 0])
    as('hunter'); await save(back); expect(reads()).toEqual([0, 1, 1, 0])
  })
  /* its filing 2,000 lines ago, so the history no longer holds it */
  const forgotten = async (a: number, b = a) => {
    await file(a, b); for (let i = 0; i < 2000; i++) logAction(0, 'older work ' + i)
    await settle(); expect(ELOG.rows.some(r => r.iid)).toBe(false); as('saber'); markAll(); expect(reads()).toEqual([0, 0, 0, 0]); as('hunter')
  }
  it('its filing gone from the history: moved with a man added, Thursday lost it, Friday has it', async () => {
    await forgotten(THU); await save(toFri(), BOTH); expect(reads()).toEqual([0, 1, 1, 0])
  })
  it('its filing gone from the history: moved with its kind changed, the same', async () => {
    await forgotten(THU); await save({ ...toFri(), type: 'Event' }); expect(reads()).toEqual([0, 1, 1, 0])
  })
  it('its filing gone from the history: taken off Friday with a man added, Friday lost it', async () => {
    await forgotten(THU, FRI); await save({ start: day(THU), end: day(THU) }, BOTH); expect(reads()[2]).toBe(1)
  })
})

describe('D4580 — a published day with no second plan: edits thrown away, then the same change made again by someone else, is new', () => {
  const ground = () => (DAYS[FRI] as any).ground as any[]
  /* Load onto working copy: the version now out, the button pressed and pressed again */
  const load = async () => {
    setPage('editsched'); const b = document.createElement('button'); b.dataset.restore = String(FRI); b.dataset.rver = String(dayCurVer(FRI)); document.body.append(b)
    for (let i = 0; i < 2; i++) { routeClick({ target: b, stopPropagation() {}, preventDefault() {}, detail: 1 } as any); await settle() }
    b.remove()
  }
  const start = async () => {
    as('saber'); ground().splice(0, ground().length, { prog: 'ACADEMICS', str: '09:00', end: '10:00', who: '' }, { prog: 'SPORTS', str: '16:00', end: '17:00', who: '' })
    ensureRowIds(DAYS); afterSchedMutate(); await settle(); publish(); await settle(); markAll(); expect(fresh()).toBe(0); expect(dayDrafts(FRI).length).toBe(0)
  }
  it('she makes a start 09:30 and loads the Original back; he makes it 09:30: 1', async () => {
    await start(); writeText(`gr:${FRI}.0.str`, '09:30'); await settle(); await load(); expect(ground()[0].str).toBe('09:00'); expect(fresh()).toBe(0)
    as('hunter'); writeText(`gr:${FRI}.0.str`, '09:30'); await settle()
    as('saber'); expect(ground()[0].str).toBe('09:30'); expect([fresh(), news().length]).toEqual([1, 1])
  })
  it('she removes SPORTS and loads the Original back; he removes it: 1', async () => {
    await start(); press({ grdel: `${FRI}.1` }); await settle(); await load(); expect(ground().length).toBe(2); expect(fresh()).toBe(0)
    as('hunter'); press({ grdel: `${FRI}.1` }); await settle()
    as('saber'); expect(ground().length).toBe(1); expect(fresh()).toBe(1)
  })
  it('his removal marked, his loading back marked, his removal again: 1', async () => {
    await start(); as('hunter'); press({ grdel: `${FRI}.1` }); await settle(); as('saber'); expect(fresh()).toBe(1); markAll()
    as('hunter'); await load(); as('saber'); expect(fresh()).toBe(1); markAll(); expect(fresh()).toBe(0)
    as('hunter'); press({ grdel: `${FRI}.1` }); await settle(); as('saber'); expect(fresh()).toBe(1)
  })
})

/* A wave's In-time lines are one place with several lines in it. The history joins them with " / ", or ", " where " / " would
   read the same before and after (engine/publish.ts markInTimes); the day was read back joined with ", ", so a line cut at its
   comma read as if nothing had changed (found 26 Dec 26 by the last try's two scenario designers; his "A" the same day). */
describe('D4580 — a wave\'s In-time lines are read back as the history wrote them', () => {
  const wave = () => (DAYS[FRI] as any).waves[0]
  /* the typed box's own door: the lines set, then its one body for the history */
  const put = async (lines: string[]) => {
    schedWriteValue(SCHED_TYPES.text, () => { const was = wave().intimes.slice(); wave().intimes = lines; markInTimes(FRI, 0, was); afterSchedMutate(); return true }, { key: `it:${FRI}.0` })
    await settle(); expect(wave().intimes).toEqual(lines)
  }
  const start = async (own: string[]) => {
    as('saber')
    ;(DAYS[FRI] as any).waves = [{ label: 'AM', night: false, intimes: ['X'], traffic: [], formations: [{ cs: 'RU', msn: 'ACM', to: '14:00', ld: '15:00', aircraft: [{ p: '', w: '', area: '', rmks: '', opts: {} }] }] }]
    ensureRowIds(DAYS); afterSchedMutate(); await settle(); ELOG.rows.length = 0
    await put(own); markAll(); expect(fresh()).toBe(0)
  }
  const saber = () => { as('saber'); return [fresh(), news().length] }
  const ONE = ['IN TIME 09:00, RU ACM 10:00'], TWO = ['IN TIME 09:00', 'RU ACM 10:00']
  const SLASH = ['IN TIME 09:00 / RU ACM 10:00']

  it.each([
    ['one line cut in two at its comma', ONE, TWO],
    ['two lines joined into one by a comma', TWO, ONE],
    ['one line cut in two at its slash', SLASH, TWO],
    ['two lines joined into one by a slash', TWO, SLASH],
    ['one of two lines given another time', TWO, ['IN TIME 09:00', 'RU ACM 10:30']],
    ['one of two lines taken off', TWO, ['IN TIME 09:00']],
  ])('%s by Hunter: 1; marked, none', async (_n, was, now) => {
    await start(was); as('hunter'); await put(now)
    expect(saber()).toEqual([1, 1]); markAll(); expect(saber()).toEqual([0, 0])
  })
  it.each([['a comma', ONE], ['a slash', SLASH]])('one line with %s, on the wave before any line of the history, cut in two: 1', async (_n, was) => {
    await start(was); ELOG.rows.length = 0; as('hunter'); await put(TWO)
    expect(saber()).toEqual([1, 1])
  })
  it('the line shortened, then the second added: one place, 1', async () => {
    await start(ONE); as('hunter'); await put(['IN TIME 09:00']); await put(TWO)
    expect(saber()[0]).toBe(1)
  })
  it.each([['a comma', ONE], ['a slash', SLASH]])('a line with %s cut in two and joined again by hand: nothing new', async (_n, was) => {
    await start(was); as('hunter'); await put(TWO); await put(was)
    expect(saber()).toEqual([0, 0])
  })
  it('one of two lines changed and put back by hand: nothing new', async () => {
    await start(TWO); as('hunter'); await put(['IN TIME 09:00', 'RU ACM 10:30']); await put(TWO)
    expect(saber()).toEqual([0, 0])
  })
  it('cut in two by Hunter and undone by him: nothing; done again: 1', async () => {
    await start(ONE); as('hunter'); await put(TWO)
    // (read as Saber with nobody signed out: a sign-in empties the Undo list)
    const her = () => seenBy(PID.saber, () => [fresh(), news().length])
    expect(globalUndo().ok).toBe(true); await settle(); expect(her()).toEqual([0, 0])
    expect(globalRedo().ok).toBe(true); await settle(); expect(her()[0]).toBe(1)
  })
  it('Hunter cuts it, then she gives RU another time herself: hers settles his, nothing new', async () => {
    await start(ONE); as('hunter'); await put(TWO); as('saber'); await put(['IN TIME 09:00', 'RU ACM 10:15'])
    expect(saber()).toEqual([0, 0])
  })
})
