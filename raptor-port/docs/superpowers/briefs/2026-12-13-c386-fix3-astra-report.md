<!-- GPT-6.3 Astra, fix round 3, chat 386, 13 Dec 26: its final message word for word (codex exec -o). Order: D:/raptor-work/386/fix3/order.md. -->

## Chat 386 — fix round 3

**Status: READY FOR INDEPENDENT REVIEW.** All **267 unit tests passed** across 12 files. One document check remains blocked by an existing, untracked browser test.

### Part A — the count

| Item | Before the fix | After |
|---|---|---|
| C1 — signing again with the same name | Both proofs expected 1, received 2. | Both pass. Only the unseen change counts. |
| C2 — remark retained after moving back | Expected 1, received 0. | Thursday and the week's clock both read 1. |
| C2 — remark removed before moving back | Expected seven zeroes. Thursday read 1. | Every day and the clock read 0. The control passes. |
| C3 — moving Ranger to the end | Passed on its first run. | No application change needed. |
| C4 — hiding a warning then removing its row | Expected 1, received 2. | Reads 1. |

**C3 finding.** The blank remains in storage after redraw because it preserves the positions used by amendment marks. Both the week and Board draw exactly two people and the add button, with no empty place. Squadron-wide, Aircrew tasked and Free all day figures stay unchanged. One Undo restores the original order.

The changes window's wording is untouched. Its separate proof remains where it was.

### Files changed

| File | Change |
|---|---|
| `src/ui/changesmodel.ts` | Distinguishes an unseen emptying of a sign-off box from one the viewer knew about. Compares each input detail once, then counts it on the days the input currently covers. Removes a hidden warning from the count when its owning row disappears. |
| `src/state/changelines.ts` | Records the owning row for warnings that belong to exactly one row. Preserves the existing treatment of shared warnings and clashes. |
| `src/engine/editlog.ts` | Updated the description of the stored warning place. No behaviour change. |
| `src/ui/draft-count-fix3.test.tsx` | Nine permanent tests across C1–C4, including two extra checks for Undo and Redo after editing a meeting in another week. |
| `src/ui/scheduler/29-day-head-places.css` | Fixed the button line's height as described below. |
| `docs/data-schema.md` | Corrected the stored-history description, including keyed lines, wave values, signatures, warnings and input details. |

Removed the three temporary proofs transferred into the permanent file. Verified all five transferred test bodies against their originals.

### Part B — heading height

Templates keeps its measured height of 22 pixels. Its existing margins reserve 25 pixels on desktop and 23 on phones. Publish day and Publish AL now use those exact heights. Unpublish keeps its natural height up to the same limit.

That gives the line the same height with or without Publish, independently of the font's natural height. No button test changed.

**Browser verification remains outstanding.** Chat 386 needs to confirm the Windows measurements and the Linux result.

### Checks

From `raptor-port/`, the final run was:

```powershell
npx.cmd vitest run src/ui/draft-count-fix3.test.tsx src/ui/draft-count-fix2.test.tsx src/ui/draft-count-fresh.test.tsx src/ui/changes-fresh.test.ts src/ui/changesmodel.test.ts src/ui/draft-count-after-undo.test.tsx src/state/changelines.test.ts src/engine/editlog.test.ts src/engine/audit-a-editlog.test.ts src/ui/draft-heading-places.test.tsx src/ui/draft-heading-count.test.tsx src/state/warnhide-published.test.ts
```

- **PASS** — 267 passed, 0 failed, 12 files.
- **PASS** — `git diff --check`.
- **FAIL** — `node scripts/docsize.mjs`. Its sole failure is the existing untracked `e2e/zz-wide-head.spec.ts`, which has no matching rulings page. I left it untouched.
- **NOT RUN** — build, browser checks, full suite and walk, as instructed.

Fresh independent Fable, Opus and Astra reads remain with the host.

Nothing committed or pushed. No handoff block written.

**Readings:** No new decision needed.  
**Rulings:** None this session.