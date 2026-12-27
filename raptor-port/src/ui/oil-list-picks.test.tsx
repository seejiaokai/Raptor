// @vitest-environment jsdom
/* A PICK ON THE ONE OIL LIST IS FOR THE DAYS IT WAS MADE FOR, AND A SIGNED ANSWER IS YES OR NO (the fix design of 22 Dec 26,
   corrections 9 and 10; Astra's two leads, run by the host). The list is read live while it is up (D641), so an Undo behind
   it can open a day again that its Yes was never pressed for — which puts the pick out since 23 Dec 26 (two walkers: it stood lit,
   and Save wrote its own day and left the other unanswered with no word); and a name signed over a Yes fell when the same Yes was given
   again at another stored amount, though the answer the signer saw had not changed (D2869). */
import { beforeEach, describe, expect, it } from 'vitest'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { INPUTS } from '../engine/inputs'
import { DAYS } from '../engine/data'
import { isScheduler } from '../engine/people'
import { resetSched, signRoleOk } from '../engine/publish'
import { updatePersonField } from '../state/quals-write'
import { afterSchedMutate } from '../state/view'
import { NOTICES } from '../state/notices'
import { notify } from '../state/store'
import { globalUndo } from '../undo'
import { commitInput, draftOf, saveBatchX } from './inputedit'
import { OilDayList } from './OilDayList'
import { pickOn, saveOilDay } from './oilday'
import { writeSign } from './oilsign'
import { OILLIST, setOilList } from './pops'

useMsqWorld()
beforeEach(() => { NOTICES.splice(0); INPUTS.length = 0; setOilList(null) })
const SAT = '2026-07-18', SUN = '2026-07-19'

describe('a pick keeps the days it was made for', () => {
  const row = () => INPUTS.find((r: any) => r.title === 'Weekend') as any
  const tid = (t: string) => document.querySelector<HTMLButtonElement>(`[data-testid="${t}"]`)!
  const press = async (t: string) => { expect(tid(t), t).toBeTruthy(); await act(async () => { tid(t).click() }) }
  /* a Sat–Sun duty, Saturday answered No; the list up for both days, so only Sunday is open on it */
  async function sundayOpen(run: (iid: string) => Promise<void>) {
    signInAs('saber')
    const d = draftOf({ person: PID.saber, type: 'Duty', title: 'Weekend', date: 'Jul 18', endDate: 'Jul 19', yr: 2026, allday: true, remarks: '' })
    expect(commitInput(null, d, [PID.saber])).toBe(true)
    const iid = String(row().iid)
    expect(saveOilDay(SAT, SAT, { [iid]: 'n' }, 'u142')).toBe(1)
    expect(row().oil).toEqual({ [SAT]: 0 })
    setOilList({ from: SAT, to: SUN, name: '', fresh: false, plain: true, unit: 'u142' })
    const box = document.body.appendChild(document.createElement('div'))
    const root = createRoot(box)
    try {
      await act(async () => { root.render(createElement(OilDayList)) })
      await run(iid)
    } finally { await act(async () => { root.unmount() }); box.remove() }
  }
  const undoSaturday = async () => {
    await act(async () => { expect(globalUndo().ok).toBe(true); notify() })
    expect(row().oil?.[SAT], 'the premise: Saturday is open again').toBeUndefined()
  }

  /* (his D4442, 23 Dec 26: the pick goes out, he presses it again, and Save writes only what is lit) */
  it('Saturday, opened again by an Undo behind the list, is not answered by a Yes pressed for Sunday', async () => {
    await sundayOpen(async iid => {
      await press(`odl-yes-${iid}`)
      expect(tid('odl-count').textContent).toBe('1 of 1 answered')
      await undoSaturday()
      expect.soft(tid(`odl-yes-${iid}`).getAttribute('aria-pressed'), 'the pick is out: it was not made for Saturday').toBe('false')
      expect.soft(tid('odl-count').textContent, 'the row is to answer').toBe('1 to answer')
      expect.soft(tid('odl-save').disabled, 'nothing picked, nothing to save').toBe(true)
      await press('odl-save')
    })
    expect(row().oil ?? null, 'neither day').toBeNull()
    expect(OILLIST, 'the list is still up').not.toBeNull()
  })

  it('…and the same button pressed again answers both days; pressed once more it lets go', async () => {
    await sundayOpen(async iid => {
      await press(`odl-yes-${iid}`)
      await undoSaturday()
      await press(`odl-yes-${iid}`)
      expect(tid('odl-count').textContent).toBe('1 of 1 answered')
      await press(`odl-yes-${iid}`)
      expect(tid(`odl-yes-${iid}`).getAttribute('aria-pressed')).toBe('false')
      await press(`odl-yes-${iid}`)
      await press('odl-save')
    })
    expect(row().oil).toEqual({ [SAT]: 1, [SUN]: 1 })
  })

  it('a pick whose own day was answered elsewhere writes nothing on a day that opened since', async () => {
    await sundayOpen(async iid => {
      await press(`odl-yes-${iid}`)
      await act(async () => { expect(saveBatchX(() => { row().oil = { [SUN]: 0 }; return true }).ok).toBe(true); notify() })
      expect.soft(tid(`odl-yes-${iid}`).getAttribute('aria-pressed'), 'its question is gone').toBe('false')
      expect(tid('odl-save').disabled).toBe(true)
    })
    expect(row().oil).toEqual({ [SUN]: 0 })
  })
})

describe('a pick stands only while it covers every day its row still asks about (pickOn)', () => {
  const o = (days: string[]) => ({ days, who: ['rocky'], amt: 1 as const, type: 'Duty' })
  const yes = { v: 'y' as const, ...o([SAT, SUN]) }
  it('as many days, or fewer: it stands, for the days left; one it was not made for, or none left: it is out', () => {
    expect(pickOn(yes, o([SAT, SUN]))?.days).toEqual([SAT, SUN])
    expect(pickOn(yes, o([SUN]))?.days).toEqual([SUN])
    expect(pickOn(yes, o([SAT, SUN, '2026-07-20']))).toBeNull()
    expect(pickOn({ ...yes, days: [SAT] }, o([SAT, SUN]))).toBeNull()
    expect(pickOn(yes, o([]))).toBeNull()
  })
  it('a bare answer, given with no list up, is for every day open', () => {
    expect(pickOn('n', o([SAT, SUN]))).toMatchObject({ v: 'n', days: [SAT, SUN] })
  })
})

describe('the names signed over a Yes stand while it is still Yes (D2869)', () => {
  const row = () => INPUTS.find((r: any) => r.title === 'Short') as any
  const put = (change: (r: any) => void) => { expect(saveBatchX(() => { change(row()); return true }).ok).toBe(true); afterSchedMutate() }
  function signedOver(oil: Record<string, number>) {
    signInAs('saber')
    if (!isScheduler(PID.saber)) expect(updatePersonField(PID.saber, { tick: 'sched' })).toBeNull()
    resetSched()
    Object.assign(DAYS[5], { waves: [], sims: {}, dutywaves: [], ground: [], notes: [], allhands: [] })
    afterSchedMutate(); notify()
    const d = draftOf({ person: PID.saber, type: 'Duty', title: 'Short', date: 'Jul 18', yr: 2026, allday: false, s: 540, e: 840, remarks: '' })
    expect(commitInput(null, d, [PID.saber], { oil })).toBe(true)
    writeSign(5, 'sked', PID.saber)
    expect(signRoleOk(5, 'sked')).toBe(true)
  }

  it('the same Yes at another stored amount leaves them; a No, or the answer taken away, clears them', () => {
    signedOver({ [SAT]: 0.5 })
    put(r => { r.oil = { [SAT]: 1 } })
    expect(signRoleOk(5, 'sked'), 'Yes is still Yes').toBe(true)
    put(r => { r.oil = { [SAT]: 0 } })
    expect(signRoleOk(5, 'sked'), 'Yes became No').toBe(false)
    put(r => { r.oil = { [SAT]: 1 } })
    expect(signRoleOk(5, 'sked'), 'and back (AM11)').toBe(true)
    put(r => { delete r.oil })
    expect(signRoleOk(5, 'sked'), 'the answer taken away').toBe(false)
  })
  it('a No signed over that becomes a Yes clears them', () => {
    signedOver({ [SAT]: 0 })
    put(r => { r.oil = { [SAT]: 0.5 } })
    expect(signRoleOk(5, 'sked')).toBe(false)
  })
  it('hours that turn the same Yes from a half day into a full one still clear them: the day itself changed (D103)', () => {
    signedOver({ [SAT]: 0.5 })
    put(r => { r.e = 1140; r.oil = { [SAT]: 1 } })
    expect(signRoleOk(5, 'sked')).toBe(false)
  })
})
