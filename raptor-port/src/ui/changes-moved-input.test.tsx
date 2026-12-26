// @vitest-environment jsdom
/* AN INPUT CHANGED, THEN MOVED TO ANOTHER DAY, IS ONE ITEM OF "ALL CHANGES" (his D345; the second read of "new"'s removal, 26 Dec 26):
   its lines stood under two headings of one name, and the week's list led one with a day the input had left. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { ELOG, weekDates } from '../engine/editlog'
import { CURWEEK } from '../engine/waves'
import { INPUTS } from '../engine/inputs'
import { SCHED } from '../engine/publish'
import { setPage, setBoardDay, setChgWin, CHGWIN, VWORK, DPREV } from '../state/view'
import { notify } from '../state/store'
import { globalUndo, globalRedo } from '../undo/timeline'
import { commitNewInput, commitInput, draftOf } from './inputedit'
import { byItem, linesFor } from './changesmodel'
import { jumpOf } from './changesjump'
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

const TUE = 1, THU = 3
const week = () => weekDates(CURWEEK)
const iso = (di: number) => week()[di]!
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const as = (who: 'saber' | 'hunter' | 'ranger') => { signInAs(who); setPage('editsched'); setBoardDay(null as any) }
const meeting = () => (INPUTS as any[]).find(r => r.title === 'Review')
const fileMeeting = async (start: string, end = start) => {
  const draft = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitNewInput({ ...draft, start, end })).toBe(true); await settle()
}
const save = async (patch: object) => { expect(commitInput(meeting(), { ...draftOf(meeting()), ...patch } as any, [PID.ranger])).toBe(true); await settle() }
const MEET = /Input · Ranger · Review/
const groupsOn = (...days: string[]) => byItem(linesFor(days), days.length > 1, days).filter(g => MEET.test(g.title))

let host: HTMLElement | null = null, root: Root | null = null
afterEach(async () => { if (root) await act(async () => { closeChanges(); root!.unmount() }); host?.remove(); host = null; root = null })
const said = (el: Element | null | undefined) => (el?.textContent || '').replace(/\s+/g, ' ').trim()

describe('same week: Saber files a meeting on Thursday; Hunter types a remark on it, then moves it to Tuesday', () => {
  const make = async () => {
    as('saber'); await fileMeeting(iso(THU))
    as('hunter'); await save({ remarks: 'Room 1' }); await save({ start: iso(TUE), end: iso(TUE) })
    as('saber')
  }
  it('premise: Tuesday, where the meeting stands now, lists the remark and the move (D4079)', async () => {
    await make()
    const rows = linesFor([iso(TUE)]).flatMap(l => l.rows)
    expect(rows.some(r => r.pl?.endsWith(':remarks') && r.to === 'Room 1'), 'the remark').toBe(true)
    expect(rows.length).toBeGreaterThanOrEqual(2)
  })
  it('Tuesday\'s list holds the meeting as ONE item (D345: one group per item)', async () => {
    await make()
    const g = groupsOn(iso(TUE))
    // eslint-disable-next-line no-console
    expect(g.map(x => x.title)).toEqual(['Input · Ranger · Review'])
  })
  it('the week\'s list leads the remark with the day the meeting stands on now, Tuesday', async () => {
    await make()
    const remark = groupsOn(...week()).flatMap(g => g.entries.map(e => [g.title, e] as const)).find(([, e]) => e.row.pl?.endsWith(':remarks'))!
    // eslint-disable-next-line no-console
    expect(remark[0]).toBe('Tue · Input · Ranger · Review')
  })
  it('on screen: the window on Tuesday draws the meeting under one heading', async () => {
    await make()
    host = document.createElement('div'); document.body.append(host); root = createRoot(host)
    await act(async () => { openChanges(iso(TUE), 'all'); setChgWin({ ...CHGWIN!, view: 'every' }); root!.render(<ChangesWindow />); notify() })
    const heads = [...host.querySelectorAll('.chgwin .cw-g')].map(g => said(g.querySelector('.cw-what, .cw-ghname'))).filter(t => MEET.test(t))
    // eslint-disable-next-line no-console
    expect(heads).toHaveLength(1)
  })
})

describe('from last week: Hunter types a remark on Friday 10 July, Saber moves the meeting to this Tuesday', () => {
  it('the week lists it once, on Tuesday, never as this week\'s Friday', async () => {
    as('hunter'); await fileMeeting('2026-07-10'); await save({ remarks: 'Room 2' })
    as('saber'); await save({ start: iso(TUE), end: iso(TUE) })
    expect(groupsOn(...week()).map(g => g.title)).toEqual(['Tue · Input · Ranger · Review'])
  })
})

describe('a remark undone and redone while the meeting stood in another week, then moved back to Thursday', () => {
  it('nothing in the week is led by the Tuesday of that other week, its Undo and Redo included', async () => {
    as('saber'); await fileMeeting(iso(THU))
    as('hunter'); await save({ start: '2026-07-21', end: '2026-07-21' }); await save({ remarks: 'Room 1' })
    expect(globalUndo().ok).toBe(true); await settle(); expect(globalRedo().ok).toBe(true); await settle()
    await save({ start: iso(THU), end: iso(THU) })
    const groups = byItem(linesFor(week()), true, week())
    expect(groups.map(g => g.title).filter(t => !t.startsWith('Thu'))).toEqual([])
    const rows = groups.flatMap(g => g.entries.map(e => e.row.rv)).filter(Boolean)
    expect(rows.sort(), 'both are listed').toEqual(['redo', 'undo'])
  })
})

describe('another week and back: Hunter moves the meeting to Tue 21 Jul, types a remark there, moves it back to Thursday', () => {
  const make = async () => {
    as('saber'); await fileMeeting(iso(THU))
    as('hunter'); await save({ start: '2026-07-21', end: '2026-07-21' }); await save({ remarks: 'Room 1' }); await save({ start: iso(THU), end: iso(THU) })
    as('saber')
  }
  it('Thursday\'s list holds the meeting as ONE item', async () => {
    await make()
    const g = groupsOn(iso(THU))
    // eslint-disable-next-line no-console
    expect(g.map(x => x.title)).toEqual(['Input · Ranger · Review'])
  })
  it('the week\'s list never leads a line of it with a day the meeting is not on: no "Tue" for a Tuesday of another week', async () => {
    await make()
    const titles = groupsOn(...week()).map(g => g.title)
    // eslint-disable-next-line no-console
    expect(titles).toEqual(['Thu · Input · Ranger · Review'])
  })
  it('a press on the remark, from the week\'s list, still goes to Thursday', async () => {
    await make()
    const e = groupsOn(...week()).flatMap(g => g.entries).find(x => x.row.pl?.endsWith(':remarks'))!
    const j = jumpOf({ ...e.line, key: e.key, date: e.date, ...(e.iid ? { iid: e.iid } : {}) }, week(), null)
    expect(j?.di).toBe(THU)
  })
})
