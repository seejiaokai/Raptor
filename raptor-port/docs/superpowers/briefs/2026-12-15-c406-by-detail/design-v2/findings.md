# The three reads' findings — what was done with each

For the revised design and plan in this folder (`design.md`, `build-plan.md`), 15 Dec 26. "§" is the revised design's
section; "step" is the revised plan's. "Drops with D4074" means the finding existed only because your own later change
could settle someone else's (the first design's §3.6), which his D4074 removed. **Checked** = I read the code named.
The last table is the blind read of this revision (`read-opus.md` in this folder) and what was done with it; where it
changed an earlier answer, the earlier row says so. **His D4076 (15 Dec 26) came after all of this; the table at the
foot says which answers above it makes moot or changes. The rows above are left as they were written.**

Where the reads disagreed, and which I took:
- **The move pairing** — Opus 5 and Fable 2 said share one pairing body between the window and the count; Astra 7 said
  the window's pairing cannot do the count's job at all. Took Astra's: the count pairs by the man and the day itself
  and shares nothing. That also removes the circular import Opus and Fable found, so their finding closes the same way.
- **The window's list for a moved input** — Opus 10 said tell him the list is cut; Fable 6 said do not cut it, make
  only NEW follow the day. Took Fable's: D4073 changes the heading's count alone, and less is removed.
- **Signatures and a publish before his answer** — Fable said build A and leave B as a skipped test; Opus 6 and 9 said
  build 5 and no switch. Took Opus's, as the brief says: nothing built ahead of his answer. (5 is the build's default,
  not a ruled total — the blind read of the revision, finding 7.)
- **The over-joined seat (1 where pending reads 2)** — Opus 11 said list it as "reads low"; Fable 11 said fix it. I
  first fixed it with a running number on each seat; the blind read of the revision (finding 8) called that more than
  the case is worth. **Now listed as "one low", not fixed** — Opus 11's way.
- **Your own delete of a row someone changed** — Fable 11 said your own removal should settle it. Not taken: D4074.

## Astra (`read-astra.md`)

| # | What it said | What I did |
|---|---|---|
| 1a | Marking one day can hide an Undo on another: a two-line step, one line seen through another day, then undone, read nothing | **Taken.** §3.5 now judges each line of a step against its own seen mark, not the step as a whole. Case 39 of §11; tests H-3, T-U9. |
| 1b | The week: a move seen, undone, one day marked, redone — the day reads 1 but the week's own pass can read 0 | **Taken.** §6.1: the week is the days' own counted lines taken together and grouped once. Case 40; tests H-4, T-U10; step 2.1 item 4. |
| 2 | A wave's label typed back hides its change to a night wave (same address, settled) | **Drops with D4074** — nothing settles. What is left is a count shape, not a hidden change: label and kind are one detail and read 1 (**checked:** `logEdit` gives every label line the one mark `wave`). Listed in §7.3 (low) and §10 reading 13; case 32; test T-S5. |
| 3a | A meeting's date range: Saber extending the end settles Hex's change to the start | **Drops with D4074.** Case 35; test T-S5. |
| 3b | The first plan's instructions for the times line named the wrong stored values | **No longer applies.** The start-and-end mark on the times line served only settling; it is not built (§5.3). |
| 4 | A note made public is caught by the typed-box rule first; editing its words then hides it. Check "whose" against the membership rule too | **Taken**, though with D4074 it can no longer hide anything. The table is now an ordered list, marked kinds first (§2); the note's switch gets its own mark `pub` (§5.4); "whose" comes before a man added (**checked:** the "whose" line carries the people mark's `pl` but not `one`). Tests H-1, T-S5. |
| 5 | Publishing one plan can swallow another plan's signatures under the recommended fold | **Taken.** The fold is not built (§3.7). If he picks it, it is limited to signatures after the day's last plan switch before that publish, and that limit is said in Q2. |
| 6 | Manage plans: renaming the live plan or deleting a saved one writes no line | **Taken. Checked:** `DraftsModal.tsx` calls `draftRename` / `draftDelete` with no line. W13, W14 in §5; step 1b; asserted directly in the audit test. |
| 7 | The window's pairing misses a man moved between two meetings (2, should be 1) and both halves of a swap between two crowds (4, should be 2) | **Taken. Checked:** `linesOf` pairs only two neighbouring person-key lines, one off and one on. The count pairs by the man and the day (§3.2). Cases 37, 38; tests H-7, T-M4, T-M7. |
| 8a | A Blue/Red answer, then its wave removed: 2 instead of 1 | **Taken.** The answer's line records its wave (§5.4), so it folds (§3.3). Where the writer cannot find the wave (a week not on screen) it still reads 2 — listed in §7.3. Case 42; test T-D6. |
| 8b | Dragging two in-time lines: the proposed order line would double the line that drag already writes | **Taken. Checked:** `reorder.ts moveInTime` writes the box's own line, old order → new. No order line for it (§5 W9; step 1b); the audit asserts exactly one line; test T-L5. |
| 9a | Step 2 removed the saved signatures and the input-date helpers while the old count still read them | **Taken.** New order (plan, "The order"): nothing is removed while its reader lives; `boxes` goes with the old count in step 3; the input-date helpers are not removed at all. |
| 9b | Run the failing tests against today's branch before changing the writers; several "red" tests already pass (seen-move Undo and Redo, separate days) | **Taken.** Step 3a: written and run on today's count first, results in the commit; T-U1, T-U2, T-U6 are marked "check", not "red" (**checked:** `changes-fresh.test.ts` already expects these). |
| 9c | "Keep the existing changes tests green" conflicts with their zeros for an unseen put-back and an undone publish; keep the squadron-separation checks | **Taken.** Step 3d names each file and each flip; `elogInputDays` stays, so those checks stay. |
| 10 | The phone cost test misses the expensive bookmark: 1,999 lines marked one by one, searched for every line | **Taken. Checked:** `isNewToMe` searches the list with `includes` per line. One set per pass (`newToMeFn`), used by the count and by the window's list (§9; step 2). T-K3 measures that case. |
| Closing: no stuck count | "No independent stuck count if the button marks every contributing unseen line" | **Kept true and re-proved** without settling (§7.2). |
| Closing: the History bubble | It already checks the dates on an input's own lines | **Checked** (`histbubble.ts` tests with `rowTouches`). Nothing to change; one test pins it (T-D1b). |
| Closing: the simpler order | Establish what each person has seen on each day, then group moves, inputs and deleted items; derive the week from those | **Taken** as the shape of §3 and of step 2.1 (`eOf` → `groupsOf` → the week from the days). Its middle step — "remove only the exact details they set" — is gone with D4074. |

## Opus (`read-opus.md` of the first design)

| # | What it said | What I did |
|---|---|---|
| 1 | "Your own later change" is not tied to the same day: signing Tuesday's box settles Monday's | **Drops with D4074.** Case 34; test T-S5. Its side point stands and is kept: in the week's count every key-based address carries its own date (step 2.1 item 3). |
| 2 | Seen change, then Undo and Redo both unseen, read nothing; D4073's words give 1 | **Taken.** §3.5 counts it; case 9; tests H-2, T-U4. Still a reading against the old built test, so he is told as **Q3**. |
| 3 | A line with two settle keys (start and end in one save) is undefined | **Drops with D4074** — no settle keys. |
| 4 | An Undo or Redo with no line on a day counts as "known" and hides; the Undo writer takes only `date`–`end` of its step's lines | **Taken. Checked:** `logReversed` adds `r.date`–`r.end` of its step's lines only. The writer is widened (§5.4; step 3b); §3.5 uses only the events that are on the day; an Undo line with no change line under it counts once (never hides). Test H-6. **Corrected by the blind read of the revision (finding 5):** for an input and a calendar note the writer already takes both dates from the record, so the widening closes no hole known today — it is kept as a guard, and T-U11 is a guard that is green today. |
| 5 | Plan step 3.2: exporting the window's pairing makes a circular import and brings the live labels in by the back door | **Taken**, by removing the dependence: the count has its own pairing and imports nothing from `changesmodel.ts` (step 2; T-K1 asserts it). |
| 6 | Folding signatures into a publish shipped as the default before his answer | **Taken.** The build's default is 5; no switch; Q2 says how his answer is wired (§3.7). |
| 7 | Crowd or seat decided without the live input rows: a ground row from an input reads as a fixed seat, and settling could then hide a change | **The hidden change drops with D4074.** The rest is kept as a check: `placeOf` is called with the key alone; the builder proves no person-key line is written on an input's row (step 2.1); if one is, it can only shift a count, never hide it (§3.4). |
| 8 | The audit test is too weak (a line exists, but not on the day changed) and too narrow (board and week only); a check in the command funnel across the whole suite is simpler and stronger | **Taken.** §5.2; step 1a: one checker on every command, each changed day needing a line on it, run in the audit test and across the whole suite; the audit's list widened to inputs, the request door, the Leave War, OIL, Quals. (Its day-finder and its timing were then corrected — the last table, findings 2 and 3.) |
| 9a | With 2 taken, §3.5 becomes one rule | **Taken** — §3.5 is those two cases, per line. |
| 9b | Drop the Q2 switch | **Taken** (see 6). |
| 10 | "That is D4049's own example" overstates it; dropping the meeting's Tuesday lines from Thursday's list is the designer's reading | **Taken, and the list is no longer cut** (see Fable 6). What remains is a reading — NEW follows the line's own day — told to him as **Q4**. |
| 11a | Lines with no person are never new; "Cleared N items of old clutter" would contradict row 23 if it has none | **Checked:** both writers stamp the signed-in person; that line has one. Said in §2. |
| 11b | Table order: "whose" is caught by the people row first | **Taken** — row 10 before row 12 (§2). |
| 11c | The union-find over-joins and reads low unlisted: Bane on seat 1, moved to SODB, Ace on seat 1 reads 1 | **Listed** in §7.3 (low), as this finding asked. (I first fixed it with a seat number; that was dropped on the blind read of the revision, finding 8.) Case 41 reads 1; test T-M6 pins it by name. |
| 11d | The person in an address should be the decoded man, never the raw callsign | **Taken, the other way round. Checked:** the stored `from` / `to` on a person line is already the person's id; the decoded value is his callsign of the day. The address uses the stored id (§2). |
| 11e | T-S5's "red today" is a guess | **Taken.** That test (the plan case) is now T-S8, marked "check"; every guess is marked "check". |
| 11f | T-K3's 15 ms limit may flake on GitHub | **Taken.** T-K3 gates on work done, prints the time, and fails only past 200 ms (§9; step 2.2). |
| 11g | The scheduler page's "not built" markers go stale | **Taken.** Step 4 lists them for the host, for Astra's rule-line pass (D4037). |
| Sound | Clears by §7.2 once 4 is fixed; moves once; crowds by the man; the fold; one input once; the `whole:` mark; the publish exception; `main` first | **Kept.** The `whole:` mark's reader changed: it was the plan wall for settling; it is now the fold of a wholesale change's own step (§3.3). The publish exception's ground was checked in code (`schedPostRestore`). |

## Fable (`read-fable.md`)

| # | What it said | What I did |
|---|---|---|
| 1 | Step 2 breaks the branch: it removes `boxes`, `elogInputDays`, `inputDetail` while `changesmodel.ts` still reads them | **Taken.** New order; `boxes` goes in step 3 with its reader; the two helpers stay for good. |
| 2 | Step 3.2 cannot be built as written: the pairing is taken from a module the import list forbids, then re-exported back — a cycle | **Taken** (see Opus 5). The pairing is step 2.1 item 3, written whole inside the new module. |
| 3 | A line with two settle keys: built as "any key matches" it hides the start | **Drops with D4074.** |
| 4 | Settling against a line an Undo brought back | **Drops with D4074.** The steps are kept as case 36 and test T-S7, which now only asks whether D148 lets that Undo through and that both details count if it does. |
| 5 | A reading inside Q2: "your own publish settles them" — two decisions in one question | **Taken.** That clause is gone: by D4049 and D4074 Hex's four signatures still count after you publish. Told to him by itself as **Q6**; reading 10 of §10. |
| 6 | The window's list changes and he is not told; simpler: keep the list, make only NEW day-true | **Taken as proposed.** §6.3; step 3c (one line in `linesFor`). The list, `elogRowsForDates` and its helpers are untouched. Told as **Q4**. |
| 7a | The audit asserts a line exists, not that it is on the day changed | **Taken** — the checker's rule (§5.2; step 1a). |
| 7b | Nothing tests "no change is hidden"; T-K2 only proves the count clears | **Taken.** T-K2 now also keeps a picture of each day at each "Mark all as seen" and requires at least 1 on any day another person has since changed (step 3a). (The picture is what the day shows, and Logic and Quals changes are left out — the last table, findings 1 and 4.) |
| 8 | Publish and withdraw recognised by their words | **Taken.** Marks `ver:pub`, `ver:wd` (§5.4; step 3b). |
| 9 | The memo key: no squadron (two full histories look alike), and a renumbered key is not noticed | **Taken. Checked:** `elogLoad` sets the next number from the length, and `elogRemap` rewrites keys in place. The key gains the squadron and a change number; the per-line cache is dropped (§9; step 2). Test T-K5. |
| 10 | The red box and info-only lines are keyed to an existing box: it gains a gold dot and its bubble leads with the new line — a picture first; check no reader treats them as edits of the name | **Taken.** §5.1 marks every new line "needs his look first", says what the keyed choice brings on screen and names the other way; step 1b has the builder report what each key reader does, and says what to build if one reads it as a change of the name (no key). |
| 11a | Bane on seat 1, moved to seat 2, Ace on seat 1 chains into 1 | **Not fixed — listed as "one low"** (§7.3; see Opus 11c and the blind read of the revision, finding 8). |
| 11b | Hex changes a remark; Saber deletes the row herself: "1 new" on a thing she removed; fix: your own removal settles it | **Not taken — D4074**: your own change settles nothing. Listed in §7.3 (high); test T-S6. |
| 11c | A day template reads 1 plus one for each copied Blue/Red answer | **Taken.** A wholesale change takes its own step's lines (§3.3). A reading of mine (11 of §10), told to him. Case 43; tests H-8, T-N2. |
| 11d | Reading 3 holds only for days apart: an Undo over Monday and Tuesday is one line | **Taken. Checked:** `logReversed` writes one line per run of neighbouring days. Said in §3.5, reading 3 and **Q5**; test T-U6b. |
| 11e | A man taken off and put elsewhere more than 1.5 seconds apart is two lines, so 2, where pending pairs it as 1 | **Fixed.** The count's pairing has no time limit (§3.2): 1. Reading 12 of §10; test T-M8. |
| 12 | The scheduler page's lines still say "not built"; name them for Astra's rule-line pass | **Taken** (step 4). |
| Simpler 1 | Finding 6's one-line rule in place of changing the window's line set | **Taken.** |
| Simpler 2 | The both-ways switch is a second path to keep; build A, leave B as a skipped test | **Taken in part:** no switch and no second path. But the side built is the default 5, not A — nothing is built ahead of his answer; A is the "to do" test T-P1b. |
| Sound | No stuck count; the heading and tab on one day test; `markSeen` by line id; publish and withdraw are real lines; the helpers exist | **Kept.** |

## Found while revising, not in any read

| What | Where it went |
|---|---|
| An input's people line does not say "added" or "taken out" in any field but its words — the direction has to come from the membership before and after, which the line already stores (`pv`) | §2 row 12; step 2.1 |
| The old count reads any `pl` on a keyless line as a place, so the new marks on existing lines would change it if added early | §5.4; they land in step 3 with the switch |
| The window's own list pays the bookmark's cost too, not only the count | §9; step 3c |
| The week's drag of a man to another day writes no line on the day he reaches (chat 379's walk; [DRAFT-COUNT-PREEXISTING] (5)) | W12 in §5; step 1b |
| D4074 changes six numbers the first design's cases gave as "nothing" | §11, the bold rows; step 3d names the tests |
| Three more changes that write no line — a calendar day remark set or cleared (W15), a note's people reordered (W16), a day's calendar notes reordered (W17) — found by a separate check (the side-by-side comparison, D4075), each checked in the code | design §5, §5.1, §7.1; plan steps 1a, 1b, 2.1; tests T-L6–T-L8 |

## Blind read of the revision (a fresh Opus, `read-opus.md` in this folder — verdict "build with the listed fixes")

| # | Finding | What I did | Where |
|---|---|---|---|
| 1 | A hidden change: a Logic-page change can empty a day's sign-off boxes (a signature stands only while the day would earn the same OIL), and the Logic page writes no line on any day — so the heading reads nothing | **Taken; not settled alone, as the host asked.** Named as a limit and filed with [HIST-PER-PAGE]; put to him as **Q7** with both ways — (a) a named limit, (b) the Logic change writes a line on each day whose signatures it empties — each with its example and cost; I recommend (b); **the build does (a) until he answers.** The bullet "the change that caused it is what counts" now says "where that change wrote a line". T-K2 leaves Logic changes out; T-K6 pins the limit by name and first asserts the boxes do show empty. **Checked:** the comment in `publish.ts currentBindNow` naming the OIL part of a signature; no history line is written from the Logic page's files. **Not checked:** the signature check itself, nor run. | design §3.7, §5.2, §7.1, **§8.4 (new)**, §10 reading 19, case 46, Q7; plan: "Not built until he answers", step 1a, T-K2, T-K6, step 4 |
| 2 | The checker's day-finding, lifted from the Undo's loop, gives no day for a day's book or a day's title — so W13 and W14 would not go red, and §7.1 point 1 claims too much | **Taken. Checked:** `logReversed`'s loop names neither `sched.book` nor a plan record other than a calendar note. The checker has its own finder covering both; `logReversed` is left as it is; W13 and W14 are also asserted directly; §7.1 point 1 now says what the checker covers and what it does not. | design §5.2, §7.1; plan step 1a |
| 3 | The checker runs too early: lines written just after their command are kept by a later command of the same turn; checking in the commit callback reports false omissions | **Taken. Checked:** `editlog.ts hold` and the note on a turn's step in `changelines.ts`. The callback only collects; the check runs in `afterEach`, after `elogFlush()`. | design §5.2; plan step 1a |
| 4 | T-K2's picture compares the stored record, which can change with nothing visible changing (hidden row ids minted) | **Taken.** The picture is what the day shows — the app's own drawing of the working copy, its inputs as printed, its boxes as shown, its issued version. Quals and Logic changes are left out of Hex's random edits. | plan T-K2 |
| 5 | T-U11's "the note: red" will not be red: the Undo's writer already takes both dates from the record; Opus 4's widening closes no hole known today | **Taken. Checked:** `logReversed` takes an input's span before and after and a calendar note's date before and after. T-U11 is a guard, green today, and says so; the widening is marked a guard, to be dropped if it reddens anything. | plan T-U11, step 3b |
| 6 | `changes-fresh.test.ts`'s "alternating" test still holds the replaced rule (Hex reads 1 because he has since set Saber's P1 himself) and is not named | **Taken. Checked** at line 144: under D4074 Hex reads 2. Named in step 3d, to be retitled D4074. | plan step 3d |
| 7a | "5" for four signatures and a publish is called "as ruled"; D4073 says that total needs a separate rule | **Taken.** Everywhere it is "the build's default until he answers", each line counted by its own ruling; marked as my reading. | design §3.7, §7.3, §10 (table and reading 15), case 22, Q2 |
| 7b | §10 cites "the line's own dates" as D4049; in D4049's row that part is the agent's reading | **Taken.** The table splits the ruling (a change shows on the day it was made for) from the reading (that day is the dates on the change's own line); reading 16. Already told to him under D4049, so told again, not asked again. | design §10 |
| 7c | §3.5's "latest event you saw" cancels a change and its Undo when you saw only the Undo — against D4073's literal "cancel only if you saw neither" | **Taken.** Marked as my reading in §3.5 with the reader's own example; reading 17; put to him as **Q8** (recommended: nothing — the day is as she knew it). | design §3.5, §7.1 point 2, §7.3, §10, case 47, Q8; plan H-13 |
| 7d | §3.3's "a row you added, then filled in by someone else, counts one per detail" is a reading | **Taken.** Marked; reading 18; told to him with the design. | design §3.3, §10 |
| 8a | In the week's grouping, moves are paired by the man only and the seat numbering runs across days: a man moved Tuesday → Thursday reads 1 in the week though 1 on each day | **Taken.** Pairing is by the man and the day in the week too: 1 on each day, 2 for the week. | design §3.2, case 48; plan step 2.1 item 3, H-7, T-M9 |
| 8b | Simpler: the seat numbering exists only to make case 41 read 2; dropping it gives one case that reads one low | **Taken.** The numbering is dropped. Case 41 reads 1 where pending reads 2 — listed in §7.3 (low), pinned by T-M6. Never nothing. | design §2 row 17, §3.2, §7.3, case 41; plan step 2.1, T-M6 |
| Note 1 | `chgDayHasLines` reads the live inputs; its memo on the new count's key is safe only while every move of an input writes a line | **Taken.** That one function's memo keeps the store's version. | design §9; plan step 3c |
| Note 2 | Step 1b asks the builder to report how the pending list reads a red box line keyed on a name box, but not what to do if it reads it as a change of the name | **Taken.** Then the two lines are written with no key, their row in the place mark, filed under "The day"; the builder says which way was built, and the choice goes into his look. | plan step 1b |

## After his D4076 (15 Dec 26) — which answers above it makes moot or changes

D4076: a publish and the signatures it used count nothing in "N new", your own publish included; other unseen changes
still count; an Unpublish before you look reads "1 new". It replaces D3957 and narrows D4049 and D4074. One line each.

| Finding above | What D4076 does to it |
|---|---|
| "Where the reads disagreed" — signatures and a publish before his answer (build A, or build 5 and no switch) | **Moot.** He chose neither: nothing counts. Built as design §3.7; no default is left. |
| Astra 5 — publishing one plan can swallow another plan's signatures | **Changed, not moot.** The fold into a publish is gone, but "the signatures a publish used" meets the same wall: a signature line does not say which plan it was made on. The same limit is kept — back to the day's last saved-plan line — now as Fable's reading R1 (design §3.7, §13); test T-P9. |
| Opus 6 — folding signatures into a publish shipped as the default before his answer | **Moot.** He has answered; the build's default of 5 is gone. |
| Opus 9b — drop the Q2 switch | **Moot.** No switch was built and none is needed. |
| Opus "Sound" — the publish exception | **Changed.** It is no longer "a publish never cancels with its Undo". A publish that stands counts nothing; one that was undone reads 1, as an Unpublish does (design §3.5 — Fable's reading R6); tests H-5, T-U5. |
| Fable 5 — "your own publish settles them" taken out of Q2, and answered "4 new" as Q6 | **Reversed by his ruling.** Your own publish does stop the signatures it used counting. Q6 is answered "nothing"; reading 10 is settled; test T-P5 now expects nothing. Fable's point that it was a second decision stands — he ruled on it by name (his page's P4). |
| Fable "Simpler 2" — no both-ways switch; the default 5 built, A left as the "to do" test T-P1b | **Moot.** T-P1b is deleted; T-P1 expects nothing. |
| Fable 7b and the blind read's finding 4 — T-K2 requires at least 1 on any day whose picture differs | **Changed.** A day that went out differs — its tag and its four spent boxes — and by his ruling shows no count. T-K2 compares such a day without its tag and boxes (plan step 3a). "No change is hidden" has this one ruled exception (design §7.1, §13). |
| The blind read's finding 7a — "5" must be called the build's default, not "as ruled" | **Moot.** The total is ruled now: nothing. Every "5 until he answers" is gone from the design. |
| The blind read's finding 1 — a Logic-page change that empties the boxes (Q7) | **Unchanged.** D4076 is about a publish; the Logic limit stands and Q7 stays open. |
| Opus 2 — a seen change, then its Undo and Redo unseen, reads 1 (Q3) | **Narrowed for one kind of line.** A publish undone and redone stands again and counts nothing (R6). Every other change reads 1 as before. |

**Found while revising for D4076, not in any read**

| What | Where it went |
|---|---|
| An amendment going out writes the same "Published — …" line as the Original, and "AL n withdrawn" the same kind as "The Original withdrawn" (**checked:** `changelines.ts boundaryLines`) — so "a publish" in the count is every version going out | design §3.7 R4, §13; test T-P11 |
| An undone publish empties the boxes of every saved plan of the day, "the same as the Unpublish button" (**checked:** the comment at `sched-commit.ts schedPostRestore`) — so Undo of a publish is read as an Unpublish | design §3.5, R6 |
| "Sign-offs cleared" is a line that names no detail, not a signature — it still counts when a publish follows | design §3.7 R3; K3; test T-P10 |
| The publish and its signatures still wear NEW in the window while the heading shows no count | design §6.2 R5; K1 — it bears on Q1 |
| Published, unpublished and published again reads 1 on a day that is out | design §7.3; K2; test T-P10 |

## After his D4077 (15 Dec 26) — what it changes above

D4077 ("K1 B"): the publish and the signatures it used are never marked NEW and never sit in "New to you"; "All
changes" lists them. It narrows D170 and D4047 and replaces the design's reading R5.

| Finding above | What D4077 does to it |
|---|---|
| "Found while revising for D4076" — the publish and its signatures still wear NEW in the window while the heading shows no count (R5; K1) | **Reversed by his ruling.** They are never NEW. Built as design §3.7 "Spent lines" and §6.2; tests T-P1, T-P12, T-P13, H-15. |
| Opus "Sound" and the D4076 row on a publish undone (R6) | **Narrowed.** The publish line is never NEW, undone or not; the Undo's own line is what shows as new and what the button clears (design §3.5, §7.2; test T-U5). |
| Astra 10 — the bookmark's cost when the oldest line is unseen and later ones are marked one by one | **Would have come back.** A line that is never marked stops the bookmark for good. The bookmark now steps over those lines (design §9; plan step 3c; test T-P14). |
| Q1 — the tab's number against the heading's | **Unchanged, one case fewer.** On a day that went out the two agree whichever way he answers. Still differing: several lines on one detail (Q1 itself), and a change and its Undo that cancel (design §13, R10). |

**Found while revising for D4077, not in any read**

| What | Where it went |
|---|---|
| "Mark all as seen" moves the bookmark only until it meets an unmarked line of someone else's (**checked:** `state/changes.ts markSeen`) — a never-NEW line would hold it back for good | design §9; plan step 3c, T-P14 |
| Neither a signature's line nor the publish line carries a key (**checked:** `oilsign.ts` 61, `changelines.ts` 628), and the History bubble asks of no line whether it is new — so no dot or bubble needs its own change | design §6.1 |
| After an Unpublish or an Undo the four boxes are empty, so his reason (the boxes show who signed) does not hold there; the used signatures are read as staying seen | design §13, R7; tests T-P7, H-15 |
| A publish undone and redone leaves two ordinary lines, the Undo and the Redo, NEW under a heading with no count | design §13, R8; case 58; test T-U5 |
| Under Q1's "A", a change and its Undo that cancel would read nothing on the tab above two NEW lines — the picture he called weird | design §13, R10; §12 Q1's note |
| The window on a day that just went out shows an empty "New to you"; which tab it opens on was not checked | design §13, R11 |

## After his D4079 (16 Dec 26) — what it changes above

D4079 (his P2, "B"): a change to an input counts on the day the input is on now — it follows the input through later
moves, worked out from the history lines alone. It replaces the "day it was made for" part of D4049; D4049's signature
part stands.

| Finding above | What D4079 does to it |
|---|---|
| "Where the reads disagreed" — the window's list for a moved input (Opus 10: tell him the list is cut; Fable 6: keep the list, make only NEW follow the line's own day) | **Reversed for the NEW mark, kept for the list.** NEW now follows the input, not the line's own day: on the day the input moved to, the line is listed NEW; on the day it left, it is still listed, without NEW (design §6.3, R21; J1). The list is still not cut — it is widened by one rule. |
| Opus 10 — "that is D4049's own example" overstates it | **Moot.** D4049's "day it was made for" part is replaced; the example (case 19) now reads the other way, by his own answer. |
| Fable 6 — keep the list, make only NEW day-true; told as Q4 | **Q4's case is answered.** Built as design §3.1 "Where an input is now" and §6.3; tests T-D1, T-D7 to T-D15, H-16. |
| Blind read 7b — "the line's own dates" is the agent's reading of D4049, not his rule | **Narrowed.** That reading (10, reading 16) now holds only for lines that are not an input's. |
| Blind read 8a — a man moved Tuesday → Thursday is never paired across the two days | **Unchanged.** A man is not an input; his lines stay on their own days (R24). An input's people line is paired on the day the input is on now. |
| Opus 4 / T-U11 — an Undo's line reaches every day its step's lines are on | **Unchanged, one addition.** For an input's line that has followed its input, its Undo and Redo lines are judged with it, whatever dates they carry (design §3.5, R20; test T-D12). |

**Found while revising for D4079, not in any read**

| What | Where it went |
|---|---|
| The History bubble and the gold dot on an input's row show only the lines whose own dates touch the row's day, found by the input's present id (**checked:** `histbubble.ts storyOf`, `seatInputLines`, `refreshHistDots`) — after P2's move the meeting's Thursday row would not tell Hex's remark | design §6.1, R22; plan step 3c; test T-D1b. The earlier "nothing to change in `histbubble.ts`" is withdrawn |
| The window's list finds a moved input's lines through the live input (**checked:** `elogInputDays`); for an input moved and then deleted there is none, so the heading could count a line its window does not list | design §6.3 (the widening), §7.2; plan step 3c; test T-D9 |
| A Leave War move can file the leave under a new record; its line names the new id first and the old ones after (**checked:** the war's writer in `changelines.ts`) — an earlier line carries the old id | design §3.1 rule 7, R18; test T-D14. A leave moved in part reads low on the days that stayed — §7.3 |
| A move line has two halves: the days reached follow the input, the days left stay | design §3.1 rule 4, R14; case 62; test T-D10 |
| A meeting made longer by the looker after someone else's change now counts on the added day too (case 35 reads Friday) | design §7.3 (high), R16; test T-D15 |
| A followed line keeps the words it was written with, naming the old date, while listed NEW under the new day | design §13 ("The line's own words are not changed") — for the host to show him |
| Only inputs follow; a calendar note changed and then moved stays on the day the change was made for | design §13, R24; J2 |

## After his D4130 to D4139 (16 Dec 26, "all as recommended") — what they change above

D4130: the "New to you" tab shows the day's "N new" (replaces D3958). D4131: a withdrawal overtaken by a later publish
still counts and stays NEW. D4132: "Sign-offs cleared" before a publish goes with it. D4133: an unseen change and its
Undo, and a publish's unseen Undo and Redo, are never NEW. D4134: an OIL setting change that clears signatures writes
a line on each such day. D4136, D4137, D4138: design Q3, Q5, Q8 as built. D4139: the smaller points.

| Finding above | What the rulings do to it |
|---|---|
| Q1 — the tab's number against the heading's (the D4077 table's last row) | **Answered, D4130.** The tab shows the count. With D4133 it reads 0 exactly when it lists nothing (design §6.2); tests T-T1 to T-T4, T-K2 (e). |
| "Found while revising for D4076" — "Sign-offs cleared" still counts when a publish follows (R3; K3) | **Reversed by his ruling, D4132.** It is used by the publish and spent; a new mark `clr:signs` tells it from the lines alone (design §2 row 5b, §3.7 step 3; H-14, H-15, T-P16). |
| "Found while revising for D4076" — published, unpublished and published again reads 1 (K2) | **Confirmed, D4131.** Built as it was; test T-P15. |
| "Found while revising for D4077" — a publish undone and redone leaves two NEW lines under no count (R8); a cancelled pair under Q1's "A" (R10) | **Reversed by his ruling, D4133.** A line is NEW only where the count rests on it (design §3.5 "Which lines wear NEW"); tests T-U3, T-U5, H-17. |
| "Found while revising for D4077" — which tab the window opens on was not checked (R11) | **Checked.** The History button opens it on "All changes" (`ui/html.ts` ~1972). Nothing to build. |
| Blind read's finding 1 — a Logic-page change that empties the boxes (Q7); the "Unchanged" row of the D4076 table | **Answered, D4134.** The limit is gone: a writer with two moments (design §8.4); T-K6 replaced by T-O1 to T-O6. |
| Opus 2 (Q3); reading 3 (Q5); reading 17 (Q8) | **His rule now** — D4136, D4137, D4138. |
| Astra 10, and the D4077 row on the bookmark | **Comes back for D4133's lines, and is closed again.** A line never shown as new is never marked. It cannot be stepped over one line at a time — a change marked without its Undo counts (D3466) — so a press marks every quiet step whole (design §9, R33; H-19, T-Q4). |

**Found while revising for D4130 to D4139, not in any read**

| What | Where it went |
|---|---|
| "Sign-offs cleared" is written with no mark at all (**checked:** `ui/interactions.ts` ~1935) — the count could not tell it from any other line that names no detail | design §5.4 (`clr:signs`); plan step 3b |
| A box is never emptied by a setting change: it shows empty while what it was signed for no longer matches, and shows the name again if the value is put back (**checked:** `publish.ts signShown`) | design §8.4, R31; test T-O5 |
| The line for a week nobody had open must name who changed the setting; whether the Logic record keeps that was **not checked** | design §8.4, R30; plan step 1b (report, or BLOCKED), T-O3 |
| D4138's own example cannot be pressed as told once D4133 holds — with nothing of the move seen, Monday's button is greyed; the result on Tuesday is the same | design §3.5, §13 "For the host to confirm"; test T-U12 |
| D4133's rule sentence and D4139's "undoing a publish gives 1 new" meet on a publish and its Undo | design §3.5, §13 "For the host to confirm" — D4139 taken for a publish |
| R7 (a used signature stays not NEW after an Unpublish) is accepted by D4139 only where the signatures had been marked seen | design §13, R7 — still Fable's |
| D4133 says nothing of a Redo after an unseen change and its Undo, nor of a publish's Redo after a marked Undo | design §13, R25, R26; tests T-Q3, T-U5 |

## After his D4141, D4142 and D4143 (16 Dec 26) — what they change above

D4141 (his own answer to J1): a change to an input is listed on the day the input is on now, with a quiet note under
it saying where the input was, and not on the day it left; the move's own line stays on both days; the note stays
after NEW goes; its words are not settled. D4142: for everyone, seen or not. D4143: the input's whole history, the
filing too.

| Finding above | What the rulings do to it |
|---|---|
| "Where the reads disagreed" — the window's list for a moved input (Opus 10: tell him the list is cut; Fable 6: keep the list); the D4079 table's first row, "the list is still not cut — it is widened by one rule" | **Reversed by his ruling.** The list is cut for an input's line: it asks the count's one day test and nothing else (design §6.3). R21 and J1 are closed; tests T-D1, T-D16 to T-D23. |
| "Found while revising for D4079" — the window finds a moved input's lines through the live input, so a moved-then-deleted input needed a widening | **Replaced.** The list no longer asks the live input for an input's line, so no widening is needed (design §6.3 rule 2; T-D9). |
| "Found while revising for D4079" — a leave moved in part reads low on the days that stayed (R18, §7.3) | **Closed, by a change to the placing rule (Fable's reading, R35).** With the list cut, the old rule would have taken the line out of the history of days the leave never left — the gap Astra's view named. Where a line is now is its own days, less the days each later move left, plus the days each reached (design §3.1 rule 3, §7.1; H-16 (l), T-D17). It changes a count D4079's design gave. |
| "Found while revising for D4079" — a followed line keeps the words it was written with, naming the old date | **Still for the host to show him — now with the note under it** (design §5.1). |

**Found while revising for D4141, not in any read**

| What | Where it went |
|---|---|
| Today's list takes any line whose own dates touch the day (**checked:** `elogRowsForDates`), so the old day would go on listing a followed line unless the list's own rule changes | design §4, §6.3; plan step 3c |
| The History button's test (`chgDayHasLines`) reads the live inputs; left alone it could part from the list | design §6.3 rule 6, R34; test T-D22 |
| The war's "moved" line names the days left and the days the moved piece landed on, never the days of a piece that stayed (**checked:** `warInputLines`, read not run) | design §3.1 rule 3; plan step 2.1 item 8 (BLOCKED if the line differs) |
| After two moves the first move's line is listed on the day it left and the day the meeting is on now — the middle day lists only the move away | design §6.3 rule 3, R34; test T-D7 |
| The note is new on screen: its picture and words come before its drawing is built; where a line is listed does not wait | design §5.1; plan "Open, and not built ahead" |
| D3501 ("every line of the window stays") and D4073 ("changes the heading's count alone") beside D4141 | design §13 "For the host to confirm" — said, not settled |

## After his D4144 and D4146 to D4150 (16 Dec 26, round 10, "all as recommended") — what they change above

D4144 (look only): the note's words, `‹name› was on ‹days›` — the hold on drawing the note is dropped. D4146 (J2
"B"): a calendar note's change follows the note; its lines carry the note's id. D4147 (R14), D4148 (R22 — the bubble
shows the whole history with the same note; R38 not taken), D4149 (R35), D4150 (every other folded reading from R7
to R39, as worded on his page).

| Finding above | What the rulings do to it |
|---|---|
| The D4079 table — "only an input follows its moves" (R24), and J2 | **Narrowed by D4146:** a calendar note follows too. Design §2 row 15b, §3.1 "A calendar note follows its moves", §5.4; plan step 2.1 item 8, step 3b, H-16 (p), T-D25. |
| The D4141 table — "the note is new on screen: its picture and words come before its drawing is built" | **Closed by D4144.** The note is drawn in this build; T-D27 holds the words for a titled input, an untitled one and a calendar note. |
| The D4141 table — the note not in the History bubble (R38) | **Reversed by D4148.** `histbubble.ts` draws the note; T-D24. |
| Every row above that ends "Fable's reading" for R7 or R12 to R39 | His rule, replaced or not taken — design §13 marks each with its ruling. |

**Found while revising for round 10, not in any read**

| What | Where it went |
|---|---|
| A calendar note's lines carry no id, no key and no `pl` today (**checked:** `noteLines`), and a note has never been one detail — each line counts by itself | design §3.1, R40: the mark is for following, not an address. Hex rewording and dragging a note himself reads 2 where a meeting reads 1 (D4147) — said to the host, not settled |
| Whether every door moves a calendar note by changing its date in place (**not checked**) | plan T-D25 asserts the lines first; BLOCKED if a door takes the note away and adds it again |
| "A mark on lines already written" can be read two ways | design §13, R42 and "For the host to confirm" |
| The bubble grows by a line for each note; D4144's pictures were of the window | plan step 3c (geometry gate, report the height); design §13 "For the host to confirm" (D1625) |
| A moved-then-deleted input has no live name for the note | design §13, R46; T-D27 |
| No row D4145 in the full rows on this branch | said to the host |

New readings, each Fable's: R40 (a calendar note's mark is no address), R41 (which of a note's lines follow), R42 (a
note's line written before the mark), R43 (the plain word "Note"), R44 (the note in every state of the bubble), R45
(a note's Undo, other week and removal as an input's), R46 (the name of an input that is gone).
