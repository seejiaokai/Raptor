// `tables make` on the second list, killed at each point (D4526, part 6). The test itself: limits-tables-run-make.test.mjs.
import test from 'node:test'
import {killed} from './limits-tables-run-make.test.mjs'

test('P20 the second list, killed at each point, then the word again: DONE, each thing made once, each row once',()=>killed('single'))
