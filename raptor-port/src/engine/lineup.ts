/* HOW TWO LISTS OF WORDS ARE LINED UP — the one lineup the app has (chat 516, 22 Dec 26). It was written for the marks on a
   wave's traffic (D3279, D3283, D3336) and moved here from trafficmarks.ts word for word, so that the count of changes
   (listmatch.ts, units.ts) reads it too: two lineups would sooner or later say different things of the same line, one in
   the marks and one in the count beside them. It imports nothing, so the count does not bring in the published versions
   the marks are read from. "The window" in the notes below is the Traffic window. */

/* the longest run of equal lines, in order: pairs of [index in a, index in b]. Of the runs that long, the one leaving
   the fewest lines added or removed — an old and a new line left over side by side read as ONE edited line (cost 1),
   an added or a removed line cost 1 each. With equal lines the plain longest run could match the first old line to the
   second new one, so the first line edited read as one added and one removed — a removed place nobody made (the fresh
   Opus code read's F1, 4 Dec 26; the walk's W10). Each kept line outweighs every edit (BIG), so the run stays the
   longest. Walked from the top: a kept line first, then an edited one, then a new line passed over before an old one —
   the swap reads as before (D3279's reading, kept by his D3283).
   His D3336 (card K): where two such lineups both keep as many lines — an identical twin under a removed line, the
   first TANKER kept or the second — and an edited line is still to come, the one reading the fewest lines as added above
   an old line wins, then the one whose edited lines are the more alike, so a dot stays where its line went; a tie with
   no edited line to come (a swap, one of two equal lines removed), or equally good, keeps the order above, as built.
   Every equal-scoring lineup has as many edited lines (each kept line weighs the same, an edit 1 against 2 for an add
   and a remove), so their likeness sums compare fairly. The likeness is worked out only where a cell on the walk has
   two such moves, so a list with one lineup works out no likeness on each paint of the window. Exported for the tests. */
export function lcsPairs(a: string[], b: string[], like: (x: string, y: string) => number): Array<[number, number]> {
  const n = a.length, m = b.length, BIG = n + m + 1
  const S: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0))
  for (let j = 0; j <= m; j++) S[n][j] = -(m - j)
  for (let i = 0; i <= n; i++) S[i][m] = -(n - i)
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    S[i][j] = Math.max(a[i] === b[j] ? BIG + S[i + 1][j + 1] : -Infinity, -1 + S[i + 1][j + 1], -1 + S[i][j + 1], -1 + S[i + 1][j])
  /* the moves out of a cell that keep the best score, in the order of preference above: [di, dj, an edit?] */
  const moves = (i: number, j: number): Array<[number, number, boolean]> => {
    const o: Array<[number, number, boolean]> = []
    if (a[i] === b[j] && S[i][j] === BIG + S[i + 1][j + 1]) o.push([1, 1, false])
    if (S[i][j] === -1 + S[i + 1][j + 1]) o.push([1, 1, true])
    if (S[i][j] === -1 + S[i][j + 1]) o.push([0, 1, false])
    if (S[i][j] === -1 + S[i + 1][j]) o.push([1, 0, false])
    return o
  }
  /* how many edited lines every best lineup from (i, j) has: its score is (BIG + 2) a kept line, plus one an edit, less
     one for every line left on either side, and the edits are fewer than BIG + 2 */
  const editsFrom = (i: number, j: number) => (S[i][j] + (n - i) + (m - j)) % (BIG + 2)
  /* what a best lineup from (i, j) is worth on a tie (D3336): first, fewest new lines read as added ABOVE an old line
     still to come — Add row only appends, so no history the window's controls make reads that way (the fresh Opus round
     4 read, F1: an added FIGHTER at the foot, alike to the removed one, pulled the dot to the foot); then the most alike
     edited lines. W outweighs every likeness sum. Worked out only on a tie, from the cells it reaches, by a list of cells
     still to do rather than by calling itself: one twin removed above thousands of unchanged lines ran out of the call
     stack (Astra's round 4 read) */
  const W = n + m + 1
  const L = new Map<number, number>()
  const key = (i: number, j: number) => i * (m + 1) + j
  const after = (i: number, j: number) => (i >= n || j >= m ? 0 : L.get(key(i, j))!)
  const gain = (i: number, j: number, [di, dj, ed]: [number, number, boolean]) =>
    (ed ? like(a[i], b[j]) : 0) - (!di && dj ? W : 0) + after(i + di, j + dj)
  const worth = (i0: number, j0: number): void => {
    const todo: Array<[number, number, boolean]> = [[i0, j0, false]]
    while (todo.length) {
      const [i, j, ready] = todo.pop()!
      if (i >= n || j >= m || L.has(key(i, j))) continue
      const ms = moves(i, j)
      if (ready) { L.set(key(i, j), Math.max(...ms.map(mv => gain(i, j, mv)))); continue }
      todo.push([i, j, true])                                           // worked out once every cell it moves to is
      for (const [di, dj] of ms) todo.push([i + di, j + dj, false])
    }
  }
  const out: Array<[number, number]> = []
  let i = 0, j = 0
  while (i < n && j < m) {
    const ms = moves(i, j)
    let pick = ms[0]
    /* a tie with no edited line left to come (a swap, one of two equal lines removed) keeps the order above, as built */
    if (ms.length > 1 && editsFrom(i, j) > 0) {
      let best = -Infinity
      for (const mv of ms) {
        worth(i + mv[0], j + mv[1])
        const v = gain(i, j, mv)
        if (v > best + 1e-9) { best = v; pick = mv }                  // a strictly better lineup; a tie keeps the earlier move
      }
    }
    if (pick[0] && pick[1] && !pick[2]) out.push([i, j])              // a kept line (an edited one is paired in its stretch)
    i += pick[0]; j += pick[1]
  }
  return out
}

/* HOW ALIKE TWO LINES ARE, 0 to 1 (his D3283, "the most alike old line"; how it is counted is a technical choice, told to him): the
   letters they share in order (not necessarily side by side), over their average length. "TANKER 1100H" and
   "TANKER 1130H" share 11 of 12; "HELO 1000H" and "TANKER 1130H" 5 of 11. */
/* counted for the tests only: how often a likeness is worked out, and how often the likeness pairing is taken (Astra's
   round 3 read — a test that never reaches the likeness pairing, or work done on every paint for nothing, shows here) */
export const trCounts = { alike: 0, likeTaken: 0 }

export function alike(a: string, b: string): number {        // exported for the tests
  trCounts.alike++
  if (!a.length && !b.length) return 1
  const row = new Array(b.length + 1).fill(0)
  for (let i = 1; i <= a.length; i++) {
    let diag = 0
    for (let j = 1; j <= b.length; j++) {
      const up = row[j]
      row[j] = a[i - 1] === b[j - 1] ? diag + 1 : Math.max(up, row[j - 1])
      diag = up
    }
  }
  return (2 * row[b.length]) / (a.length + b.length)
}

/* a pairing's worth: every pair first (each pair is ONE edited line — D3279 point 1 — so no pairing with fewer pairs can
   win), then how alike its pairs are;
   `A[i][j]` is how alike old line i and new line j are, worked out once per stretch */
export function pairsScore(A: number[][], pairs: Array<[number, number]>): number {
  const BIG = A.length + A[0].length + 1
  return pairs.reduce((s, [i, j]) => s + BIG + A[i][j], 0)
}

/* the pairing of one stretch's old lines with its new ones, in order, worth the most (D3283): as many pairs as the
   shorter list allows, then the most alike. Equal worth: a pair first, then a new line passed over before an old one. */
export function likePairs(A: number[][]): { pairs: Array<[number, number]>, score: number } {
  const p = A.length, q = A[0].length, BIG = p + q + 1
  const S: number[][] = Array.from({ length: p + 1 }, () => new Array(q + 1).fill(0))
  for (let i = p - 1; i >= 0; i--) for (let j = q - 1; j >= 0; j--)
    S[i][j] = Math.max(BIG + A[i][j] + S[i + 1][j + 1], S[i][j + 1], S[i + 1][j])
  const pairs: Array<[number, number]> = []
  let i = 0, j = 0
  while (i < p && j < q) {
    if (Math.abs(S[i][j] - (BIG + A[i][j] + S[i + 1][j + 1])) < 1e-9) { pairs.push([i, j]); i++; j++ }
    else if (Math.abs(S[i][j] - S[i][j + 1]) < 1e-9) j++
    else i++
  }
  return { pairs, score: S[0][0] }
}
