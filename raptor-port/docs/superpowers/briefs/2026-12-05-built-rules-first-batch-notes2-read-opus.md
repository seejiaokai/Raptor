# The last blind read of the notes, the plan's step 7

Model: Opus 5.5 (claude-opus-5-5), a fresh reader. Commit read: the exported copy's one commit `eab87ad0` ("copy"), in `D:/raptor-work/a279/read12`. This is the last blind read of the notes (the plan's step 7). I did not open `HANDOFF.md` and no handoff block was pasted into my context. I changed no file of the copy: `git status --short` was empty at the end. My scripts and outputs are in `D:/raptor-work/a279/read12-scratch`.

## What I ran: 14 break runs, one break per run, each app file put back with `git checkout`

| Run | Row and claim | Break | Result |
|---|---|---|---|
| B1 | 542.11, Tuesday's formations after the amendment ("not proved by a break of its own") | `insights.ts`: a cancelled formation still counts in its day's formations | FAILED at "amended: Tuesday's formations are one fewer" (4 vs 3). Held. |
| B2 | 530.7, a tie is ordered by callsign | `insights.ts`: a tie ordered by hidden id | FAILED at 'the tie at 2 ordered by callsign, Bravo, Charlie, Echo'. Held. |
| B3 | 535.7 / 533.4, exact RED offers no button ("RED … not by a break of its own") | `roleTarget` treats exact RED as a target, and the automatic ask is switched off | FAILED at 'Mission exactly RED: its Remarks offers no Choose or Change mission role button'. Held. |
| B4 | 538.5, an Undo route | the structural watcher also listens to Undo and asks for every changed formation | PASSED, but no question ever opened, so my break never made the claim false. Inconclusive. The fix round's "ask on every redraw" break (fix-log-unit) is the proof I rely on. |
| B5 | 531.2, an aircraft with no cue takes the formation's answer | `insights.ts`: only an aircraft with a cue takes the answer, the others count blue | FAILED at 'aircraft 2 (no cue), front seat: red'. Held. |
| B5b | 531.2 / 531.3, both cockpit seats take the formation's side | `insights.ts`: the back seat always counts blue | 531.2's case FAILED at 'aircraft 1, back seat: red'. **531.3's cited case PASSED** (finding 3). |
| B6 | 543.4c, a row ticked by hand: that row only | `waves.ts`: one ticked row makes every row of its shift fly | FAILED, but at the set-up guard 'set-up: one sortie, one formation' (2 vs 1), not at the named assertion (finding 4). |
| B7 | 540.3, a change of mission ends the answer (on the screen) | `mission-role.ts`: the mission is dropped from the wording an answer is kept by | FAILED, but at the set-up guard 'set-up: nothing is stored under the new wording' (finding 4). |
| B9 | 533.12, with tracking Off nothing is asked | the tracking check removed from all four places: the offer's three and the question's own check, with the anchor drawn | FAILED at 'tracking Off: the cue raises no question'. Held. Removing only the offer's checks or the question's check did not reach it, because the locks are independent. |
| B10 | 543.7 / 543.8, an AVALON or BB standby adds nothing to blue | `insights.ts`: AVALON and BB rows that only stand by add one blue | Both FAILED at '… standing by: his blue count is his ACM alone'. Held. |
| B11 | 538.1, second row: one unanswered role among answered blue and red ones | `insights-html.ts`: the bar splits when he has both blue and red | FAILED at 'one unanswered among answered blue and red: no split'. Held. |
| B13 | 541.4, the four sign-offs are untouched | an answer clears the day's approver sign-off, outside the command | FAILED at 'the day's four sign-offs are exactly as they were'. Held. My first try, inside the command, was refused by the command itself, so it does not count. |
| — | baseline | none | The cited cases pass on the copy as it is. |

All the breaks were in app files. No browser test was run. Every row under the 10 leaving lines names a unit test file. I found no row under a leaving line that rests on a test whose title is built in a loop (a script checked every row: each title appears once, written out). The only loop-made titles are under line 536, which stays.

## Findings, most serious first

### 1. Line 542 ("Insights counts each day's latest published version…", D478): "the same on every page" is held for published days only. The line stays, and D478 does not join.

- **What the line says:** "…and the working copy only for a day not yet published, the same on every page."
- **What D478's full row says:** "…holds on Edit Schedule and the Scheduler Board too (… on a day not yet published they move it at once), and on the pages with no schedule on them."
- **What the rows cover:**
  - 542.4a covers Edit Schedule against View-only Sched, and 542.4b covers the Board open, Inputs and Logic. Both test only changes waiting on *published* Tuesday.
  - The rule that a day not yet published counts its working copy at once is held in one place only: 542.3, "a day NOT yet published moves at once — beside a published one that does not". That test runs on Edit Schedule only (the `reset` before each test sets Edit Schedule).
  - So on View-only Sched, the Scheduler Board, Inputs and Logic, the working-copy half of the rule has no row.
- **Why this matters:** the claim list split "the same on every page" too coarsely, as one claim that is really two, and one of the two has no row. The published half was tested on the other pages for exactly this kind of slip (the test's own comment, "Opus F11: … a drawing that read the working copy on one page would be caught"). A slip that left a draft day out of the count on View-only Sched would pass every test cited.
- **The audit is wrong here too:** for D478 sentence 3 it says "held by 542.4a, 542.4b". The words in brackets about a day not yet published are NOT HELD. So D478 must not join (D526).
- **How I found it:** by reading the tests and the counting code. I ran no break: the counting code reads no page today, so a break would need new code.
- **The fix:** the line stays on the page, and D478 comes off the "Built, held by tests" line. It could leave in a later batch once a case like 542.4b, for a draft day, is proved.

### 2. Line 540 ("A chosen role is remembered…", D525): an open reading of his words, and no test fixes what the app does today. The line stays, and D525 does not join.

- **The open question:** both the register's note and the audit's note say a time typed inside the DS clause (`DS FOR VL REJOIN 1430` → `…1440`) ends the answer and asks again. They also say D525's record "reads either way on it", and that it was told to the owner on 5 Dec 26. The line's own words, "crew and timing changes never ask again", read the other way for this case. Which reading he means is open. The backlog item lists four questions parked for him that night.
- **The audit's note is untrue:** it says "the app's behaviour is pinned (the probe)". Rescue log R1 §10(b) says the probe was "a temporary probe (appended, run, removed; file compared identical)". No test fixes the current behaviour. If the code changed either way, nothing would notice.
- **Why it stays:** a reading of his words is one of the things the plan and the brief keep on the page, because a fresh model would get it wrong untold. The other lines waiting on his answers (528, 529, 537) stay for the same reason.
- **How I found it:** by reading the notes, the logs and the backlog.
- **The fix:** the line stays, and D525 comes off the held line. It can leave once he answers and a test fixes the answer.

### 3. Row 531.3 cites a test that does not hold its claim. The line still leaves, because another row holds the claim.

- **The row:** 531.3, "Both cockpit seats take the formation's side", cites "a person in both seats counts twice…" with `roleMix: { blue: 2, … }`. That formation is a plain ACM, which is blue anyway.
- **The evidence:** under break B5b (the back seat always counts blue), that case PASSED.
- **Why the line still leaves:** 531.2's new case FAILED under the same break, at 'aircraft 1, back seat: red'.
- **The fix:** re-cite 531.3 to 531.2's back-seat assertions, or mark the old row as not holding the claim. This is not a reason for the line to stay.

### 4. Two proofs fail at a set-up guard, not at the assertion the row names. Not a reason to stay.

- 543.4c (B6) failed at 'set-up: one sortie, one formation', and 540.3 (B7) failed at 'set-up: nothing is stored under the new wording'.
- In both cases the guard checks the claim itself: one sortie means "that row only", and nothing stored means "the answer ends". So the claim is held.
- The plan's standard ("fails at the assertion named for the claim") is not met word for word. The fix: the rows name the guard among the assertions that hold the claim.

### 5. The new point 9 of the guide (`bug-check-order.md` §8): two loose spots. The checklist sentence is sound.

- **Ambiguous words:** "each ruling number that line cites leaves the page's 'Built, held by tests' line if that line was its only other home". "That line" can be read as the held line. It means: the number leaves if the returning line was the only line on the page that stated it. Reword it, for example: "…leaves the 'Built, held by tests' line, unless it was already there before this line left".
- **One update missing:** the plan's §2.6 says each register row keeps "the commit it was proved on". Point 9 asks for "file, title, assertion" to be brought up to date, but not the proving commit.
- **Otherwise:** it agrees with the plan's §2.2 and §3, drops no safeguard, and is not bulky for what it guards.
- **The checklist sentence (step 16):** sound, and placed where a builder changing a test meets it. A test file sits under `raptor-port/src`, so the bug check is triggered.

### 6. The register's introduction slightly over-promises about unit test files.

- **The promise:** the check "fails a cited file whose name no runner's settings match". The "What it does not see" paragraph adds that it matches "against the settings' include patterns".
- **What the script does:** for Playwright files it reads the settings file (`playwright.config.ts`). For unit files it reads nothing: it tests a fixed copy of the pattern (`/\.test\.tsx?$/`, "checked 5 Dec 26"). If the Vitest settings later narrowed what runs, the check would not see it.
- **The fix:** say so in "What it does not see". I found nothing else in the introduction untrue of the script as far as I read it: the skip forms, the inverted and conditional cases, failing closed, rows it cannot read, files that are missing or not run.

### 7. D478's full row still says "NOT BUILT YET".

- The register-audit classes the words "NOT BUILT YET — [INSIGHTS-WHICH-COPY]" as history. In fact the job was built and merged on 1 Oct 26 (pull request 479, `OUTSTANDING-ARCHIVE.md`).
- A held number points a reader to that row, and the row still says it is not built. This is a stale mark to correct in the record. It is not a disagreement with the app, and it is moot while D478 stays off the held line (finding 1).

## Scope, item by item

1. **The audit, sentence by sentence:**
   - D513, D516, D517 and D527: every class is right. I checked each sentence against the full rows (shell grep). The limit-of-approval sentences are real limits, not things the app must do or refuse. Two of the holding rows I tested myself, by breaks B5 and B10.
   - D525: sentence 1's "relevant wording" carries the open reading of finding 2. The note's "pinned (the probe)" is wrong.
   - D478: sentence 3 is mis-classed (finding 1).
   - D526 rightly does not join.
2. **The 10 lines that leave:** each of their claims and each joining ruling's sentences have rows. The exceptions are findings 1 and 2, plus the weak row of finding 3, whose claim another row holds. 8 lines leave and 2 stay.
3. **The 6 that stay:**
   - Each is on the page byte for byte as in `PAGE-BEFORE.md` (checked by script).
   - Each reason is true. The app's switch reads "Track Blue and Red sorties". D523's record says "No third category is approved", while the rescue log describes a grey third part. Line 536 cites loop titles. D535's record says "a structural move … still remove[s] it". D526's sentence 8 is NOT HELD. I did not check the browser half of the reasons for lines 528 and 532 by running anything.
4. **The numbers:**
   - The six joiners are each the scheduler's own (their rows are in `decisions-full/scheduler.md`). Each is cited on no other line of any loaded page: by grep, only on the held line.
   - D526 (page line 533), D530 (528 and 533), D523 (528 and 533), D535 (532), D599 (532), D512 (528) and D562 (530) are each still cited by a line that stays.
   - Every other number of a leaving line is still cited on the page: D514, D518, D520, D521, D529 and D531 on lines 200 and 528, D598, and D1042 to D1066 on lines 390 to 399.
   - No other area's page points to a leaving line.
   - **With findings 1 and 2, D478 and D525 must come off the held line.** The joiners become D513, D516, D517 and D527.
5. **Guide point 9 and the checklist:** finding 5.
6. **The introduction:** finding 6.

## One line for each of the 10

- Insights first shows the first twelve… — leaves
- A blue/red answer is for the whole formation… — leaves (re-cite 531.3, finding 3)
- With tracking on, a mission of exactly DS, red or red air… — leaves
- Blue or red is asked by itself… — leaves
- While its relevant remarks are edited a temporary "Change mission role"… — leaves
- With tracking on, a person with any unanswered flight role… — leaves
- A chosen role is remembered… — stays: what D525 means for a time typed inside the DS clause is an open reading put to the owner, and no test fixes the app's current answer (the "probe" was temporary).
- A blue/red answer counts in Insights at once… — leaves
- Insights counts each day's latest published version… — stays: "the same on every page" for a day not yet published has a row on Edit Schedule only (542.3); on View-only Sched, the Board, Inputs and Logic only the published half is held (542.4a/b), so D478's sentence 3 is not held whole.
- SC, AVALON and BB standby duties… — leaves

## What I did not check

- **The browser tests:** I made no browser runs. No leaving line cites one. For lines 528, 532 and 536 I read the register's reasons only.
- **Rows I did not break:**
  - 535.10, a member's correction refused: answer and correction go through the same command and the same three locks, so I reasoned it held.
  - 539.4 and 541.9, the wording after an Undo.
  - 538.5's routes other than Undo: B4 did not reach the claim, as said above.
- **Other parts of the register:** the re-proved entries for D558, D598 and D1786.
- **Tools I did not run:** the check script beyond its introduction's promises, and the document check (`npm run docsize`).
