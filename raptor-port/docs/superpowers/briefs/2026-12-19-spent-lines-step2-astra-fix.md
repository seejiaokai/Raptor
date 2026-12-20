## Part 1 — Replacement lines

```text
@@@ .claude/rules/decisions/scheduler.md | 1 | - Before a man's SANS posting runs,
- Before a man's SANS posting runs, the crew list strikes him for nothing filed on a day from its date. An armed seat's reason reads "SANS from Fri 17 Jul: no availability filed". Never tell the scheduler to file. From that date the usual words apply. The reason goes once filed. See the next line for his bell's words [D2338, D2340, D2341, D2342, D2390, D2564, D2576, D2577, D2578, D2584, D2587].
@@@ END
@@@ .claude/rules/decisions/scheduler.md | 1 | - The original rules engine stays
- The move to strict checking leaves the rules engine as copied from the original, word for word, protected by the original app's 728 tests [D1537]. For the review's open findings see [ENGINE-RULES-REVIEW].
@@@ END
@@@ .claude/rules/decisions/scheduler.md | 1 | - Every warning the app writes
- Every warning the app writes is short and concise. Each reads on its own — who, which items, their times and why it is a problem, in plain words, so he need not look at the schedule. Call a time the app supplies because none was typed "assumed". He likes the five shortened examples in D2051 — a short label, then the items and times (the agent's reading of the pattern). Use "Conflict", never "Clash" or "booked for two things at once". Since a day can have several double turns, one line counts and names everyone double turning [D2045, D2048, D2050, D2051, D2070, D2057].
@@@ END
@@@ .claude/rules/decisions/scheduler.md | 1 | - A conflict between a flight and another item
- A conflict between a flight and another item shows the time that explains it — step before take-off, dekit after landing, take-off and landing for an overlap that starts in flight. If the other item starts in the step and runs into the flight, show the step and take-off. Both step and dekit follow the Logic settings — "Conflict: RU AD (step 12:00, T/O 13:00) & BRIEFING 12:40–13:00" [D2058].
@@@ END
@@@ .claude/rules/decisions/scheduler.md | 1 | - Its last questions:
- The amendment look's last questions: nine details stay as built, the last in-time line deleted unmarked among them [D3062]; a waiting late request's words coloured, dotted, on both week pages [D3063]; a screen reader told "changed in ALn", empty places too [D3064, D3066], and no more than that: an erased remark, a late request and the rest stay silent, "FCP empty, Empty" stays, no VoiceOver check on his iPhone, and no screen-reader work anywhere from now [D3072, D3071].
@@@ END
@@@ .claude/rules/decisions/scheduler.md | 1 | - Also under it:
- Also under the amendment look: an amendment with nothing to mark is still listed on the AL line under Signed, its tag a button opening that version [D3124, D3130]; the day's and Signed line's tags keep their words in the new colours, "Publish ALn" its words with no amendment colour [D2982, D3017]; AL7 on share pink, a puck's number and the key telling them apart; View-only Sched's working copy marks waiting changes as Edit Schedule does [D2982].
@@@ END
@@@ .claude/rules/decisions/people-accounts.md | 1 | - One place in the app answers
- One place in the app answers "may this person do this?", mirroring the data model's permissions table (§11), which matches every ruling. A test fails if app and table differ. On Quals a test per column checks a member edits only his own row [D200, D149, D218, D1510, D1651, D1589].
@@@ END
@@@ .claude/rules/decisions/leave-war.md | 1 | - The faint tint under the mouse
- The faint tint under the mouse covers the row's name and balance cells too, so whose line it is shows at a glance. Those pinned cells stay solid. The signed-in person's own highlighted row and the phone stay unchanged [D2171, D2177, D2157].
@@@ END
@@@ .claude/rules/decisions/leave-war.md | 1 | - Leave War grid performance — the year grid
- Leave War grid performance — the year grid draws whole months at their real widths over year-wide placeholders. A phone keeps a rolling window ahead of the finger. A desktop draws the whole year while the Leave War is on screen. While the Leave War is off screen, it draws only a few months, and only while the user is idle. The grid shrinks when left and rebuilds on return. See `ui-contracts.md` §The Leave War grid draws a window of months.
@@@ END
@@@ .claude/rules/decisions/leave-war.md | 1 | - A leave with set hours across noon
- A leave with set hours across noon counts 0.5 at six hours or less and 1 above. For a half day use the side of noon its middle falls on. Exactly noon counts as morning (the agent's reading, still open). Two set-hours leaves wholly within the same half cost 0.5 in all. The app charges a whole day for two whose hours together cross noon and total more than six hours (the agent's reading, still open). Still to build — count a leave filed wholly inside one half by length too, keeping the piece left by a medical's cut at its own half [D2968, D3031, D3045, D3046].
@@@ END
@@@ .claude/rules/decisions/oil.md | 1 | - OIL Earn (`[OIL-AUTO-REMOVE]`
- OIL Earn (`[OIL-AUTO-REMOVE]` in `OUTSTANDING-ARCHIVE.md`) — the gates and `raptor-port/docs/handpass/2026-09-22-oil-walk.md` are the evidence (defects fixed red-first, no repeat due). Never assume he saw the walked Saturday. Design of record — `raptor-port/docs/superpowers/specs/2026-09-21-oil-auto-remove-decisions.md`. Do not reopen §§8–9.
@@@ END
@@@ .claude/rules/decisions/oil.md | 1 | - Design's D1793, Leave War's D265
- Design's D1793, Leave War's D265 with D260, narrowed by D3021, People & accounts' D327 and How we work's D54 and D56. Leave "1 pending" on weekends issued before OIL counted those behind duty desk, sim seat or extras placeholders. He republishes the day once for their earned OIL. Demo data goes before the database step.
@@@ END
@@@ .claude/rules/decisions/inputs.md | 1 | - This page keeps his standing rules,
- This page keeps his standing rules, likes and what a fresh model would get wrong untold. Keep the full rows whole. The "Built, held by tests" line takes only this area's rulings, each named and held whole by a test. His go for Inputs eases the documents check for this page only [D1943, D1942, D1941].
@@@ END
@@@ .claude/rules/decisions/tracker.md | 1 | - This page keeps his standing rules,
- This page keeps his standing rules, likes and what a fresh model would get wrong untold. Keep the full rows whole. The "Built, held by tests" line takes only this area's rulings, each named and held whole by a test [D1942, D1941].
@@@ END
```

## Part 2 — Checks and decisions

| Fix | What changed and what I checked |
|---|---|
| K1 | Restored “short and concise” for every warning. D2048 and D2070 expressly retain it. |
| K2 | Made the step-to-flight case explicit. D2058, the warning test for the 11:30–12:30 meeting and the conflict calculation agree. |
| K3 | Kept D1537’s protection in its strict-checking context and the open findings pointer. The build includes the engine in strict checking. The general page still says otherwise, outside this round’s scope. |
| K4 | Pointed directly to the next line. Checked D2340, D2342 and the adjoining bell wording. |
| K5 | Named the amendment look in both openings. Checked D3062, D2982 and D3124. Everything after each opening stays unchanged. |
| K6 | Separated the permissions-table test from the Quals test per column. Checked D200(1), D200(3), D149 and both sets of tests. |
| K7 | Distinguished leaves wholly within one half from combined hours crossing noon. Checked D3031, D3045, D3046 and both boundary cases in the hours tests. Both open readings remain marked. |
| K8 | Restored the two desktop conditions and the idle-only restriction. Checked the grid contract’s on-screen and off-screen clauses. |
| K9 | Named the signed-in person, following D2177. |
| K10 | Made him the person who republishes the day once, for their earned OIL. Checked D54 and its general-page wording. |
| K11 | Restored “the walked Saturday”. Checked the original line and the OIL walk record. |
| K12 | Named the documents check and Inputs-only approval under D1943. **Tracker’s approval condition is spent.** D1942 concerned the conversions, D1947 names Leave War as the last area, and all nine pages now carry the conversion marker. Kept D1942’s continuing rules and citation. |

**Checks:** All 14 prefixes match once. Calculated OIL at exactly 18,200 bytes and People & accounts at 28,798 bytes. All six pages fit their limits. No disagreement with the accepted findings.

**Walk:** None. Read-only wording work. Tests inspected, not run. No files changed.

**Rulings:** None this session.