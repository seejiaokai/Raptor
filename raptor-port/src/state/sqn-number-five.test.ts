// @vitest-environment jsdom
/* A SQUADRON'S NUMBER IS LETTERS AND DIGITS, FIVE AT MOST (his D3330) — the door took twelve (the full check of 27 Dec 26). */
import { expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { ACCT, addUnit, start } from '../test-support/undo-access-kit'
import { units } from '../state/units'
withThird()
const add = (num: string) => { start(); const r: any = addUnit(num, 'p1', ACCT.kestrel); return [r.ok, units().some(u => u.num === num)] }
it('D3330: six characters are refused at "+ New squadron", and nothing is saved', () => { expect(add('ABC123')).toEqual([false, false]) })
it('D3330: a sign that is no letter or digit is refused', () => { expect(add('15-A')).toEqual([false, false]) })
it('D3330: five go through', () => { expect(add('AB123')).toEqual([true, true]) })
