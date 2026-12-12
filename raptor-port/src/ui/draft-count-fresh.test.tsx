// @vitest-environment jsdom
/* [DRAFT-COUNT-HANDOVER] step (2), "the count" — THROUGH THE APP'S OWN DOORS. The day's "N new" compares what you last
   knew with what stands now, place by place (ui/changesmodel.ts; the design
   docs/superpowers/briefs/2026-12-12-draft-count-fresh-count-design.md). Its cases on made-up history lines are in
   changes-fresh.test.ts; here the lines are the ones the app itself writes — a drag's drop, the board's buttons, an
   input's save, a sign-off, Publish day — with "Mark all as seen" as the window presses it (state/changes.ts markSeen),
   and the count is read where a person reads it: the day's heading and the ⓘ Day details panel.
   His rulings: D3466, D3462, D3461, D170, D118 (the count); D3954, D3955, D3956, D3957 (round 4's N1–N4); D3960 (the
   panel shows "N new" when something is new to you, otherwise no count, as on the heading); D3501, D3958 (every line of
   the window stays, and its own numbers are not changed). */
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { ELOG, elogLoad, rowTouches, weekDates } from '../engine/editlog'
import { CURWEEK } from '../engine/waves'
import { INPUTS } from '../engine/inputs'
import { HOOKS } from '../engine/hooks'
import { setPage, setBoardDay, VWORK, DPREV } from '../state/view'
import { isNewToMe, markSeen } from '../state/changes'
import { applyDrop, setDrag } from './drag'
import { boardMbtn, cxCommit } from './board'
import { chgDayNew, dayCounts, linesFor, weekNew, weekRows } from './changesmodel'
import { dayStatHTML, dayInfoHTML, viewDayHTML } from './html'
import { writeSign } from './oilsign'
import { commitNewInput, commitInput, draftOf } from './inputedit'
import { SCHED, dayApproved, dayShownPendCount, dayPendingItems } from '../engine/publish'
import { commitSetDayApproved, commitUnpublish } from '../state/sched-commit'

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
/* the day's "N new" for whoever is signed in — and, each time it is read, the invariant: a day reads new only where a
   line on it is new to you */
const fresh = (di = FRI): number => {
  const wk = weekDates(CURWEEK)
  wk.forEach((d, i) => { if (chgDayNew(i) > 0) expect(ELOG.rows.some(r => rowTouches(r, d) && isNewToMe(r)), `${d} reads new, so a line on it is new to you`).toBe(true) })
  expect(dayCounts()[wk[di]!]!.fresh, 'the window\'s day picker reads the same number').toBe(chgDayNew(di))
  return chgDayNew(di)
}
const markAll = () => markSeen(weekRows())
const signAll = (who: string) => { for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, r, who) }
const publish = () => { signAll(PID.saber); expect((commitSetDayApproved(FRI, true) as { ok?: boolean }).ok, 'Publish day').toBe(true); expect(dayApproved(FRI)).toBe(true) }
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

describe('your own changes (D3954, D3955)', () => {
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
  it('D3955: Hunter moves a man X → Y (unseen); Saber moves him on himself, Y → Z: Y and Z are not new and wear no tag; X, which he left, still counts 1', () => {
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

describe('a published day (D3957, and parity with "N pending" on the ruled cases)', () => {
  it('D3957: Hunter signs and publishes Friday, nothing else changed: Saber sees "1 new"; seen: nothing', async () => {
    as('hunter')
    signAll(PID.saber)                               // an admin picks all four names (D212); the names are schedulers'
    expect((commitSetDayApproved(FRI, true) as { ok?: boolean }).ok, 'Publish day').toBe(true); await settle()
    as('saber')
    expect(dayShownPendCount(FRI), 'nothing waits').toBe(0)
    expect(fresh(), 'the day went out — the four sign-offs it spent count nothing').toBe(1)
    expect(headWords(true)).toEqual(['1 new'])
    markAll()
    expect(fresh()).toBe(0)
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
    expect(n, 'Saber\'s two changes and the publish are new to Ranger').toBe(3)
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
    expect(before[FRI], 'the man, the row, the cancel, the sign-off').toBe(4)
    elogLoad()
    expect(weekDates(CURWEEK).map((_, di) => fresh(di))).toEqual(before)
    expect(weekNew()).toBe(wk)
  })
})
