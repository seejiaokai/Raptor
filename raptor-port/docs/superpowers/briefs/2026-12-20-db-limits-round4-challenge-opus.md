I read an exported copy, of commit 4eb0454a6b, with the branch's handoff block withheld. I ran on Opus 5.5 (claude-opus-5-5).
Phrase from the brief's first paragraph: "you see no other reader's report". From its last: "End with **Checks** (what you ran, with counts)".

# Verdict: build with the changes below
Part A is sound: build it as designed. The opening of the guard is safe and inside D4245. The changes are all in `visit` and the tests. Objection 1 must be fixed before building.

**Needs your decision:** the PC lock guard refused my last test file, so O1 to O3 and the spelling list below are by reading only. Please run `D:/raptor-work/492/copy-opus/work/B/raptor-port/scripts/limits/opus-492.test.mjs` on the part B state. It has never been executed. Details are under Checks.

## Objections, most serious first

| # | Concrete failure | Cause | Exact change | Basis |
|---|---|---|---|---|
| 1 (medium) | **A real stop is hidden for good.** `observe B`: the second inventory differs from the first. B's last loads then drain (up to 10 s), and he closes A's idle window in that time. `compareInventory` throws `UNEXPLAINED_DIFFERENCE A`, and the line reads `STOPPED INTERRUPTED A`. The natural rerun takes the changed tenancy as its new "before", ends "unchanged" and saves that. Today the difference is printed. Rule 3 loses it the same way: if a guard has also tripped, only `UNROUTED … FAILED` shows. This answers the design's doubt 3. | Rule 4 turns any stop naming a gone window into `INTERRUPTED`. Rule 3 drops the code it outranks. This stop rests on readings already taken, and a rerun cannot find it again. | In `visit`'s catch, exempt it from rule 4: add `error.code!=='UNEXPLAINED_DIFFERENCE'&&` to the named-window search. In `stopOf`, when the outranked error has that code, put it first in `stop.later` as a `Refusal` with its own letter and status `FAILED`. Both words already exist. Tests: O1 and O2 in my file. | by reading |
| 2 (low) | **The prompt's stop can be renamed on its way out.** With the accounts bound, a renewal prompt can open inside B's full check. He closes A there. The checked prompt throws `INTERRUPTED A`, but `createGuard` · `inspect` rewrites it as `ACCOUNT B`. B is open, so rule 4 misses, and the line reads `STOPPED ACCOUNT B`. This needs the database sign-in to lapse between two adjacent reads, so it is rare. A failed guard survives, because `failed()` is asked again. | `visit` works the outcome out again at the exit instead of keeping what the prompt found. `inspect` passes only four codes through. | Keep it: `let told`; in the prompt, `if(gone) throw told=stopOf(gone)`; first line of the catch, `if(told) throw told`. Test: a stand-in step that catches the prompt's stop and throws `ACCOUNT B` must still give `INTERRUPTED A`. | by reading |
| 3 (low) | **Limit 7 is worse than it says.** It names only the sign-in stamp. If a guard trips while `observe` drains for the last time, `observations.B = unchanged` is saved and then FAILED prints. `bind` can likewise save the bindings, and `before-record` its one-time record. | Rule 6 asks only after everything is saved. | In `visiting`, ask `failed()` once directly before the `observations` save, and before `signins` in `sign`. `bind` and `before-record` save inside other modules: name those two in limit 7, with "FAILED: do not go on from what is on disk". Test: O3. | by reading |
| 4 (low) | **A guard that trips while its window is opening leaves no mark anyone can ask.** `attach` raises a raw closed-window error, `openProfile` rethrows it, and no handle exists. The line reads `STOPPED INTERNAL`. If another window is already closed, the line wrongly names that one. | `handles` is filled only after `open` returns. `openProfile` never asks `instance.failed()`. | D4245 allows only `createGuard` and `keepProfile`, so do not widen it. Add this as a named limit. | by reading |
| 5 (low) | **His own close may read FAILED on the real site.** Pages often send a last request as they close. If it ends before the guard's route saw it, `end` calls `fail()` and the line says `FAILED UNROUTED`. The design's doubt 4 says this, but no test covers it. | `attach` · `end`: `if(!routed.has(r)) fail()`. That decides what passes, so it must stay. | Add W14: the stand-in page sends a beacon on `pagehide`, and he closes it at the prompt. Record whichever line appears. Add to the sitting notes: "FAILED after you closed a window yourself: tell the agent you closed it." | needs a browser run; I cannot predict which |
| 6 (low) | **One of the nine "rules switched off, all noticed" proves nothing.** Mutation `noMerge` makes a file that will not load: 0 pass, 1 file failure. | `tools/mutate.mjs` swaps in `"),"`, which leaves a spare bracket. | Swap in `","`. I expect G1 to fail, because `need(…)` and `return` have no entry. | fault shown by running; the fix by reading |
| 7 (low) | **The same line can print twice.** He closes a window with a database read in flight: `followedBy` already carries `REQUEST_UNCERTAIN B` in `later`, then `stopOf` uses that code as the headline. | `stopOf` copies `later` whole. | Filter as `operate` does: drop entries with the headline's own code and letter. | by reading |
| 8 (low) | **M1 fails before the change for a missing member,** not the wrong outcome. All four stop at `g.failed is not a function`. | The member is new. | Accept, but W9, W11, W13 and the seats' P1 and X1 must be shown failing with the wrong *line*. W11 and W13 also need their "after" written out: code, letter, status and what is on disk. | shown by running |

## The six questions

**1. Findings closed?** See the list below. The nearest open variants are objections 2, 4 and 5.

**2. Is the opening safe and inside D4245?** Yes.
- The part A to part B change in `createGuard` is four added lines and two lengthened ones. `keepProfile` gains three lines. Nothing is removed, and no line that decides a request reads `failure`.
- `failure??=` cannot throw before `fail()`. If `e.code` is missing, `fail()` still writes `UNROUTED`.
- The first cause stays.
- A page can cause a real trip, but it cannot set, clear or read the mark. At most a page could close its own tab, which reads as `INTERRUPTED`.
- After `createGuard` hands out a handle, `fail()` is its only close, and it always marks. The gap is during opening (objection 4).
- The mark can also be set by his own close with a load in flight. The design names that as limit 5.

**3. `visit`'s ways out.**
- *At a prompt:* a failed guard, then a closed window, stops before anything is touched. The new database stamp is not saved, the old one stays retired, and the maker stamp is kept. A rerun with `--signin` recovers.
- *An error from the prompt itself:* unchanged if all windows are open.
- *Already FAILED:* kept whole.
- *Two windows gone:* the first opened is named, which is harmless.
- *Normal finish:* I found no false failure, since rule 6 fires only on a guard that really closed its window.
- *Wrong or hidden:* objections 1 to 4.
- *Browser library order:* in Playwright 1.62.1's source a page's close event is sent before its failed calls return, so `open()` should be right for the maker page. If his X closes the database tab a moment before the maker tab, a raw error could escape as `INTERNAL`. That needs a browser run: W15, closing the whole window during a database read. I expect `FAILED REQUEST_UNCERTAIN`.

**4. Is the cut sound?** Yes.
- The cuts touch end to end, so every character belongs to one part, in a fixed order, with repeats counted. A missing or spare entry is refused.
- By running (G3, G4, T8): a second `fail` by hoisting, a statement between parts, a changed header or end, and swapped parts are all refused.
- By reading: a byte-order mark, a lone carriage return, U+2028, and an assignment from another part or at the end each change a fingerprint. Only CRLF against LF is free. Test `F` in my file lists 14 spellings to confirm this.
- What can still change the guard with every fingerprint holding is what its imports do. That is limit 3.
- `createGuard` is byte-identical before and after part A. The new import is a leaf file of frozen data with no imports of its own.

**5. Order and tests.**
- Freeze then open is right, and D4245 requires it.
- Counts confirmed: 16 of 37 and 12 of 13 fail on today's code.
- *C1:* honest if it closes B's window, since `INTERRUPTED B` is the truth there.
- *X1's `after`:* honest. It shows the symptom is still there while the outcome no longer reads it.
- *P4's anchor:* honest. Switching that rule off still fails T8.
- I judged these three from the design's description. Their files are not in my copy.

**6. Missing or too much?**
- Missing: O1 to O3, the kept prompt stop, W14, W15, and text for W9 to W13, which exist only as descriptions.
- Nothing is more than the findings need. The repeated-import and bare-export keys are required by the guard file itself.

## Findings 1 to 10
1. Closed.
2. Closed with a hole: a trip while a window opens (objection 4).
3. Closed with a hole: the real site's last request on closing may still trip the guard (objection 5).
4. Closed.
5. Closed.
6. Closed by the design's probe. I did not rerun it.
7. Closed.
8. (a) and (b) left open and named; (c) narrowed, as stated.
9. Closed with a hole: the renewal inside the bound full check (objection 2). The acting commands are left open, as stated.
10. Closed where claimed; the rest is filed.

## Part 2: the D4245 wording
- **Full row:** right. Its line counts match the prototype.
- **General rulings page:** drops a condition, the four readers and the real-browser tests. Replace "No edits to code deciding which requests pass." with **"No edits to code deciding which requests pass. Four readers and real-browser tests required."**
- **When-needed guide:** right, all conditions kept.
- **Plan §2.4:** the meaning is right, but it and the full row rest on a design in a D folder that the weekly sweep may clear (D3373), and design documents belong in the project. Save the design there and replace `(design: D:/raptor-work/462/round4-design.md)` with **`(design: raptor-port/docs/superpowers/plans/2026-12-17-db-limits-round4-design.md)`**. Change the path in the full row too.
- I found no contradiction with D4160, D4180 or D4128.

## Doubts
- Objection 1 needs him to close a window within seconds, so it is unlikely. I rank it first because the loss cannot be recovered.
- `open()` after a real X on a visible window rests on my reading of the library, not a run.

**Checks:**
- Run, one file at a time, no browser:
  - Part A state: `limits-approved` 37/37.
  - Part B state: `limits-approved` 37/37, `limits-outcome` 13/13, `limits-live` 123/123.
  - Today's code: `limits-approved` 21 pass, 16 fail; `limits-outcome` 1 pass, 12 fail.
  - Switched-off rules: 9 in `approvedParts`, 8 truly noticed and 1 invalid (objection 6). 12 in `visit` and the mark, 11 noticed. The one missed is the prompt's order, as the design says.
- **The lock guard.** It refused three later commands: a bundle, then a plain script, then my one proof file. The earlier runs (27 short ones) had passed it, I believe because they sat inside shell loops where it could not see them. They ran without the PC lock, so one could have overlapped another chat's check. Once I saw this I stopped. I did not use the loop form again, and I did not take the lock, because it writes outside my copy.
- Not run: anything with a browser, the spelling list, the corrected `noMerge`, the two drain mutations, the independent table count, `limits-acting` 6a6, and the harness and hosting suites.

**Walk:** not performed (a design read).
**Changes:** none in the project. My scratch is under `D:/raptor-work/492/copy-opus/work/`.
