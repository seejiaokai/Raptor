/* WHICH AMENDMENT CHANGED EACH LINE OF A WAVE'S TRAFFIC — his D3279 (4 Dec 26, restating D3278, his "Go" on the drawing).
   Inside a wave's Traffic window each line an amendment changed wears that amendment's colour and underline, as a changed
   word does anywhere on the day; a line it removed is a dot in the gap it left (Modals.tsx draws it), its place kept
   here between the rows until a later step puts a line between the same two neighbours, which takes the dot's place as
   the later amendment's (his D3285, 5 Dec 26); on every page and look that shows the window; none on a draft day or
   a saved plan.

   WHY IT IS WORKED OUT HERE AND NOT STORED. A wave's traffic is ONE key in the book of marks (`tr:<day>.<wave>`, the whole
   list as its before and after), so the book can mark the Traffic button (D2976, D3014) but cannot say which line changed.
   Nothing new is saved (D3279 point 5): each issued version keeps the whole day frozen — its waves by their hidden id
   (`rid`) with their traffic lists — so the lines' history is read back from the day's own versions, the Original first,
   then each amendment in order up to the version on screen, and — on the live working copy of a published day — the
   working copy as the amendment waiting to go out.

   THE VERSION IS THE WINDOW'S OWN, NEVER THE PAGE'S (chat 268's plan red team: the fresh Opus M2, Astra F1). The window
   is painted outside the week's snapshot swap, so the page's "version on screen" (faceSeq) has already been put back by
   then: the window passes the version it was opened on (pops.ts AIRVER) and the wave's hidden id (AIRRID), and the
   marks are built from the step numbers here, never from alcAttr / alAttr, which read the page's face.

   HOW ONE STEP IS READ (D3279 points 1 and 2; what one comparison cannot tell apart was D3279's reading, Astra F4, answered by D3283). Whole lines, compared
   exactly as the book compares the list (restore.ts dayKeys `tr:` — no trimming, no case folding), so the button and the
   lines never disagree on whether something changed. The list before and the list after are lined up by the longest run
   of lines left exactly as they were, in order — of the runs that long, the one leaving the fewest lines added or
   removed, so an old line is kept unmatched only when it must be (ties: a new line is passed over before an old one). Between two such lines, the old lines no longer there and the new lines not
   there before are paired off in order — or, where the stretch's lines can be paired more than one way, by the pairing
   whose pairs are the most alike overall, if it is more alike than the one in order (his D3283, 5 Dec 26: the HELO removed and the TANKER under it re-timed, the dot stays above the
   TANKER) — and each pair is ONE edited line (changed, its new words marked — never a removal
   and an addition); wherever a kept line follows (between two kept lines, or above the first — the round 2 code read,
   Astra) a new line with no old line left to pair fills a removed line's kept place
   there (the later mark replaces the older one); at the list's end it is added AFTER the kept places — Add row only
   appends, and the approved drawing keeps AL1's removed helo above AL2's added trainer (the fresh Opus M1, Astra F2);
   an old line left over is removed, its place kept with this step's mark. A line carried over keeps the amendment that
   last changed it. What a comparison of two lists cannot tell apart — a swap of two lines' words, two equal lines —
   reads by this rule, as built — D3279's reading, answered by his D3283 — save an identical twin under a removed line,
   where of the lineups keeping as many lines the one keeping the dot in place wins (his D3336, the note above
   lcsPairs); pinned in trafficmarks.test.ts. */
import { dayApproved, dayCurVer, daySnapOf, dayVersions, nextSeq } from './publish'
import { isDraftVer } from './drafts'
import { verSeq } from './verid'

/* one place in the list after a step: a line (its words, and the amendment that last changed it — null: as in the
   Original) or a removed line's kept place (the amendment that removed it) */
export type TrEntry = { text: string, seq: number | null } | { gone: true, seq: number }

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
function pairsScore(A: number[][], pairs: Array<[number, number]>): number {
  const BIG = A.length + A[0].length + 1
  return pairs.reduce((s, [i, j]) => s + BIG + A[i][j], 0)
}

/* the pairing of one stretch's old lines with its new ones, in order, worth the most (D3283): as many pairs as the
   shorter list allows, then the most alike. Equal worth: a pair first, then a new line passed over before an old one. */
function likePairs(A: number[][]): { pairs: Array<[number, number]>, score: number } {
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

/* one stretch laid out from a chosen pairing (D3283): each old line paired is its new line, changed, in its place, the
   new lines before it with no old line added just above it; an old line unpaired is removed, its place kept; a kept place
   is filled, as built, only where a kept line follows and only by a new line no old line takes; what is left is added
   after the stretch's kept places */
function stretchFrom(seg: TrEntry[], news: string[], pairs: Array<[number, number]>, between: boolean, seq: number): TrEntry[] {
  const newOf = new Map(pairs), taken = new Set(pairs.map(([, j]) => j))
  const out: TrEntry[] = []
  let ni = 0, oi = 0
  for (const e of seg) {
    if ('gone' in e) {
      if (between && ni < news.length && !taken.has(ni)) out.push({ text: news[ni++], seq })
      else out.push(e)
    } else {
      const j = newOf.get(oi++)
      if (j == null) { out.push({ gone: true, seq }); continue }
      while (ni < j) out.push({ text: news[ni++], seq })
      out.push({ text: news[ni++], seq })
    }
  }
  while (ni < news.length) out.push({ text: news[ni++], seq })
  return out
}

/* one step: the entries as they stood (lines and kept places), the list after, the step's amendment number */
export function trStep(prev: TrEntry[], next: string[], seq: number): TrEntry[] {
  const vis = prev.map((e, k) => ('gone' in e ? -1 : k)).filter(k => k >= 0)
  /* each pair of lines' likeness worked out once a step, whether the lineup (D3336) or a stretch's pairing (D3283) asks */
  const known = new Map<string, Map<string, number>>()
  const like = (x: string, y: string): number => {
    let r = known.get(x)
    if (!r) known.set(x, (r = new Map()))
    let v = r.get(y)
    if (v == null) r.set(y, (v = alike(x, y)))
    return v
  }
  const pairs = lcsPairs(vis.map(k => (prev[k] as { text: string }).text), next, like)
  const out: TrEntry[] = []
  /* the stretches between kept lines: in `prev`, from one kept line's entry (exclusive) to the next's; in `next`, the
     same between their matched lines; the last stretch runs to both lists' ends */
  let pe = 0, nb = 0
  const bounds = pairs.map(([vi, nj]) => [vis[vi], nj] as [number, number]).concat([[prev.length, next.length]])
  for (const [pk, nj] of bounds) {
    const seg = prev.slice(pe, pk)
    const news = next.slice(nb, nj)
    const between = pk < prev.length                    // a stretch with a kept line after it (not the list's end)
    /* the stretch as built (D3279): old lines paired with new ones in order */
    const inOrder: TrEntry[] = []
    const olds: string[] = [], orderPairs: Array<[number, number]> = []
    let ni = 0
    let oldsLeft = seg.filter(e => !('gone' in e)).length
    for (const e of seg) {
      if ('gone' in e) {
        /* a kept place is filled only where a kept line follows it (between two kept lines, or above the first), and only
           by a new line no old line here still needs —
           taken in order, so the lines stay in the order the list has them */
        if (between && news.length - ni > oldsLeft) inOrder.push({ text: news[ni++], seq })
        else inOrder.push(e)
      } else {
        oldsLeft--
        olds.push(e.text)
        if (ni < news.length) { orderPairs.push([olds.length - 1, ni]); inOrder.push({ text: news[ni++], seq }) }   // an edited line: changed, in its place
        else inOrder.push({ gone: true, seq })                      // removed: its place kept
      }
    }
    while (ni < news.length) inOrder.push({ text: news[ni++], seq })    // added, after the stretch's kept places
    /* his D3283: where a pairing of the old and new lines that are MORE alike exists, it is taken instead, so a dot stays
       where its line went (the HELO removed and the TANKER under it re-timed: the TANKER pairs with the old TANKER);
       where none is more alike, the pairing in order above stands */
    let laid = inOrder
    /* with as many new lines as old, or none on one side, only one pairing in order exists: nothing to work out (Astra's
       round 3 read — the window is painted on every commit) */
    if (olds.length && news.length && olds.length !== news.length) {
      const A = olds.map(o => news.map(n => like(o, n)))
      const best = likePairs(A)
      if (best.score > pairsScore(A, orderPairs) + 1e-9) { laid = stretchFrom(seg, news, best.pairs, between, seq); trCounts.likeTaken++ }
    }
    out.push(...laid)
    if (pk < prev.length) out.push(prev[pk])                         // the kept line, its own mark unchanged
    pe = pk + 1; nb = nj + 1
  }
  return out
}

/* a wave in a day as it stood: found by its hidden id, by its place only where it has none (an old test's hand-made day) */
function waveIn(d: any, rid: any, gi: number): any {
  const ws = ((d && d.waves) || []) as any[]
  if (rid) return ws.find(w => w && w.rid === rid) || null
  return ws[gi] || null
}
const linesOf = (w: any): string[] => (((w && w.traffic) || []) as any[]).map(x => String(x))

/* THE MARK one place wears — alAttr's own three forms (engine/publish.ts): waiting to go out (dotted), the newest version
   on screen (solid), an older amendment (colour only) — D2618, D2970, D2971. "Newest" is the version on screen, never the
   newest mark: a line of an amendment older than that version is older, whatever else changed. */
export type TrMark = { seq: number, kind: 'newest' | 'older' | 'waiting' }
export type TrRow = { line: number, mark: TrMark | null } | { gone: true, mark: TrMark }

/* the attributes for a mark, in the shapes alcAttr / alAttr write, so the amendment look's existing rules colour and
   underline the window's lines (04-pucks-sections.css) */
export function trMarkAttr(m: TrMark | null): string {
  if (!m) return ''
  if (m.kind === 'waiting') return ` data-alp="1" data-aln="${m.seq}" title="Edited — goes out as AL${m.seq}"`
  return m.kind === 'older' ? ` data-alc="${m.seq}" data-alo="1" title="Changed at AL${m.seq}"` : ` data-alc="${m.seq}" title="Changed at AL${m.seq}"`
}

/* THE ROWS THE WINDOW DRAWS for one wave, in order: each line (its index in the list shown) with its mark, and each
   removed line's kept place with its mark — or null where nothing is marked (a day never published, a saved plan, the
   Original on screen, a version that cannot be read). `ver` is the version the window shows (pops.ts AIRVER): null = the
   live working copy. `shown` is the list the window lays out; the rows are drawn only if the worked-out list agrees with
   it line for line, so a mark can never sit on the wrong line. Worked out afresh on each paint of the window (a handful
   of lines; no memo — the fresh Opus S10). */
export function trafficRows(di: number, ver: string | null, rid: any, gi: number, shown: string[]): TrRow[] | null {
  di = +di
  if (ver != null && isDraftVer(ver)) return null                              // a saved plan (D3279 point 4)
  if (ver == null && !dayApproved(di)) return null                            // a day never published (point 4)
  const face = ver != null ? String(ver) : dayCurVer(di)
  if (face == null) return null
  const newest = verSeq(String(face))
  if (!(newest >= 0)) return null
  /* the issued versions up to the one on screen, oldest first (dayVersions: 'live', the Original, then each AL by seq) */
  const ids = (dayVersions(di) as any[]).filter(v => v !== 'live' && verSeq(String(v)) <= newest)
  if (!ids.length || verSeq(String(ids[0])) !== 0) return null
  /* a version without the wave carries nothing of it forward: the wave was not there, so its lines were not removed,
     and where it appears again (an older version loaded, a saved plan switched in — the wave keeps its hidden id) every
     line is new at that step, never kept places above the same lines added (the fresh Opus code read's F2) */
  let entries: TrEntry[] = []
  let absent = false
  for (let k = 0; k < ids.length; k++) {
    const sn: any = daySnapOf(di, ids[k])
    if (!sn || !sn.d) return null
    const w = waveIn(sn.d, rid, gi)
    if (!w) { entries = []; absent = true; continue }
    const lines = linesOf(w), seq = verSeq(String(ids[k]))
    entries = k === 0 ? lines.map(t => ({ text: t, seq: null })) : absent ? lines.map(t => ({ text: t, seq })) : trStep(entries, lines, seq)
    absent = false
  }
  let waiting: number | null = null
  if (ver == null) { waiting = +nextSeq(di); entries = trStep(entries, shown.map(x => String(x)), waiting) }
  const vis = entries.filter(e => !('gone' in e)) as Array<{ text: string, seq: number | null }>
  if (vis.length !== shown.length || vis.some((e, k) => e.text !== String(shown[k]))) return null
  if (!entries.some(e => e.seq != null)) return null
  const markOf = (seq: number): TrMark => ({ seq, kind: seq === waiting ? 'waiting' : seq < newest ? 'older' : 'newest' })
  let k = 0
  return entries.map(e => ('gone' in e)
    ? { gone: true as const, mark: markOf(e.seq) }
    : { line: k++, mark: e.seq == null ? null : markOf(e.seq) })
}
