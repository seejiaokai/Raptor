// @vitest-environment jsdom
/* THE TRACKER'S GREY ARROW SAYS WHERE ITS STEPS WAIT (his D2593, D4248, D4252), in the words of the app's one Undo (undo/timeline.ts pickHint).
   Each squadron's Tracker steps are put aside at a pick and given back when it is picked again (tracker/app/core.js parkedHist); the arrow said only
   "Nothing to undo" meanwhile. The set-up is msq-trk-follows-pick.test.tsx's, with the third squadron: the real door, one whiteboard. */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { ACCT, PID, on, signInAs, third, withThird } from '../test-support/msq-world'
import * as core from './app/core.js'
import * as st from './storage.js'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'
import { sessionFor, signIn } from '../state/accounts'
import { SESSION, setSession } from '../state/auth'
import { addUnit, setGrant, todayIso, unitById } from '../state/units'
import { pageUnit, setTrkUnitProbe } from '../state/perms'
import { notify, switchRoleView } from '../state/store'
import { pickSquadron } from '../state/pick'
import { HOOKS } from '../engine/hooks'
import { globalUndo } from '../undo'
import { trackerUndoEngine } from '../ui/topstate'
import { UndoPair } from '../ui/topbits'
import { wireTrackerPeople } from './peoplewire'
import { trackerWaitsOn } from './undo-bridge.js'

const C: any = core
const S: any = st
const wb = new Whiteboard()
const tick = () => new Promise(r => setTimeout(r, 0))
const settle = async () => { for (let i = 0; i < 4; i++) { await C.whenUnitSettled?.(); await C.whenLoaded(); await tick() } }
let clock = 0
/* every press a minute after the last (the world's clock stands still) */
const later = () => on(15, 10, ++clock)
const pick = async (u: string) => { later(); await act(async () => { await pickSquadron(u); await settle() }); expect(S.storageUnit(), 'the Tracker follows the pick').toBe(u) }
const student = async () => { const p = C.addStudent(); for (let i = 0; i < 400 && !C.dlg; i++) await tick(); C.dlgClose('GREY STU'); await p; await C.whenLoaded() }
const gone = async (id: string) => { const p = C.removeStudent(id); for (let i = 0; i < 400 && !C.dlg; i++) await tick(); if (C.dlg) C.dlgClose(true); await p; await C.whenLoaded() }
/* a squadron newly made has a course and no students: one is added */
const grade = async (n: number) => {
  later()
  if (!C.active) await student()
  const ev = C.SYL[n].id, g = C.gradeOf(C.active, ev) === 'dco' ? 'marg' : 'dco'
  C.openPop(ev, { clientX: 5, clientY: 5 }); await C.popGrade(g); await C.whenLoaded()
  expect(C.canUndo(), 'the premise: a step made').toBe(true)
}
/* a chart step, saved, so that no pick asks about it */
const kept = async () => { if (C.sylDirty) await C.saveChangesClick(); await C.whenLoaded() }
const chartEdit = async () => { C.setFont(10); await kept() }
const says = () => { const e = trackerUndoEngine(); return [e.canUndo ? 'lit' : e.undoTitle, e.canRedo ? 'lit' : e.redoTitle] }
const on149 = 'Pick 149 to undo your last change there.', on142 = 'Pick 142 to undo your last change there.'
const none = ['Nothing to undo.', 'Nothing to redo.']

let board: HTMLElement | null = null
beforeAll(() => {
  S.setStorageMaker((u: string) => trackerTarget(wb, u), () => pageUnit('own', todayIso()))
  setTrkUnitProbe(() => S.storageUnit())
})
withThird()
afterAll(() => { board?.remove(); setTrkUnitProbe(null); S.setStorageMaker(null, null); S.setStorageImpl(null) })
const start = async (who: 'saber' | 'hunter') => {
  signInAs(who)
  if (!board) {
    expect(trackerWaitsOn('u142'), 'before the Tracker has loaded').toBe(false)
    board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
    wireTrackerPeople()
    await C.init(); await C.whenLoaded()
  }
  await act(async () => { await settle() })
  expect([S.storageUnit(), says()], 'on 142\'s Tracker, nothing done yet').toEqual(['u142', none])
}
beforeEach(() => { clock = 0 })

describe('the Tracker\'s grey arrow', () => {
  it.each(['saber', 'hunter'] as const)('%s grades on 142, picks 149: Undo names 142, and there it is lit; so with its Redo', async who => {
    await start(who); await grade(1)
    expect(says()).toEqual(['lit', none[1]])
    await pick('u149')
    expect(says()).toEqual([on142, none[1]])
    await pick('u142')
    expect(says()[0]).toBe('lit')
    await C.doUndo()
    expect(says()).toEqual([none[0], 'lit'])
    await pick('u149')
    expect(says()).toEqual([none[0], 'Pick 142 to redo what you undid there.'])
  })
  it('of two squadrons, the last one he changed, not the last one he looked at', async () => {
    await start('saber'); await grade(1)
    await pick('u149'); await grade(2)
    await pick('u142'); await pick(third.u150)
    expect(says()[0]).toBe(on149)
    await pick('u149'); await C.doUndo(); await pick(third.u150)
    expect(says()).toEqual([on142, 'Pick 149 to redo what you undid there.'])
  })
  it('a chart put back to its first layout counts as a change like any mark', async () => {
    await start('saber'); await grade(1)
    await pick('u149'); later()
    const p = C.resetLayoutClick(); for (let i = 0; i < 400 && !C.dlg; i++) await tick(); C.dlgClose(true); await p; await C.whenLoaded()
    expect([C.canUndo(), C.sylDirty], 'the premise: a step, and nothing left unsaved to ask about').toEqual([true, false])
    await pick(third.u150)
    expect(says()[0]).toBe(on149)
    await pick('u149'); await C.doUndo(); if (C.sylDirty) await C.saveChangesClick(); await pick(third.u150)
    expect(says()[0]).toBe(on142)
  })
  it('in the member view he can take nothing there: "Nothing to undo."; back in the admin view it is named', async () => {
    await start('hunter'); await pick('u149'); await grade(1); await pick('u142')
    expect(says()[0]).toBe(on149)
    await act(async () => { switchRoleView(); notify(); await settle() })
    expect(says()).toEqual(none)
    await act(async () => { switchRoleView(); notify(); await settle() })
    expect(says()[0]).toBe(on149)
  })
  it('his Plan of 149 lowered to View: he can no longer pick it to change', async () => {
    await start('hunter'); await pick('u149'); await grade(1); await pick('u142')
    expect(says()[0]).toBe(on149)
    const mine = SESSION
    setSession(sessionFor(signIn('ad', 'a')))
    expect(setGrant(ACCT.hunter, 'u149', 'view', PID.hunter)).toMatchObject({ ok: true })
    setSession(mine)
    expect(says()).toEqual(none)
  })
  it('the next person to sign in is told of none of it', async () => {
    await start('saber'); await pick('u149'); await grade(1); await pick('u142')
    expect(says()[0]).toBe(on149)
    signInAs('hunter'); await act(async () => { await settle() })
    expect(says()).toEqual(none)
  })
  it('on a phone the tap says it, as the app\'s own pair does (D4252)', async () => {
    await start('saber'); await grade(1); await pick('u149')
    const wasMatch = window.matchMedia, wasToast = HOOKS.toast, said: unknown[][] = []
    ;(window as any).matchMedia = (q: string) => ({ matches: q === '(hover: none)', media: q, addEventListener() {}, removeEventListener() {} })
    HOOKS.toast = (m: any, k?: any) => { said.push([m, k]) }
    try {
      const page = render(<UndoPair eng={trackerUndoEngine()} ids={['trUndoBtn', 'trRedoBtn']} />)
      await act(async () => { (page.container.querySelector('#trUndoBtn') as HTMLElement).click(); (page.container.querySelector('#trRedoBtn') as HTMLElement).click() })
      expect(said).toEqual([[on142, 'warn'], [none[1], 'warn']])
    } finally { window.matchMedia = wasMatch; HOOKS.toast = wasToast; cleanup() }
  })
})

describe('does a squadron still hold Tracker work he can undo (undo-bridge.js trackerWaitsOn, for D4249)', () => {
  it('while it is on screen and while it waits; no longer once it is undone, nor for a squadron never touched', async () => {
    await start('saber')
    const held = () => ['u142', 'u149', third.u150].map(u => trackerWaitsOn(u))
    expect(held()).toEqual([false, false, false])
    await pick('u149'); await grade(1)
    expect(held(), 'on screen').toEqual([false, true, false])
    await pick('u142')
    expect(held(), 'waiting').toEqual([false, true, false])
    await pick('u149'); await C.doUndo()
    expect(held(), 'undone').toEqual([false, false, false])
    await pick('u142')
    expect(held(), 'undone, and only its Redo waits').toEqual([false, false, false])
  })
})

/* the real Tracker's saves enter the one Undo's list too, as steps it never takes: they must not speak before the Tracker's own answer (the words' read, 25 Dec 26) */
describe('"+ New squadron" with a real change on its Tracker (his D4249)', () => {
  const said = () => { const r: any = globalUndo(); return r.ok ? 'goes' : String(r.reason) }
  const fresh = async (first = () => {}) => {
    await start('saber'); later(); first(); later(); const r: any = addUnit('151', 'p1', ACCT.kestrel); expect(r.ok, JSON.stringify(r)).toBe(true)
    return String(r.id)
  }
  it('only looked at: 151 goes', async () => {
    const u = await fresh(); await pick(u); await pick('u142')
    expect([said(), !!unitById(u)]).toEqual(['goes', false])
  })
  it('a mark made there: Undo on 142 sends him to 151; undone there, 151 goes', async () => {
    const u = await fresh(); await pick(u); await grade(1); await pick('u142')
    expect([said(), said(), !!unitById(u)]).toEqual(['Undo your changes on 151’s Tracker first.', 'Undo your changes on 151’s Tracker first.', true])
    await pick(u); later(); await C.doUndo(); expect(C.canUndo()).toBe(false); await pick('u142')
    expect([said(), !!unitById(u)]).toEqual(['goes', false])
  })
  it('its chart changed, and that undone on the Tracker (and saved, where it asks): 151 goes', async () => {
    const u = await fresh(); await pick(u); later(); const p = C.resetLayoutClick(); for (let i = 0; i < 400 && !C.dlg; i++) await tick(); if (C.dlg) C.dlgClose(true); await p; await C.whenLoaded()
    expect(C.canUndo(), 'the premise: a chart step').toBe(true); await pick('u142'); expect(said()).toBe('Undo your changes on 151’s Tracker first.')
    await pick(u); later(); await C.doUndo(); await kept(); expect(C.canUndo()).toBe(false); await pick('u142')
    expect([said(), !!unitById(u)]).toEqual(['goes', false])
  })
  const taken = async () => { expect(C.canUndo(), 'the premise: a chart step').toBe(true); later(); await C.doUndo(); await kept(); expect(C.canUndo()).toBe(false) }
  it('a chart saved there, then one more edit undone: the saved chart is still work, so 151 stays', async () => {
    const u = await fresh(); await pick(u); later(); await chartEdit(); later(); C.setFont(12); await taken(); expect([C.currentFont(), trackerWaitsOn(u)]).toEqual([10, false])
    await pick('u142'); expect([said(), !!unitById(u)]).toEqual([expect.stringMatching(/can’t be undone/), true])
  })
  it('a chart saved there, then one edited and undone on 142’s own Tracker, its records under the same names: 151 stays', async () => {
    const u = await fresh(); await pick(u); later(); await chartEdit(); await pick('u142'); later(); C.setFont(12); await taken()
    expect([said(), !!unitById(u)]).toEqual([expect.stringMatching(/can’t be undone/), true])
  })
  it('nothing left on its chart, then a chart saved on 142’s own Tracker: 151 goes', async () => {
    const u = await fresh(); await pick(u); later(); const p = C.resetLayoutClick(); for (let i = 0; i < 400 && !C.dlg; i++) await tick(); if (C.dlg) C.dlgClose(true); await p; await C.whenLoaded()
    await taken(); await pick('u142'); later(); C.setFont(11); await kept()
    expect([said(), !!unitById(u)]).toEqual(['goes', false])
  })
  it('a student added there, the refusal said once, then the student taken off: 151 is empty again, so it goes (D4249)', async () => {
    const u = await fresh(); await pick(u); later(); await student(); const s = C.active; await pick('u142')
    expect([said(), !!unitById(u)]).toEqual([expect.stringMatching(/can’t be undone/), true])
    await pick(u); later(); await gone(s); await pick('u142'); expect([said(), !!unitById(u)]).toEqual(['goes', false])
  })
  it('a student added there and taken off again: 151 goes', async () => {
    const u = await fresh(); await pick(u); later(); await student(); later(); await gone(C.active); await pick('u142')
    expect([said(), !!unitById(u)]).toEqual(['goes', false])
  })
  it.each([['a student added', student], ['a chart saved', chartEdit]] as const)('%s there, which no Undo takes back: said once, 151 stays, and the step before it is reached', async (_n, act151) => {
    const u = await fresh(() => { const w: any = setGrant(ACCT.osprey, 'u142', 'view', PID.osprey); expect(w.ok, JSON.stringify(w)).toBe(true) }); await pick(u); later(); await act151(); await pick('u142')
    expect([said(), !!unitById(u)]).toEqual([expect.stringMatching(/^A later change touches the same thing and can’t be undone[.] Press Undo again for your older change: /), true])
    expect([said(), !!unitById(u)]).toEqual(['goes', true])
  })
})
