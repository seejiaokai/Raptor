# The blind Opus read — report (5 Dec 26)

Read an exported copy of `28f6d6536` (the branch's handoff block, the round's sheet, briefs and walk scripts taken out), blind to the walk and to Astra's read.

# Blind Opus read — D3315, Admin → Users: a change of the squadron in view clears the ticks and the search

Copy read: `D:/wt/a278-read` (commit 28f6d6536 exported). No handoff block was pasted into this chat; no other reader's report was opened.
Proof tests: `D:/wt/a278-check/opus-proofs/proof-1.test.tsx`, `proof-2.test.tsx`, `proof-3.test.tsx` (also in the copy's `raptor-port/src/ui/`).

**Result: no fault in the app's behaviour found. One low finding: four places still say the old rule.** The new test file passes (7 of 7); proofs 1 and 2 (5 cases, real controls and every committed frame) pass; proof 3 fails as expected (4 of 4).

## Finding 1 (low — records): four places still say "a pick keeps the ticks and the search"

1. **Failure.** A builder or reader opening the behaviour register for Admin → Users reads: "The ticks and the search stay across a pick of another squadron. Pinned by `ui/msq-users-filter.test.tsx`". That is the rule D3315 replaced, and the test it names now pins the opposite. Two code comments and one test header say the same. A later change that "restores" the documented behaviour would undo D3315 without breaking any statement in the register. This breaks D201 step 1 (record-decisions.md): a ruling that overwrites another fixes the documents, code comments and test notes that still state it. D3315's full row names the area page as its home; the register is not updated.
2. **Cause.**
   - `raptor-port/docs/ui-contracts.md:7395-7396`: "The ticks and the search stay across a pick of another squadron. Pinned by `ui/msq-users-filter.test.tsx`."
   - `raptor-port/src/ui/UsersPanel.tsx:1482-1483`: "(THE FILTER'S TICKS — … his D2654 E8: Seat, CAT, Role and the search stay across a pick, as they did)"
   - `raptor-port/src/ui/UsersPanel.tsx:1414-1415`: "(the brief's decision 12 — the ordinary pick keeps them)"
   - `raptor-port/src/ui/msq-s2-u3-edit.test.tsx:15-16`: "the ordinary pick keeps them (msq-users-filter (j))."
   (The area page's line 84 still ends "to build [D3315]". That is probably the closing records' job and is not counted here.)
3. **Proof test** (ran it: 4 failed of 4, each matched the stale phrase):
```tsx
// @vitest-environment node
/* PROOF 3 (blind Opus read of D3315) — the change left four places still saying the rule it replaced: that a pick keeps
   Admin → Users' ticks and search (D201 step 1). */
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const read = (p: string) => readFileSync(resolve(__dirname, '..', '..', p), 'utf8')

describe('proof 3 — nothing still says a pick keeps the ticks and the search (his D3315 over D2654\'s builder choice)', () => {
  it('the behaviour register, docs/ui-contracts.md', () => {
    expect(read('docs/ui-contracts.md')).not.toMatch(/The ticks and the\s+search stay across a pick of another squadron/)
  })
  it('UsersPanel.tsx — the note over the panel\'s props', () => {
    expect(read('src/ui/UsersPanel.tsx')).not.toMatch(/Seat, CAT, Role and the search stay across a pick, as they did/)
  })
  it('UsersPanel.tsx — the landing\'s note on "Edit on 142 →"', () => {
    expect(read('src/ui/UsersPanel.tsx')).not.toMatch(/the ordinary pick keeps them/)
  })
  it('msq-s2-u3-edit.test.tsx — its head note', () => {
    expect(read('src/ui/msq-s2-u3-edit.test.tsx')).not.toMatch(/pick keeps them \(msq-users-filter \(j\)\)/)
  })
})
```
4. **Fix, step by step.**
   1. `docs/ui-contracts.md` line 7395: replace "The ticks and the search stay across a pick of another squadron. Pinned by `ui/msq-users-filter.test.tsx`." with "Every change of the squadron in view — the picker, a bell line or "Edit on 142 →" bringing another squadron, his own move at midnight, a pick made while another Admin card shows — takes every tick and the search off, the squadron opening whole (his D3315); within one squadron a bell line and the jumps keep theirs (D3007, D3305, D3289). Pinned by `ui/msq-users-switch-clears.test.tsx` and `ui/msq-users-filter.test.tsx` (j)."
   2. `UsersPanel.tsx` lines 1482-1483: rewrite as "(THE FILTER'S TICKS — the hook that cleared a master admin's Squadron ticks at a pick ((j), his D2396) went with the ticks, U3 — his D2654 E8; since his D3315 every change of the squadron in view takes the Seat, CAT and Role ticks and the search off: UsersPanel, "A CHANGE OF THE SQUADRON IN VIEW")".
   3. `UsersPanel.tsx` line 1415: replace "(the brief's decision 12 — the ordinary pick keeps them)" with "(the brief's decision 12; since his D3315 the pick that brings it clears them too)".
   4. `msq-s2-u3-edit.test.tsx` lines 15-16: replace "the ordinary pick keeps them (msq-users-filter (j))." with "since his D3315 every pick clears them as well (msq-users-switch-clears)."
   5. Proof 3 then passes. Keep it or drop it, as the house prefers.

## Explicit negatives — places checked and found sound

- **The top-bar picker and the ☰ menu's picker.** Both go through `pickSquadron` → `enterPicked` → `enterSquadron` + `notify()`. The Admin page redraws on every notify (`useVersion`), and UsersPanel is not memoised, so the next draw sees `pageUnit('own')` changed and clears. Proof 1(a) passes with no committed frame narrowed. Proof 2(a) passes through the real menu.
- **The first frame.** The clear is a state write during the draw (`setListUnit`/`setFind`/`setFilt`/`setFolds`). React throws that pass away and draws again before committing. Proof 1 records every commit with a Profiler: no commit shows 149 with "Filter · 1" or "r", for the pick or for a bell landing in the same draw.
- **A pick while another Admin card shows.** UsersPanel stays mounted (`adm-panel` sections, `shown` false) and redraws on notify. Proof 2(a) (Squadrons card, then pick, then Users) passes. So does proof 2(c), 142 → 149 → 142 while Squadrons shows: each pick is its own notify and draw, so `listUnit` follows every step and nothing is missed on a return to the first squadron.
- **Another page open.** `Shell.tsx:739` unmounts the Admin page, so the panel's state is created fresh on return. No stored copy of the search or ticks exists: I grepped for `accFind`/`find` holders, and `UsersFilterBox` holds only `open`.
- **A bell posting line bringing another squadron.** `enterForLine` enters, then `openAdminUsers` sets the intent. The Admin page takes the intent while drawing (`useAdminIntent`), so the ring reaches Users in the same draw as `moved`. The moved block runs before `useRingLanding` (2356 vs 2415), and the landing reads `filtIn`/`findIn` (empty), so `ticksHide` is false and no stale tick is weighed. The folds updaters run in order (moved's `q:{}`, then `landWrites`). The new test's bell case and proof 1(b) pass.
- **The access-request bell (the press is the landing, no ring).** Proof 2(b): Hunter on 149's Users with WSOs + "r", taps the lit bell for a 142 request. 142's Users opens whole. Passes.
- **"Edit on 142 →".** Sync path: the pick and the landing come in one draw. Async path (Tracker question or a save waited): the pick's own notify draws `moved` first, and the landing comes a draw later with nothing left to clear. Both fine. Ticks + search across it are already pinned in `msq-s2-u3-edit.test.tsx` (decision 12).
- **His own move at midnight.** `pageUnit('own')` reads `todayIso()` and his home. The midnight wake calls notify; `maybeReenter` and `enterSquadron(…, false)` are the same path the new test's fourth case uses. A master admin on a picked squadron whose home moves keeps `pageUnit('own')` = the picked squadron (`perms.ts:297`). No change, so nothing clears, which is correct.
- **A right lowered or a Plan given or taken** (`pageUnit('own')` flipping without a pick). This is still a change of the squadron in view, and it clears. Where the new squadron offers no Admin page, the page unmounts anyway.
- **Within one squadron.** A jump (`clearFind` with `ticksHideGroup`, D3305) and a bell line about a man of the squadron in view (`landWrites`, D3007) are untouched. `moved` is false there, so `filtIn === filt`. The new test's within-squadron case passes.
- **A pick refused** (an open row with a change, a typed add form, a failed save). `refuse('pick')` changes nothing, so no clear happens, which is correct: the squadron did not change.
- **Open work across a change.** The row, Give access and Add all judge `on.unit !== pageUnit('own')` and close. The stale `seen` (SeenAt) from the old squadron only makes `hisOwnAsBefore` false ("his own act"), so the close stays silent, as ruled. The search-cleared row scroll (`qBefore` effect) runs only with an open row. Under "Edit on 142 →" it was already reached through `landWrites`' `setFind('')` before this change, and its "nearest" ask lands on a row the ring has already centred.
- **The Showing line, the Filter count, "Nobody matches.", the jumps' counts, the phone's pinned search row.** All are worked out from `find`/`filt` in the committed draw. They are empty in every committed frame after a change (proof 1, and the test's `#accShowing` null).
- **Undo / Redo across a pick.** A pick is navigation and not on the Undo list (`pick.ts` head). An Undo that moves his own home or rights changes `pageUnit('own')` and clears, which is consistent with "whatever made it".
- **A member and a View holder.** The Admin page is not offered (`adm-deny`, or a squadron he only views offers no Admin), so nothing applies.
- **Phone and desktop.** The phone's card list (`drilled` false) is the same as "another card shows" (`shown` false, still mounted). The phone ☰ picker is the same `pickSquadron`.
- **Strict mode or double drawing.** The pattern is React's own "state that follows a value"; a second invocation sees `listUnit === unitNow` and writes nothing.
- **Open question for the host (not a finding).** Folds the admin shut by hand stay shut across a change, as do folds he opened. `outgoing`, `incoming`, `others` and `viewonly` are not squadron-keyed (`usersfilter-model.ts:117-140`), so 142's "Outgoing" shut by hand opens shut on 149. The host's reading covers folds opened by hand. Whether a heading shut by hand counts against "opens with its whole list" may be worth one line to him. It is not the Filter or the search, so it is outside D3315's words.

## Tidiness note (changed lines only — filed, not fixed)

- **Is it needed?** `moved`, `findIn` and `filtIn` are needed. The landing runs only in the first, discarded pass (`setRingSeen`), where `find`/`filt` are still the old squadron's. The `setFolds(… q: {})` line is unobservable. The `q` layer is read only while a search is typed (`foldIsOpen`), and the only way a search becomes non-empty again is typing, through `putFind`, which clears `q` itself. It is harmless and keeps the record clean, but it could go, or say "(kept tidy; never read until the next typed search clears it anyway)".
- **Is it clear?** Mostly. The block comment is long but accurate. `findIn`/`filtIn` could say in one clause why they exist: the landing on this draw runs in the pass React throws away.
- **Does it repeat something?** `unitNow` (line 2353) repeats `unit = pageUnit('own')` worked out again at line 2461 in the same draw. Hoisting one name would remove the second read. In the new test, the within-squadron bell case is titled "the tick and the search stay as built" but types no search, so the search half is untested there.
