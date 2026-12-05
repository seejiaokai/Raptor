// @vitest-environment jsdom
/* THE STARTING COLOURS, SLOT BY SLOT — THE FIRST EIGHT BY THEIR VALUES (the bell section's step BL1; the step-0 read
   docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md F3: "the fourth and later starts are a look he has not
   seen: show the first eight in BL1's look pictures"). Slots 1 to 3 are his drawing's own colours; 4 to 8 are the
   stepped ones the look shows him. This test holds the eight to their values, so the colours he is shown in the look
   are the colours the app keeps: a change to how a stepped colour is worked out (state/sqncolour.ts) fails here and
   has to be shown to him again. Also: what each measures on its own box, written down beside it — the three drawn ones
   are his and are NOT adjusted; the build report names the one that reads under 4.5 to 1.
   The world (test-support/msq-world.ts withThird — his D2630): the slots the three squadrons hold are read from it. */
import { describe, it, expect } from 'vitest'
import { withThird, third, PID } from '../test-support/msq-world'
import { startColour, boxContrast, colourOf } from './sqncolour'
import { unitSlot } from './units'

withThird()

/* orange, gold, blue (drawn) · then green, purple, yellow-green, pink, a second green (stepped) */
const EIGHT = ['#F28C28', '#D4AF37', '#3B82F6', '#3BE38F', '#D375EB', '#D5E33B', '#EB7099', '#42E33B']

describe('the first eight starting colours', () => {
  it('slots 1 to 3 are the drawing\'s; 4 to 8 the stepped ones, each by its value', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(startColour)).toEqual(EIGHT)
  })
  it('what each measures against its own tinted box on a hovered line — the stepped ones at 4.5 or better; of the drawn three, blue is under it and is left as drawn', () => {
    const m = EIGHT.map(c => +boxContrast(c).toFixed(2))
    for (const x of m.slice(3)) expect(x).toBeGreaterThanOrEqual(4.5)
    expect(m.slice(0, 3), 'orange, gold, blue as drawn').toEqual([5.19, 5.78, 3.67])
  })
  it('the three squadrons of this world hold slots 1, 2, 3 — so Saber\'s bell reads orange, gold, blue', () => {
    expect([unitSlot('u142'), unitSlot('u149'), unitSlot(third.u150)]).toEqual([1, 2, 3])
    expect(['u142', 'u149', third.u150].map(u => colourOf(PID.saber, u))).toEqual(EIGHT.slice(0, 3))
  })
})
