// @vitest-environment jsdom
/* "OSPREY IS BACK — CHECK HIS QUALS" STANDS ON HIS OWN SQUADRON'S QUALS ALONE (his D284 — the full check of 27 Dec 26: on 142's page the
   button had no row of his to go to, and the reminder was gone on 149 too). */
import { it, expect, afterEach } from 'vitest'
import { act } from '@testing-library/react'
import { withThird, PID } from '../test-support/msq-world'
import { app, guardTeardown, settle, tid, topPick } from '../test-support/msq-guard-testkit'
import { markBack } from '../state/view'
import { notify, setPage } from '../state/store'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(guardTeardown)
it('D284: a 149 man back is said on 149\'s Quals, never on 142\'s, and waits there', async () => {
  await app('saber')
  await act(async () => { markBack(PID.osprey); markBack(PID.ranger); setPage('quals'); notify() }); await settle()
  const band = (pid: string) => !!tid(`back-${pid}`)
  expect([band(PID.osprey), band(PID.ranger)], 'on 142: its own man alone').toEqual([false, true])
  await topPick('u149'); await settle()
  await act(async () => { setPage('quals'); notify() }); await settle()
  expect([band(PID.osprey), band(PID.ranger)], 'on 149: its own man, still waiting').toEqual([true, false])
})
