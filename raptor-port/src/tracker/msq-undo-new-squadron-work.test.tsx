// @vitest-environment jsdom
/* READ 16, SEAT C (chat 596): "+ New squadron" 151 and the work on its real Tracker (his D4249). The set-up is tracker/undo-grey-words.test.tsx's. */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { act } from '@testing-library/react'
import { ACCT, on, signInAs, withThird } from '../test-support/msq-world'
import * as core from './app/core.js'
import * as st from './storage.js'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'
import { addUnit, todayIso, unitById } from '../state/units'
import { pageUnit, setTrkUnitProbe } from '../state/perms'
import { pickSquadron } from '../state/pick'
import { globalUndo, undoState } from '../undo'
import { wireTrackerPeople } from './peoplewire'
import { trackerWaitsOn } from './undo-bridge.js'

const C: any = core
const S: any = st
const wb = new Whiteboard()
const tick = () => new Promise(r => setTimeout(r, 0))
const settle = async () => { for (let i = 0; i < 4; i++) { await C.whenUnitSettled?.(); await C.whenLoaded(); await tick() } }
let clock = 0
const later = () => on(15, 10, ++clock)
const pick = async (u: string) => { later(); await act(async () => { await pickSquadron(u); await settle() }); expect(S.storageUnit(), 'the Tracker follows the pick').toBe(u) }
const student = async () => { const p = C.addStudent(); for (let i = 0; i < 400 && !C.dlg; i++) await tick(); C.dlgClose('GREY STU'); await p; await C.whenLoaded() }
const gone = async (id: string) => { const p = C.removeStudent(id); for (let i = 0; i < 400 && !C.dlg; i++) await tick(); if (C.dlg) C.dlgClose(true); await p; await C.whenLoaded() }
/* a mark for the student picked: never adds one by itself, so what is on 151 is what the test put there */
const mark = async (n: number) => {
  later(); expect(C.active, 'the premise: a student is picked').toBeTruthy()
  const ev = C.SYL[n].id, g = C.gradeOf(C.active, ev) === 'dco' ? 'marg' : 'dco'
  C.openPop(ev, { clientX: 5, clientY: 5 }); await C.popGrade(g); await C.whenLoaded()
  expect(C.canUndo(), 'the premise: a step made').toBe(true)
}
const kept = async () => { if (C.sylDirty) await C.saveChangesClick(); await C.whenLoaded() }
const chartEdit = async () => { C.setFont(10); await kept() }
const taken = async () => { expect(C.canUndo(), 'the premise: a chart step').toBe(true); later(); await C.doUndo(); await kept(); expect(C.canUndo()).toBe(false) }

let board: HTMLElement | null = null
beforeAll(() => {
  S.setStorageMaker((u: string) => trackerTarget(wb, u), () => pageUnit('own', todayIso()))
  setTrkUnitProbe(() => S.storageUnit())
})
withThird()
afterAll(() => { board?.remove(); setTrkUnitProbe(null); S.setStorageMaker(null, null); S.setStorageImpl(null) })
const start = async () => {
  signInAs('saber')
  if (!board) {
    board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
    wireTrackerPeople()
    await C.init(); await C.whenLoaded()
  }
  await act(async () => { await settle() })
  expect(S.storageUnit()).toBe('u142')
}
beforeEach(() => { clock = 0 })
const said = () => { const r: any = globalUndo(); return r.ok ? 'goes' : String(r.reason) }
const fresh = async () => { await start(); later(); const r: any = addUnit('151', 'p1', ACCT.kestrel); expect(r.ok, JSON.stringify(r)).toBe(true); return String(r.id) }
const TRK = 'Undo your changes on 151’s Tracker first.'
const STAYS = expect.stringMatching(/can’t be undone/)

describe('T: 151 is never undone in silence while its Tracker holds work (point 4, his D4249)', () => {
  it('T1: a student added there, then a mark made for him and undone on its Tracker: the student is still there, so 151 stays', async () => {
    const u = await fresh(); await pick(u); later(); await student(); await mark(1); await pick('u142')
    expect([said(), !!unitById(u)], 'the mark first').toEqual([TRK, true])
    await pick(u); later(); await C.doUndo(); expect([C.canUndo(), trackerWaitsOn(u)]).toEqual([false, false]); await pick('u142')
    expect([said(), !!unitById(u)], 'the student is left').toEqual([STAYS, true])
  })
  it('T3: a chart saved there, then two more edits, each undone: the saved chart is still work, so 151 stays', async () => {
    const u = await fresh(); await pick(u); later(); await chartEdit(); later(); C.setFont(12); await taken(); later(); C.setFont(13); await taken()
    expect([C.currentFont(), trackerWaitsOn(u)]).toEqual([10, false])
    await pick('u142'); expect([said(), !!unitById(u)]).toEqual([STAYS, true])
  })
  it('T4: a chart saved there, then a student added and a mark made and undone: 151 stays', async () => {
    const u = await fresh(); await pick(u); later(); await chartEdit(); later(); await student(); await mark(1); later(); await C.doUndo()
    expect([C.canUndo(), trackerWaitsOn(u)]).toEqual([false, false]); await pick('u142')
    expect([said(), !!unitById(u)]).toEqual([STAYS, true])
  })
  it('T5: a student added, the refusal said once, then a mark made: the Tracker first; that undone: 151 still stays', async () => {
    const u = await fresh(); await pick(u); later(); await student(); await pick('u142')
    expect([said(), !!unitById(u)]).toEqual([STAYS, true])
    await pick(u); await mark(1); await pick('u142'); expect([said(), !!unitById(u)]).toEqual([TRK, true])
    await pick(u); later(); await C.doUndo(); await pick('u142'); expect([said(), !!unitById(u)]).toEqual([STAYS, true])
  })
})

describe('T: once 151 is empty again its grey Undo points him back to 142 (his D4249, D4248)', () => {
  it('T6 control: a student added and taken off, Undo never pressed on 142 meanwhile', async () => {
    const u = await fresh(); await pick(u); later(); await student(); later(); await gone(C.active)
    expect(undoState().undoWhy).toBe('Pick 142 to undo your last change there.')
  })
  it('T7: the same after the refusal was said once on 142', async () => {
    const u = await fresh(); await pick(u); later(); await student(); const s = C.active; await pick('u142')
    expect([said(), !!unitById(u)]).toEqual([STAYS, true])
    await pick(u); later(); await gone(s)
    expect(undoState().undoWhy).toBe('Pick 142 to undo your last change there.')
  })
})
