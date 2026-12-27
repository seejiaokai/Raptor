// @vitest-environment jsdom
/* A SQUADRON'S STARTING SLOT — WRITTEN WHEN IT IS MADE, NEVER MOVED (the bell section's step BL1, the starts' half; the
   step-0 read docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md F3; his D2652 N2 b "each squadron starting
   on a colour of its own, no two alike", D2731 Q3c "one starting colour on every screen").
   The slot is what a squadron's starting colour on the bell is read from (state/sqncolour.ts startColour). It is kept
   on the squadron's own row — `slot`, a whole number from 1 — written by the one door that makes a squadron
   (state/units.ts addUnit: the lowest slot no squadron holds), never worked out from its number. This file holds:
     - the door: 142 slot 1, 149 slot 2, the third made slot 3, the next the next — whatever their numbers;
     - a row stored before slots were kept (state/units-model.ts slotsIn): read by one rule that never moves it;
     - the commit gate (state/perms.ts unitRowViolation, with docs/data-model.md §11 — together): no command leaves two
       squadrons on one slot, and none changes the slot a standing squadron reads — for anyone, a master admin too.
       (How the gate treats a squadron's NUMBER — its shape alone, a master admin's to change — is the control beside it:
       a number may be corrected, a slot may not move, because a colour that shifts is the fault this prevents.)
   Each seen failing on the code before the step. The world: three squadrons (test-support/msq-world.ts withThird — his
   D2630): 150 made by Saber on Mon 13 Jul, Mako its first admin; Hunter 142's admin with Plan of 149 and View of 150. */
import { describe, it, expect } from 'vitest'
import { withThird, third, signInAs, signOut, ACCT, mem } from '../test-support/msq-world'
import { addUnit, unitRows, unitsLoad, unitSlot, unitById, todayIso } from './units'
import { UNIT_PFX, UNITPLACE_PFX, GRANT_PFX, slotsIn, nextSlot, slotBreach, validUnit, type Unit } from './units-model'
import { commitSettingsIntent } from './people-settings-commit'
import { store } from '../engine/hooks'
import { globalUndo } from '../undo/timeline'

withThird()

const make = (num: string) => {
  signInAs('saber')
  const r = addUnit(num, 'p1', ACCT.hunter)
  expect(r.ok, `${num} made: ${JSON.stringify(r)}`).toBe(true)
  return String(r.id)
}
const storedUnit = (id: string): any => {
  const k = Object.keys(mem).find(x => x.endsWith(UNIT_PFX + id))
  return k ? JSON.parse(mem[k]!) : null
}
const slots = () => Object.fromEntries(unitRows().units.map(u => [u.num, unitSlot(u.id)]))
/* a squadron written past the door, as a master admin's hand-made command: its row, its place, its first admin's Plan */
function handMade(id: string, row: Record<string, unknown>) {
  return commitSettingsIntent('unit.add', null, () => {
    store.set(UNIT_PFX + id, row)
    store.set(UNITPLACE_PFX + 'up' + id, { id: 'up' + id, unit: id, place: 'p1', from: todayIso() })
    store.set(GRANT_PFX + 'g' + id, { id: 'g' + id, account: ACCT.hunter, unit: id, level: 'admin', from: todayIso(), fromAt: Date.now() })
  }) as any
}
/* one row rewritten past every door */
const rewrite = (id: string, row: Record<string, unknown>) => commitSettingsIntent('unit.add', null, () => { store.set(UNIT_PFX + id, row) }) as any

describe('the door — a squadron\'s slot is written when it is made', () => {
  it('142 holds slot 1 and 149 slot 2 (the demo\'s two); 150, the third squadron made, slot 3 — kept on its own row in the store', () => {
    expect(slots()).toEqual({ '142': 1, '149': 2, '150': 3 })
    expect(storedUnit(third.u150), '150\'s stored row').toMatchObject({ id: third.u150, num: '150', kind: 'sqn', slot: 3 })
  })
  it('the next made takes the next unused slot, and the one after it the next', () => {
    const a = make('151'), b = make('152')
    expect(unitSlot(a)).toBe(4)
    expect(unitSlot(b)).toBe(5)
    expect(storedUnit(a).slot).toBe(4)
    expect(storedUnit(b).slot).toBe(5)
  })
  it('its number plays no part: a squadron made later with a LOWER number takes the next slot and moves nobody\'s (the step-0 read\'s F3)', () => {
    const u145 = make('145')
    expect(unitSlot(u145), '145, the fourth made').toBe(4)
    expect(slots()).toEqual({ '142': 1, '145': 4, '149': 2, '150': 3 })
  })
  it('the same after a reload and for whoever is signed in', () => {
    const u151 = make('151')
    const was = slots()
    signOut()
    unitsLoad()
    expect(slots(), 'read again from the store').toEqual(was)
    signInAs('hunter')
    expect(slots()).toEqual(was)
    expect(unitSlot(u151)).toBe(4)
  })
  it('"+ New squadron" taken back by Undo frees its slot; the next squadron made takes the lowest unused', () => {
    const u151 = make('151')
    expect(unitSlot(u151)).toBe(4)
    expect(globalUndo(), 'the Undo of "+ New squadron"').toBeTruthy()
    unitsLoad()
    expect(unitById(u151), '151 is gone').toBeUndefined()
    const u152 = make('152')
    expect(unitSlot(u152), 'the lowest slot nobody holds').toBe(4)
    expect(slots()).toMatchObject({ '142': 1, '149': 2, '150': 3 })
  })
  it('a squadron not in the store has no slot', () => {
    expect(unitSlot('unope')).toBeNull()
  })
})

describe('a row stored before slots were kept — read by one rule that never moves it', () => {
  const U = (id: string, num: string, slot?: number): Unit => ({ id, num, kind: 'sqn', ...(slot ? { slot } : {}) })
  it('rows with no slot take, in the order of their ids, the lowest slots no kept slot holds', () => {
    const r = { units: [U('u142', '142', 1), U('u149', '149', 2), U('umade2', '155'), U('umade1', '160')] }
    expect([...slotsIn(r)].sort()).toEqual([['u142', 1], ['u149', 2], ['umade1', 3], ['umade2', 4]])
    expect(nextSlot(r)).toBe(5)
  })
  it('a squadron made after them is given a slot above — and theirs stay where they were', () => {
    const before = { units: [U('u142', '142', 1), U('u149', '149', 2), U('umade1', '160'), U('umade2', '155')] }
    const after = { units: [...before.units, U('unew', '145', nextSlot(before))] }
    expect(slotsIn(after).get('unew')).toBe(5)
    for (const u of before.units) expect(slotsIn(after).get(u.id), u.num).toBe(slotsIn(before).get(u.id))
    expect(slotBreach(before, after), 'the gate\'s own rule passes it').toBeNull()
  })
  it('a stored first squadron with no slot, the demo\'s seeds off, reads slot 1 (a shared store\'s own first boot writes it)', () => {
    const r = { units: [U('u142', '142')] }
    expect(slotsIn(r).get('u142')).toBe(1)
    expect(nextSlot(r)).toBe(2)
  })
  it('the row\'s own check: a slot is a whole number from 1; anything else on a stored row reads as no slot kept', () => {
    expect(validUnit({ id: 'u1', num: '1', kind: 'sqn', slot: 3 })).toEqual({ id: 'u1', num: '1', kind: 'sqn', slot: 3 })
    for (const bad of [0, -1, 2.5, '3', null, NaN]) expect(validUnit({ id: 'u1', num: '1', kind: 'sqn', slot: bad }), String(bad)).toEqual({ id: 'u1', num: '1', kind: 'sqn' })
  })
  it('the rule the gate asks (slotBreach): two squadrons kept on one slot, or a standing squadron reading another slot, is a breach', () => {
    const before = { units: [U('u142', '142', 1), U('u149', '149', 2), U('umade1', '160')] }
    expect(slotBreach(before, { units: [...before.units, U('unew', '145', 2)] }), 'a slot another holds').toMatch(/one starting slot/)
    expect(slotBreach(before, { units: [U('u142', '142', 1), U('u149', '149', 7), U('umade1', '160')] }), 'a kept slot changed').toMatch(/starting slot changed/)
    /* a new row kept on the slot a slotless row reads would push that row to another: a breach too */
    expect(slotBreach(before, { units: [...before.units, U('unew', '145', 3)] }), 'the slot an older row reads').toMatch(/starting slot changed/)
    /* a squadron removed, the rest untouched: none */
    expect(slotBreach({ units: [...before.units, U('unew', '145', 4)] }, before)).toBeNull()
  })
})

describe('the gate — no command moves a starting slot, a master admin\'s hand-made one included', () => {
  it('a new squadron written past the door onto a slot another holds: refused, nothing saved', () => {
    signInAs('saber')
    const r = handMade('ux9', { id: 'ux9', num: '151', kind: 'sqn', slot: 3 })
    expect(r.ok, '150 holds slot 3').toBe(false)
    unitsLoad()
    expect(unitById('ux9')).toBeUndefined()
    expect(slots()).toEqual({ '142': 1, '149': 2, '150': 3 })
  })
  it('(control) the same squadron on a slot nobody holds: saved', () => {
    signInAs('saber')
    const r = handMade('ux9', { id: 'ux9', num: '151', kind: 'sqn', slot: 4 })
    expect(r.ok, JSON.stringify(r)).toBe(true)
    unitsLoad()
    expect(unitSlot('ux9')).toBe(4)
  })
  it('a made squadron\'s slot changed by hand: refused — while the same hand changing only its NUMBER is saved (the gate reads a number\'s shape alone)', () => {
    signInAs('saber')
    const row = storedUnit(third.u150)
    const moved = rewrite(third.u150, { ...row, slot: 9 })
    expect(moved.ok, 'its slot may not move').toBe(false)
    unitsLoad()
    expect(unitSlot(third.u150)).toBe(3)
    /* A RULE CORRECTED, NOT A TEST WEAKENED (chat A282's fix round 1 — the Opus reader's finding 2; its own tests,
       state/msq-s3-slot-required.test.ts). This expected the slot TAKEN OFF the row to be saved, "because 150 then still
       reads slot 3". It does read 3 that moment — but a row with no slot kept reads the lowest slot nobody holds, and
       that moves the day a lower one frees: the fault the reader proved (an Undo of "+ New squadron" refused for good).
       So a kept slot stays written: taking it off is refused, and the row keeps it */
    const dropped = rewrite(third.u150, { id: row.id, num: row.num, kind: row.kind })
    expect(dropped.ok, 'a kept slot may not be taken off its row').toBe(false)
    expect(String(dropped.message)).toMatch(/starting slot taken off its row/)
    unitsLoad()
    expect(storedUnit(third.u150).slot, 'still kept on its row').toBe(3)
    expect(unitSlot(third.u150)).toBe(3)
    const renum = rewrite(third.u150, { ...row, num: '160' })
    expect(renum.ok, 'the control: a number changed, the slot kept').toBe(true)
    unitsLoad()
    expect(unitById(third.u150)!.num).toBe('160')
    expect(unitSlot(third.u150)).toBe(3)
  })
  it('two squadrons written onto each other\'s slots in one command: refused', () => {
    const u151 = make('151')
    const a = storedUnit(third.u150), b = storedUnit(u151)
    const r = commitSettingsIntent('unit.add', null, () => {
      store.set(UNIT_PFX + a.id, { ...a, slot: b.slot })
      store.set(UNIT_PFX + b.id, { ...b, slot: a.slot })
    }) as any
    expect(r.ok).toBe(false)
    unitsLoad()
    expect(unitSlot(third.u150)).toBe(3)
    expect(unitSlot(u151)).toBe(4)
  })
  it('a slot that is not a whole number from 1: refused', () => {
    signInAs('saber')
    for (const bad of [0, 2.5, '4', -3]) {
      const r = handMade('ux8', { id: 'ux8', num: '153', kind: 'sqn', slot: bad })
      expect(r.ok, `slot ${JSON.stringify(bad)}`).toBe(false)
      unitsLoad()
      expect(unitById('ux8')).toBeUndefined()
    }
  })
  /* A RULE CORRECTED, NOT A TEST WEAKENED (chat A282's fix round 1 — the Opus reader's finding 2, his step 2). This was
     "(control — the rows other tests make) a hand-made squadron with no slot still saves, reads the next unused slot and
     moves nobody". It moved nobody that moment; its OWN reading moved later, and blocked the Undo of the squadron made
     before it. A new squadron's row with no slot is refused; the rows other tests make now write one
     (state/reshape-piece-c-doors.test.ts). The rule's own tests: state/msq-s3-slot-required.test.ts. */
  it('a hand-made squadron with NO slot: refused, nothing saved — and the door\'s next squadron takes slot 4', () => {
    signInAs('saber')
    const r = handMade('ux7', { id: 'ux7', num: '154', kind: 'sqn' })
    expect(r.ok).toBe(false)
    expect(String(r.message)).toMatch(/new squadron with no starting slot/)
    unitsLoad()
    expect(unitById('ux7')).toBeUndefined()
    expect(slots()).toEqual({ '142': 1, '149': 2, '150': 3 })
    const u155 = make('155')
    expect(unitSlot(u155)).toBe(4)
  })
})
