**Verdict:** no live rule was lost. There is one medium fault (the merge note in the backlog) and one false statement (the full rows' header). There are three lower gaps in the list on top. Both owner questions need rewording. Everything was read at commit b1779ce3bb; I changed nothing in the project (only a scratch script).

## PART 1. Findings

**1. MEDIUM. Fixed but broke something else: OUTSTANDING.md, [HOW-WE-WORK-MOVE-REST], "Where the multi-squadron chats' merge of `main` will stop".**
- It names two lines. I ran a trial merge of b1779ce3bb with each open branch, written to no branch. It stops in these places:

| Branch | Page | Guide | Full rows |
|---|---|---|---|
| `claude/msq-guard-496` | 7 | 3 | 9 |
| `claude/db-limits-test-398` | 2 | 1 | 2 |
| `claude/jovial-bardeen-ddedea` | 3 | 0 | 4 |
| `claude/draft-count-handover-360` | 1 | 1 | 2 |

- Failure: the advice "Keep `main`'s place and both sides' words" is wrong for blocks this large. The branch side of several still holds moved lines, for example the mock-up line D3263 and the screen-design line D1554. Keeping both sides puts moved rules back on the page, stated twice. The merged page with its conflict blocks is 94,073 bytes.
- Use: "**Where the merges of `main` will stop (trial merge, 24 Dec 26):** the multi-squadron branch in 7 places on the page, 3 in the guide and 9 in the full rows; the other three branches in 1 to 3 on the page. In each, start from `main`'s side. Add only the lines the branch itself added or changed since it last took `main`, each to where that rule now stands, the page or its section of the guide. Never keep both sides whole: that puts the moved rules back on the page."
- The size figures there are nearly right. Net growth is 7,208 + 4,835 + 1,152 + 496 = 13,691 bytes. Room on the page is now 251 bytes, not 549.

**2. LOW-MEDIUM. New statement is false: the header of `.claude/decisions-full/how-we-work.md`.**
- It says the line under a section's heading on the page names the guide's section that holds the rule. Rules that crossed sections break this:
  - D3003's row says "§Order of work"; the rule is in §Multi-squadron reads and one-offs.
  - D4401's row says "§Long runs"; the rule is in §The rules diet.
  - D2269's row says "§Models and readers"; the rule is in §Order of work.
- Use, in place of that sentence: "Where a row's last cell names a section of the page and the rule is not there, find it by its number: `grep -n 'D3003' raptor-port/docs/how-we-work-when-needed.md`."

**3. LOW-MEDIUM. Order-of-work bullet: "Starting a job the backlog names in square brackets: search that section for its name" misses rules.**
- [APP-SPEED] is open and its step 2 is next. Searching the name finds one line only. The three lines after it never say [APP-SPEED]: the readout, "stays as built", and D2482's two timed checks for step 2. D2482 is not cited in the backlog or in the speed plan either, so step 2 could be built without its checks.
- [FABLE-READ-FAULTS] is also not on its line (D2268). That one is live, so little harm.
- Fix in the guide, labels only: end those three speed lines with "— [APP-SPEED]" and the D2268 line with "— [FABLE-READ-FAULTS]".

**4. LOW. D90/D201 coming off the list leaves a small gap.**
- `record-decisions.md` loads everywhere and keeps "the later wins". It does not keep three clauses: name every clash with both dates; an undated rule loses to a dated one; an unclear case goes to him.
- A chat that meets two clashing rulings while building, not recording, has no trigger to open the section.
- Use: "Recording or changing a rule, or two of his rulings that clash → …" (about 40 bytes; it fits).

**5. LOW. Where a new rule goes: the words contradict themselves.**
- "A new general rule needed only at one moment goes in its section. It goes on the page if most jobs need it…": "It" is a rule already said to be needed at one moment only. The same wording is in the guide, D4500's reading (6), DECISIONS.md and the hook.
- Use: "A new general rule goes on the page if most jobs need it, if a chat that sees only the page would do harm without it, or if in doubt; otherwise in its section of the guide (the agent's readings) [D4500]."

**6. LOW. A reading is missing from D4500's row.**
- Reading (4) says two lines on the list he was told of stay on the page. The backlog now keeps a third, D2140's, and marks it as a reading there only. He was told 106 lines would move.
- Use in (4): "three lines … stay: … and what is put to him is checked first (D2140), as it binds every plan, report and answer."

**7. LOW. Wording.**
- "First try to make a mistake impossible" can be misread. Use: "For a mistake, first try to make it impossible [D4235]."
- "More: §Order of work" stands under a heading with the same name, as does "More: §Secrets and the repo", so each reads as pointing to itself. Use "In the guide: §…". Check first that the document check does not look for the old words.
- HANDOFF.md, this chat's block, still says "the 23 lines" and "Questions waiting for him: none yet". Bring it level before the push.

### The checks you asked for

**The deleted line "No whole-page rewording, nightly sorting or further ticked lists…": proved, nothing lost.**

| Clause | Where it stands now (guide, §The rules diet) |
|---|---|
| No whole-page rewording | the bullet "No whole-page rewording" |
| No nightly sorting, no ticked lists, no removal round unless he rules | the bullet "No nightly sorting" |
| Existing unbuilt lines stay | "No whole-page rewording" |
| An old built line leaves when a test holds it whole | "No whole-page rewording", with the test's conditions |
| A new ruling about one built thing stays until held | "No whole-page rewording" |
| Both move whole to the register, still live | "No whole-page rewording" |
| A fresh Opus checks the move blind | added there by this commit; it was the only clause missing |
| Tastes, preferences, how we work, permissions, saved data, OIL and the published record stay | "No nightly sorting" ("who may do what, what is saved") |

All its citations are carried across the two bullets.

**The four rules that came off the list**

| Rule | Still where it is needed? |
|---|---|
| D90/D201 | Mostly; see finding 4 |
| D1537 | Yes. `scheduler.md` states it and loads with any engine file. Strict checking is also switched on in the app's own settings |
| D1271/D1273 | Yes. In the bug-check order and the guide's walks section; the page's Sonnet line still has the host open the walkers' pictures |
| D1494/D1495 | Yes. In the bug-check order twice, in the guide, and the list's trigger for a screen with an approved drawing |

**The list's bullets**
- **Allowance:** true to D1033, D1415, D3191, D3451 and D4017. Reporting the figure stands in D1033's rule sentence, so "reading" is modest, not wrong.
- **Limits test:** true to D3402 (6) and (7), and clear alone.
- **Question bullet:** true to D541, D853, D2439, D2920 and D3121.
- **The two rule-keeping bullets:** true; wording as in findings 5 and 7. The headings they name exist and match.
- **The rest:** true to their rulings.

**Readings:** all marked except finding 6's, and none contradicts a ruling.

**Moved blocks in §Order of work:** they read right, with no broken "above", "below" or "that section".

**Agreement between files:** the page, guide, DECISIONS.md, doc-structure.md, doc-budget.md, shipping.md, shipping-steps.md and the hook all agree on where a new rule goes and that only he raises the page's limit. The one flaw is finding 5's shared wording.

### Each fix, marked

| Fix | Mark |
|---|---|
| The list says when to notice the moment (allowance, a mistake) | fixed |
| Question and redraw bullets | fixed |
| Limits-test bullet | fixed |
| Order-of-work bullet and the section's reordering | reordering fixed; the name search still broken (3) |
| Rule-keeping split in two | fixed; wording (5, 7) |
| The guide's own copy of the list removed | fixed |
| Duplicate diet line removed | fixed |
| "Asked each time" marked as a reading | fixed everywhere |
| Four rules off the list | fixed, bar the gap in (4) |
| Full rows' header | broke something else (2) |
| Notes on the older rows, DECISIONS.md, hook, doc-structure, doc-budget, shipping-steps, design-practices, guide-full | fixed |
| Backlog, rest of the move | broke something else (1) |
| Backlog, guide's size | fixed; measured 73,443 bytes, the three sections 18,703, 16,752 and 11,228 |
| Astra's later-reads entry | fixed |

## PART 2. The two questions

**Figures, measured**
- The page is 38,249 bytes, limit 38,500, so about 250 of room: right.
- It was 59,771 before: "59,800" is right.
- The four jobs add 13,691: say "about 13,700".
- With all of them the page is about 52,000: right.
- "A few times most days" is low. The general list alone holds about 150 rulings from 1 to 23 December, six or seven a day.

**Faults**
- **Q1 A hides its cost:** a chat may not open the second page and so miss the rule. That is the risk he was told of before his yes.
- **Q1 A also hides that the first page is full,** so a rule every job needs brings a request for room too.
- **Q1 B understates its cost.** 250 characters is less than one average rule (about 390), so he would be asked at almost every new rule, not "often".
- **Q2 A says "asks you once".** It is once per job, so up to four times.
- **Q2 B gives no cost.** It hands back nearly two-thirds of what this job saved (13,700 of 21,500), read by every chat.
- **Q2 seems to hang on Q1's answer.** It should say it stands alone.
- **Words he may stumble on:** "only at one moment" lines; "the day heading's count".

**Final wording I would send**

> **Question 1. Where should your new "how we work" rules go?**
>
> When it happens: each time you tell a chat a new rule about how we work. This month that is about six or seven a day. Example: "every mock-up must show the phone picture first". Only a chat drawing a mock-up needs that one.
>
> There are two pages. Every chat reads the first page at its start. The second is opened only when its subject comes up.
>
> - **A (recommended).** The rule goes on the second page, under its subject, here "Mock-ups". A rule most jobs need still goes on the first page. The cost: a chat could forget to open the second page and miss a rule. The first page lists when to open it, to lower that risk.
> - **B.** Every new rule goes on the first page, and moves off only when you say so. No chat can miss it. The cost: the first page is full, with less room than one more rule, so chats would ask you for more room almost every time, and the page grows long again.
>
> **Question 2. Four unfinished jobs have already written new rules for the first page. How should they fit?**
>
> When it happens: once for each job, when it is about to go live. The four are the multi-squadron work, the database limits test, the sharing of your PC between chats, and the "N new" count on a draft day's heading. Together they add about 13,700 characters. The first page has room for about 250. This is only about rules already written, so it stands whatever you answer to question 1.
>
> - **A (recommended).** Each job puts the rules that only some chats need on the second page. If the rest do not fit, it shows you the list and asks for room, once for each job, so four times at most.
> - **B.** Make room for all of them now, with no more asking for these four. The first page goes back up to about 52,000 characters. It was 59,800 before this clean-up and is 38,200 now, so nearly two-thirds of what was cut comes back, and every chat reads it.
