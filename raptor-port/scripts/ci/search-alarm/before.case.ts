import { beforeAll, expect, it } from 'vitest'
import { said, swallowed, words } from './plant'

beforeAll(() => { swallowed('before') })
it.fails('the first test after it', () => {})
it('it was thrown at the search itself', () => { expect(said).toEqual([words('before')]) })
