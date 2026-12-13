// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { SIGN, withThird } from '../test-support/msq-world'
import { $, app, doing, goAdmin, guardTeardown, press, tid, topPick, typeIn } from '../test-support/msq-guard-testkit'
import { UNIT } from '../engine/unitview'
import { sessionFor, signIn } from '../state/accounts'
import { ME, SESSION, setMe, setSession } from '../state/auth'
import { moveUnit, placeById, places, setPlace } from '../state/units'
import { formCount } from '../ui/guard'

withThird()
afterEach(guardTeardown)

it('D3349, D3613 — a place counts edits from when its row opened through Undo, Redo and another admin’s save', async () => {
  await app('saber')
  await goAdmin('Squadrons')
  // A place shared only with 142 so its other admin can also change it.
  const north = { name: 'North', tz: 'Asia/Singapore' }
  await doing(() => { expect(moveUnit('u142', north)).toMatchObject({ ok: true }) })
  const id = places().find(p => p.name === north.name)!.id
  const open = () => press($(`#sqPlaces [data-place="${id}"] .acc-tap`), 'the place')
  const boxes = () => formCount('placeedit')?.boxes
  const editor = () => [($('#plName') as HTMLInputElement).value, ($('#plTz') as HTMLSelectElement).value]
  const otherZone = 'Australia/Darwin'

  for (const source of ['Undo', 'another admin'] as const) {
    for (const edited of [true, false]) {
      const label = `${source}, ${edited ? 'both boxes edited' : 'untouched'}`
      await open()
      expect(editor()).toEqual([north.name, north.tz])
      await typeIn('#plName', 'South')
      if (!edited) await typeIn('#plTz', otherZone)
      await press($('#plSave'), 'Save South')
      const south = { name: 'South', tz: edited ? north.tz : otherZone }
      expect(placeById(id)).toMatchObject(south)
      await open()
      expect(editor()).toEqual([south.name, south.tz])
      if (edited) {
        await typeIn('#plName', north.name)
        await typeIn('#plTz', otherZone)
      }
      const expected = edited ? 2 : 0
      const draft = editor()
      expect(boxes()).toBe(expected)
      if (source === 'Undo') {
        await press($('#undoBtn'), 'Undo')
        expect(placeById(id)).toMatchObject(north)
        expect(editor()).toEqual(draft)
        expect.soft(boxes(), label).toBe(expected)
        await press($('#redoBtn'), 'Redo')
        expect(placeById(id)).toMatchObject(south)
        expect(editor()).toEqual(draft)
        expect.soft(boxes(), 'Redo keeps the opening values').toBe(expected)
        await press($('#undoBtn'), 'Undo again before picking 149')
      } else {
        // As in the bell recheck tests, change only the writer during the incoming command.
        await doing(() => {
          const session = SESSION, me = ME
          const other = sessionFor(signIn(...SIGN.hunter))
          setSession(other); setMe(other.pid)
          try { expect(setPlace({ id, ...north })).toMatchObject({ ok: true }) }
          finally { setSession(session); setMe(me) }
        })
      }
      expect(placeById(id)).toMatchObject(north)
      expect(editor()).toEqual(draft)
      expect.soft(boxes(), `${label} before the pick`).toBe(expected)
      await topPick('u149')
      const asked = !!tid('discard-card')
      expect.soft(asked, `${label} — ask before switching`).toBe(edited)
      expect.soft(UNIT, label).toBe(edited ? 'u142' : 'u149')
      // Finish the pick in either case so the next row starts on the same saved record.
      if (asked) await press(tid('discard-go'), 'Discard')
      await topPick('u142')
      expect(UNIT).toBe('u142')
    }
  }
})
