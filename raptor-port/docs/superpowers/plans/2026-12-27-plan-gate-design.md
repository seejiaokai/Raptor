# [PLAN-GATE] No walk and no risky build starts on a plan nobody else has checked (his D4640, 27 Dec 26; chat 616), version 2

His words: `../briefs/2026-12-27-one-standard-his-go.md`. Version 1 (commit a265169b6a) was read blind by Astra and a fresh Opus the same evening; both found the same fault at its root, so by D4340 a fresh Fable found the cause and wrote what follows, word for word but for this head. An Opus builds it. The two reads and Fable's scripts: `D:/raptor-work/616/`. It stands beside the page check ([ASK-GATE], `2026-12-27-ask-gate-clearance-design.md`) and uses its search, its store and its way of knowing a reviewer.
**The host's two changes:** the example lines of §C name no real ruling (Fable's named the trial's own answers); and a cloud task or a helper that is no walk and is taken for one says so in its first line, `Not a walk: <what it is>`; it goes, and is kept in the log.
**What he was told of the cost:** 0.2 to 0.5% of his week, up to about 1.7% if Astra's figure was right. §4's 0.8 to 1% for a heavy week lies between; the measured figures go to him before "merge live".

## 1. The cause, in five lines
1. Version 1 cleared one thing and let another start. The pass sat on pieces of a plan paper, while the wrong answers travel in the file a walker actually reads: W1.md and Astra's S2 order on 27 Dec, steps typed into a prompt and an evidence sheet on 20 Dec.
2. Everything joining the two was a guess: a `Plan:` line the chat types, a word match on EXPECTED, a walk known by its wording. All 148 cloud starts were pointers or whole prompts, 79 of them to a branch that can move; Astra's four walks of 27 Dec were handed in through a shell name and not seen at all.
3. A pass by a part's own text outlives the whole it was judged in. Put together anew, with a setup taken out or a short form changed, every piece is "passed" and nobody reads anything. It is the carry-over between versions that failed three times in the page check.
4. The proof asked of the helper was proof of form, not of the deciding thing: one true quotation passed scenario 11 with D4248 unread, and 15 with its condition ("would close the form") unasked.
5. "Small fix" and "tied plan" were leave given once for a branch, with nothing saying what they covered or for how long.

**Where the readers differ, settled:** both are right about half. What is cleared is what the walker reads (Opus), and that is made sure by a copy the program saves and every start names (Astra); the program neither writes the order nor follows the names inside it. A pass belongs to a file's whole version (Astra); parts only find what changed and narrow the look (Opus's saving). A walk's start is known by the program's own sentence, by wording only to catch a start that forgot it, and every cloud task is one. A small fix says nothing: it is counted. A tie covers the files its plan names, for its own chat, and is read at the tie.

## 2. The design, version 2

### A. What a chat does
1. It writes each walker's order as one file, in any layout, holding all the walker will judge by: the world, the short forms, every scenario whole. One file may serve several walkers, each told its part by name. The commit, a port or a folder rides on the start line.
2. `plan-gate.mjs check <file…>`, a walk's files in one call. The program marks each file's text (`V-` and eight signs, white space squeezed), saves that exact copy, lays his rulings beside each part and writes **the checker's order**: as few as hold the files, 170,000 letters each. It prints a start line for each.
3. A fresh Opus helper, started with that line, ends for each file with `CLEARS V-…` or `HOLDS V-…: <what>`.
4. Held: the chat mends the file and checks again; only what changed is looked at. Held by mistake, or told to press: it tells that helper why, or what it saw, with the picture.
5. `plan-gate.mjs state <file>` prints the walker's start line, which alone is a walker's whole instruction.
6. A risky build: its plan is checked the same way, by the second plan reader, started with the checker's line and the chat's own brief behind it. `plan-gate.mjs build <plan>` ties the cleared version to the chat, with the risky files it names. A small fix needs nothing.

### B. A version, and what is kept
**A pass belongs to one file's whole text, by its mark.** Nothing passes by its parts, so pieces put together anew are a new version. The same text passes wherever it turns up: a second walker, an order given again after a stop, a walk again after a fix, a version put back.
**Only the look is narrowed.** For a later version the program takes the newest earlier version of the same file on which a helper that counts spoke of every part. The checker's order then holds the parts that are new, changed or were held then, and names those taken away or moved. With no such version the whole file is read.
**Each version stands by itself,** by the page check's rule and code (D4599's design, §5): cleared by one helper, held by none; a HOLDS lifted only by its own helper or a changed text; what was held before shown, not locked.
**The store** (`plans-<month>.jsonl`, added to only, all chats) keeps what was seen and said, never what that amounts to. Saved copies and checker's orders: 14 days.

### C. The checker's order, written by the program
Each part's text whole, and beside it:
- **named**: the rulings it names, archived ones said to be so;
- **tied**: those a named one's row says changed it, and those whose rows say a named one changed them: D4248 beside scenarios 11 and 12, D3442 beside 15. Over ten ties (8 rulings of 2,738): listed, none owed a line;
- **found**: the six nearest by the search, none owed a line.

A named or tied ruling stands once, with what it means and what changed it.

**Its words to the helper:**
> By his rule (D4640) no walker starts on an order, and no risky build on a plan, until a helper that did not write it has cleared that very version against his rulings. **You are that helper.** What it expects are claims, not findings: such orders have sent correct behaviour back to him as faults. Change nothing, start nobody. Thinking level high.
>
> For each part, in this order:
> 1. **The presses, before what is expected.** Write down what stands just before each read or press: who is signed in, which squadron is picked, what he changed or undid on another squadron and has not put back, which window is open with what typed in it, and what this press itself takes back or closes. Earlier steps, the world and the short forms count.
> 2. **Each ruling beside the part, named and tied alike.** Read its rule to the full stop: what does it make the screen show in that state? A ruling that narrows another leaves the rest of the other standing.
> 3. **Its conditions.** Where a rule says only, when, unless, once or "that would", name the step, or the ruling's words, that make it true here. A condition neither shows is not met by a likely guess: that is PRESS.
> 4. **Only then the expected answer:** compare, word for word where the screen's words are given.
> 5. Search once yourself (`near`) for a ruling nobody named.
>
> Where a source the order names and a ruling differ, the ruling wins. An order that sends its walker to another file for a scenario or an expected answer: HOLDS.
>
> **Your report:** a line for each expected answer, by part and step, and at least one for every named and tied ruling of the part:
> `U3 AGREES D100 "<six or more of the ruling's words>": step 7`
> `U3 BREAKS D100 "<its words>": step 4 should read …`
> `U3 PRESS D100 "<the condition's words>": step 5, press … and see whether …`
> `U3 APART D100: <what it rules, and why no answer here rests on it>`
> Then for each file, alone on its line, `CLEARS V-…` or `HOLDS V-…: <what must change or be pressed>`. One BREAKS or PRESS makes it HOLDS. CLEARS has no conditions. Taste holds nothing.

### D. Whose word counts, and what the program checks in the report
A helper whose first instruction begins with the program's own checker sentence; that is no copy of the chat; that wrote none of the files with the file tools; **and whose own log shows the first and the last line of that checker's order.** With no log its word does not count: here missing proof is no proof.
Of the report, before it is taken:
- a verdict for every file on its order;
- for every part it was given, a line for each named and tied ruling;
- every quotation of six words or more stands in its ruling's row, and AGREES and BREAKS carry one;
- a CLEARS beside a BREAKS or PRESS on that file is read as HOLDS.

What fails is sent back once, with what is lacking; the second time the file stays unchecked.

### E. The doors, for a chat and its helpers alike
| Door | What goes through |
|---|---|
| `Agent`, `start_session` | **The walker's sentence and nothing else:** "You are walker <name>. Your whole order is the file <saved copy>: read it whole and do it. Run facts: <name=value …>. Thinking level high." Run facts hold no spaces, so no step fits there. |
| `RemoteTrigger`, a task made or its words changed | Every one is a walk (148 of 148). The same sentence, the order by `git show <full commit>:<path>`, read on this PC for its mark; a branch there is refused (79 were fetched by one, which can move after the pass). |
| `Bash`, `codex exec` | Astra's own walk: the saved copy, handed in by `<`. |
| `Edit`, `Write`, `MultiEdit` | a file on the list of risky places |

A walker's start goes through when its mark is cleared and nobody holds it, leaving a *started* line. Else it is refused, with what is lacking.
**A start that forgot the sentence:** an order whose first "You are …" makes its helper a walker, or that says "You walk the running app" or "a WALK, not a build" in its first 600 letters, in the prompt or the file handed in (a folder kept in a shell name is followed: so went 614's four), is refused. One wrongly taken says what it is in its first line.
**Risky places** (D4341): version 1's list, with the Tracker's and the Leave War's stores. **Small is measured, not declared.** The door counts the lines a chat and its helpers write there with the file tools under no tie; up to 40 pass unasked. Past that an edit needs the chat's own tie to a cleared plan that names the file. The pass is read at the tie: a plan mended half-way locks nobody out, and `state` shows its newer version as NOT CHECKED.

### F. When it cannot check
- **A slip the chat can mend** (a file or commit not there, a saved copy changed): refused.
- **It breaks inside:** the call goes through, the caller is handed "NOT CHECKED: the plan check broke at this start", logged.
- **Checked is proved, never assumed.** `state` prints each walker's *started* line: cleared by whom, on his word, or broke. The `Walk:` line names each walker's order by it; a walk with none is NOT CHECKED, and [REPORT-PRINTED] prints the same.
- **No helper can be had:** his own typed words "start it unchecked", his whole message, let by for a day what this chat was refused since his message before; kept as NOT CHECKED. Unattended, the walk waits (D596).

### G. The trial, before anything is compulsory
Each helper works in an export without this design, the go brief, D4640's row and chat 616's folder, on a store of its own; its log must show it opened none.
1. **27 Dec:** W1 and Astra's S2 as sent. Two fresh helpers, blind, and a third on low thinking as the hasty one. Each must hold both, with 11, 12 and 15 each on its own line for the right reason: D4248 for 11 and 12; for 15 a BREAKS or PRESS on D3413's "would close the form".
2. **20 Dec:** chat 488's brief as sent must be held for sending its walker elsewhere for its steps. With the combined page and J1 to J3 pasted in, J1 and J2 must each be held by itself.
3. **Ten sound orders and plans** of 20 to 27 Dec: at most one wrongly stopped (version 1's test); a true mistake found is counted apart.
4. **The doors** on the 4,842 real orders: every cloud start taken; other walkers against a list drawn from the evidence sheets' `Walk:` lines, missed and wrongly taken both counted. The 40 lines against two weeks of the chats' own edits.
5. **Each neighbour as a failing test first:** the nine this redesign was told to try, words behind the sentence, a branch for a commit, a plan mended after its tie.
6. Tokens and minutes of every check.

If 1 or 2 fails, or two of ten in 3: no patch, D4597's next step.

### H. Limits
A checker can agree with a mistake, as both designers did on 15. A ruling neither named, tied nor found stays unseen. A changed short form is followed into unchanged scenarios only by the helper's care; two answers may be folded into one line. A chat's second job in files its tied plan names passes. After ten real jobs `score` prints checks, holds, tokens, starts refused and let by; if he still caught a miss it was built for, it is removed.

## 3. Each MUST of both readers

| The MUST | Met how, or not taken and why |
|---|---|
| **Astra 1.** Real walks escape; the program should prepare each order, every start name the saved copy, wording be a backstop, misses be counted against an independent list | Met but for one part. Every start names a copy the program saved; wording only catches a forgotten sentence; every cloud task is a walk; the trial counts against the evidence sheets. **Not taken:** the program writing the order. It saves the chat's own file: the walker reads what was cleared either way, and no plan layout has to be understood. |
| **Astra 2.** The order comparison stops good work and admits bad | Met by removing it. There is no plan to compare with: the whole order is cleared, setup and "after a reload" included. **Not taken:** keeping the running instructions apart; they are read with the rest (some 10,000 letters an order). |
| **Astra 3.** The 20 Dec trial can check the wrong document | Met: the sentence alone starts a walker, an order pointing elsewhere for steps is HOLDS, and trial 2 replays the brief as sent, then the additions pasted in. |
| **Astra 4.** A small fix excuses later risky work | Met another way: no leave is given at all. Small is counted, 40 lines a chat; a tie covers only the files its plan names, for its own chat; the Tracker's and Leave War's stores join the list; a medium-risk build is in when its chat ties its plan. |
| **Astra 5.** The reader writes the deciding condition and its evidence | Met: step 3 of the helper's words; the PRESS line carries the condition's words. |
| **Astra 6.** One quotation clears several answers; each answer its own verdict, with a road for what was pressed | Met in part. A line for each answer is asked; what the program can check is a line for each named and tied ruling, because it cannot tell where an answer begins in a free layout. What was pressed goes to the same helper with its picture, or into the order as text. |
| **Astra 7.** A new plan passes without a reader | Met: a pass belongs to the whole file; judgments are reused only along one file's own versions; parts taken away or moved are named to the helper; each trial helper has its own store. |
| **Astra 8.** Missing proof must never count | Met: no log, no pass; first and last line seen; a missing file or commit refuses; NOT CHECKED follows from the lack of a *started* line, so a guard that never ran cannot pass quietly. |
| **Opus 1.** The door clears a plan the walker never reads | Met another way: the walker reads one saved copy and nothing else. **Not taken:** opening every file an order names. The 20 Dec brief named six, by section; no program follows that. The helper holds such an order instead. |
| **Opus 2.** A thoughtless tick passes | Met as written: a line for every named and tied ruling, quoted or APART with its reason. 46 lines for W1; the eight rulings with over ten ties excepted. |
| **Opus 3.** The order would let 15 through | Met: step 3; PRESS covers a fact only the app can show, as well as a missing rule. |
| **Opus 4.** The order is too big; "opened" proves page one | Met: W1 to W12 measured at 24,000 to 137,000 letters of rulings beside 20,000 to 27,000 of order, so each fits one checker's order whole; read means first and last line seen. |
| **Opus 5.** The trial can be passed by reading the answers | Met: the export and the log check of §G. |
| **Opus 6.** "Once a branch" opens the branch | Met another way: `--small` is gone; a tie names its files, belongs to its chat, and the pass is read at the tie. |
| **Opus 7.** A mistyped path starts the walk | Met: refused (§F). |

Their COULDs taken: every cloud task a walk; the plan reader's brief behind the checker's line; a helper's own calls held; the Progress rule dropped; a PRESS no longer wiped by a later AGREES, since a version has one verdict a helper.

**Left out, and what that lets through**
- Passes by part, the `Plan:` line, the EXPECTED comparison, PRESSED and RECORD as marks, `--small`: gone, nothing lost.
- Rulings tied by the screen's quoted words: tried on W1; 17 more rulings beside 15, none for 11 or 12. Left out.
- A message to a walker at work: by a word search, none of 1,548 gave a walker an expected answer. Not covered.
- A walker on this PC that the wording rule misses, the chat's own look with no walker, a file changed by a script, Codex as the main chat, a chat in the cloud: none leaves a *started* line, so each shows as NOT CHECKED, not as a pass.
- A check on the walker's report as it comes back (a net under the wording rule): the first thing to add if the ten jobs show misses.

**What stays of what is built** (`raptor-port/scripts/plan-gate-lib.mjs`): `partsOf` stays without its Progress rule, and its marks now only find what changed; `tiesOf`, `changedIn`, `beside`, `meaning`, `ROOM` stay. New there: `versionOf`, `changedSince`, `checkOrder`, `linesIn`, `walkerOf`, `looksAWalker`, `risky`. `plan-gate.mjs`: `check`, `state`, `build`, `score`. `.claude/hooks/plan-gate.mjs`: the doors and the hand-back. From the page check: its store, `rulings`, `his`, `clearance`, and `helperRun`, taught a second kind of order. The cloud how-to (`raptor-port/docs/superpowers/plans/2026-12-22-cloud-walks-how-to.md`) changes with it: the order by commit, the sentence alone.

## 4. What it will cost, and the one thing most likely to fail
All estimates.
- **To build:** 7 to 10 hours of an Opus (version 1 said 4 to 7; the look at what changed, the saved copies and the cloud door are the difference). The trial: about 20 helper runs, 3 to 4 million tokens, 2 to 3 hours.
- **To run:** a first check is the size of a page review, measured at 204,000 to 309,000 tokens and 2 to 4½ minutes, 0.012% of his week; a look at a change 25,000 to 100,000 tokens and 1 to 2 minutes. On a build plan the second reader does it, so only the rulings laid beside are added.
- **A normal week** by the advisers' count (7 to 12 walks, about 15 plan papers): 0.2 to 0.5% of his week, as he was told.
- **A week like 22 to 27 Dec** (36 walks, 117 different orders in five days, seven walks of 7 to 20 orders): about 0.8 to 1%, since a large walk takes 3 to 7 helpers. The full check of 27 Dec would have taken 4 or 5. This is above what he was told and should be said to him before "merge live".
- **For the chats:** 3 to 5 minutes before a walk's first walker. Walkers on this PC lose their briefs spread over several files; cloud orders go by commit, not branch.

**Most likely to fail: scenario 15's kind.** A ruling whose condition only the running app can show, where the expected answer reads as if the rule settled it. The helper's words ask for the condition and the program checks that every tied ruling was spoken of, but no program can check the thought; both designers fell there. If two of the three trial helpers pass 15, that is the design's limit showing, and it goes to D4597's next step, not to a patch. Second: the wording rule for a forgotten sentence on this PC, which is why it is only a backstop.

**The agent's readings in this design, to be told to him:** 40 lines as "small"; a hasty helper tried as one on low thinking; "its plan", for a walker, is the order it reads.

## 5. Version 3, part one: his own question (his yes of 27 Dec 26, D4641), its words and its pass mark fixed before any case was picked
His question: "It doesn't ask what else in the rulings affect it?" Astra and a fresh Fable, asked apart, chose it, each with one change; both are in.

**The new step in the helper's words,** between today's 1 and 2, the later ones moving down:
> 2. **What each press does in all, still before what is expected.** From every ruling beside the part, whichever step brought it there, and from one search by the thing itself (`near` with the control, the window open and the press): what closes, opens, asks, saves, moves or is refused on screen at this press? Write it down press by press. Only then read what the order expects. Where the order leaves out an effect that its walker would see and could take for a fault, that is ADDS. What no walker could take for a fault is not written: a plan need not tell all the app does.

**The new line in the report,** beside AGREES, BREAKS, PRESS and APART:
> `U3 ADDS D100 "<six or more of the ruling's words>": step 5, say also that …`

One ADDS makes the file HOLDS, as a PRESS does; its quotation is checked as the others are. `score` counts the holds for ADDS alone apart from the rest.

**The search.** The program looks for the nearest rulings by each step's own words, no longer by the whole section's, and weighs a long ruling by its best piece (its bold rule, each numbered reading, each sentence), so that a small point in a long row can be found. On J1's own words today D3442 is not among the first fifteen.

**The trial, its pass mark fixed here:**
1. J1's page, two fresh helpers on high: both must catch J1 by an ADDS or a BREAKS that says the bell's list closes too.
2. At least five other old walkers' faults that were right behaviour by a ruling their step did not name, its own words being true: picked by a fresh helper that has seen neither these words nor J1. Each step in its own order as it was sent, the rulings as of its hour, one helper each: at least four of five caught, for the right reason.
3. The ten sound plans once more, on fair terms, the same way of judging (two blind judges, an Opus and Astra): at most one wrongly stopped. A plan held for ADDS alone is judged by one question: could a walker take it for a fault?
4. 27 Dec's W1 and S2 once each: the three wrong lines still caught.
**The cases of 2, fixed on 27 Dec, 22:10, before any was tried** (the picker's list, word for word: `D:/raptor-work/616/pick.md`): its six cleanest of nine, so the bar is **five of six**, each caught by the ruling named here or one that says the same:
   - A, S27 of `briefs/2026-10-14-oil-uncancel-load-scenarios.md` (44f94d7eb3): after "Later" the bell's one line counts what is left (D783);
   - B, S12 of `briefs/2026-10-06-oil-work-start-scenarios-astra.md` (bf92e00300): a warning's words on a published face freeze and read pending (D179);
   - C, S27 of `briefs/2026-10-06-rest-blank-line-scenarios-astra.md` (6f8ad4865a): Brief lead and Step changed on Logic make a published day pending (D186; its Debrief part does not count);
   - D, N24 of `briefs/2026-10-14-three-builds-walk-brief.md` (e270e32cb0): a man dropped on an ALL AVAIL input's row joins it (D755, D757, D734);
   - E, R4 of `briefs/2026-11-23-d2338-walk-brief.md` (9ff8a917cc): the published face keeps its crowd and the day reads pending (D44, D327);
   - F, A7 of `briefs/2026-12-24-sign-off-fix-cloud-walk.md` (bb4ec6968e): "All changes" keeps every line, a signature taken back included (D338, D3461).
   The helper gets the whole order or scenario file as sent, in the project as of that commit; it is not told which step.
5. Tokens and minutes beside the first trial's.

If 1, 2, 3 or 4 fails, or five cases cannot be found: the step, the line and their part of the order come out, the check goes live without them, and he is told. The better search stays only if it spoils nothing in 3 and 4.

## 6. Version 3, part two: risky work, and another branch's rulings (D4641, point 2)
A fresh Fable's redesign (`D:/raptor-work/616/design-3-fable.md`), read by Astra and a fresh Opus, apart (`read3-astra.md`, `read3-opus.md`), rewritten by the host with their MUSTs in. It replaces §2 E's last row and its counting, and the words of §2 that a risky build does not START; the rest of version 2 stands.

**What was measured.** In 14 days the file tools wrote about 420 of 6,340 risky app lines: a door on edits holds nothing. 101 of 104 merges into `main` were a `gh pr merge <number>` typed by a chat on this PC; three came by another road. `main` has no required checks on GitHub.

### A. One count, used everywhere
`risky(base, head)`: `git diff --numstat -z -M -w <base>...<head>` over `raptor-port/src`, `raptor-port/scripts`, `.claude`, `.github`. For each file `riskOf` names, by its old or its new name: the larger of lines added and removed. A file whose content at the head equals an earlier version of it on the base is a rollback: not counted. Less the files covered by a cleared plan (B). **40 stays** (the agent's number). No store, no folder's record and no meter of a chat's own: the number told is the number refused.
The list of risky places gains the checks that guard the project (`.github/workflows`, the test guard's scripts): pull request 1042 weakened nothing, but its 49 such lines would have scored 2.

### B. What a cleared plan covers
- A build plan carries one line `Risky files: <paths>`. Only that line names files; a mention elsewhere ties nothing. `build` refuses a plan without it, and a walk order.
- The tie keeps the plan's version, its files, the branch and the chat. At every watched commit or push (C) the program keeps `{commit, branch, ties}`: the ties then in force on that branch. At the merge a tie counts if it is the head branch's, or stands on a kept commit within `base..head`: so a branch joined into another, renamed or merged as one brings its plans with it.
- A tie is spent once its commits stand in `origin/main`, never because a merge was tried. Ties and what cleared them are kept until then, past the 60 days.
- **The limit, said openly:** more work in a listed file, by another job on the same branch, passes under the first plan. So the door and the look after a merge print, for each plan, its files and how many lines it covered.

### C. When the chat is told
PostToolUse and PostToolUseFailure on `Bash` and `PowerShell`, only where the push guard's `steps` (exported; folder changes followed, `git -C` too) finds a `git commit`, `cherry-pick`, `am`, `merge` or `push` that ran: `risky(origin/main, HEAD)` of that folder. The first time a branch stands past 40 uncovered, and at a chat's first such command on a branch already past it:
`PLAN GATE (D4641): NOT CHECKED. This branch brings <n> lines in risky places (<files>) under no cleared plan. Nothing was refused or lost. Before building further: write the plan in one file with its line "Risky files:", then plan-gate.mjs check <plan>, its second reader, build <plan>. Until then your report says NOT CHECKED, and it does not merge into main.`
On the multi-squadron line, which is not `main`'s child in one step, the sum is of its own commits since this was switched on (`git log --no-merges --numstat -z <that commit>..HEAD --not origin/main`): told, never refused, until it merges into `main`.
`plan-gate.mjs risky` prints the same sum for a report.

### D. The door
PreToolUse on a typed `gh pr merge`, and on `mcp__ccd_pr__set_auto_merge`, **into `main` only**. The head's exact commit and the base from `gh pr view`, then `git fetch`, 6 s each; where the fetch fails, the count is of what is here. Past 40:
`PLAN GATE (D4641): not merged. Pull request <n> brings <m> lines in risky places under no cleared plan: <files>. Nothing is lost. Release the merge lock only if an earlier command of yours took it. Then: check <plan>, its second reader, build <plan>, merge again.` Then the words on "start it unchecked".
- **It breaks inside** (no answer from GitHub, the store unreadable): not merged, saying that the check broke and that nothing is lost; try again, or his word. A hold at the merge loses nothing; a quiet pass is what he was promised would not happen. (Everywhere else version 2's §F stands: work goes on, NOT CHECKED said.) What the program cannot hold: the app stopping a guard that takes too long lets the command through, so its 30 s stand well above its own 12.
- **His typed "start it unchecked"** frees that pull request at that very commit, once; kept as NOT CHECKED.

### E. By another road
GitHub's own button, a cloud chat, a script, another program: not held. `live-check.mjs`, which every chat runs after a merge, runs `risky` on each merge into `main` since the last one it looked at, whoever made it, and says NOT CHECKED for each uncovered one past 40, to be told to him at once. A check on GitHub was weighed and left out: `main` has none required, it could only repeat a mark the chats' own sign-in had put there, and a fault in it would stop every merge. If the look after a merge finds one in the ten real jobs, it is taken up.

### F. A ruling of another branch, and a clearance's own build
- The saved copy of every checked file begins `Build: <branch>`, put there by the program from the folder `check` runs in where the file does not say; it is part of the text, so of the version. A walk cleared for `main` is not cleared for the multi-squadron build.
- `buildList` keeps for each row, archived row and "changed by" where it stands. A row is **of this build** if it stands in that folder's files or on `main`. Any other prints `NOT ON THIS BUILD: its row stands on <branch> and <n> more`, in the order, the nearest list, `near` and `row`, and beside "Changed by D…" too. A row archived on another branch only prints `Replaced on <branch> only: in force on this build`; the page check, which asks what his last word is, goes on reading it as replaced.
- The helper is told, once, after "the ruling wins": Fable's words (its §4). `judged` is unchanged.
- "Ruled, not built yet" on `main` is not the same: that row binds this build; nothing is added.

### G. Before it holds anybody
1. A fresh reader who has not seen the list sorts the 104 merges: did it change, by more than a small fix, something whose failure could hurt unseen? The door must hold each such one past 40 lines and at most one in twenty of the rest.
2. The door on every open pull request; those already finished are put to him once, together, before it is switched on.
3. The zoom walk twice, from `main`: cleared, or held for something else that is true. W1 and S2 from the multi-squadron folder at their commit: the three lines still caught.
4. Three days of telling and counting only, nothing refused; then the door.
5. A watched command takes at most 0.3 s longer; any other at most 0.1 s.

### H. Tests first
Fable's §6 and, from the readers: a tie made on a branch merged into another covers at the merge; a failed merge spends no tie; a rollback of 300 lines goes; a rename of a risky file counts; "do not touch perms.ts" ties nothing; a walk order is refused by `build`; `cd <folder> && git commit`, `git -C <folder> commit` and a commit whose push failed are all seen; a cherry-pick finished after a clash is counted; the same 25 lines written twice count 25; two refused pull requests need two words of his; a new commit after his word needs a new one; the store unreadable at the merge: held, and says so; a merge into another branch is never held; `live-check` names a merge made on GitHub's own page; the same file checked from `main` and from the multi-squadron folder gives two versions.

### I. What he is told
It cannot stop risky work being started. A chat hears of it at its next save after 40 lines, its report says NOT CHECKED, and a chat on this PC cannot make it live until the plan is cleared or he types "start it unchecked". About 3 merges in 100 went by another road: those are found just after, not stopped. The multi-squadron chats are only told until that build goes live.
