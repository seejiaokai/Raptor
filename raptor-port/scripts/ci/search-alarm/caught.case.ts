import { expect, it } from 'vitest'
import { said, swallowed, words } from './plant'

it('swallowed', () => { swallowed('caught') })
it('it was thrown at the search itself', () => { expect(said).toEqual([words('caught')]) })
