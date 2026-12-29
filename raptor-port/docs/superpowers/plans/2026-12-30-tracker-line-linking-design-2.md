# [TRK-LINE-LOSES-LINK], step one: how a line and its prerequisite are linked, the second redesign

30 Dec 26, chat 662. The first redesign (`2026-12-29-tracker-line-linking-design.md`) let the same fault back in for joined lines, so by D4597 a fresh Opus and a fresh Astra each redesigned it, blind to each other, both on extra. **The host took Astra's.** Below: why, what is added to it, its report as given, its code as it was run. Not yet read by anyone else, not built. **If this one fails its read too, stop and tell him (D4597).**

## The host's choice
| | Astra's (`D:/raptor-work/662/design-2`) | Opus's (`design-1`, its report `redesign/opus-design.md`) |
|---|---|---|
| The host's own judge (`662/run/judge.mjs`: its own joining, its own log; it finds the old fault in seconds) | 61,920 presses, no fault | 51,700 presses, no fault |
| The other designer's tests (`662/cross/`) | Opus's random runs: no line left unlinked, none added wrongly; they object only to which arrows still count as line-made after an event is deleted, and once to a prerequisite Reset kept | Astra's bridges test fails: where joined lines close a ring, it links pairs that do not run through the line in the hand, so one he took out can come back |
| Size | 271 lines of code | 160 |

Opus's is shorter, and its reading of a ring is the part that is not exact. After a fault that came back twice, exact was chosen over short.

**Taken from Opus's report into the build:**
1. One reader of the lines: `lineCoveredPairs` (which plain arrows are drawn) is written on `facts`, so the two cannot drift apart; a test holds it to a list frozen from today.
2. The hint after a press names what came back: a prerequisite he had taken out returns when he draws, turns or re-ends a line that shows it, and "Linked …" says so.
3. A line of his that today's app stored without its prerequisite goes at the first edit of that chart, by name. Told to him before "merge live" (D464), with the export reminder.

**Question 2 for him (Reset, an app line he had moved):** both answers are in the code (`resetChart(base, stay)`). In both, no event is left short of a prerequisite because the app's own could not come back. **Recommended now: it stays, as a plain arrow** (`stay = true`): then one sentence is true everywhere, that Reset never takes out a prerequisite but for a line that was only turned round, which is the reason his page gave for 2A. Astra's designer and the plan's Opus reader say so too; Opus's designer says it goes, by name.

**Still the plan's, not this code's:** `draftSnap`, `applyDraft` and the `holds` alias are its test bench's. The plan's A2, A4 and §3.8 keep the rest of `editChart`.

---

# Astra's report, as given

**Step one can stand alone. One qualification to point 6 is necessary.** Literally matching today on every single edit contradicts points 1, 2 and 5. On untouched 2024, changing AAW-04’s port from north to east changes four prerequisites today. Moving the T-03 end of T-03 → AVI-11 to SAN-1 leaves an unlinked straight line today. I give the explicit safety rules precedence in both cases.

[Complete rule.js](D:/raptor-work/662/design-2/rule.js) · [Independent judge](D:/raptor-work/662/design-2/judge.mjs) · [Runs and reproduction instructions](D:/raptor-work/662/design-2/RUNS.md)

No project file changed. Nothing committed or deleted.

### Cause

The working layout contains both immediately saved places and drawing changes that should wait for Save, and today one writer stores both. The redesign fixed direction but still asked which pairs the drawing had gained, losing the identity of the line being pressed. A pair already shown can be absent from the list, so comparing two drawings cannot establish that the line just drawn actually linked.

### The rule

**After every successful edit, three things must be true.**

1. Every prerequisite claimed by a line is both in the list and shown by the drawing.
2. Every pair shown through the line in the hand is in the list or would loop. A straight line in the hand cannot pass over a loop.
3. Every straight line standing has its prerequisite.

A line edit removes a line-made prerequisite when no drawing supports it any longer. An event or list edit that removes its support relinquishes the claim instead. The prerequisite survives as a plain arrow unless the edit itself removed it.

That last distinction removes the need for **any comparison of the old and new drawings’ pairs**. The old picture is still needed for Undo, refusal and identifying an unchanged anchor.

### What “through” means

Keep today's joining, starts and finishes. A pair counts if there is a route between its supplying and receiving lines that uses the held line without visiting any line twice.

This covers a second branch, a bar joining other bars and a second connection between already connected bars. A dangling branch on the same drawing cannot claim somebody else's missing pair.

The previous design's `his` handles the first two but misses the third. `partsOf` in my file uses the standard decomposition into biconnected components to handle all three. It neither infers direction along a bar nor changes which pairs the app considers joined. Reset uses the same test with all the person's lines marked.

### Stored, and when

Keep `flow: 'ab' | 'ba'` on a headless line only. No additional stored field.

- Load missing values once from the line's own stored points.
- Draw, Arrow to none, or drop on a different anchor or in empty space → read today's heights once.
- Another port of the same event, another point on the same line or ordinary arrow → keep the direction. **Still check the held line.**
- An implicit finish head lost through event deletion → retain `ab`.
- Save, Undo, Duplicate and file copies carry the direction and `__derived`.

### The changed code

The essential replacement in [rule.js](D:/raptor-work/662/design-2/rule.js) is the following. `facts` now supplies `through` and retains individual occurrences until that set has been established.

```js
const f = facts(LINES(), SYL,
  hand == null ? null : L => L.id === hand);

if (LINE_KINDS.has(kind))
  for (const k of new Set(DERIVED()))
    if (!f.shown.has(k)) {
      unlink(k);
      f.list.delete(k);
      gone.push(k);
    }

for (const k of f.through) if (!f.list.has(k)) {
  if (loops(k)) {
    if (f.straight.get(hand) === k)
      return { ok: false, loop: k };
    skipped.push(k);
    continue;
  }
  link(k);
  f.list.add(k);
  made.push(k);
}

const dropped = keepStraight(layout, f, f.list);
```

`keepStraight` cuts every unsupported straight line and its crossings, returns distinct readable pairs, then retains only claims in both `list` and `shown`. Delete takes all duplicate claims for a lost pair. There is no old-data exception.

### Changes to the plan

### §3 — Linking

**3.1–3.2.** Use the loader and direction rules above. Pass the lifted end's key to `editChart`. Compare its anchor identity against the picture taken before detaching it.

**3.3–3.5.** Replace `relink(b)` and the separate comparison-based check with the code above. Run it once after every raw change and `saveEdgeMeta`. Restore the entire picture on refusal or exception. Keep the editor table, `freeEnds`, Arrow's ordered attempts and the host's gesture and selection repairs.

**3.6.** Every imported chart, including a partial layout and a previously deleted built-in, uses the target's `isBuiltinSylId(target) ? builtinBaseOf(target) : null`. Complete the incoming layout, or the stored one when absent, then check it against the incoming list. Preserve explicit empty arrays. Write an incoming layout or a required cut.

**3.7.** Reset restores the shipped drawing with missing events' ends loose. Protect typed prerequisites and every pair shown through a person's line, including one an app line shows too.

For the remaining app-made pairs absent from the destination drawing, stage their removal and restore shipped prerequisites where possible. If a shipped drawing has lost an event or cannot restore a prerequisite, protect the substitutions through its lines and retry. Each retry protects at least one more pair. This handles one failed restoration blocking another.

The owner's two answers differ by this additional protection before the trials.

```js
if (stay)
  for (const k of facts(LINES(), SYL,
    L => !own(L) && !sameEnds(L, stock.get(L.id))
  ).through) candidates.delete(k);
```

I recommend **stays**, giving the changed prerequisite priority if both cannot coexist. Pure turns still return to shipped direction. The supplied default exercises **goes** pending his answer.

Compute `back` and `off` from the final trial only. Restore shipped line crossings, including the inert shipped names, preserve ordinary crossings, remove crossings of lines actually lost and restore shipped prerequisite order. Copies lose all lines and keep every prerequisite.

**Saving half.** No change to A0, A2, A5–A9, A11 or A12 beyond the already specified Import substitution and retaining `__derived`. D124 and D464 stand.

### §4 — What a person newly meets

Picture these on phone and computer before building.

- Reset's A10 question with zero, one and several added lines. Replace its unconditional closing promise with “The chart’s own lines come back where possible. You’ll be told if a prerequisite would create a loop.”
- “Taken out by Reset — OPS-01 → T-05.”
- “Could not bring back OPS-04 → T-05. That would create a loop.”
- “That would create a loop.” on straight refusal. After a passed state, append the actual state reached.
- “No arrowhead. Runs from the first point to the last.” Or the reverse.
- “The line ACG-05 → ACG-07 went too. Its prerequisite was removed.” For several, name each distinct pair once.
- “Line deleted.” Replace today's unconditional promise of removal. Use “Line drawn.” when no new link was made. Keep “Linked …” for actual additions.

Wrap the six-second hints. Suppress the dropped-line hint for a shipped line already covered by Reset's loop message.

Keep both owner questions. Show the successful replacement, missing original event and blocked original together. Recommend an exposed unsupported straight line goes, and a moved app line's substitute stays.

### §5 — Tests

Add the route obligation to every successful held-line press. Judge by enumerating routes from raw anchors and logged directions, independently of the implementation. Include parallel bridges and an unrelated missing pair on the same bar.

Freeze moved deletions against today. Judge Arrow to none by the new heights. A passed state that succeeds makes an Undo step. Only complete refusal preserves Redo.

Use complete snapshot equality for Reset, both answers, interacting failures, all imports and the host's boundary cases.

### §6 — Step two

Joined lines still link automatically and pass over loops. A missing joined prerequisite can remain until a line actually contributing it is pressed. Unrelated edits no longer silently restore it.

Choosing the links, bar direction, the saved-line removal button and the separate 2024 drawing repair remain deferred. Straight lines continue linking automatically. No new interpretation of joined prerequisites is introduced.

### §8 — Risks

Put the definition of “through” and interacting Reset failures beside premature snapshots at the head of the risk list. Keep the existing saving, gesture, history and rendering risks.

### Both reports

| Find | Disposition |
|---|---|
| Opus 1 | Every held route checked against the list. |
| Opus 2 | Protect failed replacements and retry. |
| Opus 3 | Same anchor retains direction. |
| Opus 4 | Restore shipped crossings, including inert names. |
| Opus 5 | Resolve built-in identity before catalogue restoration. |
| Opus 6 | Separate moved deletion and Arrow expectations. |
| Opus 7 | Host's gesture, picks, wording and writer corrections retained. |
| Opus 8 | Actual direction, distinct pair names and host validation. |
| Astra 1 | Host's single-drag admission before capture. |
| Astra 2 | Host's exclusive selection. |
| Astra 3 | Complete and cut every incoming layout. |
| Astra 4 | Host reserves six keys. |
| Astra 5 | Second branch checked independently. |
| Astra 6 | Host prevalidation plus rollback on exception. |
| Astra 7 | Successful alternative earns Undo and reports its state. |
| Astra 8 | `holdsPair` in build, host's history names and guard. |
| Astra 9 | Final removal names, crossings and shipped order implemented. |

### Evidence and limits

- Prior rule failed all **423** held-pair cases. Replacement failed **0**, including the host's 72 second lines and 72 port changes.
- **975/975** shipped deletion and turn comparisons matched today. **2,778** unrelated-edit trials changed nothing else.
- **1,000** random single draws and end moves gave 973 identical lists, 22 differing straight refusals and five differences from today reversing untouched lines.
- **1,923/1,923** exact Reset restorations under each answer. All four untouched charts unchanged.
- **600** list imports and 30 targeted import cases passed.
- **1,240 runs, 26,678 presses, 924 Resets, 789 save/reopens, 978 Undos, 323 Redos**, zero judge failures.
- **14,000** independent route comparisons agreed. All **20** deliberately broken rules caught.

Least sure about the added complexity needed for parallel routes and the conservative protection of a whole incomplete shipped drawing. The named Astra script was absent, so I reconstructed its cases. The 76 host boundary cases simulate the promised inputs. Real gestures, history integration, storage refusal and saving in flight remain unverified.

FIND 1 | TODAY | an admin ; Tracker 2024, Edit lines ; put AAW-04’s north line end on its east port without moving any event, changing four prerequisites  
FIND 2 | TODAY | an admin ; Tracker 2026, Edit chart layout ; draw ACG-05 → ACG-07 twice on different ports, delete the first line, see the removal promise although the prerequisite stays

---

## The code as run (`rule.js`)
```js
/* D4676 step one. Data model for the supplied model2.mjs closure only.
   Build in core.js with the plan's A2 snapshot, gestures, history and dirty
   handling. No persistence here. lineFlow uses flowOf, the height branch is
   flowNow. Drawing never writes points. All six layout keys exist on load.
   The caller must return the line id only for drawLine, turn and moveEnd.
   delLine first frees those resting on it and removes the line. Delete the
   crossings naming it too. Event removal calls forget while events still exist.
   On Import pass the TARGET's built-in base or null, independent of catalogue.
   The second argument to resetChart is the owner's answer, not a UI switch. */
const SEP = '\u25b8', ENDS = ['a', 'b'], KEYS = ['__lines', '__derived', '__font', '__edgeMeta', '__merges', '__unmerges'];

/* ---- 3.2 the one stored fact: which way a line with no arrowhead runs ---- */
/* today's reading of the heights: the upper end is the start. Called for the line in hand only. */
function flowNow(L) { const P = linePts(L, 1); return (P.length >= 2 && Math.abs(P[0].y - P[P.length - 1].y) > 4 && P[0].y > P[P.length - 1].y) ? 'ba' : 'ab'; }
/* the same reading off the line's own stored end points: for a line that carries no flow yet (shipped, or stored by the app as it was), once */
function ownFlow(L) { const P = L.pts || []; return (P.length >= 2 && Math.abs(P[0].y - P[P.length - 1].y) > 4 && P[0].y > P[P.length - 1].y) ? 'ba' : 'ab'; }
/* which way a line runs: its arrowhead, or the flow it carries. No place is looked at. (replaces lineFlow's reading of heights) */
function flowOf(L) { const ar = lineArrow(L); return ar === 0 ? 'ab' : ar === 1 ? 'ba' : (L.flow === 'ba' ? 'ba' : 'ab'); }
function sameAnchor(a, b) {
  if (!a || !b) return !a && !b;
  return a.t === b.t && (a.t === 'edge' ? a.p === b.p && a.c === b.c : a.id === b.id);
}
function sameEnds(A, B) { return !!A && !!B && ENDS.every(e => sameAnchor(A[e], B[e])); }
function tidyFlows(hand, previous, key) {
  for (const L of LINES()) {
    if (lineArrow(L) !== 2) delete L.flow;
    else if (L.id === hand) {
      // Pass the handle's key. The two-end fallback is for the unmodified press.mjs.
      const same = previous && (key ? L[key] && sameAnchor(L[key], previous[key]) :
        sameEnds(L, previous) && ENDS.some(e => L[e] && (L.a && L.b || JSON.stringify(L[e]) !== JSON.stringify(previous[e]))));
      L.flow = same ? flowOf(previous) : flowNow(L);
    }
    else L.flow ??= 'ab';  // an implicit finish head lost with its event
  }
}

/* "Through" means some route from a supplying line to a receiving line
   visits a marked line, without visiting any line twice. A spare connection
   between two already joined bars counts. A side trip out and back does not.

   Standard undirected biconnected blocks, bridges included. In a block one
   can go between any distinct entry/exit via any vertex. Join into parts
   only across blocks with NO marked vertex. Within one connected drawing
   the two ends can use a marked line iff their parts differ or they are
   on that marked line itself. On a tree this just cuts at the marked lines.
   No path enumeration and no new interpretation of arrows or of a bar. */
function partsOf(adj, marked) {
  const parent = adj.map((_, i) => i), order = [], stack = [];
  function root(i) { while (i !== parent[i]) i = parent[i]; return i; }
  let clock = 0;
  function visit(i, from) {
    let low = order[i] = ++clock;
    stack.push(i);
    for (const j of adj[i]) {
      if (j === from) continue;
      if (order[j]) { low = Math.min(low, order[j]); continue; }
      const reach = visit(j, i);
      low = Math.min(low, reach);
      if (reach < order[i]) continue;
      const block = [i];
      do { block.push(stack.pop()); } while (block.at(-1) !== j);
      if (!block.some(v => marked[v])) for (const v of block) parent[root(v)] = root(i);
    }
    return low;
  }
  adj.forEach((_, i) => { if (!order[i]) { visit(i, -1); stack.pop(); } });
  return adj.map((_, i) => root(i));
}

/* Today's components. Each event occurrence keeps its line until AFTER
   testing the route. The sets retain today's source/destination order. */
function facts(lines, evs, select) {
  const live = new Set(evs.map(e => e.id)), list = new Set();
  for (const e of evs) for (const p of e.prereqs || []) list.add(ekey(p, e.id));
  const index = new Map(lines.map((l, i) => [l.id, i])), rested = new Set();
  const adj = lines.map(() => new Set()), marked = select && lines.map(l => select(l));
  lines.forEach((L, i) => {
    for (const a of [L.a, L.b]) if (a?.t === 'line' && index.has(a.id)) {
      const j = index.get(a.id);
      adj[i].add(j); adj[j].add(i); rested.add(a.id);
    }
  });
  const part = marked?.some(Boolean) ? partsOf(adj, marked) : null;
  const groups = [], group = [], shown = new Set(), through = new Set(), straight = new Map();
  function record(map, id, i) {
    if (!live.has(id)) return;
    if (!map.has(id)) map.set(id, []);
    map.get(id).push(i);
  }
  lines.forEach((L, i) => {
    if (!group[i]) {
      const g = { ids: [], src: new Map(), dst: new Map(), pairs: new Set() };
      groups.push(g);
      const pending = new Set([i]);
      for (const v of pending) { group[v] = g; for (const w of adj[v]) pending.add(w); }
    }
    const g = group[i], [s, d] = flowOf(L) === 'ab' ? [L.a, L.b] : [L.b, L.a];
    g.ids.push(L.id);
    record(g.src, s?.t === 'ball' ? s.id : s?.t === 'edge' ? s.p : null, i);
    record(g.dst, d?.t === 'ball' ? d.id : d?.t === 'edge' ? d.c : null, i);
    if (s?.t === 'ball' && d?.t === 'ball' && s.id !== d.id && live.has(s.id) && live.has(d.id) && !rested.has(L.id))
      straight.set(L.id, ekey(s.id, d.id));
  });
  for (const g of groups) for (const [p, starts] of g.src) for (const [c, finishes] of g.dst) {
    if (p === c) continue;
    const k = ekey(p, c);
    shown.add(k); g.pairs.add(k);
    if (part && starts.some(i => finishes.some(j => marked[i] || part[i] !== part[j]))) through.add(k);
  }
  return { shown, through, straight, list, groups, his: through };
}
function holdsPair(k) { const [p, c] = k.split(SEP); return !!byid[c] && (byid[c].prereqs || []).includes(p); }
function loops(k) { const [p, c] = k.split(SEP); return wouldCycle(p, c); }
function link(k) { const [p, c] = k.split(SEP); (byid[c].prereqs = byid[c].prereqs || []).push(p); DERIVED().push(k); }
function unlink(k) {
  const [p, c] = k.split(SEP);
  byid[c].prereqs = byid[c].prereqs.filter(x => x !== p);
  layout.__derived = DERIVED().filter(x => x !== k);
}
function pairText(k) { return k.split(SEP).join(' → '); }
function dropLine(lay, id) {
  lay.__lines = lay.__lines.filter(L => L.id !== id); const k = lkey(id);
  for (const m of ['__merges', '__unmerges']) if (Array.isArray(lay[m])) lay[m] = lay[m].filter(x => (x + '').split('|').indexOf(k) < 0);
}
/* One list check for every edit and every incoming chart. No old mismatch
   exemption. A straight line is isolated, so cutting it cannot split a group. */
function keepStraight(lay, f, list) {
  const dropped = new Set();
  for (const [id, k] of f.straight) if (!list.has(k)) {
    dropLine(lay, id); dropped.add(pairText(k));
  }
  lay.__derived = lay.__derived.filter(k => list.has(k) && f.shown.has(k));
  return [...dropped];
}
const LINE_KINDS = new Set(['drawLine', 'delLine', 'moveEnd', 'turn']);
function relink(kind, hand) {
  const f = facts(LINES(), SYL, hand == null ? null : L => L.id === hand);
  const made = [], gone = [], skipped = [];
  // At entry every claim was live and shown. Retire only lost support.
  if (LINE_KINDS.has(kind)) for (const k of new Set(DERIVED())) if (!f.shown.has(k)) {
    unlink(k); f.list.delete(k); gone.push(k);
  }
  for (const k of f.through) if (!f.list.has(k)) {
    if (loops(k)) {
      if (f.straight.get(hand) === k) return { ok: false, loop: k };
      skipped.push(k); continue;
    }
    link(k); f.list.add(k); made.push(k);
  }
  const dropped = keepStraight(layout, f, f.list);
  return { ok: true, made, gone, skipped, dropped };
}

/* Model snapshot only. Use A2 in the build. */
function draftSnap() { saveEdgeMeta(); return JSON.stringify([SYL, layout]); }
function applyDraft(s) { const [a, y] = JSON.parse(s); SYL = a; byid = {}; SYL.forEach(e => byid[e.id] = e); layout = y; loadEdgeMeta(); }
function editChart(kind, change, before, key) {
  before ||= draftSnap();
  try {
    const id = change();
    const hand = LINE_KINDS.has(kind) && kind !== 'delLine' ? id : null;
    const old = kind === 'moveEnd' ? JSON.parse(before)[1].__lines.find(l => l.id === id) : null;
    tidyFlows(hand, old, key);
    saveEdgeMeta();
    // Include the primary deleted line's crossings (the supplied press deletes only its row).
    if (kind === 'delLine') {
      const live = new Set(LINES().map(l => l.id));
      for (const L of JSON.parse(before)[1].__lines) if (!live.has(L.id)) dropLine(layout, L.id);
    }
    const r = relink(kind, hand);
    if (!r.ok) { applyDraft(before); return r; }
    loadEdgeMeta();
    if (draftSnap() === before) { applyDraft(before); r.same = true; }
    return r;
  } catch (error) { applyDraft(before); throw error; }
}
/* an end comes loose where it is drawn now, never where it was first drawn */
function freeEnds(test) {
  const hit = LINES().filter(L => ENDS.some(k => L[k] && test(L[k]))), at = hit.map(L => linePts(L));
  hit.forEach((L, i) => { if (at[i].length >= 2) L.pts = at[i].map(p => ({ x: p.x, y: p.y })); ENDS.forEach(k => { if (L[k] && test(L[k])) L[k] = null; }); });
}
/* deleteEvents' own clean-up, as today, in one helper; called while the events are still on the chart */
function forget(ids) {
  const kill = new Set(ids);
  freeEnds(an => (an.t === 'ball' && kill.has(an.id)) || (an.t === 'edge' && (kill.has(an.p) || kill.has(an.c))));
  SYL = SYL.filter(e => !kill.has(e.id)); SYL.forEach(e => { e.prereqs = (e.prereqs || []).filter(p => !kill.has(p)); });
  byid = {}; SYL.forEach(e => byid[e.id] = e);
  layout.__derived = DERIVED().filter(k => { const [p, c] = k.split(SEP); return !kill.has(p) && !kill.has(c); });
  kill.forEach(id => { delete layout[id]; if (layout.__font) delete layout.__font[id]; });
  for (const k in edgeMeta) { const q = k.split(SEP); if (kill.has(q[0]) || kill.has(q[1])) delete edgeMeta[k]; }
  const live = ek => isLineKey(ek) || !ek.split(SEP).some(x => kill.has(x));
  merges = new Set([...merges].filter(mk => (mk + '').split('|').every(live))); unmerges = new Set([...unmerges].filter(mk => (mk + '').split('|').every(live)));
}

/* ---- 3.1 the loader rule ---- */
function effectiveLayout(stored, base, evs) {
  const dl = base ? DEFAULT_LAYOUTS[base] : null, out = structuredClone(stored || {});
  for (const k of KEYS) {
    const list = !(k === '__font' || k === '__edgeMeta'), v = out[k];
    if (!(list ? Array.isArray(v) : (v && typeof v === 'object' && !Array.isArray(v)))) out[k] = structuredClone((dl && dl[k]) ?? (list ? [] : {}));
  }
  out.__lines.forEach(L => { if (lineArrow(L) !== 2) delete L.flow; else if (L.flow !== 'ab' && L.flow !== 'ba') L.flow = ownFlow(L); });
  const f = facts(out.__lines, evs);
  out.__derived = out.__derived.filter(k => f.list.has(k) && f.shown.has(k));
  return out;
}
function cutToList(lay, evs) {
  const f = facts(lay.__lines, evs);
  return keepStraight(lay, f, f.list).length > 0;
}
function importChart(incoming, stored, targetBase, evs) {
  const layout = effectiveLayout(incoming ?? stored, targetBase, evs);
  const f = facts(layout.__lines, evs), dropped = keepStraight(layout, f, f.list);
  return { layout, dropped, write: incoming != null || dropped.length > 0 };
}

/* D4672. Reset one draft only. Keep existing ordinary-arrow crossings and
   restore shipped line crossings, including inert shipped names. The final
   straight-line check removes the crossings of every line that stays off. */
function restoreCrossings(current, defaults, removed) {
  const names = x => x.split('|').filter(isLineKey);
  const plain = new Set([...current].filter(x => !names(x).length));
  return new Set([...defaults.filter(x => {
    const lines = names(x);
    return lines.length ? lines.every(l => !removed.has(l)) : plain.has(x);
  }), ...plain]);
}
function resetChart(base, stay = false) {
  let off = [], back = [];
  const result = editChart('reset', () => {
    const defaults = (base && DEFAULT_LAYOUTS[base]) || {};
    const shipped = base ? SYLLABI[base] : [];
    const full = effectiveLayout({}, base, shipped).__lines;
    const stock = new Map(full.map(L => [L.id, L]));
    const own = L => !stock.has(L.id);
    const removed = new Set(LINES().filter(own).map(L => lkey(L.id)));
    const ship = structuredClone(full), loose = new Set();
    for (const L of ship) for (const e of ENDS) {
      const a = L[e];
      if (a?.t === 'ball' && !byid[a.id] || a?.t === 'edge' && (!byid[a.p] || !byid[a.c])) {
        L[e] = null; loose.add(L.id);
      }
    }
    const target = facts(ship, SYL).shown;
    const his = facts(LINES(), SYL, own).through;
    // Every claim is currently shown. A route not using his lines uses only app lines.
    const candidates = new Set(DERIVED().filter(k => !target.has(k) && !his.has(k)));
    // Owner's alternative: protect moved ends up front. Pure turns still go back.
    if (stay) for (const k of facts(LINES(), SYL, L => !own(L) && !sameEnds(L, stock.get(L.id))).through)
      candidates.delete(k);

    // Stage a complete answer. If any original drawing cannot be restored,
    // protect the substitutions through its lines and retry with those present.
    // This matters if a retained substitution blocks a DIFFERENT restoration.
    const original = facts(full, shipped).groups;
    const prior = SYL.map(e => e.prereqs?.slice()), claims = DERIVED().slice();
    for (;;) {
      back = [...candidates]; off = [];
      for (const k of back) unlink(k);
      for (const k of target) if (!holdsPair(k)) {
        if (loops(k)) off.push(k); else link(k);
      }
      if (!candidates.size) break;
      const incomplete = new Set();
      for (const g of original) if (g.ids.some(id => loose.has(id)) || [...g.pairs].some(k => !holdsPair(k)))
        for (const id of g.ids) incomplete.add(id);
      if (!incomplete.size) break;
      const keep = facts(LINES(), SYL, L => incomplete.has(L.id)).through;
      for (const k of keep) candidates.delete(k);
      if (candidates.size === back.length) break;
      SYL.forEach((e, i) => { e.prereqs = prior[i]?.slice(); });
      layout.__derived = claims.slice();
    }
    layout.__lines = ship;
    // Order existing claims like the shipped record, including its duplicates.
    // A typed prerequisite never becomes line-made just because Reset shows it.
    const active = new Set(DERIVED().filter(k => target.has(k)));
    const order = (defaults.__derived || []).filter(k => active.has(k));
    layout.__derived = [...order, ...[...active].filter(k => !order.includes(k))];
    for (const e of shipped) {
      const p = e.prereqs || [], current = byid[e.id]?.prereqs;
      if (current && p.length === current.length && p.every(x => current.includes(x))) byid[e.id].prereqs = p.slice();
    }
    for (const k of Object.keys(layout)) if (!KEYS.includes(k)) delete layout[k];
    layout.__font = structuredClone(defaults.__font || {});
    merges = restoreCrossings(merges, defaults.__merges || [], removed);
    unmerges = restoreCrossings(unmerges, defaults.__unmerges || [], removed);
  });
  return { ...result, off, back };
}

// Harness compatibility only. Omit this alias in core.js (Undo owns 'holds').
const holds = holdsPair;
```
