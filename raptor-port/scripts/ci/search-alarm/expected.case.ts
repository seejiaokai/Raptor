import { expect, it } from 'vitest'
import { said, swallowed, words } from './plant'

it.fails('a fault known already, and nothing to do with a search', () => { swallowed('expected') })
it('it was thrown at the search itself', () => { expect(said).toEqual([words('expected')]) })
