import { beforeAll, it } from 'vitest'
import { atOnce, swallowed } from './plant'

/* what a beforeAll gives back runs after every afterAll */
beforeAll(() => () => { swallowed('returned'); atOnce('returned') })
it('a test', () => {})
