// @vitest-environment jsdom
/* "SWITCH BACK TO THE ADMIN VIEW TO UNDO THAT." GOES ONCE HE HAS SWITCHED BACK (the walk of 28 Dec 26, lead 22): pressed in the member view it is
   true; back in the admin view it went on telling him to do what he had just done, for the rest of its time. Every control that brings the admin
   view back takes that one note down, "…to redo that." with it. Any other note, one that has replaced it or one the switch raises itself, stands
   its full time. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useMsqWorld, ACCT } from '../test-support/msq-world'
import { $, app, doing, guardTeardown, press } from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { saveAccess } from '../state/accounts'
import { isAdmin } from '../state/perms'
import { CURPAGE, setPage } from '../state/view'
import { setDrawer } from './pops'
import { clearToast, toast, toastLeftMs, toastShowing } from './toast'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
useMsqWorld()
const real = HOOKS.toast
beforeEach(() => { HOOKS.toast = toast as any })
afterEach(async () => { clearToast(); HOOKS.toast = real; await guardTeardown(); document.getElementById('toastEl')?.remove() })

const UNDO = 'Switch back to the admin view to undo that.', REDO = 'Switch back to the admin view to redo that.'
const pair = (which: 'Undo' | 'Redo') => press($(`.topbar button[aria-label="${which}"]`), which)
const badge = () => press($('#roleBadge'), 'the name badge')
const said = () => toastShowing()?.msg ?? null
/* Saber makes Ranger an admin, then looks through the member view, on Inputs */
const world = async () => {
  await app('saber')
  await doing(() => { expect(saveAccess(ACCT.ranger, { role: 'admin' })).toBeNull(); setPage('inputs') })
}
const refused = async (which: 'Undo' | 'Redo') => {
  if (which === 'Redo') { await pair('Undo'); await doing(() => setPage('inputs')) }
  await badge(); expect([isAdmin(), CURPAGE], 'premise: the member view').toEqual([false, 'inputs'])
  clearToast()
  await pair(which); expect(said(), 'premise: refused').toBe(which === 'Undo' ? UNDO : REDO)
}
const BACK: [string, () => Promise<void>][] = [
  ['his name badge', badge],
  ['the ☰ menu’s line', async () => {
    await doing(() => setDrawer(true))
    await press([...document.querySelectorAll('#drawer button')].find(b => b.textContent === 'Back to the admin view') ?? null, 'Back to the admin view')
  }],
]
describe.each(BACK)('switched back by %s', (_n, back) => {
  it.each(['Undo', 'Redo'] as const)('the refused %s’s note goes at once', async which => {
    await world(); await refused(which)
    await back()
    expect([isAdmin(), said(), $('#toastEl')?.style.opacity, $('#srSay')?.textContent]).toEqual([true, null, '0', ''])
  })
  it('a different note that has replaced it stands, its time not cut', async () => {
    await world(); await refused('Undo')
    toast('A note about something else, long enough to stand for a good while on the screen.', 'warn')
    const left = toastLeftMs()
    await back()
    expect([isAdmin(), said()?.slice(0, 6), toastLeftMs() > left - 3000]).toEqual([true, 'A note', true])
  })
})
it('switching the other way, to the member view, takes no note down', async () => {
  await world(); toast(UNDO, 'warn')
  await badge()
  expect([isAdmin(), said()]).toEqual([false, UNDO])
})
