// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { setPage, setBoardDay, VWORK, DPREV, toggleWarnOff } from '../state/view'
import { chgDayNew, weekNew, weekRows } from './changesmodel'
import { SCHED, signShown } from '../engine/publish'
import { markSeen } from '../state/changes'
import { applyDrop, setDrag } from './drag'
import { writeSign } from './oilsign'
import { weekDates } from '../engine/editlog'
import { CURWEEK } from '../engine/waves'
import { INPUTS } from '../engine/inputs'
import { commitNewInput, commitInput, draftOf } from './inputedit'
import { globalUndo, globalRedo } from '../undo/timeline'
import { rowPlaces, whoArr } from '../engine/slots'
import { dayHTML, dayInfoHTML } from './html'
import { sbProgPanel } from './board-html'
import { boardMbtn } from './board'
import { writeSlot, writeText } from '../state/store'
import { validate, workingWarn } from '../engine/validate'
import { hideKey, hideDetail } from '../engine/warnhide'
import { schedWriteValue, SCHED_TYPES } from '../state/sched-commit'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const FRI = 4
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
const freeRows = (): number[] => ((DAYS[FRI] as any).allhands as any[]).map((r, i) => (!r.who ? i : -1)).filter(i => i >= 0)
const cellOn = (row: number): HTMLElement => { const cell = document.createElement('div'); cell.dataset.fill = `a:${FRI}.${row}.+`; document.body.append(cell); return cell }
const fromCrewList = (pid: string, row: number) => { setDrag({ kind: 'roster', id: pid }); expect(applyDrop(cellOn(row), 0, 0)).toBe(true) }

describe('C1 D4192 — no signature adds anything: a box signed, emptied by an edit and signed again', () => {
  it('Hunter signs (Saber marks it seen), changes the day, signs again: the day reads "1 new" (the change), not 2', async () => {
    as('hunter')
    writeSign(FRI, 'cur', PID.hunter); await settle()
    as('saber')
    expect(chgDayNew(FRI), 'the signature, unseen (D4192)').toBe(0)
    expect(markSeen(weekRows())).toBe(true); await settle()
    expect(chgDayNew(FRI), 'Saber has seen Hunter\'s name in the box').toBe(0)
    as('hunter')
    fromCrewList(PID.ranger, freeRows()[0]!); await settle()
    expect((signShown(FRI) as any).cur || '', 'the change emptied the box, with no line').toBe('')
    as('saber')
    expect(chgDayNew(FRI), 'the man put on, unseen — the emptied box does not count by itself').toBe(1)
    as('hunter')
    writeSign(FRI, 'cur', PID.hunter); await settle()
    expect((signShown(FRI) as any).cur, 'the box shows Hunter again — exactly what Saber last knew').toBe(PID.hunter)
    as('saber')
    expect(chgDayNew(FRI), 'the box is as Saber last knew it: only the man put on is new').toBe(1)
  })

  it('Hunter voids Saber\'s CUR CK with an edit, then puts Saber\'s name back in it: only the edit is new', async () => {
    as('saber')
    writeSign(FRI, 'cur', PID.saber); await settle()
    as('hunter')
    fromCrewList(PID.ranger, freeRows()[0]!); await settle()
    expect((signShown(FRI) as any).cur || '', 'the edit voided Saber\'s signature').toBe('')
    as('saber')
    const edit = chgDayNew(FRI)
    expect(edit, 'the man put on, unseen').toBe(1)
    as('hunter')
    writeSign(FRI, 'cur', PID.saber); await settle()
    expect((signShown(FRI) as any).cur, 'the box shows Saber again, as Saber last saw it').toBe(PID.saber)
    as('saber')
    expect(chgDayNew(FRI), 'the box reads as Saber left it; only the edit is new (design section 4: the content change counts; the box does not)').toBe(edit)
  })
})

describe('C2 D3466, D3462, D3956 — an input moved away and back by someone else, never seen', () => {
  const TUE = 1, THU = 3
  const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(THU) }
  const meeting = () => (INPUTS as any[]).find(r => r.title === 'Review')
  const week = () => [0, 1, 2, 3, 4, 5, 6].map(d => chgDayNew(d))
  const file = async () => {
    const wk = weekDates(CURWEEK)
    const draft = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
    expect(commitNewInput({ ...draft, start: wk[THU]! })).toBe(true); await settle()
    return wk
  }
  const save = async (change: Record<string, unknown>) => {
    expect(commitInput(meeting(), { ...draftOf(meeting()), ...change }, [PID.ranger])).toBe(true); await settle()
  }

  it('proof 2 — moved with a remark (one save), the remark taken out there, moved back: all as Saber left it, nothing new', async () => {
    as('saber'); const wk = await file()
    expect(week(), 'his own filing').toEqual([0, 0, 0, 0, 0, 0, 0])
    as('hunter')
    await save({ start: wk[TUE]!, remarks: 'Moved for the visit' })   // ONE save: the day and the remark
    await save({ remarks: '' })                                       // on Tuesday: the remark taken out again
    await save({ start: wk[THU]! })                                   // back to Thursday
    as('saber')
    expect(draftOf(meeting()), 'the input is exactly as Saber filed it').toMatchObject({ start: wk[THU]!, remarks: '', sTime: '09:00', eTime: '10:00' })
    expect(week(), 'a change and its put-back Saber never saw (D3466, D3462)').toEqual([0, 0, 0, 0, 0, 0, 0])
    expect(weekNew(), 'and the clock').toBe(0)
  })
  it('proof 3 — moved, a remark added there, moved back: Thursday\'s input is not as Saber left it, "1 new"', async () => {
    as('saber'); const wk = await file()
    as('hunter')
    await save({ start: wk[TUE]! })                    // to Tuesday
    await save({ remarks: 'Bring the folder' })        // on Tuesday: a remark
    await save({ start: wk[THU]! })                    // back to Thursday
    as('saber')
    expect(draftOf(meeting()), 'back on Thursday, with a remark Saber never saw').toMatchObject({ start: wk[THU]!, remarks: 'Bring the folder' })
    expect(chgDayNew(THU), 'the input on Thursday differs from what Saber last knew (D3466, D3956)').toBe(1)
    expect(weekNew(), 'and the clock').toBe(1)
  })
  it('the control — the same remark added without the two moves reads "1 new"', async () => {
    as('saber'); await file()
    as('hunter')
    await save({ remarks: 'Bring the folder' })
    as('saber')
    expect(chgDayNew(THU)).toBe(1)
  })
  for (const redo of [false, true]) it(`an edit in another week follows the meeting back after ${redo ? 'Redo' : 'Undo'}`, async () => {
    as('saber'); const wk = await file()
    as('hunter')
    await save({ start: '2026-07-21' })
    await save({ remarks: 'Bring the folder' })
    expect(globalUndo().ok).toBe(true); await settle()
    if (redo) { expect(globalRedo().ok).toBe(true); await settle() }
    await save({ start: wk[THU]! })
    as('saber')
    expect(draftOf(meeting()).remarks).toBe(redo ? 'Bring the folder' : '')
    expect(chgDayNew(THU)).toBe(redo ? 1 : 0)
    expect(weekNew()).toBe(redo ? 1 : 0)
  })
})

describe('C3 D109, D271 — a move to the end of the same programme row', () => {
  it('draws two people and one add button in both views, keeps the figures and takes one Undo', async () => {
    as('saber')
    const i = freeRows()[0]!
    const row = `a:${FRI}.${i}`
    fromCrewList(PID.ranger, i); fromCrewList(PID.saber, i); await settle()
    as('hunter')
    const panel = document.createElement('div')
    const figures = () => {
      panel.innerHTML = dayInfoHTML(FRI)
      return Array.from(panel.querySelectorAll('.dip-r')).filter(el => /Squadron-wide|Aircrew tasked|Free all day/.test(el.textContent!)).map(el => el.textContent)
    }
    const before = figures()
    expect(before).toHaveLength(3)
    setDrag({ kind: 'slot', key: row + '.0' })
    expect(applyDrop(cellOn(i), 0, 0)).toBe(true); await settle()
    for (const html of [dayHTML(FRI, true), sbProgPanel(DAYS[FRI], FRI)]) {
      panel.innerHTML = html
      const cell = panel.querySelector(`[data-fill="${row}.+"]`)!
      expect(Array.from(cell.children, el => el.className)).toEqual(['seat', 'seat', 'addz'])
      expect(cell.children[0]!.textContent).toContain('Saber')
      expect(cell.children[1]!.textContent).toContain('Ranger')
    }
    expect(figures()).toEqual(before)
    expect(rowPlaces(row).map(p => p.id)).toEqual([PID.saber, PID.ranger])
    // The blank preserves later amendment addresses through a redraw.
    expect(whoArr(DAYS[FRI].allhands[i])).toEqual(['', PID.saber, PID.ranger])
    expect(globalUndo().ok).toBe(true); await settle()
    expect(whoArr(DAYS[FRI].allhands[i])).toEqual([PID.ranger, PID.saber])
  })
})

describe('C4 D3466, D3462 — a removed row takes its hidden warning with it', () => {
  const press = (data: Record<string, string>) => {
    const b = document.createElement('button')
    b.className = 'mbtn'; Object.assign(b.dataset, data); document.body.appendChild(b)
    boardMbtn({ target: b } as any); b.remove()
  }
  it('Hunter hides the warning then removes the row, leaving Saber one change', async () => {
    const mon = 0
    as('hunter'); setBoardDay(mon)
    press({ gradd: '0' })
    const i = DAYS[mon].ground.length - 1
    writeText(`gr:0.${i}.prog`, 'Review')
    writeSlot(`g:0.${i}`, 'divot') // medically down on the demo Monday
    await settle(); validate()
    const warning = () => workingWarn().byDay[mon].warns.find((w: { key: string }) => w.key === `g:0.${i}`)
    const w = warning()
    expect(w).toBeTruthy()
    expect(w.also).toBeFalsy()
    as('saber'); setBoardDay(mon)
    expect(markSeen(weekRows())).toBe(true); await settle()
    expect(chgDayNew(mon)).toBe(0)
    as('hunter'); setBoardDay(mon)
    schedWriteValue(SCHED_TYPES.warnMute, () => toggleWarnOff(hideKey(w)), { key: hideDetail(true, mon, w.msg) })
    await settle(); validate()
    expect(warning().off).toBeTruthy()
    as('saber')
    expect(chgDayNew(mon)).toBe(1)
    as('hunter'); setBoardDay(mon)
    press({ grdel: `0.${i}` }); await settle(); validate()
    expect(DAYS[mon].ground).toHaveLength(i)
    expect(warning()).toBeUndefined()
    as('saber')
    expect(chgDayNew(mon), 'only the removal is new').toBe(1)
  })
})
