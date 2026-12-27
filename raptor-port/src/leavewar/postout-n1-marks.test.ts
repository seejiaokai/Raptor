/* [POST-OUT-OUTCOMES] Part B (27 Sep 26) — WHAT A POSTING DOES ON ITS DATE, AND HOW IT IS TAKEN BACK.

   Owner D229 (a posting out says which it is), D280 (overseas: archived and his account suspended; back: enabled),
   D283 (SANS: on the date he becomes SANS; with Show SANS on he moves into the SANS group, tracked there), D284 (back
   from overseas he returns as he was, and the admin is prompted to check his quals), D286 / D295 (a callsign held only
   by an archived man is free; Restore then refuses while it is taken and offers another on the spot), D287 / D290 /
   D297 / D299 (a delete: his account and person, a hidden mark; days he flew keep his puck; final). The plan's Round 1
   and Round 2: each effect ONCE (never undoing a later hand change), each carrying its maker's mark so a take-back
   takes back only what the posting made; ONE clock — the calendar date — fixed here at 15 Jul 26 (the demo week).
   Register lines PO2, PO5, PO6, PO7, PO8, PO9, PO10. Its own file, like poarchive.test.ts: the wired sync leaves a live Raptor
   subscription behind. */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { storeBackend, HOOKS } from '../engine/hooks'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { DAYS } from '../engine/data'
import { slotVal, setSlotVal, renameCallsign } from '../engine/slots'
import { initStore as raptorInitStore, notify as raptorNotify, resetSession, weekStashSnap, weekDirty, writeText } from '../state/store'
import { Whiteboard } from '../storage/whiteboard'
import { wirePersist } from '../state/persist'
import { setStoredRowProbe, setStoredRowsWhole } from '../state/perms'
import { schedWrite, SCHED_TYPES } from '../state/sched-commit'
import { accountsLoad, accountByName, signIn, sessionFor, updateAccount, addAccount, setMaster } from '../state/accounts'
import { BACKPROMPT } from '../state/view'
import { commit, commandStream } from '../command'
import { getState, initStore as lwInitStore, lwStore, postingBlocked, setPeople, setPostIn, setPostOut, setRole, setShowSans } from './state/store'
import { memoryBackend } from './state/storage'
import { projectPeople } from './state/raptorRoster'
import {
  availableFor, postOut, postOutProblem, postingHeldNote, restoreArchivedAs, restoreArchivedPerson, runPoOutcomes, undoPostOut, undoPostOutProblem, wireLeaveWarSync,
} from './sync'
import { updatePersonField } from '../state/quals-write'
import { stashPut, stashDrop } from '../engine/weekstash'
import { deletePerson } from '../state/person-delete'
import { commitPeopleEdit } from '../state/people-settings-commit'
import { INPUTS } from '../engine/inputs'

const TODAY = '2026-07-15'
const mem: Record<string, string> = {}
let PEOPLE0 = ''
const P = (id: string): any => (PEOPLE as any)[id]
const war = (id: string) => getState().people.find(p => p.id === id)
const signInAs = (name: string, pass = 'x') => { resetSession(sessionFor(signIn(name, pass))); raptorNotify() }
/* a ground row on a day, with him planted in it (the funnel) — the delete's "days to come" against "days he flew" */
function plantGround(di: number, id: string): string {
  const g = ((DAYS as any)[di].ground || []).findIndex((r: any) => r && !r.src)
  expect(g, `day ${di} has a ground row`).toBeGreaterThanOrEqual(0)
  const k = `g:${di}.${g}`
  setSlotVal(k, id)
  return k
}

beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 6, 15, 9, 0, 0))
  PEOPLE0 = JSON.stringify(PEOPLE)
})
afterAll(() => { vi.useRealTimers(); storeBackend.impl = null })
beforeEach(() => {
  vi.setSystemTime(new Date(2026, 6, 15, 9, 0, 0))
  Object.keys(mem).forEach(k => delete mem[k])
  /* (it lists its keys, as the browser's store does — without them no account row is ever listed, and a posting's Delete
     of the master passed the master check only by that: the fix read of 18 Nov 26, Opus 1) */
  storeBackend.impl = { getItem: (k: string) => (k in mem ? mem[k]! : null), setItem: (k: string, v: string) => { mem[k] = v }, keys: () => Object.keys(mem) } as any
  const p0 = JSON.parse(PEOPLE0)
  for (const k of Object.keys(PEOPLE)) delete (PEOPLE as any)[k]
  Object.assign(PEOPLE, p0); indexCallsigns()
  for (let i = INPUTS.length - 1; i >= 0; i--) if (String((INPUTS as any)[i].iid || '').startsWith('ipd')) INPUTS.splice(i, 1)
  /* the war's store FIRST: the last test's posting (a stuck one never records it ran) must not meet the fresh roster
     through the still-wired sync when the scheduler's store re-inits */
  lwInitStore(memoryBackend())
  raptorInitStore()
  accountsLoad()
  setPeople(projectPeople())
  wireLeaveWarSync()
  signInAs('ad', 'a')
  /* the demo carries two more admins since multi-squadron step 4 — 149's (Kestrel) and a second 142 admin (Prowler):
     these tests are written for Saber as the one admin, so those two step down first */
  expect(updateAccount('acad2', { role: 'main' })).toBeNull()
  /* (Kestrel stays: he is 149's only admin, and a squadron is never left with none — D2184 Q10, the full check of
     18 Nov 26; these postings are 142's, and 149's admin is never told of them) */
})
/* the saved copy a test wires is that test's own (fix read 13, item A): left wired, the next test's records — pushed into
   memory as its set-up — read as never saved, and their removal is refused */
afterEach(() => { resetSession(null); vi.restoreAllMocks(); setStoredRowProbe(null); setStoredRowsWhole(false) })

describe('Opus N1 proof — what the three new cases do not assert', () => {
  it('SANS ran, changed ON its date to Overseas Sqn: the quals SANS mark goes too (not only san)', () => {
    expect(postOut('rocky', TODAY, 'sans')).toBe(true)
    expect(P('rocky').quals.san).toBe(true)
    expect(postOut('rocky', TODAY, 'overseas')).toBe(true)
    raptorNotify()
    expect({ san: !!P('rocky').san, qsan: !!P('rocky').quals?.san, arch: P('rocky').archived }).toEqual({ san: false, qsan: false, arch: true })
  })
  it('Overseas Sqn ahead changed to SANS today: the outcome is SANS on today, and the 20 Jul date never archives him', () => {
    expect(postOut('rocky', '2026-07-20', 'overseas')).toBe(true)
    expect(postOut('rocky', TODAY, 'sans')).toBe(true)
    raptorNotify()
    expect(getState().postOuts.rocky?.poOutcome).toBe('sans')
    vi.setSystemTime(new Date(2026, 6, 21, 9, 0, 0))
    raptorNotify(); runPoOutcomes()
    expect(P('rocky').archived, 'nothing ran on 20 Jul').toBeFalsy()
    expect(P('rocky').san).toBe(true)
  })
})
