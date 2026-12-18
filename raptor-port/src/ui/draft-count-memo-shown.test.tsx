// @vitest-environment jsdom
/* N2 of chat 351's fix read (R10 follow-up, a fresh Opus reader, reproduced by the host): the chip's memo key carries SCHED.sign, but the count reads signShown, whose emptiness also
   follows the content binding. A ground-row reorder on a draft day (the phone's ▲/▼, applyMove) writes no line and
   leaves SCHED.sign as it is, yet empties the box: the remembered count stays at 1, the fresh count says 0. */
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { ELOG, weekDates } from '../engine/editlog'
import { CURWEEK } from '../engine/waves'
import { setPage } from '../state/view'
import { chgDayCounts, dayCounts } from '../ui/changesmodel'
import { writeSign } from '../ui/oilsign'
import { signShown, SCHED } from '../engine/publish'
import { applyMove } from '../engine/reorder'
import { PID } from '../test-support/msq-world'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => { DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0)) })
useMsqWorld()
const FRI = 4

describe('R10 memo follows the box as SHOWN, not only as stored', () => {
  it('signed, then a ground row moved with no line → the chip should follow the box', () => {
    signInAs('saber'); setPage('editsched')
    const g = ((DAYS[FRI] as any).ground || []) as any[]
    expect(g.length, 'Fri has two ground rows').toBeGreaterThanOrEqual(2)
    writeSign(FRI, 'cur', PID.saber)
    expect(chgDayCounts(FRI).all, 'the sign-off').toBe(1)
    const next = ELOG.next, sign = JSON.stringify(SCHED.sign)
    expect(applyMove(`mv:g.${FRI}.0`, `mv:g.${FRI}.1`), 'the ▼ move').toBe(true)
    expect(ELOG.next, 'no line written').toBe(next)
    expect(JSON.stringify(SCHED.sign), 'the stored boxes unchanged').toBe(sign)
    expect(signShown(FRI).cur, 'the box now reads empty').toBe('')
    const fresh = dayCounts()[weekDates(CURWEEK)[FRI]!]!.all
    expect(fresh, 'worked out fresh: nothing').toBe(0)
    expect(chgDayCounts(FRI).all, 'the chip: should equal the fresh count').toBe(fresh)
  })
})
