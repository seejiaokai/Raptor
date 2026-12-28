# How a drawn line and its prerequisite are held together: the mix (his D4673)

[TRK-LINE-LOSES-LINK]. 28 Dec 26, written by chat 636 after "yes for the mix". The module that parts A3, A4 and A10 of `2026-12-28-tracker-line-link-plan.md` build; where the two differ the plan stands.
**The fifth version (29 Dec 26). NOT TO BE BUILT until its changes are read, and `plan-gate.mjs` has cleared the plan with it.** The fourth (`d72f15e26d` in git) was read whole by Astra and a fresh Opus, blind to each other (`D:/raptor-work/646/readers/plan4-*-report.md`); another fresh Opus mended it.
**Only the changes are to be read:** §1's second and third lines, §2's list, and in §4 `since`, `read` (`via`), `aside`, `runOn`, `edit`, `work`, `leftBy`, `turn`, `fit`. The design before the mix is in git, `5caefbc677`; three reads broke it, each in a new place.

## 1. The rule
- **The list becomes what was SAVED (or typed since) + what the lines show now.** Worked out afresh after every line edit. Nothing is remembered for a line: no way of its own, no owner.
- **"What the lines show now" is every pair with a road over something he drew, moved or turned since the last save** (`since`: a line the saved chart has not; another arrowhead; an end on something else). It is worked out from two things only, the saved chart's lines and the lines as they stand, so a line drawn and taken away leaves the list exactly as it was, whatever else the drawing seems to say.
- **What the lines left from the saved chart seem to say by themselves is a by-product:** neither added nor cut. (Before this version a by-product was told by what the drawing said just before the edit; a trial prerequisite could then outlive its line, and a line drawn over a by-product could add nothing: Astra 3, Opus 7.)
- **A pair only a line made, not saved yet, goes when no line shows it.** `__derived` names those pairs, in the draft only. The saved chart, an import and a chart the app ships have none (`load` empties it).
- **A saved pair never goes because a line changed.** It stays and the app draws its own arrow for it; `edit` names it in `kept`, for the button that offers to remove it (`leftBy`: gathered over his line edits since the last save, while the list still holds the pair and no line shows it).
- **An edit of the list** (the event's window, Edit events, Connect, Delete on an arrow, an event out) changes the pairs it names and no other; the drawing is then cut to fit, never the list.

## 2. How a drawing is read (`read`)
From the ends and the arrowheads alone, never from where the balls stand.

| On the chart | Read as |
|---|---|
| a line with an arrowhead | runs from its tail to its head. What joins it on the way goes on to its head; what leaves it on the way comes from its tail and from what joined before that point |
| plain lines joined to each other | one stretch, open both ways inside |
| a stretch an arrow leads on from | its events come BEFORE (AVI-06 to AVI-09, and his words of 28 Dec) |
| a stretch arrows only lead into | its events come AFTER (IAT-02, AVI-10) |
| both | an arrow leading on wins: its events come before (AVI-01, with ST-03's arrow joining from the side) |
| a plain line joined to the side of an arrow | leads on into that arrow |
| one of the app's own arrows a line rests on | an arrowed line from its first event to its second; its own pair is the arrow's and is never said by the lines on it |
| a stretch no arrowhead touches | says nothing by itself; goes on showing what is SAVED between its events (chart 2024's four, his to decide) |
| the flow comes back to where it began | the edit is refused: "That would create a loop." |

- The flow is followed line by line, never taken for the whole drawing: an arrow between two drawings adds no pair that would run against it (Astra). **No road runs back along an arrow:** where on it each line joins and leaves is compared exactly, and two joints count as one point only within rounding (a millionth of a stretch; the shipped charts' are at the very same point or a twentieth apart).
- **What looks joined is joined, narrowly** (Astra's safeguard): a loose end of another line whose tip lies on the line just drawn or re-ended (3 px) joins it in the same step, where it meets it from the side or at that line's own end; never where the two run along each other, and never on an Arrow press. If joining is what would make a loop, the end stays loose and his line is taken.
  A line never rests, directly or through others, on itself (`ring`).
- **A line taken away is never refused.** A pair that what is left would say and that would loop is left out.
- **Arrow on a line of the saved chart that stands for a saved pair** (one with a road over that line) never adds a pair: a state is offered only if it is the line's own saved arrowhead, or hides it, or (on a line saved without one) changes nothing. All others are passed over (`stands`).
- **A line with no length is not taken** (`point`), and a line drawn as one point keeps two, so it is drawn again once its balls part.
- **An event's name may hold ▸.** Inside the keeper a pair is written with a sign no name can hold, and never cut at ▸, so a pair cannot hang on another event (Astra 6). The rest of the app still cuts at ▸: refusing such a name is [TRK-EVENT-RESERVED-NAME].

## 3. Checked (29 Dec 26, on §4's module; data only: nothing pressed, no picture looked at, the changes read by nobody yet)
`D:/raptor-work/646/mend/` (`keeper.mjs` is §4's module, byte for byte; the app's own drawing, snapping and end-dragging code is lifted from `core.js`; set `RAPTOR_PORT`; each script a minute or two; two at once at most on his PC).
- **All four shipped charts, and a copy of each, read exactly as their lists have them:** 84 pairs on 2024, 78 on 2026, 77 on Tx 2026, 65 on A/G - A/A, none that the list has not (`t-read.mjs`).
- **`judge.mjs`** (each prerequisite, event, line and moved ball in turn, a Reset, a second Reset, a copy's Reset): right on all four, one row aside, on each of the three 2026 charts: the bar over AVI-02 to AVI-04 deleted leaves ST-03's arrow on AVI-01's loose line, a by-product, not added.
- **Random edits of every kind, two judges.** `fuzz.mjs`, the host's judge with its second reader corrected, a missed pair looked for after a deletion too: 22,128 edits, the four charts and a copy of each (seeds 43, 47). `runs.mjs`, twenty edits a run with saves, Undo and Resets between, ends placed by the app's own snapping, judged by a second reader that shares no code with the keeper (`second.mjs`):
  27,559 edits on the four charts and their copies (seeds 101, 103) and 294,938 on two small crowded ones (105, 107). **Nothing wrong in any:** no saved pair lost by a line edit; none in the list that was neither saved, typed nor drawn; no list edit that touched another pair; a line drawn and deleted left list and lines as they were; no Arrow press on a saved line that added a pair but those of lines he had joined to it since;
  nothing for the button after a Reset or a list edit; no line left with one point; no end on nothing; no Reset that lost a pair or differed the second time. Earlier seeds had found several slips, each cured, and all was run again on the cured module.
- **`back.mjs`** (seed 31): 8 random line edits, then every line put back press by press: the chart's own list 1,745 times of 1,745 that could be put back. On 2024, 40 runs could not: it ships two lines that rest on each other and one drawn as a single point, which nobody can draw again.
- **His picture** (`build-pic.mjs`): 23 lines, 20 prerequisites, drawn again in 40 mixed orders: right in all. One line drawn from its wrong end, deleted and drawn right: nothing wrong left in 46 tries.
- **Arrow, four presses on every line of the four charts** (`counts.mjs arrow`), before → now: lines where a press adds a prerequisite 76 of 92 → 0, 76 of 82 → 0, 75 of 81 → 0, 62 of 69 → 0; nothing to change on 30, 12, 12, 10. On two of 2024's lines, which stand for no pair (AVI-07's and AVI-08's, never joined to their bar), it goes round all three states and adds nothing.
  A saved line turned round by hand, deleted, "Remove them", drawn the other way (`advice-own.mjs`): all 180 lines joined to no other; of 142 in joined drawings 119, the other 23 being held by their neighbours.
- **An event out** (`counts.mjs out`), each of the 833 in turn: prerequisites that stay and lose their line, 52, 53, 52 and 51 on the four charts → 0; after a Reset the same.
- **The readers' own cases** (`cases.mjs`, `seams.mjs`, `imports.mjs`): each reproduced on the version before, and gone, or as the plan's A15 and §10 now say.

**Not proved.** The seams with `core.js` (the plan's §10.9), and what any cut, run-on or joined line looks like. The second reader follows the same table (§2), so a wrong line in that table would pass both. A drawing with more than 5,000 roads from one event is followed place by place: no pair is lost, one too many may be said; no run met one. A prerequisite of his left out because it would loop may
come in at a later line edit, once the loop is gone (seen twice in over a million edits, both on the crowded chart). Two lines of the same id are not looked for.

## 4. The module: `src/tracker/app/keeper.js`
```js
/* THE KEEPER OF A DRAWN LINE AND ITS PREREQUISITE (his D4673). The event list alone says what needs what; a drawing shows it.
   - an edit of a LINE: the list becomes what was SAVED (or typed since) + what the lines show now that he drew, moved or turned since the last
     save. Worked out afresh each time from the saved lines and the lines as they stand, so a line drawn and taken away leaves the list as it was.
     A saved pair never goes: where no line shows it any more the app draws its own arrow for it.
   - an edit of the LIST changes the pairs it names, and the drawing is cut to what the list still holds.
   - anything else (a ball's place, a bend, letters, a merge) reaches neither.
   __derived ("made") = the pairs of the draft that are in the list only because of such lines. The saved chart has none.
   Nothing here draws, stores or keeps anything. */
const SEP = '\u25b8', LK = '\u0000L', ENDS = ['a', 'b'], other = e => (e === 'a' ? 'b' : 'a')
/* a pair, 'c needs p'. The app writes it 'p▸c', and an event's name may itself hold ▸; inside the keeper it is 'p\u0001c', which no name holds, so a
   pair is never cut at the wrong place and never hangs on another event */
export const key = (p, c) => p + '\u0001' + c
const pair = k => k.split('\u0001'), app = k => k.replace('\u0001', SEP), told = k => k.replace('\u0001', ' \u2192 ')
export const head = L => (L.arrow == null ? (L.b && L.b.t === 'ball' ? 0 : 2) : L.arrow)   /* 0 at its end b, 1 at its end a, 2 none */
const NEAR = 1e-6, at = an => (an.i | 0) + Math.max(0, Math.min(1, an.u == null ? 0.5 : an.u))   /* two joints at one point: rounding alone */
const push = (m, k, x) => { if (!m.has(k)) m.set(k, []); m.get(k).push(x) }

/* what is different in the lines `ls` since they were `base`: a line not there or with another arrowhead; an end put on something else, or on another
   place of an arrow (where on a plain line it stands says nothing) */
function since(base, ls) {
  const was = new Map(base.map(L => [L.id, L])), now = new Map(ls.map(L => [L.id, L]))
  const on = (an, m) => JSON.stringify(!an ? null : an.t === 'ball' || (an.t === 'line' && m.has(an.id) && head(m.get(an.id)) === 2) ? [an.id] : [an.t, an.id, an.p, an.c, an.i, an.u])
  const line = L => { const o = was.get(L.id); return !o || head(o) !== head(L) }
  return { line, end: (L, e) => line(L) || on(was.get(L.id)[e], was) !== on(L[e], now) }
}
const NOTHING = { line: () => false, end: () => false }

function joined(n, links) { const up = Array.from({ length: n }, (_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }; for (const [i, j] of links) up[root(i)] = root(j); return root }

/* ---- WHAT A DRAWING SAYS: which event leads to which, by following the lines the way their arrowheads point. Worked out from the ends and the
   arrowheads alone, never from where the balls stand.
   - an ARROWED line runs from its tail to its head. What joins it on the way goes on to its head; what leaves it on the way comes from its tail,
     and from whatever joined it before that point. Nothing runs back along an arrow.
   - PLAIN lines joined to each other are one stretch, open both ways inside. An arrow that leads on from the stretch makes its events come
     BEFORE; where arrows only lead into it, its events come AFTER. A stretch joined to the side of an arrow leads on into that arrow.
   - one of the app's own arrows, where a line rests on it, is an arrowed line from its first event to its second. Its own pair is the arrow's, not
     the lines': it is never said here.
   - a stretch no arrowhead touches says nothing by itself: it goes on showing whatever is in `list` between its events.
   on = Map id -> event; list = Set of the pairs saved, or typed since; his = what to look out for on the way (see `since`).
   pairs = what the drawing says; via = those of them that have a road over something of `his` ---- */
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
  const root = joined(ls.length, links), all = new Map(), stretch = L => { const r = root(ix.get(L.id)); if (!all.has(r)) all.set(r, { ends: [], outs: 0, ins: 0 }); return all.get(r) }
  const outs = new Map(), out = (L, x) => { push(outs, L, x); stretch(L).outs++ }
  for (const L of ls) if (plain(L)) { const g = stretch(L); for (const e of ENDS) if (ball(L[e]) != null) g.ends.push({ L, e, id: L[e].id }) }
  for (const w of ways.values()) {
    if (w.L) { const T = host(w.L[tail(w.L)]), H = host(w.L[tip(w.L)]); if (T && plain(T)) out(T, { w, s: -Infinity, L: w.L, e: tail(w.L) }); if (H && plain(H)) stretch(H).ins++ }
    for (const r of w.rests) if (plain(r.L)) {
      const g = stretch(r.L), rest = w.rests.filter(x => !(plain(x.L) && stretch(x.L) === g))
      const on1 = !!(w.app || w.L[tip(w.L)] || rest.some(x => (plain(x.L) ? x.s > r.s + NEAR : tail(x.L) === x.e && x.s >= r.s - NEAR)))   /* does the arrow lead anywhere from here? */
      r.off = !!(w.app || w.L[tail(w.L)] || rest.some(x => (plain(x.L) ? x.s < r.s - NEAR : tip(x.L) === x.e && x.s <= r.s + NEAR)))       /* does anything come along it to here? */
      if (on1) out(r.L, { w, s: r.s, L: r.L, e: r.e }); if (r.off) g.ins++
    }
  }
  /* every road from one event on to what it leads to. A road never comes back onto a plain line it is on or has left, nor onto a stretch of an arrow it
     has passed. f = something of `his` is on the way. (After 5,000 steps it goes on place by place: no pair is lost, and one may be said that only such a road says) */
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
        if (ball(L[e]) != null) { if (!stretch(L).outs) reach(L[e].id, f1) }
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
    const none = !g.outs && !g.ins
    for (const x of g.ends) { ends.push({ ...x, first: !!g.outs }); if (g.outs || none) walk(x.id, (along, onto) => onto(x.L, x.e, his.end(x.L, x.e)), none ? list || new Set() : null) }
    if (none && g.ends.length > 1) bare.push(g.ends.map(x => x.id))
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
const two = P => (P.length > 1 ? P : [P[0], P[0]]).map(p => ({ x: p.x, y: p.y }))   /* a line drawn as one point keeps its two ends, so it is drawn again once they part */
const reroute = (d, L, P) => { L.pts = two(P); d.route.set(L.id, L.pts); d.cut.add(L.id) }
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
      reroute(d, r.L, thin(r.e === 'b' ? [...P, ...rest] : [...rest.reverse(), ...P]))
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

/* ---- ONE EDIT. `saved` = the lines of the chart as it is SAVED now ([] = never saved).
   { ok, chart, kept, joined }: kept = saved pairs this edit left without a line; joined = loose ends it joined.
   { ok: false, .. }: loop, way = the pair refused and the way round it would close; ring = an end put on what hangs from its own line; point = a
   line with no length ---- */
const OF_THE_LIST = new Set(['delEvent', 'delLink', 'addLink', 'listEdit', 'addEvent'])
export function edit(chart, kind, change, lib, saved = []) {
  const was = fill(chart), raw = copy(was); change(raw)
  const r = work(was, copy(raw), kind, lib, saved, kind !== 'turnLine')
  return r.ok || !r.joins ? r : work(was, raw, kind, lib, saved, false)   /* refused, and loose ends had been joined by eye: they stay loose, and only a loop of his own is refused */
}
function work(was, now, kind, lib, saved, byEye) {
  const L0 = was.layout.__lines, before = new Map(L0.map(L => [L.id, L])), prior = listOf(was), on0 = eventsOf(was), on = eventsOf(now), lay = now.layout
  if (OF_THE_LIST.has(kind)) lay.__lines = copy(L0)
  lay.__derived = copy(was.layout.__derived)
  const killed = [...on0.keys()].filter(id => !on.has(id))
  if (killed.length || kind === 'listEdit') for (const e of now.SYL) if ((e.prereqs || []).some(p => !on.has(p))) e.prereqs = e.prereqs.filter(p => on.has(p))
  const still = new Set(lay.__lines.map(L => L.id)), left = L0.filter(L => !still.has(L.id))
  const touched = lay.__lines.filter(L => { const o = before.get(L.id); return !o || !same(o.a, L.a) || !same(o.b, L.b) || head(o) !== head(L) || (kind === 'moveEnd' && !same(o.pts, L.pts)) })
  const byHand = listOf(now), taken = less(prior, byHand), took = killed.length > 0 || taken.size > 0
  if (!left.length && !touched.length && !took) return { ok: true, kept: [], joined: 0, chart: now }   /* a bend, letters, a merge, an event or a prerequisite added */

  const made = madeOf(was, prior), held = less(prior, made)   /* held: what is saved, or typed since */
  const said0 = says1(L0, on0, held), wrong = less(said0, prior)   /* said before this edit and not in the list: not its doing, and left alone */
  const { route, arrow } = stage(was, lib)
  let list = byHand, joins = 0, d = { ls: lay.__lines, route, spoke: speaking(L0, on0, held), cut: new Set() }
  if (took) {
    runOn(d, list, arrow)   /* first: a line from the event itself that rested on the arrow would else draw it again, and an event that is gone can no longer be read */
    d = follow(d, list, less(list, made), wrong, taken, on)
  } else {
    for (const { id } of left) for (const r of resting(d.ls, id)) letGo(d, r.L, r.e)   /* a line deleted: what rested on it comes loose where it is drawn */
    if (touched.length) lib.use(now)
    for (const L of touched) route.set(L.id, lib.linePts(L, 1))
    lib.use(was)
    if (kind !== 'turnLine') for (const L of touched) {
      const o = before.get(L.id), one = ENDS.every(e => L[e] && L[e].t === 'ball') && L.a.id === L.b.id
      if (one) return { ok: false, loop: told(key(L.a.id, L.a.id)), way: [L.a.id] }
      if (route.get(L.id).length < 2) return { ok: false, point: true }
      if (ENDS.some(e => L[e] && L[e].t === 'line' && !(o && same(o[e], L[e])) && d.ls.some(x => x.id === L[e].id) && rests(d.ls, L[e].id, L.id))) return { ok: false, ring: true }
      /* WHAT LOOKS JOINED IS JOINED: a loose end that lies on the line in his hand joins it there, unless that line rests on it */
      if (byEye) for (const M of d.ls) if (M !== L) for (const e of ENDS) {
        const P = route.get(L.id), Q = route.get(M.id), q = !M[e] && tipOf(Q, e)
        if (q && lies(P, q) && aside(P, Q, e) && !rests(d.ls, L.id, M.id)) { pin(M); M[e] = { t: 'line', id: L.id, ...nearestOn(P, q) }; M.pts = two(Q); joins++ }
      }
    }
    /* a pair is a line's where a road to it runs over something he drew, moved or turned since the last save. What the lines left from the saved
       chart seem to say by themselves is a by-product: neither added nor cut */
    const mine = read(d.ls, on, held, since(saved, d.ls)).via, hand = read(d.ls, on, held, since(L0, d.ls)).via
    list = new Set([...prior].filter(k => !made.has(k) || mine.has(k)))
    for (const k of mine) if (!list.has(k) && (!wrong.has(k) || hand.has(k))) {
      const way = round(list, k)
      if (!way) { list.add(k); made.add(k) } else if (hand.has(k)) return { ok: false, loop: told(k), way, joins }   /* (a line taken away is never refused) */
    }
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
  return { ok: true, kept: took ? [] : risen.map(app), joined: joins, chart: now }
}
/* what the button "Remove them" names: the saved pairs his LINE edits left without a line since the last save, while the list still holds them and
   no line shows them. left = those so far ([] after a save, and after a Reset); r = the edit just made. A list edit or an event out adds none */
export function leftBy(left, r) {
  const list = new Set([...listOf(r.chart)].map(app)), shown = says(r.chart)
  return [...new Set([...left, ...(r.kept || [])])].filter(k => list.has(k) && !shown.has(k))
}

/* THE ARROW BUTTON on a drawn line: the next of its three states that makes no loop (loop, way = the one passed over). On a line of the saved chart
   that a saved pair runs along it adds nothing: it only hides the arrowhead and shows it again as it was (stands = those pairs, given when a state
   was passed over). ok: false = no other state is left, and nothing changes */
export function turn(chart, id, lib, saved = []) {
  const c = fill(chart), ls = c.layout.__lines, h = head(ls.find(L => L.id === id)), list = listOf(c), held = less(list, madeOf(c, list)), o = saved.find(L => L.id === id)
  const stands = o ? [...read(ls, eventsOf(c), held, { line: L => L.id === id, end: () => false }).via].filter(k => held.has(k)).map(app) : []
  let past = null
  for (const n of [1, 2]) {
    const to = (h + n) % 3, r = edit(chart, 'turnLine', x => { x.layout.__lines.find(L => L.id === id).arrow = to }, lib, saved)
    const bare = () => !less(listOf(r.chart), list).size && (to === 2 || (head(o) === 2 && !r.kept.length))   /* hidden, or shown on a line saved without one, and nothing changes */
    if (r.ok && (!stands.length || to === head(o) || bare())) return { ...r, ...past }
    past = past || { stands, ...(r.ok ? {} : { loop: r.loop, way: r.way }) }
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
