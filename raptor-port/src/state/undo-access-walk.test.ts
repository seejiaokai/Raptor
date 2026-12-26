// @vitest-environment jsdom
/* RANDOM WALKS of his access changes and everything else he undoes, on every squadron he can pick (his D4590). What must hold at every point is written at the head of
   test-support/undo-access-walk.ts; with D4613's fallback on, the same walk runs in undo-access-fallback.test.ts. */
import { it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { ACCESS, N, S, T, run } from '../test-support/undo-access-walk'
withThird()

it('Saber, everything', () => run('saber all', 'saber', S + 1, N, 40), T)
it('Saber, access changes mostly', () => run('saber access', 'saber', S + 5001, N, 45, ACCESS), T)
/* (the words that name another squadron: a squadron he added, with work on it that is no access change) */
it('Saber, a squadron added and work on it', () => run('saber new squadron', 'saber', S + 7001, N, 40, ['unit', 'note', 'file', 'war', 'rule', 'tick']), T)
it('Hunter, everything', () => run('hunter all', 'hunter', S + 9001, N, 40), T)
/* (his bids, on days an admin closes and opens again: what the save gate alone refuses) */
it('Ranger, a member: bids and inputs', () => run('ranger bids', 'ranger', S + 11001, N, 30), T)
