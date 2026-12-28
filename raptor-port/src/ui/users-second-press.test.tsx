// @vitest-environment jsdom
/* A QUICK SECOND PRESS ON ADMIN → USERS PRESSES NOTHING ON WHAT ARRIVES (the walk of 28 Dec 26, lead 5; his design lesson 51; ui/AskCard.tsx
   eatAnswerTwin): Save, Suspend or Cancel closes the opened row, the list moves up, and the second half of the same double press fell on the row
   now under the finger, which opened. Every press that closes an opened row is one press now. jsdom draws no layout, so nothing moves here: the
   second press is sent to another man's row at the same place. The list really moving is held in e2e/users-fit.spec.ts. */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useMsqWorld, ACCT, PID } from '../test-support/msq-world'
import { $, app, doing, goAdmin, guardTeardown, press, typeIn } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { PEOPLE } from '../engine/people'
import { accountById, accountOfPid, updateAccount } from '../state/accounts'
import { archivePerson } from '../leavewar/sync'
import { clearToast, toast, toastShowing } from './toast'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
useMsqWorld()
const real = HOOKS.toast
beforeEach(() => { HOOKS.toast = toast as any })
afterEach(async () => { vi.useRealTimers(); clearToast(); HOOKS.toast = real; await guardTeardown(); document.getElementById('toastEl')?.remove() })

const ptr = (type: string, x: number, y: number) =>
  new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0 })
/* (from the first press on the clock is the test's own: a busy PC may take over half a second to draw. The world's day is kept) */
const clock = () => { if (!vi.isFakeTimers()) vi.useFakeTimers({ now: Date.now(), toFake: ['Date', 'performance', 'setTimeout', 'clearTimeout'] }) }
async function tapAt(el: Element | null, x = 100, y = 100) {
  clock()
  expect(el, 'the control is drawn').not.toBeNull()
  await act(async () => {
    el!.dispatchEvent(ptr('pointerdown', x, y)); el!.dispatchEvent(ptr('pointerup', x, y))
    el!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: x, clientY: y }))
  })
  await act(async () => { vi.advanceTimersByTime(60) })
}
const later = (ms: number) => act(async () => { vi.advanceTimersByTime(ms) })
const name = (pid: string) => $(`#page-admin .acc-row[data-person="${pid}"] .acc-tap`)
const openRow = () => $('#page-admin .acc-row.od-row-on')?.dataset.person ?? null
/* the man whose row is opened, and the one who stands under the finger once it has closed */
const RANGER = PID.ranger, HUNTER = PID.hunter
const NO_SIGN_IN = () => Object.keys(PEOPLE).find(id => !accountOfPid(id) && !!name(id))!
const opened = async (pid = RANGER) => { await app('saber'); await goAdmin(); await press(name(pid), 'his row'); expect(openRow(), 'premise: open').toBe(pid) }
const archivedOpen = async () => {
  await app('saber')
  await doing(() => { expect(archivePerson(RANGER).bad).toBeNull() })
  await goAdmin(); await press($('#accArchToggle'), 'Archived'); await press(name(RANGER), 'his row')
}
/* 149's Kestrel, found on 142's page under his squadron's heading: the short row */
const shortOpen = async () => { await app('saber'); await goAdmin(); await typeIn('#accFind', 'kestrel'); await press(name(PID.kestrel), 'his short row'); expect($('.acc-edit[data-short]'), 'premise').not.toBeNull() }

const CLOSES: [string, () => Promise<void>, string, (() => boolean)?][] = [
  ['Save, his role changed', async () => { await opened(); await typeIn('#accEdRole', 'admin') }, '#accEdSave', () => accountById(ACCT.ranger)!.role === 'admin'],
  ['Save, nothing changed', opened, '#accEdSave'],
  ['Suspend', opened, '#accEdOnOff', () => accountById(ACCT.ranger)!.on === false],
  ['Enable', async () => { await app('saber'); await doing(() => { expect(updateAccount(ACCT.ranger, { on: false })).toBeNull() }); await goAdmin(); await press(name(RANGER)) }, '#accEdOnOff', () => accountById(ACCT.ranger)!.on !== false],
  ['Give sign-in', async () => { await app('saber'); await goAdmin(); await press(name(NO_SIGN_IN())); await typeIn('#accGiveName', 'new.man@mail') }, '#accGive'],
  ['Archive', opened, '#accEdArchive', () => !!(PEOPLE as any)[RANGER].archived],
  ['Delete’s second press', async () => { await opened(); await press($('#accEdDel')) }, '#accEdDel', () => !!(PEOPLE as any)[RANGER].deleted],
  ['Cancel', opened, '#accEdCancel'],
  ['the archived row’s Restore', archivedOpen, '#accArRestore', () => !(PEOPLE as any)[RANGER].archived],
  ['the archived row’s Delete', async () => { await archivedOpen(); await press($('#accArDel')) }, '#accArDel', () => !!(PEOPLE as any)[RANGER].deleted],
  ['the archived row’s Cancel', archivedOpen, '#accArCancel'],
  ['another squadron’s man’s Save', async () => { await shortOpen(); await press($('.acc-edit [data-line="plan"], .acc-edit [data-line="view"], .acc-edit [data-line="none"]')); await typeIn('#accFind', '') }, '#accEdSave'],
  ['another squadron’s man’s Cancel', async () => { await shortOpen(); await typeIn('#accFind', '') }, '#accEdCancel'],
  ['his own name', opened, `#page-admin .acc-row[data-person="${RANGER}"] .acc-tap`],
]
describe.each(CLOSES)('%s, pressed twice quickly', (_n, open, control, did) => {
  it('closes his row once and opens nobody else’s; the next press, half a second on, is an ordinary one', async () => {
    await open()
    expect(openRow(), 'premise: a row is open').not.toBeNull()
    await tapAt($(control))
    expect([openRow(), did ? did() : true], 'the first press did it').toEqual([null, true])
    await tapAt(name(HUNTER), 102, 101)
    expect(openRow(), 'the second press of the two').toBeNull()
    await later(600)
    await tapAt(name(HUNTER), 102, 101)
    expect(openRow(), 'a press after it').toBe(HUNTER)
  })
})
describe('what stays as it was', () => {
  it('a press elsewhere at once opens the row pressed', async () => {
    await opened()
    await tapAt($('#accEdCancel')); await tapAt(name(HUNTER), 100, 160)
    expect(openRow()).toBe(HUNTER)
  })
  it('a slow second press at the same place opens the row there', async () => {
    await opened()
    await tapAt($('#accEdSave')); await later(500); await tapAt(name(HUNTER))
    expect(openRow()).toBe(HUNTER)
  })
  it('Save by a key: the next press goes through', async () => {
    await opened()
    clock()
    await act(async () => { fireEvent.keyDown($('#accEdSave')!, { key: 'Enter' }); fireEvent.click($('#accEdSave')!, { detail: 0 }) })
    expect(openRow()).toBeNull()
    await tapAt(name(HUNTER))
    expect(openRow()).toBe(HUNTER)
  })
  it('a refused Save leaves the row open, and a quick second press presses Save again', async () => {
    await opened()
    await typeIn('#accEdName', accountById(ACCT.hunter)!.name)
    await tapAt($('#accEdSave'))
    const said = toastShowing()?.msg
    expect([openRow(), !!said], 'premise: refused').toEqual([RANGER, true])
    clearToast()
    await tapAt($('#accEdSave'), 102, 101)
    expect([openRow(), toastShowing()?.msg]).toEqual([RANGER, said])
  })
  it('his own name pressed twice quickly folds his row and opens it again, as it stood under the finger all along', async () => {
    await opened()
    await tapAt(name(RANGER)); expect(openRow()).toBeNull()
    await tapAt(name(RANGER), 102, 101)
    expect(openRow()).toBe(RANGER)
  })
})
describe('another man’s name pressed while a row stands open over it', () => {
  it('twice quickly: his row opens, and the second press does nothing on what moved under the finger', async () => {
    await opened()
    await tapAt(name(HUNTER)); expect(openRow()).toBe(HUNTER)
    await tapAt($('#accEdArchive'), 102, 101)
    expect([openRow(), !!(PEOPLE as any)[HUNTER].archived]).toEqual([HUNTER, false])
    await later(600)
    await tapAt($('#accEdCancel'), 102, 101)
    expect(openRow()).toBeNull()
  })
  it('with no other row open a quick second press on what it opened is as before', async () => {
    await app('saber'); await goAdmin()
    await tapAt(name(HUNTER)); await tapAt($('#accEdCancel'), 102, 101)
    expect(openRow()).toBeNull()
  })
})
