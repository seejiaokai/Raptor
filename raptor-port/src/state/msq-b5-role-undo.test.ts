// @vitest-environment jsdom
/* B5 (Fable 4, its last point; Opus shape 2): a blue/red answer's change id carries no squadron, and persist.ts's
   insights.role mapper qualifies it with the squadron IN VIEW at write time. An answer given on 142's schedule, then the
   schedule switched to 149 and Undo pressed: the step passes timeline.ts inUnitView (no unit in its ids), and its Undo
   writes 149's row and leaves 142's answer stored. D148: Undo steps back the person's own change — the right one, never
   a phantom in another squadron. Harness as state/mission-role-persist.test.ts. Latent until the "149 ▾" pick calls
   switchUnit (step 5), as the reader says. */
import { beforeEach, afterEach, it, expect, vi } from 'vitest'
import { MemoryBackend } from '../storage/memory'
import { bootStorage } from '../storage/boot'
import { makeSchema, schemaJSON } from '../storage/schema'
import { settingsAdapter } from '../storage/adapters'
import type { Postman } from '../storage/postman'
import { hydrate, wirePersist } from '../state/persist'
import { initStore, writeText, switchUnit, forgetUnitPlans } from '../state/store'
import { DAYS } from '../engine/data'
import { SCHED } from '../engine/publish'
import { storeBackend } from '../engine/hooks'
import { UNIT, BOOT_UNIT } from '../engine/unitview'
import { setSession } from '../state/auth'
import { setPage, DPREV } from '../state/view'
import { setMissionTracking } from '../engine/insights-config'
import { roleTarget, setMissionRole } from '../state/mission-roles'
import { schedWrite, SCHED_TYPES, schedBaselineClean } from '../state/sched-commit'
import { installGlobalUndo } from '../state/undo-wire'
import { globalUndo } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import '../tracker/fold'
const baseline = JSON.stringify(DAYS)
let postman: Postman
async function boot(be: MemoryBackend) {
  const result = await bootStorage(be); postman = result.postman
  storeBackend.impl = settingsAdapter(result.wb); hydrate(result.wb); initStore(); wirePersist(result.wb)
  return result
}
beforeEach(() => { vi.useFakeTimers(); DAYS.splice(0, DAYS.length, ...JSON.parse(baseline)); Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, orig: {}, cur: {}, retired: {}, signBind: {}, drafts: {}, curDraft: {}, correcting: {} }); setSession({ user: 'ad', role: 'admin' }); setPage('editsched'); DPREV.clear(); _resetTimeline(); installGlobalUndo() })
afterEach(async () => { if (UNIT !== BOOT_UNIT) switchUnit(BOOT_UNIT); forgetUnitPlans(); if (postman) { const pending = postman.flush(); await vi.advanceTimersByTimeAsync(1500); await pending; postman.detach() } vi.useRealTimers(); _resetTimeline(); storeBackend.impl = null; DAYS.splice(0, DAYS.length, ...JSON.parse(baseline)) })

it("an answer given on 142's schedule, Undo pressed with 149 in view: never a 149 row written, 142's never left stale", async () => {
  const be = new MemoryBackend(); be.seed({ settings: { schema: schemaJSON(makeSchema(6, true)) } })
  const { wb } = await boot(be)
  setMissionTracking(true)
  schedWrite(SCHED_TYPES.mutate, () => { DAYS.forEach(d => { d.waves = [] }); DAYS[0].waves = [{ label: '1', night: false, intimes: [], formations: [{ rid: 'role-b5', cs: 'VIPER', msn: 'ACM', to: '0900', ld: '1000', br: '0800', area: '', aircraft: [{ p: 'bane', w: '', area: '', opts: [], rmks: 'DS FOR EAGLE' }] }] }] as any })
  writeText('fr:0.0.0.0', 'DS FROM VIPER'); schedBaselineClean(); await postman.flush(); _resetTimeline(); installGlobalUndo()
  const t = roleTarget(0, 'role-b5')!
  setMissionRole(t, 'red')
  await postman.flush()
  expect(wb.get('settings', 'u142@missionrole:' + t.id)).toContain('"red"')
  switchUnit('u149')
  const r: any = globalUndo()
  await postman.flush()
  expect(wb.get('settings', 'u149@missionrole:' + t.id), 'a row written into 149').toBeNull()
  if (r && r.ok) expect(wb.get('settings', 'u142@missionrole:' + t.id), "Undo said done, 142's answer still stored").toBeNull()
})

/* ── Held-by-tests cases (chat A279, 5 Dec 26, D3306 / D3307): each holds one claim of a rulings-page line whole; docs/held-by-tests.md names them ── */
it('D521 D522 — blue/red tracking is each squadron\'s own: On for 142 leaves 149 Off, switching back keeps each, and Insights follows the squadron in view', async () => {
  const be = new MemoryBackend(); be.seed({ settings: { schema: schemaJSON(makeSchema(6, true)) } })
  await boot(be)
  /* no import lines added: the reader of the setting and Insights' own computation */
  const { missionTracking } = await import('../engine/insights-config')
  const { computeInsights } = await import('../engine/insights')
  /* one flyer in an ACM (blue) and a RED (red) — a split whenever tracking is On */
  const week = () => schedWrite(SCHED_TYPES.mutate, () => { DAYS.forEach(d => { d.waves = [] }); DAYS[0].waves = [{ label: '1', night: false, intimes: [], formations: [
    { rid: 'held-acm', cs: 'VIPER', msn: 'ACM', to: '0900', ld: '1000', br: '0800', area: '', aircraft: [{ p: 'bane', w: '', area: '', opts: [], rmks: '' }] },
    { rid: 'held-red', cs: 'COBRA', msn: 'RED', to: '1100', ld: '1200', br: '1000', area: '', aircraft: [{ p: 'bane', w: '', area: '', opts: [], rmks: '' }] }] }] as any })
  const bane = () => computeInsights().flyers.find((p: any) => p.id === 'bane')
  setMissionTracking(true); week()
  expect(bane()?.roleMix, "142 On: its Insights splits bane's bar").toEqual({ blue: 1, red: 1, unresolved: 0, standby: 0 })
  switchUnit('u149')
  expect(missionTracking(), "149 reads its own setting: Off, though 142's is On").toBe(false)
  /* the squadron in view asserted by its id (Astra 9, Opus F12), not by which demo flyer heads its list. 149's own seeded
     week stays in view: a week of the case's own written with 149 in view did not show in 149's Insights (tried, 5 Dec 26),
     so the case cannot cheaply set one. What it can hold without a demo name: the week in view is not 142's (whose
     only flyer is bane, twice — the case's own week above), it has flyers, and every one of them follows 149's setting. */
  expect(UNIT, "guard: 149 is the squadron in view").toBe('u149')
  const off149: any = computeInsights()
  expect(off149.flyers.length, "guard: 149's week in view has flyers").toBeGreaterThan(0)
  expect(off149.flyers.map((p: any) => [p.id, p.n]), "guard: the week in view is not 142's").not.toEqual([['bane', 2]])
  /* Astra 8 (second read): "not the case's own 142 list" let 142's ordinary seed week through as 149's. Every flyer in
     view must belong to 149 on the week's date — by the squadron-of-record lookup, no callsign named. */
  const { homeOn } = await import('../state/units')
  expect(off149.flyers.every((p: any) => homeOn(p.id, '2026-07-13') === 'u149'), "guard: 149's week in view holds only 149's own flyers").toBe(true)
  expect(off149.flyers.filter((p: any) => p.roleMix), "149 Off: its Insights draws no split for anyone").toHaveLength(0)
  setMissionTracking(true)
  expect(computeInsights().flyers[0]?.roleMix, "149 turned On: its Insights now counts blue/red").toBeDefined()
  expect(computeInsights().flyers.filter((p: any) => !p.roleMix), "149 turned On: every one of its flyers is counted blue/red").toHaveLength(0)
  switchUnit('u142')
  expect(missionTracking(), "back on 142: still On").toBe(true)
  setMissionTracking(false)
  switchUnit('u149')
  expect(missionTracking(), "142 turned Off leaves 149's On as it was").toBe(true)
})
/* The rescue round (chat A279, 5 Dec 26 — Astra 1, Opus 2): D530's "the answer is saved" — written to the stored rows */
it('D530 — a blue/red answer is saved: its stored row holds the side chosen', async () => {
  const be = new MemoryBackend(); be.seed({ settings: { schema: schemaJSON(makeSchema(6, true)) } })
  const { wb } = await boot(be)
  setMissionTracking(true)
  schedWrite(SCHED_TYPES.mutate, () => { DAYS.forEach(d => { d.waves = [] }); DAYS[0].waves = [{ label: '1', night: false, intimes: [], formations: [{ rid: 'role-saved', cs: 'VIPER', msn: 'ACM', to: '0900', ld: '1000', br: '0800', area: '', aircraft: [{ p: '', w: '', area: '', opts: [], rmks: 'DS FOR EAGLE' }] }] }] as any })
  schedBaselineClean(); await postman.flush()
  const t = roleTarget(0, 'role-saved')!
  expect(t, 'set-up: the formation needs an answer').toBeTruthy()
  expect(wb.get('settings', 'u142@missionrole:' + t.id), 'set-up: nothing stored before the answer').toBeNull()
  setMissionRole(t, 'red')
  await postman.flush()
  expect(JSON.parse(String(wb.get('settings', 'u142@missionrole:' + t.id)))?.side, 'the answer is saved: its stored row holds Red').toBe('red')
  /* the whiteboard is memory only — the claim is that the answer reaches the store a reload reads from */
  expect(JSON.parse(be.peek('settings', 'u142@missionrole:' + t.id) ?? 'null')?.side, 'the backend stored the chosen Red answer').toBe('red')
})
