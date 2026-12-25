// @vitest-environment jsdom
/* "AFFECTS SCHEDULE · EVERYTHING" INSIDE "ALL CHANGES" (step 7 of [DRAFT-COUNT-HANDOVER]) — his D4204 (the choice, what each
   view holds, where each page starts), D4293 T1 (the Board starts as Edit Schedule does), T8 (kept until the window
   closes; the tab counts the view shown), T9 (a callsign, a man added, a man deleted), and the approved drawing D4295
   (DR2 — docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v6/drawings-list.md 2).
   Every line here is written by the app's own doors — a drop, a sign-off, an input's save, a decision on the Leave War, a
   tick on Quals — and read off the window as a person reads it. The table on made-up lines: engine/histclass.test.ts. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { PEOPLE } from '../engine/people'
import { INPUTS, inpId } from '../engine/inputs'
import { ELOG, elogStepUnitsClear, weekDates } from '../engine/editlog'
import { store } from '../engine/hooks'
import { CURWEEK } from '../engine/waves'
import { SCHED, dayApproved } from '../engine/publish'
import { draftDup, dayDrafts } from '../engine/drafts'
import { DAYTPL_CFG, addDayTpl, dayTplReset } from '../engine/daytpl'
import { hideDetail, hideKey } from '../engine/warnhide'
import { qualCols, setQualCols } from '../engine/qualcols'
import { setPage, setBoardDay, setLateOff, setChgWin, toggleWarnOff, CHGWIN, VWORK, DPREV } from '../state/view'
import { notify, writeInputs, writeInputsBatch, writeText } from '../state/store'
import { commitSetDayApproved, commitUnpublish, schedWriteValue, SCHED_TYPES } from '../state/sched-commit'
import { setMe } from '../state/auth'
import { updatePersonField } from '../state/quals-write'
import { addRosterPerson } from '../state/roster-add'
import { deletePerson } from '../state/person-delete'
import { changeLinesFor } from '../state/changelines'
import { PLANPUCKS, addPlanPuck, addPuckPeople, editPlanPuck, movePlanPuck, movePlanSection, movePuckPerson, removePlanPuck } from '../state/plan'
import { globalUndo, globalRedo } from '../undo/timeline'
import { addGrade, getState, grantOil, openDates, setBalanceLock, setBidState, setCell, setCellRange, setCells, setPersonGrade, setPostIn, setRequestWords, setTypedBalance } from '../leavewar/state/store'
import { postOut } from '../leavewar/sync'
import { applyDrop, setDrag } from './drag'
import { boardMbtn, dayTplMenu, planMenu, switchDraft } from './board'
import { routeClick } from './interactions'
import { writeSign } from './oilsign'
import { commitNewInput, draftOf } from './inputedit'
import { chgDayNew, dayFresh, linesFor, weekNew } from './changesmodel'
import { isNewToMe, markSeen } from '../state/changes'
import { ChangesWindow } from './ChangesWindow'
import { openChanges, closeChanges } from './changesopen'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear(); PLANPUCKS.length = 0
})
useMsqWorld()

const FRI = 4
const iso = (di: number) => weekDates(CURWEEK)[di]!
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const as = (who: 'saber' | 'hunter' | 'ranger', page: 'editsched' | 'viewsched' = 'editsched') => { signInAs(who); setPage(page) }
const freeRow = (n = 0): number => ((DAYS[FRI] as any).allhands as any[]).map((r, i) => (!r.who ? i : -1)).filter(i => i >= 0)[n]!
const drop = (pid: string, row: number) => {
  const cell = document.createElement('div'); cell.dataset.fill = `a:${FRI}.${row}.+`; document.body.append(cell)
  setDrag({ kind: 'roster', id: pid }); expect(applyDrop(cell, 0, 0)).toBe(true); cell.remove()
}
const signAll = () => { for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, r, PID.saber) }
const publish = () => { signAll(); expect((commitSetDayApproved(FRI, true) as { ok?: boolean }).ok).toBe(true); expect(dayApproved(FRI)).toBe(true) }
const file = (patch: object) => {
  const d = draftOf({ person: PID.ranger, type: 'LL', date: 'Jul 16', yr: 2026, allday: true, remarks: '', ...patch })
  expect(commitNewInput({ ...d, start: iso(3) })).toBe(true)
}
const putInput = (r: any) => { expect(writeInputs(() => { inpId(r); INPUTS.unshift(r) })).toBeTruthy(); return r }
const mc = () => putInput({ person: PID.ranger, date: 'Jul 16', yr: 2026, allday: true, type: 'ATT C', remarks: '', docId: 'd1' })
const note = (text = 'Room 2') => { expect(writeInputsBatch(() => addPlanPuck(iso(1), text))).toBeTruthy(); return PLANPUCKS[0]!.id as string }
const personPut = (id: string, patch: object) => changeLinesFor({ origin: 'user', scope: { module: 'people' }, actor: { role: 'admin' },
  changes: [{ op: 'put', collection: 'people', id, before: { ...(PEOPLE as any)[id] }, after: { ...(PEOPLE as any)[id], ...patch } }] } as any)

/* ---- the window ---- */
let host: HTMLElement | null = null, root: Root | null = null
afterEach(async () => {
  await act(async () => { root?.unmount(); closeChanges() })
  host?.remove(); root = host = null
})
const $ = (s: string) => host!.querySelector<HTMLElement>(s)
const $$ = (s: string) => [...host!.querySelectorAll<HTMLElement>(s)]
const draw = async (day = 'week', tab: 'new' | 'all' | 'out' = 'all') => {
  await act(async () => { openChanges(day, tab) })
  if (!root) { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host) }
  await act(async () => { root!.render(<ChangesWindow />) })
}
const choices = () => $$('.cw-view button')
const on = () => choices().filter(b => b.getAttribute('aria-checked') === 'true').map(b => b.textContent)
const click = async (el: HTMLElement | null) => { expect(el, 'there to press').toBeTruthy(); await act(async () => { el!.click() }) }
const pick = (label: string) => click(choices().find(b => b.textContent === label) || null)
const body = () => ($('.cw-body')!.textContent || '').replace(/\s+/g, ' ')
const tabNo = (label: string) => Number($$('.win-tab').find(b => b.textContent!.startsWith(label))!.querySelector('.c')!.textContent)
const key = async (el: HTMLElement, k: string) => { await act(async () => { el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })) }) }

/* ---- his table, one test a row ---- */
type Row = [name: string, make: () => void | Promise<void>, words: RegExp, affects: boolean]
const SCHED_ON = true, EVERY_ONLY = false
const ROWS: Row[] = [
  ['crew put on a row', () => drop(PID.ranger, freeRow()), /Ranger put on/, SCHED_ON],
  ['a time', () => { writeText(`ap:${FRI}.${freeRow()}.str`, '07:40') }, /Start.*07:40/, SCHED_ON],
  ['a scheduler-only note', () => { writeText(`pn:${FRI}`, 'Vault open late') }, /Programme notes.*Vault open late/, SCHED_ON],
  ['a warning hidden', () => {
    const k = hideKey({ di: FRI, code: 'clash', who: [PID.ranger], items: ['r1', 'r2'], msg: 'Overlap 09:00' })
    schedWriteValue(SCHED_TYPES.warnMute, () => toggleWarnOff(k), { key: hideDetail(true, FRI, 'Overlap 09:00') })
  }, /Overlap 09:00.*hidden/, SCHED_ON],
  ['a sign-off', () => { writeSign(FRI, 'cur', PID.saber) }, /Signed · CUR CK/, SCHED_ON],
  ['a sign-off cleared', () => { writeSign(FRI, 'cur', PID.saber); writeSign(FRI, 'cur', '') }, /Sign-off cleared/, SCHED_ON],
  ['a publish', publish, /Published — the Original/, SCHED_ON],
  ['a withdrawal', () => { publish(); expect((commitUnpublish(FRI) as { ok?: boolean }).ok).toBe(true) }, /The Original withdrawn/, SCHED_ON],
  ['a template applied to the day', async () => {
    dayTplReset(); addDayTpl(FRI); drop(PID.ranger, freeRow())
    const a = document.createElement('button'); document.body.append(a); dayTplMenu(a, FRI)
    const go = () => document.querySelector<HTMLElement>(`.wavemenu [data-daytplpick="${DAYTPL_CFG[0]!.id}"]`)!.click()
    go(); if (!ELOG.rows.some(r => /applied/.test(r.lbl))) { await settle(); if (!document.querySelector('.wavemenu')) dayTplMenu(a, FRI); go() }
    a.remove(); dayTplReset()
  }, /Day template .* applied/, SCHED_ON],
  ['a plan switched to', () => {
    expect(draftDup(FRI)).toBeTruthy()
    expect(switchDraft(FRI, dayDrafts(FRI)[0]!.id)).not.toBe(false)
  }, /is now "Plan A"/, SCHED_ON],
  ['a leave filed', () => file({}), /LL added/, SCHED_ON],
  ['a medical', () => { mc() }, /ATT C added/, SCHED_ON],
  ['a meeting’s times', () => { const r = putInput({ person: PID.ranger, date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, type: 'Meeting', remarks: '' }); writeInputs(() => { r.s = 570 }) }, /times.*09:30/, SCHED_ON],
  ['a posting', () => { expect(postOut(PID.ranger, iso(5), 'overseas')).toBe(true) }, /posting out/, SCHED_ON],
  ['a posting in', () => { expect(setPostIn(PID.ranger, iso(2))).toBe(true) }, /posting in/, SCHED_ON],
  ['an OIL day off approved', () => { setCell(PID.ranger, iso(3), 'OIL'); setBidState(PID.ranger, iso(3), 'approved') }, /OIL approved on the Leave War/, SCHED_ON],
  ['leave approved on the war', () => { setCell(PID.ranger, iso(3), 'LL'); setBidState(PID.ranger, iso(3), 'approved') }, /LL approved on the Leave War/, SCHED_ON],
  ['an approval taken back', () => { setCell(PID.ranger, iso(3), 'LL'); setBidState(PID.ranger, iso(3), 'approved'); setBidState(PID.ranger, iso(3), 'pending') }, /approval taken back/, SCHED_ON],
  ['the day’s earn switch', () => {
    setBoardDay(5)
    const i = document.createElement('input'); i.type = 'checkbox'; i.dataset.oilblank = '5'; document.body.append(i); boardMbtn({ target: i } as any); i.remove()
  }, /Nothing on this day earns OIL/, SCHED_ON],
  ['CAT', () => { expect(updatePersonField(PID.ranger, { cat: (PEOPLE as any)[PID.ranger].q === 'A' ? 'B' : 'A' })).toBeNull() }, /Quals · Ranger ?.*CAT/, SCHED_ON],
  ['the seat', () => personPut(PID.ranger, { seat: 'RCP' }), /Quals · Ranger ?.*seat/i, SCHED_ON],
  ['ground crew', () => personPut(PID.ranger, { pers: true }), /ground crew/, SCHED_ON],
  ['a callsign', () => { expect(updatePersonField('rocky', { callsign: 'Zephyr' })).toBeNull() }, /callsign.*Zephyr/, SCHED_ON],
  ['a man added to the roster', () => { expect(addRosterPerson({ cs: 'Newbie', ini: 'NB', seat: 'FCP', cat: 'C' })).toBeNull() }, /Newbie.*added to the roster/, SCHED_ON],
  ['a man deleted', () => { expect(deletePerson('rocky')).toBeNull() }, /deleted.*yes/, SCHED_ON],

  ['a leave balance', () => { expect(setTypedBalance(PID.ranger, 'LVE', 18, 2)).toBe(true) }, /LVE balance/, EVERY_ONLY],
  ['a grade', () => { expect(setPersonGrade(PID.ranger, 'sp')).toBe(true) }, /Grade.*Senior pilot/, EVERY_ONLY],
  ['the grades list', () => { expect(addGrade('Junior OPS', 10)).toBeTruthy() }, /add Junior OPS/, EVERY_ONLY],
  ['the balances lock', () => { expect(setBalanceLock(true)).toBe(true) }, /Balances locked/, EVERY_ONLY],
  ['OIL given by hand', () => { expect(grantOil([PID.ranger], 1, iso(1), 'given')).toBeNull() }, /OIL award given/, EVERY_ONLY],
  ['a bid refused that was never approved', () => { setCell(PID.ranger, iso(3), 'LL'); setBidState(PID.ranger, iso(3), 'refused') }, /refused/, EVERY_ONLY],
  ['a calendar note added', () => { note() }, /Note “Room 2” · added/, EVERY_ONLY],
  ['a calendar note’s words', () => { const id = note(); writeInputsBatch(() => editPlanPuck(id, 'Room 3')) }, /Note “Room 2” · words/, EVERY_ONLY],
  ['a calendar note moved', () => { const id = note(); writeInputsBatch(() => movePlanPuck(id, iso(2))) }, /Note “Room 2” · moved/, EVERY_ONLY],
  ['a calendar note’s people', () => { const id = note(); writeInputsBatch(() => addPuckPeople(id, [PID.ranger])) }, /Note “Room 2” · Ranger added/, EVERY_ONLY],
  ['a calendar note taken away', () => { const id = note(); writeInputsBatch(() => removePlanPuck(id)) }, /Note “Room 2” · taken away/, EVERY_ONLY],
  ['an input’s documents', () => { const r = mc(); writeInputs(() => { r.docIds = ['d1', 'd2'] }) }, /documents/, EVERY_ONLY],
  ['the LATE mark', () => { const r = mc(); writeInputs(() => { setLateOff(r, true) }) }, /LATE mark/, EVERY_ONLY],
  ['a plan merely created', () => createPlan(), /created — a copy of the day/, EVERY_ONLY],
]
/* the one plan row's own door: "+ Alt Plan" in the day's plans menu */
const createPlan = () => {
  const a = document.createElement('button'); document.body.append(a)
  planMenu(a, FRI)
  document.querySelector<HTMLElement>('.wavemenu [data-plandup]')!.click(); a.remove()
}

describe('D4204, D4293 T9 — each kind of change is under the view he ruled, and everything is under "Everything"', () => {
  it.each(ROWS)('%s', async (_name, make, words, affects) => {
    as('saber')
    await make()
    await settle()
    await draw('week')
    expect(on(), 'Edit Schedule starts on "Affects schedule"').toEqual(['Affects schedule'])
    expect(words.test(body()), `under "Affects schedule": ${body()}`).toBe(affects)
    await pick('Everything')
    expect(body(), 'under "Everything"').toMatch(words)
  })

  /* the ticks, by their columns: what a check reads is on "Affects schedule", the rest are records */
  it.each<[string, boolean]>([['san', true], ['sxo', true], ['daar', true], ['naar', true], ['scDay', true], ['scNight', true],
    ['mgmt', false], ['sched', false], ['nvg', false], ['imc', false], ['tf', false], ['c_low', false]])('the Quals tick %s — one a column', async (tick, affects) => {
    as('saber')
    const was = qualCols()
    if (tick === 'c_low') setQualCols([...was, { k: 'c_low', h: 'LOW LEVEL', lav: true }])
    try {
      personPut(PID.ranger, { quals: { ...(PEOPLE as any)[PID.ranger].quals, [tick]: !(PEOPLE as any)[PID.ranger].quals[tick] }, ...(tick === 'sxo' ? { sxo: !(PEOPLE as any)[PID.ranger].sxo } : {}), ...(tick === 'san' ? { san: !(PEOPLE as any)[PID.ranger].san } : {}) })
      await settle()
      await draw('week')
      expect(/Quals · Ranger/.test(body()), body()).toBe(affects)
      await pick('Everything')
      expect(body()).toMatch(/Quals · Ranger/)
    } finally { if (tick === 'c_low') setQualCols(was) }
  })

  it('a CAT changed today is found under today, with a draft Friday open — "on the day it was made"', async () => {
    as('saber'); setBoardDay(FRI)
    expect(updatePersonField(PID.ranger, { cat: 'B' })).toBeNull(); await settle()
    await draw('2026-07-15')
    expect(body()).toMatch(/Quals · Ranger/)
    await draw(iso(FRI))
    expect(body()).not.toMatch(/Quals · Ranger/)
  })

  it('an Undo and a Redo are in the view of the change they reverse', async () => {
    as('saber')
    drop(PID.ranger, freeRow()); expect(globalUndo().ok).toBe(true); expect(globalRedo().ok).toBe(true); await settle()
    await draw('week')
    expect(body()).toMatch(/Undo —/); expect(body()).toMatch(/Redo —/)
  })
  it('…so the Undo of a grade, a note and a document is under "Everything" only', async () => {
    as('saber')
    expect(setPersonGrade(PID.ranger, 'sp')).toBe(true); expect(globalUndo().ok).toBe(true)
    note(); expect(globalUndo().ok).toBe(true); expect(globalRedo().ok).toBe(true)
    await settle()
    expect(ELOG.rows.filter(r => r.rv).length, 'three Undo / Redo lines').toBe(3)
    await draw('week')
    expect(tabNo('All changes')).toBe(0)
    await pick('Everything')
    expect(body()).toMatch(/Undo —/); expect(body()).toMatch(/Redo —/)
  })
})

/* A CHANGE THAT WRITES NO LINE, AND ITS UNDO, WHICH WRITES ONE. With no line of the change to go by, the Undo of a calendar
   note put above another sat under Edit Schedule's "Affects schedule" as if the schedule had changed */
type Quiet = [name: string, page: string, setUp: () => void, change: () => unknown]
const inOrder = () => { writeInputsBatch(() => addPlanPuck(iso(1), 'Room 2', [PID.ranger, PID.hunter])); note('Room 3') }
const bidOf = () => { const r = getState().wars.flatMap(w => w.recs[PID.ranger]?.[iso(3)] ?? []).find(x => x.kind === 'request')!; return r.id }
const QUIET: Quiet[] = [
  ['a calendar note put above another', 'inputs', inOrder, () => writeInputsBatch(() => movePlanSection(PLANPUCKS[1]!.id, PLANPUCKS[0]!.id))],
  ['a calendar note’s people in another order', 'inputs', inOrder, () => writeInputsBatch(() => movePuckPerson(PLANPUCKS[1]!.id, 0, 1))],
  ['a bid placed for a man by an admin', 'leavewar', () => {}, () => setCell(PID.ranger, iso(3), 'LL')],
  ['a bid’s remarks', 'leavewar', () => setCell(PID.ranger, iso(3), 'LL'), () => setRequestWords(PID.ranger, iso(3), bidOf(), { remarks: 'Wedding' })],
  ['a bid’s papers', 'leavewar', () => setCell(PID.ranger, iso(3), 'LL'), () => setRequestWords(PID.ranger, iso(3), bidOf(), { docIds: ['d1'] })],
  ['a bid’s till date', 'leavewar', () => setCellRange(PID.ranger, iso(2), iso(4), 'LL'), () => setRequestWords(PID.ranger, iso(3), bidOf(), { till: true })],
  ['bids for one man on several days', 'leavewar', () => {}, () => setCellRange(PID.ranger, iso(1), iso(3), 'LL')],
  ['bids for several men on several days', 'leavewar', () => {}, () => setCells([PID.ranger, PID.hunter].flatMap(personId => [iso(2), iso(3)].map(date => ({ personId, date }))), 'LL')],
  ['a refused bid’s remarks', 'leavewar', () => { setCell(PID.ranger, iso(3), 'LL'); setBidState(PID.ranger, iso(3), 'refused') }, () => setRequestWords(PID.ranger, iso(3), bidOf(), { remarks: 'Wedding' })],
  ['a man’s initials', 'quals', () => {}, () => updatePersonField(PID.ranger, { initials: 'ZZ' })],
  ['his flight', 'quals', () => {}, () => updatePersonField(PID.ranger, { flight: 'Z' })],
  ['his remarks on Quals', 'quals', () => {}, () => updatePersonField(PID.ranger, { remarks: 'Back in August' })],
]
describe('D4204 — the Undo and the Redo of a change that wrote no line go with that change all the same', () => {
  it.each(QUIET)('%s — under "Everything" alone', async (_name, page, setUp, change) => {
    as('saber'); setUp(); await settle()
    const n = ELOG.rows.length
    change(); await settle()
    expect(ELOG.rows.length, 'the change itself is no line').toBe(n)
    expect(globalUndo().ok).toBe(true); expect(globalRedo().ok).toBe(true); await settle()
    const l = ELOG.rows.slice(n)
    expect(l.map(r => [r.rv, r.page, r.affects])).toEqual([['undo', page, false], ['redo', page, false]])
    expect(l.some(r => 'was' in r) || store.keys('elog:').some(k => 'was' in (store.get(k, null) as object)), 'what it was told is not kept').toBe(false)
    await draw(l[0]!.date!)
    expect(body(), 'not under "Affects schedule"').not.toMatch(/Undo —|Redo —/)
    await pick('Everything')
    expect(body()).toMatch(/Undo —/); expect(body()).toMatch(/Redo —/)
  })
  it('…a member’s own bid, undone by him', async () => {
    as('saber'); expect(openDates(iso(3), iso(3))).toBe('set')
    as('ranger', 'viewsched')
    const n = ELOG.rows.length
    expect(setCell(PID.ranger, iso(3), 'LL')).toBe(true); await settle()
    expect(globalUndo().ok).toBe(true); await settle()
    expect(ELOG.rows.slice(n).map(r => [r.rv, r.page, r.affects])).toEqual([['undo', 'leavewar', false]])
  })
  it('…and one that changed the schedule stays where it was, with no line of its own to say so', async () => {
    as('saber')
    drop(PID.ranger, freeRow()); await settle()
    const steps = ELOG.rows.at(-1)!.step!
    expect(steps).toBeTruthy()
    elogStepUnitsClear()                       // the lines of the steps forgotten, as at a sign-in
    expect(globalUndo().ok).toBe(true); await settle()
    expect([ELOG.rows.at(-1)!.rv, ELOG.rows.at(-1)!.affects]).toEqual(['undo', true])
  })
})

/* a week with three lines that affect the schedule and two that do not, all Hunter's */
const mixed = async () => {
  as('hunter')
  drop(PID.ranger, freeRow()); writeText(`pn:${FRI}`, 'Vault open late'); file({})
  note(); expect(setPersonGrade(PID.ranger, 'sp')).toBe(true)
  await settle()
}

describe('D4204, D4293 T1, T8 — where each page starts, how long the choice holds, what the numbers count', () => {
  it('two labels, his words, nothing else on the row', async () => {
    await mixed(); as('saber'); await draw()
    expect(choices().map(b => b.textContent)).toEqual(['Affects schedule', 'Everything'])
    expect($('.cw-view')!.textContent).toBe('Affects scheduleEverything')
  })
  it('it is in "All changes" alone — not on "New to you", nor "To go out"', async () => {
    await mixed(); as('saber'); publish(); await draw('week', 'new')
    expect(choices()).toEqual([])
    await click($$('.win-tab')[2]!)
    expect(choices()).toEqual([])
  })
  it('Edit Schedule and the Scheduler Board start on "Affects schedule"; View-only Sched on "Everything"', async () => {
    await mixed(); as('saber'); await draw()
    expect(on()).toEqual(['Affects schedule'])
    await act(async () => { closeChanges() }); setBoardDay(FRI); await draw(iso(FRI))
    expect(on(), 'the Board').toEqual(['Affects schedule'])
    await act(async () => { setPage('viewsched'); notify() }); await draw()
    expect(on(), 'View-only Sched').toEqual(['Everything'])
  })
  it('a member on View-only Sched has the same choice, starting on "Everything", read only', async () => {
    await mixed(); as('ranger', 'viewsched'); await draw()
    expect(on()).toEqual(['Everything'])
    expect(tabNo('All changes')).toBe(5)
    await pick('Affects schedule')
    expect(tabNo('All changes')).toBe(3)
    expect($('.cw-foot'), 'D4561: no foot of words').toBeNull()
    await pick('Everything')
    expect($('.cw-foot'), 'D4561: nor on Everything').toBeNull()
    expect($('.chgwin')!.textContent).not.toMatch(/Read only|Tap a change/)
  })
  it('the choice holds while the window is open — another day, another tab, a day’s own History — and goes back to the page’s start when it is opened again', async () => {
    await mixed(); as('saber'); await draw()
    await pick('Everything')
    await click($$('.cw-day')[1 + FRI]!)
    expect(on()).toEqual(['Everything'])
    await click($$('.win-tab')[0]!); await click($$('.win-tab')[1]!)
    expect(on()).toEqual(['Everything'])
    await draw(iso(1))
    expect(on(), 'a day’s History pressed with it open').toEqual(['Everything'])
    await act(async () => { closeChanges() }); await draw()
    expect(on(), 'opened again').toEqual(['Affects schedule'])
  })
  it('a day’s own History clock opens it on the page’s view', async () => {
    await mixed(); as('saber')
    const b = document.createElement('button'); b.dataset.chgday = String(FRI); b.dataset.chgtab = 'all'
    document.body.append(b); await act(async () => { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) }); b.remove()
    expect([CHGWIN?.day, CHGWIN?.tab]).toEqual([iso(FRI), 'all'])
    await draw(iso(FRI))
    expect(on()).toEqual(['Affects schedule'])
  })
  it('…and View-only Sched’s, a member’s or an admin’s, on "Everything"', async () => {
    await mixed()
    for (const who of ['ranger', 'saber'] as const) {
      as(who, 'viewsched')
      const b = document.createElement('button'); b.dataset.chgday = String(FRI); b.dataset.chgtab = 'all'
      document.body.append(b); await act(async () => { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) }); b.remove()
      expect([CHGWIN?.day, CHGWIN?.tab], who).toEqual([iso(FRI), 'all'])
      const day = CHGWIN!
      if (!root) { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host) }
      await act(async () => { root!.render(<ChangesWindow />) })
      expect(CHGWIN, 'as the clock opened it').toBe(day)
      expect(on(), who).toEqual(['Everything'])
      await act(async () => { closeChanges() })
    }
  })
  it('the tab, "N entries this week" and the phone’s bar count the lines of the view shown', async () => {
    await mixed(); as('saber'); await draw()
    expect([tabNo('All changes'), $('.win-ttl small')!.textContent]).toEqual([3, '3 entries this week'])
    await pick('Everything')
    expect([tabNo('All changes'), $('.win-ttl small')!.textContent]).toEqual([5, '5 entries this week'])
    await click($$('.win-tab')[0]!)
    expect(tabNo('All changes'), 'and says the same from another tab').toBe(5)
  })
  it('…and on a phone the slim bar', async () => {
    await mixed(); as('saber'); await draw()
    const real = window.matchMedia
    window.matchMedia = ((q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} })) as any
    try {
      await act(async () => { setChgWin({ ...CHGWIN!, bar: true }); notify() })
      expect($('.cw-barn')!.textContent).toBe(' · 3 entries')
      await act(async () => { setChgWin({ ...CHGWIN!, bar: false }); notify() }); await pick('Everything')
      await act(async () => { setChgWin({ ...CHGWIN!, bar: true }); notify() })
      expect($('.cw-barn')!.textContent).toBe(' · 5 entries')
    } finally { window.matchMedia = real }
  })
})

describe('D4204 — the keyboard: one Tab stop, the arrows switch it', () => {
  it('Tab reaches the side that is on; the arrows, Home and End move and switch, the keys going with it', async () => {
    await mixed(); as('saber'); await draw()
    expect(choices().map(b => b.tabIndex)).toEqual([0, -1])
    choices()[0]!.focus()
    await key(choices()[0]!, 'ArrowRight')
    expect(on()).toEqual(['Everything']); expect(document.activeElement).toBe(choices()[1]!)
    expect(choices().map(b => b.tabIndex)).toEqual([-1, 0])
    await key(choices()[1]!, 'ArrowRight')
    expect(on(), 'round again').toEqual(['Affects schedule']); expect(document.activeElement).toBe(choices()[0]!)
    await key(choices()[0]!, 'ArrowLeft'); expect(on()).toEqual(['Everything'])
    await key(choices()[1]!, 'ArrowUp'); expect(on()).toEqual(['Affects schedule'])
    await key(choices()[0]!, 'ArrowDown'); expect(on()).toEqual(['Everything'])
    await key(choices()[1]!, 'Home'); expect(on()).toEqual(['Affects schedule'])
    await key(choices()[0]!, 'End'); expect(on()).toEqual(['Everything'])
  })
})

/* a control that goes, or greys, with its own press left the keys nowhere: the next Tab began again from the page's top, or
   on the Scheduler Board from the board's first button. Tab itself, on the Board: e2e/changeswin.spec.ts */
describe('D4204 — a press that takes its own button away leaves the keys in the window', () => {
  const press = async (el: HTMLElement | null) => { expect(el, 'there to press').toBeTruthy(); el!.focus(); expect(document.activeElement).toBe(el); await click(el) }
  const lit = () => $('.win-tab.on')!
  it('"✓ Mark all as seen" greys: the keys are on "New to you"', async () => {
    await mixed(); as('saber'); await draw('week', 'new')
    await press($('.cw-seen'))
    expect(($('.cw-seen') as HTMLButtonElement).disabled).toBe(true)
    expect(document.activeElement).toBe(lit()); expect(lit().textContent).toMatch(/^New to you/)
  })
  it('a day’s button on the week’s "To go out" gives way to that day’s list: the keys are on "To go out"', async () => {
    as('saber'); publish(); await settle(); await draw('week', 'out')
    const day = $(`[data-cwday="${iso(FRI)}"]`)
    await press(day)
    expect(day!.isConnected, 'the button went').toBe(false)
    expect(document.activeElement).toBe(lit()); expect(lit().textContent).toMatch(/^To go out/)
  })
  it('Hide, then Show, on a phone: the keys are on the bar’s button, then on the tab', async () => {
    await mixed(); as('saber')
    const real = window.matchMedia
    window.matchMedia = ((q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} })) as any
    try {
      await draw()
      await press($('.win-hide'))
      expect(document.activeElement).toBe($('.cw-barbtn')); expect($('.cw-barbtn')).toBeTruthy()
      await press($('.cw-barbtn'))
      expect(document.activeElement).toBe(lit())
    } finally { window.matchMedia = real }
  })
  it('"Show everything" puts them on "Everything", as drawn; a button that stays keeps them; and keys that were elsewhere are never taken', async () => {
    as('hunter'); note(); await settle()
    as('saber'); await draw(iso(1))
    await press($('.cw-none button'))
    expect(document.activeElement).toBe(choices()[1]!)
    await press($$('.cw-g-btn').find(b => b.textContent === 'Who')!)
    expect(document.activeElement!.textContent).toBe('Who')
    const out = document.createElement('input'); document.body.append(out)
    try {
      await press($$('.win-tab')[0]!); out.focus()
      await click($('.cw-seen'))
      expect(document.activeElement, 'marked with the mouse while he types elsewhere').toBe(out)
      ;(document.activeElement as HTMLElement).blur(); await act(async () => { notify() })
      expect(document.activeElement).toBe(document.body)
    } finally { out.remove() }
  })
})

describe('DR2 (D4295) — nothing on the day affects the schedule', () => {
  it('says so and offers the other view, the keys going to "Everything"; a week the same', async () => {
    as('hunter'); note(); await settle()
    as('saber'); await draw(iso(1))
    expect(tabNo('All changes')).toBe(0)
    expect(body()).toBe('No changes on Tuesday affect the schedule. Show everything')
    await click($('.cw-none button'))
    expect(on()).toEqual(['Everything']); expect(tabNo('All changes')).toBe(1)
    expect(document.activeElement).toBe(choices()[1]!)
    await act(async () => { closeChanges() }); await draw()
    expect(body()).toBe('No changes this week affect the schedule. Show everything')
  })
  it('a day with nothing at all reads as it did, on either view', async () => {
    as('saber'); await draw(iso(1))
    expect(body()).toBe('No changes on Tuesday yet.')
    await pick('Everything')
    expect(body()).toBe('No changes on Tuesday yet.')
  })
})

describe('D4192, D4296, D4292, D4202 — signings, publishes and withdrawals in the window', () => {
  const lit = () => $$('.cw-l.fresh').map(e => e.textContent!.replace(/\s+/g, ' '))
  const start = (di: number, at: string) => { expect(writeText(`ap:${di}.0.str`, at)).toBe(true) }
  const out = (di: number) => {
    for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(di, r, PID.saber)
    expect((commitSetDayApproved(di, true) as { ok?: boolean }).ok).toBe(true)
  }
  const unread = () => ELOG.rows.filter(r => isNewToMe(r)).map(r => r.lbl)
  it.each(['her day', 'her week'])('a start, four signings and a publish: one line in "New to you", all six in "All changes"; the press on %s marks the six; withdrawn, that line alone is NEW in both', async which => {
    const day = which === 'her day' ? iso(FRI) : 'week'
    as('hunter'); start(FRI, '07:11'); out(FRI); await settle()
    as('saber'); await draw(day, 'new')
    expect([tabNo('New to you'), tabNo('All changes'), $$('.cw-l').length]).toEqual([1, 6, 1])
    expect(body()).not.toMatch(/Signed|Published/)
    await click($$('.win-tab')[1]!)
    expect(body()).toMatch(/Signed · CUR CK/); expect(body()).toMatch(/Published — the Original/)
    expect(lit()).toHaveLength(1)
    await click($$('.win-tab')[0]!); await click($('.cw-seen'))
    expect(unread(), 'the signings and the publish were marked with the start').toEqual([])
    as('hunter'); expect((commitUnpublish(FRI) as { ok?: boolean }).ok).toBe(true); await settle()
    as('saber'); await draw(day, 'new')
    expect([tabNo('New to you'), chgDayNew(FRI), weekNew()]).toEqual([1, 1, 1])
    expect(lit()).toEqual([expect.stringMatching(/The Original withdrawn/)])
    await click($$('.win-tab')[1]!)
    expect(lit()).toEqual([expect.stringMatching(/The Original withdrawn/)])
    await click($$('.win-tab')[0]!); await click($('.cw-seen'))
    expect([tabNo('New to you'), chgDayNew(FRI), unread()]).toEqual([0, 0, []])
  })
  it('with nothing new there is no press, so a signed and published day marks nothing (T4); a day marked leaves another day’s issue unmarked', async () => {
    as('hunter'); out(FRI); await settle()
    as('saber'); await draw(iso(FRI), 'new')
    expect(($('.cw-seen') as HTMLButtonElement).disabled).toBe(true)
    expect(body()).toBe('Nothing new to you on Friday.')
    expect(unread()).toHaveLength(5)
    as('hunter'); start(1, '07:31'); out(1); await settle()
    as('saber'); await draw(iso(1), 'new'); await click($('.cw-seen'))
    expect(unread(), 'Friday’s are not marked from Tuesday').toHaveLength(5)
    as('hunter'); for (const di of [1, FRI]) expect((commitUnpublish(di) as { ok?: boolean }).ok).toBe(true); await settle()
    as('saber'); await draw('week', 'new')
    expect([tabNo('New to you'), chgDayNew(1), chgDayNew(FRI)]).toEqual([1, 1, 0])
    expect($$('.cw-day.nd').map(e => e.textContent)).toEqual(['Tue'])
  })
})

/* D4296, D4567: they stay in "All changes", under "Everything", are never NEW, and the press marks them with the rest */
describe('D4296 — calendar notes, documents and the LATE mark in the window', () => {
  const lit = () => $$('.cw-l.fresh').map(e => e.textContent!.replace(/\s+/g, ' '))
  const unread = () => ELOG.rows.filter(r => isNewToMe(r)).map(r => r.lbl)
  /* a note on Thursday, and a document and the LATE mark on the sick man's Thursday input */
  const three = (r: any) => {
    expect(writeInputsBatch(() => addPlanPuck(iso(3), 'Room 2'))).toBeTruthy()
    expect(writeInputs(() => { r.docIds = ['d1', 'd2'] })).toBeTruthy()
    expect(writeInputs(() => { setLateOff(r, true) })).toBeTruthy()
  }
  it.each(['the day', 'the week'])('alone, on %s: "New to you" is empty with nothing to press, "Everything" lists all three, none NEW, no gold dot in the day picker', async which => {
    as('saber'); const r = mc(); await settle()
    as('hunter'); three(r); await settle()
    as('saber'); await draw(which === 'the day' ? iso(3) : 'week', 'new')
    expect([tabNo('New to you'), chgDayNew(3), weekNew(), Object.values(dayFresh()).filter(Boolean)]).toEqual([0, 0, 0, []])
    expect(body()).toMatch(/^Nothing new to you/)
    expect(($('.cw-seen') as HTMLButtonElement).disabled).toBe(true)
    expect($$('.cw-day.nd')).toEqual([])
    await click($$('.win-tab')[1]!)
    expect(body(), 'under "Affects schedule"').not.toMatch(/Room 2|documents|LATE mark/)
    await pick('Everything')
    for (const words of [/Note “Room 2” · added/, /documents/, /LATE mark/]) expect(body()).toMatch(words)
    expect(lit()).toEqual([])
  })
  it.each(['the day', 'the week'])('beside a start: the start alone is NEW, and "Mark 1 as seen" on %s marks all four', async which => {
    as('saber'); const r = mc(); await settle()
    as('hunter'); three(r); writeText('ap:3.0.str', '07:11'); await settle()
    as('saber'); await draw(which === 'the day' ? iso(3) : 'week', 'new')
    expect([tabNo('New to you'), chgDayNew(3), weekNew(), $$('.cw-l').length]).toEqual([1, 1, 1, 1])
    expect(unread()).toHaveLength(4)
    await click($('.cw-seen'))
    expect([tabNo('New to you'), unread()]).toEqual([0, []])
  })
  it('the Undo and the Redo of a note put above another are never NEW', async () => {
    as('hunter'); inOrder(); await settle()
    as('saber'); await draw('week', 'all'); expect(markSeen(ELOG.rows.slice())).toBe(true); await act(async () => { closeChanges() })
    as('hunter'); expect(writeInputsBatch(() => movePlanSection(PLANPUCKS[1]!.id, PLANPUCKS[0]!.id))).toBeTruthy()
    expect(globalUndo().ok).toBe(true); expect(globalRedo().ok).toBe(true); await settle()
    as('saber'); await draw('week', 'new')
    expect([tabNo('New to you'), weekNew(), unread().length]).toEqual([0, 0, 2])
    await click($$('.win-tab')[1]!); await pick('Everything')
    expect(body()).toMatch(/Undo —/); expect(lit()).toEqual([])
  })
})

/* HIS ANSWER 4 OF 25 DEC 26 (docs/superpowers/briefs/2026-12-25-draft-count-release-answers.md; D4296, D4130): the tab says
   the number the day's heading and the top clock say, and lists the lines behind it — no more and no fewer */
describe('answer 4 (D4296, D4130) — "New to you" says the same number as the day', () => {
  const lit = () => $$('.cw-l.fresh').map(e => e.textContent!.replace(/\s+/g, ' '))
  const start = (at: string) => { expect(writeText(`ap:${FRI}.0.str`, at)).toBe(true) }
  /* the window, on Friday and on the week: its number, the lines it lists, whether its button can be pressed, the days dotted;
     then every line marked NEW under "Everything", an item's own NEW among them */
  const reads = async (day: string) => {
    await draw(day, 'new')
    const said = { tab: tabNo('New to you'), lines: $$('.cw-l').length, press: !($('.cw-seen') as HTMLButtonElement).disabled, dots: $$('.cw-day.nd').map(e => e.textContent) }
    await click($$('.win-tab')[1]!); await pick('Everything')
    const all = { lit: lit().length, marks: $$('.cw-new').length > 0, listed: $$('.cw-l').length }
    await act(async () => { closeChanges() })
    return { ...said, ...all }
  }
  const agree = async (number: number, lines: number, listed: number) => {
    expect([chgDayNew(FRI), weekNew()], 'the heading, the clock').toEqual([number, number])
    for (const day of [iso(FRI), 'week']) {
      const r = await reads(day)
      expect([r.tab, r.press, r.dots, r.lit > 0], day).toEqual([number, number > 0, number ? ['Fri'] : [], number > 0])
      expect([r.lines, r.lit, r.listed], day).toEqual([lines, lines, listed])
      if (!number) expect(r.marks, `${day}: no NEW`).toBe(false)
    }
  }
  it('a new item with five entries: 1, all five listed; the press clears the five and the number', async () => {
    as('hunter'); setBoardDay(FRI)
    const b = document.createElement('button'); b.className = 'mbtn'; b.dataset.gradd = String(FRI); document.body.append(b); boardMbtn({ target: b } as any); b.remove(); await settle()
    const r = (DAYS[FRI] as any).ground.length - 1
    for (const [f, v] of [['prog', 'PLANNING'], ['str', '11:00'], ['end', '12:00'], ['rmks', 'Room 2']] as const) { writeText(`gr:${FRI}.${r}.${f}`, v); await settle() }
    as('saber'); await agree(1, 5, 5)
    await draw(iso(FRI), 'new'); await click($('.cw-seen'))
    expect(ELOG.rows.filter(x => isNewToMe(x))).toEqual([])
    await agree(0, 0, 5)
  })
  it('a start changed and put back by hand before she looks: nothing new, both lines still under "All changes"', async () => {
    as('saber'); start('07:10'); await settle(); as('hunter'); start('07:11'); start('07:10'); await settle()
    as('saber'); await agree(0, 0, 3)
    await draw(iso(FRI), 'new'); expect(body()).toBe('Nothing new to you on Friday.')
  })
  it('…or put back by Undo: neither the change nor its Undo is NEW; seen first, the Undo is, alone', async () => {
    as('hunter'); start('07:11'); expect(globalUndo().ok).toBe(true); await settle()
    as('saber'); await agree(0, 0, 2)
    as('hunter'); start('07:12'); await settle()
    setMe(PID.saber); markSeen(ELOG.rows.slice()); setMe(PID.hunter)   // a sign-in would empty Hunter's Undo list
    expect(globalUndo().ok).toBe(true); await settle()
    as('saber'); await agree(1, 1, 4)
    await draw(iso(FRI), 'new'); expect(body()).toMatch(/Undo —/)
  })
  it('a start she has since set herself (D4569): his line is not NEW; his next one is, alone', async () => {
    as('hunter'); start('07:11'); await settle()
    as('saber'); await agree(1, 1, 1); start('07:20'); await settle(); await agree(0, 0, 2)
    as('hunter'); start('07:30'); await settle()
    as('saber'); await agree(1, 1, 3)
    await draw(iso(FRI), 'new'); expect(body()).toMatch(/07:20 → 07:30/)
  })
  it('two boxes of one new item, one of them hers since: 1, his other lines listed', async () => {
    as('hunter'); setBoardDay(FRI)
    const b = document.createElement('button'); b.className = 'mbtn'; b.dataset.gradd = String(FRI); document.body.append(b); boardMbtn({ target: b } as any); b.remove(); await settle()
    const r = (DAYS[FRI] as any).ground.length - 1
    writeText(`gr:${FRI}.${r}.prog`, 'PLANNING'); writeText(`gr:${FRI}.${r}.end`, '12:00'); await settle()
    as('saber'); writeText(`gr:${FRI}.${r}.end`, '12:30'); await settle()
    await agree(1, 2, 4)
  })
  it('a published day: "New to you" keeps its own number behind "N pending"', async () => {
    as('saber'); publish(); await settle()
    writeText(`ap:${FRI}.1.str`, '07:22'); await settle()
    as('hunter'); start('07:11'); start('07:12'); writeText(`ap:${FRI}.1.end`, '09:15'); await settle()
    as('saber'); await draw(iso(FRI), 'new')
    expect([chgDayNew(FRI), tabNo('New to you'), tabNo('To go out')]).toEqual([2, 2, 3])
    expect($$('.cw-l').length, 'the three lines behind the two').toBe(3)
  })
  /* finding 2: the Undo of a change that wrote no line names nothing that differs */
  it.each(QUIET)('%s, taken back by Undo and again by Redo: no number, neither line NEW', async (_name, _page, setUp, change) => {
    as('hunter'); setUp(); await settle()
    as('saber'); markSeen(ELOG.rows.slice())
    as('hunter'); change(); await settle()
    expect(globalUndo().ok).toBe(true); expect(globalRedo().ok).toBe(true); await settle()
    as('saber'); await draw('week', 'new')
    expect([tabNo('New to you'), weekNew(), Object.values(dayFresh()).filter(Boolean)]).toEqual([0, 0, []])
    expect(body()).toMatch(/^Nothing new to you/)
    await click($$('.win-tab')[1]!); await pick('Everything')
    expect(body()).toMatch(/Undo —/); expect(lit()).toEqual([])
  })
})

/* HIS ANSWER 5 OF 25 DEC 26 (D4195, and the kinds D4204 and D4293 keep under "Everything" only): a change no schedule shows
   adds nothing and is never NEW, nor its Undo nor its Redo — through the app's own doors, his own table above */
describe('answer 5 (D4195) — changes no schedule shows add nothing', () => {
  const lit = () => $$('.cw-l.fresh').map(e => e.textContent!.replace(/\s+/g, ' '))
  const kind = (name: string) => ROWS.find(r => r[0] === name)!
  const nvg = () => personPut(PID.ranger, { quals: { ...(PEOPLE as any)[PID.ranger].quals, nvg: !(PEOPLE as any)[PID.ranger].quals.nvg } })
  const NOTHING: [string, () => void | Promise<void>, RegExp][] = [
    ...['a leave balance', 'a grade', 'the grades list', 'the balances lock', 'OIL given by hand', 'a bid refused that was never approved', 'a plan merely created'].map(n => [n, kind(n)[1], kind(n)[2]] as [string, () => void, RegExp]),
    ['a balance and its carried-forward part', () => { expect(setTypedBalance(PID.ranger, 'LVE', 18, 2)).toBe(true) }, /carried fwd/],
    ['the NVG tick', nvg, /Quals · Ranger/],
  ]
  const nothing = async (words: RegExp) => {
    expect([[0, 1, 2, 3, 4, 5, 6].map(chgDayNew), weekNew()]).toEqual([[0, 0, 0, 0, 0, 0, 0], 0])
    await draw('week', 'new')
    expect([tabNo('New to you'), body()]).toEqual([0, 'Nothing new to you this week.'])
    await click($$('.win-tab')[1]!); await pick('Everything')
    expect(body(), 'still listed').toMatch(words); expect([lit(), $$('.cw-new')]).toEqual([[], []])
    await act(async () => { closeChanges() })
  }
  it.each(NOTHING)('%s: no number, no line NEW, still under "Everything" — for an admin and a member', async (_n, make, words) => {
    as('hunter'); await make(); await settle()
    as('saber'); await nothing(words)
    as('ranger', 'viewsched'); await nothing(words)
  })
  it.each(NOTHING.filter(([n]) => n !== 'the NVG tick'))('%s: nor its Undo and its Redo, the change seen or not', async (_n, make, words) => {
    as('hunter'); await make(); await settle()
    for (const mark of [false, true]) {
      if (mark) { setMe(PID.saber); markSeen(ELOG.rows.slice()); setMe(PID.hunter) }
      expect(globalUndo().ok).toBe(true); await settle(); setMe(PID.saber); await nothing(words); setMe(PID.hunter)
      expect(globalRedo().ok).toBe(true); await settle(); setMe(PID.saber); await nothing(words); setMe(PID.hunter)
    }
  })
  /* what the schedule does show, or reads, still counts — true before the change and after */
  it.each(['an OIL day off approved', 'leave approved on the war', 'CAT', 'the seat', 'a man added to the roster', 'a plan switched to', 'the day’s earn switch', 'a posting'])('%s still counts, its line NEW', async name => {
    as('hunter'); await kind(name)[1](); await settle()
    as('saber'); expect(weekNew()).toBeGreaterThan(0)
    await draw('week', 'new'); expect(tabNo('New to you')).toBe(weekNew()); expect(body()).toMatch(kind(name)[2])
  })
  it.each(['daar', 'naar', 'scDay', 'scNight'])('the Quals tick %s still counts', async tick => {
    as('hunter'); personPut(PID.ranger, { quals: { ...(PEOPLE as any)[PID.ranger].quals, [tick]: !(PEOPLE as any)[PID.ranger].quals[tick] } }); await settle()
    as('saber'); expect(weekNew()).toBe(1)
  })
  it('an approval taken back, the approval seen, still counts', async () => {
    as('hunter'); setCell(PID.ranger, iso(3), 'LL'); setBidState(PID.ranger, iso(3), 'approved'); await settle()
    as('saber'); expect(weekNew()).toBeGreaterThan(0); markSeen(ELOG.rows.slice()); expect(weekNew()).toBe(0)
    as('hunter'); setBidState(PID.ranger, iso(3), 'pending'); await settle()
    as('saber'); expect(chgDayNew(3)).toBeGreaterThan(0)
    await draw('week', 'new'); expect(body()).toMatch(/approval taken back/)
  })
})

/* SAFEGUARD — it passes before the change and must after: the choice filters "All changes" and nothing else */
describe('nothing else moves with the choice', () => {
  it('"N new", the clock, the gold dots, "New to you" and what its press marks, "To go out" and the record are the same under either view', async () => {
    as('saber'); publish(); await settle()
    await mixed(); as('saber'); await draw()
    const all = () => ({
      news: [0, 1, 2, 3, 4, 5, 6].map(chgDayNew), clock: weekNew(), dots: { ...dayFresh() }, tabs: [tabNo('New to you'), tabNo('To go out')],
      marks: linesFor(weekDates(CURWEEK)).filter(l => l.fresh).flatMap(l => l.seqs), record: JSON.stringify(ELOG.rows),
    })
    const list = async () => { await click($$('.win-tab')[0]!); const t = body(); await click($$('.win-tab')[2]!); const o = body(); await click($$('.win-tab')[1]!); return [t, o] }
    const before = all(), lists = await list()
    expect(before.tabs[0], 'neither the calendar note (D4296) nor the grade (D4195, answer 5) is new to him').toBe(3)
    if (choices().length) await pick('Everything')
    expect(all()).toEqual(before)
    expect(await list()).toEqual(lists)
  })
  /* a real press: it marks the lines of the day or week, whatever view is shown */
  it.each(['Affects schedule', 'Everything'])('"✓ Mark all as seen", pressed with All changes on "%s", marks every line listed — the grade and the calendar note, which are never new, among them (D4296, D4195)', async view => {
    await mixed(); as('saber'); await draw()
    if (!on().includes(view)) await pick(view)
    expect(on()).toEqual([view])
    const news = ELOG.rows.map(r => r.lbl)
    expect(news.some(l => /Grade/.test(l)) && news.some(l => /^Note “Room 2”/.test(l)), 'a grade and a note among them').toBe(true)
    await click($$('.win-tab')[0]!)
    expect([tabNo('New to you'), linesFor(weekDates(CURWEEK)).filter(l => l.fresh).length]).toEqual([3, 3])
    expect(ELOG.rows.filter(r => isNewToMe(r)), 'not marked seen yet').toHaveLength(5)
    await click($('.cw-seen'))
    expect(ELOG.rows.filter(r => isNewToMe(r)), 'every line, the grade and the note too').toEqual([])
    expect(tabNo('New to you')).toBe(0)
    expect(linesFor(weekDates(CURWEEK)).filter(l => l.fresh)).toEqual([])
    expect(weekNew(), 'nor the top clock').toBe(0)
    expect(Object.values(dayFresh()).filter(Boolean), 'nor a gold dot').toEqual([])
  })
})
