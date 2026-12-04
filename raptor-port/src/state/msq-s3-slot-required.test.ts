// @vitest-environment jsdom
/* NO COMMAND MAKES A SQUADRON'S ROW WITH NO STARTING SLOT (chat A282's fix round 1 — the fresh Opus reader's finding 2
   of step BL1, with his proof test; the security reader's two wording gaps; his D2652 N2 b "each squadron starting on a
   colour of its own", D2731 Q3c "one starting colour on every screen").
   THE FAULT: the commit gate checked a slot only where one was written. A NEW squadron's row written with none — a
   hand-made command, another device's change — was saved, and read the lowest slot nobody held. That reading is not
   kept anywhere: it moves the day a lower slot frees. So Saber makes 151 (slot 4), a squadron 152 is written elsewhere
   with no slot (it reads 5), and Saber's Undo of his own "+ New squadron" 151 — which would free 4 and so move 152 —
   was refused, every time he pressed it.
   THE RULE AS FIXED (state/perms.ts unitRowViolation, with docs/data-model.md §11 — together, D200), for whoever
   writes — a master admin's hand-made command and another device's change alike:
     - a NEW squadron's row carries a starting slot, or the command is refused;
     - a squadron standing with a KEPT slot keeps it written: a command that takes it off the row is refused (the twin
       road to the same slotless row — the fix round's own check, seen failing as the first was);
     - a row saved before slots were kept (5 Dec 26) has none and may stay so: it still reads its slot by the one fixed
       rule (state/units-model.ts slotsIn), is never refused for having none and never shifts.
   Every road a squadron's row arrives by is below, each with what the rule asks of it: "+ New squadron" and its Undo
   and Redo; a hand-made command; another device's change; the demo's seeded squadrons; a row saved before slots (a
   shared store's first boot is not a command — it writes slot 1, src/boot.test.ts).
   The world: three squadrons (test-support/msq-world.ts withThird) — 142 slot 1, 149 slot 2, 150 slot 3. */
import { describe, it, expect } from 'vitest'
import { withThird, third, signInAs, signOut, ACCT, PID, mem } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { addUnit, unitsLoad, unitById, unitSlot, unitRows, todayIso } from './units'
import { UNIT_PFX, UNITPLACE_PFX, GRANT_PFX } from './units-model'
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
const said = (r: any): string => String(r?.message ?? r?.reason ?? '')
const slots = () => Object.fromEntries(unitRows().units.map(u => [u.num, unitSlot(u.id)]))
/* "+ New squadron" through its door, by Saber — signed in once a test: a sign-in starts a fresh Undo list (D148) */
const make = (num: string): string => {
  if (!SESSION) signInAs('saber')
  const r = addUnit(num, 'p1', ACCT.hunter)
  expect(r.ok, `${num} made: ${JSON.stringify(r)}`).toBe(true)
  reload()
  return String(r.id)
}
/* the rows of a squadron made past the door: its row, its place, its first admin's Plan */
function writeSquadron(id: string, row: Record<string, unknown>): void {
  store.set(UNIT_PFX + id, row)
  store.set(UNITPLACE_PFX + 'up' + id, { id: 'up' + id, unit: id, place: 'p1', from: todayIso() })
  store.set(GRANT_PFX + 'g' + id, { id: 'g' + id, account: ACCT.hunter, unit: id, level: 'admin', from: todayIso(), fromAt: Date.now() })
}
/* …by a master admin's hand-made command, on this device */
const handMade = (id: string, row: Record<string, unknown>): any => commitSettingsIntent('unit.add', null, () => writeSquadron(id, row))
/* …one row rewritten past every door, on this device */
const rewrite = (id: string, row: Record<string, unknown>): any => commitSettingsIntent('unit.add', null, () => { store.set(UNIT_PFX + id, row) })
/* …and as ANOTHER DEVICE'S change: a master admin's command arriving from elsewhere — judged by the same gate, never an
   Undo step of the man at this device */
const elsewhere = (apply: () => void): any => commitAs({
  type: 'unit.add', scope: { module: 'settings' }, meta: null,
  apply(txn: any) { txn.enlist(settingsStore); apply() },
} as any, { actor: { id: ACCT.saber, role: 'admin', personId: PID.saber, session: null }, origin: 'remote' })
const storedKey = (id: string): string => Object.keys(mem).find(k => k.endsWith(UNIT_PFX + id))!
const storedUnit = (id: string): any => JSON.parse(mem[storedKey(id)]!)

describe('the Opus reader\'s proof — Saber\'s Undo of his own "+ New squadron" is never blocked by a squadron written elsewhere', () => {
  /* (slotless-row-blocks-undo.test.ts, both its cases; the slotless one now ends in the refusal the fix makes, and the
     Undo — the reader's own assertion, the one seen failing — is asked first) */
  for (const slot of [5, undefined]) it(`a squadron made elsewhere ${slot ? 'ON slot 5 (control: saved, and the Undo goes)' : 'with NO slot: refused, and the Undo goes'} -- Saber's Undo of 151`, () => {
    const u151 = make('151')
    expect(unitSlot(u151)).toBe(4)
    const id = 'uzz152'
    const r = elsewhere(() => writeSquadron(id, { id, num: '152', kind: 'sqn', ...(slot ? { slot } : {}) }))
    reload()
    const undo = globalUndo()
    unitsLoad()
    expect(unitById(u151), 'undo said: ' + JSON.stringify(undo) + ' -- ' + 'Saber\'s Undo of his own "+ New squadron" took 151 away').toBeUndefined()
    if (slot) {
      expect(okOf(r), 'the control saves: ' + JSON.stringify(r)).toBe(true)
      expect(unitSlot(id)).toBe(5)
    } else {
      expect(okOf(r), 'a new squadron with no slot is refused').toBe(false)
      expect(said(r)).toMatch(/new squadron with no starting slot/)
      expect(unitById(id), 'nothing of it saved').toBeUndefined()
    }
  })
})

describe('a NEW squadron\'s row with no slot — refused, whoever writes it', () => {
  it('a master admin\'s hand-made command: refused in the rule\'s words, nothing saved, nobody\'s slot moved; (control) the same with a free slot is saved', () => {
    signInAs('saber')
    const r = handMade('ux7', { id: 'ux7', num: '154', kind: 'sqn' })
    reload()
    expect(okOf(r)).toBe(false)
    expect(said(r)).toMatch(/new squadron with no starting slot \(unit:ux7\)/)
    expect(unitById('ux7')).toBeUndefined()
    expect(slots()).toEqual({ '142': 1, '149': 2, '150': 3 })
    const c = handMade('ux7', { id: 'ux7', num: '154', kind: 'sqn', slot: 4 })
    reload()
    expect(okOf(c), JSON.stringify(c)).toBe(true)
    expect(slots()).toEqual({ '142': 1, '149': 2, '150': 3, '154': 4 })
  })
  it('another device\'s change: refused the same; (control) with a free slot it lands', () => {
    signInAs('saber')
    const r = elsewhere(() => writeSquadron('ux8', { id: 'ux8', num: '155', kind: 'sqn' }))
    reload()
    expect(okOf(r)).toBe(false)
    expect(unitById('ux8')).toBeUndefined()
    const c = elsewhere(() => writeSquadron('ux8', { id: 'ux8', num: '155', kind: 'sqn', slot: 9 }))
    reload()
    expect(okOf(c), JSON.stringify(c)).toBe(true)
    expect(unitSlot('ux8')).toBe(9)
  })
})

describe('the twin road — a KEPT slot taken off a standing squadron\'s row: refused too', () => {
  it('151 made (slot 4), 152 made elsewhere on slot 5, then 152\'s slot taken off elsewhere: refused — and Saber\'s Undo of 151 goes through', () => {
    const u151 = make('151')
    const id = 'uzz152'
    expect(okOf(elsewhere(() => writeSquadron(id, { id, num: '152', kind: 'sqn', slot: 5 })))).toBe(true)
    reload()
    const off = elsewhere(() => { store.set(UNIT_PFX + id, { id, num: '152', kind: 'sqn' }) })
    reload()
    const undo = globalUndo()
    unitsLoad()
    expect(unitById(u151), 'undo said: ' + JSON.stringify(undo) + ' -- Saber\'s Undo of his own "+ New squadron" took 151 away').toBeUndefined()
    expect(okOf(off), 'the slot may not be taken off').toBe(false)
    expect(said(off)).toMatch(/starting slot taken off its row \(unit:uzz152\)/)
    expect(storedUnit(id).slot, 'still kept on its row').toBe(5)
  })
  it('by hand on this device: 150\'s slot taken off is refused; (control) its number changed, the slot kept, is saved', () => {
    signInAs('saber')
    const row = storedUnit(third.u150)
    const off = rewrite(third.u150, { id: row.id, num: row.num, kind: row.kind })
    reload()
    expect(okOf(off)).toBe(false)
    expect(storedUnit(third.u150).slot).toBe(3)
    const renum = rewrite(third.u150, { ...row, num: '160' })
    reload()
    expect(okOf(renum), JSON.stringify(renum)).toBe(true)
    expect([unitById(third.u150)!.num, unitSlot(third.u150)]).toEqual(['160', 3])
  })
})

describe('"+ New squadron" through the door — its Undo and Redo, both ways', () => {
  it('made (slot 4) → Undo: gone → Redo: back on slot 4, the same colour → Undo again: gone; the others never moved', () => {
    const before = ['u142', 'u149', third.u150].map(u => [unitSlot(u), colourOf(null, u)])
    const id = make('151')
    const c4 = colourOf(null, id)
    expect(storedUnit(id).slot, 'the door writes it on the row').toBe(4)
    const u1 = globalUndo(); reload()
    expect(u1.ok, JSON.stringify(u1)).toBe(true)
    expect(unitById(id)).toBeUndefined()
    const r1 = globalRedo(); reload()
    expect(r1.ok, JSON.stringify(r1)).toBe(true)
    expect([unitSlot(id), storedUnit(id).slot, colourOf(null, id)]).toEqual([4, 4, c4])
    const u2 = globalUndo(); reload()
    expect(u2.ok, JSON.stringify(u2)).toBe(true)
    expect(unitById(id)).toBeUndefined()
    expect(['u142', 'u149', third.u150].map(x => [unitSlot(x), colourOf(null, x)])).toEqual(before)
  })
  it('two made, the first undone last: 152 (slot 5) undone, then 151 (slot 4) undone, then both redone — each back on its own slot', () => {
    const a = make('151'), b = make('152')
    expect([unitSlot(a), unitSlot(b)]).toEqual([4, 5])
    expect(globalUndo().ok).toBe(true); expect(globalUndo().ok).toBe(true); reload()
    expect([unitById(a), unitById(b)]).toEqual([undefined, undefined])
    expect(globalRedo().ok).toBe(true); expect(globalRedo().ok).toBe(true); reload()
    expect([unitSlot(a), unitSlot(b)]).toEqual([4, 5])
  })
})

describe('the demo\'s seeded squadrons (142 slot 1, 149 slot 2 — held in memory, no stored row)', () => {
  it('142\'s row first written by hand with NO slot: refused — its kept slot would be taken off; it reads 1 as before', () => {
    signInAs('saber')
    const r = rewrite('u142', { id: 'u142', num: '142', kind: 'sqn' })
    reload()
    expect(okOf(r)).toBe(false)
    expect(said(r)).toMatch(/starting slot taken off its row \(unit:u142\)/)
    expect([unitSlot('u142'), unitSlot('u149'), unitSlot(third.u150)]).toEqual([1, 2, 3])
  })
  it('(control) 142\'s row first written by hand WITH its slot 1: saved, nothing moves', () => {
    signInAs('saber')
    const r = rewrite('u142', { id: 'u142', num: '142', kind: 'sqn', slot: 1 })
    reload()
    expect(okOf(r), JSON.stringify(r)).toBe(true)
    expect([unitSlot('u142'), unitSlot('u149'), unitSlot(third.u150)]).toEqual([1, 2, 3])
  })
})

describe('a row saved before slots were kept — never refused, never shifted', () => {
  /* 151 as a store saved before 5 Dec 26 holds it: its row with no slot, in a session that did not make it (the Undo
     list is a session's own and does not outlast a reload) */
  function olderRow(): string {
    const id = make('151')
    const row = storedUnit(id)
    mem[storedKey(id)] = JSON.stringify({ id: row.id, num: row.num, kind: row.kind })
    signOut(); reload(); settleWorld()
    signInAs('saber')
    expect(globalUndo(), 'a new session: the step that made it is not his to undo').toMatchObject({ ok: false })
    expect(unitById(id), 'the row as stored then').toEqual({ id, num: '151', kind: 'sqn' })
    return id
  }
  it('it reads its slot by the one fixed rule — the lowest no kept slot holds', () => {
    const id = olderRow()
    expect(unitSlot(id)).toBe(4)
    expect(slots()).toEqual({ '142': 1, '149': 2, '150': 3, '151': 4 })
  })
  it('"+ New squadron" after it takes the slot above; its Undo and Redo go through; the older row stays on 4 throughout', () => {
    const id = olderRow()
    const u152 = make('152')
    expect([unitSlot(id), unitSlot(u152)]).toEqual([4, 5])
    const u = globalUndo(); reload()
    expect(u.ok, JSON.stringify(u)).toBe(true)
    expect([unitSlot(id), unitById(u152)]).toEqual([4, undefined])
    const r = globalRedo(); reload()
    expect(r.ok, JSON.stringify(r)).toBe(true)
    expect([unitSlot(id), unitSlot(u152)]).toEqual([4, 5])
  })
  it('its row rewritten with still no slot (its number corrected by hand): saved — never refused for having none; it stays on 4', () => {
    const id = olderRow()
    signInAs('saber')
    const r = rewrite(id, { id, num: '161', kind: 'sqn' })
    reload()
    expect(okOf(r), JSON.stringify(r)).toBe(true)
    expect([unitById(id)!.num, unitSlot(id)]).toEqual(['161', 4])
  })
  it('the slot it reads written onto it by hand: saved; that step\'s Undo puts the row back as it was — not refused — and it still reads 4', () => {
    const id = olderRow()
    signInAs('saber')
    const r = rewrite(id, { id, num: '151', kind: 'sqn', slot: 4 })
    reload()
    expect(okOf(r), JSON.stringify(r)).toBe(true)
    expect(storedUnit(id).slot).toBe(4)
    const u = globalUndo(); reload()
    expect(u.ok, JSON.stringify(u)).toBe(true)
    expect(storedUnit(id).slot, 'the row as it was').toBeUndefined()
    expect(unitSlot(id)).toBe(4)
  })
  it('another slot than the one it reads written onto it: refused (a standing squadron\'s slot never moves)', () => {
    const id = olderRow()
    signInAs('saber')
    const r = rewrite(id, { id, num: '151', kind: 'sqn', slot: 8 })
    reload()
    expect(okOf(r)).toBe(false)
    expect(unitSlot(id)).toBe(4)
  })
})
