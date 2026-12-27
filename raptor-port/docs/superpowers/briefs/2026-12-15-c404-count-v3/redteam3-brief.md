# Red-team brief — design v4 and build plan v2 of the simpler "N new" count (chat 404, 15 Dec 26)

You are one of three blind red-team readers (the others are different models or fresh sessions; you will not see each
other's work). Read-only: edit nothing in the copy, run nothing that writes there. The copy is the folder you were
started in (an export of branch `claude/draft-count-handover-360`, the CURRENT count's code, with round 4's fix in it).
Read whole, in this order:
- `.read/fable-design-v4.md` — the design (by another model; revised after a first blind red team of its v3, its §0 the disposition table; built on v2, `raptor-port/docs/superpowers/briefs/2026-12-14-c401-simpler-count/fable-design-v2.md`, which the owner picked);
- `.read/build-plan-v2.md` — the step-by-step plan a builder (GPT-6.3 Astra) will follow with no other guide but the
  project's rules pages.

## What it is
On each day's heading in a flying-schedule app, a day not yet published shows "N new": other people's changes you have
not seen. Four fix rounds of the current count each found new wrong cases. The owner then picked this simpler count:
- **D4048** — only the changes window's lines count; others' unseen changes that still leave the day different from what
  you last knew, counted the way "N pending" counts (a move one, a swap two); a put-back before you see it, by Undo or by
  hand, counts nothing.
- **D4049** — a change shows as new on the day it was made for even if the input later moves; only the detail YOU set
  stops being new; a signature stays new until marked seen even if a later change cleared its box.
- **D4047** — opening the changes window marks nothing; only "Mark all as seen" marks what that window lists, for you.
Full rows: `grep -h '^| D4048 |' .claude/decisions-full/*.md` (likewise D4047, D4049, D170, D118, D172, D3461, D3462,
D3466, D3501, D338, D3954–D3957, D3959, D3964) — the shell; the Grep tool hides a long row. The scheduler rulings page:
`.claude/rules/decisions/scheduler.md` §History and undo.

## Your job — attack both; do not rewrite them
**The design (v3):**
1. **A hidden standing change** — someone else's change that still stands, unseen, that v3 counts 0. Give the sequence
   (who did what, on which day, in which order; Saber reads, Hex is another admin, Ranger a member).
2. **A stranded count** — a day that reads "N new" which "Mark all as seen" in that day's (or the week's) changes window
   does not clear; or a count whose window lists nothing new.
3. **A ruling misread** — a case v3 reads differently from a ruling but marks SAME; a worked example wrong.
4. **What is new in v4 and no reader has seen:** the runs in a sign-off box (rule 4a), the crowd sets (a man's value is the set of places he holds), rule 8 as rewritten (a change counts on the days of every unseen line behind it), the wall at a plan switch or template (rule 11), the unit ids; also E4, rule
   6a (your own or seen change to a detail means you knew its row or input was there), the publish unit (a publish and
   the four boxes it empties count as one), rule 8's placing of a cell on a day, E5 (a remark added while a meeting
   stood in another week shows in that week). Attack each.
**The plan:**
5. **A wrong claim about the code** — a function, field, writer or caller the plan names that does not exist or does not
   behave as it says (`raptor-port/src/ui/changesmodel.ts`, `src/engine/editlog.ts`, `src/state/changes.ts`,
   `src/state/changelines.ts`, `src/ui/board.ts`, `src/ui/oilsign.ts`, `src/ui/ChangesWindow.tsx`). File and function.
6. **A step that breaks something it does not name** — a deletion (round 4's `boxes`, its re-listing, `newPlaces`)
   whose other callers or tests the plan misses; a "do not touch" the plan itself needs touched; a guard test that would
   fail for the right code.
7. **A test that would pass on wrong code** — a planned test whose expectation does not pin its ruling, or a built test
   whose new numbers are wrong; a missing test for a case in v3's tables.
8. **A gap a builder would fill by guessing** — any place a careful builder following only this plan would have to
   choose, and could choose wrong.

**Not a finding (D56):** a problem that lives only in data already stored, where new data would be fine — the store is
demo data and is cleared later. Also not a finding: the window's own words; anything v3 already lists as a known limit
(its §7), unless you show it is worse than stated.

## Report
In your final message (not a file): each finding numbered, with: the sequence or the place in the plan; what v3 or the
plan says; what it should say and why (the ruling, or the code); how sure you are (proved from the code / reasoned / a
doubt); and the smallest change that fixes it. Then two lines: does the design hold, and is the plan buildable as
written, in your view. No praise, no summary of the documents.
