read an exported copy of commit d8b92b327.

No must-fix correctness defect confirmed. I found two **should-fix** issues: unnecessary matching work during redraws, and a stress test that barely exercises the new behaviour.

The export contains only its “copy” commit, so I reviewed the named source directly rather than a historical diff. I did not open the removed reports or handoff. No files were changed.

**1. Should-fix — redraws calculate likeness even when no alternative pairing exists**

Cause: [trafficmarks.ts](/C:/x287/raptor-port/src/engine/trafficmarks.ts:167), `trStep`, `likePairs`, and `pairsScore`.

When a stretch contains equal numbers of old and new lines, preserving order and pairing every line permits exactly one pairing. Nevertheless, the code calculates likeness for every old/new combination, then calculates some scores again.

Concrete reproduction through the controls:

1. Add a traffic line containing a long booking note and publish the day.
2. Change its final character, leave the box, and publish the amendment.
3. Reopen Traffic.

The list should display its single changed line without an expensive search for alternative pairings. The current calculation performs three full character comparisons even for this one-pair case. A 10,000-character line took about **0.93 seconds** in the isolated production engine.

For the brief’s long-list case, 100 ordinary-length lines retimed through ten amendments took **0.99–1.02 seconds per unchanged redraw**. One equal-sized 100-line stretch made **10,200 likeness calls**. These are engine measurements, not browser timings; the visible pause follows from `AirPop` calling this work synchronously on redraw.

Exact fix:

1. After constructing `inOrder`, use it directly when either side is empty or `olds.length === news.length`.
2. Run likeness selection only for nonempty, unequal-sized stretches.
3. Preserve the existing tie preference and dot-filling rules.
4. For remaining ambiguous stretches, calculate each pair’s likeness once and reuse it during scoring and traceback.

Failing regression reproduced in memory: instrument `alike` with a counter, then run:

```ts
trStep(
  [{ text: 'TANKER 1100H', seq: null }],
  ['TANKER 1130H'],
  1,
)
assert.equal(likenessCalls, 0)
```

Current result: **3**, so the assertion fails. Keep output assertions alongside this work-count check; do not introduce a machine-dependent timing gate.

**2. Should-fix — the “3,000 amendments” test never selects the new matching path**

Cause: [trafficmarks.test.ts](/C:/x287/raptor-port/src/engine/trafficmarks.test.ts:168), the random-history test.

Its generator multiplies large integers using ordinary JavaScript numbers, losing integer precision, then uses the damaged low bits for its choices.

I replayed the exact test and recorded:

| Observation | Actual result |
|---|---:|
| Steps ending with any traffic | 22 of 3,000 |
| Different resulting lists | Only `[]` and `['TANKER 1100H']` |
| Largest resulting list | One line |
| Steps selecting the new likeness layout | Zero |

This is a verification defect, not evidence that the app currently misplaces a dot. It leaves precisely the brief’s difficult histories substantially unchecked: an earlier dot alongside changed lines, added lines before or after a chosen pairing, and multiple competing pairings.

Exact fix:

1. Replace the generator with a deterministic generator using explicit integer operations, such as xorshift32.
2. Add assertions that the generated histories actually contain multi-line results and varied words.
3. Add explicit expected-output tests for both added-and-changed cases with an earlier dot:
   - `[A, dot(AL1), C, D] → [A, C2, Y, D]`: retain the dot before `C2`.
   - `[A, dot(AL1), C, D] → [A, X, C2, D]`: `X` fills the dot’s place.
4. Retain the existing order and removal assertions.

Failing coverage assertions reproduced against the existing loop:

```ts
// Capture these from every generated `next` list.
assert(maxResultingLength >= 2)
assert(distinctResultingWords.size >= 3)
```

Current results are **1** and **1**. Both assertions fail.

The session permits no filesystem writes, so these reproductions ran entirely in memory; no scratch test files were saved.

**Coverage and ranked failure scenarios**

I started with the specialised version surfaces, then traced the shared window and its writers.

| Priority and surface | Setup, action, expected result, and failure signal |
|---|---|
| 1. Edit Schedule, earlier amendment | Publish a removal and retiming, make later changes, then open the earlier version’s Traffic. Only that version’s words and marks should appear; later words or waiting marks would fail. |
| 2. Saved plan and Original | Open Traffic from each. Neither should carry amendment marks or removal dots; any such mark would fail. |
| 3. Scheduler Board | On its working day, Traffic opens the shared editable window. On a look back, the marked word remains noninteractive as ruled; an editable historical window would fail. |
| 4. View-only Sched | Compare the issued face with “Working draft.” Both use the read list; only the working copy includes waiting changes. Typing controls or unpublished words on the issued face would fail. |
| 5. Edit Schedule, mixed changes | Remove HELO and retime TANKER before publishing. The dot stays above TANKER. Repeat with an earlier dot and added lines; reordered text, duplicated lines, or lost marks would fail. |
| 6. All lines removed | Remove every line, then publish and reopen. Dots remain above the empty sentence. An empty or half-typed **existing row** must prevent the all-removed alignment rule from matching. |
| 7. Undo, restoration and wave movement | Undo/Redo with Traffic open; reorder waves; remove and restore a wave through versions. The window follows the wave’s identity and its displayed version. Another wave’s marks or phantom removals would fail. |

The production route inventory found two Traffic-button builders—week and board—feeding the same opening handler and `AirPop`. Its two renderers are the typing list and read list; both use the same dot builder.

The direct writers are typing/blur, Add row and Remove row. Closing commits the focused input first. Undo/Redo, publishing, loading versions/plans and moving waves supply changes through the existing schedule machinery. Marks are derived from snapshots rather than newly stored. The existing change list and history consumers continue to read traffic data, not the dot’s removed `title`.

**Checks and explicit negatives**

- All **34 existing engine tests** passed through an in-memory Node assertion harness.
- All **7 stylesheet-text tests** passed through the same approach.
- **100,000 independently generated history steps** preserved the exact resulting line order, did not mutate their inputs, and did not manufacture or reorder carried dots. The new likeness layout was selected **4,982 times**, including **2,984** stretches containing earlier dots.
- **13 controlled snapshot-reader checks** passed, covering historical versions, waiting changes, saved plans, reordered waves, restored waves and empty lists.
- I checked the pinned swap, duplicate-line, placeholder, replacement and restored-original-word cases and found no regression.
- I checked the new empty-list selectors and found no route by which an existing blank row qualifies as “all removed.”
- I found no production consumer that needs the removed dot title.
- I found no missing Traffic-window call site.

Dependencies are absent from this export. I did **not** run Vitest, mount the app, or verify browser geometry, focus behaviour or phone interaction. The supplied window tests were read, not executed. This is a code review, not a completed browser walk.

Rulings: no new rulings. Reviewed D3279, D3283–D3285 and D3332–D3335.

Tidiness, filed rather than fixed:

- **Is anything duplicated that one helper should hold?** Yes: likeness values are recalculated during matrix construction, traceback and baseline scoring.
- **Is any name or comment misleading?** The random-history test’s description overstates its exercised variety; its coverage should be asserted.
- **Is anything more complicated than its job needs?** Yes: likeness search runs even where the ordered pairing is uniquely determined.