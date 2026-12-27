// @vitest-environment jsdom
/* ONE PERSON ON MAIN AND SPARE OF ONE SHIFT (the look-back's R1-4; D4497, D1, D24, D28, D31, D1046). The switch belongs to
   the line and a puck knew only its line: the cancelled SPARE row offered a switch that took away what MAIN earned, and with
   the SPARE standing by both pucks read "off" while he earned. The first test is the look-back's own, as saved
   (docs/superpowers/briefs/2026-12-13-c389-look-back/tests/R1-4.test.ts); the rest are the plan's neighbours
   (docs/superpowers/plans/2026-12-24-lookback-oil-fix-plan.md §2). */
import { expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { ensureRowIds } from '../engine/rowids'
import { makeStandalone } from '../engine/waves'
import { setOilDay, setPage } from '../state/view'
import { sbSlot } from '../ui/board-html'
import { slotCell, withDaySnap } from '../ui/html'
import { rowItemKey } from '../engine/oil'
import { dayApproved, dayCurVer, setDayApproved, setSign } from '../engine/publish'
import { itemState, oilEvidence } from '../engine/oilev'
import { oilDayFigures, oilEligible, toggleOilItem, toggleOilPerson } from '../ui/oilmode'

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

/* ---- the neighbours ---- */
const SAT = 5, MAN = 'bane'
const figure = () => oilDayFigures(SAT)[MAN] ?? 'none'
const boardSeat = (key: string) => {
  const host = document.createElement('div')
  host.innerHTML = sbSlot(SAT, key, 'p', MAN)
  return host
}
const pk = (key: string) => boardSeat(key).querySelector<HTMLElement>('.oilpk')
const weekSeat = (key: string) => slotCell(MAN, null, key, 'FCP', true, null, false, null, SAT) as string
const barred = (html: string) => html.includes('oilbar')
const stand = (wave: any, over: any = {}) => {
  signInAs('hunter')
  setPage('editsched')
  setOilDay(null)
  INPUTS.length = 0
  Object.assign(DAYS[SAT], { waves: [wave], dutywaves: [], ground: [], sims: {}, allhands: [], oild: undefined, ...over })
  ensureRowIds(DAYS)
  settleWorld()
}
const shiftWith = (spare: any = {}, main: any = { p: MAN }) => {
  const wave = makeStandalone('sc')!
  const shift = wave.formations[0]
  Object.assign(shift, { to: '09:00', ld: '13:00' })
  Object.assign(shift.aircraft[0], main)
  Object.assign(shift.aircraft[2], { p: MAN, ...spare })
  return wave
}
const line = (second: any) => ({ label: 'WAVE 1', intimes: [], traffic: [], formations: [{ cs: 'VIPER', msn: 'BFM', to: '10:00', ld: '11:00',
  aircraft: [{ p: MAN, w: '' }, { p: '', w: '', ...second }] }] })

for (const seat of ['p', 'w'] as const) it(`an ordinary flying line, two jets, the second cancelled: his ${seat === 'p' ? 'front' : 'back'} seat there has no switch and no edge`, () => {
  stand(line({ [seat]: MAN, cx: true }))
  const was = figure()
  expect(was).not.toBe('none')
  const dead = `5.0.0.1.${seat}`
  expect(barred(boardSeat('5.0.0.0.p').innerHTML), 'the jet he flies keeps its edge').toBe(true)
  expect(barred(boardSeat(dead).innerHTML), 'the cancelled jet wears none on the board').toBe(false)
  expect([barred(weekSeat('5.0.0.0.p')), barred(weekSeat(dead))], 'nor on the week').toEqual([true, false])
  setOilDay(SAT)
  expect(pk('5.0.0.0.p')?.classList.contains('on')).toBe(true)
  const inert = pk(dead)!
  expect(inert.dataset.oilp, 'no switch').toBeUndefined()
  expect(inert.dataset.oilsay).toMatch(/^Nothing changed for Ranger\. This row gives him no working hours to count OIL from\.$/i)
  expect(figure()).toBe(was)
})

it('the issued version draws the same: the cancelled row without the edge, the other with it', () => {
  stand(shiftWith({ cx: true }))
  for (const [role, who] of [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']]) setSign(SAT, role, who)
  setDayApproved(SAT, true)
  expect(dayApproved(SAT)).toBe(true)
  const seen = withDaySnap(SAT, dayCurVer(SAT), (ok: boolean) => ok && [barred(weekSeat('5.0.0.0.p')), barred(weekSeat('5.0.0.2.p'))])
  expect(seen).toEqual([true, false])
})

it('D4497 — a SPARE standing by keeps the edge his MAIN earns, on the board and the week', () => {
  stand(shiftWith())
  for (const key of ['5.0.0.0.p', '5.0.0.2.p']) expect([barred(boardSeat(key).innerHTML), barred(weekSeat(key))], key).toEqual([true, true])
})

it('D24 — on SPARE alone he still starts off, and one tap credits him', () => {
  stand(shiftWith({}, { p: '' }))
  setOilDay(SAT)
  expect(figure()).toBe('none')
  const spare = pk('5.0.0.2.p')!
  expect(spare.classList.contains('on')).toBe(false)
  expect(spare.title).toContain('tap to credit him')
  toggleOilPerson(SAT, spare.dataset.oilp, spare.dataset.oilitem!)
  expect(figure()).toBe('HO')
})

for (const [kept, fig] of [['allow', 'HO'], ['deny', 'none']] as const) it(`a stored "${kept}" of his on the shift reads as it did, and both pucks show it`, () => {
  stand(shiftWith())
  DAYS[SAT].oild = { people: { [`${MAN}|${rowItemKey(DAYS[SAT].waves[0].formations[0].rid)}`]: kept } }
  setOilDay(SAT)
  expect(figure()).toBe(fig)
  expect(['5.0.0.0.p', '5.0.0.2.p'].map(k => pk(k)!.classList.contains('on'))).toEqual([kept === 'allow', kept === 'allow'])
})

it('the whole line cancelled: neither puck has a switch or an edge', () => {
  const wave = shiftWith()
  Object.assign(wave.formations[0], { cx: true })
  stand(wave)
  expect(figure()).toBe('none')
  for (const key of ['5.0.0.0.p', '5.0.0.2.p']) expect(barred(boardSeat(key).innerHTML), key).toBe(false)
  setOilDay(SAT)
  for (const key of ['5.0.0.0.p', '5.0.0.2.p']) expect(pk(key)!.dataset.oilp, key).toBeUndefined()
})

it('a shift with the same start and end gives the standing-by row nothing, and offers no switch that lies', () => {
  const wave = shiftWith()
  Object.assign(wave.formations[0], { to: '09:00', ld: '09:00' })
  stand(wave)
  setOilDay(SAT)
  expect(figure()).toBe('none')
  for (const key of ['5.0.0.0.p', '5.0.0.2.p']) expect(pk(key)!.classList.contains('on'), key).toBe(false)
})

it('no OIL address can never earn, even beside a row with no id of its own', () => {
  const wave = shiftWith()
  stand(wave)
  delete DAYS[SAT].waves[0].formations[0].rid
  expect(oilEligible(SAT, MAN, '')).toBe(false)
})

it('D4497 — the switch of the line itself counts him once: one press on its name takes his OIL off, one more puts it back', () => {
  stand(shiftWith())
  setOilDay(SAT)
  const name = rowItemKey(DAYS[SAT].waves[0].formations[0].rid), state = () => itemState(DAYS[SAT], oilEvidence(SAT), name)
  expect(state(), 'the only person on it earns').toBe('on')
  toggleOilItem(SAT, name)
  expect([figure(), state()]).toEqual(['none', 'off'])
  toggleOilItem(SAT, name)
  expect([figure(), state(), DAYS[SAT].oild]).toEqual(['HO', 'on', undefined])
})

it('D24 — with somebody else on the other SPARE the switch still reads part, and one press credits everyone on it', () => {
  const wave = shiftWith()
  wave.formations[0].aircraft[3].p = 'pump'
  stand(wave)
  setOilDay(SAT)
  const name = rowItemKey(DAYS[SAT].waves[0].formations[0].rid), state = () => itemState(DAYS[SAT], oilEvidence(SAT), name)
  expect([state(), figure(), oilDayFigures(SAT)['pump'] ?? 'none']).toEqual(['mixed', 'HO', 'none'])
  toggleOilItem(SAT, name)
  expect([state(), figure(), oilDayFigures(SAT)['pump']]).toEqual(['on', 'HO', 'HO'])
})
