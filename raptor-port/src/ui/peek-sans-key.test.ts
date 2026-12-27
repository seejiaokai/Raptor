// @vitest-environment jsdom
/* THE NEXT-WEEK PREVIEW AND A SANS POSTING OF ANOTHER SQUADRON'S MAN ([MSQ-FAULTS-486], the first read's row 21, chat 507,
   22 Dec 26). A previewed day draws each man as he is ON THAT DAY (D2313), by his own squadron's posting whichever Leave
   War is loaded (D2329, D2136). The key the drawing is kept by (ui/peek.ts peekKey) asked with no day, which answers by
   the LOADED war: with 149 on screen and 142's war loaded, a 149 man's SANS posting changed the day and not the key, and
   his old puck stayed. Each case holds the preview shown beside a drawing made afresh.
   Fixture: test-support/msq-world.ts (Wed 15 Jul 26, the week of 13 Jul on screen). Hunter is 142's, with View of 149. */
import { beforeEach, describe, expect, it } from 'vitest'
import { ACCT, PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { PEOPLE, sansOn } from '../engine/people'
import { UNIT } from '../engine/unitview'
import { enterSquadron, loadWeek, notify } from '../state/store'
import { saveAccess } from '../state/accounts'
import { schedWrite, SCHED_TYPES } from '../state/sched-commit'
import { afterSchedMutate } from '../state/view'
import { worldUnit } from '../leavewar/state/store'
import { postOut, undoPostOut } from '../leavewar/sync'
import { peekKey, peekWeekHTML } from './peek'

useMsqWorld()
const NEXT = [20, 21, 22, 23, 24, 25, 26].map(d => '2026-07-' + d)

beforeEach(() => {
  Object.defineProperty(window, 'innerWidth', { value: 1440, configurable: true, writable: true })
  /* Osprey stands on every day of 149's next week, so each day's puck can show the change */
  signInAs('kestrel')
  loadWeek('20/07/2026')
  schedWrite(SCHED_TYPES.text, () => { NEXT.forEach((_, i) => { DAYS[i].ground = [{ prog: 'BRIEFING', who: PID.osprey, str: '0900', end: '1000' }] }) })
  afterSchedMutate()
  loadWeek('13/07/2026')
  signInAs('saber')
  expect(saveAccess(ACCT.hunter, { grants: { u149: 'view' } })).toBeNull()
})

/* Hunter opens 149's View-only Sched, his own squadron's Leave War still the loaded one */
const look = () => {
  signInAs('hunter')
  enterSquadron('u149')
  expect([UNIT, worldUnit()]).toEqual(['u149', 'u142'])
  return peekWeekHTML()
}
/* the same preview drawn afresh: an empty list of past stretches says nothing of any day, but changes the key */
const fresh = () => {
  const key = peekKey(), p = PEOPLE.rocky, was = p.sanWas
  p.sanWas = was ? undefined : []
  try {
    expect(peekKey(), 'the premise: the kept drawing is thrown away').not.toBe(key)
    return peekWeekHTML()
  } finally { if (was) p.sanWas = was; else delete p.sanWas }
}
const sansDays = () => NEXT.filter(iso => sansOn(PID.osprey, iso))

describe('[MSQ-FAULTS-486] row 21 — a 149 man\'s SANS posting, read with 142\'s war loaded', () => {
  it.each([
    ['Mon 20 Jul, the first day shown', '2026-07-20', 7],
    ['Wed 22 Jul', '2026-07-22', 5],
    ['Sun 26 Jul, the last day shown', '2026-07-26', 1],
  ])('posted SANS from %s: the preview shown is the one drawn afresh', (_, from, days) => {
    const first = look()
    expect(first, 'the premise: he stands on next week').toContain(PEOPLE[PID.osprey].cs)
    signInAs('kestrel')
    expect(postOut(PID.osprey, from, 'sans')).toBe(true)
    const second = look()
    expect(sansDays()).toHaveLength(days)
    const now = fresh()
    expect(now, 'the premise: a fresh drawing shows him changed').not.toBe(first)
    expect(second === now, 'the preview shown is the fresh one').toBe(true)
  })
  it('…and moved to a later day, then taken back', () => {
    const first = look()
    signInAs('kestrel')
    expect(postOut(PID.osprey, '2026-07-21', 'sans')).toBe(true)
    const early = look()
    signInAs('kestrel')
    expect(postOut(PID.osprey, '2026-07-24', 'sans')).toBe(true)
    const later = look()
    expect(sansDays()).toEqual(NEXT.slice(4))
    expect(later).not.toBe(early)
    expect(later === fresh(), 'moved: the preview shown is the fresh one').toBe(true)
    signInAs('kestrel')
    expect(undoPostOut(PID.osprey)).toBe(true)
    expect(look()).toBe(first)
    expect(sansDays()).toEqual([])
  })
  it('CONTROL — nothing changed, or a posting past the week shown: the kept drawing stands (no rebuild on an ordinary repaint)', () => {
    look()
    const key = peekKey()
    notify()
    expect(peekKey()).toBe(key)
    signInAs('kestrel')
    expect(postOut(PID.osprey, '2026-07-27', 'sans')).toBe(true)
    look()
    expect(sansDays()).toEqual([])
    expect(peekKey()).toBe(key)
  })
})
