# Fix log — the unit-test findings (chat A279's fixer, 5 Dec 26)

Scratch copy: `D:/raptor-work/a279/s5/raptor-port` (export of 3d1f61330). Breaks applied by
`scratchpad/u/brk.mjs` from the spec files in `scratchpad/u/*.json`, each run by `scratchpad/u/run-break.sh`, which
restores the app file from `../base2.tar` and checks it matches the export (`tar -d`) — "restored" printed each time.

## Opus F1 — the "one gesture, several formations" case passes for the wrong reason

**Reproduced: yes.** Break `f1.json` (mission-role-offer.ts `if(changedIdentities===1&&changed.length===1){` →
`if(changed.length>=1){`), `npx vitest run src/ui/mission-role-offer.test.tsx -t "one gesture that leaves several"` →
`1 passed | 32 skipped`. Restored.

**(a) Every gesture that can leave two or more formations needing an answer at once** (read from the app's code):
- a wave template (`[data-wmtpl]`, board.ts `addWaveFromTpl`) — unwatched;
- a day template (`[data-daytplpick]`, board.ts `pickDayTpl`) — unwatched;
- a plan switch (`[data-plansel]` in the plans selector, and the banner's "Switch to this plan" `[data-draftgo]`,
  both `switchDraft`/`draftSelect`) — unwatched;
- an Undo / a Redo (`#undoBtn` / `#redoBtn`) — unwatched (the app never asks after either);
- another person's change (a remote commit) — no click at all;
- "Load onto working copy" of an issued version (`button[data-restore]`) — unwatched; it can bring back several
  conditional formations at once. NOT cased (see "left open").
- No paste of formations exists (the only "paste" code is text-box handling). Moving week / day / version is a view
  change, not a change of any formation's wording.

**Can a watched gesture change two formations' wording at once? No.** The watcher (`structural`, mission-role-offer.ts)
looks only at `[data-ldel]`, `[data-lac]`, `[data-gline]`, `[data-wmkind]` (board.ts 1033–1064, 1648–1674):
`✕` removes one aircraft of one formation (or that formation with it); `+` adds a blank aircraft (`rmks:''`) to one
formation; `+ Line` adds one blank formation (`msn:''`, no cue — never conditional); `+ Wave` adds either one blank
formation (plain) or a standby wave whose lines are standalone — `formation()` in state/mission-roles.ts skips
standalone waves, so none of them is ever a role target. A formation's wording (`missionContext`) reads only its own
Mission and Remarks. So at most ONE changed formation can need an answer after a watched click: `changed.length` is 0
or 1, and the guard's "several changed: ask none" branch cannot be reached.
**The guard cannot be reached by any gesture today; the rule is held route by route.**
Supporting run: break `wmtpl.json` ALONE (the watcher also watches `[data-wmtpl],[data-daytplpick],[data-plansel]`,
guard kept) → the wave-template, day-template and plan-switch cases all PASS (3 passed): were those routes watched, the
guard as written would hold them too.

**(b) Re-titled** (assertions kept, a comment above it says why the rule is held route by route):
- old: `D523 D529 D598 — one gesture that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role`
- new: `D523 D529 D598 — adding a wave from a wave template that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role`

**(c) Cases added** (src/ui/mission-role-offer.test.tsx, end of the marker block; each makes its set-up's direct writes,
clears any question with `resetMissionRoleOffer()` — a no-op on the app as it is — and asserts "set-up: no question is
open before the gesture" before the one gesture, so a question seen after it can only come from the gesture):
1. `D523 D529 D598 — applying a day template that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` (Monday's own Templates picker in the edit week, `[data-daytplopen="0"]` → `[data-daytplpick]`)
2. `D523 D529 D598 — switching to a saved plan that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` (Board plans selector, `+ Alt Plan`, then `[data-plansel]`)
3. `D523 D529 D598 — an Undo that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` (Undo of a plan switch)
4. `D523 D529 D598 — a Redo that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` (Redo of an undone plan switch)
5. `D523 D529 D598 — another person’s change that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role` (one remote commit writing a DS cue into two formations' Remarks)
Each asserts: set-up — both formations need an answer after the gesture (`[true,true]`); NAMED — no
`.mission-role-question`; then each formation's Remarks offers exactly `Mission role for <cs> · Choose mission role`.

**Proof.** All six pass on the untouched app (`-t "D523 D529 D598"` → 6 passed).
- Break `askall.json` (the app asks for EVERY formation whose wording changes into needing an answer, by any route —
  a watcher on every redraw in mission-role-offer.ts): all six FAIL, each at its named assertion ("…: no question opens
  by itself", lines 279, 319, 343, 358, 374, 389). Restored.
- Break `wmtpl.json` + `f1.json` (the template / plan routes watched AND the guard dropped — the reader's own break made
  reachable): the wave-template, day-template and plan-switch cases FAIL at their named assertions ("got 1"). Restored.
- The reader's own break alone (`f1.json`) leaves every one of these green — correctly: under it no gesture they make is
  watched, so that break does not make any of these routes ask (it does not falsify their claims).

## Opus F13 — "pressed again" described a single press

**Reproduced: yes** (read): the case set tracking On in code and pressed once.
**Fixed by making the case do what the title says** (title unchanged): tracking starts Off; the first press → On (set-up
assertions: `missionTracking()` true, stored `{trackBlueRedSorties:true}`); the second press → Off (named assertions
unchanged: "tracking reads Off", "the stored setting is Off").
**Proof.** Passes untouched. Break `f13a.json` (LogicPage.tsx `setMissionTracking(m.checked)` → `setMissionTracking(true)`:
the switch can only turn tracking On) → FAILS at "tracking reads Off" (line 193). Break `f13b.json` (→ `false`) fails at
the set-up's first-press assertion, as expected. Restored both times.

## Opus F12 / Astra 9 — in mission-role-offer.test.tsx

`D529 — another person’s change that leaves the formation needing an answer never asks by itself` acted as the demo
person `hawk`. Now the case adds its own person (`xother`, callsign Xother) to the roster for the remote commit and
removes it in `finally`. Title unchanged. (The new several-formations remote case uses the same fixture.)
Left: `D513 — pressing the real Show all button…` takes the first 13 non-special people of the demo roster; it needs only
that there be 13 and asserts counts, not names — left, listed.

## Opus F5 — "the formation is unanswered again" was asserted on the answer store

**Reproduced: yes.** Break `f5.json` (state/mission-roles.ts `roleReader()`: when no record matches, fall back to the same
formation and day's old answer with its wording swapped for the asked one — Insights keeps counting Red) on the ORIGINAL
case → it stayed green (checked as part of the first run below: under the break the repaired case reaches and fails only
at its new Insights assertion, i.e. every older assertion, the store one included, still passes under it).
**Fixed** (src/ui/mission-role-interim-fixes.test.tsx, title unchanged): the formation's front seat is the case's own man
(`xfly`, added to the roster, removed in `finally`), who flies nothing else, so his figures are exact. Added: set-up
"Insights counts his sortie Red" (`{blue:0,red:1,unresolved:0}`) after Red; after the Mission becomes BFM the NAMED
assertion `computeInsights()` → his roleMix `{blue:0,red:0,unresolved:1}`; then the question the Mission edit opened is
put off (Later), the caret goes back into the Remarks box, and it must offer exactly "Choose mission role" (not Change).
The store assertion is kept, now labelled as set-up.
**Proof.** Passes untouched (1 passed). Break `f5.json` → FAILS at "a new mission: Insights counts his sortie unanswered
again, no longer Red" (got red 1). Break `f5b.json` (mission-role-offer.ts: the Remarks button always reads "Change") →
FAILS at "a new mission: its Remarks offers Choose mission role again, not Change". Restored both times.

## Opus F11 — two cases hold their claim on the computation while the title speaks of the window

- `src/ui/insights-published.test.tsx`, D478 case (title unchanged): its harness already has `insightsHTML()` — the
  builder the Insights window prints. Added: the drawn window captured after publishing, and `insightsHTML()` asserted
  identical with the Board open and on Inputs and on Logic (beside the figures assertions, which are kept).
  **Reproduced** with a renderer break (`f11a.json` + `f11b.json`: the Sorties tile drawn one higher with the Board open or
  on Inputs / Logic, the figures untouched) — the ORIGINAL case PASSED under it. The repaired case FAILS at "with the
  Scheduler Board open on the day: the drawn window has not moved"; with the Board clause removed from the break
  (`f11c.json`) it FAILS at "on inputs: the drawn window has not moved". Restored.
- `src/engine/insights-mission-mix.test.ts`, D521 case: this file's harness draws no window (engine-only, no DOM), so
  re-titled to say what it holds. old → new:
  `D521 — tracking On against Off changes nothing in Insights but the split: the same figures, the same flyers in the same order`
  → `D521 — tracking On against Off changes nothing in the figures Insights computes but the split: the same figures, the same flyers in the same order`
  Its guard `on.flyers.length > 12` leans on the demo week having more than 12 flyers (by design: "the demo week"); left,
  listed under F12.

## Astra 5 — the hand-ticked standby case could count the wrong person

**Reproduced: yes.** Break `a5.json` (engine/waves.ts `return saTyped(f)||!!(a&&a.fly);` → `!!(a&&!a.fly)`): the totals
stay `[1, 1]` (the run below shows the case got past the totals to the new assertion).
**Fixed** (src/engine/rulesfirst-2-standby.test.ts, title unchanged): totals kept (now labelled set-up); NAMED assertion
added: `I.flyers.map(p=>[p.id,p.n])` equals `[['stiff', 1]]` — the ticked row's man, once; the unticked MAIN's man absent.
**Proof.** File passes whole. Under `a5.json` → FAILS at the new assertion (`[['bane',1]]` against `[['stiff',1]]`). Restored.
(The case still names demo ids `bane` / `stiff`, as every case in that file does; they are ids, not callsigns or
ranking — left.)

## Astra 4 — the mixed-bar case proves markup, not the split

**Reproduced: yes.** Astra's break `a4css.json` (21-insights.css `.mix-red{…;display:none}`) on the ORIGINAL case → PASSED.
Also on the original: `a4w.json` (insights-html.ts: the blue part drawn the red share and the red part the blue share)
→ PASSED (an even half-and-half cannot tell the shares apart).
**What a unit test can and cannot hold here.** jsdom loads no stylesheet and lays nothing out: a unit case can hold the
parts' markup, their ORDER, their inline width shares, and which count sits beside which colour; it cannot hold that the
parts are VISIBLE (a stylesheet hiding a part, giving it no colour or no height). That needs a browser case — Astra 4's
fix steps 2–4 (an unequal split, the fixture man's row, `toBeVisible`, background colours, non-zero rectangles, measured
proportions) — which is e2e work, not mine; named here for the host.
**Tightened** (src/ui/insights-mix.test.tsx, title unchanged: `D512 D523 — a mixed bar draws both a blue part and a red part, each its share of his sorties, each count shown`):
the fixture is now UNEQUAL — two ACM (blue) and one RED; set-up: the bar's parts are `['mix-blue','mix-red']` in that
order; the blue part's inline width ≈ 66.667% and the red ≈ 33.333% (was "50%" each); the two count assertions kept
(now '2' and '1'); added: the numbers beside the bar in order `[['mix-count-blue','2'],['mix-count-red','1'],['v','3']]`.
**Proof.** Whole file 11 passed. `a4w.json` → FAILS at "the blue part is drawn, two thirds of his bar" (33.3 vs 66.7).
`a4c.json` (the counts printed red first) → FAILS at "each count shown beside its own colour, then his total".
`a4css.json` → still PASSES, as it must (the browser's part, above). Restored each time.
The later case `D523 D526 D530 — once his only unanswered role is chosen…` has the same jsdom limit for "drawn"; its
claim is the split appearing at once (markup + counts + engine figures) — left, same note.

## Opus F12 / Astra 9 — cases leaning on the demo roster's names, ranking or counts

**Reproduced: yes** for insights-mix: Astra's harmless rename `a9.json` (people.ts `bane` → `Ranger II`) on the ORIGINAL
file → both D513 cases FAILED (names). On the repaired file → all D513 cases PASS under it.
Changed:
- `src/ui/insights-mix.test.tsx` `D513 — the flying list is ordered most sorties first, a tie by callsign` (title
  unchanged): the case sets its own callsigns (Zulu 3, Echo 2, Bravo 2, Yankee 1; the tie written Echo first, so a list
  kept in the order written would fail); asserts `['Zulu','Bravo','Echo','Yankee']`. Proof: `d513s.json` (insights.ts
  tie-break by callsign multiplied by 0 — the order written kept) → FAILS at "the tie at 2 ordered by callsign, Bravo
  before Echo". Restored.
- `src/ui/insights-mix.test.tsx` `D513 — a rostered man with no sortie is not in the flying list` (title unchanged): own
  callsigns (Charlie, Alpha, Bravo fly; Delta rostered, no sortie); asserts `['Alpha','Bravo','Charlie']`. Proof:
  `d513r.json` (insights.ts lists every rostered man, sortie or not) → FAILS at "only the three who fly are listed; Delta…".
  Restored.
- `src/state/msq-b5-role-undo.test.ts` `D521 D522 — blue/red tracking is each squadron\'s own: …` (title unchanged): the
  guard `off149.flyers[0]?.id === 'fal9'` is replaced by `UNIT === 'u149'` (the squadron in view by its id, as Astra
  asks), "149's week in view has flyers", and "the week in view is not 142's" (not `[['bane',2]]`, the case's own 142
  week). A controlled 149 week was TRIED and could not be set cheaply: a week written with 149 in view did not show in
  149's Insights (it still listed fal9, kes9, …) — so 149's seeded week stays, without any name leaned on. Added: "149
  turned On: every one of its flyers is counted blue/red" (none without a split), beside the kept `flyers[0]` one.
  Proof: `msq.json` (insights.ts: with more than one flyer, the last one listed in the count gets no blue/red figures)
  → FAILS at "149 turned On: every one of its flyers is counted blue/red". Restored. Astra 9's dependence for this case
  NOT reproduced by a break (only by reading the literal `'fal9'`).
- `src/ui/mission-role-offer.test.tsx` `hawk` → the case's own `xother` (above, under F13's section).
Left (listed):
- `src/ui/mission-role-offer.test.tsx` `D513 — pressing the real Show all button…`: needs 13 non-special people on the
  demo roster; counts only.
- `src/engine/insights-mission-mix.test.ts` D521: guard `on.flyers.length > 12` on the demo week (the case is about the
  demo week by design).
- `src/ui/insights-mix.test.tsx` `D513 — with 13 flying…` / `…tracking Off…` / `D517`: take the first N of the roster
  (ids only, counts asserted) — no names leaned on.
- `e2e/insights.spec.ts` (Monday's wave 1 has two formations) — not mine (e2e).

## Closing checks
Each touched file run whole, once, after its last edit: mission-role-offer 38 passed · mission-role-interim-fixes 27
passed · insights-mission-mix + insights-published + rulesfirst-2-standby 35 passed (3 files) · insights-mix 11 passed ·
msq-b5-role-undo 2 passed.
`tar -df ../base2.tar` lists only the seven test files changed — no app file differs from the export.
