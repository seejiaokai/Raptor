// @vitest-environment jsdom
/* WHAT STAYS OF THE CHANGE HISTORY ONCE "NEW" IS OUT (his D4585, 26 Dec 26): the cases of the five draft-count files that
   never were about "new" — what a line saves of its place, every line under "All changes", "N pending", one line for an Auto
   sort, a cancelled row under its own name. Every change here is made through the app's own doors. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { ELOG, elogFlush, elogLoad, logAction, rowTouches, weekDates, type ELogRow } from '../engine/editlog'
import { CURWEEK, makeStandalone } from '../engine/waves'
import { ensureRowIds } from '../engine/rowids'
import { rowPlaces, whoArr } from '../engine/slots'
import { INPUTS } from '../engine/inputs'
import { SCHED, dayApproved, dayShownPendCount, signShown } from '../engine/publish'
import { draftDup, dayDrafts, curDraftId } from '../engine/drafts'
import { setUnitsV2ForTest } from '../engine/unitswitch'
import { hideDetail, hideKey } from '../engine/warnhide'
import { histKind } from '../engine/histclass'
import { afterSchedMutate, writeInputsAs, writeSlot, writeText } from '../state/store'
import { commitSetDayApproved, commitUnpublish, schedWriteValue, SCHED_TYPES } from '../state/sched-commit'
import { changeLinesFor } from '../state/changelines'
import { setPage, setBoardDay, setHistMode, setLateOff, toggleWarnOff, VWORK, DPREV } from '../state/view'
import { setCell, getState, decideRequestById, movableRecords, moveRecords } from '../leavewar/state/store'
import { leaveInputAt } from '../leavewar/sync'
import { globalUndo, globalRedo } from '../undo/timeline'
import { applyDrop, setDrag } from './drag'
import { askSortAll, boardChange, boardMbtn, cxCommit, sortAllCommit } from './board'
import { routeClick } from './interactions'
import { sbProgPanel } from './board-html'
import { dayHTML, dayInfoHTML, dayStatHTML, viewDayHTML } from './html'
import { DayPop } from './Modals'
import { setDayPop } from './pops'
import { writeSign } from './oilsign'
import { commitNewInput, commitInput, draftOf, removeInput, setLeaveRemarks } from './inputedit'
import { byItem, cxWords, isCx, itemOf, linesFor, whoEntry, type Entry } from './changesmodel'
import { jumpOf } from './changesjump'
import { hideHistBub, pinHistBubAt, refreshHistDots } from './histbubble'
import { ChangesWindow } from './ChangesWindow'
import { openChanges, closeChanges } from './changesopen'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  SCHED.drafts = {}; SCHED.curDraft = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()

const TUE = 1, THU = 3, FRI = 4
const iso = (di: number) => weekDates(CURWEEK)[di]!
const d = () => DAYS[FRI] as any
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const as = (who: 'saber' | 'hunter' | 'ranger', page: 'editsched' | 'viewsched' = 'editsched') => { signInAs(who); setPage(page); if (page === 'editsched') setBoardDay(FRI) }
const freeRows = (): number[] => (d().allhands as any[]).map((r, i) => (!r.who ? i : -1)).filter(i => i >= 0)
const cellOn = (row: number): HTMLElement => { const c = document.createElement('div'); c.dataset.fill = `a:${FRI}.${row}.+`; document.body.append(c); return c }
const fromCrewList = (pid: string, row: number) => { setDrag({ kind: 'roster', id: pid }); expect(applyDrop(cellOn(row), 0, 0), `${pid} lands on row ${row}`).toBe(true) }
const fromRow = (from: number, to: number) => { setDrag({ kind: 'slot', key: `a:${FRI}.${from}.0` }); expect(applyDrop(cellOn(to), 0, 0), `row ${from} → row ${to}`).toBe(true) }
const press = (data: Record<string, string>) => { const b = document.createElement('button'); b.className = 'mbtn'; Object.assign(b.dataset, data); document.body.appendChild(b); boardMbtn({ target: b } as any); b.remove() }
const cancel = async (btn: Record<string, string>, on: boolean, why = '') => { press(btn); cxCommit(on, why); await settle() }
const undo = async () => { expect(globalUndo().ok, 'Undo').toBe(true); await settle() }
const redo = async () => { expect(globalRedo().ok, 'Redo').toBe(true); await settle() }
const signAll = () => { for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, r, PID.saber) }
const publish = async () => { signAll(); expect((commitSetDayApproved(FRI, true) as { ok?: boolean }).ok, 'Publish day').toBe(true); expect(dayApproved(FRI)).toBe(true); await settle() }
const el = (html: string) => { const x = document.createElement('div'); x.innerHTML = html; return x }
const words = (root: HTMLElement, sel: string) => [...root.querySelectorAll(sel)].map(e => e.textContent!.replace(/\s+/g, ' ').trim()).filter(Boolean)

/* what "All changes" lists on some days, newest first */
const listed = (...dates: string[]) => linesFor(dates.length ? dates : [iso(FRI)])
const says = (...dates: string[]) => listed(...dates).map(l => [l.title, l.text, l.from, l.to].filter(Boolean).join(' '))
/* the history read back from what was saved: every line, with all it keeps */
const reloads = () => {
  const bare = (r: ELogRow) => { const { seq: _seq, ...rest } = r; return rest }
  const was = ELOG.rows.map(bare)
  elogLoad()
  expect(ELOG.rows.map(bare), 'the same lines after a reload').toEqual(was)
}

const meeting = () => (INPUTS as any[]).find(r => r.title === 'Review')
const fileMeeting = async (start: string, end = start, docIds?: string[]) => {
  const draft = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitNewInput({ ...draft, start, end, ...(docIds ? { docIds } : {}) })).toBe(true); await settle()
}
const save = async (patch: object) => { expect(commitInput(meeting(), { ...draftOf(meeting()), ...patch } as any, [PID.ranger])).toBe(true); await settle() }

describe('a line saves the place it is about, and what stood there before and after, and a reload reads both back', () => {
  const placed = (n: number) => ELOG.rows.slice(n).map(r => [r.pl, r.pv])
  const last = (list: any[]) => list.length - 1
  /* the demo's Friday flies nothing: one ordinary wave of one line */
  const flying = async () => {
    d().waves = [{ label: 'WAVE 1', night: false, intimes: [], traffic: [], formations: [{ cs: 'RU', msn: 'ACM', to: '09:00', ld: '10:00', aircraft: [{ p: '', w: '', area: '', rmks: '', opts: {} }] }] }]
    ensureRowIds(DAYS); afterSchedMutate(); await settle()
  }
  it.each<[string, () => Record<string, string>, () => Record<string, string>]>([
    ['a ground item', () => ({ gradd: `${FRI}` }), () => ({ grdel: `${FRI}.${last(d().ground)}` })],
    ['a programme item', () => ({ padd: `${FRI}` }), () => ({ pdel: `${FRI}.${last(d().allhands)}` })],
    ['a sim row', () => ({ sradd: `${FRI}.oft` }), () => ({ srdel: `${FRI}.oft.${last(d().sims.oft)}` })],
    ['a note', () => ({ nadd: `${FRI}` }), () => ({ ndel: `${FRI}.${last(d().notes)}` })],
    ['a line', () => ({ gline: `${FRI}.0` }), () => ({ ldel: `${FRI}.0.${last(d().waves[0].formations)}.0` })],
    ['a duty row', () => ({ dradd: `${FRI}.0` }), () => ({ drdel: `${FRI}.0.${last(d().dutywaves[0].rows)}` })],
  ])('%s added and removed: two lines, one place, there and then not', async (_n, add, del) => {
    as('hunter'); await flying(); const n = ELOG.rows.length
    press(add()); await settle(); press(del()); await settle()
    const [a, b] = ELOG.rows.slice(n)
    expect(ELOG.rows.length - n).toBe(2)
    expect([a!.pv, b!.pv]).toEqual([['', '1'], ['1', '']])
    const rows = (r: ELogRow) => r.pl!.split('|').sort()   // a line and its jet: two rows
    for (const p of rows(a!)) expect(p).toMatch(/^row:\S+$/)
    expect(rows(b!)).toEqual(rows(a!))
    expect(listed().flatMap(l => l.seqs), 'both listed, the removal first').toEqual([b!.seq, a!.seq])
    reloads()
  })
  it('an input: filed, its day, time, remarks, documents and LATE mark, and deleted — each its own place on that input', async () => {
    as('hunter'); const n = ELOG.rows.length
    await fileMeeting(iso(THU)); const iid = meeting().iid
    await save({ start: iso(TUE), end: iso(TUE), sTime: '10:00', eTime: '11:00', remarks: 'Room 2', docIds: ['d1'] })
    expect(writeInputsAs(SCHED_TYPES.lateOff, () => { setLateOff(meeting(), true) })).toBe(true); await settle()
    removeInput(meeting()); await settle()
    const rows = ELOG.rows.slice(n)
    expect(rows[0]).toMatchObject({ pl: `inp:${iid}`, pv: ['', '1'] })
    expect(rows.slice(1, -1).map(r => r.pl).sort()).toEqual(['dates', 'docs', 'late', 'remarks', 'times'].map(f => `inp:${iid}:${f}`))
    expect(rows.at(-1)).toMatchObject({ pl: `inp:${iid}`, pv: ['1', ''] })
    reloads()
  })
  it('an earned day moved to the next day keeps the two days apart, though its words read the same before and after', () => {
    as('hunter')
    const before = { iid: 'i1', p: PID.ranger, type: 'Duty', date: 'Jul 14', endDate: 'Jul 15', yr: 2026, allday: true, oil: { '2026-07-14': 1, '2026-07-15': 0 } }
    const after = { ...before, oil: { '2026-07-14': 0, '2026-07-15': 1 } }
    changeLinesFor({ origin: 'user', type: 'inputs.save', seq: 7, changes: [{ collection: 'inputs', id: 'i1', before, after }] } as any)
    elogFlush()
    const line = ELOG.rows.find(r => r.pl === 'inp:i1:oil')!
    expect(line.from).toBe(line.to)
    expect(line.pv![0]).not.toBe(line.pv![1])
    reloads()
  })
  it('a sign-off, a day note, a standby line\'s MAIN and Flies', async () => {
    as('hunter'); let n = ELOG.rows.length
    writeSign(FRI, 'cur', PID.saber); writeSign(FRI, 'cur', ''); await settle()
    expect(placed(n)).toEqual([['sign:cur', ['', PID.saber]], ['sign:cur', [PID.saber, '']]])
    press({ nadd: `${FRI}` }); await settle(); n = ELOG.rows.length
    writeText(`dn:${FRI}.${last(d().notes)}`, 'Weather'); await settle()
    expect(placed(n)).toEqual([[`note:${d().notes.at(-1).rid}`, undefined]])
    const gi = d().waves.push(makeStandalone('sc')) - 1
    ensureRowIds(DAYS); n = ELOG.rows.length
    for (const attr of ['sarole', 'safly']) {
      const target = document.createElement('button'); target.dataset[attr] = `${FRI}.${gi}.0.0`
      routeClick({ target, detail: 1, stopPropagation() {}, preventDefault() {} } as any); await settle()
    }
    expect(ELOG.rows.slice(n).map(r => r.pl), 'one address, two places').toEqual(['role', 'fly'])
    expect(new Set(ELOG.rows.slice(n).map(r => r.key)).size).toBe(1)
    reloads()
  })
  it.each(['week', 'Board'])('a wave renamed, first on the %s, and named back in the other editor: both lines, the wave as it was', async first => {
    as('hunter'); await flying()
    const type = (name: string) => { expect(writeText(`wl:${FRI}.0`, name)).toBe(true) }
    const pick = (title: string) => {
      const s = document.createElement('select'); s.dataset.wsel = `${FRI}.0`; s.add(new Option(title, title))
      s.addEventListener('change', boardChange); s.dispatchEvent(new Event('change'))
    }
    if (first === 'week') { type('LATE GO'); await settle(); pick('1st wave') } else { pick('2nd wave'); await settle(); type('WAVE 1') }
    await settle(); expect([d().waves[0].label, !!d().waves[0].night]).toEqual(['WAVE 1', false])
    const rows = ELOG.rows.slice(-2)
    expect(listed()).toHaveLength(2)
    expect(rows.map(r => r.pl)).toEqual(['wave', 'wave'])
    expect(rows[0]!.pv![1]).toBe(rows[1]!.pv![0]); expect(rows[0]!.pv![0]).toBe(rows[1]!.pv![1]); expect(rows[0]!.pv![0]).not.toBe(rows[0]!.pv![1])
    reloads()
  })
  it('two clashes worded alike are two lines, two places (D2001)', async () => {
    as('hunter'); const n = ELOG.rows.length
    for (const items of [['r1', 'r2'], ['r1', 'r3']]) {
      const key = hideKey({ di: FRI, code: 'clash', who: [PID.ranger], items, msg: 'Overlap' })
      schedWriteValue(SCHED_TYPES.warnMute, () => toggleWarnOff(key), { key: hideDetail(true, FRI, 'Overlap') })
    }
    await settle()
    const rows = ELOG.rows.slice(n)
    expect(listed()).toHaveLength(2)
    expect(rows[0]!.lbl).toBe(rows[1]!.lbl)
    for (const r of rows) expect(r.pl).toMatch(/^hide/)
    expect(rows[0]!.pl).not.toBe(rows[1]!.pl)
    reloads()
  })
})

describe('"All changes" lists every line, a change and its put-back too (D338, D3501)', () => {
  /* the week's own window, read as a person reads it */
  let host: HTMLElement | null = null, root: Root | null = null
  afterEach(async () => { await act(async () => { root?.unmount(); closeChanges() }); host?.remove(); root = host = null })

  it('a drop and its Undo: two; its Redo: three — the Undo and the Redo naming the change\'s step, after a reload too', async () => {
    as('saber'); const [x] = freeRows()
    fromCrewList(PID.hunter, x!); await settle()
    const step = ELOG.rows.at(-1)!.step; expect(step).toBeTruthy()
    await undo(); expect(listed()).toHaveLength(2)
    await redo(); expect(listed()).toHaveLength(3)
    expect(ELOG.rows.slice(-2).map(r => [r.rv, r.steps])).toEqual([['undo', [step]], ['redo', [step]]])
    reloads(); expect(listed()).toHaveLength(3)
  })
  it('a man moved and dragged back by hand: three, on the window\'s tab as in its list', async () => {
    as('saber'); const [x, y] = freeRows()
    fromCrewList(PID.ranger, x!); as('hunter'); fromRow(x!, y!); fromRow(y!, x!); await settle()
    expect(listed().map(l => l.rows.length), 'the two moves a line each').toEqual([2, 2, 1])
    host = document.createElement('div'); document.body.append(host); root = createRoot(host)
    await act(async () => { openChanges(iso(FRI), 'all'); root!.render(<ChangesWindow />) })
    const tab = [...host.querySelectorAll('.win-tab')].find(b => /^All changes/.test(b.textContent!))!
    expect(tab.textContent!.replace(/\s+/g, ' ').trim()).toBe('All changes 3')
  })
  it('a man moved out of his row, then another moved into it: two moves, a line each (D118)', async () => {
    as('saber'); const [a, b, f] = freeRows() as [number, number, number]
    d().allhands[a].who = PID.hunter; d().allhands[b].who = PID.ranger
    fromRow(a, f); fromRow(b, a); await settle()
    expect(listed().map(l => [l.title, l.rows.length])).toEqual([['Ranger', 2], ['Hunter', 2]])
  })
  it('taken off and put back on the same place: two lines beside the first', async () => {
    as('saber'); const x = freeRows()[0]!
    fromCrewList(PID.ranger, x); as('hunter'); writeSlot(`a:${FRI}.${x}.0`, ''); fromCrewList(PID.ranger, x); await settle()
    expect(listed().map(l => l.text.split(' ').slice(0, 2).join(' '))).toEqual(['put on', 'taken off', 'put on'])
  })
  it('off and back into the same crowd: two entries, never "moved from X to X" (D109)', async () => {
    as('saber'); const x = freeRows()[0]!
    fromCrewList(PID.ranger, x); fromCrewList(PID.saber, x); await settle()
    as('hunter'); writeSlot(`a:${FRI}.${x}.0`, ''); fromCrewList(PID.ranger, x); await settle()
    const his = listed().filter(l => l.pid === PID.hunter)
    expect(his.map(l => [l.title, l.text.split(' ').slice(0, 2).join(' ')])).toEqual([['Ranger', 'put on'], ['Ranger', 'taken off']])
  })
  it('a sign-off, its Undo and its Redo: three; signed, cleared, signed by one and then another: four', async () => {
    as('saber')
    writeSign(FRI, 'cur', PID.hunter); await settle(); await undo()
    expect(SCHED.sign?.[FRI]?.cur || '', 'the box is empty again').toBe('')
    await redo(); expect(listed()).toHaveLength(3)
    ELOG.rows.length = 0; writeSign(FRI, 'cur', ''); ELOG.rows.length = 0
    for (const who of [PID.hunter, '', PID.hunter, PID.saber]) writeSign(FRI, 'cur', who)
    await settle(); expect(listed()).toHaveLength(4)
  })
  it('a man put on, four sign-offs, published, withdrawn: seven, the four boxes empty (D4192, D4296)', async () => {
    as('hunter'); fromCrewList(PID.ranger, freeRows()[0]!); await publish()
    expect(listed()).toHaveLength(6)
    expect((commitUnpublish(FRI) as { ok?: boolean }).ok, 'the Unpublish button').toBe(true); await settle()
    expect(says().slice(0, 2)).toEqual(['The Original withdrawn', 'Published — the Original'])
    expect(listed()).toHaveLength(7)
    expect(Object.values(signShown(FRI)).filter(Boolean)).toEqual([])
  })
  it('an input\'s time and remark in one save are two lines on its day; a document on one of two days is listed on both', async () => {
    as('ranger', 'viewsched'); await fileMeeting(iso(THU), iso(FRI)); const n = ELOG.rows.length
    await save({ s: 600, e: 660, sTime: '10:00', eTime: '11:00', remarks: 'Back by noon' })
    expect(ELOG.rows.length - n).toBe(2)
    await save({ docIds: ['d1'] })
    for (const day of [iso(THU), iso(FRI)]) expect(listed(day).map(l => l.title.split(' · ').pop()), day).toEqual(['documents', expect.any(String), expect.any(String), expect.any(String)])
    expect(listed().slice(1, 3).map(l => l.title.split(' · ').pop()).sort()).toEqual(['remarks', 'times'])
    expect(whoEntry(listed()[0]!, false, [iso(FRI)]).title).toBe('Input · Ranger · Review')
  })
  it('a remark typed on a meeting while it stood in another week is listed on the day it stands on now, its Undo and Redo with it', async () => {
    as('saber'); await fileMeeting(iso(THU)); as('hunter')
    const away = '2026-07-21'
    await save({ start: away, end: away }); await save({ remarks: 'Room 1' }); await undo(); await redo()
    const there = ELOG.rows.slice(-3)
    expect(there.map(r => r.rv)).toEqual([undefined, 'undo', 'redo'])
    expect(there.every(r => r.date === away && !rowTouches(r, iso(THU)))).toBe(true)
    expect(listed(iso(THU)).flatMap(l => l.rows).some(r => there.includes(r)), 'while it is away').toBe(false)
    await save({ start: iso(THU), end: iso(THU) })
    const here = listed(iso(THU)).flatMap(l => l.rows)
    for (const r of there) expect(here, r.lbl).toContain(r)
    expect(listed(...weekDates(CURWEEK)).flatMap(l => l.rows)).toEqual(expect.arrayContaining(there))
    expect(listed(iso(TUE))).toHaveLength(0)
  })
  it('a leave moved on the Leave War: each remark is listed on the day it was written for', async () => {
    as('saber')
    expect(setCell(PID.ranger, iso(TUE), 'LL')).toBe(true)
    const rec = getState().wars.flatMap(w => (w.recs as any)[PID.ranger]?.[iso(TUE)] ?? [])[0]
    expect(decideRequestById(PID.ranger, iso(TUE), rec.id, 'approved')).toBe(true)
    expect(setLeaveRemarks(leaveInputAt(PID.ranger, iso(TUE)), 'First')).toBe(true); await settle()
    moveRecords(movableRecords([{ personId: PID.ranger, date: iso(TUE) }]), 2); await settle()
    expect([leaveInputAt(PID.ranger, iso(TUE)), !!leaveInputAt(PID.ranger, iso(THU))]).toEqual([null, true])
    as('hunter'); expect(setLeaveRemarks(leaveInputAt(PID.ranger, iso(THU)), 'Second')).toBe(true); await settle()
    const remarks = (di: number) => listed(iso(di)).filter(l => / remarks$/.test(l.title)).map(l => l.to)
    expect([remarks(TUE), remarks(THU)]).toEqual([['First'], ['Second']])
    expect(ELOG.rows.some(r => r.pl?.endsWith(':dates')), 'the move is no change of the input\'s dates').toBe(false)
  })
})

describe('"N pending" — what waits on a published day, in its heading and on the ⓘ Day details panel', () => {
  const COUNTS: [string, boolean][] = [['as it counts now', false], ['with the better count on (D4207)', true]]
  afterEach(() => setUnitsV2ForTest(null))
  const pending = () => [dayShownPendCount(FRI), words(el(dayStatHTML(FRI, true)), '.dpend').filter(w => /pending/.test(w)), words(el(dayInfoHTML(FRI)), '.dip-pend')]
  const NOTHING = [0, [], []]
  it.each(COUNTS)('a man moved: "1 pending", and "1 unpublished edit" on the panel; put back: nothing waits (D118) — %s', async (_n, on) => {
    setUnitsV2ForTest(on)
    as('saber'); const [x, y] = freeRows()
    fromCrewList(PID.ranger, x!); await publish(); expect(pending()).toEqual(NOTHING)
    as('hunter'); fromRow(x!, y!); await settle()
    expect(pending()).toEqual([1, ['1 pending'], ['1 unpublished edit']])
    fromRow(y!, x!); await settle(); expect(pending()).toEqual(NOTHING)
  })
  it.each<[string, boolean, number]>([['1, the input', false, 1], ['2, the times and the remark, with the better count on (D4165)', true, 2]])('an input\'s times and its remark changed in one save: %s', async (_n, on, n) => {
    setUnitsV2ForTest(on)
    as('ranger', 'viewsched'); await fileMeeting(iso(FRI)); as('saber'); await publish(); expect(pending()).toEqual(NOTHING)
    as('ranger', 'viewsched'); await save({ s: 600, e: 660, sTime: '10:00', eTime: '11:00', remarks: 'Back by noon' }); as('saber')
    expect(pending()).toEqual([n, [`${n} pending`], [`${n} unpublished edit${n > 1 ? 's' : ''}`]])
  })
  it('the issued face says nothing of it, in its heading or on the panel (D338 (10), D3959)', async () => {
    as('saber'); const [x, y] = freeRows()
    fromCrewList(PID.ranger, x!); await publish(); fromRow(x!, y!); await settle(); expect(dayShownPendCount(FRI)).toBe(1)
    as('ranger', 'viewsched')
    const face = () => [words(el(viewDayHTML(FRI)), '.day-head .dpend'), words(el(dayInfoHTML(FRI)), '.dip-pend')]
    expect(face()).toEqual([[], []])
    VWORK.add(FRI); expect(face(), 'its working copy does').toEqual([['1 pending'], ['1 unpublished edit']])
  })
})

/* a day of its own for the board's buttons: a wave of two lines, the second of two jets, a duty block, two sims, two items each
   on the Programme and the Ground Programme, every list out of time order */
const board = async () => {
  as('saber')
  const jet = () => ({ p: '', w: '', area: '', rmks: '', opts: {} })
  d().waves = [{ label: 'AM', night: false, intimes: [], traffic: [], formations: [{ cs: 'VL', msn: 'BFM', to: '14:00', ld: '15:00', aircraft: [jet()] }, { cs: 'RU', msn: 'ACM', to: '09:00', ld: '10:00', aircraft: [jet(), jet()] }] }]
  d().dutywaves = [{ label: 'SC DAY', rows: [{ role: 'SDO', id: '', str: '13:00', end: '19:00' }, { role: 'SXO', id: '', str: '07:00', end: '13:00' }] }]
  d().sims = { amt: [], oft: [{ label: 'EP-9', str: '14:00', end: '15:00' }, { label: 'EP-6', str: '09:00', end: '10:00' }] }
  d().allhands = [{ prog: 'SODB', str: '10:00', end: '11:00', who: '' }, { prog: 'MET', str: '08:00', end: '08:30', who: '' }]
  d().ground = [{ prog: 'PLANNING', str: '11:00', end: '12:00', who: '' }, { prog: 'ACADEMICS', str: '09:00', end: '10:00', who: '' }]
  d().gman = true                                 // his own order, as a drag leaves it
  ensureRowIds(DAYS); afterSchedMutate(); await settle(); as('hunter')
}

describe('one section\'s Auto sort writes one line, "‹list› · Auto sorted" (D4078, D4293 T3)', () => {
  it.each<[name: string, sec: string, line: string, rows: () => any[]]>([
    ['a wave', `w.${FRI}.0`, 'AM · Auto sorted', () => d().waves[0].formations],
    ['a duty block', `d.${FRI}.0`, 'Duty block · SC DAY · Auto sorted', () => d().dutywaves[0].rows],
    ['a sims list', `s.${FRI}.oft`, 'Sim · OFT · Auto sorted', () => d().sims.oft],
    ['the Ground Programme', `g.${FRI}`, 'Ground · Auto sorted', () => d().ground],
    ['the Common Programme', `p.${FRI}`, 'Programme · Auto sorted', () => d().allhands],
  ])('%s: one line; its Undo and Redo one each; pressed again, already in order: none', async (_n, sec, line, rows) => {
    await board()
    const order = () => rows().map(r => r.rid).join(), before = order(), n = ELOG.rows.length
    press({ sortsec: sec }); await settle()
    const sorted = order(); expect(sorted, 'the rows moved').not.toBe(before)
    const wrote = ELOG.rows.slice(n)
    expect(wrote.map(r => [r.lbl, r.date, r.page, r.affects, histKind(r)])).toEqual([[line, iso(FRI), 'schedule', true, 'scheduleAct']])
    expect(wrote[0]!.step, 'a line of the sort\'s own step').toBeTruthy()
    expect(says()).toEqual([line])
    await undo(); expect(order(), 'back as it was').toBe(before)
    await redo(); expect(order()).toBe(sorted)
    expect(ELOG.rows.slice(n + 1).map(r => [r.rv, r.steps])).toEqual([['undo', [wrote[0]!.step]], ['redo', [wrote[0]!.step]]])
    press({ sortsec: sec }); await settle()
    expect(ELOG.rows.filter(r => / · Auto sorted$/.test(r.lbl) && !r.rv)).toHaveLength(1)
  })
  it('a wave whose In-time lines alone move writes it too', async () => {
    await board(); d().waves[0].formations.reverse(); d().waves[0].intimes = ['RU IN TIME 09:00', 'VL IN TIME 07:00']
    press({ sortsec: `w.${FRI}.0` }); await settle()
    expect(d().waves[0].intimes).toEqual(['VL IN TIME 07:00', 'RU IN TIME 09:00'])
    expect(ELOG.rows.at(-1)!.lbl).toBe('AM · Auto sorted')
  })
  it('the Ground Programme with no row moved on screen writes none: back to time order with the rows already in it, or stored out of an order it was drawn in', async () => {
    await board(); const n = ELOG.rows.length
    d().ground.reverse(); press({ sortsec: `g.${FRI}` }); await settle()
    expect(d().gman).toBe(false); expect(ELOG.rows).toHaveLength(n)
    d().ground.reverse(); press({ sortsec: `g.${FRI}` }); await settle()
    expect(d().ground.map((r: any) => r.prog)).toEqual(['ACADEMICS', 'PLANNING']); expect(ELOG.rows).toHaveLength(n)
  })
  it('"Sort all" keeps its one line for the day, no section line beside it', async () => {
    await board(); const n = ELOG.rows.length
    askSortAll(FRI); sortAllCommit(); await settle()
    expect(ELOG.rows.slice(n).map(r => r.lbl)).toEqual(['Every section on Friday sorted'])
  })
})

describe('a cancelled or restored row names itself, and its press goes there (D4572)', () => {
  const groups = () => byItem(listed(), false, [iso(FRI)])
  const cxEntries = () => groups().flatMap(g => g.entries).filter(e => /CX|Restored/.test(e.text) || /CX|Restored/.test(e.row.lbl))
  const say = (e: Entry) => [e.title, e.detail, e.text, e.from, e.to]
  const goes = (e: Entry) => jumpOf({ ...e.line, key: e.key, date: e.date }, weekDates(CURWEEK), iso(FRI))
  /* the button, the item's title as its other changes are titled, the jet where the line has two, the place a press goes to, and
     another box of the row */
  const KINDS: [name: string, press: Record<string, string>, title: string, jet: string, key: string, other: string][] = [
    ['a flying line', { lcx: `${FRI}.0.0.0` }, 'Flying · VL BFM', '', `fr:${FRI}.0.0.0`, `ff:${FRI}.0.0.to`],
    ['one jet of a line of two', { lcx: `${FRI}.0.1.1` }, 'Flying · RU ACM', '#2', `fr:${FRI}.0.1.1`, `ff:${FRI}.0.1.to`],
    ['a duty', { drcx: `${FRI}.0.0` }, 'Duty · SDO', '', `dr:${FRI}.0.0.role`, `dr:${FRI}.0.0.str`],
    ['a sim', { srcx: `${FRI}.oft.0` }, 'Sim · OFT EP-9', '', `sr:${FRI}.oft.0.label`, `sr:${FRI}.oft.0.str`],
    ['a ground item', { grcx: `${FRI}.0` }, 'Ground · PLANNING', '', `gr:${FRI}.0.prog`, `gr:${FRI}.0.str`],
    ['a programme item', { pcx: `${FRI}.0` }, 'Programme · SODB', '', `ap:${FRI}.0.prog`, `ap:${FRI}.0.str`],
  ]
  it.each(KINDS)('%s: under the row\'s own item, the reason alone, then "Restored"; a press goes to the row; the same after a reload', async (_n, btn, title, jet, key, other) => {
    await board()
    writeText(other, '11:30'); await settle(); await cancel(btn, true, 'WX'); await cancel(btn, false)
    const read = () => {
      const [back, off] = cxEntries()
      expect([off, back].map(e => say(e!))).toEqual([[title, jet, 'CX DUE WX', '', ''], [title, jet, 'Restored', '', '']])
      for (const e of [off, back]) expect(goes(e!)).toEqual({ keys: [key], di: FRI })
      expect(groups().map(g => [g.title, g.entries.length]), 'one item, the time beside them').toEqual([[title, 3]])
    }
    read()
    const rows = ELOG.rows.slice(-2)
    expect(rows.map(r => [isCx(r), cxWords(r), itemOf(r).title])).toEqual([[true, 'CX DUE WX', title], [true, 'Restored', title]])
    expect(rows.map(r => r.pv)).toEqual([['', 'cx:WX'], ['cx:WX', '']]); expect(rows[1]!.pl).toBe(rows[0]!.pl)
    expect(rows[1]).toMatchObject({ page: 'schedule', affects: true })
    reloads(); read()
  })
  it.each(KINDS)('%s: with no reason typed it reads CX', async (_n, btn, title, jet) => {
    await board(); await cancel(btn, true)
    expect(cxEntries().map(say)).toEqual([[title, jet, 'CX', '', '']])
  })
  it.each(KINDS)('%s: deleted since, it keeps the name it had when the line was written, a reason with a dot in it too', async (_n, btn, title, jet) => {
    await board(); await cancel(btn, true, 'WX · LATE')
    d().waves = []; d().dutywaves = []; d().sims = { amt: [], oft: [] }; d().ground = []; d().allhands = []; afterSchedMutate(); await settle()
    expect(say(cxEntries()[0]!)).toEqual([title, jet, 'CX DUE WX · LATE', '', ''])
  })
  it('another reason typed, then undone: the lines keep each reason, and the row the first', async () => {
    await board(); await cancel({ grcx: `${FRI}.0` }, true, 'WX'); await cancel({ grcx: `${FRI}.0` }, true, 'Crew')
    expect(cxEntries().map(e => e.text)).toEqual(['CX DUE Crew', 'CX DUE WX'])
    await undo(); expect([d().ground[0].cx, d().ground[0].cxr]).toEqual([true, 'WX'])
  })
  it('a row moved since is still found, by its hidden id; one renamed since reads by its name now, as its other lines do', async () => {
    await board(); await cancel({ grcx: `${FRI}.0` }, true, 'WX')
    press({ sortsec: `g.${FRI}` }); await settle()
    expect(d().ground[1].prog).toBe('PLANNING')
    writeText(`gr:${FRI}.1.prog`, 'MASS PLANNING'); await settle()
    const e = cxEntries()[0]!
    expect(goes(e)).toEqual({ keys: [`gr:${FRI}.1.prog`], di: FRI }); expect(e.title).toBe('Ground · MASS PLANNING')
  })
  it('a line written before this reads as it did, one written since beside it by the row\'s name', async () => {
    await board()
    d().ground[0].cx = true; d().ground[0].cxr = 'WX'; afterSchedMutate()
    logAction(FRI, 'CX DUE WX — this item', { pl: `cx:gr:${FRI}.${d().ground[0].rid}.prog`, pv: ['', 'cx:WX'] }); elogFlush(); await settle()
    await cancel({ grcx: `${FRI}.0` }, false)
    expect(cxEntries().map(say)).toEqual([['Ground · PLANNING', '', 'Restored', '', ''], ['The day', '', 'CX DUE WX — this item', '', '']])
  })
  it('on the row, with History on: the dot, and the bubble naming the row and saying why', async () => {
    await board(); await cancel({ grcx: `${FRI}.0` }, true, 'WX')
    const root = el(`<div class="day" data-day="${FRI}"><span data-bfld="gr:${FRI}.0.prog">PLANNING</span><span data-bfld="gr:${FRI}.1.prog">ACADEMICS</span></div>`)
    document.body.append(root); setHistMode(true)
    try {
      refreshHistDots(root)
      const [row, other] = root.querySelectorAll<HTMLElement>('[data-bfld]')
      expect([row!.hasAttribute('data-histdot'), other!.hasAttribute('data-histdot')]).toEqual([true, false])
      const bubble = () => { hideHistBub(); expect(pinHistBubAt(row!)).toBe(true); return words(document.body, '.histbub .hb-what, .histbub .hb-chg') }
      expect(bubble(), 'the row named once, the reason alone').toEqual(['Ground · PLANNING', 'CX DUE WX'])
      await cancel({ grcx: `${FRI}.0` }, false)
      expect(bubble()).toEqual(['Ground · PLANNING', 'CX DUE WX', 'Restored'])
      writeText(`gr:${FRI}.0.prog`, 'BRIEFING'); await settle()
      expect(bubble().slice(1), 'beside the words typed there').toEqual(['CX DUE WX', 'Restored', 'PLANNING → BRIEFING'])
    } finally { hideHistBub(); setHistMode(false); refreshHistDots(root); root.remove() }
  })
})

describe('a man dropped at the end of the programme row he is on (D109, D271)', () => {
  it('draws two people and one add button in both views, keeps the figures and takes one Undo', async () => {
    as('saber'); const i = freeRows()[0]!, row = `a:${FRI}.${i}`
    fromCrewList(PID.ranger, i); fromCrewList(PID.saber, i); await settle()
    as('hunter')
    const figures = () => words(el(dayInfoHTML(FRI)), '.dip-r').filter(w => /Squadron-wide|Aircrew tasked|Free all day/.test(w)), before = figures()
    expect(before).toHaveLength(3)
    fromRow(i, i); await settle()
    for (const html of [dayHTML(FRI, true), sbProgPanel(DAYS[FRI], FRI)]) {
      const cell = el(html).querySelector(`[data-fill="${row}.+"]`)!
      expect([...cell.children].map(x => x.className)).toEqual(['seat', 'seat', 'addz'])
      expect(cell.children[0]!.textContent).toContain('Saber'); expect(cell.children[1]!.textContent).toContain('Ranger')
    }
    expect(figures()).toEqual(before)
    expect(rowPlaces(row).map(p => p.id)).toEqual([PID.saber, PID.ranger])
    expect(whoArr(d().allhands[i]), 'the blank keeps later amendment addresses through a redraw').toEqual(['', PID.saber, PID.ranger])
    await undo(); expect(whoArr(d().allhands[i])).toEqual([PID.ranger, PID.saber])
  })
})

describe('a meeting moved two days on (D4190, D4209)', () => {
  it('undone, then redone: a line on each of the two days, none on the day between', async () => {
    as('saber')
    const wk = weekDates(CURWEEK), at = () => (INPUTS as any[]).find(r => r.title === 'Zed')
    expect(commitNewInput({ ...draftOf({ person: PID.ranger, type: 'Meeting', title: 'Zed', date: 'Jul 14', yr: 2026, allday: false, s: 540, e: 600, remarks: '' }), start: wk[1]! })).toBe(true); await settle()
    expect(commitInput(at(), { ...draftOf(at()), start: wk[3]!, end: wk[3]! } as any, [PID.ranger])).toBe(true); await settle()
    const said = (rv: string) => ELOG.rows.filter(r => r.rv === rv).map(r => [r.date, r.end || r.date]).sort()
    await undo(); expect(said('undo')).toEqual([[wk[1], wk[1]], [wk[3], wk[3]]])
    await redo(); expect(said('redo')).toEqual([[wk[1], wk[1]], [wk[3], wk[3]]])
  })
})

describe('Day details over a saved plan (D187)', () => {
  it('lists only what the plan on screen shows, never a clash of the live day', async () => {
    const panel = () => { setDayPop(FRI); try { return el(renderToStaticMarkup(<DayPop />)) } finally { setDayPop(null) } }
    as('saber'); expect(draftDup(FRI)).toBeTruthy(); afterSchedMutate(); await settle()
    const saved = dayDrafts(FRI).find((p: any) => p.id !== curDraftId(FRI)); expect(saved).toBeTruthy()
    /* the live day alone gets a programme item at the time of SQN PT, Ranger on both */
    const pt = d().allhands.findIndex((r: any) => r.prog === 'SQN PT'); expect(pt).toBeGreaterThanOrEqual(0)
    d().allhands[pt].who = PID.ranger; d().allhands.push({ prog: 'LIVE ONLY CLASH', str: '1500', end: '1600', who: PID.ranger })
    ensureRowIds(DAYS); afterSchedMutate(); await settle()
    const live = panel(); expect(live.querySelectorAll('.witem').length, 'the live day has the clash').toBeGreaterThan(0)
    DPREV.set(FRI, 'd:' + saved.id)
    const look = panel(), wide = (r: HTMLElement) => words(r, '.dip-r').find(w => /Squadron-wide/.test(w))
    expect(wide(look), 'the tasking is the plan\'s').not.toBe(wide(live))
    expect(look.querySelectorAll('.witem')).toHaveLength(0)
    expect(look.textContent).not.toMatch(/Issues on this day|Nothing flagged/)
  })
})
