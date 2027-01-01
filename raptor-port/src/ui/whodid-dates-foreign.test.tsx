// @vitest-environment jsdom
/* A MEMBER'S OWN LINE LET INTO A SQUADRON THEY HOLD NO RIGHTS IN (D4512) CARRIES NO RECORD OF THE DAY (engine/editlog.ts push). What a step did to a published
   day rides on its first history line; a member's line never had any until the move of a meeting's line was told there (2 Jan 27, D4780), and the
   guard on that squadron's history refused the whole line: the dates changed, and no history said so. Found by the blind Opus of that read. Nobody can change
   squadron in the app yet, so the world moves him. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { moveMan, on, PID, signInAs, signOut, useMsqWorld } from '../test-support/msq-world'
import { useFriday } from '../test-support/waiting-doors'
import * as K from '../test-support/ground-load-kit'
import { DAYS } from '../engine/data'
import { elogClear, elogFlush } from '../engine/editlog'
import { HOOKS, store } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { UNIT } from '../engine/unitview'
import { pickSquadron } from '../state/pick'
import { commitSetDayApproved } from '../state/sched-commit'
import { enterSquadron } from '../state/store'
import { commitInput, draftOf } from './inputedit'
import { writeSign } from './oilsign'

useMsqWorld(); useFriday()
let toast: any
beforeEach(() => { toast = HOOKS.toast; HOOKS.toast = (() => {}) as any })
afterEach(() => { HOOKS.toast = toast })

it('Ranger, 149\'s from the 16th, moves his own meeting with 149 in view and its days out: saved, and 149\'s history says so', async () => {
  on(15, 8); signInAs('saber'); (INPUTS as any[]).splice(0)
  expect(commitInput(null, { ...draftOf({ person: PID.ranger, type: 'Meeting', title: 'Review', date: 'Jul 16', yr: 2026, allday: false, s: 540, e: 600, remarks: '' }), start: '2026-07-16', end: '2026-07-18' } as any, [PID.ranger])).toBe(true)
  await K.settle(); moveMan(PID.ranger, 'u149')
  signInAs('kestrel'); pickSquadron('u149'); await K.settle()
  for (const d of DAYS as any[]) { d.waves = []; d.allhands = []; d.dutywaves = []; d.sims = {} }
  for (const di of [3, 4]) { for (const role of ['cur', 'sked', 'plan', 'appr']) writeSign(di, role, PID.kestrel); expect((commitSetDayApproved(di, true) as any).ok).toBe(true); await K.settle() }
  signOut(); on(15, 10); signInAs('ranger'); enterSquadron('u149'); await K.settle(); expect(UNIT).toBe('u149')
  elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear()
  const r = K.inp()
  expect(commitInput(r, { ...draftOf(r), start: '2026-07-17', end: '2026-07-18' } as any, [PID.ranger])).toBe(true); await K.settle()
  const lines = store.keys('elog:').map(k => store.get(k, null)) as any[]
  expect(lines.map(x => [x.u, x.pid, x.did])).toEqual([['u149', PID.ranger, undefined]])
})
