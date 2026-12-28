// @vitest-environment jsdom
/* "YES TO ALL" ANSWERS A PERSON'S NEW SATURDAY EVEN WHERE ANOTHER ALREADY HAD THAT DAY.
   The look-back's own test (R1-6), cured before the look-back's fixes by the multi-squadron build and kept as it was saved.
   (docs/superpowers/briefs/2026-12-22-look-back-fix-briefs.md, "still there on `main`"). */
import { expect, it, vi } from 'vitest'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { INPUTS } from '../engine/inputs'
import { OilDayList } from '../ui/OilDayList'
import { oilOpenOn } from '../leavewar/sync'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { OILLIST, setInpEdit, setOilAsk } from '../ui/pops'
import { fileStraight } from '../leavewar/state/store'

useMsqWorld()
async function press(id: string) {
  const button = document.querySelector<HTMLButtonElement>(`[data-testid="${id}"]`)
  expect(button, id).toBeTruthy()
  await act(async () => { button!.click() })
}

it('D660, D782, D804 — Yes to all includes the second person’s new Saturday even when the first already has it', async () => {
  signInAs('hunter')
  // Reverse who already has the course on a separate weekend.
  for (const [first, second, sat, sun] of [
    [PID.ranger, 'plasma', '2026-07-18', '2026-07-19'],
    ['plasma', PID.ranger, '2026-07-25', '2026-07-26'],
  ]) {
    expect(fileStraight([{ personId: first, date: sat }], 'CSE').done).toBe(1)
    setOilAsk(null)
    setInpEdit(null)
    const old = new Set(INPUTS.map(r => r.iid))
    const boxes = [second, first].flatMap(personId => [sat, sun].map(date => ({ personId, date })))
    expect(fileStraight(boxes, 'CSE')).toMatchObject({ done: 3, skipped: 1 })
    const fresh = INPUTS.filter(r => !old.has(r.iid))
    const outstanding = () => oilOpenOn(sat, sun, 'u142')
      .filter(o => fresh.some(r => r.iid === o.iid)).flatMap(o => o.days).sort()
    expect(outstanding()).toEqual([sat, sun, sun])
    expect.soft(OILLIST?.from, 'first day offered').toBe(sat)
    expect(OILLIST?.to).toBe(sun)
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    const host = document.body.appendChild(document.createElement('div'))
    const root = createRoot(host)
    try {
      await act(async () => { root.render(createElement(OilDayList)) })
      await press('odl-yesall')
      await press('odl-save')
    } finally {
      await act(async () => root.unmount())
      host.remove()
      vi.unstubAllGlobals()
    }
    expect.soft(outstanding(), 'new dates still unanswered after Yes to all').toEqual([])
    const answers = fresh.flatMap(r => Object.entries(INPUTS.find(x => x.iid === r.iid)?.oil ?? {}))
    expect.soft(answers.filter(([, value]) => Number(value) > 0).map(([date]) => date).sort()).toEqual([sat, sun, sun])
  }
})
