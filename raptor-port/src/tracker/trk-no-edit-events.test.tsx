// @vitest-environment jsdom
/* THE EDIT EVENTS BUTTON AND ITS WINDOW OF CODE ARE GONE (his D4822, [TRK-EVENTS-LIST-UNCHECKED]), in the whole app: for an
   admin and a member, whose Tracker is the same (D121), on a computer and a phone. Every other tool stays, in its order,
   and the engine keeps no way in for a typed list: a chart is changed by its own tools, or by Import. */
import { afterEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, press, goTracker, guardTeardown, phoneWidth, C } from '../test-support/msq-guard-testkit'
import * as Modals from './components/Modals.jsx'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(async () => { if (C.arrangeMode) C.toggleArrange(); await guardTeardown() })

const TOOLS = ['Move', 'Select', 'Connect', 'Delete', '+ Flight', '+ Acad', '+ Test', '+ Sim', '+ CFT/IAT/EPT', 'Text', 'Line',
  'Edit lines', 'Arrow', 'Merge', 'Unmerge', 'Select all', 'Fit', 'Reset layout']
const words = (sel: string) => [...document.querySelectorAll(sel)].map(b => b.textContent!.trim())

describe('no Edit events (D4822)', () => {
  it.each([['hunter', 'computer'], ['hunter', 'phone'], ['ranger', 'computer'], ['ranger', 'phone']] as const)('%s on a %s: Edit chart layout has every other tool, in its order, and no Edit events', async (who, device) => {
    if (device === 'phone') phoneWidth()
    await app(who); await goTracker()
    await press($('#arrangeBtn'), 'Edit chart layout')
    expect(C.arrangeMode, 'the premise: Edit chart layout is on').toBe(true)
    expect($('#arrTools')!.classList.contains('on'), 'the premise: its tools show').toBe(true)
    expect(words('#arrTools > button')).toEqual(TOOLS)
    expect($('#editSyl')).toBeNull()
    expect(words('button').filter(w => /edit events/i.test(w)), 'nowhere on the page').toEqual([])
    expect(document.querySelectorAll('#arrTools > .sep').length, 'a line between two groups, none after the last').toBe(4)
    expect($('#arrTools')!.querySelector('.sep:last-of-type')!.nextElementSibling!.id).toBe('fitBtn')
  })

  it('the engine keeps no door to a typed list, and no window for one', () => {
    for (const door of ['openModal', 'closeModal', 'sylModalOpen', 'saveSylText', 'undrawnAt']) expect(door in C, door).toBe(false)
    expect('SylModal' in Modals).toBe(false)
  })
})
