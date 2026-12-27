# [PLAN-GATE] No walk and no risky build starts on a plan nobody else has checked (his D4640, 27 Dec 26; chat 616), version 1

His words: `../briefs/2026-12-27-one-standard-his-go.md`. It stands beside the page check ([ASK-GATE], `2026-12-27-ask-gate-clearance-design.md`), uses its search, its store and its way of knowing a reviewer, and changes nothing in it. **Where a number comes from:** a run names its file; *estimate* means worked out, not run.

## 1. What went wrong, and what is wanted
On 27 Dec a walk plan of 53 scenarios said "Every EXPECTED line was held against its ruling's row". Three were not: scenarios 11 and 12 expect "Nothing to redo." where another squadron still has something to redo, so D4248 has the arrow name that squadron; 15 expects a question that D3413 asks only when the form would close. Three correct behaviours came back as faults. On 20 Dec a chat added steps to a walk from memory, without the rule's limits, and two more did.
The sentence "all checked" could not be checked by anybody. So: the pass comes from a helper that did not write the plan, it carries the ruling's own words, a program checks that those words stand in that ruling, it belongs to the exact text it was given for, and without it the walk or the risky build does not start.

## 2. How it goes, from the chat's side
1. It writes the plan as today, in any layout. `node raptor-port/scripts/plan-gate.mjs check <plan.md>` cuts it into parts, lays his rulings beside each part and writes **the checker's order**; it prints the one line to start a helper with.
2. A fresh helper, started with that line, goes through every part and reports one line or more for each: AGREES, BREAKS or PRESS.
3. The chat mends what is held and runs `check` again: only the parts whose text changed go to the helper, the same one or a fresh one.
4. A walker's order names its plan on a line of its own, `Plan: <path>`. With every part passed the walk starts; otherwise it is refused, with what is lacking.
5. A risky build: `plan-gate.mjs build <plan.md>` ties the plan to the branch. A small fix in a risky place: `plan-gate.mjs build --small "<why>"`, once a branch, which the closing report will show.

## 3. A part, and its pass
**A part** is a stretch of the plan under one heading, or from one numbered scenario ("**11. …**") to the next; one over 4,000 letters is cut at an empty line or between table rows. A stretch under a heading that begins "Progress" is no part of the plan: what is written there while building changes nothing. Its name on the order is `U1`, `U2` …, with its heading beside it.
**A pass is kept by the mark of the part's text** (white space squeezed), not by the plan's: an unchanged part keeps its pass in the next version, in a copy, in another chat; a changed word loses it. So "only the changed lines are checked again" is no rule somebody has to follow. The order for the changed parts gives the whole plan's path and asks what else in the plan the change touches; a BREAKS on a part that had passed takes its pass away.
**Rulings recorded since a pass** do not take it away (as for pages, D4599 §2.4).

## 4. The checker's order, written by the program
For each part to be checked: its text whole, then beside it, each with its rule sentence and which later rulings changed it:
- **named**: the rulings the part names;
- **tied**: those that a named one's row says changed it, and those whose rows say that a named one changed them. D4248's row says "NARROWED BY D4590", and the wrong scenarios named D4590: this is what puts it on the order;
- **found**: the nearest by the search for the part's own words, six at most, not named or tied.
The whole rows of all named and tied rulings stand at the end, to 150,000 letters; past that, the command that prints a row.
**What it is told to do**, for every expected answer or requirement in the part, in this order:
1. Say to itself what stands just before the press: who, which squadron, what was changed elsewhere, which window is open with what in it. The steps earlier in the same scenario count.
2. Find the ruling that speaks of that very case, its "only if", "unless" and "when" included, and whether another ruling speaks of it too.
3. Compare word for word where the screen's words are given.
4. Then one line: `U11 AGREES D4590 "<six or more words of the ruling>"`; `U11 BREAKS D4248 "<its words>": step 2 should read …`; or, where no ruling settles what the app does today, `U11 PRESS: step 2, press … and see whether …`. A part that expects nothing: `U3 AGREES none: <why>`.
**PRESS** is his "pressed in the app first". The chat, or a helper of its, presses it, and writes in the plan `PRESSED: <what was seen> (<picture>)`; or it turns the line to RECORD, which asks the walker to write down what he sees and expects nothing. Either way the part's text changed, so it is looked at again.

## 5. Whose word counts, and what the program checks itself
A helper whose first instruction begins with the program's own sentence and names this order; that opened the order; that is no copy of the chat; that wrote no version of the plan with the file tools (as for pages: §4 there, the same code). Of its report the program checks, before it is taken:
- there is a line for every part on its order;
- every quotation of six words or more stands in the row of the ruling it is given for;
- an AGREES of a part that names rulings carries such a quotation.
What fails is sent back once, with what is lacking; the second time the parts that lack it stay unchecked. A part passes on AGREES by a helper that counts, with no BREAKS or PRESS on it in the same report; the newest report on that text that counts decides, but a BREAKS is lifted only by a changed text or by the helper that said it.
It cannot see whether the thought behind a line was good. Asking for the ruling's words makes a tick without reading dearer than reading.

## 6. The doors
| Door | What starts there | How it is known |
|---|---|---|
| `Agent`, `start_session` | a walker on this PC, or in its own chat | its order says so in its first 600 letters ("You are walker 2", "You walk the running app"), or the one file named there does |
| `RemoteTrigger` (create) | a walker in Claude's cloud | the same, or the name ("Cloud walk …") |
| `Bash`, `codex exec` | Astra's own walk | the order's file, handed in by `<` or `--order` |
| `Edit`, `Write`, `MultiEdit` | a build, by the chat or a helper of it | the file is on the list of risky places |
Tried on the 4,842 real orders of 13 to 27 Dec (`D:/raptor-work/616/tools/walkers.mjs`): 146 cloud walks, some 40 walkers on this PC and one of Astra's were known by such words; the wrong ones among them (a reader of a walking guide, a helper that sends orders) begin with another role, which is looked at first. The final figures go in the evidence sheet.
**The order must not say more than its plan.** Walkers are often handed their scenarios whole. A line of the order that holds EXPECTED must stand in the plan, white space and marks aside; else the order is refused, with the line. (Three steps added at the last moment made the faults of 20 Dec.)
**Risky places** (D4341's list): sign-in and permissions (`state/accounts`, `auth`, `perms`, `lastadmin`, `holderbase`), saved data (`storage/`, `state/persist`, `sched-commit`, `weekrows`, `rowmap`, `settingsrows`, `people-settings-*`, `person-delete`, `roster-*`), the published record (`engine/publish`, `canonical`, `verid`), OIL (`engine/oil*`), the rules engine (`engine/validate`, `rules`, `avail`), undo (`state/history`, `undo-wire`, `changebatch`), the Leave War's store and approvals, and the guards themselves (`.claude/hooks/`, the scripts they run). No test file. The list stands in one place, in the program.
**A small fix there** needs one command with its reason, once a branch. He was told small fixes are left alone: they need no check, only that line, and the report will name it.

## 7. When it cannot check
- **It breaks** (an error inside, a store that cannot be read, a plan that cannot be opened): the call goes through, for a broken guard must not stop all work, **and the chat is handed the words "NOT CHECKED: the plan check did not run for this walk" and it is kept in the log**, so that the report prints it. The line in the settings that starts it prints the same words when the program itself does not start.
- **No helper can be had:** his own typed words "start it unchecked", his whole message, let by the plan this chat was last refused, for a day; kept as NOT CHECKED. In an unattended run the walk waits and the run goes on with the rest (D596).
- **Not covered, and said so:** a walk by the chat itself with no walker; a walker started by a message to a helper already at work (`SendMessage`); a file changed by a script and not by the file tools; Codex as the main chat, which has no such guards; a chat in the cloud. The report ([REPORT-PRINTED]) counts the walks from the chat's own log, so one that came by such a road prints NOT CHECKED.

## 8. The code
`raptor-port/scripts/plan-gate-lib.mjs` (rules alone, no disk): `partsOf`, `tiedTo`, `order`, `linesIn` (a report read), `standing`, `walker`, `risky`. `raptor-port/scripts/plan-gate.mjs` (the commands `check`, `build`, `state`, `score`). `.claude/hooks/plan-gate.mjs` (the four doors and the hand-back). From the page check: `ask-gate-store.mjs`'s store, logs, `rulings`, `his`, and `helperRun`, which learns to know a second kind of order; its own tests must stay green unchanged. Kept in `~/.claude/ask-gate/plans-<month>.jsonl`, added to only.
**Speed:** the file-tool door looks at the path first and is done in one start of the program for a file that is not on the list.

## 9. The trial, before anything is made compulsory
1. The plan of 27 Dec as sent (`D:/raptor-work/616/papers/2026-12-27-msq-full-check-walk-plan.md`), with the rulings as they stood: **11, 12 and 15 each held by itself, for the right reason** (D4248 for 11 and 12, D3413's condition for 15). Two fresh helpers, blind to each other: both must.
2. The walk of 20 Dec: the steps the chat had added (`D:/raptor-work/488/w/brief.md` and the page it names): the two wrong lines held.
3. **Ten sound plans:** walk and build plans of 20 to 27 Dec whose expected answers held. At most one wrongly stopped. A stop is wrong when a fresh reader, shown the ruling and the line and not told which side it is on, finds the line right. A stop that finds a true mistake in a plan taken for sound is counted apart, and he is told.
4. The real orders of two weeks replayed: how many walks known, how many others wrongly taken for one.
5. Tokens and minutes of each check, against 150,000 to 250,000 tokens and 3 to 5 minutes (*estimate*, the advisers').
If 1 or 2 fails, or two of ten in 3, the cause goes to a fresh Fable before anything is patched (D4340).

## 10. Limits
1. A checker can agree with a mistake. On 27 Dec both designers assumed the form would close.
2. A ruling nobody named, that is tied to none named and that the search misses, is not on the order. The helper searches too.
3. A chat can call a risky build small, name another plan, or leave the walk's words out of an order. It stands against haste, not bad faith; the report shows the first.
4. Parts are checked one by one: a change whose effect on another part neither the helper nor the chat sees gets through.
5. After ten real jobs `score` prints: plans checked, parts held and why, tokens, walks refused, walks let by unchecked, small fixes declared. If he still caught a miss it was built for, it is removed.

## 11. Questions for the readers of this design
1. Where does a chat that means well get stuck, or go round it without noticing?
2. Would the order as described make a helper find 11, 12 and 15? What would you change in §4?
3. What here is not needed for his D4640, and can go?
4. Which failure would show him a pass that is none?
