**I am Fable 5.2 (claude-fable-5-2). Blind read; nothing changed, nothing run.**

Read: the brief, design, build plan; all eleven full rows; scheduler page 470–500; both blind checks; `editlog.ts` and `changes.ts` whole; `changelines.ts` 600–849; the pairing and memo parts of `changesmodel.ts`; `ChangesWindow.tsx` counting lines; the flag branches of `board.ts`. Not opened: `undo/timeline.ts` beyond its refusal comments, `histbubble.ts`, the old tests' bodies.

**Stuck count: none found.** Heading and tab both use `rowTouches` after step 2e, and `markSeen` marks by line id. Also checked sound: an Undo's line covers every day its step's records and lines touch (`logReversed`); publish and withdraw are real history lines; `placeOf`, `isList`, `rowIdsOfKey` exist.

## Findings, most severe first

**1. Plan — step 2 breaks the branch.** Step 2e removes `boxes`, `elogInputDays`, `inputDetail`, but `changesmodel.ts` still imports and reads them (lines 17, 658, 679, 1062) until step 4. The commit after step 2 fails the build, and the old count's tests go red. Fix: move those removals and the `elogRowsForDates` change into step 4.

**2. Plan — step 3.2 cannot be built as written.** It says take the move pairing from `changesmodel.ts` (`linesOf`), yet step 3's import list forbids it and T-K1 asserts the list. `changesmodel.ts` imports `DAYS`, `SCHED`, `validate`, `warnhide`; step 4 then has it re-export from `changescount.ts` — a cycle. Fix: move the pairing body into `changescount.ts` (it needs only `placeOf` and line fields); `changesmodel.ts` imports it.

**3. Hidden change — a line with two settle keys (§3.6 cond. 2, §5.3).**
- Steps: Hex changes a meeting's start and end in one save. Saber, not having looked, changes only the end.
- Hex's line has keys `:times:s` and `:times:e`; hers has `:e`. "M's settle key equals L's" is singular; the plan keeps `settle: string[]` and a map per key. Built as "any key matches": heading nothing.
- Should read 1 (D4049 — only the exact detail you set).
- Fix: a line is settled only when every one of its keys has a later standing line of yours. Add the test beside T-S1.

**4. Hidden change — settling against a line an Undo brought back (§3.5 with §3.6 cond. 1).**
- Steps: Hex's one step changes start and remark; Saber marks seen; Saber types her own start; Hex presses Undo (or Redo after an Undo).
- §3.5 puts Hex's seen lines back in E; §3.6 compares her line with the original line, which is older, so the start is settled though Hex's Undo overwrote it after her. Reads 1 (remark); should read 2 (D4073, D3466).
- Today D148's refusal probably blocks the press — not confirmed, I did not read the conflict keys. The design should not depend on it.
- Fix: for a line counted through §3.5, "later" means later than the step's newest unseen Undo/Redo. One test.

**5. Rule — a reading passed inside Q2.** Q2-A carries "(If she had published it herself, nothing new)", and §3.7 "your own publish settles them". D4049 says a signature stays new until marked seen. So Hex signs four, Saber publishes: design 0, ruling's letter 4. It is not among §10's ten readings and makes Q2 two decisions. Fix: list it as a reading, or ask it apart.

**6. Rule — the window's list changes; not told as a reading.** §6.3 drops an input's earlier lines from "All changes" on the day it stands now (and perhaps the bubble). D4073: "changes the heading's count alone"; D4049 speaks of what shows *as new*. §10 omits it. Simpler: keep the list as built and make only NEW day-true — in `linesFor`, `fresh = isNew(a) && dates.some(d => rowTouches(a, d))`. The tab then matches the heading, the proof in §7.2 holds, and no history line leaves a day. Either way, tell him.

**7. Plan — nothing tests "no change is hidden".** T-K2 only proves the count clears. The audit asserts a line exists, not that it is on the day changed (W11's class). Fixes:
- audit: the new line must touch every day whose record the command changed (the test may read the command's changes, as `logReversed` does);
- T-K2: also snapshot each day at the bookmark; any day whose content differs afterwards must read at least 1.

**8. Design — publish recognised by its words.** Row 19 keeps `isPublishLine` and the `withdrawn` pattern, while §5.4 says word-matching broke v5. Fix: `pl: 'ver'` on both lines in `boundaryLines` (`changelines.ts` ~622), with step 2c.

**9. Memo key (§9, plan 3.6) — likely stale counts; not run.**
- No squadron in the key: at the 2,000 limit every squadron reads `2001|2000`, so a squadron switch can show the other's counts. Today's key shares this.
- `elogRemap` rewrites a line's key in place; neither the key nor the per-line address cache notices (id-less rows).
- Fix: add `UNIT` and a counter bumped by `elogRemap` and `elogLoad`.

**10. Something new he will see, left as "confirm".** The red-box and "Info only" lines are keyed to an existing box: a programme item's name box for both (`ap:…prog`), a jet's remarks box (`fr:`). That box gains a gold dot and its bubble leads with "red box: off → on". By D1625 that is a picture first, with the four new sentences. Check too that no reader treats these as edits of the name or remark.

**11. Reads low or high, missing from §7.3 — never nothing.**
- Hex puts Bane on seat 1, moves him to seat 2, puts Ace on seat 1: the addresses chain into one group — 1, where D109 gives 2. Fix: join a seat's `k:` only with the men of that same line.
- Hex changes a remark on a row or input; Saber then deletes it herself: "1 new" on a thing she removed (D3466, own put-back). Fix: your own later removal settles lines under that id.
- A day template reads 1 plus one for each copied Blue/Red answer. Fix: fold a wholesale step's own lines into it.
- Reading 3 holds only for days apart: an Undo over Monday and Tuesday is one line, so Monday's press clears Tuesday. Say so when told to him.
- A man taken off and put elsewhere more than 1.5 seconds apart is two lines, so 2, where pending pairs it as 1.

**12. Stale after the build.** The scheduler page's lines at 49–57 still say "not built — [DRAFT-COUNT-HANDOVER]"; step 6 says nothing leaves the page. Name them for Astra's rule-line pass (D4037).

## Simpler
- Finding 6's one-line `fresh` rule in place of changing the window's line set.
- `SIGN_FOLDS_INTO_PUBLISH` built both ways is a second path to keep; build A, leave B as a skipped test until he answers.

**Verdict: build with the listed fixes.** The rule and its address table hold, and I found no count that cannot be cleared. Fix 1–2 before Astra starts, write 3–4 into §3.6, tell him 5–6, add 7's tests.