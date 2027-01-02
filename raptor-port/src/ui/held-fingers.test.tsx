// @vitest-environment jsdom
/* WHAT IS HELD DOWN NOW, more of it (his D4980; the second blind read of 1 Jan 27): the last of two buttons, a let-go in another window and then the answer pressed,
   a finger held through many taps of another */
import { act } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, escape, goInputsCal, guardTeardown, press, settle, tap, tid, typeIn } from '../test-support/msq-guard-testkit'
import { keyPress } from '../test-support/msq-guard-drops-kit'
import { discardStanding } from '../ui/discard'
import { PLANPUCKS } from '../state/plan'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

async function send(el: Element, type: string, id: number, options: PointerEventInit = {}) {
  await act(async () => {
    el.dispatchEvent(new PointerEvent(type, {
      bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch',
      isPrimary: true, button: 0, buttons: type === 'pointerdown' ? 1 : 0,
      clientX: 210, clientY: 160, detail: type === 'click' ? 1 : 0, ...options,
    }))
  })
}

async function settings() {
  await keyPress($('#inGear'), 'settings')
  await press(tid('iset-memberfile'))
  await typeIn('[data-testid="iset-lead"]', '10')
  expect(tid('discard-card')).toBeNull()
  return tid('win-inputsset-x')!
}
async function edit() {
  await app()
  await goInputsCal('member')
  return settings()
}
async function leftClickDuringHold(el: Element) {
  const mouse = (type: string, button: number, buttons: number) =>
    send(el, type, 1, { pointerType: 'mouse', button, buttons })
  await mouse('pointerdown', 0, 1)
  await mouse('mousedown', 0, 1)
  // With a mouse the intermediate button changes are pointer moves.
  await mouse('pointermove', 2, 3)
  await mouse('mousedown', 2, 3)
  await mouse('pointermove', 0, 2)
  await mouse('mouseup', 0, 2)
  await mouse('click', 0, 2)
}
const state = () => ({
  question: !!tid('discard-card'), pending: !!discardStanding(),
  value: (tid('iset-lead') as HTMLInputElement | null)?.value,
})
const editing = { question: false, pending: false, value: '10' }

describe('a hold in calendar settings', () => {
  withThird()
  afterEach(async () => {
    act(() => { discardStanding()?.answer(false) })
    await guardTeardown()
  })

  it('a left click with the right button still down is not the last release', async () => {
    await edit()
    const heading = $('[data-testid="win-inputsset"] .sset-sec')!
    await leftClickDuringHold(heading)
    await escape()
    const during = state()
    await send(heading, 'pointerup', 1, { pointerType: 'mouse', button: 2 })
    await send(heading, 'mouseup', 1, { pointerType: 'mouse', button: 2 })
    expect(during).toEqual(editing)
    await escape()
    expect(tid('discard-card')).not.toBeNull()
  })

  async function withNote(check: (chip: HTMLElement, day: (d: number) => HTMLElement, saved: () => string | undefined) => Promise<void>) {
    await app()
    await goInputsCal('member')
    const day = (d: number) => $('[data-icday="2026-07-' + d + '"]')!
    await tap(day(15), 'open day')
    const old = new Set(PLANPUCKS.map(p => p.id))
    await press($('#icAddPuck'))
    await press($('#icNewNotePpl'))
    await press($('.ic-pickp:not(.already)'))
    await press($('#icPickOk'))
    const id = PLANPUCKS.find(p => !old.has(p.id))!.id
    const saved = () => PLANPUCKS.find(p => p.id === id)?.date
    await settings()
    const chip = [...document.querySelectorAll<HTMLElement>('.ic-pks[data-icdrag]')].find(n => n.dataset.pid === id)!
    expect(saved()).toBe('2026-07-15')
    const original = Object.getOwnPropertyDescriptor(document, 'elementsFromPoint')
    Object.defineProperty(document, 'elementsFromPoint', {
      configurable: true, value: (x: number) => x < 300 ? [chip, day(15)] : x < 400 ? [day(16)]
        : [tid('discard-stay'), tid('discard-card'), tid('win-inputsset'), day(16)].filter(Boolean),
    })
    try {
      await check(chip, day, saved)
    } finally {
      if (original) Object.defineProperty(document, 'elementsFromPoint', original)
      else Reflect.deleteProperty(document, 'elementsFromPoint')
    }
  }

  it('a missed release cannot turn Keep editing into a saved move', async () => {
    await withNote(async (chip, day, saved) => {
      const mouse = { pointerType: 'mouse', buttons: 1 }
      await send(chip, 'pointerdown', 1, mouse)
      await send(chip, 'mousedown', 1, mouse)
      // Switch away without moving. Release in the other window and return by keyboard.
      await act(async () => {
        window.dispatchEvent(new Event('blur'))
        window.dispatchEvent(new Event('focus'))
      })
      await escape()
      const keep = tid('discard-stay')!
      expect(keep).not.toBeNull()
      await send(day(15), 'pointermove', 1, { pointerType: 'mouse', button: -1, buttons: 0, clientX: 245 })
      const over = { pointerType: 'mouse', clientX: 400 }
      await send(keep, 'pointermove', 1, { ...over, button: -1, buttons: 0 })
      for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) {
        await send(keep, t, 1, { ...over, buttons: t.endsWith('down') ? 1 : 0 })
      }
      await settle()
      expect([saved(), state()]).toEqual(['2026-07-15', editing])
    })
  })

  it('the final right release cannot save a note move behind a standing question', async () => {
    await withNote(async (chip, day, saved) => {
      await leftClickDuringHold(chip)
      await escape()
      const up = !!tid('discard-card')
      await send(day(15), 'pointermove', 1, { pointerType: 'mouse', button: -1, buttons: 2, clientX: 245 })
      await send(day(16), 'pointermove', 1, { pointerType: 'mouse', button: -1, buttons: 2, clientX: 350 })
      const carrying = !!$('.ic-ghost')
      await send(day(16), 'pointerup', 1, { pointerType: 'mouse', button: 2, clientX: 350 })
      await settle()
      expect(!!tid('discard-card')).toBe(up)
      // Only a move behind the question is at issue here. The separate
      // button test checks that the question does not open in the first place.
      if (up) expect(saved(), 'carrying behind the question = ' + carrying).toBe('2026-07-15')
      else expect(state()).toEqual(editing)
    })
  })

  it.each([15, 16])('a finger on the title is still down after %i other taps', async taps => {
    await edit()
    const bar = $('[data-testid="win-inputsset"] .win-bar')!
    const heading = $('[data-testid="win-inputsset"] .sset-sec')!
    await send(bar, 'pointerdown', 7)
    // Successive contacts with the other finger, never a new first contact.
    for (let i = 0; i < taps; ++i) {
      const opts = { isPrimary: false, clientY: 235 }
      await send(heading, 'pointerdown', 8 + i, opts)
      await send(heading, 'pointerup', 8 + i, opts)
    }
    await escape()
    const during = state()
    await send(bar, 'pointerup', 7)
    expect(during).toEqual(editing)
    await escape()
    expect(tid('discard-card')).not.toBeNull()
  })
})
