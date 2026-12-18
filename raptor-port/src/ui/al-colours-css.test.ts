// @vitest-environment node — reads the stylesheet off disk (the noglow-css.test.ts shape)
/* [AL-LOOK] STEP 1 — ONE LIST OF AMENDMENT COLOURS, TWO PLACES (plan 2026-11-27-al-look-plan.md §3 step 1; his D2619).
   The colours live twice: `AL_COLORS` in engine/publish.ts (the flash when a change lands, the version tag's chip, the
   look's bar) and the eight `--alc` rules in 04-pucks-sections.css (every mark on a changed thing). Changed in one place
   only, an amendment wears two colours on one screen. This guard was written BEFORE the colours changed, so it holds the
   two lists together whichever one is edited: each numbered rule equals its `alColor(n)` for AL1…AL7, and the catch-all
   — the colour of AL8 and every later amendment — equals the palette's last entry, which `alColor` hands past it. */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, it, expect } from 'vitest'
import { AL_COLORS, alColor } from '../engine/publish'

const CSS = readFileSync(fileURLToPath(new URL('./scheduler/04-pucks-sections.css', import.meta.url)), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

describe('[AL-LOOK] step 1 — the stylesheet\'s amendment colours are the engine\'s', () => {
  it('each of AL1 to AL7 has one --alc rule, and it is alColor(n)', () => {
    for (let n = 1; n <= 7; n++) {
      const rules = [...CSS.matchAll(new RegExp(`\\[data-alc="${n}"\\],\\[data-aln="${n}"\\]\\{--alc:(#[0-9A-Fa-f]{6})\\}`, 'g'))]
      expect(rules.length, `one rule for AL${n}`).toBe(1)
      expect(rules[0]![1]!.toUpperCase(), `AL${n}`).toBe(alColor(n).toUpperCase())
    }
  })
  it('the catch-all (AL8 and later) is the palette\'s last colour, and it comes before the numbered rules', () => {
    const all = [...CSS.matchAll(/\[data-alc\],\[data-aln\]\{--alc:(#[0-9A-Fa-f]{6})\}/g)]
    expect(all.length, 'one catch-all').toBe(1)
    expect(all[0]![1]!.toUpperCase()).toBe(String(AL_COLORS[AL_COLORS.length - 1]).toUpperCase())
    expect(alColor(8)).toBe(AL_COLORS[AL_COLORS.length - 1])
    /* equal specificity: source order decides, so the catch-all must sit first or it would win over AL1…AL7 */
    expect(all[0]!.index!, 'the catch-all first').toBeLessThan(CSS.indexOf('[data-alc="1"]'))
  })
})
