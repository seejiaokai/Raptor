# The cloud walks plan — its two reads, 22 Dec 26 (each blind to the other, whole and unchanged)

The plan as read: commit 2496656f2, `raptor-port/docs/superpowers/plans/2026-12-22-cloud-walks-plan.md`. A fresh Fable read it in Astra's place (D4366), beside a fresh Opus. What was taken from them: the plan's "After the reads".

## A fresh Fable

**Verdict: sound with changes.** The safety net is right (a refused start walks on the PC, every find is reproduced there, the trial comes before "keep"). But as written it changes rules in five documents for something that may seldom fire, and it leaves out the main cause of the waiting.

Read, nothing run: the plan, his words, the backlog item, the eight rulings, both cloud reports, the brief, the head and tail of the PC steps log, `book()` in `pc-places.mjs`, shipping-steps §The checks. No pictures opened.

## 1. Faults, worst first

**a. Most chats cannot start one.** The start was refused under Remote Control and could not list his environments while the chat was off screen. He runs several chats, one on screen, often from his phone, so most walks fall back to the PC.
- Fix: the trial counts every attempt and refusal by cause.
- Fix: put the one-time cloud task back to him as a real question. It needs no window and takes a model and the "raptor" environment. His silence was neither yes nor no (D4365).

**b. "Wait unknown → cloud" sends nearly everything.** The WAIT line gives no expected finish, so every wait is "unknown". Yet 262 heavy checks in about 300 minutes is about 69 seconds each. A walk would pay a 4-minute start to dodge a 1-minute hold.
- Fix: decide on time actually waited. Wait on the PC; at 5 minutes still held, go to the cloud.

**c. The reminder fires at the wrong moment for the wrong reader.** `book()` prints WAIT on the first second, then each minute, to whoever runs the script. That is the walker helper, which cannot start a cloud chat.
- Fix: add the hint only from the fifth minute's line, for browser jobs. Its words: a live walker stops and tells its host; a finished script goes to GitHub (D3993).
- This also settles open point 2.

**d. "D3391 unchanged" is not true with a cap of 30 pictures.** Cloud A took 123 and kept 30. The rest die with the machine, so PASS rows have no picture the host can open.
- Fix: bring them all back (the branch is deleted anyway), or state the narrowing in the ruling and tell him.

**e. Nothing proves which build was walked.** "Or take a frozen build" plus the spare-branch route allows a stale one.
- Fix: the order names the commit and always builds (6 seconds). The report states the commit and an end line (scenarios planned and done). The host checks both. No end line means no walk.

**f. A cloud walk can sign off looks it cannot judge.** The "wait longer" row sends the signing walker (D4365) to Linux lettering, a newer Chromium (159 against 151) and a UTC clock. The GitHub send sets his time zone; this order does not.
- Fix: the order sets his time zone.
- Fix: the sizing step marks the rows that judge fit, wrapping or wording. A cloud walker reports those NOT DONE, and the host does them on the PC before the `Walk:` line.

**g. The trial cannot fail.** The cloud walker and its PC partner have different briefs, so "misses against the PC walker" is seldom measurable. "Found twice" cannot happen in five walks.
- Fix: stop on any fault later found, by anyone, in something a cloud walker passed.
- Fix: record per walk what held the PC and for how long, and the time from the order to the report in hand.

**h. Going back to Sonnet is not covered.** The start cannot choose a model. He was told ordinary walks stay on the PC until a Sonnet start is confirmed. One line should say so.

## 2. The right problem?
Only half.
- The aim names heavy checks as what keeps walks out, then rules tests out of scope.
- Twelve browser places already let walks run side by side on the PC when no heavy check holds it.
- Finding why 113 multi-check scripts and 48 multi-file runs ran on the PC against "GitHub first" is free and costs no start time. It may remove most waits.
- Do it beside the trial, so he can see which one helped.

## 3. Against his words
**Dropped:**
- "Full tests → GitHub", a column of the list he agreed.
- Telling the open chats.
- Deleting the four test branches (only in the backlog item).
- Asking the chats why no script goes to GitHub (a likely reason is written; nobody was asked).

**Beyond:**
- "Unknown → cloud". He was told "would wait longer".
- The cap of 30 pictures.
- Reading his silence on the one-time task as a no.
- Restating and archiving D4008, D4009 and D1797 before the trial ends. Narrow them for the trial; restate at "keep".

**Weak reason he was given:** the Opus walker goes to the cloud "so it can run alongside". The booking already allows that on the PC. If "one at a time" is still kept by hand for live walks, the plan should say so.

## 4. The five open points
1. The split is mostly right. Change "unknown" to "waited 5 minutes". Fix the heavy checks as well; it probably helps him more.
2. Say nothing in the first minutes; see c.
3. Drop the count by hand. A walker's branch appears only when it pushes at the end, so the list misses running walks and counts finished ones. Use one per chat, two when a medium or high walk has both walkers. Tell him, since he agreed "three".
4. Nothing new in code or pictures: every pushed branch is already public and the data is demo. Two things are new. Work gets pushed earlier. And it is unknown whether a cloud chat started this way carries his connectors (Gmail), so check before the first real walk.
5. A stale build, a session that died part-way, a PASS with no picture, Linux lettering or a UTC clock hiding a fault, a looks row passed in the cloud. See d, e, f.

## 5. Evidence weaker than it reads
- One comparison, one area. The faults were wrong numbers, readable by code. None needed lettering, a phone, the clock or a fine drag.
- The host graded it knowing the answers.
- It used a frozen build and a purpose-made driver, not a job's branch with the project's own walk drivers and `finishWalk`.
- "About 4 minutes to start" is two starts made together. Round one saw about 6. The 14 GB copy will grow it.
- 13½ and 18½ against 21 minutes is when each walker chose to stop, not speed.
- The phone walk was about a minute and six pictures, reported by the cloud chat itself and not re-checked. Its first picture after sign-in was blank below the top bar. WebKit on Linux is neither his iPhone nor the PC's route.
- Cost is unmeasured. The PC walker alone used 306,000 tokens.

## 6. Simplest version
- One trial ruling that narrows, not restates.
- One section in `walk-scripts.md`: the table, the order template, the checks in d to f.
- The five-minute hint.
- One line on the general page.
- No cross-chat count, and no edits to the other three documents until "keep".
- Beside it, the heavy-check question, and the one-time-task question put to him.

## A fresh Opus

**Verdict: sound with changes.** The idea holds. As written, tonight's walk would stall at the finish, lose most of its pictures and leave a branch behind. I read files only and started no cloud chat.

**Check the seat first:** this session runs on Opus 5.6. If it was meant as the Fable read (D4366), that read is still owed.

## Where it breaks, worst first

1. **Nothing tells the host the walk has ended.** `start_session` says a cloud start "never continues you" and ignores `wake_when_done`. The host would sit idle, or report without the second walker.
   - *Fix:* step 2 saves the cloud session's id in the chat's `HANDOFF.md` block. The host sets a timed check that reads that session (`mcp__claude-code-remote__list_events`). No report by a set limit (say 60 minutes) = NOT WALKED, so walk on the PC.

2. **The start may be refused in the very case it is for.** The plan says only that *listing environments* failed off screen. `OUTSTANDING.md` and `HANDOFF.md` say the *start itself* needs the chat on screen. With several chats running, most are off screen, and overnight all may be.
   - *Fix:* test a start from an off-screen chat before writing the rule. If refused, tell him the gain is limited to the chat he has open.
   - "A start fails three times running" would then end the trial for routine refusals. Count only starts that were accepted and then failed.

3. **It breaks D3391 while saying "unchanged".** That ruling keeps a walk's pictures on D until two weeks after merge. Cloud walker A took 123 and kept 30; the rest went with the machine. The plan also omits the everything-day picture.
   - *Fix:* push every picture and the step log to the throwaway branch, with the deciding ones and the everything-day one listed in the report. Otherwise ask him to narrow D3391.

4. **The limit of three cannot be counted.** Walk branches get random names (`awesome-dirac-0r0yqh`) and, as far as the reports show, appear only when the walker pushes at the end. GitHub has over 800 branches.
   - *Fix:* see open point 3.

5. **Leftovers.** Step 4 deletes the walker's branch but not the spare branch from step 1.
   - *Fix:* delete both, only after the copied count matches. Take the walker's branch name from its report, and refuse if it is the job's own branch.

6. **The order misses what the cloud lacks.**
   - *Commit:* the chat starts from the job's pushed branch, so with a spare branch it starts on old code. Give the full commit id and have the walker print it and the bundle name.
   - *Environment:* name "raptor", or a phone walk lands where WebKit is blocked.
   - *Clock:* the test machine ran on UTC, so before 8 am his time "today" is yesterday. Set `UTC+08:00` as an offset, as the send command does, and record the app's date.
   - *Files:* scenarios, saved worlds and approved drawings on D or uncommitted are absent. Put them in the order or on the branch.
   - *Commands:* `npm run pc -- ci` and the `pc-browser.mjs` import. "Book nothing on the PC" is confusing: the walker books its own machine, harmlessly.

7. **The routing rule sits where nobody looks when deciding.** Walkers are assigned at the sizing step, and the second Opus walker goes to the cloud without ever meeting a WAIT line.
   - *Fix:* add `bug-check-order.md` §7.0 and its checklist to "What is built". Make that the main reminder.

## Rulings not named
- **D3997** says phone walks stay on his PC until he rules on the Mac trial. The new ruling must narrow it.
- **D4227** requires each started chat's thinking level to be set. The cloud start ignores model and effort. Have the walker report both, and record this as an exception.
- **D4342/D4365:** the plan never says who signs off when the only walker is in the cloud. State that the first Opus signs off wherever it walks, and the second never does.
- The guide changes need two readers and his "merge live". His-words file says so; the plan does not.

## Open points
1. **The split is right, but heavy checks come first.** 262 checks in about 300 minutes is just over a minute each, so a five-minute wait usually means a queue. A heavy check also waits for every open browser while blocking new starts, so one 20-minute live walk can jam everyone. Moving the second walker therefore helps all chats. Do both: enforcing D3994 is cheaper and probably the bigger gain.
2. **Say nothing at first.** The WAIT line prints at second zero, and the code cannot tell live from scripted (both are "walk <file>"). Print once after about 3 minutes: "If this is a live walk, consider the cloud: <section>". Skip it off Windows. The chat must then stop its own waiting driver, never with `kill -9`.
3. **One per chat, no count across chats.** He was told three, as the agent's figure, so tell him.
4. **Little new is exposed.** Deleting a branch does not reliably remove what was pushed. Ban environment values, tokens, personal details and place names from reports.
5. **False passes:**
   - old commit, wrong build or wrong date;
   - a walker that died or hit the allowance, read as "no finds";
   - NOT DONE folded into PASS;
   - a find that fails to reproduce on the PC, quietly dropped (record it as "cloud only");
   - Chrome 159 used where the project expects 151;
   - a walker that read the evidence sheets, since the whole project is there.

   *Fix:* the host accepts only a report with commit, bundle name, app date, browser version, every scenario marked PASS / FAIL / NOT DONE, and a matching picture count.

## Cut
- "Allowance before and after": meaningless while other chats run. Use the walker's own token count if shown.
- "Or take a frozen build": building took 6 seconds.
- The cross-chat count.

## D4366
His words support the swap. Three things to fix:
- "Nothing is owed" is not his. It is a fair reading, but must be marked.
- "Only" is also a reading.
- "Blind" and "once" were dropped, and "challenges" does not say what is asked.

Corrected: **For the cloud walks plan, a fresh Fable, not Astra, checks once whether the plan is sound, beside the fresh Opus, each blind to the other. This is a one-off, and Astra's read of this plan is not owed (both the agent's readings).**

Mark it spent and archive it once the read is done.
