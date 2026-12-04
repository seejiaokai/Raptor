/* ONE STEP OF A WAVE'S TRAFFIC HISTORY (his D3279, 4 Dec 26, restating D3278 — the five readings, settled by his go):
   (1) a line whose words were edited is CHANGED, never removed + added; (2) a removed line keeps its place among the
   rows, with the step's mark (drawn as a dot in the gap, D3279), until a later step puts a line between the same two
   neighbours (that line then wears the later mark — his look's card H asks whether it should); a carried line keeps the
   amendment that last changed it. Pure — the version reading around it is pinned through the real window in
   ui/traffic-marks.test.tsx. The readers' cases (chat 268's plan red team: the fresh Opus M1, S1–S3; Astra F2, F4) each
   have a test here; the cases a comparison of kept versions cannot tell apart (a swap of two lines' words, two equal
   lines) are pinned as built, READING D3279 (Astra F4), put to him at his look. */
import { describe, expect, it } from 'vitest'
import { trStep, trMarkAttr, type TrEntry } from './trafficmarks'

const base = (...l: string[]): TrEntry[] => l.map(t => ({ text: t, seq: null }))
const show = (es: TrEntry[]) => es.map(e => ('gone' in e ? `-@${e.seq}` : `${e.text}@${e.seq ?? 'o'}`))

describe('trStep — one amendment read against the list before it (D3279, restating D3278)', () => {
  it('nothing changed: every line keeps its mark', () => {
    expect(show(trStep(base('A', 'B'), ['A', 'B'], 1))).toEqual(['A@o', 'B@o'])
  })
  it('an edited line is changed, in its place — never a removed line plus an added one (reading 1)', () => {
    expect(show(trStep(base('A', 'B', 'C'), ['A', 'B2', 'C'], 1))).toEqual(['A@o', 'B2@1', 'C@o'])
  })
  it('a removed line keeps its place with the step\'s mark (reading 2)', () => {
    expect(show(trStep(base('A', 'B', 'C', 'D'), ['A', 'C'], 1))).toEqual(['A@o', '-@1', 'C@o', '-@1'])
  })
  it('an added line wears the step\'s mark, at its place', () => {
    expect(show(trStep(base('A', 'C'), ['A', 'B', 'C', 'D'], 2))).toEqual(['A@o', 'B@2', 'C@o', 'D@2'])
  })
  it('the drawing\'s Monday (D3278, approved as drawn; D3279 keeps it): AL1 edits the fighters and removes the helo; AL2 adds the trainer; AL3 waits on the transport', () => {
    let e = trStep(base('T', 'F', 'K', 'H'), ['T', 'F2', 'K'], 1)
    expect(show(e)).toEqual(['T@o', 'F2@1', 'K@o', '-@1'])
    e = trStep(e, ['T', 'F2', 'K', 'R'], 2)
    /* Add row puts the trainer at the end, AFTER the helo's kept place, which keeps its mark — as the approved drawing */
    expect(show(e)).toEqual(['T@o', 'F2@1', 'K@o', '-@1', 'R@2'])
    e = trStep(e, ['T2', 'F2', 'K', 'R'], 3)
    expect(show(e)).toEqual(['T2@3', 'F2@1', 'K@o', '-@1', 'R@2'])
  })
  it('a line added at the end goes after a removed line\'s kept place at the end, never into it — the same words typed back included (Opus M1.4)', () => {
    let e = trStep(base('A', 'B'), ['A'], 1)
    e = trStep(e, ['A', 'B'], 2)
    expect(show(e)).toEqual(['A@o', '-@1', 'B@2'])
  })
  it('a kept place survives later amendments that change other lines, with its own (older) mark', () => {
    let e = trStep(base('A', 'B', 'C'), ['A', 'C'], 1)
    e = trStep(e, ['A2', 'C'], 2)
    expect(show(e)).toEqual(['A2@2', '-@1', 'C@o'])
  })
  it('a line put back in a removed line\'s stretch, between two kept lines, fills its place, wearing the later mark', () => {
    let e = trStep(base('A', 'B', 'C'), ['A', 'C'], 1)
    e = trStep(e, ['A', 'X', 'C'], 2)
    expect(show(e)).toEqual(['A@o', 'X@2', 'C@o'])
  })
  it('a stretch holding a kept place and an old line, given two new lines: the lines stay in their order', () => {
    let e = trStep(base('A', 'B', 'C', 'D'), ['A', 'C', 'D'], 1)      // B removed: A, [B], C, D
    e = trStep(e, ['A', 'X', 'Y', 'D'], 2)                             // C edited and one line more, between A and D
    expect(show(e)).toEqual(['A@o', 'X@2', 'Y@2', 'D@o'])
  })
  it('a line edited back to its Original words is still a change of that amendment', () => {
    let e = trStep(base('A', 'B'), ['A', 'B2'], 1)
    e = trStep(e, ['A', 'B'], 2)
    expect(show(e)).toEqual(['A@o', 'B@2'])
  })
  it('every line removed: each keeps its place', () => {
    expect(show(trStep(base('A', 'B'), [], 1))).toEqual(['-@1', '-@1'])
  })
  it('a wave with no traffic gains lines: all added', () => {
    expect(show(trStep([], ['A', 'B'], 1))).toEqual(['A@1', 'B@1'])
  })
  it('a line emptied of its words is a changed line, never a removed one (Astra F3)', () => {
    expect(show(trStep(base('A', 'B'), ['A', ''], 1))).toEqual(['A@o', '@1'])
  })
  it('words with " · " and "<" inside a line are compared whole', () => {
    expect(show(trStep(base('A · B', '<090 IN'), ['A · B', '<090 OUT'], 1))).toEqual(['A · B@o', '<090 OUT@1'])
  })
})

describe('trStep — removed places carried from step to step (the fresh Opus S2)', () => {
  it('(a) AL1 removes B, AL2 removes C: each keeps its place and its own amendment', () => {
    let e = trStep(base('A', 'B', 'C', 'D'), ['A', 'C', 'D'], 1)
    e = trStep(e, ['A', 'D'], 2)
    expect(show(e)).toEqual(['A@o', '-@1', '-@2', 'D@o'])
  })
  it('(b) AL1 removes B, AL2 removes A: A\'s place first, then B\'s', () => {
    let e = trStep(base('A', 'B', 'C'), ['A', 'C'], 1)
    e = trStep(e, ['C'], 2)
    expect(show(e)).toEqual(['-@2', '-@1', 'C@o'])
  })
  it('(c) AL1 removes B, AL2 edits A: the edited line, then B\'s place', () => {
    let e = trStep(base('A', 'B', 'C'), ['A', 'C'], 1)
    e = trStep(e, ['X', 'C'], 2)
    expect(show(e)).toEqual(['X@2', '-@1', 'C@o'])
  })
  it('(d) AL1 removes B, AL2 edits C: B\'s place, then the edited line', () => {
    let e = trStep(base('A', 'B', 'C'), ['A', 'C'], 1)
    e = trStep(e, ['A', 'X'], 2)
    expect(show(e)).toEqual(['A@o', '-@1', 'X@2'])
  })
})

describe('trStep — what one comparison of two lists reads (the fresh Opus S1, S3; Astra F4, READING D3279)', () => {
  it('Add row\'s ready-made words twice, the second edited: one changed line, no removed place', () => {
    expect(show(trStep(base('A', 'P', 'P'), ['A', 'P', 'Q'], 1))).toEqual(['A@o', 'P@o', 'Q@1'])
  })
  /* the fresh Opus code read's F1 (4 Dec 26): with equal lines the run kept matched the first old line to the SECOND
     new one, so editing the first read as a line added and a line removed — a removed place nobody made, on the
     published record for good, against reading 1 (an edited line is changed) and the rule above (an old line left
     unmatched only when it must be); the walk met it too (W10, Astra S07) */
  it('Add row\'s ready-made words twice, the FIRST edited: one changed line, no removed place', () => {
    expect(show(trStep(base('A', 'P', 'P'), ['A', 'Q', 'P'], 1))).toEqual(['A@o', 'Q@1', 'P@o'])
    expect(show(trStep(base('P', 'P'), ['Q', 'P'], 1))).toEqual(['Q@1', 'P@o'])
    expect(show(trStep(base('P', 'P', 'P'), ['P', 'Q', 'P'], 1))).toEqual(['P@o', 'Q@1', 'P@o'])
  })
  it('one of two equal lines edited, then put back: nothing left marked removed', () => {
    let e = trStep(base('A', 'A'), ['X', 'A'], 1)
    expect(show(e)).toEqual(['X@1', 'A@o'])
    e = trStep(e, ['A', 'A'], 2)
    expect(show(e)).toEqual(['A@2', 'A@o'])
  })
  it('one of two equal lines removed: one place kept, after the line left (whichever ✕ was pressed — a known limit)', () => {
    expect(show(trStep(base('A', 'P', 'P'), ['A', 'P'], 1))).toEqual(['A@o', 'P@o', '-@1'])
  })
  it('inside one amendment, ✕ on the last line then Add row reads as one changed line', () => {
    expect(show(trStep(base('A', 'B', 'C'), ['A', 'B', 'P'], 1))).toEqual(['A@o', 'B@o', 'P@1'])
  })
  it('inside one amendment, ✕ on a middle line then Add row reads as a kept place and an added line', () => {
    expect(show(trStep(base('A', 'B', 'C'), ['A', 'C', 'P'], 1))).toEqual(['A@o', '-@1', 'C@o', 'P@1'])
  })
  it('two lines\' words swapped: the first stays, the other reads as moved (added in its new place, its old place kept)', () => {
    expect(show(trStep(base('A', 'B'), ['B', 'A'], 1))).toEqual(['B@1', 'A@o', '-@1'])
  })
  it('a line edited to another line\'s words: one changed line, the other kept as it was', () => {
    let e = trStep(base('X', 'A'), ['X2', 'A'], 1)                    // X carries AL1
    e = trStep(e, ['A', 'A'], 2)
    expect(show(e)).toEqual(['A@2', 'A@o'])
  })
})

describe('trMarkAttr — the three marks the amendment look already draws (D2618, D2970, D2971)', () => {
  it('newest solid, older colour only, waiting dotted — the same attributes alAttr / alcAttr write', () => {
    expect(trMarkAttr({ seq: 2, kind: 'newest' })).toBe(' data-alc="2" title="Changed at AL2"')
    expect(trMarkAttr({ seq: 1, kind: 'older' })).toBe(' data-alc="1" data-alo="1" title="Changed at AL1"')
    expect(trMarkAttr({ seq: 3, kind: 'waiting' })).toBe(' data-alp="1" data-aln="3" title="Edited — goes out as AL3"')
    expect(trMarkAttr(null)).toBe('')
  })
})
