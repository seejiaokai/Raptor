// @vitest-environment jsdom
/* TWO PLACES OF ONE NAME IN THE NOTE OF AN ENDED MOVE (his D4614 — the full check of 27 Dec 26, its first reader; pressed on the running
   app: "Already undone. 142's place is still set to Home base, not Home base." while the move stood). Said with their city. */
import { it, expect } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { done, moveUnit, places, setPlace, start, undo } from '../test-support/undo-access-kit'
import { pickSquadron } from '../state/pick'
import { todayIso, placeOfOn } from '../state/units'
import { cityOf, moveFrom } from '../state/units-model'
import { UNIT } from '../engine/unitview'
withThird()
/* 142 moved to East base, then, on 149, East base given `name` and `tz`; back on 142, the Undo's note */
async function noteAfter(name: (home: string) => string, tz: (home: string) => string) {
  start()
  const day = moveFrom(todayIso()), home = placeOfOn('u142', day)!
  done(moveUnit('u149', { name: 'East base', tz: 'Australia/Darwin' }))
  const east = places().find(p => p.name === 'East base')!
  done(moveUnit('u142', east.id))
  await pickSquadron('u149')
  done(setPlace({ id: east.id, name: name(home.name), tz: tz(home.tz) }))
  await pickSquadron('u142'); expect(UNIT).toBe('u142')
  const note = undo()
  expect(placeOfOn('u142', day)!.id, 'the move stands').toBe(east.id)
  return { note, home }
}
it('D4614: one name, two time zones: the move is not called undone, and each place carries its city', async () => {
  const { note, home } = await noteAfter(n => n, () => 'Australia/Darwin')
  expect(home.tz, 'the premise').not.toBe('Australia/Darwin')
  expect(note).toMatch(/^Can’t undo that/)
  expect(note).toContain(`142’s place is still set to ${home.name} (Darwin), not ${home.name} (${cityOf(home.tz)}).`)
})
it('one name and one time zone: the same place to him, said once', async () => {
  const { note, home } = await noteAfter(n => n, t => t)
  expect(note).toMatch(/^Already undone\. 142’s place is set to /)
  expect(note).toContain(`is set to ${home.name} now.`)
})
it('D4614: a place itself called "Home base (Perth)", in Darwin: never taken for the Home base in Perth', async () => {
  start()
  const day = moveFrom(todayIso()), home = placeOfOn('u142', day)!, named = `${home.name} (${cityOf(home.tz)})`
  done(moveUnit('u149', { name: 'East', tz: 'Australia/Darwin' }))
  const east = places().find(p => p.name === 'East')!
  done(moveUnit('u142', east.id))
  await pickSquadron('u149'); done(setPlace({ id: east.id, name: home.name, tz: east.tz })); done(moveUnit('u142', { name: named, tz: 'Australia/Darwin' }))
  await pickSquadron('u142')
  const note = undo()
  expect(placeOfOn('u142', day)!.name).toBe(named)
  expect(note).toMatch(/^Can’t undo that/)
  expect(note).toContain(`${named} (Darwin)`)
})
it('(control) two names: no city', async () => {
  const { note, home } = await noteAfter(() => 'North base', () => 'Australia/Darwin')
  expect(note).toContain(`142’s place is still set to North base, not ${home.name}.`)
})
