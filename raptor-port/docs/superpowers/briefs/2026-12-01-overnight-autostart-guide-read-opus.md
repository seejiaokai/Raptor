SCOPE: I opened the brief, the whole of `.claude/skills/overnight/SKILL.md` as it stands, and the last commit's file list. I read the full rows of D596, D867, D869, D1443, D1104, D1093, D1980, D667, D766, D2023, D1416 and D1415, the overnight lines of `.claude/rules/decisions/how-we-work.md` and `raptor-port/docs/how-we-work-when-needed.md` §Overnight runs. I also read the tool descriptions of Monitor, request_keep_awake and TaskStop (loaded only, never called). I did not open HANDOFF.md, OUTSTANDING.md, any brief dated 2026-12-01 or any other reader's report. I changed no file.

## 1. Does each change say what D3008 meant, no more and no less?

**1a. The "reply after the night has started" bullet (step 6a, its last bullet) is the agent's own rule, written as if it were his.** D3008 only covers a reply within the 30 minutes ("followed as before"). Three things in the bullet are not in his words: a job he did not select is stopped at the next clean point; a piece is redone to his answer "if the night allows"; and a "stop" or "wait" stops the night. On a real night a later chat would treat these as his rulings and never put them to him.
- Fix: add at the bullet's end, "(the agent's reading — D3008 does not say what a reply after the start does)".

**1b. Putting each recommendation back to him in the morning is also unmarked.** This is step 6a's third bullet ("the morning report puts each back to him … his to change"), and step 6's message line repeats it ("Each one I take that way is listed in the morning for you to change"). It is a sound safeguard, and "never recorded as one" follows from D869. But D3008 does not say it.
- Fix: in the third bullet, after "his to change", add "(the agent's reading)".

**1c. Nothing in D3008 is left out.** The recommended jobs, each unanswered question at its recommendation, a reply within 30 minutes followed as before, and parking his choices and carrying on are all there.

## 2. Does it contradict another line of the guide or another ruling?

**2a. The head still says the command is not permission "to answer a product question for him. Those stay his, every night."** Taking a recommended answer when he has not replied is answering it for him, for the night. Part 2's "Never what the head says the command is not" then points a night chat at that line, and it clashes with step 6a. The chat may refuse to take a product question's recommendation, or take it and break the head.
- Fix: after "or to answer a product question for him", insert "(a question taken at its recommendation for want of a reply — D3008, step 6a — is settled for that night only and put back to him in the morning; it is never his answer)".

**2b. A design question he never saw clashes with step 4, D541, D853 and D1625.** Step 4 says "Not tonight: a visual change he has not seen in a picture (D541, D853)". D1625 says anything new he will see is shown before it is built. With no reply, he has not seen the picture, yet step 6a builds to the recommended design. D3008 says "each unanswered question" and does not clearly reach a design he has not looked at. D90 says every clash is named, and a case the newer ruling does not clearly cover goes to him. On a real night he wakes to a screen built in a design he never looked at; at best a night of work is redone.
- Fix: add a bullet to step 6a: "A question that carries a picture he has not seen (a design question) is not taken at its recommendation: the piece it governs waits, as a skipped question does (step 7), and is named in the morning (the agent's reading of D3008 beside D541, D853, D1625 — the clash put to him)."
- The alternative is to put this clash to him before the guide merges.

**2c. The "names the work" paragraph contradicts itself.** Its second line still says the questions are "asked, and answered, before it starts". Its new ending says it starts after 30 minutes without an answer.
- Fix: replace "asked, and answered, before it starts" with "asked before it starts, and answered or, after 30 minutes without a reply, taken at their recommendation (step 6a)".

**2d. Two rules now count his hours differently.** Step 6a counts his hours "from his `/overnight` message". Step 7, which step 6a's last bullet says applies to a reply after the start, says "A reply more than about an hour after the message: … count his hours from the reply". If he replies after 90 minutes while the night is running, the two give different end times.
- Fix: in step 7, after "count his hours from the reply", add "— unless the night already started with no reply (step 6a), when they still count from his `/overnight` message".

**2e. Other files still say the opposite (D201: fix what a ruling leaves behind).** Nothing in this branch updates them, though the branch holding D3008's row may:
- `how-we-work.md` line 142, "he selects each night's jobs";
- `how-we-work-when-needed.md` §Overnight runs, first line, "he selects, its questions come first, then it runs";
- D867's row, "nothing starts until he has selected", which should be marked as narrowed by D3008;
- D2023, "each night he selects its jobs".

If the D3008 branch does not cover these, a later chat reading the general rulings will refuse to auto-start, or will flag the guide as breaking D867.
- Fix: in the same change, add "— or, with no reply within 30 minutes, the recommended jobs start (D3008)" to both lines. Mark D867's row and D2023's row as narrowed by D3008.

## 3. Does it drop a safeguard the guide had?

- **Product questions:** weakened, see 2a.
- **"A visual change he has not seen in a picture" held:** weakened, see 2b.
- **The rest are kept:**
  - nothing merges and nothing reaches `main`;
  - his selection, or the recommended jobs, only;
  - a question skipped in a reply is never a yes (step 7 is unchanged for replies);
  - a new decision of his is recorded as a ruling, and a recommendation taken is not.
- **The safeguard that was replaced on purpose:** "Nothing starts until you reply". D3008 orders that change.

## 4. Does it add bulk?

Mostly no finding. One saving: if 5a's fix is taken, step 6a's parenthesis "(`sleep 1800; … `timeout_ms` 1800000 — the longest a monitor runs; if it expires before printing, its expiry notice is the same wake-up)" becomes one short command. The added checklist line and the morning-report addition are needed.

## 5. Will the mechanism work with the tools as written?

**5a. The timer: a Monitor is the wrong tool, and it can wake the chat twice.**
- The Monitor tool's own guidance says that for a single notification you use Bash with `run_in_background` and a command that exits, not a Monitor.
- As written, the monitor's 30-minute limit starts a moment before `sleep 1800` does, so the expiry usually kills it before the line prints. The wake then rests on the expiry notice.
- If the line does print first, the command exits and a second notice (the exit) follows. That stray event can land mid-start, or be mistaken for one of Part 2's own timers. The guide does not say that a second event from the same timer is ignored.
- Fix: "start a background timer — the shell in the background (`run_in_background`) with `sleep 1800; echo "30 minutes up, no reply"`, which wakes the chat once when it ends", and add "Any later event of this timer is ignored."
- If a Monitor is kept, use `sleep 1780` so the line comes before the expiry, and add the same ignore line.

**5b. Keeping the PC awake for the 30 minutes is not shown to work.** This is the most serious risk. request_keep_awake with `until: "session_idle"` "lets go once the session has been idle for about 5 minutes". Step 6a ends the turn to wait for him, so the session is idle. The tool's description does not say whether a pending background timer counts as activity. If it does not:
- the hold lapses about 5 minutes in;
- Windows' own sleep setting then rules, and if that is under 30 minutes the PC sleeps;
- the timer's sleep freezes, and the night never starts.

That is the very "I thought u would have started" morning D3008 exists to prevent. Part 2's coordinator rests on the same unproven assumption. Two further gaps:
- the hold "needs approval"; in auto mode the classifier decides each call, and if it is refused "nothing is held";
- step 6a says nothing for a refused hold.

Fix, either of:
- (i) Prove it once, in the day: arm the hold and a 30-minute timer, end the turn, and after 10 minutes run `powercfg /requests` to see whether the app still holds the PC awake. Record the result in `raptor-port/docs/gates-and-deploy.md`.
- (ii) Never let the session go idle for 5 minutes. Use a timer that wakes the chat every 4 minutes ("tick 1 of 7" … then "30 minutes up, no reply"). On each tick the chat checks for his message and ends the turn silently; on the last tick it starts.

In both cases add: "If the keep-awake result says nothing is held, the message says so and asks him to set the PC not to sleep, or to reply before he sleeps."

**5c. Telling the timer's wake from his reply: no finding.** "It is not a reply from him" matches the tool ("Events … are not replies from the user"). Stopping the timer on his reply, plus the check that no message of his came after step 6's, covers both orders.

**5d. He replies just as it fires: handled, with one gap.** If his message arrives after the start has begun, step 6a's last bullet takes it, subject to 1a and 2d. The gap: a reply that is neither a selection nor a "stop", such as "what does job 3 mean?" or "give me 5 minutes". That reply stops the timer (step 6a's first bullet) and nothing re-arms it. If he then answers nothing more and sleeps, the night never starts.
- Fix: add to the first bullet: "A reply that neither selects nor says stop (a question back, "give me a minute") is answered and the 30 minutes armed again from that answer, the new time named in it (the agent's reading)."

**5e. The questions page that is still filling.** Step 6's existing line covers the case where he waits up for drawings, with the page republished as each question's helper returns. The 30 minutes count from the first message, before every question has been put. D3008's trigger is when it "has put … its questions to him". At minute 30 the night can start on the recommended answer to a design question whose picture has not reached him yet.
- Fix: add to step 6a: "While questions are still being added to the page, the 30 minutes count from the last one put to him: stop the timer and arm it again at each republish, the new time in that one line."

**5f. The stated time against the real fire: no finding.** Step 6's text is written before the timer's tool call in the same response, so the timer fires a little after the stated time. That errs in his favour.