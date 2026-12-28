# The choices on the checks, third version, after Fable's and Astra's review (chat 631, 28 Dec 26)

In place of `2026-12-28-checks-choices.md`, which he saw. The reviews he asked for: `2026-12-28-checks-review-fable.md`, `2026-12-28-checks-review-astra.md`. The plans and the facts are named there.

## What goes to him

**What Fable and Astra said**

| | Fable | Astra | My recommendation now |
|---|---|---|---|
| 1. Quick checks while fixing | Yes, changed | Yes, changed | **Yes, changed** |
| 2. Drop the second check after a merge | Yes, but last | Not yet | **Not yet** (was yes) |
| 3. No full check for notes | Yes, the smallest gain | Yes | **Yes, later** |
| 4. Divide the slowest tests | Yes, as a trial | Yes, as a trial | **Yes, as a trial** |

**Pro has changed the picture.** Checks that overlapped this afternoon took 25 to 41 minutes before Pro. The first two since took 15 and 17, though they overlapped too. That is only two checks so far.

**1. When a chat fixes faults it found in testing, should every save run the full check?**
- **A (recommended): one full check when the job is built, running while it is tested, as today. Then a quick check, about 5 minutes, at each save that fixes something. Then one full check at the end.** About 2 or 3 full checks a job; half of today's jobs take 4 or more. Before, I had only the one at the end. Both said to keep the first, so a fault elsewhere in the app shows early.
  *What we lose:* a fault that a fix causes elsewhere shows at the end, not at that save.
- **B: as now,** a full check at every save.

**2. After your "merge live", should the full check run again on the same files?**
- **A: no, when the files are proven identical.** One full check runs each night instead.
- **B (recommended for now): keep it, and count in the background what dropping it would save.** With Pro and 4, it would save a chat about 5 to 7 minutes a merge, and you nothing: your link already updates early. It takes days to build and is the riskiest of the four. I would ask you again with real figures, at the latest before the project goes private, when it matters most.

**3. When a finished job only adds its written notes, should the full check run again?**
- **A (recommended): no, the small checks only,** starting with the test reports no test reads. Built after 1 and 4. It saves about 5 to 15 minutes each time; the 70 minutes I quoted was before Pro.
  *What we lose:* if a file the app or a test does use were put on the list by mistake, a change to it could pass unchecked. While you keep the check after a merge (2 B), that one would still catch it.
- **B: as now.**

**4. Should we divide the slowest tests and spread the check over more of your 40 machines?**
- **A (recommended): yes, as a trial, kept only if a check running alone gets at least 3 minutes faster and two at once are no slower.** Alone, about 8 to 12 minutes, against about 14 to 17 with Pro. When two overlap, it gains almost nothing.
  *What we lose:* a test could be dropped in the cutting, which the list compared before and after is there to catch. If we divide too far, other chats' quick checks wait longer.
- **B: no.**

**What I would do without a choice from you, beside 1:**
- **Mend the unsteady tests first.** Otherwise a test that fails for no reason would stop every chat's merge, under the rule you settled today.
- **Close a gap Fable found.** A change to the written table of who may do what runs no tests today, though a test compares the app with that table.
- **Keep your half hour.** You were told the old version going back "takes at least half an hour". With faster checks it could be less, so I will make 30 minutes the least.
- **Two habits:** a chat brings in other chats' work only once, just before going live, and chats agree who goes first.

**The order:** 1 with those four → the two safety rules you settled today → 4 → 3. Building time, by the plans' estimates: 1, half a day to two days; 4, one to four days; 3, two to four days. The two safety rules have no estimate yet. Each goes live on your "merge live".

**What we lose altogether:** today a job is fully tested about four times or more before it goes live, and once after. With this it is two or three times before, and once after. A fault that shows only now and then has fewer chances to be caught, so every test that fails and then passes will be logged by name and looked into.

## For the agents, not for him

- 1 A keeps D1086's overlap with the first check (walk or read, D4692) and narrows D1086, D1089, D4638 for the saves between. "checks passed" (D4270) must be absent or failing on a quick run, never skipped: GitHub counts a skipped check as passed. `deploy.yml`'s pull request trigger has no `ready_for_review`, so marking a draft ready starts nothing today. The trial must try to merge a job just marked ready. The record of tested files is written by the build part, which a quick run also runs: early-link.mjs must not trust it alone.
- The gap: `NOTES_ONLY` holds `**.md`, and `src/state/perms.test.ts` reads `docs/data-model.md`; find every such file (engine-rules, remarks-vocabulary, cannot-happen-today) and `.claude/hooks`' tests too (Astra's find 4).
- 2 B: D4638 stands whole. If 2 A is ever taken: who acts on a failure at night, a night missed noticed, GitHub's timed runs being late or dropped.
- 4: start near 36 parts (Astra), well under 40.
