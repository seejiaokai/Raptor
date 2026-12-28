// @vitest-environment jsdom
/* A WINDOW ASKED FOR IS THE ONE IN FRONT (his D2112, D641; the blind read of 23 Dec 26, its first two finds). The page behind a window works, so an
   opened day can be brought over the input's window and "+ Input", or an input's own card, pressed in it. The window was up already and stayed
   behind the day: on a phone the press looked dead, and the next Escape closed the day. The other doors to the same windows, from the bell, the
   papers, a sign-off and the Leave War's settings, are the blind reads' of 24 Dec 26. */
import '../ui/escape'
import { afterEach, expect, it } from 'vitest'
import { act } from '@testing-library/react'
import { signInAs, withThird, PID } from '../test-support/msq-world'
import { placeOn } from '../test-support/pressplace'
import { $, tid, app, doing, escape, goInputsCal, goLeaveWar, guardTeardown, press, settle, tap, typeIn } from '../test-support/msq-guard-testkit'
import { INPUTS, inpId } from '../engine/inputs'
import { openInputWindow } from '../leavewar/sync'
import { openDayPanel } from '../leavewar/ui/daypanelopen'
import { noticesFor } from '../state/notices'
import { writeInputs } from '../state/store'
import { setPage, setInpView } from '../state/view'
import { frontWin } from './floatwin'
import { standsAt } from './layers'
import { signPick } from './oilsign'
import { DAYSWIN, INPEDIT, setBellList, setDaysWin, setDocView, setOilList } from './pops'
import { bringForward } from './winorder'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(guardTeardown)

const day = (d: number) => tap($(`[data-icday="2026-07-${d}"]`), `the ${d}th`)
const add = () => [...tid('win-inputsday')!.querySelectorAll('button')].find(n => /Input/.test(n.textContent!))!
const title = () => tid('win-inputedit')!.querySelector('.win-ttl')!.textContent
/* a real press: down on the window it stands in, which that brings forward, then its click */
const pressIn = async (b: Element) => {
  await act(async () => { for (const t of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, ...placeOn(b) })) })
  await press(b); await settle()
}
const leave = (d: string) => { const x: any = { remarks: '', mod: '2026-07-01', yr: 2026, allday: true, s: 0, e: 1439, person: PID.ranger, type: 'LL', date: d }; inpId(x); return x }

it('"+ Input" on another day, an empty new input up: it comes in front of that day, and Escape is its own', async () => {
  await app(); await goInputsCal('member')
  await day(15); await press(add(), '+ Input')
  expect(title()).toContain('15'); expect(frontWin()).toBe('inputedit')
  await day(20)
  expect(frontWin(), 'the premise: the day pressed is in front').toBe('inputsday')
  await pressIn(add())
  expect(title(), 'the premise: it shows the 20th').toContain('20')
  expect(frontWin()).toBe('inputedit')
  expect(standsAt(tid('win-inputedit')!)!).toBeGreaterThan(standsAt(tid('win-inputsday')!)!)
  await escape()
  expect([!!tid('win-inputedit'), !!tid('win-inputsday')]).toEqual([false, true])
})
it('...and "+ Input" on the same day again', async () => {
  await app(); await goInputsCal('member')
  await day(15); await press(add(), '+ Input'); await day(15)
  expect(frontWin()).toBe('inputsday')
  await pressIn(add())
  expect(frontWin()).toBe('inputedit')
})
it('with a remark typed it asks first, the day staying in front with the question; "Discard and open" brings the new one forward', async () => {
  await app(); await goInputsCal('member')
  await day(15); await press(add(), '+ Input'); await typeIn('#inpEditRmk', 'keep')
  await day(20); await pressIn(add())
  expect([!!tid('inped-swap-stay'), frontWin()], 'asked, on the day it was pressed in').toEqual([true, 'inputsday'])
  await pressIn(tid('inped-swap-go')!)
  expect(title()).toContain('20')
  expect(frontWin()).toBe('inputedit')
})
/* (it used to expect the day left in front. His D3413 142 A: Keep editing brings the form back into view, the cursor in its box; behind the day the
   keys would be in a box he cannot see. "Discard what you typed?" has brought the form's window forward since 9 Dec 26; this is the same answer) */
it('..."Keep editing" leaves the first one as it was, and brings it in front of the day, the keys in its Remarks', async () => {
  await app(); await goInputsCal('member')
  await day(15); await press(add(), '+ Input'); await typeIn('#inpEditRmk', 'keep')
  await day(20); await pressIn(add()); await pressIn(tid('inped-swap-stay')!)
  expect(title()).toContain('15')
  expect([frontWin(), document.activeElement?.id]).toEqual(['inputedit', 'inpEditRmk'])
})
it('an input\'s own card pressed again, its window behind the day: it comes forward', async () => {
  const a = leave('Jul 20')
  await app(); await goInputsCal('member')
  await doing(() => writeInputs(() => { INPUTS.unshift(a) }))
  await day(20)
  const card = () => tid('win-inputsday')!.querySelector<HTMLElement>(`[data-popiid="${a.iid}"] [data-testid="idy-open"]`)!
  await pressIn(card())
  expect(frontWin(), 'the premise: open, in front').toBe('inputedit')
  await day(20)
  expect(frontWin()).toBe('inputsday')
  await pressIn(card())
  expect(frontWin()).toBe('inputedit')
})
it('...and from its row in the List, its window behind the Calendar', async () => {
  const a = leave('Jul 20')
  await app(); await doing(() => { setPage('inputs'); setInpView('table') })
  await doing(() => writeInputs(() => { INPUTS.unshift(a) }))
  const row = () => document.querySelector<HTMLElement>(`[data-iid="${a.iid}"]`)!
  expect(!!row(), 'the premise: its row').toBe(true)
  await press(row(), 'its row'); await settle()
  expect(frontWin()).toBe('inputedit')
  await doing(() => { setDaysWin('2026-07-01'); bringForward('days') }); await settle()
  expect(frontWin()).toBe('days')
  await press(row(), 'its row'); await settle()
  expect(frontWin()).toBe('inputedit')
})

/* Saber files leave for Hunter, and his bell says so; Hunter opens it from its day, then presses that day again */
const behindItsDay = async () => {
  const a: any = { remarks: '', yr: 2026, allday: true, s: 0, e: 1439, people: [{ p: PID.hunter }], type: 'LL', date: 'Jul 20' }; inpId(a)
  signInAs('saber'); expect(writeInputs(() => { INPUTS.unshift(a) })).toBe(true)
  await app('hunter'); await goInputsCal('member')
  await day(20)
  await pressIn(tid('win-inputsday')!.querySelector<HTMLElement>(`[data-popiid="${a.iid}"] [data-testid="idy-open"]`)!)
  expect(frontWin(), 'the premise: open, in front').toBe('inputedit')
  await day(20); expect(frontWin(), 'the premise: the day is over it').toBe('inputsday')
  return a
}
const itsWindowIsFirst = async () => {
  expect([!!tid('win-inputedit'), !!tid('win-inputsday')], 'the premise: both up').toEqual([true, true])
  expect(frontWin()).toBe('inputedit')
  await escape()
  expect([!!tid('win-inputedit'), !!tid('win-inputsday')], 'and Escape is its own').toEqual([false, true])
}
it('an input\'s window behind its day, asked for by the bell\'s line about it: it comes forward', async () => {
  const a = await behindItsDay()
  const n = noticesFor(PID.hunter).find(x => x.iid === a.iid)!
  expect(!!n, 'the premise: his bell has its line').toBe(true)
  await doing(() => setBellList(true, 'bellBtn')); await settle()
  await press(tid(`bell-line-${n.id}`), 'the bell’s line'); await settle()
  await itsWindowIsFirst()
})
it('...and by "Edit input" under its papers', async () => {
  const a = await behindItsDay()
  await doing(() => setDocView({ row: INPUTS.find((x: any) => x.iid === a.iid) }))      // (the paper clip on its card: InputsCal.tsx onDoc)
  await pressIn($('#docViewEdit')!)
  await itsWindowIsFirst()
})
it('an input opened from the Leave War is never behind: off the Inputs page there is no window of it, so there it opens afresh, in front', async () => {
  const a = await behindItsDay()
  await goLeaveWar()
  expect([!!INPEDIT, !!tid('win-inputedit'), !!$('#inpEditPop')], 'the premise: the blocking box, no window').toEqual([true, false, true])
  await doing(() => { expect(openInputWindow(String(a.iid))).toBe(true) }); await settle()
  expect(!!tid('win-inputedit')).toBe(true)
  expect(frontWin()).toBe('inputedit')
})
it('the OIL list a sign-off put up, behind the Calendar: the same box pressed again brings it forward', async () => {
  const a: any = { remarks: '', yr: 2026, allday: true, s: 0, e: 1439, people: [{ p: PID.ranger }], type: 'Duty', date: 'Jul 18' }; inpId(a)
  signInAs('saber'); expect(writeInputs(() => { INPUTS.unshift(a) })).toBe(true)
  await app('hunter'); await doing(() => setPage('editsched'))
  const box = () => signPick(5, 'cur', PID.hunter)
  await doing(() => { expect(box(), 'the premise: the list asks first').toBe('held') })
  expect(frontWin(), 'the premise: up, in front').toBe('oilday')
  await doing(() => { setDaysWin('2026-07-01'); bringForward('days') })
  expect(frontWin(), 'the premise: the Calendar over it').toBe('days')
  await doing(() => { box() })
  expect(frontWin()).toBe('oilday')
  await escape()
  expect([!!tid('win-oilday'), !!tid('win-days')], 'and Escape is its own').toEqual([false, true])
})
it('...and whichever door asks for the very same list (a holiday’s line, an input put back, a filing from the Leave War): each puts it up through one setter', async () => {
  const same = { from: '2026-07-18', to: '2026-07-18', name: '', plain: true, unit: 'u142' }
  await app('hunter'); await doing(() => { setPage('editsched'); setOilList(same) })
  await doing(() => { setDaysWin('2026-07-01'); bringForward('days') })
  expect(frontWin(), 'the premise').toBe('days')
  await doing(() => setOilList(same))
  expect(frontWin()).toBe('oilday')
})
it('the Calendar behind the Leave War\'s day panel, asked for again from the war\'s ⚙ Settings: it comes forward', async () => {
  await app('hunter'); await goLeaveWar()
  const ask = async () => { await press(tid('settings-open'), 'the war’s Settings'); await press(tid('settings-days'), 'Calendar…') }
  await ask(); expect([DAYSWIN != null, frontWin()], 'the premise: up, in front').toEqual([true, 'days'])
  await doing(() => openDayPanel('2026-07-20'))
  expect(frontWin(), 'the premise: the day panel over it').toBe('lwday')
  await ask()
  expect(frontWin()).toBe('days')
})
