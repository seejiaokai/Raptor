## 1. The file I wrote

`D:/raptor-work/chats/Raptor/dazzling-thompson-eff239/raptor-port/docs/superpowers/plans/2026-12-15-lw-undo-landing-round15-d4069-plan.md`

One new file, nothing else written, no commit, no test run. It is not yet linked from the [LW-UNDO-LANDING-GAPS] backlog item — the host does that.

`git status` also shows `.claude/skill-observations/log.md` as modified. I did not edit it; I did not check what changed it.

One command of mine was refused by the script guard (an inline script holding a backslash). Nothing was written by it; I made the same small renumbering with the Edit tool.

## 2. What changed from the D4061 revised plan

The new plan is whole. Its head says what it carries forward and what it replaces.

- **Findings table:** dropped. The findings are built into the steps.
- **§1 Every door:** kept, with the helper changed. It now removes a refused bid whole where hours overlap; it no longer cuts it to a half. A second pure function, `wouldClear`, serves both the note and the permission gate. A "what must NOT change" list is added.
- **§2 The cut → "The rule":** rewritten for D4069, D4090 and D4097 as 13 numbered points. The whole refused bid for that day goes; other days stay; a non-clashing half stays; a medical removes nothing; a bid that lands pending still replaces; a request refused at the door removes nothing.
- **Saved data:** a removed bid's row is deleted. No row is rewritten with a half code any more.
- **New §3 What each screen shows (D4098):** the grid, his leave list, "Changes", the bell. The "Changes" words are a draft marked for a fresh Fable at the build.
- **New §4 The note (D4069, D4110):**
  - the words and look come from Astra's mock-up, and the build waits for his approved picture;
  - six cases where it shows and seven where it does not;
  - it is never a question;
  - with the below-zero line: the same amber place, one combined line, two taps at most, and the tapped button must not move.
- **§3 case 4 and its two follow-ons → new §5 Undo (D4093):** the Undo is refused, the newer leave stays, and a line says who. It explains why new code is needed: Ranger's Inputs filing changes no war record, so today's check sees nothing. Both follow-ons are removed.
- **§4 D4062 folded in → §7 and §8:** restated whole from the D4036 plan, with D4091, D4092, D4094 and D4096 built in.
- **§5 The plan:**
  - Astra builds (D4067), not Opus;
  - every task says whether it gets a review during the build, and why;
  - reviews go to the helper, gate and seats (1a–1c, plus the D1411 security read) and to the shared Undo code (1h with step 3); everything else is "no";
  - the old 1f/1g/1h are renumbered, and the bid-window words task is no longer "subject to Q3";
  - a new task 1h covers the Undo refusal;
  - a new step 5 covers the note, waiting on his picture;
  - the delete, rewrite and stay-green test lists are carried in full from the D4036 plan.
- **§6:** now a table of his answers, one line each with its ruling, then 11 things to tell him, then "still to ask — none before the build".
- **New §10:** the reviews at a glance.

## 3. Cases his answers leave open, and where rulings and code disagree

**Open cases — none needs his answer before steps 1–4. Each is built as read and told to him.**

1. **D4090 wider.** His case is a Delete posting. The plan builds it for every reason the war cannot approve on landing, such as a locked week. The row marks this "not yet checked with him". I recommend confirming it as read.
2. **D4093 wider.** His case is an admin's Undo of a delete. The plan builds one rule: no Undo or Redo puts a refused bid back under leave that now stands there. I recommend it as read. It also catches a member's Undo of his own bid after an admin filed other leave for him on the Inputs page.
3. **No note on the Inputs page's leave window or on Move.** D4069 names the bid window only. I recommend leaving it.
4. **"Changes".** I read "one line" as one replacement line a day, added to the door's own line (bid placed, leave moved), not instead of it. This is worth a word to him when the Fable-reviewed words go to him.
5. **The mock-up must show two things.** They are the combined below-zero line and the drag window with several people. If his approved picture lacks either, the host asks before step 5.
6. **Builder's decisions to tell him:**
   - the Undo refusal is said once, then passed over;
   - a newer refusal removes an older refused bid whole, by the same test.

**Where rulings and code disagree today — all are fixed in the build, none is a new question.**

- `ui/BidPicker.tsx` about line 532 copies a refused bid's words onto the new bid, and `flushWords` saves typed words onto the refused bid first. D4097 Q3 says the new bid starts clean (task 1f).
- `store.ts` `decideRequest` (about 4551) removes an older refusal by half only, and its comment says "one refused request per half". The `inputgate.ts` rule 3 comment says a refused bid is never replaced.
- `sync.ts` `decideApprovedWhy` (about 713) blocks on a refused bid. Going forward that can no longer arise (task 1d).
- For D4093's twin case, where the newer leave is a war bid, today's Undo already refuses but with the generic words "Ranger changed this after your action…". The plan gives it the D4093 line so every door reads the same. The cost is a seam in shared Undo code, so that task gets a review.
- No door removes a refused bid today, and Undo would bring a deleted refusal back under Inputs-filed leave.

## 4. What I read and what I skipped

**Read:**
- the brief;
- the full rows D4069, D4090–D4094, D4096–D4098, D4061, D4062, D4067, D4095, D4110;
- both revised plans whole (D4061 and D4036);
- the Leave War rules page as loaded;
- `ui/BidPicker.tsx` 500–745 and its note lines, and `ui/belowzero.ts`;
- `ui/SelectSheet.tsx`, note lines only;
- `undo/timeline.ts` 860–940 and 1085–1110;
- `sync.ts` 699–722;
- `store.ts` 3417–3440 and 4536–4562;
- `inputgate.ts` 380–410;
- function names and line numbers for the seats and doors, by search.

**Skipped or taken on the earlier plans' word:**
- `perms.ts`, `person-delete.ts`, `changelines.ts`, `approvals.ts` and `ApprovalsPage.tsx` bodies;
- `verifiedWarRestore`'s body;
- every test file's contents — names and line numbers are carried from the two earlier plans;
- the two unrevised plans and the first round-15 plan;
- the backlog item's text beyond its heading;
- `HANDOFF.md`;
- the mock-up in progress.

The exact seam for the Undo refusal (beside `setLwRestoreCheck`, asked in `undoConflictOf`) is my proposal from reading, not something I ran.

Walk: not run — a read-only plan. Rulings: none made here.