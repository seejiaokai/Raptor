import { afterAll, it } from 'vitest'
import { swallowed } from './plant'

afterAll(() => { swallowed('after') })
it('a test', () => {})
