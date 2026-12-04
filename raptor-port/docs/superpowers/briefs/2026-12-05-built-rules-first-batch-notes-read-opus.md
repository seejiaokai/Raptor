# Blind read of the notes — the plan's step 7 (chat A279's first batch, the scheduler's Insights lines)

Model: Opus 5.5 (claude-opus-5-5). Commit read: 91bac22a (the exported copy `D:/raptor-work/a279/read8`). A blind read of the notes, the plan's step 7.
I did not open HANDOFF.md, and no handoff block was pasted into my context.

What I ran: a byte-for-byte comparison of the 16 quoted lines against PAGE-BEFORE.md; a number-by-number check of the held line against the page after the change and the other pages; the register check (`checkRegister`) on this commit: 185 rows, 0 failures. Seven app breaks, each put back at once (`git status` is empty at the end). Breaks 1, 2, 4 and 7 settled what they tested. Breaks 3 and 5 turned out not to make their claim false, so they prove nothing either way (finding 11 and the end of this report). Break 6 was too wide to read and I set it aside.

## Findings, most serious first

### 1. Line 537 / D535 — an open disagreement settled by the builders' own reading, and D535 joined the held line anyway
- **What is wrong:** D535's full row says: "Tracking turned Off, Undo/Redo and a structural move, delete or replacement still remove it." The register's 537 entry says: "a formation only MOVED by the Board's Auto sort keeps its question… D535's row's unbolded sentence said a move removes it; the rule does not (the draft case for a move failed on the untouched app and was taken out)."
- So the app and his ruling's row disagree. The builders decided the sentence is not his rule, and that decision is their reading. Plan §3.3 says "No line with an open disagreement leaves". His D2611 says a reading of his words goes to him first. Even so, D535 joined the "Built, held by tests" line, which says each number there is "named by a test that holds it whole".
- **Evidence:** held-by-tests.md, the Noted line under 537; the D535 full row; newtests-G3 "537 (c)… DISAGREEMENT".
- **How I know:** reasoned from the documents; I did not run a move.
- **Fix:** put the question to him: should a formation moved by Auto sort lose its open question? Until he answers, keep D535 off the held line. Either line 537 goes back on the page, or one short line stays on the page about a move.
- **For him:** his ruling's record says moving a formation ends its open blue/red question. The app keeps it. The builders decided that part was not his rule without asking him.

### 2. Numbers joined the held line although parts of their full rows have no test named in the register
The held line promises each number is "named by a test that holds it whole". Plan §2.1 says a line's claims are listed from the full rows. Each part below appears in the register only as "Not on the line" or not at all:
- **D526:** a later answer is its own saved step that Undo takes back; no role is needed before a new line is saved; nothing blocks publishing.
- **D527:** "the existing schedule-edit permission apply" — a member cannot answer or correct.
- **D530:** "Kept: the answer is saved, shows in the change history with who made it, and can be undone." The G3 claim list says "held elsewhere… not broken here".
- **D535:** "The answer itself is still checked afresh when pressed: the same formation, the same wording, the same view, the same sign-in, and nobody else's answer in between."

Tests that look as if they cover some of these exist in `src/state/mission-roles.test.ts`. Examples: "same side makes no envelope; stale context and a forged member intent refuse…", "D524/D530 the actual command refuses a person waiting, pending, member and tracking-Off writes", "real answer intent writes one annotation… round-trips live Undo" and "MIX14 same-key competing actor blocks the old answer…". None of them is named in the register, none was proved by a break, and the document check does not guard them.

- **How I know:** reasoned; I did not break these.
- **Fix:** add rows for each of these parts and prove them, or keep D526, D527, D530 and D535 off the held line until that is done.

### 3. Claim 538.1 (second row) — the cited test does not hold the claim (proved by a break)
- **What the row says:** "538.1 …exactly one unanswered among answered ones" is held by "MIX15 D512/D523 unsupported labels escape/fallback and unresolved rows retain one ordinary total". But in that test the man has a single sortie, and it is unanswered. He has no answered ones.
- **Break 1:** in `src/ui/insights-html.ts` the split was allowed when exactly one role is unanswered and some are answered (`split=… (!mix.unresolved || (mix.unresolved===1 && (mix.blue+mix.red)>0))`). The cited MIX15 test passed, and so did MIX4. The only failure was "D523 D526 D530 — once his only unanswered role is chosen…", at its set-up assertion 'unanswered: no split yet'. The register never names that assertion.
- **Fix:** re-cite 538.1's second row (and 528.10's "any unanswered role") to that test's assertion 'unanswered: no split yet'.

### 4. Claims 533.4 and 535.7 — "no question / no button for exact DS, RED or RED AIR" rest on a test the check cannot name (proved by a break)
- **What the rows say:** both cite only the rules-engine case "%s is exact automatic Red…" and its `conditional: false`. The Noted lines admit that "MIX6 R1… in" + the editor's name holds them, and that its title is joined from two strings, so the check cannot read it.
- **Break 2:** in `src/state/mission-roles.ts` roleTarget, `if (!result.conditional) return null` became `if (!result.conditional && result.role!=='red') return null`. Exact red missions then get a question or button target. Every cited test passed, including the engine case. Only the two "MIX6 R1 an open question saves dirty exact-DS Mission… in week / in Board" cases failed.
- **What this means:** nothing guards the screen side of these two claims. A later change could rename or skip MIX6 R1 unseen.
- **Fix:** write a case with a written-out title (or rewrite MIX6 R1's title as one string), prove it, and cite it for 533.4 and 535.7.

### 5. Rows that cite one case of a test built in a loop — against the register's own rule
The register's introduction says a claim that one case must hold by itself needs a test with a written-out title, because "a case dropped from the loop's list is not seen". These rows break that rule:
- 528.4, 528.5, 528.6, 533.1, 533.2, 533.3 and 535.6 each rest on one case ('DS', 'RED' or 'RED AIR') of `%s is exact automatic Red…`.
- 533.7 names cases of `%s is unresolved…`.
- 558.1 and 558.2 rest on the viewsched and editsched cases of `${page}: More after Highlight…`.
- 558.9 rests on the 820 case, and 558.4 and 558.13 on width cases, of `D558 MENU01 … at ${width}`.
- 536.1–536.4 rest on the Board and week cases of the `${where}` browser tests.

Fix: written-out titles for the claims that need one case alone, or a change to the introduction's rule. Reasoned.

### 6. Line 528 is marked "HELD WHOLE" while its own entry says part is not held
- **Evidence:** the 528 entry says "Not held: the same on a phone-sized screen, and whether the two colours are far enough apart for the eye."
- **Why it matters:** members mostly look on phones (D820), and D512's target was "as in his phone picture". Plan §2.5 says what no test holds stays on the page as a complete instruction.
- **Fix:** add a phone-sized browser case with no condition on it (the check refuses phone-only cases). Otherwise keep on the page: "On a phone, his split bar shows the blue part and the red part, each its share, the colours told apart." Reasoned.

### 7. Claim 540.5 says more than the app does, and an assertion of the test it cites says the opposite
- **What the claim says:** "A remarks change that is not DS or red wording keeps it."
- **What the cited test also asserts** ("pins house separators…"): changing `DS FOR VL REJOIN 1430` to `…1440` changes the identity of the formation's wording. The app's own-edit handler then asks again, because the new wording has no answer.
- **What this means:** a time typed inside the DS clause ends the remembered answer and opens the question again. A reader could take that as against "crew and timing changes never ask again". The register does not note it.
- **Fix:** reword 540.5 to "a change in another clause of the remarks (after // or ;) keeps it". Add a Noted line saying that words in the DS or red clause count as relevant wording, and consider putting it to him. Reasoned from the test source and `mission-role-offer.ts` (the `edit` handler).

### 8. Builders' readings and limits sit only in "Noted" lines, with no sign they reached him
- **Line 528:** a standby line that flies is drawn as a third plain part of the split bar, "the builder's own choice, never ruled by him".
- **Line 534:** the Choose button shows on the read-only Remarks of a published day's Board, where the line says "while its remarks box is edited".
- **Lines 538 and 598:** "Load onto working copy" can leave several formations needing answers "and has no case", while the status says HELD WHOLE. It holds by construction, because that route is not one the app's watcher listens to, but no test proves it.
- **Fix:** list these for him. For line 538, add a case or change the status to say this route is not held. Reasoned.

### 9. A promise in the register is not kept in this commit
- **What the register says:** the introduction says "The sound guard, filed as a follow-up in the backlog item [RULES-PAGES-TIGHTEN]" (and the script's header repeats it).
- **What OUTSTANDING.md shows:** the follow-up is not in OUTSTANDING.md of this commit. The parked items are not in the backlog either: the switch-name question for line 529, the Auto sort disagreement (finding 1), and the missing "Load onto working copy" case. They may be in the handoff block, which I did not read.
- **Fix:** file them in the backlog item.

### 10. The two guide lines: replacement cover is held to a lower standard than the plan, and one step is missing
- **The proof standard:** the order's §8 point 9 defines proved cover as "passes on the app as it is and fails when the app is changed so that the one claim is false". It drops three things from plan §2.2: that the failure comes at the named assertion, not a crash; that a number or exact word is broken both ways; and that the break is logged. It also does not say to update the row's title, assertion and the commit it was proved on.
- **The missing step:** neither line says that when a rule's line goes back on its page, its numbers leave the "Built, held by tests" line (§2.7 in reverse). Without that, the held line keeps claiming those numbers are held whole.
- **Where they sit:** both lines sit where a builder would meet them: §8 point 9 of the order, and step 16 of the checklist. They contradict no other guide I read.
- **Fix:** add "failing at that assertion, not by a crash; for a number or an exact word, both ways (plan §2.2); the register row updated", and "its numbers leave the held line". Reasoned.

### 11. Smaller points
- **537.12 / 537.12b:** in this test harness the edit never makes the open question out of date, so the app's re-check path is never run. The break log says so. My break 3 (the formation's take-off time added to its place) was not caught, and it never reached the code it changed, so it shows nothing more. The claim is held only against a contrived break.
- **532.2, "pressing the cross closes the window":** in the cited new browser case this assertion is not shown proved by a break of its own. The proof in browser-proofs Part A was on the older geometry.spec case, which the check cannot name.
- **The script's run check:** for `src/` files it assumes Vitest's include list as of 5 Dec, written into the script; it does not read vite.config.ts. So "It fails a cited file no runner runs on GitHub" holds only while that setting stays as it is. Reasoned.

## Held line, numbers, the line that stayed, other pages (item 3)
- **The wording:** the held line's new wording keeps the old text whole. It adds only the pointer to the register and "search it before changing or checking a screen". Nothing is lost.
- **The numbers that joined:** D478, D512, D513, D516, D517, D523, D525, D526, D527, D530, D535, D562, D599. All are the scheduler's own rulings, and none is still cited on any other line of the page.
- **The numbers that did not join:** D514, D518, D520, D521, D529, D531 (still on page line 200, and D521 also on line 528) and D1042–D1066 (lines 394–399 and oil.md). None is missing and none is now cited nowhere.
- **The line that stayed:** line 529 is unchanged.
- **Other pages:** no other page under `.claude/rules/decisions/` points to any of the 15 lines that left.

## Every line that left
- When blue/red tracking is on… — see findings 3, 5, 6, 8
- Insights first shows the first twelve flying people… — sound
- A blue/red answer is for the whole formation… — sound
- The Week Insights window's close cross stays at the top… — sound (finding 11, minor)
- With tracking on, a mission of exactly DS, red or red air counts red… — see findings 4, 5
- Blue or red is asked by itself only straight after his own edit… — sound (finding 8, the read-only button)
- While its relevant remarks are edited a temporary "Change mission role"… — see findings 2 (D527), 4, 5
- The blue/red question sits below the formation's area strip… — see finding 5 (otherwise sound)
- An open blue/red question stays until Blue, Red or Later is pressed… — see findings 1, 2 (D535), 11
- With tracking on, a person with any unanswered flight role keeps an ordinary total bar… — see findings 3, 8
- Remarks are saved even while the blue/red question is unanswered… — sound for the line; finding 2 (D526)
- A chosen role is remembered until its mission or its relevant DS or red wording changes… — see finding 7
- A blue/red answer counts in Insights at once, on a published day too… — sound for the line; finding 2 (D530)
- Insights counts each day's latest published version… — sound (break 4: Insights reading the working copy while the Scheduler Board is open; it failed 'with the Scheduler Board open on the day: nothing in the window has moved')
- SC, AVALON and BB standby duties are not flying load… — sound (break 7: tracking was made to change the work hours; both 529.6's cited test and the 529.9 case failed)

## What I did not check
- I ran no browser test. Every browser row was judged from the test source and the proof logs.
- I did not run my own break for 528.3, 536, 537.10/537.11 or 558.4/558.9/558.13; I relied on the logs.
- I did not read the script's lexer for soundness, only its introduction against `checkRegister` and `notRun`.
- I did not search for a test, cited or not, of D526's "nothing blocks publishing" or "no role needed before a new line is saved".
- I did not re-prove D558 or D1786 by breaks of my own.
- Break 5: removing both sign-in endings left the 537.9 case passing, because the page change during sign-out ends the question anyway. So it did not falsify the claim; it is no evidence either way.
- Break 6 (turning tracking back on asks by itself, claim 534.6): my change also fired at the test's start, so its failures say nothing about 534.6.
