# Brief — blind read of the scheduler page's line move (D3432, D3434) and How we work's two new lines (D3433)

Written by chat 322, 8 Dec 26. The same brief goes to Astra and to a fresh Opus reader, each blind to the other and to
any earlier reader's report. **This is a read of documents, not code and not the app** (D70's narrow brief): does each
change say what his ruling meant, does it contradict a guide or a ruling, does it drop a safeguard or add bulk — and,
for a move, is every moved line moved whole and is nothing lost. Read-only: change no file, run nothing that writes.

## What you have
- An exported copy of commit `1c6aef4d8` on branch `claude/rules-tighten-b-312`. Its `HANDOFF.md` block for this branch
  and earlier readers' reports are taken out on purpose; do not look for them.
- `move.patch` (beside this brief): the whole change of this step, `git diff 1b8550727 1c6aef4d8` — the commit before it.
- `hww.patch` (beside this brief): every change this branch makes to the general rulings page
  `.claude/rules/decisions/how-we-work.md` against `main`. Two of its lines are the ones to read (below).

## His rulings this step carries out (full rows in `.claude/decisions-full/how-we-work.md` — grep `^| D3432 |` etc.)
- **D3432:** seven lines of the scheduler page's "Settled — leave as they are" section leave the page for the archive,
  word for word, by D3399: D1890, D346, D279, D277, D362 and two unnumbered lines (the late-input mark's remarks-cell
  line; Overall Notes and the Common Programme). The list he ticked, with where each is written:
  `raptor-port/docs/superpowers/briefs/2026-12-08-scheduler-settled-fable-list.md`. D362's line is out of date (AL7 and
  later are pink by D2982), so it leaves as replaced.
- **D3434:** the unbuilt lines' move is dropped; only two small fixes: [PLAN-AHEAD-ACTIVE] (D2344, D2345) gets its
  backlog item again; the two built lines leave "Not built yet" — the Escape line (D2112) to "Built, stated here" under
  its screen, the end-time guard line to `raptor-port/docs/archive/`. The plan:
  `raptor-port/docs/superpowers/plans/2026-12-08-scheduler-unbuilt-lines-plan.md` (version 3, §2 E and "Needed under any
  answer").
- **D3433 (spent):** two lines of the How we work page were written: the "list is never shrunk" line names the two new
  exits (a ruling a test holds leaves for the register, D3380, D3393; lines he ticks leave for the archive, D3399); and
  the [RULES-PAGES-TIGHTEN] line (since narrowed by D3441 — no more removal rounds unless he rules). The rules for
  recording and archiving rulings: `DECISIONS.md`, step 2 and "The steps for a converted area"; D3244 (a fresh reader
  checks each replaced pair: nothing the old one still required is lost); D3399 sets D136 aside only for the lines he
  ticks.

## Check, and say for each: holds / does not hold, with the place and the exact words
1. **Whole and exact:** each of the eight lines removed from `.claude/rules/decisions/scheduler.md` appears byte for
   byte in `raptor-port/docs/archive/scheduler-page-lines-2026-12-08.md`, and only those eight left the page (the
   Escape line moved within the page, unchanged). Nothing else on the page changed except the one pointer line.
2. **Only what he ticked:** no line beyond D3432's seven and D3434's two was moved, and the right seven were moved
   (compare with the Fable list).
3. **The D362 → D2982 pair (D3244):** read D362's full row (now in `DECISIONS-ARCHIVE.md`) sentence by sentence against
   D2982's row (`.claude/decisions-full/scheduler.md`, with its NARROWED tails) and the page's amendment-look lines: is
   anything D362 still required — "no new colours", "the number tells them apart" — lost?
4. **The four ENDED marks (D1890, D346, D279, D277):** is each rule actually written where the mark says (check
   `raptor-port/docs/ui-contracts.md` and `raptor-port/docs/file-map.md` for the words), so a chat changing that screen
   would still find it? Does "ENDED BY D3432 … not ended as a rule" mislead a later chat into thinking the rule no longer
   holds — and is there a plainer mark the recorder accepts? Do the two unnumbered lines' rules survive elsewhere on the
   page or in the reference document named?
5. **Left behind (D201):** any loaded page, guide or reference document that still states D362's orange, or still cites
   one of the five as a live ruling where a reader would act on it. (The OIL page's pointer list and the design guide's
   colour table were changed in this step — check them.)
6. **The end-time guard line:** are its four rulings (D360, D361, D2852, D2862) still stated elsewhere on the page, so
   nothing it carried is lost? **The Escape line:** is "Built, stated here", §History and undo, the right screen?
7. **[PLAN-AHEAD-ACTIVE]** in `OUTSTANDING.md` (its priority line and its item): faithful to D2344 and D2345's rows,
   nothing added that he did not rule.
8. **How we work's two lines** (in `hww.patch`): does each say what D3433 and the rulings it cites require (and D3441's
   narrowing of the [RULES-PAGES-TIGHTEN] line); does either contradict another line of that page or a ruling; does
   either drop a safeguard (his tastes, standing preferences, how we work, permissions, saved data, OIL, published records
   stay; each step read blind by Astra and a fresh Opus; a new round only on his word); does either add bulk?
9. **The pointer line** left on the scheduler page: accurate, and does it name the destination?

**Not a finding:** a problem that lives only in data already stored (D56); wording you would merely prefer — a finding
needs a concrete harm (a rule lost, misread or contradicted), its cause and the exact fix. Rank findings most serious
first. **Write your whole report to the file path you are given, then end with it as your final message.**
