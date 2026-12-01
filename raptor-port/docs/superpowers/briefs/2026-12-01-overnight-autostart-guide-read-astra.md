SCOPE: Read the whole `.claude/skills/overnight/SKILL.md`; searched `.claude/rules/decisions/how-we-work.md`; read `raptor-port/docs/how-we-work-when-needed.md` §Overnight runs; read the full rows of D596, D867, D869, D1443, D1104, D1093 and D1980. Used your supplied D3008 and tool descriptions. Checked the latest commit, which is an exported-copy addition, so used your supplied diff to identify changes. Opened no other reader’s report. Changed nothing and did not run the app.

**1. Does it carry out D3008 — no more, no less?**

**Finding 1 — lines 104–107: the late-reply policy is an unmarked interpretation.**

D3008 covers silence for 30 minutes and replies within that period. It does not specify stopping at a “clean point”, pushing unfinished work, or leaving a contrary recommendation built when time runs out. Those are proposed handling rules, presented beneath the D3008 heading without qualification.

**Consequence:** a later agent could treat these choices—including delaying a stop—as instructions the owner expressly gave.

**Exact fix:** replace the opening of that bullet with:

> **His reply after the night has started — the agent’s reading, not a rule stated in D3008:** step 7 applies to his selection and answers.

The remaining handling can follow that qualification, subject to Finding 3 below. No other omission from D3008 found.

**2. Does it contradict the guide or another ruling?**

**Finding 2 — lines 15–18, 22 and 70: unconditional prohibitions still contradict the new exception.**

The guide authorizes starting recommended jobs and taking recommended answers, but still says it cannot build an unselected job, answer a product question, or start before questions are answered.

**Consequence:** an agent following those prohibitions could wait all night despite the new instruction.

**Exact fixes:**

At line 15, replace:

> It is NOT permission to build a job he did not select,

with:

> It is NOT permission to build outside his selection or, on a no-reply start under step 6a, outside the recommended jobs shown to him,

At lines 18–19, replace:

> or to answer a product question for him. Those stay his, every night.

with:

> or to treat a recommended answer as his product decision. Only the answers shown to him before the wait may be taken under step 6a; new questions during the run follow Part 2.

At line 22, replace:

> asked, and answered, before it starts

with:

> put to him before it starts and handled under steps 6a and 7

At line 70, replace:

> the questions that must be answered before it starts

with:

> the questions to put to him before it starts

**Finding 3 — lines 99 and 104 conflict with lines 112–113: a late reply can restart the night’s allowance of hours.**

The automatic start counts hours from the original command. But the late-reply bullet applies step 7, which says a reply after about an hour counts the hours from that reply.

**Consequence:** `/overnight 8` starts automatically, then a reply two hours later silently extends the finish by two hours.

**Exact fix:** replace the late-reply sentence at lines 112–113 with:

> **A reply more than about an hour after the message:** look again (steps 1 and 3). If the night has not started, count his hours from the reply. If it has started, keep its existing finish time unless he changes it (the agent’s reading). If anything changed, say so in one line and go on.

The older selection requirement in D867 is expressly narrowed by the supplied D3008; that difference is not itself a finding.

**3. Does it drop a safeguard?**

**No finding beyond the conflicting wording above.** Step 7 still says a skipped question is never a yes and requires new decisions to be recorded. The merge restrictions remain, including the existing express “auto merge live” exception. Recommendations taken through silence are explicitly distinguished from his rulings. New roadblocks still follow D596.

**4. Does it add unnecessary bulk?**

**No finding.** The explanation, saved record, morning report and checklist serve different purposes. The late-reply paragraph needs qualification, rather than removal merely to shorten the guide.

**5. Will the mechanism work with the stated tools?**

**Finding 4 — lines 89–92: the silent timer does not keep the PC awake for 30 minutes.**

The agent ends its turn with a hold that releases after about five idle minutes. The timer prints nothing until minute 30. Nothing in the supplied tool contract says a silent background command prevents session idleness. Lines 125–127 also acknowledge this sleep risk.

**Consequence:** the PC can sleep before the deadline. The timer is not an operating-system wake alarm, so the promised start can be missed.

**Exact replacement for lines 89–92:**

> **Arm the wait after sending step 6’s complete proposal.** Record its send time and the deadline 30 minutes later. Call `request_keep_awake` with `until: "session_idle"`. Start a background `Monitor` that prints a timer notice every 60 seconds (`while :; do sleep 60; echo "overnight timer check"; done`), with `timeout_ms` set to the milliseconds remaining until the deadline, at most 1800000. Keep its task ID, then end the turn. On each notice, check for his reply and read the clock. Before the deadline, renew the keep-awake hold and end the turn without starting work. An early expiry re-arms the timer for the remaining time; only reaching the recorded deadline permits a no-reply start. Timer notices are not his replies and require no message to him.

This uses background waiting and stays within the supplied timeout limit.

**Finding 5 — lines 93–100: there is a gap between checking for his reply and starting, and no explicit protection against handling the deadline twice.**

After its single reply check, the agent refreshes the working state and allowance before writing the plan. His reply can arrive during those checks. The instructions do not explicitly recheck before acting, and the late-reply bullet only describes a night that has already started. Stopping a task also cannot retract a notice already delivered.

**Consequence:** the agent could start the recommendations despite a contrary reply arriving during preparation, or process an already queued timer notice again.

**Exact fix:** replace the reply and deadline handling at lines 93–100 with the following, retaining the separately labelled interpretation about counting his hours:

> **His reply takes precedence whenever it is received.** Mark the wait finished before following step 7, and cancel its timer if still running. Ignore later notices from that timer. At or after the deadline, if no reply has arrived and the wait is still pending, mark it finished before preparing the automatic start and cancel the timer if still running. Re-run steps 1 and 3. Check again for his reply before writing the night’s plan or starting a job; if one has arrived, follow step 7. Otherwise use the recommended jobs and answers already shown to him, including Low or Medium. Drop any job another chat now holds and name it in the morning report. Then continue to steps 8 and 9 without ending the turn.

Treating the timer’s expiry as a wake is otherwise sound under the supplied contract. The current wording correctly distinguishes a timer event from a user reply.

Rulings: none — read-only review.