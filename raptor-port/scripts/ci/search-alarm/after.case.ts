import { afterAll, it } from 'vitest'
import { atOnce, swallowed } from './plant'

afterAll(() => { swallowed('after'); atOnce('after') })
it('a test', () => {})
