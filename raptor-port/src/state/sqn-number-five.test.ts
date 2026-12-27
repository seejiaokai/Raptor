// @vitest-environment jsdom
/* A SQUADRON'S NUMBER IS LETTERS AND DIGITS, FIVE AT MOST (his D3330) — the door took twelve (the full check of 27 Dec 26). */
import { expect, it, afterEach } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { ACCT, addUnit, start } from '../test-support/undo-access-kit'
import { units } from '../state/units'
import { $, app, goAdmin, guardTeardown, press, typeIn } from '../test-support/msq-guard-testkit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(guardTeardown)
const add = (num: string) => { start(); const r: any = addUnit(num, 'p1', ACCT.kestrel); return [r.ok, units().some(u => u.num === num)] }
it('D3330: six characters are refused at "+ New squadron", and nothing is saved', () => { expect(add('ABC123')).toEqual([false, false]) })
it('D3330: a sign that is no letter or digit is refused', () => { expect(add('15-A')).toEqual([false, false]) })
it('D3330: five go through', () => { expect(add('AB123')).toEqual([true, true]) })
it('D3330: the box keeps every character, so a number pasted too long is refused whole, never cut to its first five', async () => {
  await app('saber'); await goAdmin('Squadrons'); await press($('#sqNew'))
  const box = $('#sqNewNum') as HTMLInputElement
  expect(box.maxLength, 'no limit of its own').toBeLessThan(0)
  await typeIn('#sqNewNum', 'AB1234'); await typeIn('#sqNewAdmin', ACCT.kestrel); await press($('#sqNewSave'))
  expect([box.value, units().some(u => u.num.startsWith('AB'))]).toEqual(['AB1234', false])
})
