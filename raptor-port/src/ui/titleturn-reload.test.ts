// @vitest-environment jsdom
/* A WAVE TURNED BY A TYPED TITLE IS SAVED TURNED, ITS KEPT NIGHT WITH IT (owner D4459, 23 Dec 26). The screen half is
   ui/titleturn.test.tsx; here the page is loaded afresh from what was saved (harness: ui/putback-reload.test.ts). */
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { MemoryBackend } from '../storage/memory'
import { bootStorage } from '../storage/boot'
import { makeSchema, schemaJSON } from '../storage/schema'
import { settingsAdapter } from '../storage/adapters'
import type { Postman } from '../storage/postman'
import { hydrate, wirePersist } from '../state/persist'
import { initStore, resetSession } from '../state/store'
import { DAYS } from '../engine/data'
import { storeBackend } from '../engine/hooks'
import { SCHED, setSign, dayApproved, dayShownPendCount } from '../engine/publish'
import { commitSetDayApproved, commitPublishALDay } from '../state/sched-commit'
import { setSession } from '../state/auth'
import { setPage } from '../state/view'
import { signIn, sessionFor, accountsLoad } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { installGlobalUndo } from '../state/undo-wire'
import { _resetTimeline } from '../undo/timeline'
import { routeFocusOut } from './textedit'
import '../tracker/fold'

let postman: Postman | null = null
async function boot(be: MemoryBackend) {
  const r = await bootStorage(be); postman = r.postman
  storeBackend.impl = settingsAdapter(r.wb); hydrate(r.wb); initStore(); wirePersist(r.wb); accountsLoad(); unitsLoad()
  resetSession(sessionFor(signIn('ad', 'a'))); setPage('editsched')
}
const settle = async () => { if (postman) { const p = postman.flush(); await vi.advanceTimersByTimeAsync(1500); await p } }
const reload = async (be: MemoryBackend) => {
  await settle(); postman!.detach(); postman = null; setSession(null); resetSession(null)
  Object.assign(SCHED, { pending: {}, changes: {}, dayOK: {}, orig: {}, cur: {} }); DAYS[0].waves = []
  await boot(be); expect(DAYS[0].waves.length, 'the day came back from what was saved').toBe(2)
}
const night = () => DAYS[0].waves[1] as any
/* the night wave's title box, left holding these words */
const leave = (words: string) => {
  const box = document.createElement('span'); box.dataset.txt = 'wl:0.1'; box.textContent = words; document.body.appendChild(box)
  try { routeFocusOut({ target: box, relatedTarget: null } as any) } finally { box.remove() }
}
const sign = () => { setSign(0, 'cur', 'ignite'); setSign(0, 'sked', 'bane'); setSign(0, 'plan', 'stiff'); setSign(0, 'appr', 'pump') }

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 6, 15, 10, 0, 0)); _resetTimeline(); installGlobalUndo() })
afterEach(async () => { await settle(); postman?.detach(); postman = null; setSession(null); resetSession(null); vi.useRealTimers(); _resetTimeline(); storeBackend.impl = null })

it('turned, saved and loaded afresh: SC still, its lines and its night kept; typed back it is a night wave, one change each way', async () => {
  const be = new MemoryBackend(); be.seed({ settings: { schema: schemaJSON(makeSchema(6, true)) } })
  await boot(be); const lines = [...night().intimes]
  expect([night().night, night().label, lines.length], 'the premise').toEqual([true, 'WAVE 2', 2])
  sign(); commitSetDayApproved(0, true); expect(dayApproved(0)).toBe(true)
  leave('sc'); await reload(be)
  expect([night().standalone, night().kind, night().label, night().night, night().wasNight]).toEqual([true, 'sc', 'SC', false, true])
  expect([night().intimes, dayShownPendCount(0)]).toEqual([lines, 1])
  sign(); expect((commitPublishALDay(0) as any).ok).toBe(true); await reload(be)
  expect([night().wasNight, dayShownPendCount(0)]).toEqual([true, 0])
  leave('WAVE 2'); await reload(be)
  expect([night().standalone, night().kind, night().label, night().night, 'wasNight' in night()]).toEqual([undefined, undefined, 'WAVE 2', true, false])
  expect([night().intimes, dayShownPendCount(0)]).toEqual([lines, 1])
})
