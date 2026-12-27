// @vitest-environment jsdom
/* A CLASH OF STARTING SLOTS ALREADY IN THE STORE IS BLAMED ON NO LATER COMMAND (chat A282's fix round 1 — the fresh Opus
   reader's finding 3 of step BL1, with his proof test; his D2652 N2 b, D2731 Q3c).
   THE FAULT: the gate's rule (state/units-model.ts slotBreach) looked for ANY two squadrons kept on one slot in the rows
   after a command — not only a pair the command put there. No command can store such a pair today (the gate refuses
   it, from another device too). But once a shared store lets two master admins' "+ New squadron" both land — each
   having read "the lowest slot nobody holds" from its own rows, so both on one slot — every later command touching a
   squadron's row was refused, every "+ New squadron" among them, for good.
   THE RULE AS FIXED: a pair kept on one slot is a breach only where the command MAKES it — where the two were not both
   kept on that slot before it. A pair that stood before is nobody's to answer for. The rule's other half is untouched:
   no command changes the slot a standing squadron reads.
   The clash is planted straight into the saved rows here, as a shared store would hold it; the colours stay apart
   meanwhile because the later of the two reads as having no slot (slotsIn). The world: three squadrons
   (test-support/msq-world.ts withThird) — 142 slot 1, 149 slot 2, 150 slot 3. */
import { describe, it, expect } from 'vitest'
import { withThird, signInAs, ACCT, PID, mem } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { addUnit, unitsLoad, unitById, unitSlot, todayIso } from './units'
import { UNIT_PFX, UNITPLACE_PFX, GRANT_PFX, slotBreach } from './units-model'
import { settingsStore, commitSettingsIntent } from './people-settings-commit'
import { accountsLoad } from './accounts'
import { colourOf } from './sqncolour'
import { store } from '../engine/hooks'
import { commitAs } from '../command/commit'
import { globalUndo, globalRedo } from '../undo/timeline'
import { SESSION } from './auth'

withThird()

const reload = (): void => { unitsLoad(); accountsLoad() }
const okOf = (r: any): boolean => !!r && !('queued' in r) && r.ok !== false
const make = (num: string) => {
  if (!SESSION) signInAs('saber')
  const r = addUnit(num, 'p1', ACCT.hunter)
  reload()
  return r
}
const elsewhere = (apply: () => void): any => commitAs({
  type: 'unit.add', scope: { module: 'settings' }, meta: null,
  apply(txn: any) { txn.enlist(settingsStore); apply() },
} as any, { actor: { id: ACCT.saber, role: 'admin', personId: PID.saber, session: null }, origin: 'remote' })
const rewrite = (id: string, row: Record<string, unknown>): any => commitSettingsIntent('unit.add', null, () => { store.set(UNIT_PFX + id, row) })
const storedKey = (id: string): string => Object.keys(mem).find(k => k.endsWith(UNIT_PFX + id))!
const storedUnit = (id: string): any => JSON.parse(mem[storedKey(id)]!)
/* 151 made here by Saber (slot 4), 152 arriving from another device (slot 5) — then 152's saved row put on slot 4 too,
   past every command, as two devices' "+ New squadron" landing together would leave it */
function clash(): { u151: string; u152: string } {
  const a = make('151')
  expect(a.ok, JSON.stringify(a)).toBe(true)
  const u151 = String(a.id), u152 = 'uzz152'
  expect(okOf(elsewhere(() => {
    store.set(UNIT_PFX + u152, { id: u152, num: '152', kind: 'sqn', slot: 5 })
    store.set(UNITPLACE_PFX + 'up' + u152, { id: 'up' + u152, unit: u152, place: 'p1', from: todayIso() })
    store.set(GRANT_PFX + 'g' + u152, { id: 'g' + u152, account: ACCT.hunter, unit: u152, level: 'admin', from: todayIso(), fromAt: Date.now() })
  }))).toBe(true)
  mem[storedKey(u152)] = JSON.stringify({ ...storedUnit(u152), slot: 4 })
  reload(); settleWorld()
  expect([storedUnit(u151).slot, storedUnit(u152).slot], 'the clash as stored').toEqual([4, 4])
  expect([unitSlot(u151), unitSlot(u152)], 'read apart: the later of the two as having none').toEqual([4, 5])
  return { u151, u152 }
}

describe('the pure rule (units-model.ts slotBreach)', () => {
  const U = (id: string, num: string, slot?: number) => ({ id, num, kind: 'sqn' as const, ...(slot ? { slot } : {}) })
  /* (the Opus reader's proof, slot-clash-blocks-new-squadron.test.ts, as he wrote it) */
  it('pure rule: a duplicate already in the store is blamed on a command that only adds a squadron on a free slot', () => {
    const before = { units: [
      { id: 'u142', num: '142', kind: 'sqn' as const, slot: 1 }, { id: 'u149', num: '149', kind: 'sqn' as const, slot: 2 },
      { id: 'ua', num: '151', kind: 'sqn' as const, slot: 3 }, { id: 'ub', num: '152', kind: 'sqn' as const, slot: 3 },
    ] }
    const after = { units: [...before.units, { id: 'uc', num: '153', kind: 'sqn' as const, slot: 5 }] }
    expect(slotBreach(before, after)).toBeNull()
  })
  const stood = { units: [U('u142', '142', 1), U('u149', '149', 2), U('ua', '151', 3), U('ub', '152', 3)] }
  it('a squadron taken away beside the stored clash, or one of the clashing two rewritten with its slot kept: no breach', () => {
    const more = { units: [...stood.units, U('uc', '153', 5)] }
    expect(slotBreach(more, stood), '153 taken away').toBeNull()
    expect(slotBreach(stood, { units: [U('u142', '142', 1), U('u149', '149', 2), U('ua', '161', 3), U('ub', '152', 3)] }), '151 renumbered').toBeNull()
  })
  it('a clash the command MAKES is still a breach — a new squadron onto the clashing slot, whatever its id; a standing one moved onto it', () => {
    expect(slotBreach(stood, { units: [...stood.units, U('uc', '153', 3)] }), 'a third onto slot 3, a later id').toMatch(/one starting slot/)
    expect(slotBreach(stood, { units: [...stood.units, U('u9', '153', 3)] }), 'a third onto slot 3, an earlier id').toMatch(/one starting slot/)
    expect(slotBreach(stood, { units: [U('u142', '142', 1), U('u149', '149', 3), U('ua', '151', 3), U('ub', '152', 3)] }), '149 moved onto it').toMatch(/starting slot/)
    const clean = { units: [U('u142', '142', 1), U('u149', '149', 2), U('ua', '151', 3)] }
    expect(slotBreach(clean, { units: [...clean.units, U('ub', '152', 3)] }), 'the plain case, as before the fix').toMatch(/one starting slot/)
  })
  it('the other half is untouched: beside a stored clash, a standing squadron\'s read slot still may not change', () => {
    expect(slotBreach(stood, { units: [U('u142', '142', 1), U('u149', '149', 7), U('ua', '151', 3), U('ub', '152', 3)] })).toMatch(/starting slot changed/)
  })
})

describe('end to end — 151 and 152 both stored on slot 4', () => {
  it('"+ New squadron" 153 is saved, on the lowest slot nobody reads; its Undo and its Redo go through; nobody\'s slot or colour moves', () => {
    const { u151, u152 } = clash()
    const before = [u151, u152].map(u => [unitSlot(u), colourOf(null, u)])
    const made = make('153')
    expect(made.ok, '153 made: ' + JSON.stringify(made)).toBe(true)
    const u153 = String(made.id)
    expect(unitSlot(u153)).toBe(6)
    const u = globalUndo(); reload()
    expect(u.ok, JSON.stringify(u)).toBe(true)
    expect(unitById(u153)).toBeUndefined()
    const r = globalRedo(); reload()
    expect(r.ok, JSON.stringify(r)).toBe(true)
    expect(unitSlot(u153)).toBe(6)
    expect([u151, u152].map(x => [unitSlot(x), colourOf(null, x)])).toEqual(before)
  })
  it('one of the clashing two rewritten by hand, its slot kept (its number corrected): saved', () => {
    const { u151 } = clash()
    const r = rewrite(u151, { ...storedUnit(u151), num: '161' })
    reload()
    expect(okOf(r), JSON.stringify(r)).toBe(true)
    expect([unitById(u151)!.num, unitSlot(u151)]).toEqual(['161', 4])
  })
  it('a THIRD squadron written by hand onto the clashing slot: refused — that clash is the command\'s own', () => {
    clash()
    const r: any = commitSettingsIntent('unit.add', null, () => {
      store.set(UNIT_PFX + 'ux9', { id: 'ux9', num: '154', kind: 'sqn', slot: 4 })
      store.set(UNITPLACE_PFX + 'upux9', { id: 'upux9', unit: 'ux9', place: 'p1', from: todayIso() })
      store.set(GRANT_PFX + 'gux9', { id: 'gux9', account: ACCT.hunter, unit: 'ux9', level: 'admin', from: todayIso(), fromAt: Date.now() })
    })
    reload()
    expect(okOf(r)).toBe(false)
    expect(String(r.message)).toMatch(/two squadrons on one starting slot/)
    expect(unitById('ux9')).toBeUndefined()
  })
  it('the later of the two given, by hand, the slot it reads (5): saved — the clash is mended and nobody moves', () => {
    const { u151, u152 } = clash()
    const r = rewrite(u152, { ...storedUnit(u152), slot: 5 })
    reload()
    expect(okOf(r), JSON.stringify(r)).toBe(true)
    expect([storedUnit(u151).slot, storedUnit(u152).slot, unitSlot(u151), unitSlot(u152)]).toEqual([4, 5, 4, 5])
  })
  /* A PIN OF WHAT STANDS, FOR THE DATABASE STEP — not this fix's to change, and reported (the fix round's report). With
     the clash stored, taking away the EARLIER of the two would hand its slot to the later one, whose reading (and so
     its colour on every bell) would move: the rule's other half refuses that, so Saber's Undo of his own "+ New
     squadron" 151 is refused while the clash stands. It cannot arise today — no command stores a clash — and the
     shared store's own guard is the squadron table's unique slot column (docs/data-model.md §Unit). */
  it('pin (as it stands): with the clash stored, Saber\'s Undo of "+ New squadron" 151 — the earlier of the two — is refused; 152 would otherwise move from 5 to 4', () => {
    const { u151, u152 } = clash()
    const u = globalUndo(); reload()
    expect(u.ok).toBe(false)
    expect([!!unitById(u151), unitSlot(u152)]).toEqual([true, 5])
  })
})
