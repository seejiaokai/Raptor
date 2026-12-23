// @vitest-environment jsdom
/* A CHANGE PUT BACK IS SAVED WITH NO WAITING MARK ([INTIME-PUTBACK-MARK], 23 Dec 26; his D98). The screen half is
   ui/putback-marks.test.tsx; here the page is loaded afresh from what was saved. A real whiteboard and a second boot on
   the same store (harness: state/msq-fix-w4f1-week-reload.test.ts), the In-time box left through the app's own door. */
import { beforeEach, afterEach, it, expect, vi } from 'vitest'
import { MemoryBackend } from '../storage/memory'
import { bootStorage } from '../storage/boot'
import { makeSchema, schemaJSON } from '../storage/schema'
import { settingsAdapter } from '../storage/adapters'
import type { Postman } from '../storage/postman'
import { hydrate, wirePersist } from '../state/persist'
import { initStore, resetSession, writeText } from '../state/store'
import { DAYS } from '../engine/data'
import { storeBackend } from '../engine/hooks'
import { SCHED, setSign, dayApproved, dayShownPendCount, daySigned } from '../engine/publish'
import { commitSetDayApproved } from '../state/sched-commit'
import { setSession } from '../state/auth'
import { setPage } from '../state/view'
import { signIn, sessionFor, accountsLoad } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { installGlobalUndo } from '../state/undo-wire'
import { _resetTimeline } from '../undo/timeline'
import { routeFocusOut } from './textedit'
import '../tracker/fold'

let postman: Postman | null = null
const MON = 0
async function boot(be: MemoryBackend) {
  const r = await bootStorage(be); postman = r.postman
  storeBackend.impl = settingsAdapter(r.wb); hydrate(r.wb); initStore(); wirePersist(r.wb); accountsLoad(); unitsLoad()
  resetSession(sessionFor(signIn('ad', 'a'))); setPage('editsched')
}
const settle = async () => { if (postman) { const p = postman.flush(); await vi.advanceTimersByTimeAsync(1500); await p } }
const reload = async (be: MemoryBackend) => {
  await settle(); postman!.detach(); postman = null; setSession(null); resetSession(null)
  Object.assign(SCHED, { pending: {}, changes: {}, dayOK: {}, orig: {}, cur: {} })
  await boot(be); expect(dayApproved(MON), 'the published day came back').toBe(true)
}
const line = () => (DAYS[MON].waves[0] as any).intimes[0]
/* the first In-time line's box, left holding these words */
const leave = (words: string) => {
  const box = document.createElement('span'); box.dataset.itline = `${MON}|0|0`; box.textContent = words; document.body.appendChild(box)
  try { routeFocusOut({ target: box, relatedTarget: null } as any) } finally { box.remove() }
}
const marks = () => Object.keys(SCHED.pending)

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 6, 15, 10, 0, 0)); _resetTimeline(); installGlobalUndo() })
afterEach(async () => { await settle(); postman?.detach(); postman = null; setSession(null); resetSession(null); vi.useRealTimers(); _resetTimeline(); storeBackend.impl = null })

it('an In-time line changed, saved, typed back and loaded afresh: no mark, "0 pending", the four names stand', async () => {
  const be = new MemoryBackend(); be.seed({ settings: { schema: schemaJSON(makeSchema(6, true)) } })
  await boot(be)
  leave('09:00 IN TIME'); expect(line()).toBe('09:00 IN TIME')
  setSign(MON, 'cur', 'ignite'); setSign(MON, 'sked', 'bane'); setSign(MON, 'plan', 'stiff'); setSign(MON, 'appr', 'pump')
  commitSetDayApproved(MON, true); expect(dayApproved(MON)).toBe(true)
  setSign(MON, 'cur', 'ignite'); setSign(MON, 'sked', 'bane'); setSign(MON, 'plan', 'stiff'); setSign(MON, 'appr', 'pump')
  leave('09:30 IN TIME'); await reload(be)
  expect([line(), marks().length, dayShownPendCount(MON)], 'the premise: the change and its mark are saved').toEqual(['09:30 IN TIME', 1, 1])
  leave('09:00 IN TIME'); await reload(be)
  expect([line(), marks(), dayShownPendCount(MON)]).toEqual(['09:00 IN TIME', [], 0])
  /* another day's save changes nothing about it */
  writeText('dn:1.0', 'NOTE'); await reload(be)
  expect([marks().filter(k => k.startsWith('it:')), daySigned(MON)]).toEqual([[], true])
})
