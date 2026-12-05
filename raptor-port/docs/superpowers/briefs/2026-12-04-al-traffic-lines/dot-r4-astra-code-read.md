I read an exported copy of the commit **‘Chat 287: his D3336 (card K) recorded and built’.**

This was a read-only code review. I did not seek the removed notes elsewhere, change any file, commit, or push.

**Result: no must-fix finding; one should-fix finding concerning very long lists.** The specified card K case and the neighbouring matching cases passed. I found no incorrect choice of unchanged lines in the independent comparisons.

**Finding 1 — should-fix: a long unchanged tail can make the Traffic calculation crash.**

The new recursive calculation can exhaust the JavaScript call stack even when no line’s words need comparing.

Concrete setup and action through the app’s controls:

1. On Edit Schedule, use Traffic → Add row to make two identical TANKER lines followed by a long list of distinct lines.
2. Publish the Original.
3. Remove either TANKER.
4. The expected result is the remaining TANKER, one waiting removal dot immediately after it, and the unchanged tail.

I reproduced the calculation with **2,000 unchanged lines below the pair**. It threw a stack-overflow exception instead of returning the rows. The previous algorithm completed the same case with the expected result. The failure also occurred with tails of 3,000 and 4,000 lines.

The production window calls this calculation before updating its contents, so the exception prevents that update. **I did not reproduce the resulting screen appearance in a browser.** This is an extreme list size; the already-filed problem of long lists hiding Add row is separate. Neither the changed calculation nor the Add row handler imposes a row limit.

Cause: [trafficmarks.ts](/C:/x287k/raptor-port/src/engine/trafficmarks.ts:76), `lcsPairs` → `worth`. A tie between keeping the first or second identical line starts recursive evaluation. That evaluation follows the entire unchanged tail. Memoisation avoids calculating a completed cell twice, but does not bound the depth of the first traversal.

Exact fix instructions:

1. Keep the existing primary score table, permitted moves, move preference, and per-step likeness cache.
2. Replace `worth`’s recursive calls with an explicit work stack.
3. Each work item should contain its old index, new index, and whether its children have been evaluated.
4. For an unevaluated cell, schedule its completion followed by its uncached successor cells.
5. On completion, store the maximum of each permitted move’s edit likeness plus its successor’s cached value. Boundary cells contribute zero.
6. Continue requesting this calculation only when the main walk encounters competing moves. Preserve the existing tolerance and preference for ties.
7. Add the regression below, retain the no-unnecessary-likeness assertions, and rerun the affected engine and Traffic-window tests.

An iterative replacement tested **only in memory** completed the reproduced case with the expected result.

Suggested failing test, for the host to place outside the app’s source:

```ts
import { expect, it } from 'vitest'
import { trStep, trCounts } from 'C:/x287k/raptor-port/src/engine/trafficmarks'

it('removing one twin before a long unchanged tail does not overflow', () => {
  const tail = Array.from({ length: 4000 }, (_, i) => `ROW ${i}`)
  const before = ['TANKER', 'TANKER', ...tail]
    .map(text => ({ text, seq: null }))

  trCounts.alike = 0

  const result = trStep(before, ['TANKER', ...tail], 1)

  expect(result).toEqual([
    { text: 'TANKER', seq: null },
    { gone: true, seq: 1 },
    ...tail.map(text => ({ text, seq: null })),
  ])
  expect(trCounts.alike).toBe(0)
})
```

Your instruction to change no file took precedence over the brief’s scratch-file request. I ran the reproduction from standard input and supplied the test here.

**Coverage of the production routes**

These are code-trace results, not claims of a browser walk. I started with the specialised historical and saved-plan faces.

| Object or surface | Required sign and working gesture | Review result |
|---|---|---|
| Edit Schedule looking back at an amendment | Traffic opens that version’s read-only list; that amendment’s changes appear newest | Version and wave identity reach the shared calculation |
| Original and saved-plan previews | Traffic opens the selected list without amendment marks | Explicit exclusions present |
| View-only Sched, issued face | Members and admins read issued traffic, without waiting edits | Selected version reaches the same window |
| View-only Sched, working draft | Read-only list includes waiting marks | Live comparison reaches the same calculation |
| Edit Schedule, live published day | Typing, removing and adding update line marks and removal dots | All three handlers commit through the existing edit route |
| Working Scheduler Board | Traffic opens the editable shared window | Existing delegated opener reaches it |
| Historical/read-only board | Marked Traffic word where applicable; no opening button | Deliberate exclusion, consistent with the ruling |
| Standalone lines and board OIL view | No new Traffic-window door | Deliberate exclusions remain |
| Draft day and empty traffic list | No amendment marks on a draft; published removals retain dots and the empty-list sentence | Guards and rendering branches present |
| Open window during Undo, Redo or wave movement | Recalculate against the right wave; close when its wave or displayed version disappears | Identity tracking and closure checks present |
| Typing boxes versus read-only rows | Same calculated order; typing boxes retain their nodes during mark updates | Both renderers consume the same result |
| Publication, restored/copied lists and later amendments | Derive marks from versioned lists; save no new line identities | No new writer or stored field introduced |

The window’s close routes commit the active typing box before closing. Its overlay leaves Undo and Redo available. Members receive the read-only rendering; this change adds no role-dependent branch. I found no missing call site for the new matching rule.

The Traffic button and pending-change list remain whole-list consumers. They do not independently calculate which identical line survived.

**Ranked failure scenarios checked**

| Rank | Setup and action | Expected result; observation that would disprove it | Evidence |
|---|---|---|---|
| 1 | Open AL1 after later amendments exist | AL1’s own list and marks; later words or waiting marks would disprove correctness | Code trace and isolated version-boundary check passed |
| 2 | Remove HELO and retime the first of two identical TANKERs before issuing | Dot above the TANKERs; a dot at the foot would fail | Existing test passed |
| 3 | Repeat with twins separated by an earlier amendment’s dot | Earlier dot retains its amendment and position; loss or reassignment would fail | Additional in-memory case passed |
| 4 | Put twins above the removed line; then try three twins | Removal dot follows the chosen matching consistently; wrong gap would fail | Additional cases passed |
| 5 | Use repeated Add row words, swap two lines, or remove one twin alone | Preserve the ruled conventions; extra removal or changed surviving attribution would fail | Existing tests and additional attribution case passed |
| 6 | Remove one twin before thousands of unchanged lines | Calculation completes and returns one dot after the survivor | **Failed: Finding 1** |

**Checks performed and explicit negatives**

- Executed all **43 existing engine tests** in memory, including the **3,000-amendment break test**: all passed. This used Node’s TypeScript stripping and an assertion adapter, **not the Vitest runner**.
- Independently enumerated **116,281 before/after list pairs**, including empty strings and duplicates. For each, compared all possible unchanged-line lineups and the best ordered pairing within their gaps. **No mismatch** in unchanged-line count, edit cost, or best likeness.
- Checked the claim that equal primary scores imply equal numbers of edited lines. It held in the enumeration and follows from the score formula: with fixed list lengths, the score determines both the kept-line count and edit count.
- Checked whether a permitted move could abandon the best primary score. **Found nothing:** each move is admitted only when it preserves that cell’s score.
- Checked whether the lineup choice and subsequent stretch pairing optimise conflicting results. **Found no mismatch** in the independent enumeration.
- Checked floating-point ties in the comparison cases and inspected the tolerance at selection points. **Found no demonstrated tie regression.**
- Checked the single-lineup cases and equal-sized changed stretches. **No unnecessary likeness calculation** in those tests.
- Checked cache reuse and separation between steps. The card K case calculated two distinct likenesses once each; repeating the step recalculated them. **No stale cross-step cache.**
- Checked three twins, twins above the removal, twins across an earlier dot, and identical twins carrying different amendment marks. **All additional cases passed.**
- Four isolated version-boundary checks passed: earlier amendment, Original, saved plan, and a later live amendment. Publication dependencies were stubbed; these were not end-to-end tests.
- Working tree remained unchanged.

The added break-test counter proves the new tie-break is exercised. It does **not** itself prove correct dot placement; the explicit examples and independent comparison supply that evidence.

**Limitations:** no browser walkthrough, screenshots, UI-suite execution, typecheck, or full gate run. The export has no installed project dependencies. This report completes the requested code read, not the overall FULL bug check or release approval.

Rulings: none this session.

**Tidiness note — filed here, nothing changed**

- **Duplication:** the move-worth expression appears in both `worth` and the main walk. One local helper could keep their calculation aligned.
- **Names and comments:** “costs nothing extra” overstates the optimisation; it avoids extra likeness calculations, but still allocates and examines moves.
- **Complexity:** recursive evaluation is unnecessary for this acyclic calculation and causes Finding 1. An explicit work stack preserves the lazy evaluation without the call-stack limit.