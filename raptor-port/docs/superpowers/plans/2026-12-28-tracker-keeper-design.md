# How a drawn line and its prerequisite are held together: the design taken (28 Dec 26, chat 630)

[TRK-LINE-LOSES-LINK]. Two fresh designers, Opus and Astra, each on extra thinking and blind to the other, redesigned A3, A4 and A10 of
`2026-12-28-tracker-line-link-plan.md` (D4597). Both ran through one check of the host's (every prerequisite, event, line and moved ball of the four
shipped charts, one at a time, then a Reset and a second one): **both right in every row.** The host takes Opus's, below, word for word but for the one change named next:

| | Opus | Astra |
|---|---|---|
| the module | 300 lines | 568 |
| the new field on a drawn line | `from`, the end it starts at | `bind`, that end and every prerequisite it made |
| one event deleted, then Reset: cases in which an app line stays out | 402 of 833 | 459 of 833 |
| one prerequisite taken out, then Reset: the same | none | 132 of 1,112 |

**The host's notes for the build.**
- **The host's one change to the module (chat 636), in `edit`, the loop over `touched`:** a touched line that is not in the drawing it works on is passed over. Before it, a line deleted together
  with the old clean-up (the ends that rested on it let go) threw on 4 deletes. `deleteLine` still loses that clean-up. Run again on all four charts, with and without it: right in every row.
- **Written into the plan as A3, A4 and A10** (chat 636), with the lines it changes elsewhere; where the two differ the plan stands.
- **Nothing but data was checked.** No picture of what `follow`, `runOn` and `unhook` leave has been looked at by the host: the walk looks at each.
- **NOT TO BE BUILT** until it is read by Astra and by a fresh Opus that wrote none of it, and `plan-gate.mjs` has cleared the plan with it.
- **His to decide, a picture each (D1625):** whether the app says so when one of its own lines cannot come back at a Reset because of a prerequisite he made
  (recommended: yes, one line in the hint bar); and the new words in its §6.
- Astra's whole design: `D:/raptor-work/630/readers/keeper-astra-report.md`. Worth taking from it: its three likeliest weaknesses as walk scenarios.

---

# The keeper redesigned (the Opus of the two), 28 Dec 26

Nothing in the project was changed. The design below ran as code on the four shipped charts and on a copy of each.
- About 25,200 single edits, each followed by a Reset and a second Reset.
- 38,646 edits and 2,063 Resets in random sessions.
- **Zero** prerequisites lost or added that nobody touched, and **zero** drawings saying what the list has not got. The one by-eye remainder is named in §2.
- It is a model on real data. No app was pressed and no test file was run.

## 1. The cause
- **The list and the drawing are treated as equals.** Every rule so far worked out what the whole drawing "means" before and after an edit, then read the difference as the person's wish. But that meaning also changes when nobody edits a line: a ball moves (a line with no arrowhead is read by height), an arrow goes that other lines rested on, an event goes, a drawing is laid over moved balls.
- **So the wrong question was asked.** "What does the drawing say now?" cannot tell what was named from what merely followed.
- **The cure is one direction.** The list alone says what needs what, and the drawing only shows it.
  - A list edit changes the pairs it names, and the drawing is then cut to fit.
  - A line edit changes the pairs *that one line* says by itself.
  - Nothing else reaches either.

## 2. The design

### Counts (shipped charts; the copies gave the same)

| Edit, on all four charts | Edits | Others lost / added | Drawing says too much | Refused | App lines a Reset left out |
|---|---|---|---|---|---|
| each prerequisite taken out | 1,112 | 0 / 0 | 0 | 0 | 0 |
| each plain arrow's end put on another event | 808 | 0 / 0 | 0 | 0 | 0 |
| each event taken out | 833 | 0 / 0 | 0 | 0 | 532 (below) |
| each line deleted | 325 | 0 / 0 | 0 | 0 | 0 |
| each line turned (next state; right round) | 650 | 0 / 0 | 0 | 0 | 0 |
| each line's ends put on a ball; let go | 1,300 | 0 / 0 | 0 | 87, all real loops | 0 |
| each ball moved four ways, then the letter size | 3,332 | 0 / 0 | 0 | 0 | 0 |

- **Second Reset:** changed nothing, every time. Reset on an untouched chart is identical to the byte.
- **The 532 left out** are all lines of an event he deleted: 490 end on that event, 42 only served it. The most at once is 7 (ACG-02 on A/G - A/A).
- **At a Reset, 13 prerequisites went.** Each was one a turned app line had made the wrong way round, and it gave way to the line coming back.
- **By eye:** no loose end touches a ball, arrow or line it does not join. One remainder: in 49 of the 1,112, the app's own arrow for a pair that left a joined drawing runs for part of its way along what is left of that drawing (31 more such edits among the turned and re-ended lines). The app's router already does this with any two of its own arrows. I drew two of the edits; they read correctly.
- **Cost:** 4 to 6 ms an edit, 5 to 9 ms a Reset (worst 40 ms). Nothing runs while a finger moves. `capture()` is untouched.

### A3 (new text). The keeper: `src/tracker/app/keeper.js`, new, pure, no imports
It is the module in §3, as it stands. Nothing in it draws, stores or keeps anything.

| Exported | Takes | Returns |
|---|---|---|
| `load(chart, shipped, lib)` | a chart as stored | the chart with the six keys filled and every headless line given its way |
| `edit(chart, kind, change, lib)` | the draft before; the raw edit | `{ ok, loop, chart }` |
| `turn(chart, id, lib)` | a drawn line | the Arrow button's next legal state; `loop` = the one passed over |
| `resetWith(chart, shipped, lib)` | the draft; the app's chart or null | `{ chart, off }`; `off` = app prerequisites that would loop with one he made |
| `said(lines, on)`, `drawings`, `start` | lines; Map id → event | the pairs a drawing says; its joined groups; the end a line starts at |

**Which way a line runs.** To its arrowhead. With none, from the end named in the one new field, `from: 'a' | 'b'`, on a stored line. It never depends on where the balls are. `from` is written:
- when a headless line is drawn, or an end of it is joined to something: its higher end at that moment, as today;
- when a line is first turned: the way it ran before, so "No arrow — using the direction it was drawn in" becomes true.

**A chart without the field:**
- *The four shipped:* read at the map's own places, never at moved ones.
- *His stored charts and an imported file:* read by height as today, then corrected by the list, which leads.
- The first ✓ Save changes writes the field. An export and a copy carry it.

**Who owns a prerequisite.** `__derived` holds a pair only if a line put it in the list and a line still says it. A pair already in the list is never claimed. A pair no line says any more is released: it stays, plain, and the app draws its own arrow.

**What `edit` does, in order:**
1. Drop prerequisites naming an event that is not there.
2. If no line and no pair changed, return. This is where bends, letters, merges, and an added event or prerequisite stop.
3. For the one line edited, work out what it says *by itself*: what the drawing says with it and not without it, with whatever rests on it left out. Of those pairs, take the ones a line made that nothing says now; add the new ones. If one would loop, refuse.
4. If the list lost something, cut the drawing until it says nothing the list lacks. A line is cut back to the nearest thing that rests on it, and goes if nothing does. Of the two ways to cut a joined drawing, keep the one that leaves more.
5. An end that rested on an arrow now gone runs on along that arrow's own path to the event it led to. So T-04 taken out of TR(S)-1 leaves ST-04, ST-05, OPS-02 and OPS-03 still drawn into it.
6. If a cut end lies on another line or on an arrow newly drawn, that whole drawing goes and the app's arrows stand for it.
7. Clean up bends, places, letters and crossings of what went. An arrow that takes a line's place hops over the rest of its old drawing.

**In `core.js`:**
```
const LIB = { use(c) { SYL = c.SYL; byid = {}; SYL.forEach(e => byid[e.id] = e); layout = c.layout; edgeMeta = layout.__edgeMeta || {}; }, linePts, anchorPt };
/* the app's globals lent to the keeper, and put back */
function keep(fn) { const k = [SYL, byid, layout, edgeMeta, merges, unmerges]; try { return fn(); } finally { [SYL, byid, layout, edgeMeta, merges, unmerges] = k; } }
const shippedChart = id => { const b = baseOf(id); return b && DEFAULT_LAYOUTS[b] ? { SYL: SYLLABI[b], layout: DEFAULT_LAYOUTS[b] } : null; };
```
- `stage` may take an arrow's points from `edgePts(p, c)` directly; in the module they are sampled through `anchorPt`.
- `lineCoveredPairs()` = `said(LINES(), Map of SYL)` less the arrows some line rests on. `lineFlow`, `lineComponents`, `deriveLineLinks` and `DERIVED` go.

**Drawing never changes the chart:**
- `linePts` loses its write-back (`if (!depth) L.pts = …`).
- `computeFlow` keeps `_b` in a local map, not on the events.
- `snapStraight` works on `linePts(A)` and `linePts(B)` and writes `B.pts` only if it changed something.
- `.lvert` starts from `linePts(L)`, not `L.pts`, and writes `L.pts` at the first movement.
- This also cures [TRK-LINE-REROUTED].

### A4 (new text). The one way a chart edit happens
```
function editChart(kind, change, before) {
  if (!before) { if (cancelGestures()) renderBoard(); before = draftSnap(); }     // a press in the hand ends first; a handle's own lift hands in its `before`
  return settle(before, keep(() => edit(draftOf(before), kind, c => { LIB.use(c); loadEdgeMeta(); change(); saveEdgeMeta(); c.SYL = SYL; c.layout = layout; }, LIB)));
}
function settle(before, r) {
  if (!r.ok) { applyDraft(before); return { ok: false, loop: r.loop, made: [] }; }
  const now = textOf(r.chart);
  if (now.syl === before.syl && now.lay === before.lay) { applyDraft(before); return { ok: true, same: true, made: [], loop: r.loop }; }
  applyDraft(now); pushStep({ syl: before.syl, lay: before.lay }); markDirty();
  return { ok: true, loop: r.loop, made: /* pairs in now's list and not in before's, as 'P → K' */ };
}
```
`draftOf(s)` = `{ SYL: JSON.parse(s.syl), layout: JSON.parse(s.lay) }`. No store write. `markDirty()` is called here and from a chart step's Undo/Redo only. The caller redraws, says its hint, and sets its own picks *after* the call.

| Editor | Kind | Its raw change, and nothing more |
|---|---|---|
| `finishLine` | drawLine | push the line |
| `deleteLine` | delLine | remove that line only; its loosening of others goes |
| `.lend` lift | moveEnd | set `L.pts` and `L[key]` |
| `arrowClick`, drawn line | none | `settle(before, keep(() => turn(draftOf(before), id, LIB)))` |
| `arrowClick` on an ordinary arrow, `insertBend`, `.lvert`, `.linehandle`, `applyEndSnap` on the same event | bend | as today |
| `applyEndSnap` to another event | listEdit | move the prerequisite and its bend; its three refusals stay in front |
| `.edgehit` with Delete | delLink | filter the prerequisite |
| `connectClick`, `addModule` | addLink, addEvent | as today, own refusals in front |
| `saveEdit`, `saveSylText` | listEdit | as today; the "drop edge styling" lines go |
| `deleteEvents` | delEvent | `SYL = SYL.filter(…)` only; its whole clean-up block goes |
| `setFont`, `mergeClick` | font, merge | as today |

- **The four handle presses** take `before = draftSnap()` as their first statement. Their cancel is `applyDraft(before); renderBoard()`.
- **A refusal** can only come from a line drawn, turned or re-ended. It is said: `flashHint('That would create a loop.')`.

### A10 (new text). ↺ Reset layout (D4672)
`cancelGestures()`; the question; then `settle(before, { ok: true, ...keep(() => resetWith(draftOf(before), shippedChart(curSylId()), LIB)) })`. It stores nothing until ✓ Save changes. In the app, `resetWith`'s first loop is simply `delete lay[k]`: on a shipped chart no place and the map's place are the same.

1. **Every chart:** places go; letter sizes are the chart's own; his bends and his arrow-with-arrow crossings stay. On a copy or a chart he made, every line and `__derived` go and the list is untouched.
2. **A chart the app ships:** the app's lines come back as shipped. Each app prerequisite the list lacks comes back unless it would loop.
3. **What gives way:** only a pair that an app line *he had turned or re-ended* had made, and only where it would loop with the line coming back.
4. **Then the same cutting as an edit.** An app line still cannot come back in two cases only:
   - its own event is deleted, or the whole of one side of its drawing is;
   - it would loop with a prerequisite he made himself.
5. **One difference he could see:** where he took out the plain arrow an app line ended on, that line comes back ending on the event instead.
6. **Ownership after it:** a pair stays a line's only if it was a line's before *and* the app's own line said it before. A pair the Reset puts back is a line's only if the app ships it so.

If `off` is not empty, the hint names it (§6).

### Other lines of the plan that change
- **A1:** `effectiveLayout(stored, sylId, events)` fills every event's place by A9's rule, calls `keep(() => load({ SYL: events, layout: full }, shippedChart(sylId), LIB).layout)`, then takes away the places `stored` had not. A key of the wrong kind counts as absent.
- **A2:**
  - `draftSnap` = `saveEdgeMeta(); textOf({ SYL, layout })`. `textOf` writes the six keys in one fixed order, merge lists and object keys sorted, then places by name.
  - `clean` is deleted.
  - `applyDraft` ends with `keepPicks()`: `connectSrc`, `mergeFirst`, `selLine`, `selBalls`, or a half-drawn line whose start names something gone is dropped.
- **A5:** test for one of the six keys, not for a name starting `__`.
- **A7:** in place of the `clean` test, compare `at` with `textOf` of the *saved* chart (its saved list, and the effective layout of the stored record). Equal: `clearDirty()`, "no changes to save", nothing written.
- **A12:** `loadCourseNow` and `emptyForMove` also clear every pick.
- **A14, also deleted:** N1 to N4 and `settleChart`, `lineFlow`, `lineComponents`, `DERIVED`, `clean`, `deleteLine`'s loosening, `saveEdit`'s styling drop, `linePts`' write-back.
- **A15, "Not changed: the stored records' shape":** add "except `from` on a drawn line".
- **§5 and the file list:** add `keeper.js`, its test, `data-schema.md`, `data-model.md`; close [TRK-LINE-REROUTED].

## 3. The runnable module
- It needs only `lib.use`, `lib.linePts` and `lib.anchorPt`. Hand a chart through `load` first.
- **Check what a drawing says with the exported `says(chart)`.** The real `lineComponents` still goes by heights, so it misreads headless lines after a move.

```js
/* THE KEEPER OF A DRAWN LINE AND ITS PREREQUISITE. The event list alone says what needs what; a drawing only shows it. So:
   - an edit of the LIST changes the pairs it names, and the drawing is cut to what the list still holds;
   - an edit of ONE LINE changes the pairs that line says by itself, and no other;
   - anything else (a ball's place, a bend, letters, a merge) reaches neither.
   __derived ("made") = the pairs a line put in the list and still stands for: nothing else is ever a line's to take.
   A pair is 'p▸c': c needs p. `on` = Map id -> event. Nothing here draws, stores or keeps anything. */
const SEP = '\u25b8', LK = '\u0000L', ENDS = ['a', 'b']
const KEYS = { __lines: [], __derived: [], __font: {}, __edgeMeta: {}, __merges: [], __unmerges: [] }
const copy = x => structuredClone(x), other = e => (e === 'a' ? 'b' : 'a'), key = (p, c) => p + SEP + c, pair = k => k.split(SEP)

/* ---- the list ---- */
const eventsOf = c => new Map(c.SYL.map(e => [e.id, e]))
const listOf = c => new Set(c.SYL.flatMap(e => (e.prereqs || []).map(p => key(p, e.id))))
const takePair = (on, k) => { const [p, c] = pair(k), e = on.get(c); if (e) e.prereqs = (e.prereqs || []).filter(x => x !== p) }
const addPair = (on, k) => { const [p, c] = pair(k), e = on.get(c); e.prereqs = [...(e.prereqs || []), p] }
function loops(list, k) {   /* would this pair close a loop in that list? */
  const [p, c] = pair(k), next = new Map(), seen = new Set(), todo = [c]
  for (const q of list) { const [a, b] = pair(q); if (!next.has(a)) next.set(a, []); next.get(a).push(b) }
  while (todo.length) { const n = todo.pop(); if (n === p) return true; if (!seen.has(n)) { seen.add(n); todo.push(...(next.get(n) || [])) } }
  return false
}

/* ---- which way a line runs: to its arrowhead; with none, the way it was drawn (`from`, the end it starts at: the one new field). Never where the balls are ---- */
const head = L => (L.arrow == null ? (L.b && L.b.t === 'ball' ? 0 : 2) : L.arrow)
export const start = L => (head(L) === 0 ? 'a' : head(L) === 1 ? 'b' : L.from || 'a')
const pin = L => { const h = head(L); if (h === 2) L.from = start(L); L.arrow = h }   /* before the keeper changes an end: the way no longer hangs on what the line ends on */
function higher(L, lib) {   /* no arrowhead, just drawn or joined: from its higher end, as it is drawn at that moment */
  const P = lib.linePts(L, 1), z = P[P.length - 1]
  return P.length > 1 && P[0].y - z.y > 4 ? 'b' : 'a'
}
/* the event an end speaks for: the ball; on an arrow, the event the arrow leads to where the line finishes there, the one it comes from where it starts there */
const speaksFor = (L, e) => { const an = L[e]; return !an || an.t === 'line' ? null : an.t === 'ball' ? an.id : start(L) === e ? an.p : an.c }

/* ---- what is said ---- */
export function drawings(ls, on) {   /* the lines joined to each other, with the events they come from and lead to */
  const at = new Map(ls.map((L, i) => [L.id, i])), up = ls.map((_, i) => i), all = new Map()
  const root = i => { while (up[i] !== i) i = up[i]; return i }
  ls.forEach((L, i) => { for (const e of ENDS) if (L[e] && L[e].t === 'line' && at.has(L[e].id)) up[root(i)] = root(at.get(L[e].id)) })
  ls.forEach((L, i) => {
    const r = root(i), g = all.get(r) || { lines: [], from: new Set(), to: new Set() }
    all.set(r, g); g.lines.push(L)
    for (const e of ENDS) { const id = speaksFor(L, e); if (id != null && on.has(id)) (e === start(L) ? g.from : g.to).add(id) }
  })
  return [...all.values()]
}
const pairsOf = g => [...g.from].flatMap(p => [...g.to].filter(c => c !== p).map(c => key(p, c)))
export const said = (ls, on) => new Set(drawings(ls, on).flatMap(pairsOf))
const speaking = (ls, on) => new Set(drawings(ls, on).filter(g => pairsOf(g).length).flatMap(g => g.lines.map(L => L.id)))
/* what ONE line says by itself: what the drawing says with it and not without it. What only rests on it is left out of both; but where the
   line has a loose end, what rests on it is all it leads to, and stays in both */
function own(ls, id, on) {
  const L = ls.find(x => x.id === id), ends = ENDS.filter(e => L[e])
  const base = ends.length < 2 ? ls : ls.map(x => ({ ...x, ...Object.fromEntries(ENDS.filter(e => x[e] && x[e].t === 'line' && x[e].id === id).map(e => [e, null])) }))
  const less = ends.length === 1 ? base.map(x => (x === L ? { ...x, a: null, b: null } : x)) : base.filter(x => x.id !== id)
  const without = said(less, on)
  return new Set([...said(base, on)].filter(k => !without.has(k)))
}

/* ---- cutting a drawing. d = { ls, route, spoke, cut }: its lines; each line's points as drawn; the ids of the lines that stood for something
   before the edit; the ids of those whose points the keeper has changed ---- */
const resting = (ls, id) => ls.flatMap(L => ENDS.filter(e => L[e] && L[e].t === 'line' && L[e].id === id).map(e => ({ L, e })))
const placeOn = (P, an) => Math.max(0, Math.min(P.length - 2, an.i | 0)) + Math.max(0, Math.min(1, an.u == null ? 0.5 : an.u))   /* as anchorPt reads it */
const pointAt = (P, s) => { const i = Math.max(0, Math.min(P.length - 2, Math.floor(s))), a = P[i], b = P[i + 1] || a, u = s - i; return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u } }
const plain = P => P.filter((p, i) => !i || Math.abs(p.x - P[i - 1].x) > 0.5 || Math.abs(p.y - P[i - 1].y) > 0.5)
function nearestOn(P, q) {
  let best = { i: 0, u: 0 }, far = Infinity
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], vx = P[i + 1].x - a.x, vy = P[i + 1].y - a.y, ll = vx * vx + vy * vy
    const u = ll ? Math.max(0, Math.min(1, ((q.x - a.x) * vx + (q.y - a.y) * vy) / ll)) : 0, dd = (a.x + vx * u - q.x) ** 2 + (a.y + vy * u - q.y) ** 2
    if (dd < far) { far = dd; best = { i, u } }
  }
  return best
}
const reroute = (d, L, P) => { L.pts = P.map(p => ({ x: p.x, y: p.y })); d.route.set(L.id, L.pts); d.cut.add(L.id) }
const drop = (d, L) => { d.ls.splice(d.ls.indexOf(L), 1) }
const letGo = (d, L, e) => { pin(L); L[e] = null; reroute(d, L, d.route.get(L.id)) }   /* loose, where it is drawn */
/* end `e` of L stops joining: L is cut back from there to the nearest line that rests on it. With nothing resting on it L goes, and with it
   what that leaves hanging (a stub, a tail past the last joint) */
function cutEnd(d, L, e) {
  pin(L); L[e] = null
  const at = resting(d.ls, L.id), P = d.route.get(L.id), stay = L[other(e)]
  const off = r => { if (d.ls.includes(r.L)) d.spoke.has(r.L.id) ? cutEnd(d, r.L, r.e) : letGo(d, r.L, r.e) }
  if (!at.length) {
    drop(d, L)
    const H = stay && stay.t === 'line' && d.ls.find(x => x.id === stay.id)
    if (H && d.spoke.has(H.id)) for (const x of ENDS) if (!H[x] && d.ls.includes(H)) cutEnd(d, H, x)
    return
  }
  const s = at.map(r => placeOn(P, r.L[r.e])), lo = L.a ? 0 : Math.min(...s), hi = L.b ? P.length - 1 : Math.max(...s)
  const Q = plain([pointAt(P, lo), ...P.filter((_, i) => i > lo && i < hi), pointAt(P, hi)])
  if (Q.length > 1) {
    at.forEach((r, n) => { r.L[r.e] = { ...r.L[r.e], ...nearestOn(Q, pointAt(P, s[n])) } })
    return reroute(d, L, Q)
  }
  /* only the point the others meet at is left of it. Where it still joined something there, they join that themselves; else they go on
     meeting on the first one's own loose end; one alone is cut in its turn */
  drop(d, L)
  if (stay && at.every(r => (start(r.L) === r.e) === (start(L) !== e))) return at.forEach(r => { pin(r.L); r.L[r.e] = { ...stay } })
  const [h, ...more] = at
  if (stay || !more.length) return at.forEach(off)
  letGo(d, h.L, h.e)
  const n = d.route.get(h.L.id).length
  for (const m of more) { pin(m.L); m.L[m.e] = { t: 'line', id: h.L.id, i: h.e === 'a' ? 0 : Math.max(0, n - 2), u: h.e === 'a' ? 0 : 1 } }
}
const twin = d => ({ ...d, ls: copy(d.ls), route: new Map(d.route), cut: new Set(d.cut) })
/* of the ways to cut, the one that leaves the most said of what the list holds; the first where they are equal */
const fuller = (ds, has, on) => ds.map(d => ({ d, n: [...said(d.ls, on)].filter(has).length })).reduce((x, y) => (y.n > x.n ? y : x)).d
/* a drawing that stood for something and says nothing any more goes; never the one the line in his hand (`hand`) is in */
const sweep = (d, on, hand) => { for (const g of drawings(d.ls, on)) if (!pairsOf(g).length && !g.lines.includes(hand) && g.lines.some(L => d.spoke.has(L.id))) g.lines.forEach(L => drop(d, L)) }
/* THE DRAWING FOLLOWS THE LIST: cut until it says no pair `has` refuses. For a pair taken out of a joined drawing, either every line its first event
   starts, or every line its second event ends, is cut there: whichever keeps more */
function follow(d, has, on) {
  for (const L of [...d.ls]) for (const e of ENDS) { const id = d.ls.includes(L) ? speaksFor(L, e) : null; if (id != null && !on.has(id)) cutEnd(d, L, e) }
  for (;;) {
    const g = drawings(d.ls, on).find(x => pairsOf(x).some(k => !has(k))); if (!g) break
    const ids = new Set(g.lines.map(L => L.id)), ends = pair(pairsOf(g).find(k => !has(k)))
    d = fuller(ends.map((id, n) => {
      const t = twin(d)
      for (const L of [...t.ls]) for (const e of ENDS) if (ids.has(L.id) && t.ls.includes(L) && (start(L) === e) === !n && speaksFor(L, e) === id) cutEnd(t, L, e)
      return t
    }), has, on)
  }
  sweep(d, on)
  return d
}
/* an end that rested on an arrow that is gone runs on the way the arrow went: to the event it led to, or back to the one it came from. (Where one
   line joined the arrow before another left it, the one that left is cut: the two together would draw the arrow again.) */
function runOn(d, has, arrow) {
  const gone = new Map()
  for (const L of d.ls) for (const e of ENDS) { const an = L[e], k = an && an.t === 'edge' && key(an.p, an.c); if (k && !has(k)) gone.set(k, [...(gone.get(k) || []), { L, e, back: start(L) === e }]) }
  for (const [k, at] of gone) {
    const [p, c] = pair(k), way = arrow(p, c)
    for (const r of at) r.s = placeOn(way.pts, r.L[r.e])
    const joins = Math.min(...at.filter(r => !r.back).map(r => r.s))
    for (const r of at) {
      if (r.back && r.s > joins + 1e-6) { cutEnd(d, r.L, r.e); continue }
      const n = Math.floor(r.s), rest = r.back ? way.pts.slice(0, n + 1).reverse() : way.pts.slice(n + 1), P = d.route.get(r.L.id)
      pin(r.L)
      r.L[r.e] = { t: 'ball', id: r.back ? p : c, side: r.back ? way.from : way.to }
      if (!r.back && r.L.arrow === 2) r.L.arrow = r.e === 'b' ? 0 : 1
      reroute(d, r.L, plain(r.e === 'b' ? [...P, ...rest] : [...rest.reverse(), ...P]))
    }
  }
}
/* BY EYE TOO: where an end the keeper left loose lies on another drawing's line, or on an arrow the app now draws in a line's place, it reads as
   joined there: that drawing goes whole and the app's own arrows stand for it. `shown(says)` = the points of those arrows */
function unhook(d, on, shown, hand) {
  const lies = (P, q) => { if (P.length < 2) return false; const { i, u } = nearestOn(P, q), z = pointAt(P, i + u); return Math.hypot(z.x - q.x, z.y - q.y) < 3 }
  for (;;) {
    const all = drawings(d.ls, on), arrows = shown(new Set(all.flatMap(pairsOf)))
    const bad = all.find(g => !g.lines.includes(hand) && g.lines.some(L => d.cut.has(L.id) && ENDS.some(e => {
      const P = d.route.get(L.id), q = P[e === 'a' ? 0 : P.length - 1]
      return !L[e] && (arrows.some(A => lies(A, q)) || d.ls.some(M => !g.lines.includes(M) && lies(d.route.get(M.id), q)))
    })))
    if (!bad) return
    bad.lines.forEach(L => drop(d, L))
  }
}

/* ---- the drawing read off the app's own functions; nothing is written ---- */
function stage(chart, lib) {
  lib.use(chart)
  const route = new Map(chart.layout.__lines.map(L => [L.id, lib.linePts(L, 1)])), ways = new Map(), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  const side = (id, q) => ['N', 'S', 'E', 'W'].reduce((x, y) => (far(lib.anchorPt({ t: 'ball', id, side: y }, q), q) < far(lib.anchorPt({ t: 'ball', id, side: x }, q), q) ? y : x))
  const arrow = (p, c) => {   /* an arrow's points as the app draws it (in the app: edgePts), and the sides of the two balls it runs between */
    const k = key(p, c); if (ways.has(k)) return ways.get(k)
    const at = (i, u) => lib.anchorPt({ t: 'edge', p, c, i, u }, { x: 0, y: 0 }), pts = [at(0, 0)]
    for (let i = 0; i < 40; i++) { const z = at(i, 1); if (i && far(z, pts[i]) < 0.01) break; pts.push(z) }
    ways.set(k, { pts, from: side(p, pts[0]), to: side(c, pts[pts.length - 1]) }); return ways.get(k)
  }
  return { route, arrow }
}

/* ---- A CHART AS IT IS READ: each of the six keys that is absent, or not of its kind, filled; every line with no arrowhead given its way, once ---- */
export function load(chart, shipped, lib) {
  const c = copy(chart), kind = (v, like) => v != null && typeof v === 'object' && Array.isArray(v) === Array.isArray(like)
  for (const k in KEYS) if (!kind(c.layout[k], KEYS[k])) c.layout[k] = copy(!shipped || !kind(shipped.layout[k], KEYS[k]) ? KEYS[k] : k === '__lines' ? load(shipped, null, lib).layout.__lines : shipped.layout[k])
  const bare = c.layout.__lines.filter(L => head(L) === 2 && !L.from)
  if (!bare.length) return c
  lib.use(c)
  for (const L of bare) L.from = higher(L, lib)
  /* a ball may have been moved since it was drawn, so the list leads: turned, one at a time, while that says less the list has not got, or more it has */
  const list = listOf(c), on = eventsOf(c), score = () => [...said(c.layout.__lines, on)].reduce((n, k) => n + (list.has(k) ? 1 : -1000), 0)
  for (let best = score(), turned = true; turned;) {
    turned = null
    for (const L of bare) { L.from = other(L.from); const n = score(); if (n > best) { best = n; turned = L } L.from = other(L.from) }
    if (turned) turned.from = other(turned.from)
  }
  return c
}

/* ---- ONE EDIT ---- */
const OF_THE_LIST = new Set(['delEvent', 'delLink', 'addLink', 'listEdit', 'addEvent'])
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y)
export function edit(chart, kind, change, lib) {
  const was = load(chart, null, lib), now = copy(was); change(now)
  const L0 = was.layout.__lines, before = new Map(L0.map(L => [L.id, L])), prior = listOf(was), on0 = eventsOf(was), on = eventsOf(now), lay = now.layout
  if (OF_THE_LIST.has(kind)) { lay.__lines = copy(L0); lay.__derived = copy(was.layout.__derived) }
  const killed = [...on0.keys()].filter(id => !on.has(id))
  if (killed.length || kind === 'listEdit') for (const e of now.SYL) if ((e.prereqs || []).some(p => !on.has(p))) e.prereqs = e.prereqs.filter(p => on.has(p))
  const kept = new Set(lay.__lines.map(L => L.id)), left = L0.filter(L => !kept.has(L.id))
  const touched = lay.__lines.filter(L => { const o = before.get(L.id); return !o || !same(o.a, L.a) || !same(o.b, L.b) || head(o) !== head(L) })
  const byHand = listOf(now), took = killed.length > 0 || [...prior].some(k => !byHand.has(k))
  if (!left.length && !touched.length && !took) return { ok: true, loop: null, chart: now }   /* a bend, letters, a merge, an event or a prerequisite added */

  const { route, arrow } = stage(was, lib)
  if (touched.length) lib.use(now)
  for (const L of touched) {   /* the line in his hand, as he left it. Newly joined with no arrowhead, it takes its way there; turned, it remembers the way it ran before */
    const o = before.get(L.id)
    route.set(L.id, lib.linePts(L, 1))
    if (head(L) === 2 && (!o || ENDS.some(e => L[e] && !same(L[e], o[e])))) L.from = higher(L, lib)
    else if (o && !L.from) L.from = start(o)
  }
  lib.use(was)
  let d = { ls: left.length ? copy(L0) : lay.__lines, route, spoke: speaking(L0, on0), cut: new Set() }
  const made = new Set(lay.__derived), drawn = said(L0, on0), list = new Set(byHand), added = []
  const wrong = new Set([...drawn].filter(k => !prior.has(k)))   /* said wrongly before this edit: not its doing, and left alone */
  const has = k => list.has(k) || wrong.has(k), take = (mine, says) => { for (const k of mine) if (made.has(k) && !says.has(k)) list.delete(k) }

  for (const { id } of left) {   /* a line deleted: what others still need of it stays */
    const L = d.ls.find(x => x.id === id), mine = own(d.ls, id, on), at = resting(d.ls, id), ends = [start(L), other(start(L))].filter(e => L[e])
    if (at.length && ends.length) d = fuller(ends.map(e => { const t = twin(d); cutEnd(t, t.ls.find(x => x.id === id), e); return t }), has, on)
    else { drop(d, L); for (const r of at) if (d.ls.includes(r.L)) d.spoke.has(r.L.id) ? cutEnd(d, r.L, r.e) : letGo(d, r.L, r.e) }
    take(mine, said(d.ls, on))
  }
  for (const L of touched) {     /* a line drawn, turned or joined elsewhere */
    if (!d.ls.includes(L)) continue   /* an editor that also let go of what rested on a line it deleted: the keeper has cut those itself */
    const mine = own(d.ls, L.id, on), had = before.has(L.id) ? own(L0, L.id, on0) : new Set()
    /* the others that rest on it stay on it only while that says nothing new for them */
    if ([...said(d.ls, on)].some(k => !has(k) && !mine.has(k))) {
      for (const r of resting(d.ls, L.id)) if (d.ls.includes(r.L)) cutEnd(d, r.L, r.e)
      sweep(d, on, L)
    }
    const says = said(d.ls, on)
    take(had, says)
    for (const k of mine) if (says.has(k) && !had.has(k) && !list.has(k)) {
      if (loops(list, k)) return { ok: false, loop: pair(k).join(' \u2192 '), chart: copy(chart) }
      list.add(k); added.push(k)
    }
  }
  if (took) d = follow(d, has, on)
  runOn(d, has, arrow)
  const stood = says => [...list].filter(k => drawn.has(k) && !says.has(k))   /* what a line stood for and the app's own arrow does now */
  unhook(d, on, says => stood(says).map(k => arrow(...pair(k)).pts), touched[0])

  for (const k of byHand) if (!list.has(k)) takePair(on, k)
  for (const k of added) addPair(on, k)
  const says = said(d.ls, on), lines = new Set(d.ls.map(L => L.id))
  lay.__lines = d.ls
  lay.__derived = [...lay.__derived, ...added].filter(k => list.has(k) && says.has(k))
  for (const id of killed) { delete lay[id]; delete lay.__font[id] }
  for (const k of prior) if (!list.has(k)) delete lay.__edgeMeta[k]
  const there = x => (x.startsWith(LK) ? lines.has(x.slice(LK.length)) || !before.has(x.slice(LK.length)) : list.has(x) || !prior.has(x))
  for (const m of ['__merges', '__unmerges']) lay[m] = lay[m].filter(mk => mk.split('|').every(there))
  /* an arrow in a line's place hops over what is left of the drawing it was part of: drawn flush, a crossing reads as a junction */
  const risen = stood(says)
  for (const g of drawings(L0, on0)) for (const k of pairsOf(g)) if (risen.includes(k)) for (const L of g.lines) { const mk = [k, LK + L.id].sort().join('|'); if (lines.has(L.id) && !lay.__unmerges.includes(mk)) lay.__unmerges.push(mk) }
  return { ok: true, loop: null, chart: now }
}

/* the Arrow button on a drawn line: the next of its three states that makes no loop (`loop` = the one passed over). "No arrow" can always be
   reached: where the way it was drawn would loop, it keeps the way it runs now */
export function turn(chart, id, lib) {
  const L0 = load(chart, null, lib).layout.__lines.find(L => L.id === id), h = head(L0), from = start(L0)
  let loop = null
  for (const t of [1, 2].flatMap(n => ((h + n) % 3 === 2 ? [{ arrow: 2 }, { arrow: 2, from }] : [{ arrow: (h + n) % 3 }]))) {
    const r = edit(chart, 'turnLine', c => { Object.assign(c.layout.__lines.find(L => L.id === id), t) }, lib)
    if (r.ok) return { ...r, loop }
    loop = loop || r.loop
  }
}

/* ---- RESET LAYOUT. `off` = the app's own prerequisites that would loop with one he made: the lines saying them stay off ---- */
export function resetWith(chart, shipped, lib) {
  const c = load(chart, shipped, lib), lay = c.layout, map = shipped ? shipped.layout : {}, ofLine = mk => mk.split('|').some(x => x.startsWith(LK))
  for (const k of Object.keys(lay)) if (!(k in KEYS)) { if (map[k]) lay[k] = copy(map[k]); else delete lay[k] }   /* (in the app: every place goes; on a chart it ships, no place and the map's place are one) */
  lay.__font = copy(map.__font || {})
  for (const m of ['__merges', '__unmerges']) { const app = map[m] || [], his = lay[m]; lay[m] = [...app.filter(mk => ofLine(mk) || his.includes(mk)), ...his.filter(mk => !ofLine(mk) && !app.includes(mk))] }
  if (!shipped) { lay.__lines = []; lay.__derived = []; return { chart: c, off: [] } }

  const ship = load(shipped, null, lib), on = eventsOf(c), list = listOf(c), { route, arrow } = stage(ship, lib)
  let d = { ls: copy(ship.layout.__lines), route, spoke: speaking(ship.layout.__lines, eventsOf(ship)), cut: new Set() }
  const appIds = new Set(route.keys()), want = said(d.ls, on), byApp = said(lay.__lines.filter(L => appIds.has(L.id)), on)   /* what the app's lines say as drawn, and as he left them */
  /* what only an app line he turned or joined elsewhere had made gives way to that line coming back, where the two cannot both stand. Nothing else gives way */
  const yields = lay.__derived.filter(k => list.has(k) && byApp.has(k) && !want.has(k)), stand = new Set([...list].filter(k => !yields.includes(k))), back = []
  for (const k of want) if (!stand.has(k) && !loops(stand, k)) { stand.add(k); back.push(k) }
  const has = k => stand.has(k)
  d = follow(d, has, on)
  runOn(d, has, arrow)
  unhook(d, on, says => [...want].filter(k => has(k) && !says.has(k)).map(k => arrow(...pair(k)).pts), null)
  for (const k of yields) if (loops(stand, k)) takePair(on, k); else stand.add(k)
  for (const k of back) if (!list.has(k)) addPair(on, k)
  const says = said(d.ls, on), appMade = new Set(ship.layout.__derived)
  lay.__lines = d.ls
  lay.__derived = [...lay.__derived.filter(k => has(k) && says.has(k) && byApp.has(k)), ...back.filter(k => !list.has(k) && says.has(k) && appMade.has(k))]
  return { chart: c, off: [...want].filter(k => !has(k)) }
}
export const reset = (chart, shipped, lib) => resetWith(chart, shipped, lib).chart
/* what the drawing on a chart says: for a check. (The app's own lineFlow goes by the balls' heights until this is built.) */
export const says = chart => said(chart.layout.__lines, eventsOf(chart))
```

## 4. Every find

| Find | Met by |
|---|---|
| Opus STOP 1 | `follow` and `runOn`: the others keep their prerequisites *and* their drawing |
| Opus STOP 2 | `from`; a move, letters and merges return before anything is looked at. The locked chart cannot arise: only a line edit can be refused, and only for its own pair |
| Opus STOP 3 | `yields` in `resetWith`; every turned app line came back on all four charts |
| Opus S1 | A2 `textOf`, one order; the third `undo-grey-words` case needs a real edit first |
| Opus S2 | the ownership rule in `resetWith` (tested through a second Reset, then the line deleted) |
| Opus S3 | `keepPicks` in `applyDraft` |
| Opus S4 | the saving half: take their correction as written |
| Opus S5 | `load`: absent or the wrong kind takes the default |
| Opus S6, S7 | §5 and §6 below |
| Opus N1 | no stub: a piece serving only a gone event goes; the rest of a joined drawing comes back trimmed |
| Opus N2 | `speaksFor`; several drawings saying one pair are cut one by one |
| Opus N3, N4, N5 | the saving half: take as written |
| Astra 1 | `from`; the AVI-06 move is among the 3,332 |
| Astra 2 | `follow` and `runOn`; ACG-02 keeps exactly ST-02 by every route tried |
| Astra 3 | the ownership rule; INT(S)-2 → BFM-1 comes back plain, the same after the first and second Reset |
| Astra 4 | A7 against the saved chart; `clean` gone |
| Astra 5 | drawing is read only |
| Astra 6, 8 | not this job; not made worse |
| Astra 7 | picks cleared at every chart change; `keepPicks`; missing references dropped |
| Astra 9 | cut back to the nearest joint; `unhook` |
| Astra 10 | the exception is now only a prerequisite he made himself; said in the hint. I refuse "work out the result before asking": it is one rare line, and Undo takes it back |
| Astra 11 | `turn`: "no arrow" is always reachable |
| Astra 12 | `editChart` ends any press in the hand first |
| Astra 13 | first half not this job; the dead references are met; `__practice` is met by A5's change |
| Astra 14 | the saving half. I agree: one Save at a time per chart, and only places of events in the list being saved |
| Astra 15 | §5; the shipped charts' stale crossings are left alone, since only what an edit removed is cleaned |

## 5. Tests
**To add**
1. `keeper.test.ts`, no screen: §2's table on the four shipped charts and copies. After each edit: only named pairs changed; nothing said that the list lacks; `__derived` inside both; every end on something there; the second Reset identical.
2. A line drawn then deleted: list, lines and ownership as before.
3. An app line deleted, joined by hand, Reset twice, the line deleted: his stays. The same with his *own* line drawn in its place.
4. T-05 → OPS-04 made by hand, Reset: his stays, 81 lines are there, and the hint names the one left off.
5. A line over ACG-06 → ACG-07, Arrow pressed four times: "no arrow" is reached and nothing turns.
6. A ball moved, then a bend handle dragged; a ball moved, then two lines merged: the line does not jump.
7. A headless line drawn, a ball moved past its other end, export, wipe, import: the same prerequisites and picture.
8. Undo, a Reset and a chart switch, each after the first half of Connect, Merge and Line.
9. A source guard: `.prereqs =`, `.prereqs.push` and `__lines` are written only inside an `editChart` change.

**Standing ones.** By reading, none in the four files or `trk-chart-keeper` expects the wrong thing. Beyond the plan's §4 table:
- The third Reset case of `undo-grey-words` needs a real edit first: Reset on an untouched chart is no change (D4672, and requirement 6).
- The smoke's Reset warning must expect the count of *added* lines, not all (D4672).

## 6. What he would newly see
- Taking out an arrow or an event leaves the lines that rested on it, now running to the event itself.
- Taking one prerequisite out of a joined drawing trims that branch. The app draws plain arrows for anything the trimmed branch also stood for.
- Deleting or turning a line others join leaves the part they need, or turns their links into plain arrows. Their prerequisites stay.
- Lines keep their shape when a ball is moved and moved back.

**New words, each a picture first (D1625):**
- Reset's question: "The chart's own lines come back as they were first drawn, **with the prerequisites they stand for**."
- Reset's hint: "One of the chart's own lines stays off: OPS-04 → T-05 would create a loop."
- Arrow: "Turning it would create a loop. No arrow — it still runs the same way."
- Delete, when a part stays: "Line deleted. The part other lines still use stays."

**Readings to tell him:**
- An app line he re-ended goes back, and the prerequisite its new end made stays as a plain arrow. I recommend this: his own reason was never to let an event be planned too early.
- A prerequisite he took out by hand comes back if an app line stands for it.

## 7. What could still go wrong
1. **An editor does more than it names,** such as old clean-up left in `deleteEvents`, so the keeper sees extra changes as his. Shown by tests 1 and 9 run through the real buttons.
2. **Something still leans on `L.pts` being the drawn points** once drawing is read only. Shown by test 6.
3. **`from` is dropped by code that copies a line field by field,** so a moved chart reads by height again. Shown by test 7.

## 8. Not read, not settled
- **Not run:** the app, any test file, a browser, a phone.
- **Not read:** `Modals.jsx`, the persistence and undo wiring, the converters, the smoke suite beyond its line and Reset parts, Astra's long log. I did not look for the other designer's work.
- **An older chart with no `from`, where one ball was moved since:** 3,328 of 3,332 read exactly right. The other 4 (AAW-01 and AAW-04 on 2024) read as saying too little. The list is untouched and nothing false is drawn; the app adds its own arrows beside that drawing.
- **One gap by eye:** `unhook` skips a drawing the line in his hand has just joined, so a cut end there could still lie on something. None appeared on the shipped charts.
- **My scripts:** `C:\Users\User\AppData\Local\Temp\claude\s\829945567943\scratchpad\final.mjs` (the module), `sweep.mjs`, `fuzz.mjs`, `cases.mjs`, `lib.mjs` in the same folder.

FIND 1 | NOT THE APP | the plan §2 A3 N1 to N4, A4 and A10 step 4 (replaced above)
FIND 2 | NOT THE APP | this design: in 49 of 1,112 prerequisites taken out, the app's own arrow runs partly along what is left of the joined drawing
FIND 3 | NO PRESSES KNOWN | an older stored 2024 chart, AAW-01 or AAW-04 moved before this is built and never saved since: its joined drawing is read as saying too little
HIS TO DECIDE: when one of the app's own lines cannot come back at Reset because of a prerequisite he made himself, does the app say so (recommended, one line at the foot) or leave it out silently?