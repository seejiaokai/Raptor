// @vitest-environment jsdom
/* A PACE TYPED STRAIGHT AFTER AN UNDO IS A STEP OF ITS OWN, AND IT ENDS REDO (his D4590, D372; [MSQ-LATER-LIST] D1, 28 Dec 26).
   Keystrokes into the pace box within two seconds are one step (tracker/app/core.js pushMarkUndo). After an Undo the newest
   step can be the pace's again, so a pace typed inside those two seconds joined it: Redo stayed lit, and pressing it put the
   old pace back over the one just typed and saved, with no word. The plan and what each case is for:
   docs/superpowers/plans/2026-12-28-tracker-pace-redo-plan.md. Written red first.

   The fault lives only inside two real seconds, so the clock every step is stamped by (`Date.now`) is held here and moved
   by hand: on a slow machine nothing would otherwise be tested. The set-up is msq-trk-follows-pick.test.tsx's: the real
   storage door over one whiteboard, both squadrons' STORED records read back whole. */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { useSyncExternalStore } from 'react'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import * as core from './app/core.js'
import * as st from './storage.js'
import SidePanel from './components/SidePanel.jsx'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'
import { todayIso } from '../state/units'
import { pageUnit, setTrkUnitProbe } from '../state/perms'
import { pickSquadron } from '../state/pick'
import { trackerUndoEngine } from '../ui/topstate'
import { UndoPair } from '../ui/topbits'
import { wireTrackerPeople } from './peoplewire'

const C: any = core
const S: any = st
const wb = new Whiteboard()
const tick = () => new Promise(r => setTimeout(r, 0))
const settle = async () => { for (let i = 0; i < 4; i++) { await C.whenUnitSettled?.(); await C.whenLoaded(); await tick() } }
const pick = async (u: string) => { await act(async () => { await pickSquadron(u); await settle() }); expect(S.storageUnit(), 'the Tracker follows the pick').toBe(u) }

/* the clock, in milliseconds, moved only by hand */
let now = 0
const DATE_A = '2027-01-15', DATE_B = '2027-02-20'

/* one squadron's stored Tracker records, whole; and with one student's pace figure set aside, to compare the rest */
const recordsOf = (unit: string): Record<string, any> =>
  Object.fromEntries(wb.keys('tracker').filter(k => k.startsWith(unit + '@')).sort().map(k => [k, wb.get('tracker', k)]))
const asObj = (v: any) => (typeof v === 'string' ? JSON.parse(v) : v)
const paceKey = (unit: string, s: string) => {
  const ks = Object.keys(recordsOf(unit)).filter(k => k.endsWith(`:${C.course}:pace:${s}`))
  expect(ks.length, 'one stored pace record for the student').toBe(1)
  return ks[0]!
}
/* (the figure as the box shows it: a pace nobody has typed yet is stored as the number 2, a typed one as its text) */
const storedPace = (s: string) => { const u = S.storageUnit(), p = asObj(recordsOf(u)[paceKey(u, s)]); return { ...p, epw: String(p.epw ?? '') } }
const allButPace = (s: string) => {
  const u = S.storageUnit(), k = paceKey(u, s), all = recordsOf(u), { epw: _epw, ...rest } = asObj(all[k])
  return { ...all, [k]: rest }
}

/* the presses, each by the door the screen uses */
const type = async (s: string, v: string) => { await C.setEpw(s, v); await settle() }
const undo = async () => { now += 50; const did = await C.doUndo(); await settle(); return did }
const redo = async () => { now += 50; const did = await C.doRedo(); await settle(); return did }

let board: HTMLElement | null = null
beforeAll(() => {
  S.setStorageMaker((u: string) => trackerTarget(wb, u), () => pageUnit('own', todayIso()))
  setTrkUnitProbe(() => S.storageUnit())
})
useMsqWorld()
beforeEach(() => { now = Date.now(); vi.spyOn(Date, 'now').mockImplementation(() => now) })
afterEach(() => cleanup())
afterAll(() => { board?.remove(); setTrkUnitProbe(null); S.setStorageMaker(null, null); S.setStorageImpl(null) })

/* 149's Tracker in view, as Saber (master admin): two students; the first at pace 2 with both end dates, the second with an
   end date and a lull period of his own; nothing to undo or redo, and the last step long past */
async function start() {
  signInAs('saber')
  if (!board) {
    board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
    wireTrackerPeople()
    await C.init(); await C.whenLoaded()
  }
  await act(async () => { await settle() })
  await pick('u149')
  if (C.sylDirty) await C.saveChangesClick()
  expect(C.roster.length, 'the premise: two students').toBeGreaterThanOrEqual(2)
  const [s, b] = C.roster.map((r: any) => r.id) as [string, string]
  for (const l of [s, b]) while ((C.lulls[l] || []).length) { const p = C.removeLull(l, 0); for (let i = 0; i < 400 && !C.dlg; i++) await tick(); C.dlgClose(true); await p }
  C.openLullPicker(b); await C.lullDayClick('2026-11-02'); await C.lullDayClick('2026-11-06')
  await C.setTarget(b, DATE_A); await C.setEpw(b, '2')
  C.setActive(s)
  await C.setTarget(s, DATE_A); await C.setTarget2(s, DATE_B); await C.setEpw(s, '2')
  /* a first mark notes the event last worked on, and a first chart edit stores the chart's layout: neither is a change an
     Undo takes back, so both are done once here and the records compared below hold them from the start */
  C.openPop(ungraded(s), { clientX: 5, clientY: 5 }); await C.popGrade('dco'); await C.doUndo()
  C.setFont(C.currentFont() + 1); await C.doUndo(); if (C.sylDirty) await C.saveChangesClick()
  await C.loadCourse(C.course); await settle()                       /* a chart opened again starts with empty lists */
  if (C.active !== s) C.setActive(s)
  expect([C.canUndo(), C.canRedo()], 'the premise: nothing to undo or redo').toEqual([false, false])
  expect(storedPace(s)).toMatchObject({ epw: '2', target: DATE_A, target2: DATE_B })
  now += 60_000
  return { s, b }
}
const ungraded = (s: string) => C.SYL.find((e: any) => !C.gradeOf(s, e.id) && !C.failOf(s, e.id)).id as string

/* everything a person can have undone since the 3.1, so that it waits in Redo when he types again; `undos` presses took it back */
const WAITING: [string, (s: string, b: string) => Promise<void>, number][] = [
  ['an end date taken off', async s => { await C.setTarget(s, '') }, 1],
  ['a mark', async s => { C.openPop(ungraded(s), { clientX: 5, clientY: 5 }); await C.popGrade('dco') }, 1],
  ['a lull period', async s => { C.openLullPicker(s); await C.lullDayClick('2026-10-05'); await C.lullDayClick('2026-10-09') }, 1],
  ['"Copy to…" with this student ticked', async (s, b) => { C.openLullCopy(b); C.toggleLullCopy(s, true); await C.applyLullCopy() }, 1],
  ['a chart edit', async () => { C.setFont(C.currentFont() + 1) }, 1],
  ['another student’s end date', async (_s, b) => { C.setActive(b); await C.setTarget(b, '') }, 1],
  ['another student’s pace', async (_s, b) => { C.setActive(b); await C.setEpw(b, '4') }, 1],
  ['two steps, both end dates', async s => { await C.setTarget(s, ''); now += 50; await C.setTarget2(s, '') }, 2],
]

/* he has typed 3.1, changed something else and undone that; now 3.2 is typed `gap` ms after the 3.1. Every reading a person
   has: Redo ends, pressing it changes nothing stored, then two Undos and two Redos walk 3.2, 3.1, 2 and back */
async function newPaceEndsRedo(s: string, typedAt: number, gap: number) {
  expect(C.canRedo(), 'the premise: Redo is lit').toBe(true)
  expect(storedPace(s).epw, 'the premise: the 3.1 is saved').toBe('3.1')
  const rest = allButPace(s)
  expect(now - typedAt, 'the premise: not yet the time of the second typing').toBeLessThanOrEqual(gap)
  now = typedAt + gap
  await type(s, '3.2')
  /* (soft: a failure here still goes on, to show what a lit Redo then takes) */
  expect.soft(C.canRedo(), 'the new pace ends Redo').toBe(false)
  expect.soft(await redo(),'a press on Redo does nothing').toBe(false)
  expect(storedPace(s).epw, 'the pace just typed stands').toBe('3.2')
  expect(allButPace(s), 'and so does all else: the dates, the marks, the lulls, the chart, the other student').toEqual(rest)
  for (const [press, v] of [[undo, '3.1'], [undo, '2'], [redo, '3.1'], [redo, '3.2']] as const) {
    expect(await press()).toBe(true)
    expect(storedPace(s).epw).toBe(v)
    expect(allButPace(s), `at ${v}, nothing else moved`).toEqual(rest)
  }
  expect([C.canUndo(), C.canRedo()]).toEqual([true, false])
}

describe('D4590, D372 — a pace typed within two seconds of the last, while something waits in Redo, is a step of its own and ends Redo', () => {
  it.each(WAITING)('waiting in Redo: %s', async (_what, change, undos) => {
    const { s, b } = await start()
    const typedAt = now
    await type(s, '3.1')
    const before = allButPace(s)
    now += 50
    await change(s, b); await settle()
    expect(C.undoWhat(), 'the premise: a step made on top of the 3.1').not.toBe('the pace for ' + C.nameOf(s))
    for (let i = 0; i < undos; i++) expect(await undo(), 'the premise: it is undone').toBe(true)
    expect(allButPace(s), 'the premise: all is back as it was').toEqual(before)
    if (C.active !== s) C.setActive(s)
    await newPaceEndsRedo(s, typedAt, 1500)
  })

  it('at the very edge of the two seconds: 1,999 ms after the last keystroke', async () => {
    const { s } = await start()
    const typedAt = now
    await type(s, '3.1'); now += 50
    await C.setTarget(s, ''); await undo()
    await newPaceEndsRedo(s, typedAt, 1999)
  })

  it('picked another squadron and back: its Redo is back, and the new pace ends it', async () => {
    const { s } = await start()
    await pick('u142'); await pick('u149')                           /* both squadrons loaded once already */
    if (C.active !== s) C.setActive(s)
    now += 60_000
    const typedAt = now
    await type(s, '3.1'); now += 50
    await C.setTarget(s, ''); await undo()
    const was142 = recordsOf('u142')
    now += 200; await pick('u142')
    expect(C.canRedo(), '149’s Redo is not 142’s').toBe(false)
    now += 200; await pick('u149')
    expect(C.active, 'the same student').toBe(s)
    await newPaceEndsRedo(s, typedAt, 1500)
    expect(recordsOf('u142'), 'nothing of 142’s moved').toEqual(was142)
  })

  it('the keystrokes after it join it: 3.2, then 3.25, are one step', async () => {
    const { s } = await start()
    await type(s, '3.1'); now += 50
    await C.setTarget(s, ''); await undo()
    now += 500; await type(s, '3.2')
    now += 500; await type(s, '3.25')
    expect([storedPace(s).epw, C.canRedo()]).toEqual(['3.25', false])
    await undo()
    expect(storedPace(s), 'one Undo takes both back').toMatchObject({ epw: '3.1', target: DATE_A })
    await undo()
    expect(storedPace(s)).toMatchObject({ epw: '2', target: DATE_A })
  })

  it('on the page: 3.1 in the pace box, End date A’s ✕, Undo, 3.2: Redo goes grey and a press on it changes nothing', async () => {
    const { s } = await start()
    const Page = () => { useSyncExternalStore(C.subscribe, C.getVersion); return <><UndoPair eng={trackerUndoEngine()} ids={['trUndoBtn', 'trRedoBtn']} /><SidePanel zoom={1} /></> }
    const { container } = render(<Page />)
    const el = <T extends HTMLElement>(q: string) => { const e = container.querySelector<T>(q); expect(e, q).toBeTruthy(); return e! }
    const box = () => el<HTMLInputElement>('#epwIn'), press = async (e: HTMLElement) => { await act(async () => { fireEvent.click(e); await settle() }) }
    const into = async (v: string) => { await act(async () => { fireEvent.change(box(), { target: { value: v } }); await settle() }) }
    const dateA = () => el('#targetIn').closest('.trdatebox') as HTMLElement
    await into('3.1')
    now += 450
    await press(dateA().querySelector<HTMLElement>('.trdate-x')!)
    expect(storedPace(s).target || '', 'the premise: the date is off').toBe('')
    now += 450
    await press(el('#trUndoBtn'))
    expect(storedPace(s).target, 'the premise: the date is back').toBe(DATE_A)
    expect(el<HTMLButtonElement>('#trRedoBtn').disabled, 'the premise: Redo is lit').toBe(false)
    now += 450
    await into('3.2')
    expect.soft(el<HTMLButtonElement>('#trRedoBtn').disabled, 'Redo is grey').toBe(true)
    await press(el('#trRedoBtn'))
    expect(box().value).toBe('3.2')
    expect(storedPace(s)).toMatchObject({ epw: '3.2', target: DATE_A })
    await press(el('#trUndoBtn'))
    expect(box().value, 'Undo gives the 3.1 back').toBe('3.1')
    expect(storedPace(s)).toMatchObject({ epw: '3.1', target: DATE_A })
  })
})

describe('D372 — what stays as it was', () => {
  it('nothing undone: 3 then 3.1 within two seconds (1,999 ms) is one step; at two seconds, two', async () => {
    const { s } = await start()
    await type(s, '3'); now += 1999; await type(s, '3.1')
    await undo()
    expect([storedPace(s).epw, C.canUndo()], 'one step').toEqual(['2', false])
    await C.loadCourse(C.course); await settle(); now += 60_000
    await type(s, '3'); now += 2000; await type(s, '3.1')
    await undo(); expect(storedPace(s).epw, 'two steps').toBe('3')
    await undo(); expect(storedPace(s).epw).toBe('2')
  })

  it('the same pace given again while something waits in Redo changes nothing: Redo stays lit', async () => {
    const { s } = await start()
    await type(s, '3.1'); now += 50
    await C.setTarget(s, ''); await undo()
    now += 500; await type(s, '3.1')
    expect(C.canRedo()).toBe(true)
    await redo()
    expect(storedPace(s).target || '', 'and Redo still does its step').toBe('')
    expect(storedPace(s).epw).toBe('3.1')
  })

  it('a pace typed straight after a Redo is a step of its own', async () => {
    const { s } = await start()
    await type(s, '3.1'); now += 50
    await undo(); await redo()
    expect(C.canRedo(), 'the premise: nothing waits').toBe(false)
    now += 500; await type(s, '3.2')
    await undo(); expect(storedPace(s).epw).toBe('3.1')
    await undo(); expect(storedPace(s).epw).toBe('2')
  })
})
