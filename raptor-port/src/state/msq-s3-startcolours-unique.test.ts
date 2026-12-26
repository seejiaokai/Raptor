// @vitest-environment jsdom
/* NO TWO STARTING SLOTS, ONE COLOUR — OVER THE WHOLE ALLOWED RANGE (chat A282's fix round 1 — Astra's finding 2 of step
   BL1; his D2652 N2 b: "each squadron starting on a colour of its own, no two alike").
   THE FAULT: a slot past the three drawn colours took a hue stepped round the wheel, and the hues never repeat — but a
   COLOUR is that hue rounded to red, green and blue, and two near hues round to one. Slots 15 and 312 both came out
   #BF7EED — the first such pair; of the 9,996 stepped slots only 688 colours were different ones. (The builders' test
   looked at the first 60.)
   THE RULE AS FIXED (state/sqncolour.ts): a slot's colour is the first of its own candidates that no LOWER slot has —
   its own hue at the lightness it had, then that hue lighter step by step, then the next hue steps the same way — and
   the colours are always worked out in slot order, so a slot's colour does not depend on which was asked first. Every
   slot that clashed with no lower one keeps the colour it had: the first eight, the ones he is shown, among them
   (state/msq-s3-startcolours.test.ts holds those by value and is untouched). */
import { describe, it, expect, vi } from 'vitest'
/* (the world first: the app's modules load in its order, as in every test of the section — nothing here reads it) */
import { withThird } from '../test-support/msq-world'
import { startColour, boxContrast, CONTRAST_MIN, START_COLOURS } from './sqncolour'
import { MAX_SLOT } from './units-model'

withThird()

const EIGHT = ['#F28C28', '#D4AF37', '#3B82F6', '#3BE38F', '#D375EB', '#D5E33B', '#EB7099', '#42E33B']

describe('every allowed starting slot has a colour of its own', () => {
  /* (Astra's proof, as written — over the first 1,224 slots, where the two he named lie) */
  it('every admitted starting slot has its own final RGB colour', () => {
    const seen = new Map<string, number>()
    for (let slot = 1; slot <= 1224; slot++) {
      const colour = startColour(slot)
      expect(
        seen.has(colour),
        `slots ${seen.get(colour)} and ${slot} both produce ${colour}`,
      ).toBe(false)
      seen.set(colour, slot)
    }
  })
  it(`the whole range, 1 to ${MAX_SLOT}: ${MAX_SLOT} different colours, each one a colour`, () => {
    const seen = new Map<string, number>()
    let clash = ''
    for (let slot = 1; slot <= MAX_SLOT && !clash; slot++) {
      const c = startColour(slot)
      if (!/^#[0-9A-F]{6}$/.test(c)) clash = `slot ${slot} is not a colour: ${c}`
      else if (seen.has(c)) clash = `slots ${seen.get(c)} and ${slot} both produce ${c}`
      seen.set(c, slot)
    }
    expect(clash).toBe('')
    expect(seen.size).toBe(MAX_SLOT)
  })
  it('the first eight are the colours they were — the drawing\'s three, then the five he is shown', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(startColour)).toEqual(EIGHT)
    expect(EIGHT.slice(0, 3)).toEqual([...START_COLOURS])
  })
  it('the first pair that clashed, slots 15 and 312: the lower keeps the colour it had, the higher takes another', () => {
    expect(startColour(15)).toBe('#BF7EED')
    expect(startColour(312)).not.toBe('#BF7EED')
  })
  it('every stepped colour still reads on its own tinted box, 4.5 to 1 or better', () => {
    let worst = Infinity, at = 0
    for (let slot = START_COLOURS.length + 1; slot <= MAX_SLOT; slot++) { const m = boxContrast(startColour(slot)); if (m < worst) { worst = m; at = slot } }
    expect(worst, `slot ${at}`).toBeGreaterThanOrEqual(CONTRAST_MIN)
  })
  it('a slot\'s colour does not depend on which slot is asked first: the last asked first, then backwards, gives the same', async () => {
    const want = [1, 4, 8, 15, 312, 610, 1220, 5000, MAX_SLOT].map(startColour)
    vi.resetModules()
    await import('../test-support/msq-world')
    const fresh = await import('./sqncolour')
    expect(fresh.startColour, 'a fresh copy, nothing worked out yet').not.toBe(startColour)
    expect([MAX_SLOT, 5000, 1220, 610, 312, 15, 8, 4, 1].map(fresh.startColour).reverse()).toEqual(want)
  })
  it('(unchanged) a slot that is not one — nought, a negative, a fraction — reads as the first', () => {
    for (const bad of [0, -2, 2.5, NaN]) expect(startColour(bad), String(bad)).toBe(EIGHT[0])
  })
})
