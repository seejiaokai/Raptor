# Brief — blind read of the fixes to the scheduler line move (D3432, D3434), after the first fresh Opus read

Written by chat 322, 8 Dec 26, for a fresh Opus reader who wrote none of it and has seen no reader's report. **A read of
documents** (D70's narrow brief): does each fix close its finding, say what his rulings mean, contradict nothing, drop no
safeguard and add no bulk. Read-only.

## What you have
- An exported copy of the branch `claude/rules-tighten-b-312` at the fixes' commit, with `fixes.patch` beside this brief:
  the fixes alone (`git diff cba3fa29c <fixes commit>`). The step before them — the move itself — is
  `raptor-port/docs/superpowers/briefs/2026-12-08-settled-move-read-brief.md` (its checks are background, not your job).
- The rulings behind them: D3432, D3434, D3441, D3433, D3244, D3241, D3243, D361, D2852, D2982, D2112 (full rows:
  `grep -h '^| D3244 |' .claude/decisions-full/*.md DECISIONS-ARCHIVE.md` — the shell, not the Grep tool).

## The findings the fixes answer (a fresh Opus reader's, reproduced by the host)
1. The archived end-time guard line was the only loaded place saying the "?" asked for in D361 was replaced by the
   end-time outline (D2852); the backlog's priority list still carried `[ROW-NO-TIME-MARK]` (archived 27 Nov) as open,
   `ui-contracts.md` said the "?" "is filed", D361's row had no mark. **Fix:** a clause on the scheduler page's line
   citing D360, D361, D2852, D2862; the priority line deleted; `ui-contracts.md` reworded; D361's row NARROWED BY D2852.
2. How we work's [RULES-PAGES-TIGHTEN] line now says "no move of unbuilt lines … closes once 925 is live", but two lines
   still gave that job work: "the lines … for work not yet built stay until [RULES-PAGES-TIGHTEN] moves them" and "the
   chains already on the pages are [RULES-PAGES-TIGHTEN]'s" (also `DECISIONS.md` and `how-we-work-when-needed.md`).
   **Fix:** the unbuilt lines "stay [… D3434]"; D3244's chains filed as their own item, [RULES-CHAINS-RESTATE], not
   started until he says (the agent's reading of D3441's "its leftovers filed as their own items").
3. The archive's header said only replaced or spent rulings leave, yet four live ones now sit there. **Fix:** one
   sentence in `DECISIONS-ARCHIVE.md`'s header.
4. The pointer line said all eight are "written in a reference document" — not true of D362 (replaced) or the end-time
   line (its rules on the page). **Fix:** reworded, with the archive's own header and README row.
5. `ui-contracts.md` still led with "AL8 … wear AL7's orange (D362)". **Fix:** leads with pink (D2619, D2982).
6. The [RULES-PAGES-TIGHTEN] line said "as job tests hold them" without "whole". **Fix:** "whole" (and in the "Also off a
   page" line). **Not taken:** restoring "after a report of hours, runs and allowance" — D3441 (later) ends the sorting
   rounds and makes a new round his word alone; say if you think that reading is wrong.
8. D2112's full row named "§Not built yet". **Fix:** its home cell.
Also: `OUTSTANDING.md`'s size tripwire raised 3655 → 3660 for the two items (reason in `raptor-port/scripts/docsize.mjs`).
**Not taken (7):** fold the "Also off a page" exits into the "list is never shrunk" line — the next bullet, opening
"Also", reads with it; folding costs bytes the page's hard limit (43,770) does not have.

## Check, and say for each: closed / not closed / new problem, with place and exact words
Each fix above; then anything the fixes broke — a line that now contradicts another, a ruling cited that does not hold
it, a stale pointer, a backlog item filed without its ruling's words. **Not a finding:** a problem only in data already
stored (D56), or wording you merely prefer — a finding needs a concrete harm, its cause and the exact fix. **Write your
whole report to the file path you are given, then end with it as your final message.**
