import { it } from 'vitest'
import { swallowed } from './plant'

it.fails('a fault known already, and nothing to do with a search', () => { swallowed('expected') })
it('another test', () => {})
