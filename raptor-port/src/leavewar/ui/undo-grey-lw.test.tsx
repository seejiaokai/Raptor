// @vitest-environment jsdom
/* A TAP ON A GREY UNDO OVER THE LEAVE WAR'S OWN WINDOWS, on a phone (his D4252, D4360, D4451). There the grey arrow hears a tap to say its reason
   (ui/topbits.tsx), so a window that asked only "is it enabled?" took it for one that can be pressed. The Required number pad dropped the figure
   being typed for it; a sheet lets it through, stays open, and the reason is said. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act } from '@testing-library/react'
import { $, app, goLeaveWar, guardTeardown, settle, tid } from '../../test-support/msq-guard-testkit'
import { withThird } from '../../test-support/msq-world'
import { HOOKS } from '../../engine/hooks'
import { flyAnswer } from '../sync'

withThird()
const wasToast = HOOKS.toast
let said: string[] = []
afterEach(async () => { HOOKS.toast = wasToast; await guardTeardown() })
const D = '2026-07-24'
const wait = (ms: number) => act(async () => { await new Promise(r => setTimeout(r, ms)) })
/* a finger's tap, whole: the press, then the click where it lifts */
const press = (at: Element) => act(async () => { at.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0 })) })
const tap = async (at: Element | null) => {
  expect(at).not.toBeNull()
  await press(at!)
  await act(async () => { at!.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0 })) })
  await act(async () => { (at as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })) })
  await settle()
}
const undo = () => $('#undoBtn') as HTMLButtonElement
const start = async () => {
  ;(window as any).matchMedia = (q: string) => ({ matches: q === '(hover: none)' || q === '(pointer: coarse)', media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })
  await app('saber'); await goLeaveWar()
  said = []; HOOKS.toast = (m: any) => { said.push(String(m)) }
  expect([undo().disabled, undo().getAttribute('aria-disabled')], 'the premise: Undo is grey and hears a tap').toEqual([false, 'true'])
}

describe('a grey Undo tapped on a phone', () => {
  it('with a figure typed on the Required number pad: the figure is kept', async () => {
    await start()
    const was = flyAnswer(D).req.p
    await tap(tid(`req-p-${D}`)); await tap(tid('fly-pad-1')); await tap(tid('fly-pad-8'))
    expect([tid('fly-edit-touch')?.textContent, flyAnswer(D).req.p], 'the premise: typed, not saved').toEqual(['18', was])
    await press(undo()); await settle()
    expect([flyAnswer(D).req.p, tid('fly-pad')]).toEqual([18, null])
  })
  it('the whole tap saves it and takes it back, as in any box that saves itself: Redo brings it', async () => {
    await start()
    const was = flyAnswer(D).req.p
    await tap(tid(`req-p-${D}`)); await tap(tid('fly-pad-1')); await tap(tid('fly-pad-8'))
    await tap(undo())
    expect([flyAnswer(D).req.p, said.filter(w => /^Nothing/.test(w))]).toEqual([was, []])
    await tap($('#redoBtn'))
    expect(flyAnswer(D).req.p).toBe(18)
  })
  it('with a day\'s window open: the window stays, and the reason is said', async () => {
    await start()
    await tap(tid(`cell-bane-${D}`))
    await vi.waitFor(() => expect($('.bidsheet'), 'the premise: a window is up').not.toBeNull())
    await wait(700)
    await tap(undo())
    expect([!!$('.bidsheet'), said]).toEqual([true, ['Nothing to undo.']])
  })
})
