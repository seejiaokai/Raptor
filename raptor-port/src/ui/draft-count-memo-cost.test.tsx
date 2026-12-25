// @vitest-environment jsdom
/* S5 of chat 352's fix read (a fresh Opus reader's F5, its measure src/__proofs__/n2-memo-key-cost.test.tsx there): the day
   chip's memo key carries the sign-off boxes AS SHOWN (changesmodel.ts shownBoxes — N2 of chat 351's fix read), and that
   reads signShown → the content binding (publish.ts currentBind: digest, pending comparison, OIL evidence) for all seven
   days. It was worked out on EVERY read of the key: each day heading's chip (inside that day's own read pass, so nothing
   was shared between days) and the top bar's icon (Shell.tsx weekNew, twice a render, outside any pass) — with a week
   signed, about 45% of a week's paint. The budget held here: the key's look at the boxes runs at most ONCE per change of
   the store for a whole week's headings plus the top bar, and not at all while nothing has changed. Counted in calls,
   not milliseconds, so the test is not at the mercy of the machine. Since D4192 only the plain count (chgDayCounts' `all`,
   which no heading draws) reads the boxes at all: what the headings and the icon draw, "N new", reads none (the second test). Its correctness twin — the key still moves when a
   shown box empties with no line written — is draft-count-memo-shown.test.tsx. */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { setPage } from '../state/view'
import { notify } from '../state/store'
import { chgDayCounts, chgDayHasLines, chgDayNew, weekNew } from './changesmodel'
import { writeSign } from './oilsign'
import * as pub from '../engine/publish'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => { DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0)) })
useMsqWorld()

/* one repaint of Edit Schedule as the chips read it: each day heading in its own read pass (ui/html.ts dayHTML opens one
   per day), the chip's count and its "has lines" — then the top bar's icon, twice, outside any pass (ui/Shell.tsx) */
const paint = () => {
  for (let di = 0; di < DAYS.length; di++) pub.publishReadPass(() => { chgDayCounts(di); chgDayHasLines(di) })
  weekNew(); weekNew()
}

describe('the day chip memo key: its look at the shown boxes is not paid on every read', () => {
  it('D4192: "N new", its room and the icon read no sign-off box, after a change either', () => {
    signInAs('saber'); setPage('editsched')
    for (let di = 0; di < DAYS.length; di++) for (const r of pub.SIGN_ROLES as any[]) writeSign(di, r[0], PID.saber)
    const spy = vi.spyOn(pub, 'signShown')
    try {
      notify(); spy.mockClear()
      for (let di = 0; di < DAYS.length; di++) { chgDayNew(di); chgDayHasLines(di) }
      weekNew()
      expect(spy.mock.calls.length).toBe(0)
    } finally { spy.mockRestore() }
  })
  it('every day signed: a repaint with nothing changed reads no box; a repaint after a change reads each day once', () => {
    signInAs('saber'); setPage('editsched')
    for (let di = 0; di < DAYS.length; di++) for (const r of pub.SIGN_ROLES as any[]) writeSign(di, r[0], PID.saber)
    const signed = DAYS.filter((_: any, di: number) => Object.values(pub.signShown(di)).some(Boolean)).length
    expect(signed, 'days with a box showing a name').toBeGreaterThan(0)
    paint()                                                     // the memo warm
    const spy = vi.spyOn(pub, 'signShown')
    try {
      paint()
      expect(spy.mock.calls.length, 'a repaint with nothing changed: no box read at all (was 7 a read, 112 a repaint)').toBe(0)
      /* a change of the store: the key works the boxes out once — seven days — and the counts are worked out afresh
         once (their own reads of the boxes, dayCounts and the icon's week total), never once per heading */
      notify()
      spy.mockClear()
      pub.publishReadPass(() => { chgDayCounts(0) })              // the first heading's read: the key + the counts afresh
      weekNew()                                                   // the icon's week total, once per change
      const once = spy.mock.calls.length
      notify()
      spy.mockClear()
      paint()
      expect(spy.mock.calls.length, 'a whole repaint after a change costs what one heading and one icon read cost').toBe(once)
    } finally { spy.mockRestore() }
  })
})
