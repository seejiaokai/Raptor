// @vitest-environment jsdom
import { it, expect, describe, beforeEach, afterEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { setPage, setBoardDay, toggleWarnOff, VWORK, DPREV, afterSchedMutate } from '../state/view'
import { chgDayNew, weekNew, linesFor, dayCounts, weekRows } from './changesmodel'
import { markSeen, isNewToMe } from '../state/changes'
import { INPUTS } from '../engine/inputs'
import { commitNewInput, commitInput, draftOf, removeInput, setLeaveRemarks } from './inputedit'
import { DAYS } from '../engine/data'
import { signShown, SCHED } from '../engine/publish'
import { writeSign } from './oilsign'
import { applyDrop, setDrag } from './drag'
import { globalUndo, globalRedo } from '../undo/timeline'
import { accCtl } from './html'
import { routeClick } from './interactions'
import { boardMbtn } from './board'
import { writeSlot, writeText } from '../state/store'
import { validate, workingWarn } from '../engine/validate'
import { hideKey, hideDetail } from '../engine/warnhide'
import { schedWriteValue, SCHED_TYPES } from '../state/sched-commit'
import { elogLoad, weekDates, ELOG, rowTouches } from '../engine/editlog'
import { CURWEEK } from '../engine/waves'
import { acceptInput, unacceptInput } from '../engine/slots'
import { setCell, getState, decideRequestById, movableRecords, moveRecords } from '../leavewar/state/store'
import { leaveInputAt } from '../leavewar/sync'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear()
})
useMsqWorld()
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const TUE = 1, THU = 3
const onBoard = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(THU) }
const meeting = () => (INPUTS as any[]).find(r => r.title === 'Review')
const fileMeeting = async () => {
  const wk = weekDates(CURWEEK)
  const draft = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitNewInput({ ...draft, start: wk[THU]! })).toBe(true); await settle()
  return wk
}
const editMeeting = async (change: Record<string, unknown>) => {
  expect(commitInput(meeting(), { ...draftOf(meeting()), ...change }, [PID.ranger])).toBe(true); await settle()
}
/* what the window's "Mark all as seen" does for the days picked (ChangesWindow.tsx: with something new listed, every line of the list) */
const markAllSeen = async (dates: string[]) => {
  const lines = linesFor(dates), fresh = lines.filter(l => l.fresh)
  const did = fresh.length ? markSeen(lines.flatMap(l => l.rows)) : false
  await settle()
  return { listed: fresh.length, did }
}

const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched') }
const row = () => INPUTS.find(r => r.title === 'Review')!
const save = async (patch: object) => {
  expect(commitInput(row(), { ...draftOf(row()), ...patch }, [PID.ranger])).toBe(true)
  await Promise.resolve()
}
const thu = '2026-07-16'
const file = async (who: 'hunter' | 'saber' = 'saber') => {
  as(who)
  const d = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review',
    date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitNewInput({ ...d, start: thu })).toBe(true)
  await Promise.resolve()
}

afterEach(async () => {
  const dates = weekDates(CURWEEK)
  for (const [di, date] of dates.entries()) {
    if (chgDayNew(di)) expect(linesFor([date]).some(l => l.fresh), date + ' lists what counts').toBe(true)
  }
  for (const [di, date] of dates.entries()) {
    await markAllSeen([date])
    expect(chgDayNew(di), date + ' after marking the day seen').toBe(0)
  }
})

describe('D1 D170 D3501 — the day and week list and mark every line behind the count', () => {
  it('Hunter moves the meeting to next week, adds a remark there, moves it back; Saber marks all seen: Thursday still reads "1 new"', async () => {
    onBoard('saber')
    const wk = weekDates(CURWEEK)
    const draft = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
    expect(commitNewInput({ ...draft, start: wk[THU]! })).toBe(true); await settle()
    onBoard('hunter')
    await editMeeting({ start: '2026-07-21' })
    await editMeeting({ remarks: 'Bring the folder' })
    await editMeeting({ start: wk[THU]! })
    onBoard('saber')
    expect(chgDayNew(THU), 'before marking: the remark is new to Saber').toBe(1)
    expect(markSeen(weekRows())).toBe(true); await settle()
    const thu = wk[THU]!
    const newOnThu = ELOG.rows.filter(r => rowTouches(r, thu) && isNewToMe(r))
    expect(newOnThu, 'no line on Thursday is new to Saber after Mark all as seen').toEqual([])
    expect(markSeen(weekRows()), 'and the window has nothing left to mark').toBe(false)
    // the promise (D170, D3501): a day reads new only while a line on it is new to you, until you mark it seen
    expect(chgDayNew(THU), 'Thursday after Mark all as seen').toBe(0)
    expect(weekNew(), 'the clock after Mark all as seen').toBe(0)
  })

  it('same week: Thursday\'s window, Mark all as seen - Thursday must not keep a count with nothing new listed', async () => {
    onBoard('saber'); const wk = await fileMeeting()
    onBoard('hunter')
    await editMeeting({ start: wk[TUE]! })
    await editMeeting({ remarks: 'Bring the folder' })
    await editMeeting({ start: wk[THU]! })
    onBoard('saber')
    expect(chgDayNew(THU)).toBe(1)
    await markAllSeen([wk[THU]!])
    const left = linesFor([wk[THU]!]).filter(l => l.fresh).length
    expect(left, 'Thursday\'s window lists nothing new any more (its button is greyed)').toBe(0)
    expect(chgDayNew(THU), 'so Thursday must not still say "1 new"').toBe(0)
  })
  it('his own move: Hunter\'s unseen remark on Thursday, Saber moves the input to Tuesday - Tuesday counts what only Thursday lists', async () => {
    onBoard('saber'); const wk = await fileMeeting()
    onBoard('hunter'); await editMeeting({ remarks: 'Bring the folder' })
    onBoard('saber'); await editMeeting({ start: wk[TUE]! })
    const tue = chgDayNew(TUE), listed = linesFor([wk[TUE]!]).filter(l => l.fresh).length
    expect(tue > 0 && listed === 0, `Tuesday says "${tue} new" and its window lists ${listed} new line(s)`).toBe(false)
  })
  it('another week: the WEEK\'s window, Mark all as seen - the count and the clock must clear', async () => {
    onBoard('saber'); const wk = await fileMeeting()
    onBoard('hunter')
    await editMeeting({ start: '2026-07-21' })
    await editMeeting({ remarks: 'Bring the folder' })
    await editMeeting({ start: wk[THU]! })
    onBoard('saber')
    expect(chgDayNew(THU)).toBe(1)
    await markAllSeen(wk)
    expect(linesFor(wk).filter(l => l.fresh).length, 'the whole week\'s window lists nothing new').toBe(0)
    expect(chgDayNew(THU), 'Thursday').toBe(0)
    expect(weekNew(), 'the clock').toBe(0)
  })

  it('Mark all as seen clears the week after a meeting returns with a remark', async () => {
    await file()
    as('hunter')
    await save({ start: '2026-07-21' })
    await save({ remarks: 'Bring the folder' })
    await save({ start: thu })
    as('saber')
    const dates = Array.from({ length: 7 }, (_, i) => '2026-07-' + (13 + i))
    const fresh = () => linesFor(dates).filter(l => l.fresh)
    expect(chgDayNew(3)).toBe(1)
    expect(markSeen(fresh().flatMap(l => l.rows))).toBe(true)
    await Promise.resolve()
    expect(fresh()).toHaveLength(0)
    expect([chgDayNew(3), weekNew()]).toEqual([0, 0])
  })

  it('a remark made next week brings its Undo and Redo back with it', async () => {
    await file()
    as('hunter')
    const away = '2026-07-21'
    await save({ start: away })
    await save({ remarks: 'Room 1' })
    expect(globalUndo().ok).toBe(true); await settle()
    expect(globalRedo().ok).toBe(true); await settle()
    await save({ start: thu })
    as('saber')
    const moved = ELOG.rows.filter(r => r.date === away && !rowTouches(r, thu))
    expect(moved.filter(r => r.rv)).toHaveLength(2)
    for (const r of moved) {
      expect(weekRows()).toContain(r)
      expect(linesFor([thu]).filter(l => l.fresh).flatMap(l => l.rows)).toContain(r)
    }
    await markAllSeen([thu])
    expect(moved.every(r => !isNewToMe(r))).toBe(true)
    expect(weekNew()).toBe(0)
  })
})

describe('D2 D4192 — no signature counts, whatever emptied or restored its box', () => {
  const FRI = 4
  const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(FRI) }
  const freeRows = (): number[] => ((DAYS[FRI] as any).allhands as any[]).map((r, i) => (!r.who ? i : -1)).filter(i => i >= 0)
  const cellOn = (row: number): HTMLElement => { const cell = document.createElement('div'); cell.dataset.fill = `a:${FRI}.${row}.+`; document.body.append(cell); return cell }
  const fromCrewList = (pid: string, row: number) => { setDrag({ kind: 'roster', id: pid }); expect(applyDrop(cellOn(row), 0, 0)).toBe(true) }
  const press = (data: Record<string, string>) => {
    const b = document.createElement('button')
    b.className = 'mbtn'; Object.assign(b.dataset, data); document.body.appendChild(b)
    boardMbtn({ target: b } as any); b.remove()
  }
  const cur = () => (signShown(FRI) as any).cur || ''
  const mute = (hide: boolean) => {
    const key = hideKey({ di: FRI, code: 'clash', who: [PID.ranger], items: ['r1', 'r2'], msg: 'Overlap 09:00' })
    schedWriteValue(SCHED_TYPES.warnMute, () => toggleWarnOff(key), { key: hideDetail(hide, FRI, 'Overlap 09:00') })
  }

  for (const ownHide of [false, true]) it(`Hunter signs, Saber sees it${ownHide ? ', Saber hides a warning herself' : ''}; Hunter changes the day and signs again: only the change is new`, async () => {
    as('hunter')
    writeSign(FRI, 'cur', PID.hunter); await settle()
    as('saber')
    expect(markSeen(weekRows())).toBe(true); await settle()
    expect(chgDayNew(FRI)).toBe(0)
    if (ownHide) {
      mute(true); await settle()
      expect((signShown(FRI) as any).cur, 'hiding a warning leaves Hunter\'s name in the box').toBe(PID.hunter)
      expect(chgDayNew(FRI), 'Saber\'s own hide is not new to her').toBe(0)
    }
    as('hunter')
    fromCrewList(PID.ranger, freeRows()[0]!); await settle()
    expect((signShown(FRI) as any).cur || '', 'the change emptied the box, with no line').toBe('')
    writeSign(FRI, 'cur', PID.hunter); await settle()
    expect((signShown(FRI) as any).cur).toBe(PID.hunter)
    as('saber')
    expect(chgDayNew(FRI), 'the box is as Saber last knew it: only the man put on is new').toBe(1)
  })

  it('the box reads Hunter, exactly as Saber last knew it: only the man put on is new', async () => {
    as('hunter'); writeSign(FRI, 'cur', PID.hunter); await settle()
    as('saber'); expect(markSeen(weekRows())).toBe(true); await settle()
    expect(chgDayNew(FRI)).toBe(0)
    // Saber's own change and his own put-back: the box is Hunter's again, and he never saw anything else stand in it
    press({ gradd: String(FRI) }); await settle()
    press({ grdel: `${FRI}.${DAYS[FRI].ground.length - 1}` }); await settle()
    expect(cur(), 'Saber put his own change back: the box shows Hunter again').toBe(PID.hunter)
    expect(chgDayNew(FRI)).toBe(0)
    // now exactly C1's own test: Hunter changes the day (the box empties with no line), then signs again
    as('hunter'); fromCrewList(PID.ranger, freeRows()[0]!); await settle()
    expect(cur()).toBe('')
    writeSign(FRI, 'cur', PID.hunter); await settle()
    expect(cur()).toBe(PID.hunter)
    as('saber')
    expect(chgDayNew(FRI), 'the box is as Saber last knew it: only the man put on is new').toBe(1)
  })

  it('my Undo restored my signature before the unseen edit and re-signing', async () => {
    const as = (who: 'saber' | 'hunter') => {
      signInAs(who); setPage('editsched'); setBoardDay(4)
    }
    as('saber')
    const cell = document.createElement('div')
    cell.dataset.fill = 'a:4.' + DAYS[4].allhands.findIndex((r: any) => !r.who) + '.+'
    document.body.append(cell)
    const add = async () => {
      setDrag({ kind: 'roster', id: PID.ranger })
      expect(applyDrop(cell, 0, 0)).toBe(true)
      await Promise.resolve()
      expect(signShown(4).cur || '').toBe('')
    }
    writeSign(4, 'cur', PID.saber)
    await add()
    expect(globalUndo().ok).toBe(true)
    await Promise.resolve()
    expect(signShown(4).cur).toBe(PID.saber)
    expect(chgDayNew(4)).toBe(0)
    as('hunter')
    await add()
    writeSign(4, 'cur', PID.saber)
    await Promise.resolve()
    as('saber')
    expect(signShown(4).cur).toBe(PID.saber)
    expect(chgDayNew(4)).toBe(1)
  })

  it('an unseen signature, an unseen edit and its Undo: nothing (D4192)', async () => {
    as('hunter')
    writeSign(FRI, 'cur', PID.hunter); await settle()
    fromCrewList(PID.ranger, freeRows()[0]!); await settle()
    expect(cur()).toBe('')
    expect(globalUndo().ok).toBe(true); await settle()
    expect(cur()).toBe(PID.hunter)
    as('saber')
    expect(chgDayNew(FRI)).toBe(0)
  })

  it('after a Redo empties the box and a reload, the same name signed again is not new (D4192)', async () => {
    as('saber')
    writeSign(FRI, 'cur', PID.saber); await settle()
    fromCrewList(PID.ranger, freeRows()[0]!); await settle()
    expect(globalUndo().ok).toBe(true); await settle()
    expect(cur()).toBe(PID.saber)
    expect(globalRedo().ok).toBe(true); await settle()
    expect(cur()).toBe('')
    as('hunter')
    writeSign(FRI, 'cur', PID.saber); await settle()
    as('saber')
    elogLoad()
    expect(ELOG.rows.some(r => 'boxes' in r), 'no line keeps a copy of the names in the boxes: no count reads one').toBe(false)
    expect(chgDayNew(FRI)).toBe(0)
  })
})

describe('D3 D4569 — a known save keeps the input on that day in your history', () => {
  it('editing the same remark again on Tuesday keeps the known Thursday removal', async () => {
    await file('hunter')
    as('saber')
    await save({ remarks: 'Room 1' })
    expect(chgDayNew(3), 'his filing, which she never marked (D4571)').toBe(1)
    as('hunter')
    await save({ start: '2026-07-14' })
    as('saber')
    expect(chgDayNew(3)).toBe(1)
    await save({ remarks: 'Room 2' })
    expect(draftOf(row()).start).toBe('2026-07-14')
    expect(chgDayNew(3)).toBe(1)
  })

  it('shared meeting, changed away, deleted and restored', async () => {
    await file()
    const group = [PID.ranger, PID.hunter]
    const edit = async (patch: object, people: string[] = group) => {
      expect(commitInput(row(), { ...draftOf(row()), ...patch }, people)).toBe(true)
      await Promise.resolve()
    }
    await save({ remarks: 'Room 1' })
    await edit({})
    as('hunter')
    await edit({ start: '2026-07-14' })
    await edit({ remarks: 'Room 2' }, [...group, PID.saber])
    await edit({ start: thu }, [...group, PID.saber])
    const counts = () => {
      const unseen = (r: any) => r.pid === PID.hunter
      const c = dayCounts(unseen)
      return [c['2026-07-14']!.fresh, c[thu]!.fresh, weekNew(unseen)]
    }
    expect(counts()).toEqual([0, 2, 2])
    expect(removeInput(row())).toBe(true)
    await Promise.resolve()
    expect(counts()).toEqual([0, 1, 1])
    expect(globalUndo().ok).toBe(true)
    await Promise.resolve()
    expect(counts()).toEqual([0, 2, 2])
    expect(globalRedo().ok).toBe(true)
    await Promise.resolve()
    expect(counts()).toEqual([0, 1, 1])
    expect(globalUndo().ok).toBe(true)
    await Promise.resolve()
    elogLoad()
    expect(counts()).toEqual([0, 2, 2])
    as('saber')
    expect(markSeen(linesFor([thu, '2026-07-14']).flatMap(l => l.rows))).toBe(true)
    expect(weekNew()).toBe(0)
  })

  for (const start of ['2026-07-14', '2026-07-21']) {
    for (const detail of ['title', 'time', 'people']) it(detail + ' edited again on ' + start, async () => {
      await file('hunter')
      const iid = row().iid
      const edit = async (patch: object, people: string[]) => {
        const input = INPUTS.find(r => r.iid === iid)!
        expect(commitInput(input, { ...draftOf(input), ...patch }, people)).toBe(true)
        await settle()
      }
      const group = detail === 'people' ? [PID.ranger, PID.saber] : [PID.ranger]
      as('saber')
      await edit(detail === 'time' ? { sTime: '09:10' } : detail === 'title' ? { title: 'First' } : {}, group)
      as('hunter')
      await edit({ start }, group)
      as('saber')
      expect(chgDayNew(3)).toBe(1)
      await edit(detail === 'time' ? { sTime: '09:20' } : detail === 'title' ? { title: 'Second' } : {}, [PID.ranger])
      expect(chgDayNew(3)).toBe(1)
      expect(chgDayNew(1), 'on Tuesday his filing is still new to her: she never marked it (D4571)').toBe(start === '2026-07-14' ? 1 : 0)
    })
  }
})

describe('D4 D4569 — the day of your own edit is known', () => {
  const week = () => [0, 1, 2, 3, 4, 5, 6].map(d => chgDayNew(d))

  it('Hunter moves Thursday to Tuesday (unseen); Saber writes a remark on it on Tuesday', async () => {
    onBoard('saber'); const wk = await fileMeeting()
    onBoard('hunter'); await editMeeting({ start: wk[TUE]! })
    onBoard('saber')
    expect(week(), 'before his own change: it left Thursday, it came to Tuesday').toEqual([0, 1, 0, 1, 0, 0, 0])
    await editMeeting({ remarks: 'mine' })
    expect(week(), 'Tuesday: he changed it there himself. Thursday: the place their change left still counts').toEqual([0, 0, 0, 1, 0, 0, 0])
    expect(weekNew()).toBe(1)
  })
})

describe('D5 D3466 D3956 — where the meeting is filed survives a rejection', () => {
  it('the control: taken off and put back ON THE PROGRAMME reads nothing new', async () => {
    onBoard('saber'); await fileMeeting()
    expect(meeting().acc).toBe('g')
    onBoard('hunter')
    expect(unacceptInput(THU, meeting())).toBe(true); afterSchedMutate(); await settle()
    expect(acceptInput(THU, meeting(), 'g')).toBe(true); afterSchedMutate(); await settle()
    onBoard('saber')
    expect(meeting().acc).toBe('g')
    expect(chgDayNew(THU)).toBe(0)
  })
  it('taken off and put UNDER UNAVAILABLE: Thursday is not as Saber left it - "1 new"', async () => {
    onBoard('saber'); await fileMeeting()
    expect(meeting().acc, 'Saber filed it on the programme').toBe('g')
    onBoard('hunter')
    expect(unacceptInput(THU, meeting())).toBe(true); afterSchedMutate(); await settle()
    expect(acceptInput(THU, meeting(), 'u')).toBe(true); afterSchedMutate(); await settle()
    onBoard('saber')
    expect(meeting().acc, 'it now stands under Unavailable').toBe('u')
    expect(chgDayNew(THU), 'on the programme when he last knew it, under Unavailable now').toBe(1)
    expect(weekNew()).toBe(1)
  })

  it('a meeting moved from Ground to Unavailable is new', async () => {
    await file()
    expect(row().acc).toBe('g')
    as('hunter')
    const press = (dest: string) => {
      const wrap = document.createElement('div')
      wrap.innerHTML = accCtl(3, row())
      const b = wrap.querySelector<HTMLButtonElement>('[data-acc="' + dest + '"]')!
      b.onclick = routeClick
      b.click()
    }
    press('x')
    await Promise.resolve()
    expect(row().acc).toBe('r')
    as('saber')
    expect(chgDayNew(3)).toBe(1)
    as('hunter')
    press('u')
    await Promise.resolve()
    expect(row().acc).toBe('u')
    as('saber')
    expect([chgDayNew(3), weekNew()]).toEqual([1, 1])
  })

  for (const dest of ['g', 'u']) it('re-file under ' + dest + ', Undo both steps, Redo and reload', async () => {
    onBoard('saber'); await fileMeeting()
    const reject = async () => { expect(unacceptInput(THU, meeting())).toBe(true); afterSchedMutate(); await settle() }
    const accept = async (where: string) => { expect(acceptInput(THU, meeting(), where)).toBe(true); afterSchedMutate(); await settle() }
    if (dest === 'g') { await reject(); await accept('u') }
    onBoard('hunter')
    const count = () => dayCounts(r => r.pid === PID.hunter)[thu]!.fresh
    await reject(); expect(count()).toBe(1)
    await accept(dest); expect(count()).toBe(1)
    expect(globalUndo().ok).toBe(true); await settle(); expect(count()).toBe(1)
    expect(globalUndo().ok).toBe(true); await settle(); expect(count()).toBe(0)
    expect(globalRedo().ok).toBe(true); await settle()
    expect(globalRedo().ok).toBe(true); await settle()
    elogLoad()
    expect(count()).toBe(1)
    as('saber')
    expect(chgDayNew(3)).toBe(1)
  })
})

describe('D6 D3466 D469 — all rows behind a merged warning matter', () => {
  const hideMergedWarning = async () => {
    const as = (who: 'saber' | 'hunter') => {
      signInAs(who); setPage('editsched'); setBoardDay(0)
    }
    const press = (data: object) => {
      const b = document.createElement('button')
      b.className = 'mbtn'
      Object.assign(b.dataset, data)
      document.body.append(b)
      boardMbtn({ target: b } as any)
      b.remove()
    }
    as('saber')
    const i = DAYS[0].ground.length
    for (const n of [i, i + 1]) {
      press({ gradd: '0' })
      writeText('gr:0.' + n + '.prog', 'Review')
      writeSlot('g:0.' + n, 'divot')
    }
    await Promise.resolve()
    validate()
    as('hunter')
    const warnings = () => workingWarn().byDay[0].warns
    const w = warnings().find((x: any) => x.key === 'g:0.' + i)
    expect(w).toBeTruthy()
    const key = hideKey(w)
    schedWriteValue(SCHED_TYPES.warnMute, () => toggleWarnOff(key),
      { key: hideDetail(true, 0, w.msg) })
    await Promise.resolve()
    validate()
    return { as, press, i, warnings, w, key }
  }

  it('a hide still visible on a second row counts beside the first removal', async () => {
    const { as, press, i, warnings, key } = await hideMergedWarning()
    press({ grdel: '0.' + i })
    await Promise.resolve()
    validate()
    expect(DAYS[0].ground).toHaveLength(i + 1)
    expect(warnings().find((x: any) => hideKey(x) === key)?.off).toBeTruthy()
    as('saber')
    expect(chgDayNew(0)).toBe(2)
  })

  it('removing the second row, flagging again, Undo and removing the last row', async () => {
    const { as, press, i, warnings, w, key } = await hideMergedWarning()

    const count = () => dayCounts(r => r.pid === PID.hunter)['2026-07-13']!.fresh
    press({ grdel: '0.' + (i + 1) })
    await settle(); validate(); elogLoad()
    expect(count()).toBe(2)
    schedWriteValue(SCHED_TYPES.warnMute, () => toggleWarnOff(key), { key: hideDetail(false, 0, w.msg) })
    await settle(); validate()
    expect(count()).toBe(1)
    expect(globalUndo().ok).toBe(true); await settle(); validate()
    expect(count()).toBe(2)
    press({ grdel: '0.' + i })
    await settle(); validate()
    expect(warnings().some((x: any) => hideKey(x) === key)).toBe(false)
    expect(count()).toBe(2)
    expect(globalUndo().ok).toBe(true); await settle(); validate()
    expect(count()).toBe(2)
    expect(globalUndo().ok).toBe(true); await settle(); validate()
    expect(count()).toBe(1)
    as('saber')
  })
})

describe('D7 D3466 D469 — a hide needs a warning that still stands', () => {
  const MON = 0
  const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched'); setBoardDay(MON) }
  const press = (data: Record<string, string>) => {
    const b = document.createElement('button')
    b.className = 'mbtn'; Object.assign(b.dataset, data); document.body.appendChild(b)
    boardMbtn({ target: b } as any); b.remove()
  }

  it('Hunter puts a man on, hides his warning, takes the man off again - all unseen: nothing is new to Saber', async () => {
    as('hunter')
    press({ gradd: '0' })
    const i = DAYS[MON].ground.length - 1
    writeText(`gr:0.${i}.prog`, 'Review'); await settle()
    as('saber'); expect(markSeen(weekRows())).toBe(true); await settle()
    expect(chgDayNew(MON), 'Saber knows the row, with nobody on it').toBe(0)
    as('hunter')
    writeSlot(`g:0.${i}`, 'divot'); await settle(); validate()   // medically down on the demo Monday
    const warning = () => workingWarn().byDay[MON].warns.find((w: { key: string }) => w.key === `g:0.${i}`)
    const w = warning()
    expect(w).toBeTruthy()
    schedWriteValue(SCHED_TYPES.warnMute, () => toggleWarnOff(hideKey(w)), { key: hideDetail(true, MON, w.msg) })
    await settle(); validate()
    expect(warning().off).toBeTruthy()
    writeSlot(`g:0.${i}`, ''); await settle(); validate()
    expect(warning(), 'the warning is gone with the man').toBeUndefined()
    as('saber')
    expect(chgDayNew(MON), 'the row is empty as Saber left it and no warning stands: a change and its put-back he never saw').toBe(0)
  })
})

describe('D8 D3956 D3466 — a leave remark follows the live leave after a Leave War move', () => {
  it('the remark is new on Thursday only', async () => {
    as('saber')
    const tue = '2026-07-14'
    expect(setCell('bane', tue, 'LL')).toBe(true)
    const rec = getState().wars.flatMap(w => (w.recs as any).bane?.[tue] ?? [])[0]
    expect(decideRequestById('bane', tue, rec.id, 'approved')).toBe(true)
    expect(setLeaveRemarks(leaveInputAt('bane', tue), 'First')).toBe(true)
    await settle()
    moveRecords(movableRecords([{ personId: 'bane', date: tue }]), 2)
    await settle()
    expect(leaveInputAt('bane', tue)).toBeFalsy()
    expect(leaveInputAt('bane', thu)).toBeTruthy()
    as('hunter')
    expect(setLeaveRemarks(leaveInputAt('bane', thu), 'Second')).toBe(true)
    await settle()
    as('saber')
    expect(ELOG.rows.some(r => r.pl?.endsWith(':dates'))).toBe(false)
    // The war re-files the moved leave. The earlier remark belongs to its former id.
    expect(new Set(ELOG.rows.filter(r => r.pl?.startsWith('inp:')).map(r => r.iid)).size).toBe(2)
    expect([chgDayNew(1), chgDayNew(3)]).toEqual([0, 1])
  })
})
