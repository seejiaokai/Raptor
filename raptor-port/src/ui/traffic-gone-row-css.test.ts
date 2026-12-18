// @vitest-environment node — reads the stylesheet off disk (the font-inherit-css.test.ts shape)
/* A LINE AN AMENDMENT TOOK AWAY IS A DOT IN THE GAP IT LEFT (his D3279, 4 Dec 26 — his own idea, card G of the look page,
   "Yes, build G"; restating D3278, whose kept 34px row it replaces). In the typing list the removed line takes no row —
   the list closes up as any list does when ✕ is pressed — and a 6px dot in its amendment's colour sits in the 6px gap
   between the two lines it stood between: a hollow ring while the removal waits, filled once out; several in one gap
   side by side, 10px apart (his "2 dots"). The read list's lines have no gap (a wrapped line starts under the bullet), so
   there the dot has a thin 10px row of its own (look only, D3279 — kept in [AL-MARK-GAPS] and the plan). jsdom lays
   nothing out, so the rules themselves are held here; the walk measures the window. */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, it, expect } from 'vitest'

const css = readFileSync(fileURLToPath(new URL('./scheduler/08-windows-tools.css', import.meta.url)), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const rule = (sel: string) => {
  const esc = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const m = css.match(new RegExp(`(?:^|\\})\\s*${esc}\\s*\\{([^}]*)\\}`))
  return m ? m[1] : null
}

describe('[AL-MARK-GAPS] a removed traffic line is a dot in the gap it left (D3279, look only)', () => {
  it('takes no row in the typing list: nothing kept at the old 34px (D3279 replacing D3278)', () => {
    expect(css, 'the 34px kept row is gone').not.toMatch(/\.airrow\.trgone\{[^}]*min-height:34px/)
    const r = rule('#airBody .airrow.trgone')
    expect(r, 'the typing list\'s removed line has its own rule').toBeTruthy()
    expect(r!).toMatch(/(^|;)height:0(;|$)/)
    expect(r!).toMatch(/(^|;)min-height:0(;|$)/)
    expect(r!).toMatch(/(^|;)margin:0(;|$)/)
  })
  it('the dot: 6px, round, in its amendment\'s colour, at the words\' start, in the middle of the 6px gap above the next line', () => {
    const r = rule('#airBody .airrow.trgone > span:is([data-alc],[data-aln])')
    expect(r, 'the dot has its own rule').toBeTruthy()
    for (const d of ['position:absolute', 'width:6px', 'height:6px', 'border-radius:50%', 'top:-6px', 'left:calc(22px + var(--trk,0) * 10px)'])
      expect(r!, d).toContain(d)
    expect(rule('#airBody .trgone > span[data-alc]')!, 'an issued removal\'s dot is filled in its colour').toContain('background:var(--alc)')
  })
  /* The walk of 5 Dec 26 (chat 281, X12, X14, X22 — both scenario designers' rank 1) found every waiting dot painted
     FILLED on every face, WebKit and Chromium: the ring's rule below weighed less than the dot's own rules, which set the
     fill for `:is([data-alc],[data-aln])`, so the heavier rule's fill won over the ring's `transparent`. Reading the rule
     text cannot see which rule wins, so this holds the shape instead: the fill is set only by a rule a waiting dot (which
     carries data-aln and never data-alc — engine/trafficmarks.ts trMarkAttr) cannot match. */
  it('a waiting dot is never painted filled: no rule that fills a removed line\'s dot can match a waiting one (D3279)', () => {
    const rules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].map(m => ({ sel: m[1]!.trim(), body: m[2]! }))
    /* any background on a removed line's element but `transparent`, by `background` or `background-color`, in any
       selector shape (the round 2 code read's F2: a test by substring let both back in) — only the issued mark's own
       rule may fill, and it ends in span[data-alc], which a waiting dot never matches */
    const fills = rules.filter(r => r.sel.includes('trgone') &&
      [...r.body.matchAll(/(?:^|;)\s*background(?:-color)?\s*:\s*([^;]+)/g)].some(m => m[1]!.trim() !== 'transparent'))
    expect(fills.length, 'a removed line\'s dot is filled somewhere').toBeGreaterThan(0)
    for (const r of fills) for (const one of r.sel.split(','))
      expect(one.trim(), `this rule fills the dot: ${r.sel}`).toMatch(/span\[data-alc\]$/)
  })
  it('a hollow ring while the removal waits, filled once its amendment is out', () => {
    const r = rule('#airBody .trgone > span[data-aln]')
    expect(r).toBeTruthy()
    expect(r!).toContain('background:transparent')
    expect(r!).toContain('border:1.5px solid var(--alc)')
  })
  it('the short deleted mark and the bullet of the old kept row are not drawn', () => {
    expect(rule('#airBody .trgone > span:is([data-alc],[data-aln])::after')!).toContain('content:none')
    expect(rule('#airBody .trgone .adot')!).toContain('display:none')
  })
  it('the read list: a thin 10px row of its own, shared by dots side by side', () => {
    expect(rule('#airBody .airview > .trgone')!).toMatch(/(^|;)height:10px(;|$)/)
    expect(rule('#airBody .airview > .trgone.trrun')!).toMatch(/(^|;)height:0(;|$)/)
    const r = rule('#airBody .airview > .trgone > span:is([data-alc],[data-aln])')
    expect(r!).toContain('left:calc(15px + var(--trk,0) * 10px)')
    expect(r!).toContain('top:2px')
    expect(rule('#airBody .airview > .trgone.trrun > span:is([data-alc],[data-aln])')!).toContain('top:-8px')
  })
  /* his D3335 (5 Dec 26, card J, look only): with every line removed, the dots indented above the sentence read as "…";
     they start where the sentence under them starts, on both lists — only when no line is left */
  it('every line removed: the dots start where the sentence starts, typing list and read list (D3335)', () => {
    const t = rule('#airBody:not(:has(> .airrow:not(.trgone))) > .airrow.trgone > span:is([data-alc],[data-aln])')
    expect(t, 'the typing list\'s rule for a list with no line left').toBeTruthy()
    expect(t!).toContain('left:calc(var(--trk,0) * 10px)')
    const v = rule('#airBody .airview:not(:has(> div:not(.trgone))) > .trgone > span:is([data-alc],[data-aln])')
    expect(v, 'the read list\'s rule for a list with no line left').toBeTruthy()
    expect(v!).toContain('left:calc(var(--trk,0) * 10px)')
  })
})
