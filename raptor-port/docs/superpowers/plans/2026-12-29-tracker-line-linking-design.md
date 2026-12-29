# [TRK-LINE-LOSES-LINK], step one: how a line and its prerequisite are linked

**REPLACED, 30 Dec 26:** the same fault came back for joined lines (both readers, blind). What stands now: `2026-12-30-tracker-line-linking-design-2.md`. Kept as the record.

29 Dec 26. A fresh Fable's design (extra), made because both blind readers stopped the linking part (§3.1 to §3.5) of `2026-12-29-tracker-line-saving-plan.md`. It replaces that part; the plan is still to be rewritten to it. Below, its report as given, then its code as it was run. The host's own check: `D:/raptor-work/654/run/host-check.mjs`, the readers' six cases right, 36,080 random presses with no fault, 365 looping lines all refused (the one line it prints as WRONG is a mistaken case of the host's: ACG-07 → ACG-05 is no loop). Not yet read by anyone else, not built.

---

**Step one holds all eight points without step two.** It needs no part of the stopped designs' reading of joined lines and leaves D4673 alone. The code as run: `D:/raptor-work/654/redesign/rule.js` (172 lines, build notes at its head). Thinking level: extra. Nothing in the project was changed.

## Cause
The app stores nowhere which way a line with no arrowhead runs: `lineFlow` works it out afresh from where the events stand, so what a line says changes when an event is moved, when the event at its arrow end is deleted (the line loses its head), or when a line it rests on is re-ended. The stopped plan compared two such readings, before and after an edit, so it inherited all of that, and a comparison of two readings cannot see a pair that both show and the list lacks, nor whose line a pair is. No clause added to the comparison closes these: the direction must be stored, and the straight line's promise checked against the list itself.

## The rule
1. A line with no arrowhead carries the way it runs. Heights are read for one line only, the one in the person's hand, at that press, as today. No other reading looks at a place.
2. A line edit takes what the drawing stopped showing, if a line made it, and makes what it began to show (the plan's difference, now free of places).
3. One check after every edit. A straight line (an event at each end, two different events, nothing resting on it) whose prerequisite the list lacks: in the hand, it is linked, or the edit refused with "That would create a loop."; any other goes. One that stood so before the edit (stored by today's app) is left.

## Stored, and when
`flow: 'ab' | 'ba'` on every line of `__lines` with no arrowhead; none on a line with one. No new key. Written when the line is drawn, an end of it is put somewhere, or Arrow turns its head off (heights, at the press); `'ab'` when its head goes because its end came loose; once at load, from the line's own stored end points, where it has none (on the four charts that equals today's reading for all 47 such lines that end on an event). Kept at ✓ Save changes with the line. `__derived` as the plan has it.

## Code
**§3.1** `effectiveLayout`: the plan's, then for each line: head → `delete L.flow`; no head and no valid flow → `L.flow = ownFlow(L)` (first stored point lower than the last by more than 4 → 'ba', else 'ab').

**§3.2**
```
lineFlow(L):  arrow 0: a→b · 1: b→a · none: L.flow         // lineComponents, lineCoveredPairs word for word; deriveLineLinks goes
flowNow(L):   today's heights branch                        // the only reader of a height
tidyFlows(hand), each line: head → delete flow · hand → flow = flowNow(L) · else flow = flow === 'ba' ? 'ba' : 'ab'
facts(lines, events) → { shown, straight: id → pair, list } // pure: the picture before needs no globals lent
relink(b): a = facts(draft)
  k in b.shown, not in a.shown, in __derived      → out of the list and __derived
  k in a.shown, not in b.shown, not held, no loop → into both    // a joined drawing passes a loop over, as today
```
**§3.3**
```
keepStraight(b, r, hand): for [id, k] of facts(draft).straight where the list lacks k
  id === hand                                 → loop ? refuse : link(k)
  b.straight.get(id) === k && !b.list.has(k)  → leave
  else                                        → dropLine(id), its crossings with it
```
**§3.4**
```
editChart(kind, change, before):
  before ||= draftSnap();  b = facts(before's lines, before's events)
  hand = change();  tidyFlows(hand)
  r = LINE_KINDS.has(kind) ? relink(b) : none
  saveEdgeMeta();  if (keepStraight(b, r, hand)) { applyDraft(before); return { ok: false } }
  loadEdgeMeta();  __derived = its pairs the list holds;  then the plan's: same → no step; else pushStep, markDirty, keepPicks()
```
Arrow keeps the plan's passing over. `saveEdit`'s crew and note stay outside `change`. `freeEnds(test)` writes `L.pts = linePts(L)` for every line about to lose an end, all read first, then empties the ends: used by `deleteLine`, and by `forget(ids)` (deleteEvents' block, called while the events still stand).

**§3.5** Reset, one `editChart('reset')`:
```
ship = the shipped lines, an end on an event no longer there loose
sApp = shown by the app's lines as they stand, alone;  sTo = shown by ship
his  = pairs a line he drew takes part in showing: it starts on one, finishes on one, or only his line joins its two ends
k in __derived, in sApp, not in sTo, not in his → out
k in sTo, not held → in, unless loop → off
lines = ship, less a straight line whose prerequisite is off;  __derived = its pairs in sTo
```
Places, letter sizes, order, a copy: the plan's.

**Import, a list and no layout:** `eff = effectiveLayout(stored, target, events); if (cutToList(eff, events)) store eff`. `cutToList` drops each straight line whose pair the list lacks.

## A0 to A12
A0, Import row: as above. A1: §3.1. A2: `keepPicks()` after every edit that stands; `connectClick` checks its source is still there. A3's last block: an end that comes loose is written where it is drawn; a handle writes its own line after taking `before` (the source guard names the handles, `freeEnds`, `forget`, `dropLine`). A4: one table, a drawn line's Arrow is `turn`. A7: its no-change branch stays, less the `__derived` line. A5, A6, A8, A9, A11, A12: no change. `inPicture` and `dropStraight` are not needed.

## What a person newly meets
Drawn first (D1625):
1. Reset's question, the plan's words.
2. Its hint, "Left off, as it would create a loop: OPS-04 → T-05." It names prerequisites; show several, at both widths.
3. "That would create a loop." at a straight line drawn, an end dropped, Arrow.
4. New: Delete, or an end taken off, that leaves another line alone with no prerequisite takes that line too. It needs words, such as "The line ACG-05 → ACG-07 went too: it had no prerequisite."

Gone from the plan: the refusal of a line from an event to itself (drawn as today, links nothing).

Told, nothing to draw: the plan's list, and: moving an event never changes a prerequisite or which plain arrows show; a straight line links by itself in both steps; deleting a saved line still takes its prerequisite; a prerequisite taken out by hand comes back at Reset if an app line shows it; only a Reset or edit that changes something lights ✓ Save changes; a list imported with no layout takes the straight lines whose prerequisite it lacks.

## Left to step two, no worse than today
- What a joined line links.
- A joined drawing that shows a pair the list lacks (taken out by hand, a loop, its arrow gone) says nothing. Today the next line edit anywhere silently links it again; here nothing does.
- A saved line deleted takes its prerequisites.
- A prerequisite whose line lost an end to a deleted event stays as a plain arrow; today the next line edit drops it.

## The finds
- Astra 1, Opus 1: the check reads the list. In the hand: linked (0 of 18 left half, the third road too). Exposed: goes.
- Astra 2, Opus 2: the flow is stored. A stub's event carried past its bar, the stub deleted: today's unmoved result, 21 of 21.
- Astra 3, Opus 8 (second): `his`, in both drawing orders.
- Astra 4: `cutToList`; 600 imports, 0 halves.
- Astra 5: `keepPicks`, and the source check.
- Astra 6, Opus 3: `freeEnds`; 0 of 291 ends jump.
- Astra 7, Opus 6, Opus 7: one table; `saveEdgeMeta` before the check; straight is judged after the raw change; the guard's list.
- Astra 8, Opus 5: the two lists above.
- Opus 4: nothing reads a place, so the order is moot (0 of 14).
- Opus 8 (first): the hint names prerequisites; a straight line stays off, a joined drawing comes back whole. D4672's row is the host's to correct.

## What I ran (the four charts' data; `runs.mjs`, `t1` to `t8`, `mutate.mjs` and their outputs are in the folder)
- One edit on a chart as shipped against today: 975 of 975. Reset: 1,923 of 1,923.
- A far line drawn after a move, a deletion, a prerequisite taken out: 0 of 2,778 changed anything.
- 1,000 single drawn lines and carried ends against today: 973 the same; 22 the design refuses (a straight line that would loop); 5 where today re-reads a line resting on the carried one.
- The same press with events carried first: 600, of which 589 identical, 11 differ only because the line in hand itself stood the other way up, 0 otherwise.
- Random runs of 22 presses, judged by a log (who made each prerequisite, which way each line ran when last in the hand, the judge's own joining): 1,350 runs, 29,032 presses, 899 Resets, 438 saves read back, 0 faults.
- The judge against 12 deliberately broken rules, the stopped plan's among them: all caught, 8 by the random runs, the other 4 by the 31 fixed cases.

## Least sure
1. The exposed line going. Linking it is today's way and also ran clean (`rule-other-links-exposed-line.js`, an earlier state), but adds a prerequisite he took out.
2. The line in hand is read by heights at any end move, a mere change of port after its event was moved included. Reading it only when it loses its head is the alternative.
3. Reset's `his` is the one piece near the stopped designs' ground: six lines on the app's own grouping, read off the chart as it stands, not from history. Astra 3 needs it; the ends-only form is simpler and fails one fixed case.
4. Lines stored by today's app take their flow from stored end points (D56).
5. Presses here are data-level. The handles, the pinch, the Undo list, a save in flight and A5 to A12 were read, not run.

FIND 1 | TODAY | an admin ; Tracker, Edit chart layout, chart 2026 ; IAT-02's window: take out AVI-08 and save: the bar still shows it, and nothing says so | D4676: ruled, not built
HIS TO DECIDE: when a deletion leaves another line standing alone with no prerequisite, does that line go too (recommended, as both readers advise), or is its prerequisite put back as today?

---

## The code as run (`rule.js`)
```js
/* THE DESIGN, as core.js would hold it ([TRK-LINE-LOSES-LINK] step one, the plan's sections 3.1 to 3.5), as it finally stands (chat 654's redesign, 29 Dec 26).
   Read into the model's closure (model2.mjs) beside the app's own functions: it uses the app's SYL, byid, layout, LINES, DERIVED, lineArrow, linePts,
   wouldCycle, ekey, lkey as they stand. Nothing here reads where an event stands, but flowNow, which reads the ONE line in the person's hand, at the press.

   FOR THE BUILD
   - lineFlow(L) keeps its two arrowhead lines; its reading of heights becomes `return L.flow === 'ba' ? { s: 'b', d: 'a' } : { s: 'a', d: 'b' }` (flowOf below).
     lineComponents and lineCoveredPairs stay word for word (they decide which plain arrows are drawn). `facts` below reads the same joining off ANY
     picture's lines and events (the draft, or the picture taken before an edit: no globals are lent), and adds the straight lines and Reset's parts;
     a test holds the two to the same pairs (t8.mjs: 3,360 charts read alike). The build may instead give lineComponents its lines and events as
     arguments and build `facts` on it. deriveLineLinks goes. flowNow is the only function that reads a height, and tidyFlows its only caller.
   - draftSnap / applyDraft / editChart here are the linking part only: the plan's A2, A4 and its section 3.4 keep the rest (a press in the hand ended first,
     textOf, pushStep, markDirty, keepPicks after every edit that stood, no store write). A line's editor returns the id of the line in its hand from `change`:
     finishLine (drawLine), the .lend lift (moveEnd, `before` from its press), arrowClick on a drawn line (turn: the two other states tried in today's order,
     each from `before`, the first that is not refused kept). deleteLine (delLine) calls freeEnds for what rests on the line, then removes it.
   - deleteEvents and saveSylText call forget(ids) while the events are still on the chart; saveEdit stores crew and note outside `change`, as today.
   - applyCharts, where a chart brings a list and no layout: eff = effectiveLayout(stored record, target, events); if (cutToList(eff, events)) store eff.
   - Reset also: an event that needs exactly what the shipped one needs takes the shipped order; a crossing naming an app line is the shipped one. */
const SEP = '\u25b8', ENDS = ['a', 'b'], KEYS = ['__lines', '__derived', '__font', '__edgeMeta', '__merges', '__unmerges'];

/* ---- 3.2 the one stored fact: which way a line with no arrowhead runs ---- */
/* today's reading of the heights: the upper end is the start. Called for the line in hand only. */
function flowNow(L) { const P = linePts(L, 1); return (P.length >= 2 && Math.abs(P[0].y - P[P.length - 1].y) > 4 && P[0].y > P[P.length - 1].y) ? 'ba' : 'ab'; }
/* the same reading off the line's own stored end points: for a line that carries no flow yet (shipped, or stored by the app as it was), once */
function ownFlow(L) { const P = L.pts || []; return (P.length >= 2 && Math.abs(P[0].y - P[P.length - 1].y) > 4 && P[0].y > P[P.length - 1].y) ? 'ba' : 'ab'; }
/* which way a line runs: its arrowhead, or the flow it carries. No place is looked at. (replaces lineFlow's reading of heights) */
function flowOf(L) { const ar = lineArrow(L); return ar === 0 ? 'ab' : ar === 1 ? 'ba' : (L.flow === 'ba' ? 'ba' : 'ab'); }
/* after an edit: a line with no arrowhead carries its flow, a line with one carries none */
function tidyFlows(hand) {
  LINES().forEach(L => {
    if (lineArrow(L) !== 2) { delete L.flow; return; }
    if (L.id === hand) L.flow = flowNow(L);             /* drawn, an end put somewhere, or Arrow turned to none: read as today, this once */
    else if (L.flow !== 'ba') L.flow = 'ab';            /* lost its arrowhead because its end came loose: it ran a to b, and still does */
  });
}

/* ---- what a chart's lines and list say, read off the data alone ---- */
function facts(lines, evs, mine) {      /* mine(L), Reset's alone: is this a line a person drew */
  const on = new Set(evs.map(e => e.id)), list = new Set();
  evs.forEach(e => (e.prereqs || []).forEach(p => list.add(ekey(p, e.id))));
  const idx = new Map(lines.map((L, i) => [L.id, i])), par = lines.map((_, i) => i), rested = new Set();
  const find = a => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  lines.forEach((L, i) => ENDS.forEach(k => { const an = L[k]; if (an && an.t === 'line' && idx.has(an.id)) { par[find(i)] = find(idx.get(an.id)); rested.add(an.id); } }));
  /* Reset's alone: the PARTS of a drawing. The app's lines joined among themselves are one part; each line a person drew is a part of its own. */
  const pp = lines.map((_, i) => i), pfind = a => { while (pp[a] !== a) a = pp[a]; return a; };
  if (mine) lines.forEach((L, i) => { if (!mine(L)) ENDS.forEach(k => { const an = L[k], j = an && an.t === 'line' ? idx.get(an.id) : null; if (j != null && !mine(lines[j])) pp[pfind(i)] = pfind(j); }); });
  const comps = new Map(), straight = new Map(), put = (m, e, x) => { (m.get(e) || m.set(e, new Set()).get(e)).add(x); };
  lines.forEach((L, i) => {
    const f = flowOf(L), S = L[f === 'ab' ? 'a' : 'b'], D = L[f === 'ab' ? 'b' : 'a'], r = find(i);
    const c = comps.get(r) || comps.set(r, { src: new Set(), dst: new Set(), sp: new Map(), dp: new Map() }).get(r);
    const s = S && S.t === 'ball' ? S.id : S && S.t === 'edge' ? S.p : null, d = D && D.t === 'ball' ? D.id : D && D.t === 'edge' ? D.c : null;
    if (s != null && on.has(s)) { c.src.add(s); if (mine) put(c.sp, s, pfind(i)); }     /* a line's start gives its event, or the first event of the arrow it starts on */
    if (d != null && on.has(d)) { c.dst.add(d); if (mine) put(c.dp, d, pfind(i)); }     /* its finish gives its event, or the second event of the arrow it ends on */
    /* a STRAIGHT line: an event at each end, two different events, nothing resting on it */
    if (S && D && S.t === 'ball' && D.t === 'ball' && S.id !== D.id && on.has(S.id) && on.has(D.id) && !rested.has(L.id)) straight.set(L.id, ekey(S.id, D.id));
  });
  /* his: the pairs some reading of which passes a line a person drew: it starts on one, finishes on one, or runs from one part to another, which only his lines join */
  const shown = new Set(), his = new Set(), byHim = i => !!mine && mine(lines[i]);
  comps.forEach(c => c.src.forEach(p => c.dst.forEach(q => { if (p === q) return; shown.add(ekey(p, q));
    if (mine && [...c.sp.get(p)].some(x => [...c.dp.get(q)].some(y => x !== y || byHim(x)))) his.add(ekey(p, q)); })));
  return { shown, straight, list, his };
}
function holds(k) { const [p, c] = k.split(SEP); return !!byid[c] && (byid[c].prereqs || []).includes(p); }
function loops(k) { const [p, c] = k.split(SEP); return wouldCycle(p, c); }
function link(k) { const [p, c] = k.split(SEP); (byid[c].prereqs = byid[c].prereqs || []).push(p); DERIVED().push(k); }
function unlink(k) { const [p, c] = k.split(SEP), d = DERIVED(), i = d.indexOf(k); if (byid[c]) byid[c].prereqs = (byid[c].prereqs || []).filter(x => x !== p); if (i >= 0) d.splice(i, 1); }

/* ---- 3.2 a line edit: what the drawing stopped showing goes, if a line made it; what it began to show comes ---- */
function relink(b) {
  const a = facts(LINES(), SYL), der = DERIVED(), made = [], gone = [];
  b.shown.forEach(k => { if (!a.shown.has(k) && der.includes(k)) { unlink(k); gone.push(k); } });
  a.shown.forEach(k => { if (b.shown.has(k) || holds(k) || loops(k)) return; link(k); made.push(k); });   /* a joined drawing passes over what would loop, as today */
  return { made, gone };
}
/* ---- 3.3 THE ONE CHECK, after every edit: a straight line stands only with its prerequisite ---- */
function dropLine(lay, id) {
  lay.__lines = lay.__lines.filter(L => L.id !== id); const k = lkey(id);
  for (const m of ['__merges', '__unmerges']) if (Array.isArray(lay[m])) lay[m] = lay[m].filter(x => (x + '').split('|').indexOf(k) < 0);
}
function keepStraight(b, r, hand) {
  const a = facts(LINES(), SYL);
  for (const [id, k] of a.straight) {
    if (holds(k)) continue;
    if (id === hand) { if (loops(k)) return k; link(k); r.made.push(k); continue; }   /* the line in hand, drawn on purpose: linked, or the edit is refused */
    if (b.straight.get(id) === k && !b.list.has(k)) continue;                          /* it stood so before this edit (stored by the app as it was): not this edit's to touch */
    dropLine(layout, id); r.dropped.push(id);                                          /* its prerequisite was taken out, or what joined it went: the line goes */
  }
  return null;
}

/* ---- 3.4 the one way a chart edit happens (the linking part of it) ---- */
const LINE_KINDS = new Set(['drawLine', 'delLine', 'moveEnd', 'turn']);
function draftSnap() { saveEdgeMeta(); return JSON.stringify([SYL, layout]); }
function applyDraft(s) { const [a, y] = JSON.parse(s); SYL = a; byid = {}; SYL.forEach(e => byid[e.id] = e); layout = y; loadEdgeMeta(); }
function editChart(kind, change, before) {
  before = before || draftSnap();
  const [s0, l0] = JSON.parse(before), b = facts(l0.__lines || [], s0);
  const hand = change();                               /* the raw edit; a line's editor returns the id of the line in its hand */
  tidyFlows(hand);
  const r = LINE_KINDS.has(kind) ? relink(b) : { made: [], gone: [] }; r.dropped = [];
  saveEdgeMeta();                                      /* the record is whole before the check reads and cuts it */
  const loop = keepStraight(b, r, hand);
  if (loop) { applyDraft(before); return { ok: false, loop }; }
  loadEdgeMeta();
  layout.__derived = DERIVED().filter(holds);
  if (draftSnap() === before) return { ok: true, same: true, ...r };
  return { ok: true, ...r };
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
  const have = new Set(); evs.forEach(e => (e.prereqs || []).forEach(p => have.add(ekey(p, e.id))));
  out.__derived = out.__derived.filter(k => have.has(k));
  out.__lines.forEach(L => { if (lineArrow(L) !== 2) delete L.flow; else if (L.flow !== 'ab' && L.flow !== 'ba') L.flow = ownFlow(L); });
  return out;
}
/* an import that brings a chart's list and no layout: the layout kept is cut to the list. True when it cut something. */
function cutToList(lay, evs) {
  const f = facts(lay.__lines, evs); let cut = false;
  for (const [id, k] of f.straight) if (!f.list.has(k)) { dropLine(lay, id); cut = true; }
  return cut;
}

/* ---- 3.5 Reset layout (D4672), one edit ---- */
function resetChart(base) {
  let off = [];
  const r = editChart('reset', () => {
    const der = DERIVED();
    if (!base) { layout.__lines = []; der.length = 0; }
    else {
      const ship = effectiveLayout({}, base, []).__lines, ids = new Set(ship.map(L => L.id));
      ship.forEach(L => ENDS.forEach(k => { const an = L[k]; if (an && ((an.t === 'ball' && !byid[an.id]) || (an.t === 'edge' && (!byid[an.p] || !byid[an.c])))) L[k] = null; }));
      const all = LINES(), show = ls => facts(ls, SYL).shown;
      const sApp = show(all.filter(L => ids.has(L.id))), sHis = facts(all, SYL, L => !ids.has(L.id)).his, fTo = facts(ship, SYL), sTo = fTo.shown;
      /* an app line he had turned or re-ended gives back what its change made: what the app's lines show by themselves and did not as shipped.
         Not what starts or finishes on a line of his: that is his line's, and stays */
      for (const k of [...der]) if (sApp.has(k) && !sTo.has(k) && !sHis.has(k)) unlink(k);
      /* every prerequisite the app's own lines stand for comes back, unless it would loop with one of his */
      sTo.forEach(k => { if (holds(k)) return; if (loops(k)) { off.push(k); return; } link(k); });
      /* a straight app line whose prerequisite could not come back stays off with it */
      layout.__lines = ship.filter(L => !(fTo.straight.has(L.id) && !holds(fTo.straight.get(L.id))));
      /* what his own lines made stays, a plain arrow, and is no line's to take */
      layout.__derived = DERIVED().filter(k => sTo.has(k));
    }
    for (const k of Object.keys(layout)) if (KEYS.indexOf(k) < 0) delete layout[k];                      /* places go */
    layout.__font = structuredClone((base && DEFAULT_LAYOUTS[base].__font) || {});                       /* letter sizes are the chart's own */
    const here = new Set(LINES().map(L => lkey(L.id))), okk = mk => (mk + '').split('|').every(x => !isLineKey(x) || here.has(x));
    merges = new Set([...merges].filter(okk)); unmerges = new Set([...unmerges].filter(okk));           /* crossings of a line that went go with it */
  });
  return { ...r, off };
}
```
