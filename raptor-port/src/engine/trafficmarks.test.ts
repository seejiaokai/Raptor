/* ONE STEP OF A WAVE'S TRAFFIC HISTORY (his D3279, 4 Dec 26, restating D3278 — the five readings, settled by his go):
   (1) a line whose words were edited is CHANGED, never removed + added; (2) a removed line keeps its place among the
   rows, with the step's mark (drawn as a dot in the gap, D3279), until a later step puts a line between the same two
   neighbours (that line then wears the later mark — his D3285, card H); a carried line keeps the
   amendment that last changed it. Pure — the version reading around it is pinned through the real window in
   ui/traffic-marks.test.tsx. The readers' cases (chat 268's plan red team: the fresh Opus M1, S1–S3; Astra F2, F4) each
   have a test here; the cases a comparison of kept versions cannot tell apart (a swap of two lines' words, two equal
   lines) are pinned as built — D3279's reading (Astra F4), kept by his D3283 (5 Dec 26), which also pairs each changed
   line with the most alike old line (its own describe below); his look's B, F and H, kept as built, name D3284, D3332
   and D3285 on their tests. */
import { describe, expect, it } from 'vitest'
import { trStep, trMarkAttr, trCounts, lcsPairs, alike, type TrEntry } from './trafficmarks'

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
  it('a line put back in a removed line\'s stretch, between two kept lines, fills its place, wearing the later mark (his D3285)', () => {
    let e = trStep(base('A', 'B', 'C'), ['A', 'C'], 1)
    e = trStep(e, ['A', 'X', 'C'], 2)
    expect(show(e)).toEqual(['A@o', 'X@2', 'C@o'])
  })
  it('a stretch holding a kept place and an old line, given two new lines: the lines stay in their order', () => {
    let e = trStep(base('A', 'B', 'C', 'D'), ['A', 'C', 'D'], 1)      // B removed: A, [B], C, D
    e = trStep(e, ['A', 'X', 'Y', 'D'], 2)                             // C edited and one line more, between A and D
    expect(show(e)).toEqual(['A@o', 'X@2', 'Y@2', 'D@o'])
  })
  it('a line edited back to its Original words is still a change of that amendment (his D3332)', () => {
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

describe('trStep — what one comparison of two lists reads (the fresh Opus S1, S3; Astra F4; D3279\'s reading, kept by D3283)', () => {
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
  it('inside one amendment, ✕ on the last line then Add row reads as one changed line (his D3284)', () => {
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

/* his D3283 (5 Dec 26, card C, "All as recommended"): where lines were both removed and changed between the same two
   unchanged lines, each changed line pairs with the most alike old line, in order, so the dot stays where its line went;
   equally alike, the pairing in order wins; the swap and equal lines above read as built. Both walkers met the jump
   (chat 281's walk, X11b): the HELO removed, then the TANKER under its dot re-timed before AL1 went out. */
describe('trStep — a changed line pairs with the most alike old line (D3283)', () => {
  const F = 'FIGHTER 0900-1000H', H = 'HELO 1000H', T = 'TANKER 1100H', T2 = 'TANKER 1130H'
  it('card C: the HELO removed, the TANKER under it re-timed — the dot stays above the TANKER', () => {
    expect(show(trStep(base(F, H, T), [F, T2], 1))).toEqual([`${F}@o`, '-@1', `${T2}@1`])
  })
  it('the same at the top of the list, with no unchanged line above', () => {
    expect(show(trStep(base(H, T, F), [T2, F], 1))).toEqual(['-@1', `${T2}@1`, `${F}@o`])
  })
  it('the same at the foot: the TANKER removed, the HELO under it re-timed — the dot stays above the HELO', () => {
    expect(show(trStep(base(F, T, H), [F, 'HELO 1030H'], 1))).toEqual([`${F}@o`, '-@1', 'HELO 1030H@1'])
  })
  it('two removed and one re-timed below them: both dots stay above it', () => {
    expect(show(trStep(base(F, H, T, 'TRAINER 1400H'), [F, 'TRAINER 1430H'], 1)))
      .toEqual([`${F}@o`, '-@1', '-@1', 'TRAINER 1430H@1'])
  })
  it('an earlier amendment\'s dot in the stretch keeps its place, the new dot goes where its line was', () => {
    let e = trStep(base(F, 'BBB LINE', H, T), [F, H, T], 1)                // AL1 removes BBB LINE: F, [·], H, T
    e = trStep(e, [F, T2], 2)                                              // AL2 removes the HELO, re-times the TANKER
    expect(show(e)).toEqual([`${F}@o`, '-@1', '-@2', `${T2}@2`])
  })
  it('equally alike: the pairing in order wins, as built', () => {
    expect(show(trStep(base(F, 'AAAA', 'BBBB'), [F, 'CCCC'], 1))).toEqual([`${F}@o`, 'CCCC@1', '-@1'])
  })
  /* a break test over many made-up histories: whatever the pairing, the lines shown are the list as it now stands, in
     its order (else trafficRows draws no marks at all), and no step marks more lines removed than there were */
  /* Astra's round 3 read: the first version of this test drew its "random" numbers with a multiplication past what a
     JavaScript number holds exactly, so 2978 of its 3000 steps left an empty list and the likeness pairing was never
     taken — a test that confirmed nothing. The numbers now come from 32-bit integer steps, and the test fails unless the
     histories are varied and the likeness pairing is taken. */
  it('over 3000 made-up amendments, the lines are always the list as it stands, never more removed than there were', () => {
    let seed = 7
    const rnd = (n: number) => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed % n }
    const words = ['TANKER 1100H', 'TANKER 1130H', 'HELO 1000H', 'HELO 1030H', 'FIGHTER 0900H', 'TRAINER 1400H', 'P', '']
    let longest = 0
    const seen = new Set<string>()
    trCounts.likeTaken = 0
    let lineupMoved = 0
    for (let run = 0; run < 300; run++) {
      let lines = Array.from({ length: 2 + rnd(5) }, () => words[rnd(words.length)])
      let e: TrEntry[] = base(...lines)
      for (let step = 1; step <= 10; step++) {
        const next = lines.filter(() => rnd(4) > 0).map(t => (rnd(3) ? t : words[rnd(words.length)]))
        if (rnd(3)) next.splice(rnd(next.length + 1), 0, words[rnd(words.length)])
        /* the fresh Opus round 4 read, F2: count the steps where the likeness changes which lines are kept (his D3336) —
           the same lineup with every likeness 0 keeps every tie's first move */
        const was = e.filter(x => !('gone' in x)).map(x => (x as { text: string }).text)
        if (JSON.stringify(lcsPairs(was, next, alike)) !== JSON.stringify(lcsPairs(was, next, () => 0))) lineupMoved++
        e = trStep(e, next, step)
        expect(e.filter(x => !('gone' in x)).map(x => (x as { text: string }).text)).toEqual(next)
        expect(e.filter(x => 'gone' in x && x.seq === step).length).toBeLessThanOrEqual(lines.length)
        longest = Math.max(longest, next.length); next.forEach(t => seen.add(t))
        lines = next
      }
    }
    expect(longest, 'the made-up lists grow past three lines').toBeGreaterThanOrEqual(4)
    expect(seen.size, 'every made-up line\'s words are met').toBe(words.length)
    expect(trCounts.likeTaken, 'the likeness pairing is taken in some of the steps').toBeGreaterThan(50)
    expect(lineupMoved, 'the likeness changes which lines are kept in some of the steps (his D3336)').toBeGreaterThan(10)
  })
  /* Astra's round 3 cases: an earlier amendment's dot in a stretch where a line is added and another changed */
  it('an earlier dot, a line changed and one added below it: the dot stays above the changed line', () => {
    let e = trStep(base(F, 'BBB LINE', T, 'DELTA'), [F, T, 'DELTA'], 1)      // AL1 removes BBB LINE: F, [·], T, DELTA
    e = trStep(e, [F, T2, 'YANKEE', 'DELTA'], 2)
    expect(show(e)).toEqual([`${F}@o`, '-@1', `${T2}@2`, 'YANKEE@2', 'DELTA@o'])
  })
  it('an earlier dot, a line added above a changed one: the added line takes the dot\'s place (D3285)', () => {
    let e = trStep(base(F, 'BBB LINE', T, 'DELTA'), [F, T, 'DELTA'], 1)
    e = trStep(e, [F, 'XRAY', T2, 'DELTA'], 2)
    expect(show(e)).toEqual([`${F}@o`, 'XRAY@2', `${T2}@2`, 'DELTA@o'])
  })
  /* Astra's round 3 read: with as many new lines as old in a stretch only one pairing in order exists, so no likeness is
     worked out — a long line re-timed costs nothing extra on each paint of the window */
  it('a stretch of as many new lines as old works out no likeness', () => {
    trCounts.alike = 0
    expect(show(trStep(base(T), [T2], 1))).toEqual([`${T2}@1`])
    expect(show(trStep(base(F, H, T), [F, 'HELO 1030H', T2], 1))).toEqual([`${F}@o`, 'HELO 1030H@1', `${T2}@1`])
    expect(trCounts.alike).toBe(0)
  })
  it('a stretch of unequal lengths works out each pair\'s likeness once', () => {
    trCounts.alike = 0
    trStep(base(F, H, T, 'TRAINER 1400H'), [F, 'TRAINER 1430H'], 1)          // three old lines, one new: three pairs
    expect(trCounts.alike).toBe(3)
  })
})

/* his D3336 (card K, 5 Dec 26): card C's rule holds when the line under the removed one has an identical twin. Two ways
   of lining up the lists keep one TANKER unchanged — the first old TANKER kept, or the second; before D3336 the first
   was kept, so the re-timed line read as the HELO changed and the dot dropped to the foot (the fresh, blind Opus read of
   D3283, its F2). Now, of lineups keeping as many lines, the one whose changed lines are the more alike wins. */
describe('trStep — an identical twin under the removed line keeps the dot in place (his D3336)', () => {
  const F = '2 X FIGHTER / EAST LOW / FL100 / 0900H - 1000H', H = '1 X HELO / WEST LOW / 500FT / 1000H - 1100H'
  const T = '1 X TANKER / WEST HIGH / FL240 / 1100H - 1200H', T2 = '1 X TANKER / WEST HIGH / FL240 / 1130H - 1230H'
  it('the HELO removed, the first of two equal TANKER lines re-timed: the dot stays above the TANKERs', () => {
    expect(show(trStep(base(F, H, T, T), [F, T2, T], 1))).toEqual([`${F}@o`, '-@1', `${T2}@1`, `${T}@o`])
  })
  it('the same with Add row\'s ready-made words twice, the first typed in', () => {
    const R = '1 X … / … / … / …', Q = '1 X TRAINER / … / … / …'
    expect(show(trStep(base(F, H, R, R), [F, Q, R], 1))).toEqual([`${F}@o`, '-@1', `${Q}@1`, `${R}@o`])
  })
  it('the second TANKER re-timed instead: the HELO\'s dot, the first TANKER kept, the second changed', () => {
    expect(show(trStep(base(F, H, T, T), [F, T, T2], 1))).toEqual([`${F}@o`, '-@1', `${T}@o`, `${T2}@1`])
  })
  it('one of two equal lines removed with nothing else changed: the dot after the line left, as built', () => {
    expect(show(trStep(base(F, T, T), [F, T], 1))).toEqual([`${F}@o`, `${T}@o`, '-@1'])
  })
  /* the fresh Opus round 4 read, F1: a line added at the foot that looks like the removed one must not pull the dot to
     the foot — Add row only appends, so a lineup reading a line as added above an old line still to come loses first */
  it('a FIGHTER removed, an unfilled row typed in, a re-timed FIGHTER added at the foot: the dot where the FIGHTER was', () => {
    const G = '2 X FIGHTER / EAST LOW / FL100 / 0900H - 1000H', G14 = '2 X FIGHTER / EAST LOW / FL100 / 1400H - 1500H'
    const R = '1 X … / … / … / …', Q = '1 X TRAINER / … / … / …'
    expect(show(trStep(base(R, G, R), [Q, R, G14], 1))).toEqual([`${Q}@1`, '-@1', `${R}@o`, `${G14}@1`])
    expect(show(trStep(base(G, R, G), [Q, G, G14], 1))).toEqual(['-@1', `${Q}@1`, `${G}@o`, `${G14}@1`])
  })
  /* Astra's round 4 read: the first build worked out a tie's worth by calling itself once a line, so one twin removed
     above thousands of unchanged lines ran out of the call stack and the window drew nothing */
  it('one twin removed above 4000 unchanged lines: worked out without running out of room', () => {
    const tail = Array.from({ length: 4000 }, (_, i) => `ROW ${i}`)
    trCounts.alike = 0
    expect(trStep(base(T, T, ...tail), [T, ...tail], 1)).toEqual([{ text: T, seq: null }, { gone: true, seq: 1 }, ...base(...tail)])
    expect(trCounts.alike).toBe(0)
  })
  it('a list with one best lineup works out no likeness for it', () => {
    trCounts.alike = 0
    expect(show(trStep(base(F, H, T), [F, T], 1))).toEqual([`${F}@o`, '-@1', `${T}@o`])
    expect(trCounts.alike).toBe(0)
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
