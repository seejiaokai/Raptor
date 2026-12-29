# How a drawn line and its prerequisite are held together: the mix (his D4673), read by his rule for a bar (D4674)

[TRK-LINE-LOSES-LINK]. The module that parts A3, A4 and A10 of `2026-12-28-tracker-line-link-plan.md` build; where the two differ the plan stands.
**STOPPED, 29 Dec 26, 14:45 (D4597): this version failed its read. An arrow turned up between two bars stands with nothing linked and nothing said, and four more, each pressed by the host (`D:/raptor-work/651/run/astra-finds.mjs`; Astra's report: `D:/raptor-work/651/readers/plan7-astra-report.md`). NOT TO BE BUILT; no eighth version is written; which way next is his.** **The seventh version (29 Dec 26). NOT TO BE BUILT until it is read, `plan-gate.mjs` has cleared the plan with it, and he has seen the pictures.** Designed by a fresh Opus after D4597's stop, on his "1 yes" (D4674), beside a fresh Astra blind to it; the host ran both and chose this one (`D:/raptor-work/646/redesign/`, its `design.md` and `astra/design.md`). Two things are the host's: the row of §1's last line, and one slip mended in `partly` (below).
**To be read whole:** §1, §2, and in §4 what changed from the sixth version, `bb4d655ec1`: `below`, `read` (the roles of a stretch's ends), `crossed`, `asPut`, `reroute`, `partly`, `work` (`mine`, a deletion), `turn` (`met`).

## 1. The rule
- **For him (D4674):** the events above a bar and the arrows into it lead in; every event hanging under the bar, and every event another line from the bar reaches, needs all of those; drawing or deleting that other line changes nothing else.
- **An edit of a line adds what the line in his hand shows:** every pair with a road over what THIS edit drew, moved, turned or joined (`since`, against the chart just before the edit). A line put back where it was saved links again.
- **What a line drawn since the last save shows is linked, in whatever order it came about** (`mine`). So a deletion may link: where it takes away the last thing leading into a bar that his unsaved line leads on from, the events under the bar come before what that line reaches, as they would had he drawn it so at once. The hint names it. Any other deletion adds nothing, and none is refused.
- **What the saved lines seem to say without a neighbour is a by-product:** neither added nor cut, however it came about (a neighbour deleted, a Reset, an event out).
- **A pair only a line made, not saved yet, goes when no line shows it.** Lines standing just as they were saved, or just as the app ships them, that seem to say a pair their own chart's list has not, do not hold it (`stays`). `__derived` names the trial pairs, in the draft only. The saved chart, an import and a chart the app ships have none (`load` empties it).
- **A saved pair never goes because a line changed.** It stays and the app draws its own arrow for it; `edit` names it in `kept`, for the button that offers to remove it (`leftBy`).
- **An edit of the list** (the event's window, Edit events, Connect, Delete on an arrow, an event out) changes the pairs it names and no other; the drawing is then cut to fit, never the list.
- **The lines never show, unsaid, something the list has not.** Whatever is left of that kind is named under the chart with a button that links it (the plan's A3 and A15): worked out from the chart as it stands, nothing remembered. It is the guard for every case of §5, and for one nobody has thought of (D2404).

## 2. How a drawing is read (`read`)
From the ends, the arrowheads, and **which way a plain line runs as he drew it**: from its higher end to its lower, as today's app reads it ("everything meeting there flows top to bottom"). Never from where the balls stand now.

| On the chart | Read as |
|---|---|
| a line with an arrowhead | runs from its tail to its head. What joins it on the way goes on to its head; what leaves it on the way comes from its tail and from what joined before that point |
| plain lines joined to each other | one stretch (a bar and its stubs), open both ways inside |
| an event above the bar its plain line joins | leads in, always; needs nothing from the bar (AVI-06 to AVI-09; AVI-01, though ST-03's arrow joins its line from the side) |
| an event under it | hangs: needs all that leads in, arrows and events above alike, whatever leads on; not said to come before what the bar leads on to (IAT-02, AVI-10) |
| the same, where nothing leads in | comes before what the bar leads on to: there is nothing else its line can mean |
| an event beside it, within the ball's height | joined by its top it hangs, by its bottom it leads in; by a side it hangs if an arrowhead comes into the bar, else it leads in |
| a plain line on the side of an arrow | that arrow is a bar too: from above or beside, on into it (ST-02, OPS-03 on 2024); from under, it hangs from it |
| a plain line whose far end joins nothing | by the ball's top or bottom alone |
| one of the app's own arrows a line rests on | an arrowed line from its first event to its second; its own pair is the arrow's and is never said by the lines on it |
| a stretch no arrowhead touches | says nothing by itself; goes on showing what is SAVED between its events (chart 2024's four, his to decide; D4675 mends one) |
| the flow comes back to where it began | a pair that would loop is refused ("That would create a loop."); a line that only brings the flow back links nothing, and what was saved shows as plain arrows |

Counted on the charts as shipped: all 28 events above their bar come first in the list, all 13 under it second; 2024's AVI-07 and AVI-08 join no bar yet (D4675).

- **Above and under are read off a line's stored points.** A moved ball or a bend changes nothing; putting an end somewhere does. So a stored end point changes only when that end is put somewhere (`asPut`): the module keeps it so for every edit handed to it, and `core.js` must have no other writer of `L.pts` (the plan's A3).
- The flow is followed line by line, never taken for the whole drawing: an arrow between two drawings adds no pair that would run against it (Astra). **No road runs back along an arrow:** where on it each line joins and leaves is compared exactly, and two joints count as one point only within rounding (a millionth of a stretch).
- **What looks joined is joined, narrowly** (Astra's safeguard): a loose end of another line whose tip lies on the line just drawn or re-ended (3 px) joins it in the same step, where it meets it from the side or at that line's own end; never where the two run along each other, and never on an Arrow press. If joining is what would make a loop, the end stays loose and his line is taken.
  It is joined straight on from its own last stretch (`meet`), and what rests on its line stays where it stood (`reseat`): no other line and no other arrowhead changes (the pictures' J1).
  A line never rests, directly or through others, on itself (`ring`).
- **In a drawing he touches, an end on the very tip of a line that itself stands on a line or an arrow is put on that** (`under`), so it brings all that meets there, and what stood on the tip he moved goes along. The two are one point: nothing is drawn another way. For a neighbour's end this is no change of his (`base`).
- **Ends that met at one point of a deleted line stay joined there** (`partly`), on the first one's own tip: a line drawn across a junction and deleted no longer takes the junction apart. **On a deleted arrow "one point" is exactly one point,** as everywhere on an arrow. (The designer's module took half a pixel there too: A/G - A/A, a deletion joined ACG-04's line to the arrow of OPS-05, which had met the deleted arrow just after it. Found by the host's `fuzz`, seed 654, mended by the host, who ran it all again.)
- **An arrow that leads nowhere yet (its head loose) counts as leading on** where another line joins it further along. It rights itself once that line is finished.
- **Arrow on a line of the saved chart, or one a Reset put back, that stands for a saved pair** (one with a road over that line, now or as it was saved) never adds a pair: a state is offered only if it is the line's own saved arrowhead, or hides it, or (on a line saved without one) changes nothing. All others are passed over (`stands`, always given; `passed`).
- **A line with no length is not taken** (`point`), and a line drawn as one point keeps two, so it is drawn again once its balls part.
- **An event's name may hold ▸.** Inside the keeper a pair is written with a sign no name can hold, and never cut at ▸ (Astra 6). The rest of the app still cuts at ▸: refusing such a name is [TRK-EVENT-RESERVED-NAME].

**Why it needs no memory.** Three mended versions failed in one night, each on one more order of drawing, because an event changed sides when a line was drawn on. Now an event's part is fixed by its own line: a line on only adds, and deleting it takes back only that. One flip is left: the first thing leading into a bar that already leads on. `mine` meets it for what is not saved; §5 has the rest.

## 3. Checked (29 Dec 26, on §4's module; data only: nothing pressed, no picture looked at, read by nobody yet)
The designer's runs, before the slip in `partly` was mended, are in `D:/raptor-work/646/redesign/opus/` (`out/`); **the host ran every one of them again on the mended module, the random ones with other seeds: `D:/raptor-work/651/redesign/opus/` (`out/`).** The counts below are the designer's; the host's came out the same: `fuzz` 16,294 edits, `runs6` 11,706 on the charts and 292,990 on the crowded ones, `orders` 1,925 drawings and 7,797 lines taken away, `back` 1,540 of 1,540, the sweeps, `steps`, `t-read`, `host5`, `judge`, `bars4`, `s-slip`, `s-join`, `cases`, `counts` and `build-pic` as below; what differed is said in its row. Set `RAPTOR_PORT`; two at once at most on his PC.

| Check | Result |
|---|---|
| `steps`: his three steps from T-02 and OPS-01 (two others at 2024's IAT-01 bar), either line first, six ways of saving | 144 of 144 (the sixth version: 0); A/G - A/A has no such bar. The host: the same |
| `mended24`: the same on 2024 as D4675 will ship it | right |
| `t-read`: the four charts and a copy of each, against their lists | 84, 78, 77, 65 pairs, none that the list has not |
| `host5`: every end let go and put back | 76 of 76, 75 of 75, 66 of 66; 2024 69 of 88, the 19 being its drawings with no arrowhead. The host: the same |
| `slip1`: the sixth version's known fault (its §10.1), press by press; `s-slip`: every bar | gone; 0 slips in 132. The host: `slip1` the same |
| `bars4`: 110 bars, 978 lines on from them, then deleted | nothing lost, no plain arrow new or gone |
| `orders`: random drawings in two orders, then taken away line by line | 2,748 drawings (as many again and more were left out, a line of theirs being refused), 11,000 lines taken away: always the same list, and always what drawing the rest gives |
| `sweeps`, the four charts and copies | a saved pair lost 0, one added that nobody saved, typed or drew 0, a drawn one not added 0. |
| `judge`, `cases`, `seams`, `imports` | right |
| `runs6`: random edits of every kind, two judges that share no code with the keeper | 32,244 on the charts, 341,178 on two small crowded ones: nothing lost, added or missed by the edit in hand. On the crowded ones an earlier line of his showed a pair again that had been in the list, not linked, 22 times. The host's runs: 24 times there and once on 2024, after Arrow on a saved line (§5, case 2). The row names it. One pair flagged as said by nothing he drew: a line on the very tip of a line whose end he then puts on an event, which by this table joins it |
| `fuzz`, a third judge | 16,607: nothing wrong. |
| `back`: 8 random line edits, then every line put back | the chart's own list 1,799 of 1,799; 56 more could not be put back (2024's lines that rest on each other) |
| `build-pic`: his picture drawn again in 40 orders | right in all |
| `s-join`: a loose end joined | 549 joins, no other line moved, no arrowhead turned; the 22 saved arrows such a line used to hide: 0 |
| `counts`: Arrow, four presses on every line | adds 0; nothing to change on 7, 5, 5, 3 (before: 30, 12, 12, 10) |
| `cost` | an edit 9 to 11 ms (before: 7) |
| `shown` (the host): when would the lines show what the list has not | as shipped and a copy: never. 325 single lines deleted, 833 events out, 1,112 prerequisites out: never. 606 ends let go: 1. On the three 2026 charts a line on from a bar, saved, then the arrow into the bar deleted: 70 of 299. Linking them never loops and always settles it |

**The judges follow the new table** (`mk-judges.mjs`, each change named). Two changes are not for the overturned row; the host takes both: R2, an arrow with nothing at its tail is not judged by the picture, as one with nothing at its head never was; R3, what a deletion links through a line of his own not saved yet is counted (58 times), not cried, since §1 now says it should. Whatever else a deletion adds is still cried: none.

**Not proved.** The seams with `core.js` (the plan's §10), and what any cut, run-on or joined line looks like. The judges follow the same table as the module, so a wrong line in that table would pass them; `steps`, `orders` and `shown` do not lean on it. A drawing with more than 5,000 steps from one event is followed place by place: one pair too many may be said; no run met one.

## 5. What it still reads wrong, or cannot tell
Cases 1, 2, 3 and 8 by presses in `known8.mjs` (the host ran it: as written). 2026, "the low bar" = the one over IAT-02 and AVI-10, "the arrow between the bars" = the one down to it.
1. **All saved, then the only line into a bar deleted.** The low bar on to T-04, ✓ Save, the arrow between the bars deleted: the line shows IAT-02 and AVI-10 → T-04, the list has neither. **Named by the row, one press links them.**
2. **A saved line he only moved, hidden or made to speak by another.** Delete the arrow between the bars; put the start of OPS-04's line on the low bar; T-02 to that bar; delete T-02's line: IAT-02 and AVI-10 → T-05 do not come back by themselves. **The row, too.** It is the one place where "a slip put right leaves nothing wrong behind" (D4673) takes a press; told to him on the page.
   Not cured in the module, on purpose: a wider `mine`, that counts whatever differs from the saved chart, is the rule that broke the fifth version (it added a pair after a Reset), since an end the keeper itself moved cannot be told from one he moved without a memory.
3. **The line on saved first, then the first arrow in.** Delete that arrow; the low bar on to T-04; ✓ Save; T-02 to the bar: IAT-02 and AVI-10 → T-04 were saved, so they stay as plain arrows and "Remove them" names them. That is D4673, not a fault.
4. **A drawing meant to run upwards:** an event under a bar, joined by a plain line, hangs. An arrowhead settles it.
5. **An event beside a bar with arrows both ways** cannot be told by eye; it hangs. An arrowhead settles it.
6. **A side stub running level to a corner, another line going up from there:** read as beside.
7. **A line put on the very point where another leaves its event** reads as joined to it, and on the very tip of a line that is then put on an event, the same.
8. **The only event leading into a bar taken out:** that bar's lines all go; the list keeps every other prerequisite.
Cases 4 to 7 link something the hint names at once ("Linked …"), so he sees it and can undo it.

**His to decide, on the page:** should the event a second line reaches also need the events hanging under the bar? Built as **no**, recommended by the designer and the host: "yes" would hide the two plain arrows down to T-03 he wants kept (D4674). `keeper-yes.mjs` is the other, one line apart.

## 4. The module: `src/tracker/app/keeper.js`
```js
/* THE KEEPER OF A DRAWN LINE AND ITS PREREQUISITE (his D4673). The event list alone says what needs what; a drawing shows it.
   - an edit of a LINE adds what the line in his hand shows: a pair with a road over what THIS edit drew, moved or turned; and what a line he has drawn
     since the last save shows once another is gone. What the saved lines seem to say without a neighbour is a by-product, never added. A pair only
     an unsaved line made goes when no line shows it any more. A saved pair never goes: the app draws its own arrow for it.
   - an edit of the LIST changes the pairs it names, and the drawing is cut to what the list still holds.
   - anything else (a ball's place, a bend, letters, a merge) reaches neither.
   __derived ("made") = the pairs of the draft that are in the list only because of a line not saved yet. The saved chart has none.
   Nothing here draws, stores or keeps anything. */
const SEP = '\u25b8', LK = '\u0000L', ENDS = ['a', 'b'], other = e => (e === 'a' ? 'b' : 'a')
/* a pair, 'c needs p'. The app writes it 'p▸c', and an event's name may itself hold ▸; inside the keeper it is 'p\u0001c', which no name holds, so a
   pair is never cut at the wrong place and never hangs on another event */
export const key = (p, c) => p + '\u0001' + c
const pair = k => k.split('\u0001'), app = k => k.replace('\u0001', SEP), told = k => k.replace('\u0001', ' \u2192 ')
export const head = L => (L.arrow == null ? (L.b && L.b.t === 'ball' ? 0 : 2) : L.arrow)   /* 0 at its end b, 1 at its end a, 2 none */
const NEAR = 1e-6, at = an => (an.i | 0) + Math.max(0, Math.min(1, an.u == null ? 0.5 : an.u))   /* two joints at one point: rounding alone */
const push = (m, k, x) => { if (!m.has(k)) m.set(k, []); m.get(k).push(x) }

/* what is different in the lines `ls` since they were `base`: a line not there or with another arrowhead (one that went only because its end was let
   go is no turn of his); an end put on something else, or on another place of an arrow (where on a plain line it stands says nothing) */
function since(base, ls) {
  const was = new Map(base.map(L => [L.id, L])), now = new Map(ls.map(L => [L.id, L]))
  const flat = (m, id) => m.has(id) && head(m.get(id)) === 2
  const like = (x, y) => (!x || !y ? !x === !y : ['t', 'id', 'p', 'c'].every(k => x[k] === y[k]) && (x.t === 'ball' || (x.i === y.i && x.u === y.u) || (x.t === 'line' && (flat(was, x.id) || flat(now, x.id)))))
  const line = L => { const o = was.get(L.id); return !o || (head(o) !== head(L) && !(!L.b && o.b && L.arrow == null && o.arrow == null)) }
  return { line, end: (L, e) => line(L) || !like(was.get(L.id)[e], L[e]) || crossed(base, was.get(L.id), ls, L, e) }
}
const crossed = (base, o, ls, L, e) => !!L[other(e)] && head(L) === 2 && [o, L].every(x => x[e] && x[e].t === 'ball') && below(base, o, e) !== below(ls, L, e)   /* he has put the line's other end where the event stands on the other side of it */
const NOTHING = { line: () => false, end: () => false }

function joined(n, links) { const up = Array.from({ length: n }, (_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }; for (const [i, j] of links) up[root(i)] = root(j); return root }

/* ---- WHAT A DRAWING SAYS: which event leads to which, by following the lines the way their arrowheads point. Worked out from the ends and the
   arrowheads, and from which way a plain line runs as it was drawn; never from where the balls stand now.
   - an ARROWED line runs from its tail to its head. What joins it on the way goes on to its head; what leaves it on the way comes from its tail,
     and from whatever joined it before that point. Nothing runs back along an arrow.
   - PLAIN lines joined to each other are one stretch (a bar and its stubs), open both ways inside; the side of an arrow is a bar like any other. A plain
     line runs DOWN, as it always has in the app: an event above the bar leads INTO it, an event under the bar HANGS from it (his D4674). What hangs needs
     everything that leads in, whatever leads on; an arrow leading on brings all that leads in too, and not what hangs.
     Where nothing leads in, what hangs comes before what the bar leads on to: there is nothing else its line can mean.
     An event beside the bar, joined by its side, hangs where an arrowhead comes into the bar, else it leads in; beside an arrow it leads into that arrow.
   - one of the app's own arrows, where a line rests on it, is an arrowed line from its first event to its second. Its own pair is the arrow's, not
     the lines': it is never said here.
   - a stretch no arrowhead touches says nothing by itself: it goes on showing whatever is in `list` between its events.
   on = Map id -> event; list = Set of the pairs saved, or typed since; his = what to look out for on the way (see `since`).
   pairs = what the drawing says; via = those of them that have a road over something of `his` ---- */
/* where the event at end `e` of the plain line L stands, seen from what L joins at its other end: 1 under it, -1 above it, by more than the ball itself. By
   the points as he drew them, which no move of a ball changes. Beside it, or where L joins nothing there: by the ball's top 1 (it hangs), by its bottom -1
   (it leads in), by a side 0 */
const BALL = 30, SIDE = { N: 1, S: -1 }
const tied = (ls, L, e) => !!L[e] || ls.some(M => ENDS.some(f => M[f] && M[f].t === 'line' && M[f].id === L.id && (e === 'a' ? at(M[f]) <= NEAR : at(M[f]) >= L.pts.length - 1 - NEAR)))   /* L joins something there, or something stands on its tip */
const below = (ls, L, e) => {
  const P = L.pts || [], v = SIDE[L[e].side || 'N'] || 0, [x, y] = e === 'a' ? [P[0], P[P.length - 1]] : [P[P.length - 1], P[0]]
  const d = P.length > 1 && tied(ls, L, other(e)) ? x.y + v * BALL - y.y : 0
  return d > BALL ? 1 : d < -BALL ? -1 : v
}
export function read(ls, on, list, his = NOTHING) {
  const ix = new Map(ls.map((L, i) => [L.id, i])), host = an => (an && an.t === 'line' && ix.has(an.id) ? ls[ix.get(an.id)] : null)
  const plain = L => head(L) === 2, tail = L => (head(L) === 1 ? 'b' : 'a'), tip = L => other(tail(L)), ball = an => (an && an.t === 'ball' && on.has(an.id) ? an.id : null)
  const edge = an => (an && an.t === 'edge' && on.has(an.p) && on.has(an.c) ? key(an.p, an.c) : null)
  /* every arrow. rests = the ends that touch it, each at how far along from its tail; on a plain line: `met` */
  const ways = new Map(), met = new Map(), way = an => ways.get(host(an) || edge(an)) || null, far = (w, an) => (w.L && head(w.L) === 1 ? -at(an) : at(an))
  for (const L of ls) { if (!plain(L)) ways.set(L, { L, rests: [] }); for (const e of ENDS) { const k = edge(L[e]); if (k && !ways.has(k)) ways.set(k, { app: pair(k), rests: [] }) } }
  for (const L of ls) for (const e of ENDS) { const w = way(L[e]); if (w) w.rests.push({ L, e, s: far(w, L[e]) }); else if (host(L[e])) push(met, host(L[e]), { L, e }) }
  /* the plain stretches: joined to each other, or meeting at one point of an arrow. outs = where an arrow leads on from it, by the line it leaves */
  const links = []
  for (const L of ls) if (plain(L)) for (const e of ENDS) { const H = host(L[e]); if (H && plain(H)) links.push([ix.get(L.id), ix.get(H.id)]) }
  for (const w of ways.values()) for (const x of w.rests) for (const y of w.rests) if (x !== y && plain(x.L) && plain(y.L) && Math.abs(x.s - y.s) <= NEAR) links.push([ix.get(x.L.id), ix.get(y.L.id)])
  const root = joined(ls.length, links), all = new Map(), stretch = L => { const r = root(ix.get(L.id)); if (!all.has(r)) all.set(r, { ends: [], outs: 0, ins: 0, heads: 0, side: 0 }); return all.get(r) }
  const outs = new Map(), out = (L, x) => { push(outs, L, x); stretch(L).outs++ }
  for (const L of ls) if (plain(L)) { const g = stretch(L); for (const e of ENDS) if (ball(L[e]) != null) g.ends.push({ L, e, id: L[e].id, way: below(ls, L, e) }) }
  for (const w of ways.values()) {
    if (w.L) { const T = host(w.L[tail(w.L)]), H = host(w.L[tip(w.L)]); if (T && plain(T)) out(T, { w, s: -Infinity, L: w.L, e: tail(w.L) }); if (H && plain(H)) { stretch(H).ins++; stretch(H).heads++ } }
    for (const r of w.rests) if (plain(r.L)) {
      const g = stretch(r.L), rest = w.rests.filter(x => !(plain(x.L) && stretch(x.L) === g))
      const on1 = !!(w.app || w.L[tip(w.L)] || rest.some(x => (plain(x.L) ? x.s > r.s + NEAR : tail(x.L) === x.e && x.s >= r.s - NEAR)))   /* does the arrow lead anywhere from here? */
      r.off = !!(w.app || w.L[tail(w.L)] || rest.some(x => (plain(x.L) ? x.s < r.s - NEAR : tip(x.L) === x.e && x.s <= r.s + NEAR)))       /* does anything come along it to here? */
      if (on1) { out(r.L, { w, s: r.s, L: r.L, e: r.e }); g.side++ } if (r.off) g.ins++
    }
  }
  /* first = its event comes before what the stretch leads to; last = it needs what leads in. On a stretch no arrowhead touches: both, for what is in `list` */
  for (const g of all.values()) {
    g.none = !g.outs && !g.ins
    const into = x => x.way < 0 || (!x.way && (g.side > 0 || (g.outs > 0 && !g.heads))), fed = !!g.ins || g.ends.some(into)
    for (const x of g.ends) { x.first = g.none || into(x) || !fed; x.last = g.none || !x.first }
    g.last = new Set(g.ends.filter(x => x.last).map(x => x.L.id + x.e))
  }
  /* every road from one event on to what it leads to. A road never comes back onto a plain line it is on or has left, nor onto a stretch of an arrow it
     has passed. f = something of `his` is on the way. After 5,000 steps it goes on place by place: no pair is lost, one may be said that only such a road says, and `via` may miss one */
  const pairs = new Set(), via = new Set(), ends = []   /* ends: each line's end that stands on an event or on an app arrow, and whether it comes before or after */
  const walk = (p, go, only) => {
    let steps = 0; const road = new Map(), seen = new Map(), reach = (c, f) => { const k = key(p, c); if (!only || only.has(k)) { pairs.add(k); if (f) via.add(k) } }
    const old = (x, s, f) => { if (++steps < 5000) return false; const o = seen.get(x) || [Infinity, Infinity]; if (o[f ? 1 : 0] <= s) return true; o[0] = Math.min(o[0], s); if (f) o[1] = s; seen.set(x, o); return false }
    /* along the arrow w from `s` on */
    const along = (w, s, f0) => {
      const f = f0 || !!(w.L && his.line(w.L)), been = road.get(w); if (been <= s || old(w, s, f)) return
      road.set(w, s)
      if (w.app) { if (w.app[0] !== p) reach(w.app[1], f) }
      else {
        const e = tip(w.L), an = w.L[e], f1 = f || his.end(w.L, e), v = way(an)
        if (ball(an) != null) reach(an.id, f1); else if (v) along(v, far(v, an), f1); else if (host(an)) onto(host(an), null, f1)
      }
      for (const r of w.rests) if (r.s >= s - NEAR) { const f1 = f || his.end(r.L, r.e); if (!plain(r.L)) { if (tail(r.L) === r.e) along(ways.get(r.L), -Infinity, f1) } else if (r.off) onto(r.L, r.e, f1) }
      if (been === undefined) road.delete(w); else road.set(w, been)
    }
    /* onto the plain line L, by its own end `e0` or (null) from its side */
    const onto = (L, e0, f0) => {
      const f = f0 || his.line(L); if (road.has(L) || old(L.id + '\u0000' + e0, 0, f)) return
      road.set(L, 0)
      for (const x of outs.get(L) || []) if (x.L !== L || x.e !== e0) along(x.w, x.s, f || his.end(x.L, x.e))
      for (const r of met.get(L) || []) if (plain(r.L)) onto(r.L, r.e, f || his.end(r.L, r.e))
      for (const e of ENDS) if (e !== e0) {
        const f1 = f || his.end(L, e), w = way(L[e]), H = host(L[e])
        if (ball(L[e]) != null) { if (stretch(L).last.has(L.id + e)) reach(L[e].id, f1) }
        else if (w) { for (const y of w.rests) if (y.L !== L && plain(y.L) && Math.abs(y.s - far(w, L[e])) <= NEAR) onto(y.L, y.e, f1 || his.end(y.L, y.e)) }
        else if (H) onto(H, null, f1)
      }
      road.delete(L)
    }
    go(along, onto)
  }
  for (const w of ways.values()) {
    if (w.app) { walk(w.app[0], along => along(w, -Infinity, false)); continue }
    const t = tail(w.L), h = tip(w.L), T = w.L[t], H = w.L[h]
    if (ball(T) != null) { ends.push({ L: w.L, e: t, id: T.id, first: true }); walk(T.id, along => along(w, -Infinity, his.end(w.L, t))) }
    if (ball(H) != null) ends.push({ L: w.L, e: h, id: H.id, first: false })
    if (edge(T)) ends.push({ L: w.L, e: t, id: T.p, first: true }); if (edge(H)) ends.push({ L: w.L, e: h, id: H.c, first: false })
  }
  const bare = []
  for (const g of all.values()) {
    for (const x of g.ends) { ends.push({ L: x.L, e: x.e, id: x.id, first: x.first && !g.none }); if (x.first) walk(x.id, (along, onto) => onto(x.L, x.e, his.end(x.L, x.e)), g.none ? list || new Set() : null) }
    if (g.none && g.ends.length > 1) bare.push(g.ends.map(x => x.id))
  }
  for (const L of ls) if (plain(L)) for (const e of ENDS) if (edge(L[e])) ends.push({ L, e, id: L[e].c, first: false })
  return { pairs, via, ends, bare }
}

/* the lines joined to each other */
export function drawings(ls) {
  const ix = new Map(ls.map((L, i) => [L.id, i])), links = []
  ls.forEach((L, i) => { for (const e of ENDS) if (L[e] && L[e].t === 'line' && ix.has(L[e].id)) links.push([i, ix.get(L[e].id)]) })
  const root = joined(ls.length, links), all = new Map()
  ls.forEach((L, i) => push(all, root(i), L))
  return [...all.values()]
}

/* ---- THE CHART AND ITS LIST ---- */
const KEYS = { __lines: [], __derived: [], __font: {}, __edgeMeta: {}, __merges: [], __unmerges: [] }
const copy = x => structuredClone(x), same = (x, y) => JSON.stringify(x) === JSON.stringify(y)
const eventsOf = c => new Map(c.SYL.map(e => [e.id, e]))
const listOf = c => new Set(c.SYL.flatMap(e => (e.prereqs || []).map(p => key(p, e.id))))
const madeOf = (c, list) => { const d = new Set(c.layout.__derived); return new Set([...list].filter(k => d.has(app(k)))) }
const less = (a, b) => new Set([...a].filter(k => !b.has(k)))
const takePair = (on, k) => { const [p, c] = pair(k), e = on.get(c); if (e) e.prereqs = (e.prereqs || []).filter(x => x !== p) }
const addPair = (on, k) => { const [p, c] = pair(k), e = on.get(c); e.prereqs = [...(e.prereqs || []), p] }
/* the way round that this pair would close in that list: its events in order, or null */
function round(list, k) {
  const [p, c] = pair(k), next = new Map(), from = new Map([[c, null]]), todo = [c]
  for (const q of list) push(next, pair(q)[0], pair(q)[1])
  while (todo.length) { const n = todo.shift(); if (n === p) { const w = []; for (let x = p; x != null; x = from.get(x)) w.unshift(x); return w } for (const m of next.get(n) || []) if (!from.has(m)) { from.set(m, n); todo.push(m) } }
  return null
}

/* ---- cutting a drawing. d = { ls, route, spoke, cut }: its lines; each line's points as drawn; the ids of the lines that stood for something
   before the edit; the ids of those whose points the keeper has changed ---- */
const pin = L => { L.arrow = head(L) }   /* before the keeper changes an end: the arrowhead no longer hangs on what the line ends on */
const resting = (ls, id) => ls.flatMap(L => ENDS.filter(e => L[e] && L[e].t === 'line' && L[e].id === id).map(e => ({ L, e })))
const rests = (ls, id, on, seen = new Set()) => { if (id === on) return true; if (seen.has(id)) return false; seen.add(id); const L = ls.find(x => x.id === id); return !!L && ENDS.some(e => L[e] && L[e].t === 'line' && rests(ls, L[e].id, on, seen)) }   /* does line `id` rest, through any others, on line `on`? */
const placeOn = (P, an) => Math.max(0, Math.min(P.length - 2, an.i | 0)) + Math.max(0, Math.min(1, an.u == null ? 0.5 : an.u))   /* as anchorPt reads it */
const pointAt = (P, s) => { const i = Math.max(0, Math.min(P.length - 2, Math.floor(s))), a = P[i], b = P[i + 1] || a, u = s - i; return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u } }
const thin = P => P.filter((p, i) => !i || Math.abs(p.x - P[i - 1].x) > 0.5 || Math.abs(p.y - P[i - 1].y) > 0.5)
function nearestOn(P, q) {
  let best = { i: 0, u: 0 }, far = Infinity
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], vx = P[i + 1].x - a.x, vy = P[i + 1].y - a.y, ll = vx * vx + vy * vy
    const u = ll ? Math.max(0, Math.min(1, ((q.x - a.x) * vx + (q.y - a.y) * vy) / ll)) : 0, dd = (a.x + vx * u - q.x) ** 2 + (a.y + vy * u - q.y) ** 2
    if (dd < far) { far = dd; best = { i, u } }
  }
  return best
}
const lies = (P, q) => { if (P.length < 2) return false; const { i, u } = nearestOn(P, q), z = pointAt(P, i + u); return Math.hypot(z.x - q.x, z.y - q.y) < 3 }
const tipOf = (P, e) => P[e === 'a' ? 0 : P.length - 1]
/* does the loose end `e` of Q, which lies on P, meet it from the side or at P's own end? Not where the two run along each other */
const aside = (P, Q, e) => {
  const q = tipOf(Q, e), r = Q[e === 'a' ? 1 : Q.length - 2]; if (!r) return true
  const up = Math.abs(q.x - r.x) < 0.5, c = up ? 'y' : 'x', way = z => (r[c] - q[c]) * (z[c] - q[c]) > 1   /* way(z): z lies on the side Q comes from */
  return P.slice(1).every((b, i) => { const a = P[i]; return !lies([a, b], q) || (Math.abs(a.x - b.x) < 0.5) !== up || !(way(a) || way(b)) })
}
/* where on P the loose end `e` of Q joins it, or null: straight on from Q's last stretch where P can be met so within 3, else the nearest place */
const meet = (P, Q, e) => {
  const q = tipOf(Q, e), r = Q[e === 'a' ? 1 : Q.length - 2] || q, up = Math.abs(q.x - r.x) < 0.5; let best = null
  P.slice(1).forEach((b, i) => { const { u } = nearestOn([P[i], b], q), z = pointAt(P, i + u), d = Math.hypot(z.x - q.x, z.y - q.y), far = d + (Math.abs(up ? z.x - q.x : z.y - q.y) < 0.5 ? 0 : 3); if (d < 3 && (!best || far < best.far)) best = { i, u, far } })
  return best && { i: best.i, u: best.u }
}
const two = P => (P.length > 1 ? P : [P[0], P[0]]).map(p => ({ x: p.x, y: p.y }))   /* a line drawn as one point keeps its two ends, so it is drawn again once they part */
/* the points P for the line L, whose points were W: an end that stands on something is drawn there whatever its stored point, so that point goes on saying where it was put
   (`put` = the end put somewhere just now) */
const asPut = (L, W, P, put) => { if (W && W.length > 1) for (const e of ENDS) if (L[e] && e !== put) P[e === 'a' ? 0 : P.length - 1] = { ...tipOf(W, e) }; return P }
const reroute = (d, L, P, put) => { d.route.set(L.id, two(P)); L.pts = asPut(L, L.pts, two(P), put); d.cut.add(L.id) }
const drop = (d, L) => { d.ls.splice(d.ls.indexOf(L), 1) }
/* L is drawn otherwise than it was (P): what rests on it stays where it stood */
const reseat = (ls, L, P, Q) => { for (const { L: R, e } of resting(ls, L.id)) { const z = pointAt(P, placeOn(P, R[e])), y = pointAt(Q, placeOn(Q, R[e])); if (Math.hypot(z.x - y.x, z.y - y.y) > 1e-6) R[e] = { ...R[e], ...nearestOn(Q, z) } } }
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
  const Q = thin([pointAt(P, lo), ...P.filter((_, i) => i > lo && i < hi), pointAt(P, hi)])
  if (Q.length > 1) {
    at.forEach((r, n) => { r.L[r.e] = { ...r.L[r.e], ...nearestOn(Q, pointAt(P, s[n])) } })
    return reroute(d, L, Q)
  }
  /* only the point the others meet at is left of it. Where it still joined something there, they join that themselves; else they go on
     meeting on the first one's own loose end; one alone is cut in its turn */
  drop(d, L)
  if (stay) return at.forEach(r => { pin(r.L); r.L[r.e] = { ...stay } })
  const [h, ...more] = at
  if (!more.length) return off(h)
  letGo(d, h.L, h.e)
  const n = d.route.get(h.L.id).length
  for (const m of more) { pin(m.L); m.L[m.e] = { t: 'line', id: h.L.id, i: h.e === 'a' ? 0 : Math.max(0, n - 2), u: h.e === 'a' ? 0 : 1 } }
}
/* the line D deleted: what rested on it comes loose where it is drawn; ends that met on it at one point go on meeting there, on the first one's own tip. On an
   arrow one point is exactly one point, as `read` has it: of two ends a hair apart the one that leaves first is not led into by the other */
function partly(d, D) {
  const id = D.id, P = d.route.get(id), first = [], one = (s, q, h) => (head(D) === 2 ? Math.hypot(h.q.x - q.x, h.q.y - q.y) < 0.5 : Math.abs(h.s - s) <= NEAR)
  for (const r of resting(d.ls, id)) {
    const s = placeOn(P, r.L[r.e]), q = pointAt(P, s), h = first.find(h => one(s, q, h) && h.L !== r.L && !h.L[h.e] && !rests(d.ls, h.L.id, r.L.id))
    if (!h) { letGo(d, r.L, r.e); first.push({ ...r, s, q }); continue }
    const n = d.route.get(h.L.id).length
    pin(r.L); r.L[r.e] = { t: 'line', id: h.L.id, i: h.e === 'a' ? 0 : Math.max(0, n - 2), u: h.e === 'a' ? 0 : 1 }
  }
}
const twin = d => ({ ...d, ls: copy(d.ls), route: new Map(d.route), cut: new Set(d.cut) })
const says1 = (ls, on, list) => read(ls, on, list).pairs
const speaking = (ls, on, list) => new Set(drawings(ls).filter(g => says1(g, on, list).size).flatMap(g => g.map(L => L.id)))
/* THE DRAWING FOLLOWS THE LIST: cut until it says no pair the list has lost. `gone` = the pairs just taken out, `wrong` = pairs said wrongly
   before this edit, left alone. For a pair of a joined drawing, either every end its first event has there, or every end its second event has
   there, is cut: whichever leaves more said. Where neither helps, that drawing goes whole and the app's own arrows stand for it */
function follow(d, list, held, wrong, gone, on) {
  const bad = ls => { const r = read(ls, on, held); return [...r.pairs].find(k => !list.has(k) && !wrong.has(k)) || [...gone].find(k => { const [p, c] = pair(k); return r.bare.some(b => b.includes(p) && b.includes(c)) }) }
  const count = x => [...says1(x.ls, on, held)].filter(k => list.has(k)).length
  /* the ends on an event that is gone, one after the other: cutting one may hand its place to another line */
  for (let x; (x = d.ls.flatMap(L => ENDS.map(e => ({ L, e }))).find(({ L, e }) => L[e] && L[e].t === 'ball' && !on.has(L[e].id)));) cutEnd(d, x.L, x.e)
  for (let k; (k = bad(d.ls));) {
    const [p, c] = pair(k), g = drawings(d.ls).find(x => bad(x)) || d.ls, ids = new Set(g.map(L => L.id))
    const r = read(g, on, held), naked = r.bare.some(b => b.includes(p) && b.includes(c))
    const tries = [[p, true], [c, false]].map(([id, first]) => { const at = r.ends.filter(x => x.id === id && (naked || x.first === first)).map(x => [x.L.id, x.e]), t = twin(d); for (const [l, e] of at) { const L = t.ls.find(x => x.id === l); if (L && L[e]) cutEnd(t, L, e) } return at.length ? t : null })
      .filter(t => t && !same(t.ls, d.ls))
    if (tries.length) d = tries.reduce((x, y) => (count(y) > count(x) ? y : x))
    else for (const L of [...d.ls]) if (ids.has(L.id)) drop(d, L)
  }
  for (const g of drawings(d.ls)) if (!says1(g, on, held).size && g.some(L => d.spoke.has(L.id))) g.forEach(L => drop(d, L))
  /* a line that rested on one of those is left on nothing */
  for (const L of d.ls) for (const e of ENDS) if (L[e] && L[e].t === 'line' && !d.ls.some(x => x.id === L[e].id)) letGo(d, L, e)
  return d
}
/* an end that rested on an arrow that is gone runs on the way the arrow went: to the event it led to, or, where the line starts there, back to the
   one it came from. (Where one line joined the arrow before another left it, the one that left is cut: the two would draw the arrow again.) */
function runOn(d, list, arrow) {
  const gone = new Map()
  for (const L of d.ls) for (const e of ENDS) { const an = L[e], k = an && an.t === 'edge' && key(an.p, an.c); if (k && !list.has(k)) push(gone, k, { L, e, back: head(L) !== 2 && (head(L) === 1 ? 'b' : 'a') === e }) }
  for (const [k, at] of gone) {
    const [p, c] = pair(k), way = arrow(p, c)
    for (const r of at) r.s = placeOn(way.pts, r.L[r.e])
    const joins = Math.min(...at.filter(r => !r.back).map(r => r.s))
    for (const r of at) {
      if (!d.ls.includes(r.L)) continue
      if (r.back && r.s > joins + 1e-6) { cutEnd(d, r.L, r.e); continue }
      const n = Math.floor(r.s), rest = r.back ? way.pts.slice(0, n + 1).reverse() : way.pts.slice(n + 1), P = d.route.get(r.L.id)
      pin(r.L)
      r.L[r.e] = { t: 'ball', id: r.back ? p : c, side: r.back ? way.from : way.to }
      if (!r.back && r.L.arrow === 2) r.L.arrow = r.e === 'b' ? 0 : 1
      reroute(d, r.L, thin(r.e === 'b' ? [...P, ...rest] : [...rest.reverse(), ...P]), r.e); reseat(d.ls, r.L, P, d.route.get(r.L.id))
    }
  }
  if (gone.size) runOn(d, list, arrow)   /* what a cut line left on the same arrow */
}
/* BY EYE TOO: where an end the keeper left loose lies on another drawing's line, or on an arrow the app now draws in a line's place, it reads as
   joined there: that drawing goes whole and the app's own arrows stand for it. `shown(said)` = the points of those arrows */
function unhook(d, on, list, shown) {
  for (;;) {
    const all = drawings(d.ls), arrows = shown(says1(d.ls, on, list))
    const bad = all.find(g => g.some(L => d.cut.has(L.id) && ENDS.some(e => { const q = tipOf(d.route.get(L.id), e); return !L[e] && (arrows.some(A => lies(A, q)) || d.ls.some(M => !g.includes(M) && lies(d.route.get(M.id), q))) })))
    if (!bad) return
    bad.forEach(L => drop(d, L))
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
const fill = (chart, shipped) => {
  const c = copy(chart), kind = (v, like) => v != null && typeof v === 'object' && Array.isArray(v) === Array.isArray(like)
  for (const k in KEYS) if (!kind(c.layout[k], KEYS[k])) c.layout[k] = copy(shipped && kind(shipped.layout[k], KEYS[k]) ? shipped.layout[k] : KEYS[k])
  return c
}

/* ---- A CHART AS IT IS READ FROM THE STORE, a file or the app: each of the six keys that is absent, or not of its kind, filled; all of its list
   is saved, so no pair is a line's to take ---- */
export function load(chart, shipped) { const c = fill(chart, shipped); c.layout.__derived = []; return c }

/* ---- ONE EDIT. `others` = the charts whose lines are not his since the last save, each { SYL, layout }: the chart as it is SAVED now, and the one the app
   ships, as a Reset puts it (none on a copy or a chart someone made).
   { ok, chart, kept, joined }: kept = saved pairs this edit left without a line; joined = loose ends it joined.
   { ok: false, .. }: loop, way = the pair refused and the way round it would close; ring = an end put on what hangs from its own line; point = a
   line with no length ---- */
const OF_THE_LIST = new Set(['delEvent', 'delLink', 'addLink', 'listEdit', 'addEvent'])
export function edit(chart, kind, change, lib, others = []) {
  const was = fill(chart), raw = copy(was); change(raw)
  const r = work(was, copy(raw), kind, lib, others, kind !== 'turnLine')
  return r.ok || !r.joins ? r : work(was, raw, kind, lib, others, false)   /* refused, and loose ends had been joined by eye: they stay loose, and only a loop of his own is refused */
}
function work(was, now, kind, lib, others, byEye) {
  const L0 = was.layout.__lines, before = new Map(L0.map(L => [L.id, L])), prior = listOf(was), on0 = eventsOf(was), on = eventsOf(now), lay = now.layout
  if (OF_THE_LIST.has(kind)) lay.__lines = copy(L0)
  lay.__derived = copy(was.layout.__derived)
  if (kind !== 'moveEnd') for (const L of lay.__lines) { const o = before.get(L.id); if (o && Array.isArray(L.pts) && !same(o.pts, L.pts)) asPut(L, o.pts, L.pts, ENDS.find(e => !same(o[e], L[e]))) }   /* a bend */
  const killed = [...on0.keys()].filter(id => !on.has(id))
  if (killed.length || kind === 'listEdit') for (const e of now.SYL) if ((e.prereqs || []).some(p => !on.has(p))) e.prereqs = e.prereqs.filter(p => on.has(p))
  const still = new Set(lay.__lines.map(L => L.id)), left = L0.filter(L => !still.has(L.id))
  const touched = lay.__lines.filter(L => { const o = before.get(L.id); return !o || !same(o.a, L.a) || !same(o.b, L.b) || head(o) !== head(L) || (kind === 'moveEnd' && !same(o.pts, L.pts)) })
  const byHand = listOf(now), taken = less(prior, byHand), took = killed.length > 0 || taken.size > 0
  if (!left.length && !touched.length && !took) return { ok: true, kept: [], joined: 0, chart: now }   /* a bend, letters, a merge, an event or a prerequisite added */

  const made = madeOf(was, prior), held = less(prior, made)   /* held: what is saved, or typed since */
  const said0 = says1(L0, on0, held), wrong = less(said0, prior)   /* said before this edit and not in the list: not its doing, and left alone */
  const { route, arrow } = stage(was, lib), joined = []
  let list = byHand, d = { ls: lay.__lines, route, spoke: speaking(L0, on0, held), cut: new Set() }
  if (took) {
    runOn(d, list, arrow)   /* first: a line from the event itself that rested on the arrow would else draw it again, and an event that is gone can no longer be read */
    d = follow(d, list, less(list, made), wrong, taken, on)
  } else {
    for (const L of left) partly(d, L)
    if (touched.length) lib.use(now)
    for (const L of touched) route.set(L.id, lib.linePts(L, 1))
    lib.use(was)
    /* an end he puts on the very tip of a line that itself stands on a line or an arrow is put on that: it brings, or gets, all that meets there, and so does
       what stood on the tip he has just put there. Nothing is drawn another way by it: the two are one point */
    const under = (L, e) => { for (let n = 0; n < 9 && L[e] && L[e].t === 'line'; n++) {
      const H = d.ls.find(x => x.id === L[e].id), P = H ? route.get(H.id) : [], s = P.length > 1 && placeOn(P, L[e]), x = P.length < 2 ? null : s <= NEAR ? 'a' : s >= P.length - 1 - NEAR ? 'b' : null
      if (!x || !H[x] || H[x].t === 'ball' || (H[x].t === 'line' && rests(d.ls, H[x].id, L.id))) return
      L[e] = { ...H[x] }
    } }
    const set = (L, e) => { under(L, e); if (L[e] && L[e].t !== 'ball') for (const r of resting(d.ls, L.id)) under(r.L, r.e) }
    if (kind !== 'turnLine') for (const L of touched) {
      const o = before.get(L.id), one = ENDS.every(e => L[e] && L[e].t === 'ball') && L.a.id === L.b.id
      if (one) return { ok: false, loop: told(key(L.a.id, L.a.id)), way: [L.a.id] }
      if (route.get(L.id).length < 2) return { ok: false, point: true }
      if (ENDS.some(e => L[e] && L[e].t === 'line' && !(o && same(o[e], L[e])) && d.ls.some(x => x.id === L[e].id) && rests(d.ls, L[e].id, L.id))) return { ok: false, ring: true }
      for (const e of ENDS) if (!(o && same(o[e], L[e]))) set(L, e)
      /* WHAT LOOKS JOINED IS JOINED: a loose end that lies on the line in his hand joins it there, unless that line rests on it */
      if (byEye) for (const M of d.ls) if (M !== L) for (const e of ENDS) {
        const P = route.get(L.id), Q = route.get(M.id), z = !M[e] && meet(P, Q, e)
        if (z && aside(P, Q, e) && !rests(d.ls, L.id, M.id)) { pin(M); M[e] = { t: 'line', id: L.id, ...z }; M.pts = asPut(M, M.pts, two(Q), e); joined.push(M); set(M, e) }
      }
    }
    /* the other ends of the drawings he has touched are told the same way; as that is no doing of this edit, so are they in the chart before it */
    const base = copy(L0), twin = new Map(base.map(L => [L.id, L]))
    if (kind !== 'turnLine') for (const g of drawings(d.ls)) if (g.some(L => touched.includes(L))) for (const R of g) for (const e of ENDS) { const z = R[e], o = twin.get(R.id); under(R, e); if (o && !same(z, R[e]) && same(o[e], z)) o[e] = copy(R[e]) }
    /* hand = what the line in his hand says: the pairs with a road over what THIS edit drew, moved, turned or joined. (A line taken away puts nothing
       there, and is never refused.) mine = what the lines he has drawn since the last save say: a line that hid some of it may be the one just taken away.
       What the others say without a neighbour is a by-product, neither added nor cut.
       A pair a line made stays while the lines show it, but for one that lines standing just as they were saved, or just as the app ships them, seem to say
       by themselves and that chart's own list has not: a by-product too, which holds no trial pair */
    const hand = kind === 'delLine' ? new Set() : read(d.ls, on, held, since(base, d.ls)).via, drawn = L => !others.some(c => c.layout.__lines.some(o => o.id === L.id)), mine = others.length ? read(d.ls, on, held, { line: drawn, end: () => false }).via : new Set(), now1 = says1(d.ls, on, held), his = others.map(c => [listOf(c), read(d.ls, on, held, since(c.layout.__lines, d.ls)).via])
    const stays = k => now1.has(k) && his.every(([list1, via]) => list1.has(k) || via.has(k))
    list = new Set([...prior].filter(k => !made.has(k) || stays(k)))
    for (const k of hand) if (!list.has(k) && stays(k)) {
      const way = round(list, k)
      if (way) return { ok: false, loop: told(k), way, joins: joined.length }
      list.add(k); made.add(k)
    }
    for (const k of mine) if (!list.has(k) && stays(k) && !round(list, k)) { list.add(k); made.add(k) }
    /* a loose end joined by eye runs on by up to 3: what rests on its line stays where it stood, so no other line is drawn another way */
    if (joined.length) { lib.use(now); for (const M of joined) reseat(d.ls, M, route.get(M.id), lib.linePts(M, 1)); lib.use(was) }
  }
  const stood = said => [...list].filter(k => said0.has(k) && !said.has(k))   /* what a line stood for and the app's own arrow does now */
  const own = less(list, made)
  if (took) unhook(d, on, own, said => stood(said).map(k => arrow(...pair(k)).pts))

  for (const k of byHand) if (!list.has(k)) takePair(on, k)
  for (const k of list) if (!byHand.has(k)) addPair(on, k)
  const said = says1(d.ls, on, own), lines = new Set(d.ls.map(L => L.id)), risen = stood(said), names = s => new Set([...s].map(app)), listed = names(list), listed0 = names(prior)
  lay.__lines = d.ls
  lay.__derived = [...made].filter(k => list.has(k) && said.has(k)).map(app)
  for (const id of killed) { delete lay[id]; delete lay.__font[id] }
  for (const k of listed0) if (!listed.has(k)) delete lay.__edgeMeta[k]
  const there = x => (x.startsWith(LK) ? lines.has(x.slice(LK.length)) || !before.has(x.slice(LK.length)) : listed.has(x) || !listed0.has(x))
  for (const m of ['__merges', '__unmerges']) lay[m] = lay[m].filter(mk => mk.split('|').every(there))
  /* an arrow in a line's place hops over what is left of the drawing it was part of: drawn flush, a crossing reads as a junction */
  if (risen.length) for (const g of drawings(L0)) { const p0 = says1(g, on0, held); for (const k of risen) if (p0.has(k)) for (const L of g) { const mk = [app(k), LK + L.id].sort().join('|'); if (lines.has(L.id) && !lay.__unmerges.includes(mk)) lay.__unmerges.push(mk) } }
  return { ok: true, kept: took ? [] : risen.map(app), joined: joined.length, chart: now }
}
/* what the button "Remove them" names: the saved pairs his LINE edits left without a line since the last save, while the list still holds them and
   no line shows them. left = those so far ([] after a save, and after a Reset); r = the edit just made. A list edit or an event out adds none */
export function leftBy(left, r) {
  const list = new Set([...listOf(r.chart)].map(app)), shown = says(r.chart)
  return [...new Set([...left, ...(r.kept || [])])].filter(k => list.has(k) && !shown.has(k))
}

/* THE ARROW BUTTON on a drawn line: the next of its three states that makes no loop (loop, way = the one passed over). On a line as saved, or put back
   by a Reset, that a saved pair runs along it adds nothing: it only hides the arrowhead and shows it again as it was. stands = those pairs, always
   given: what the line says now, and, while its ends are where they were or loose, what it said then (a neighbour taken away frees no arrowhead).
   passed = a state was passed over. ok: false = no other state is left, and nothing changes */
export function turn(chart, id, lib, others = []) {
  const c = fill(chart), ls = c.layout.__lines, L = ls.find(x => x.id === id), h = head(L), list = listOf(c), held = less(list, madeOf(c, list)), on = eventsOf(c)
  const then = others.map(c => c.layout.__lines).find(x => x.some(z => z.id === id)), o = then && then.find(x => x.id === id), only = { line: x => x.id === id, end: () => false }
  const met = e => o[e] && o[e].t === 'line' && L[e].t === 'line' && !ls.some(x => x.id === o[e].id) && then.some(x => x.id === L[e].id && ENDS.some(f => x[f] && x[f].t === 'line' && x[f].id === o[e].id))   /* left standing where both met on a line that is gone (partly) */
  const there = o && ENDS.every(e => !L[e] || met(e) || !since(then, ls).end({ ...L, arrow: head(o) }, e))
  const stands = !o ? [] : [...new Set([...read(ls, on, held, only).via, ...(there ? read(then, on, held, only).via : [])])].filter(k => held.has(k)).map(app)
  let past = { stands, passed: false }
  for (const n of [1, 2]) {
    const to = (h + n) % 3, r = edit(chart, 'turnLine', x => { x.layout.__lines.find(L => L.id === id).arrow = to }, lib, others)
    const bare = () => !less(listOf(r.chart), list).size && (to === 2 || (head(o) === 2 && !r.kept.length))   /* hidden, or shown on a line saved without one, and nothing changes */
    if (r.ok && (!stands.length || to === head(o) || bare())) return { ...r, ...past }
    if (!past.passed) past = { stands, passed: true, ...(r.ok ? {} : { loop: r.loop, way: r.way }) }
  }
  return { ok: false, ...past }
}

/* ---- RESET LAYOUT (his D4672): the app's lines as the app drew them, his own gone, every prerequisite kept. `off` = the app's own that would loop
   with one he made: the lines saying them stay off ---- */
export function resetWith(chart, shipped, lib) {
  const c = fill(chart, shipped), lay = c.layout, map = shipped ? shipped.layout : {}, ofLine = mk => mk.split('|').some(x => x.startsWith(LK))
  for (const k of Object.keys(lay)) if (!(k in KEYS)) { if (map[k]) lay[k] = copy(map[k]); else delete lay[k] }
  lay.__font = copy(map.__font || {})
  for (const m of ['__merges', '__unmerges']) { const its = map[m] || [], his = lay[m]; lay[m] = [...its.filter(mk => ofLine(mk) || his.includes(mk)), ...his.filter(mk => !ofLine(mk) && !its.includes(mk))] }
  lay.__derived = []
  if (!shipped) { lay.__lines = []; return { chart: c, off: [] } }
  const ship = fill(shipped), on = eventsOf(c), list = listOf(c), stand = new Set(list), { route, arrow } = stage(ship, lib), onS = eventsOf(ship), listS = listOf(ship)
  let d = { ls: copy(ship.layout.__lines), route, spoke: speaking(ship.layout.__lines, onS, listS), cut: new Set() }
  const want = [...says1(ship.layout.__lines, onS, listS)].filter(k => pair(k).every(x => on.has(x))), lost = new Set()
  for (const k of want) if (!stand.has(k)) { if (round(stand, k)) lost.add(k); else stand.add(k) }
  runOn(d, stand, arrow); d = follow(d, stand, stand, new Set(), lost, on)
  unhook(d, on, stand, said => want.filter(k => stand.has(k) && !said.has(k)).map(k => arrow(...pair(k)).pts))
  for (const k of stand) if (!list.has(k)) addPair(on, k)
  for (const e of c.SYL) { const s = onS.get(e.id); if (s && !same(s.prereqs, e.prereqs) && same([...(s.prereqs || [])].sort(), [...(e.prereqs || [])].sort())) e.prereqs = copy(s.prereqs) }   /* the same prerequisites: in the app's order */
  lay.__lines = d.ls
  return { chart: c, off: [...lost].map(app) }
}
/* ---- A DRAWING LAID OVER A LIST IT WAS NOT DRAWN FOR (an import that brings an event list and no layout): cut to that list. The chart handed in
   has a place for EVERY event, so nothing is read off the chart on screen ---- */
export function fit(chart, lib) {
  const c = load(chart), on = eventsOf(c), list = listOf(c), { route, arrow } = stage(c, lib)
  const said0 = says1(c.layout.__lines, on, list); let d = { ls: copy(c.layout.__lines), route, spoke: speaking(c.layout.__lines, on, list), cut: new Set() }
  runOn(d, list, arrow); d = follow(d, list, list, new Set(), new Set(), on); unhook(d, on, list, said => [...said0].filter(k => list.has(k) && !said.has(k)).map(k => arrow(...pair(k)).pts))
  c.layout.__lines = d.ls
  return c
}
/* the pairs the drawing on a chart says, as the app writes them: for the arrows it stands for, and for a check */
export const says = chart => { const list = listOf(chart); return new Set([...says1(chart.layout.__lines, eventsOf(chart), less(list, madeOf(chart, list)))].map(app)) }
```
