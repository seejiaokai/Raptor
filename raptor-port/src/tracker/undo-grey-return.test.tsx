// @vitest-environment jsdom
/* "PICK 142 TO UNDO YOUR LAST CHANGE THERE." IS TRUE ON THE TRACKER TOO (his D2593, D4248). A squadron's steps are given back only on the course and
   chart they were made on (tracker/app/core.js giveBackHist), so the pick back must open those: pressed in the whole app, on a course and a chart that
   are not the first ones, from the Tracker and with another page on screen meanwhile. */
import { addFromRoster } from '../test-support/trk-pick-student'
import { afterEach, expect, it, vi } from 'vitest'
import { act } from '@testing-library/react'
import { $, C, app, doing, goTracker, guardTeardown, press, settle, topPick } from '../test-support/msq-guard-testkit'
import { withThird } from '../test-support/msq-world'
import { setPage } from '../state/view'
import { storageUnit } from './storage.js'

withThird()
afterEach(guardTeardown)

const until = (f: () => unknown) => vi.waitFor(() => expect(f()).toBeTruthy(), { timeout: 10000, interval: 5 })
const quiet = async () => { await act(async () => { for (let i = 0; i < 4; i++) { await C.whenUnitSettled(); await C.whenLoaded(); await new Promise(r => setTimeout(r, 0)) } }); await settle() }
const answer = async (job: () => Promise<unknown>, words: string) => { await act(async () => { const p = job(); await until(() => C.dlg); C.dlgClose(words); await p; await C.whenLoaded() }) }
const pick = async (u: string) => { await topPick(u); await quiet(); expect(storageUnit()).toBe(u) }
let n = 0

it.each([['the Tracker', 'tracker'], ['the Quals page', 'quals']] as const)('a ball marked on the second course and another chart, 149 picked and 142 again from %s: Undo is lit and takes the mark', async (_, page) => {
  await app('saber'); await goTracker(); await quiet()
  const mine = C.course
  await answer(() => C.addCourse(), 'GREYCRS' + ++n)
  await act(async () => { await C.switchCourse(mine); await C.switchSyllabus(C.orderedSylIds().find((s: string) => s !== C.orderedSylIds()[0] && s !== C.curSylId())) })
  await quiet()
  if (!C.active) await addFromRoster(C, 'GREY STU' + n)
  const at = () => [C.course, C.curSylId(), C.active], place = at()
  expect([C.COURSES[0].id === place[0], C.orderedSylIds()[0] === place[1], !!place[2]], 'the premise: neither is the first, and a student is up').toEqual([false, false, true])
  const ev = C.SYL[1].id, was = C.gradeOf(place[2], ev)
  await act(async () => { C.openPop(ev, { clientX: 5, clientY: 5 }); await C.popGrade(was === 'dco' ? 'marg' : 'dco') }); await quiet()
  expect(C.gradeOf(place[2], ev)).not.toBe(was)

  await doing(() => setPage(page)); await pick('u149')
  if (page === 'tracker') expect([($('#trUndoBtn') as HTMLButtonElement).disabled, $('#trUndoBtn')!.title]).toEqual([true, 'Pick 142 to undo your last change there.'])
  await pick('u142'); await goTracker(); await quiet()
  expect([at(), ($('#trUndoBtn') as HTMLButtonElement).disabled], 'where he was, Undo lit').toEqual([place, false])
  await press($('#trUndoBtn'), 'Undo'); await quiet()
  expect(C.gradeOf(place[2], ev), 'the mark taken back').toBe(was)
}, 60_000)
