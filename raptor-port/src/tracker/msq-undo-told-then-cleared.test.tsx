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
import { accountByName, addAccount, linkablePeople, sessionFor, signIn } from '../state/accounts'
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
import { seen } from '../test-support/undo-access-kit'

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


const said = () => { const r: any = globalUndo(); return r.ok ? 'goes' : String(r.reason) }
describe('a refusal kept on another squadron is asked again before it is repeated', () => {
  it('a sign-in given on 142, 151 added with it on 149, a student there and the refusal said, the student taken off: 149’s goes after all; 142’s was ended by 149’s (D4590) and stays so', async () => {
    await start('saber'); later(); expect(addAccount('newman', linkablePeople()[0]!, 'admin')).toBeNull(); const a = accountByName('newman')!.id
    await pick('u149'); later(); const r: any = addUnit('151', 'p1', a); expect(r.ok, JSON.stringify(r)).toBe(true); const u = String(r.id)
    await pick(u); later(); await student(); const s = C.active; await pick('u149'); expect(said()).toMatch(/can’t be undone/)
    await pick(u); later(); await gone(s); await pick('u142')
    const first = said(), second = said(); await pick('u149'); const there = said(); await pick('u142'); const last = said()
    const got = [seen(first), seen(second), there, seen(last), String(!unitById(u))].join(' | '); if (got !== 'ENDED | ENDED | goes | ENDED | true') throw new Error(`SEEN ${got}`)
  })
})
void [ACCT, PID, third, todayIso, setGrant, UndoPair, render, cleanup, HOOKS, trackerWaitsOn, SESSION, setSession, sessionFor, signIn, switchRoleView, notify, none, on149, says, grade, chartEdit, kept]
