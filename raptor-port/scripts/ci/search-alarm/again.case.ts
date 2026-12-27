import { it } from 'vitest'
import { swallowed } from './plant'

let turn = 0
it('swallowed the first time, nothing the second', { retry: 2 }, () => { if (!turn++) swallowed('again') })
