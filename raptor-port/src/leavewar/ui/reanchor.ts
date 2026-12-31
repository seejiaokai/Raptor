/* WHERE THE LEAVE WAR'S GRID STANDS, the decisions alone, so a unit test can hold them (jsdom has no layout). The doing is
   Matrix.tsx: `jumpTo`, `land`, `landAgain`; for a grid that is his, `keepHis` and the anchor's layout effect. */

/* WHERE THE LANDING SCROLLS TO — rounded DOWN on the screen's own dot grid, never only on whole pixels (fix read 4's claim
   5, the 125% case, 19 Nov 26). The browser keeps the sideways scroll in whole screen dots: one pixel at a scaling of
   100%, 0.8px at his PC's 125%, and it rounds a write to the NEAREST dot — so a whole-pixel floor (6062.135 → 6062) still
   came back as 6062.4, the day 0.275px under the counter column. Flooring in dots (7577.67 → 7577 → 6061.6) puts the day
   0–1 dot clear, every time; at 100% it is the old whole-pixel floor exactly. The 0.01 absorbs float noise in the sum. */
export function landingScroll(exact: number, dpr: number): number {
  const d = dpr > 0 ? dpr : 1
  return Math.floor(exact * d + 0.01) / d
}

/* HAS THE GRID LEFT ITS LANDING? It stands where its own last write left it (`own`, read back after the write, so the browser's
   rounding is in it) or it does not. A click, a key or a window opening moves nothing; a sideways wheel, the scroll bar, arrow
   keys, Tab bringing a cell into view, a drag at the edge all do (fix read 4's claim 5).
   …BUT THE BROWSER MOVES IT TOO: a redraw that leaves the year shorter than where the grid stood (a row gone, its codes no
   longer widening the days) brings the scroll in to the new end by itself. Read as his, that ended DEC's landing and was taken
   off a second time: DEC slid back to October (29 Dec 26). So a grid that stood at or past the end, and stands AT it, has not
   left. `max` — how far the grid can scroll now, asked only when the place differs. 0 IS A REAL END: a period that fits whole in a
   widened window can stand nowhere else, so its days and their distance are kept and given back once the space is short again
   (30 Dec 26: read as "not laid out", it lost the month pressed, and his own place). Null: hidden or not laid out, nothing to go by. */
export function leftTheLanding(scrollLeft: number, own: number | null, max?: () => number | null): boolean {
  if (own == null) return true
  if (Math.abs(scrollLeft - own) <= 0.01) return false
  const m = max?.() ?? null
  return m === null || own < m - 1 || scrollLeft < m - 1
}

/* THE GRID'S LANDING — the one note of where the grid was asked to stand (29 Dec 26). It keeps the DAY asked for, never only the
   place the scroll came out at, so a redraw that moves the days puts that day back; and the newest ask is the only one.
   - 'kept'   — not made: another page stands in the grid's place. Made when the grid shows;
   - 'coming' — its month is being drawn: made in the commit that draws it, and until then nothing reads the view;
   - 'here'   — made: `at` is where the grid's own write left it.
   `lit` — the month (its index) whose button stays lit while the grid stands there: a month pressed, an Undo's; null, the
   readout's to say. `his` — the grid is the person's again: no redraw puts the day back, and the month stays lit only while it
   still sits at the names or the year's end (Matrix.tsx measureStrip). */
export interface Landing { date: string; lit: number | null; how: 'kept' | 'coming' | 'here'; at: number | null; his: boolean }

/* HIS OWN PLACE, KEPT AS A LANDING IS (his D4792, 29 Dec 26: after his own sideways scroll, folding or unfolding a group leaves the days exactly where he
   put them, however many groups he folds; the Manning rows the same). One note, taken before the first fold and worked from at every redraw while it
   stands, never taken again from what the last redraw left: each write is rounded to a screen dot, and ten folds are then one dot out at most, not ten.
   `date` — the day he goes by (`hisDay`). `off` — how far its left side stands from the edge of the names and balances. `at` — where the scroll stood at
   the end of the last commit that kept the note, WRITTEN OR OWED (a finger down): anywhere else since, and he has moved the grid (`leftTheLanding`). */
export interface HisPlace { date: string; off: number; at: number | null }

/* THE DAY HE GOES BY: the first WHOLE one between the names and the right edge, whole to within a pixel (at 125% a day landed at the names can stand a
   fraction under them); none whole, the one that stands across the names' edge, else the only one in sight. The day columns alone, never a
   placeholder; null where none is in view. `at` — one column's two sides; they run left to right, so nine reads find it in a year. */
export function hisDay(n: number, at: (i: number) => { left: number; right: number }, viewL: number, viewR: number): { i: number; off: number } | null {
  let lo = 0, hi = n - 1, first = n
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (at(mid).left >= viewL - 1) { first = mid; hi = mid - 1 } else lo = mid + 1 }
  const next = first < n ? at(first) : null, across = first > 0 ? at(first - 1) : null
  if (next && next.right <= viewR + 1) return { i: first, off: next.left - viewL }
  if (across && across.right > viewL) return { i: first - 1, off: across.left - viewL }
  return next && next.left < viewR ? { i: first, off: next.left - viewL } : null
}

/* WHERE THAT DAY'S SCROLL COMES OUT: to the NEAREST screen dot (a landing rounds down: `landingScroll`; here the day has no edge to stay clear of), and
   only as far as the grid can go: at the year's end, or in a period that fits whole, as near as it can. */
export function hisScroll(exact: number, dpr: number, max: number): number {
  const d = dpr > 0 ? dpr : 1
  return Math.max(0, Math.min(Math.round(exact * d) / d, max))
}

/* THE MONTHS A LANDING WILL SHOW, SAID BEFORE ANYTHING IS DRAWN (29 Dec 26 — the speed of opening). A period opens, or is
   picked, on a day known before its first redraw (Matrix.tsx: the day asked for, else the period's own). The rows that ride
   those months are drawn with that first redraw, so the measure that follows the landing finds them there already and asks
   for no second redraw of the whole grid: on a desktop that second redraw put a second on the first sight of the grid.
   A GUESS, never the last word: `days` (how many day columns the view holds) is an estimate, and the measure after the
   landing is still made; where the two name different rows the grid is redrawn once, as it was. So a wrong guess costs time,
   never a wrong row. At the period's end the view cannot bring `date` to the names (the year's end): it shows the last `days`
   days. 'yyyy-mm|yyyy-mm', the form the row test reads (rowinwindow.ts). */
export function landingWindow(date: string, start: string, end: string, days: number): string {
  const DAY = 86_400_000, at = (d: string) => Date.parse(d + 'T00:00:00Z'), ym = (t: number) => new Date(t).toISOString().slice(0, 7)
  const n = Math.max(1, Math.floor(days)) - 1
  const last = Math.min(at(end), Math.max(at(date), at(start)) + n * DAY)
  const first = Math.max(at(start), Math.min(Math.max(at(date), at(start)), at(end) - n * DAY))
  return `${ym(first)}|${ym(last)}`
}

/* HOW FAR TO MOVE THE GRID AFTER A REDRAW, so that a grid that is HIS keeps his first day in view where it was (Matrix.tsx, the
   anchor); 0 — write nothing. A landing of the grid's own is not decided here: it is made again on its day (landAgain).
   - On a touch screen a scroll write kills an inertial fling dead (iOS), so a redraw his own flick brought is left alone, unless
     a jump just ran (`fromJump`) or a month was drawn on the left (`colShift`).
   - Never for a pixel or less.
   - A SCROLL SINCE THE NOTE IS KEPT (Astra's read of chat 112's fix, 19 Nov 26): the note is taken at rest and applied a task
     later; an arrow key, a drag at the edge or a wheel in between moved the day too. Only what the redraw itself moved is
     corrected: `anchorLeft` less that scroll is where the day would stand by it alone. */
export function reanchorShift(o: {
  coarse: boolean; fromJump: boolean; colShift: boolean
  cellLeft: number; anchorLeft: number; anchorSl: number; nowSl: number
}): number {
  if (o.coarse && !o.fromJump && !o.colShift) return 0
  const shift = o.cellLeft - (o.anchorLeft - (o.nowSl - o.anchorSl))
  return Math.abs(shift) > 1 ? shift : 0
}
