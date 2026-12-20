// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { ensureRowIds } from '../engine/rowids'
import { makeStandalone } from '../engine/waves'
import { setOilDay, setPage } from '../state/view'
import { sbSlot } from '../ui/board-html'
import { oilDayFigures, toggleOilPerson } from '../ui/oilmode'

useMsqWorld()

it('D1, D24, D28, D31, D1046 — the same person on MAIN and SPARE keeps his active credit through CX', () => {
  signInAs('hunter')
  setPage('editsched')
  const di = 5, person = 'bane'
  INPUTS.length = 0
  const earned = () => oilDayFigures(di)[person] ?? 'none'
  // Follow the actual target emitted by the board. An inert seat has no switch to press.
  const seat = (index: number) => {
    const host = document.createElement('div')
    host.innerHTML = sbSlot(di, `5.0.0.${index}.p`, 'p', person)
    return host.querySelector<HTMLElement>('[data-oilp]')
  }
  for (const mode of ['CX', 'standby', 'Flies']) {
    const wave = makeStandalone('sc')!
    const shift = wave.formations[0]
    Object.assign(shift, { to: '09:00', ld: '13:00' })
    shift.aircraft[0].p = person
    Object.assign(shift.aircraft[2], { p: person, cx: mode === 'CX', fly: mode === 'Flies' })
    Object.assign(DAYS[di], { waves: [wave], dutywaves: [], ground: [], sims: {}, allhands: [], oild: undefined })
    ensureRowIds(DAYS)
    settleWorld()
    setOilDay(di)
    expect(earned(), mode).toBe('HO')
    expect(seat(0)?.dataset.oilp).toBe(person)
    expect.soft(seat(0)?.classList.contains('on'), `${mode} — MAIN shows the earned half day`).toBe(true)
    const spare = seat(2)?.dataset
    expect.soft(!!spare, `${mode} offers a switch`).toBe(mode !== 'CX')
    if (spare) toggleOilPerson(di, spare.oilp, spare.oilitem!)
    expect.soft(earned(), `${mode} — credit after tapping SPARE`).toBe(mode === 'CX' ? 'HO' : 'none')
    if (mode !== 'CX' && spare) {
      const second = seat(2)!.dataset
      toggleOilPerson(di, second.oilp, second.oilitem!)
      expect.soft(earned(), `${mode} — second tap`).toBe('HO')
    }
  }
})
