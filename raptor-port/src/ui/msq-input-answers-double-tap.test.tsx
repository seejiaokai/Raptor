// @vitest-environment jsdom
/* THE SECOND TAP OF A DOUBLE TAP PRESSES NOTHING ON WHAT ARRIVES (his design lesson 51; ui/AskCard.tsx eatAnswerTwin, held for "Discard what
   you typed?" by msq-guard-answer-twin.test.tsx). Two walkers, 23 Dec 26, at both sizes: "Keep editing" tapped twice over a holiday's
   OIL list lit "Yes · FO" on another man's row, "Discard and close" opened another man's input, "Discard and open" closed the OIL
   question it had led to, and the OIL question's and the list's Save opened the input under them. The answers of the input's
   window, of the OIL question and of the day's OIL list are each one press now. An ordinary next press, elsewhere or later,
   goes through, and so does any press after an answer given by a key. (The set-up ends the eater between tests: guardTeardown.) */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press, tid, typeIn } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { setInpView, setPage } from '../state/view'
import { commitInput, draftOf } from './inputedit'
import { INPEDIT, OILLIST, setInpEdit, setOilAsk, setOilList } from './pops'

withThird()
const HEX = 'rocky', CINDER = 'ammo', SAT = '2026-07-18'
const real = HOOKS.toast
beforeEach(() => { HOOKS.toast = (() => {}) as any })
afterEach(async () => { vi.useRealTimers(); HOOKS.toast = real; setOilAsk(null); setOilList(null); await guardTeardown(); document.querySelectorAll('[data-under]').forEach(n => n.remove()) })

const ptr = (type: string, x: number, y: number) =>
  new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0 })
/* THE GUARD LASTS HALF A SECOND, AND THIS MACHINE MAY TAKE LONGER TO DRAW (23 Dec 26: the first test of the file failed on a busy PC,
   its two taps over half a second apart). From the first tap on, the clock is the test's own: it moves only as told. */
const clock = () => { if (!vi.isFakeTimers()) vi.useFakeTimers({ toFake: ['performance', 'setTimeout', 'clearTimeout'] }) }
/* a tap as a browser sends it: down, up, then the click with its count */
async function tapAt(el: Element | null, x = 100, y = 100) {
  clock()
  expect(el, 'the control is drawn').not.toBeNull()
  await act(async () => {
    el!.dispatchEvent(ptr('pointerdown', x, y)); el!.dispatchEvent(ptr('pointerup', x, y))
    el!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y }))
  })
  await act(async () => { vi.advanceTimersByTime(60) })
}
const byKey = (el: Element | null) => act(async () => { fireEvent.keyDown(el!, { key: 'Enter' }); fireEvent.click(el!, { detail: 0 }) })
/* what stands under the finger once the answer has taken its question away */
function under() {
  const b = document.createElement('button'); b.dataset.under = ''; document.body.appendChild(b)
  let n = 0
  b.addEventListener('click', () => { n++ })
  return { b, n: () => n }
}
const file = (who: string, title: string) => expect(commitInput(null, draftOf({ person: who, type: 'Duty', title, date: 'Jul 18', yr: 2026, allday: true, remarks: '' }), [who])).toBe(true)
const named = (t: string) => INPUTS.find((x: any) => x.title === t) as any
async function world(empty = false) {
  await app('saber')
  await doing(() => { INPUTS.length = 0; setPage('inputs'); setInpView('table'); if (!empty) { file(CINDER, 'Range'); file(HEX, 'Trip') } })
}
const typed = async () => { await world(); await doing(() => setInpEdit(named('Trip'))); await typeIn('#inpEditRmk', 'mine') }
const closeAsked = async () => { await typed(); await press(tid('win-inputedit-x'), 'the ✕'); expect(tid('inped-escask'), 'premise').not.toBeNull() }
const swapAsked = async () => { await typed(); await doing(() => setInpEdit(named('Range'))); expect(tid('inped-swap'), 'premise').not.toBeNull() }
const oilAsked = async () => { await world(); await press($('[data-oilask]'), 'the row’s OIL?'); await press(tid('oil-yes')) }
const listUp = async () => { await world(); await doing(() => setOilList({ from: SAT, to: SAT, plain: true } as any)); await press(tid('odl-yes-' + named('Trip').iid)) }
const listEmpty = async () => { await world(true); await doing(() => setOilList({ from: SAT, to: SAT, plain: true } as any)) }

const ANSWERS: [string, () => Promise<void>, () => Element | null, () => boolean][] = [
  ['the window’s "Discard and close"', closeAsked, () => tid('inped-escask-go'), () => INPEDIT === null],
  ['the window’s "Keep editing"', closeAsked, () => tid('inped-escask-stay'), () => !tid('inped-escask') && !!INPEDIT],
  ['"Discard and open"', swapAsked, () => tid('inped-swap-go'), () => INPEDIT === named('Range')],
  ['its "Keep editing"', swapAsked, () => tid('inped-swap-stay'), () => !tid('inped-swap') && INPEDIT === named('Trip')],
  ['the OIL question’s Save', oilAsked, () => tid('oilconf-save'), () => !tid('oilconf') && INPUTS.some((x: any) => x.oil?.[SAT] === 1)],
  ['the OIL question’s Back', oilAsked, () => tid('oilconf-cancel'), () => !tid('oilconf')],
  ['the OIL question’s ✕', oilAsked, () => tid('oilconf')!.querySelector('.airpop-head .x'), () => !tid('oilconf')],
  ['the day’s OIL list’s Save', listUp, () => tid('odl-save'), () => !OILLIST && named('Trip').oil?.[SAT] === 1],
  ['the day’s OIL list’s Later', listUp, () => tid('odl-later'), () => !OILLIST],
  ['the day’s OIL list’s Close', listEmpty, () => tid('odl-close'), () => !OILLIST],
  ['the day’s OIL list’s own ✕', listUp, () => tid('win-oilday-x'), () => !OILLIST],
]
describe.each(ANSWERS)('%s', (_n, open, answer, done) => {
  it('tapped twice: answered once, and what arrives under the finger is not pressed; the next tap is an ordinary one', async () => {
    await open()
    const u = under()
    await tapAt(answer())
    expect(done(), 'the first tap answers').toBe(true)
    await tapAt(u.b, 102, 101)
    expect(u.n(), 'the second tap of the two').toBe(0)
    await tapAt(u.b, 102, 101)
    expect(u.n(), 'the one after').toBe(1)
  })
  it('a press elsewhere at once goes through', async () => {
    await open()
    const u = under()
    await tapAt(answer()); await tapAt(u.b, 140, 100)
    expect([done(), u.n()]).toEqual([true, 1])
  })
  it('answered by a key: the next press goes through', async () => {
    await open()
    const u = under()
    await byKey(answer()); await tapAt(u.b)
    expect([done(), u.n()]).toEqual([true, 1])
  })
})
it('the grey around the OIL question tapped twice: it goes back once, and what arrives under the finger is not pressed', async () => {
  await oilAsked()
  const u = under()
  await tapAt(tid('oilconf')); await tapAt(u.b, 102, 101)
  expect([!!tid('oilconf'), u.n()]).toEqual([false, 0])
})
it('after half a second the same place is pressed as ever', async () => {
  await closeAsked()
  const u = under()
  await tapAt(tid('inped-escask-stay'))
  await act(async () => { vi.advanceTimersByTime(600) })
  await tapAt(u.b)
  expect(u.n()).toBe(1)
})

describe('as the walkers met it', () => {
  it('"Keep editing" twice over the holiday’s OIL list: no answer is lit on another man’s row', async () => {
    await listUp()
    await doing(() => setInpEdit(named('Trip'))); await typeIn('#inpEditRmk', 'mine')
    await press(tid('win-inputedit-x'), 'the ✕')
    const other = () => tid('odl-yes-' + named('Range').iid)
    await tapAt(tid('inped-escask-stay')); await tapAt(other())
    expect([!!INPEDIT, other()!.getAttribute('aria-pressed')]).toEqual([true, 'false'])
  })
  it('"Discard and open" twice, the input opened going straight to its OIL question: the question stays', async () => {
    await typed()
    await doing(() => { setOilAsk(named('Range').iid, false, [SAT]); setInpEdit(named('Range')) })
    await tapAt(tid('inped-swap-go'))
    expect(tid('oilconf'), 'premise: it asks').not.toBeNull()
    await tapAt(tid('oilconf'))
    expect(tid('oilconf')).not.toBeNull()
  })
  /* (a greyed button hears a press and makes no click, so its two presses wait on. His iPhone's clicks, by the finger's number but called a mouse's;
     Astra's order of 29 Dec 26: guessed at, Save's own click went to a press on the greyed button, and its second tap opened the row behind) */
  it('Save tapped twice while greyed out, "Yes" by the keys, then Save tapped twice, the page busy: it saves once, and the row under it does not open', async () => {
    await world(); await press($('[data-oilask]'), 'the row’s OIL?')
    clock()
    const at = (type: string, id: number, x: number) => new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: 100, pointerId: id, pointerType: type === 'click' ? 'mouse' : 'touch', isPrimary: true, button: 0, detail: type === 'click' ? 1 : 0 })
    const tap = (id: number, x: number) => act(async () => { for (const t of ['pointerdown', 'pointerup']) tid('oilconf-save')!.dispatchEvent(at(t, id, x)) })
    const wait = (ms: number) => act(async () => { vi.advanceTimersByTime(ms) })
    expect((tid('oilconf-save') as HTMLButtonElement).disabled, 'premise: greyed out').toBe(true)
    await tap(-11, 100); await wait(400); await tap(-13, 112); await wait(100)
    await byKey(tid('oil-yes')); await wait(100)
    await tap(-15, 100); await wait(200); await tap(-17, 100)
    await act(async () => { tid('oilconf-save')!.dispatchEvent(at('click', -15, 100)) })
    expect(!tid('oilconf') && INPUTS.some((x: any) => x.oil?.[SAT] === 1), 'premise: saved').toBe(true)
    await act(async () => { $('#inBody tr[data-iid]')!.dispatchEvent(at('click', -17, 100)) })
    expect(INPEDIT).toBeNull()
  })
  it('the OIL question’s Save twice over the List: the row under it does not open', async () => {
    await oilAsked()
    await tapAt(tid('oilconf-save')); await tapAt($('#inBody tr[data-iid]'))
    expect(INPEDIT).toBeNull()
  })
})
