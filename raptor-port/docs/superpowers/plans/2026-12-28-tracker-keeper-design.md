# How a drawn line and its prerequisite are held together: the mix (his D4673)

[TRK-LINE-LOSES-LINK]. 28 Dec 26, written by chat 636 after "yes for the mix". The module that parts A3, A4 and A10 of `2026-12-28-tracker-line-link-plan.md` build; where the two differ the plan stands.
**NOT TO BE BUILT until Astra and a fresh Opus, blind to each other and to chat 636, have read it, and `plan-gate.mjs` has cleared the plan with it.** The design before this one (a line's own ownership and
a remembered way) is in git, `5caefbc677`; three reads broke it, each in a new place. Its §4 to §8 went with it.

## 1. The rule
- **The list becomes what was SAVED (or typed since) + what the lines show now.** Worked out afresh after every line edit. Nothing is remembered for a line: no way of its own, no owner.
- **A pair only a line made, not saved yet, goes when no line shows it.** `__derived` names those pairs, in the draft only. The saved chart, an import and a chart the app ships have none (`load` empties it).
- **A saved pair never goes because a line changed.** It stays and the app draws its own arrow for it; `edit` names it in `kept`, for the button that offers to remove it.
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
| one of the app's own arrows a line rests on | an arrowed line from its first event to its second |
| a stretch no arrowhead touches | says nothing by itself; goes on showing what is SAVED between its events (chart 2024's four, his to decide) |
| the flow comes back to where it began | the edit is refused: "That would create a loop." |

- The flow is followed line by line, never taken for the whole drawing: an arrow between two drawings adds no pair that would run against it (Astra).
- **What looks joined is joined** (Astra's safeguard): a loose end of another line that lies within 3 px of the line just drawn or re-ended joins it in the same step. A line never rests, directly or through others, on itself (`ring`).
- **A by-product is not a wish:** a pair the other lines say without the line in his hand is neither added nor cut. What the line in his hand says all alone is always added, even where the others already seemed to say it.

## 3. Checked (28 Dec 26, data only; nothing pressed, no picture looked at, no code reader yet)
`D:/raptor-work/636/mix/` (`keeper.mjs` is §4's module; set `RAPTOR_PORT`; each script about a minute; two at once at most on his PC).
- **All four shipped charts read exactly as their lists have them:** 78, 77 and 65 pairs, and on 2024 86, none that the list has not (`t-read.mjs`).
- **`judge.mjs`** (each prerequisite, event, line and moved ball in turn, a Reset, a second Reset): right on all four charts, one row aside. That row, one line on each of the three 2026 charts: the bar over AVI-02 to AVI-04 deleted leaves
  ST-03's arrow on AVI-01's loose line, which reads ST-03 → AVI-01; it is a by-product, not added. (2026 and A/G - A/A run on the module as it stands; 2024 and Tx 2026 before the last cure below.)
- **`fuzz-k.mjs`:** random edits of every kind, judged by a second reader that follows the lines as they are drawn and shares no code with the keeper. 27,317 edits (seeds 31 to 34): no saved pair lost by a line edit, none in the list that was neither
  saved, typed nor drawn, no list edit that touched another pair, no end on nothing, no Reset that lost one or differed the second time, nothing thrown. **It found one slip, cured:** ST-03 → AVI-01 drawn by hand over that by-product added nothing.
  **Left unexplained, for the readers: 8 "no road"** (a pair added for which the second reader saw no road: e.g. 2024, seed 32, AAW-05 → TR-3; Tx 2026, seed 33, AVI-04 → AVI-03). It may be the second reader's miss or the keeper's.
- **`back-k.mjs`:** 8 random line edits, then every line put back press by press: the chart's own list each time, on all four charts. On 2024, 38 runs of 591 could not be put back: the chart ships two lines that
  rest on each other (`Lmrt0nyakb22`), which the new rule does not let anyone draw again.
- **His picture** (`build-pic.mjs`): 23 lines, 20 prerequisites, drawn again in 40 mixed orders: right in all. One line drawn from its wrong end, deleted and drawn right: nothing wrong left in 46 tries.
- **Astra's and Fable's breaks** (`repro4.mjs`): the bar under AVI-06 to AVI-09 deleted and drawn again joins all; a ball moved between two edits changes nothing; two drawings joined by an arrow gain only the pair along it.

## 4. The module: `src/tracker/app/keeper.js`
```js
/* THE KEEPER OF A DRAWN LINE AND ITS PREREQUISITE (his D4673). The event list alone says what needs what; a drawing shows it.
   - an edit of a LINE: the list becomes what was SAVED (or typed since) + what the lines show now. A pair only a line made, not saved yet, goes
     when no line shows it any more; a saved one never goes: the app draws its own arrow for it.
   - an edit of the LIST changes the pairs it names, and the drawing is cut to what the list still holds.
   - anything else (a ball's place, a bend, letters, a merge) reaches neither.
   __derived ("made") = the pairs of the draft that are in the list only because a line not saved yet shows them. The saved chart has none.
   Nothing here draws, stores or keeps anything. */

/* ---- WHAT A DRAWING SAYS ---- */
/* WHAT A DRAWING SAYS: which event leads to which, by following the lines the way their arrowheads point. Nothing is remembered: it is worked
   out from the ends and the arrowheads alone, never from where the balls stand.
   - an ARROWED line runs from its tail to its head. What joins it on the way goes on to its head; what leaves it on the way comes from its tail,
     and from whatever joined it before that point.
   - PLAIN lines joined to each other are one stretch, open both ways inside. An arrow that leads on from the stretch makes its events come
     BEFORE; where arrows only lead into it, its events come AFTER. A stretch joined to the side of an arrow leads on into that arrow.
   - one of the app's own arrows, where a line rests on it, is an arrowed line from its first event to its second.
   - a stretch no arrowhead touches says nothing by itself: it goes on showing whatever is SAVED between its events.
   A pair is 'p▸c': c needs p. `on` = Map id -> event; `list` = Set of the pairs saved, or typed since. */
const SEP = '\u25b8', LK = '\u0000L', ENDS = ['a', 'b']
const key = (p, c) => p + SEP + c, pair = k => k.split(SEP), other = e => (e === 'a' ? 'b' : 'a')
export const head = L => (L.arrow == null ? (L.b && L.b.t === 'ball' ? 0 : 2) : L.arrow)
const NEAR = 0.05, at = an => (an.i | 0) + Math.max(0, Math.min(1, an.u == null ? 0.5 : an.u))

function joined(n, links) { const up = Array.from({ length: n }, (_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }; for (const [i, j] of links) up[root(i)] = root(j); return root }

export function read(ls, on, list) {
  const ix = new Map(ls.map((L, i) => [L.id, i])), host = an => (an && an.t === 'line' && ix.has(an.id) ? ls[ix.get(an.id)] : null)
  const plain = L => head(L) === 2, tail = L => (head(L) === 1 ? 'b' : 'a'), tip = L => other(tail(L)), ball = an => (an && an.t === 'ball' && on.has(an.id) ? an.id : null)
  const app = an => (an && an.t === 'edge' && on.has(an.p) && on.has(an.c) ? key(an.p, an.c) : null)
  /* every arrowed way: the drawn ones and the app's own that a line rests on. rests = what touches it, and how far along from its tail */
  const ways = new Map(), way = an => { const L = host(an); return L ? (plain(L) ? null : ways.get(L.id)) : ways.get('\u0000' + app(an)) || null }
  for (const L of ls) if (!plain(L)) ways.set(L.id, { L, rests: [] })
  for (const L of ls) for (const e of ENDS) { const k = app(L[e]); if (k && !ways.has('\u0000' + k)) ways.set('\u0000' + k, { app: pair(k), rests: [] }) }
  for (const L of ls) for (const e of ENDS) { const w = way(L[e]); if (w) w.rests.push({ L, e, s: w.L && head(w.L) === 1 ? -at(L[e]) : at(L[e]) }) }
  /* the plain stretches: joined to each other, or meeting at one point of an arrow */
  const links = []
  for (const L of ls) if (plain(L)) for (const e of ENDS) { const H = host(L[e]); if (H && plain(H)) links.push([ix.get(L.id), ix.get(H.id)]) }
  for (const w of ways.values()) for (const x of w.rests) for (const y of w.rests) if (x !== y && plain(x.L) && plain(y.L) && Math.abs(x.s - y.s) <= NEAR) links.push([ix.get(x.L.id), ix.get(y.L.id)])
  const root = joined(ls.length, links), all = new Map(), stretch = L => { const r = root(ix.get(L.id)); if (!all.has(r)) all.set(r, { ends: [], outs: [], ins: 0 }); return all.get(r) }
  for (const L of ls) if (plain(L)) { const g = stretch(L); for (const e of ENDS) if (ball(L[e])) g.ends.push({ L, e, id: L[e].id }) }
  for (const w of ways.values()) {
    if (w.L) { const T = host(w.L[tail(w.L)]), H = host(w.L[tip(w.L)]); if (T && plain(T)) stretch(T).outs.push({ w, s: -Infinity }); if (H && plain(H)) stretch(H).ins++ }
    for (const r of w.rests) if (plain(r.L)) {
      const g = stretch(r.L), rest = w.rests.filter(x => !(plain(x.L) && stretch(x.L) === g))
      r.on = !!(w.app || w.L[tip(w.L)] || rest.some(x => (plain(x.L) ? x.s > r.s + NEAR : tail(x.L) === x.e && x.s >= r.s - NEAR)))      /* does the arrow lead anywhere from here? */
      r.off = !!(w.app || w.L[tail(w.L)] || rest.some(x => (plain(x.L) ? x.s < r.s - NEAR : tip(x.L) === x.e && x.s <= r.s + NEAR)))    /* does anything come along it to here? */
      if (r.on) g.outs.push({ w, s: r.s }); if (r.off) g.ins++
    }
  }
  /* walk on from one place to every event it leads to */
  const pairs = new Set(), ends = []   /* ends: each line's end that stands on an event or on an app arrow, and whether it comes before or after */
  const walk = (p, go) => {
    const seen = new Set()
    const reach = c => { if (c != null) pairs.add(key(p, c)) }
    const along = (w, s, own) => {
      if (w.seenBy === p && w.seenAt <= s && !own) return
      if (!own) { w.seenBy = p; w.seenAt = s }
      if (w.app) { if (!own) reach(w.app[1]) }
      else { const an = w.L[tip(w.L)], H = host(an); if (ball(an)) reach(an.id); else if (H && plain(H)) into(stretch(H)); else { const v = way(an); if (v) along(v, v.L && head(v.L) === 1 ? -at(an) : at(an)) } }
      for (const r of w.rests) if (r.s >= s - NEAR) { if (plain(r.L)) { if (r.off) into(stretch(r.L)) } else if (tail(r.L) === r.e) along(ways.get(r.L.id), -Infinity) }
    }
    const into = g => { if (seen.has(g)) return; seen.add(g); if (g.outs.length) g.outs.forEach(o => along(o.w, o.s)); else g.ends.forEach(x => reach(x.id)) }
    go(along, into); for (const w of ways.values()) w.seenBy = undefined
  }
  for (const w of ways.values()) {
    if (w.app) { walk(w.app[0], along => along(w, -Infinity, true)); continue }
    const T = w.L[tail(w.L)], H = w.L[tip(w.L)]
    if (ball(T)) { ends.push({ L: w.L, e: tail(w.L), id: T.id, first: true }); walk(T.id, along => along(w, -Infinity)) }
    if (ball(H)) ends.push({ L: w.L, e: tip(w.L), id: H.id, first: false })
    if (app(T)) ends.push({ L: w.L, e: tail(w.L), id: T.p, first: true }); if (app(H)) ends.push({ L: w.L, e: tip(w.L), id: H.c, first: false })
  }
  const bare = []
  for (const g of all.values()) {
    if (g.outs.length) for (const x of g.ends) walk(x.id, (along, into) => into(g))
    for (const x of g.ends) ends.push({ ...x, first: !!g.outs.length })
    if (!g.outs.length && !g.ins && g.ends.length > 1) { bare.push(g.ends.map(x => x.id)); for (const x of g.ends) for (const y of g.ends) if (x.id !== y.id && list && list.has(key(x.id, y.id))) pairs.add(key(x.id, y.id)) }
  }
  for (const L of ls) if (plain(L)) for (const e of ENDS) if (app(L[e])) ends.push({ L, e, id: L[e].c, first: false })
  return { pairs, ends, bare }
}

/* the lines joined to each other */
export function drawings(ls) {
  const ix = new Map(ls.map((L, i) => [L.id, i])), links = []
  ls.forEach((L, i) => { for (const e of ENDS) if (L[e] && L[e].t === 'line' && ix.has(L[e].id)) links.push([i, ix.get(L[e].id)]) })
  const root = joined(ls.length, links), all = new Map()
  ls.forEach((L, i) => { const r = root(i); if (!all.has(r)) all.set(r, []); all.get(r).push(L) })
  return [...all.values()]
}

/* ---- THE CHART ---- */
const KEYS = { __lines: [], __derived: [], __font: {}, __edgeMeta: {}, __merges: [], __unmerges: [] }
const copy = x => structuredClone(x), same = (x, y) => JSON.stringify(x) === JSON.stringify(y)

/* ---- the list ---- */
const eventsOf = c => new Map(c.SYL.map(e => [e.id, e]))
const listOf = c => new Set(c.SYL.flatMap(e => (e.prereqs || []).map(p => key(p, e.id))))
const takePair = (on, k) => { const [p, c] = pair(k), e = on.get(c); if (e) e.prereqs = (e.prereqs || []).filter(x => x !== p) }
const addPair = (on, k) => { const [p, c] = pair(k), e = on.get(c); e.prereqs = [...(e.prereqs || []), p] }
/* the way round that this pair would close in that list: its events in order, or null */
function round(list, k) {
  const [p, c] = pair(k), next = new Map(), from = new Map([[c, null]]), todo = [c]
  for (const q of list) { const [a, b] = pair(q); if (!next.has(a)) next.set(a, []); next.get(a).push(b) }
  while (todo.length) { const n = todo.shift(); if (n === p) { const w = []; for (let x = p; x != null; x = from.get(x)) w.unshift(x); return w } for (const m of next.get(n) || []) if (!from.has(m)) { from.set(m, n); todo.push(m) } }
  return null
}

/* ---- cutting a drawing. d = { ls, route, spoke, cut }: its lines; each line's points as drawn; the ids of the lines that stood for something
   before the edit; the ids of those whose points the keeper has changed ---- */
const pin = L => { L.arrow = head(L) }   /* before the keeper changes an end: the arrowhead no longer hangs on what the line ends on */
const resting = (ls, id) => ls.flatMap(L => ENDS.filter(e => L[e] && L[e].t === 'line' && L[e].id === id).map(e => ({ L, e })))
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
  for (const L of [...d.ls]) for (const e of ENDS) {
    const an = d.ls.includes(L) && L[e]; if (!an || an.t === 'line') continue
    const id = an.t === 'ball' ? an.id : head(L) !== 2 && (head(L) === 1) === (e === 'a') ? an.c : head(L) === 2 ? an.c : an.p
    if (!on.has(id)) cutEnd(d, L, e)
  }
  for (let k; (k = bad(d.ls));) {
    const [p, c] = pair(k), g = drawings(d.ls).find(x => bad(x)) || d.ls, ids = new Set(g.map(L => L.id)), was = d.ls.length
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
  for (const L of d.ls) for (const e of ENDS) { const an = L[e], k = an && an.t === 'edge' && key(an.p, an.c); if (k && !list.has(k)) gone.set(k, [...(gone.get(k) || []), { L, e, back: head(L) !== 2 && (head(L) === 1 ? 'b' : 'a') === e }]) }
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
}
/* BY EYE TOO: where an end the keeper left loose lies on another drawing's line, or on an arrow the app now draws in a line's place, it reads as
   joined there: that drawing goes whole and the app's own arrows stand for it. `shown(says)` = the points of those arrows */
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

/* ---- ONE EDIT. { ok, chart, kept, joined } or { ok: false, loop, way }: `kept` = saved pairs this edit left without a line; `joined` = loose ends it joined ---- */
const OF_THE_LIST = new Set(['delEvent', 'delLink', 'addLink', 'listEdit', 'addEvent'])
export function edit(chart, kind, change, lib) {
  const was = fill(chart), now = copy(was); change(now)
  const L0 = was.layout.__lines, before = new Map(L0.map(L => [L.id, L])), prior = listOf(was), on0 = eventsOf(was), on = eventsOf(now), lay = now.layout
  if (OF_THE_LIST.has(kind)) lay.__lines = copy(L0)
  lay.__derived = copy(was.layout.__derived)
  const killed = [...on0.keys()].filter(id => !on.has(id))
  if (killed.length || kind === 'listEdit') for (const e of now.SYL) if ((e.prereqs || []).some(p => !on.has(p))) e.prereqs = e.prereqs.filter(p => on.has(p))
  const kept = new Set(lay.__lines.map(L => L.id)), left = L0.filter(L => !kept.has(L.id))
  const touched = lay.__lines.filter(L => { const o = before.get(L.id); return !o || !same(o.a, L.a) || !same(o.b, L.b) || head(o) !== head(L) })
  const byHand = listOf(now), taken = new Set([...prior].filter(k => !byHand.has(k))), took = killed.length > 0 || taken.size > 0
  if (!left.length && !touched.length && !took) return { ok: true, kept: [], joined: 0, chart: now }   /* a bend, letters, a merge, an event or a prerequisite added */

  const made = new Set(was.layout.__derived), held = new Set([...prior].filter(k => !made.has(k)))   /* what is saved, or typed since */
  const said0 = read(L0, on0, held).pairs, wrong = new Set([...said0].filter(k => !prior.has(k)))   /* said wrongly before this edit: not its doing, and left alone */
  const { route, arrow } = stage(was, lib)
  let list = byHand, joins = 0, d = { ls: lay.__lines, route, spoke: speaking(L0, on0, held), cut: new Set() }
  if (took) d = follow(d, list, new Set([...list].filter(k => !made.has(k))), wrong, taken, on)
  else {
    for (const { id } of left) for (const r of resting(d.ls, id)) letGo(d, r.L, r.e)   /* a line deleted: what rested on it comes loose where it is drawn */
    if (touched.length) lib.use(now)
    for (const L of touched) route.set(L.id, lib.linePts(L, 1))
    lib.use(was)
    for (const L of touched) {   /* WHAT LOOKS JOINED IS JOINED: a loose end that lies on the line in his hand joins it there */
      const under = new Set([L.id]); for (let n = -1; n !== under.size;) { n = under.size; for (const id of [...under]) { const X = d.ls.find(x => x.id === id); for (const e of ENDS) if (X && X[e] && X[e].t === 'line') under.add(X[e].id) } }
      const o = before.get(L.id)
      if (ENDS.some(e => L[e] && L[e].t === 'line' && !(o && same(o[e], L[e])) && d.ls.some(x => x.id === L[e].id) && rests(d.ls, L[e].id, L.id))) return { ok: false, ring: true, chart: copy(chart) }
      for (const M of d.ls) if (!under.has(M.id)) for (const e of ENDS) { const q = !M[e] && tipOf(route.get(M.id), e); if (q && lies(route.get(L.id), q)) { pin(M); M[e] = { t: 'line', id: L.id, ...nearestOn(route.get(L.id), q) }; M.pts = route.get(M.id).map(p => ({ x: p.x, y: p.y })); joins++ } }
    }
    /* only what the line in his hand says is new: what the others say without it is a by-product of one let go, never a prerequisite he drew;
       what that line says all alone is always his, even where the others already seemed to say it */
    const now1 = read(d.ls, on, held).pairs, hand = new Set(touched), rest = read(d.ls.filter(L => !hand.has(L)), on, held).pairs, alone = read(touched, on, held).pairs
    list = new Set([...prior].filter(k => !made.has(k) || now1.has(k)))
    for (const k of now1) if (!list.has(k) && (alone.has(k) || (!wrong.has(k) && !rest.has(k)))) {
      const way = round(list, k); if (way) return { ok: false, loop: pair(k).join(' \u2192 '), way, chart: copy(chart) }
      list.add(k); made.add(k)
    }
  }
  runOn(d, list, arrow)
  const stood = says => [...list].filter(k => said0.has(k) && !says.has(k))   /* what a line stood for and the app's own arrow does now */
  const own = new Set([...list].filter(k => !made.has(k)))
  if (took) unhook(d, on, own, says => stood(says).map(k => arrow(...pair(k)).pts))

  for (const k of byHand) if (!list.has(k)) takePair(on, k)
  for (const k of list) if (!byHand.has(k)) addPair(on, k)
  const says = read(d.ls, on, own).pairs, lines = new Set(d.ls.map(L => L.id)), risen = stood(says)
  lay.__lines = d.ls
  lay.__derived = [...made].filter(k => list.has(k) && says.has(k))
  for (const id of killed) { delete lay[id]; delete lay.__font[id] }
  for (const k of prior) if (!list.has(k)) delete lay.__edgeMeta[k]
  const there = x => (x.startsWith(LK) ? lines.has(x.slice(LK.length)) || !before.has(x.slice(LK.length)) : list.has(x) || !prior.has(x))
  for (const m of ['__merges', '__unmerges']) lay[m] = lay[m].filter(mk => mk.split('|').every(there))
  /* an arrow in a line's place hops over what is left of the drawing it was part of: drawn flush, a crossing reads as a junction */
  if (risen.length) for (const g of drawings(L0)) { const p0 = says1(g, on0, held); for (const k of risen) if (p0.has(k)) for (const L of g) { const mk = [k, LK + L.id].sort().join('|'); if (lines.has(L.id) && !lay.__unmerges.includes(mk)) lay.__unmerges.push(mk) } }
  return { ok: true, kept: risen, joined: joins, chart: now }
}
/* does line `id` rest, through any others, on line `on`? */
const rests = (ls, id, on, seen = new Set()) => { if (id === on) return true; if (seen.has(id)) return false; seen.add(id); const L = ls.find(x => x.id === id); return !!L && ENDS.some(e => L[e] && L[e].t === 'line' && rests(ls, L[e].id, on, seen)) }

/* the Arrow button on a drawn line: the next of its three states that makes no loop (`loop`, `way` = the one passed over). No arrowhead can always be
   reached: it adds nothing, and what is saved stays */
export function turn(chart, id, lib) {
  const h = head(chart.layout.__lines.find(L => L.id === id)); let past = null
  for (const n of [1, 2]) {
    const r = edit(chart, 'turnLine', c => { c.layout.__lines.find(L => L.id === id).arrow = (h + n) % 3 }, lib)
    if (r.ok) return { ...r, loop: past && past.loop, way: past && past.way }
    past = past || r
  }
  return { ok: false, ...past }
}

/* ---- RESET LAYOUT (his D4672): the app's lines as the app drew them, his own gone, every prerequisite kept. `off` = the app's own that would loop
   with one he made: the lines saying them stay off ---- */
export function resetWith(chart, shipped, lib) {
  const c = fill(chart, shipped), lay = c.layout, map = shipped ? shipped.layout : {}, ofLine = mk => mk.split('|').some(x => x.startsWith(LK))
  for (const k of Object.keys(lay)) if (!(k in KEYS)) { if (map[k]) lay[k] = copy(map[k]); else delete lay[k] }
  lay.__font = copy(map.__font || {})
  for (const m of ['__merges', '__unmerges']) { const app = map[m] || [], his = lay[m]; lay[m] = [...app.filter(mk => ofLine(mk) || his.includes(mk)), ...his.filter(mk => !ofLine(mk) && !app.includes(mk))] }
  lay.__derived = []
  if (!shipped) { lay.__lines = []; return { chart: c, off: [] } }
  const ship = fill(shipped), on = eventsOf(c), list = listOf(c), stand = new Set(list), { route, arrow } = stage(ship, lib), onS = eventsOf(ship), listS = listOf(ship)
  let d = { ls: copy(ship.layout.__lines), route, spoke: speaking(ship.layout.__lines, onS, listS), cut: new Set() }
  const want = [...read(ship.layout.__lines, onS, listS).pairs].filter(k => pair(k).every(x => on.has(x))), lost = new Set()
  for (const k of want) if (!stand.has(k)) { if (round(stand, k)) lost.add(k); else stand.add(k) }
  d = follow(d, stand, stand, new Set(), lost, on)
  runOn(d, stand, arrow)
  unhook(d, on, stand, says => want.filter(k => stand.has(k) && !says.has(k)).map(k => arrow(...pair(k)).pts))
  for (const k of stand) if (!list.has(k)) addPair(on, k)
  for (const e of c.SYL) { const s = onS.get(e.id); if (s && !same(s.prereqs, e.prereqs) && same([...(s.prereqs || [])].sort(), [...(e.prereqs || [])].sort())) e.prereqs = copy(s.prereqs) }   /* the same prerequisites: in the app's order */
  lay.__lines = d.ls
  return { chart: c, off: [...lost] }
}
export const reset = (chart, shipped, lib) => resetWith(chart, shipped, lib).chart
/* ---- A DRAWING LAID OVER A LIST IT WAS NOT DRAWN FOR (an import that brings an event list and no layout): cut to that list ---- */
export function fit(chart, lib) {
  const c = load(chart), on = eventsOf(c), list = listOf(c), { route, arrow } = stage(c, lib)
  const said0 = read(c.layout.__lines, on, list).pairs, d = follow({ ls: copy(c.layout.__lines), route, spoke: speaking(c.layout.__lines, on, list), cut: new Set() }, list, list, new Set(), new Set(), on)
  runOn(d, list, arrow); unhook(d, on, list, says => [...said0].filter(k => list.has(k) && !says.has(k)).map(k => arrow(...pair(k)).pts))
  c.layout.__lines = d.ls
  return c
}
/* what the drawing on a chart says: for a check, and for the arrows it stands for */
export const says = chart => read(chart.layout.__lines, eventsOf(chart), new Set([...listOf(chart)].filter(k => !(chart.layout.__derived || []).includes(k)))).pairs
```
