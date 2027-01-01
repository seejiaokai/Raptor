// @vitest-environment jsdom
/* THE MENU AFTER A REFUSED PRESS (D4980; a blind read of 1 Jan 27): something held, so no question comes; the keys are never left on nothing */
import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, chartEdit, goTracker, guardTeardown, openAddForm, phoneWidth, settle, tid, typeIn } from '../test-support/msq-guard-testkit'
import { keyPress } from '../test-support/msq-guard-drops-kit'
import { discardStanding } from '../ui/discard'
import { DRAWER } from '../ui/pops'
import { isAdmin } from '../state/perms'
import { UNIT } from '../engine/unitview'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

describe('the menu leaves a usable keyboard target', () => {
  withThird()
  afterEach(async () => {
    act(() => { discardStanding()?.answer(false) })
    await guardTeardown()
  })

  const row = '#drawerSqnList .sqm-row[data-unit="u149"]'
  it.each<[string, boolean]>([['#drawerLogout', false], ['#drawerRole', false], [row, false], [row, true]])(
    'holding a finger and using Enter on %s leaves the keys in sight, chart edited = %s', async (selector, chart) => {
      await app()
      if (chart) { await goTracker(); await chartEdit() }
      await openAddForm()
      await typeIn('#accAddCs', 'QZR')
      await typeIn('#accAddIni', 'QZ')
      phoneWidth()
      await keyPress($('#burger'), 'open menu')
      if (selector.startsWith('#drawerSqnList')) await keyPress($('#drawerSqnBtn'), 'list')
      expect(DRAWER).toBe(true)
      const button = $(selector)!
      await act(async () => { button.focus() })
      expect(document.activeElement === button).toBe(true)
      const finger = { pointerType: 'touch', pointerId: 11, isPrimary: true, button: 0 }
      await act(async () => { fireEvent.pointerDown(button, { ...finger, buttons: 1 }) })
      expect(document.activeElement === button).toBe(true)
      await keyPress(button, 'the focused line')
      await settle()
      expect([UNIT, isAdmin(), ($('#accAddCs') as HTMLInputElement)?.value,
        ($('#accAddIni') as HTMLInputElement)?.value]).toEqual(['u142', true, 'QZR', 'QZ'])
      const active = document.activeElement
      const focused = active === document.body || !active ? 'nowhere'
        : !DRAWER && active.closest('#drawer') ? 'hidden' : 'visible'
      const expected = discardStanding() ? active === tid('discard-stay')
        : selector === row && !chart ? DRAWER && active === $('#drawerSqnBtn') : focused === 'visible'
      await act(async () => { fireEvent.pointerCancel(document.body, { ...finger, buttons: 0 }) })
      expect(expected, 'focus left ' + focused).toBe(true)
    })
})
