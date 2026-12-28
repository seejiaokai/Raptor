import { expect, it } from 'vitest'
import { said, swallowed, words } from './plant'

let turn = 0
it('swallowed the first time, nothing the second', { retry: 2 }, () => { if (!turn++) swallowed('again') })
it('it was thrown at the search itself', () => { expect(said).toEqual([words('again')]); expect(turn).toBe(2) })
