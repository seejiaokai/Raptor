// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { deletePerson } from '../state/person-delete'
import { wireRows } from '../state/persist'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'
import { wireTrackerPeople } from '../tracker/peoplewire'
import { getGonePeople } from '../tracker/people.js'
import { setStorageImpl } from '../tracker/storage.js'
import * as core from '../tracker/app/core.js'

useMsqWorld()
const tracker: any = core
afterEach(() => {
  document.getElementById('board')?.remove()
  setStorageImpl(null)
})

it('D299, D981 — a restored course keeps only the finished student immediately and on restart', async () => {
  signInAs('saber')
  const wb = new Whiteboard()
  wireRows(wb)
  setStorageImpl(trackerTarget(wb))
  document.body.appendChild(document.createElement('div')).id = 'board'
  wireTrackerPeople()
  await tracker.init()
  await tracker.whenLoaded()

  async function answer(action: Promise<unknown>, choice: unknown) {
    await vi.waitFor(() => expect(tracker.dlg).toBeTruthy())
    tracker.dlgClose(choice)
    await action
    await tracker.whenLoaded()
  }
  const first = tracker.course
  await answer(tracker.addCourse(), 'SECOND')
  const course = tracker.course
  expect(course).not.toBe(first)
  const syllabus = tracker.curSylId()
  const students = () => tracker.roster.map((r: { pid: string }) => r.pid).sort()
  const finished = PID.hunter
  const unfinished = PID.ranger
  await answer(tracker.addStudent(), { pick: finished })
  await answer(tracker.addStudent(), { pick: unfinished })
  expect(students()).toEqual([finished, unfinished].sort())

  // As in the Tracker batch tests, seed the stored marks for the whole syllabus.
  const events: { id: string }[] = tracker.SYL
  expect(events.length).toBeGreaterThan(1)
  const complete = Object.fromEntries(events.map((e, i) => [e.id, { g: i ? 'dco' : 'na', f: 0 }]))
  const partial = { ...complete }
  delete partial[events[0]!.id]
  for (const { pid, id } of tracker.roster) {
    const marks = pid === finished ? complete : partial
    tracker.marks[id] = marks
    await tracker.storeRecordForTests(`v3:${course}:${syllabus}:m:${id}`, JSON.stringify(marks))
  }
  const finishedId = tracker.roster.find((r: { pid: string }) => r.pid === finished).id
  await answer(tracker.delCourse(), true)
  expect(tracker.deletedCourses()).toContainEqual(expect.objectContaining({ id: course }))
  expect(tracker.course).not.toBe(course)
  for (const pid of [unfinished, finished]) {
    expect(deletePerson(pid)).toBeNull()
    await tracker.whenLoaded()
    expect(getGonePeople()).toContain(pid)
  }

  async function readCourse() {
    await tracker.switchCourse(course)
    await tracker.whenLoaded()
    expect(tracker.course).toBe(course)
    expect(tracker.curSylId()).toBe(syllabus)
    expect(tracker.marks[finishedId]).toEqual(complete)
    return students()
  }
  await tracker.restoreCourse(course)
  const restored = await readCourse()
  tracker.resetInitForTests()
  await tracker.init()
  await tracker.whenLoaded()
  const restarted = await readCourse()
  const summary = `Unfinished student present after restore = ${restored.includes(unfinished)}, after restart = ${restarted.includes(unfinished)}`
  expect({ restored, restarted }, summary).toEqual({ restored: [finished], restarted: [finished] })
})
