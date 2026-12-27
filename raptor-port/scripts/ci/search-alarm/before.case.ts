import { beforeAll, it } from 'vitest'
import { swallowed } from './plant'

beforeAll(() => { swallowed('before') })
it.fails('the first test after it', () => {})
