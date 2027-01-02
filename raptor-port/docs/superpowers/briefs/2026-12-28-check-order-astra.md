# Astra’s proposed rewrite

## 1. For him

**I recommend choosing the order by what changed.**

- **Read first, fix, then walk** when the change is how the app works something out. For example, whether someone earned a day off, or whose name belongs against a change. Get the answer right before spending time checking everywhere it appears.
- **Walk first, fix, then read** when the change is how someone uses the app. For example, a new leave window. Find the missing buttons, awkward taps and things hidden on a phone before asking anyone to read the finished work.

When it is both, or unclear, walk first.

I would keep every check we have today. Whichever comes second, anything it finds gets fixed and checked again both ways.

The past results support trying this. They do not yet prove it saves time. I would judge it after ten jobs.

---

## 2. Exact replacement text

I recommend **one decision rule in §5**, with short references elsewhere. This prevents different copies of the rule drifting apart.

`D<new>` below means the number assigned if he adopts it.

### A. `raptor-port/docs/bug-check-order.md` — §5

**Replace** the whole passage beginning `**Order of steps in FULL:** build` and ending `reading for absence works when there is a list in hand.`

**With**

> **Order of steps in FULL (D<new>).** Build → open the pull request into `main` → roll-call and door check → size the walk (§7.0). Choose once for the whole job.
>
> | What changes | Order |
> |---|---|
> | Only the answer existing actions calculate, save, attribute or allow (A, G, H). Existing displays may repeat that answer (4, D). | Read → fix → walk |
> | A screen, control, gesture, layout, where a mark appears or how it works (4–6, B–E). Mixed or in doubt. | Walk → fix → read |
>
> The tier and every required check stand. Give readers the same blind brief (§4), the plan and the roll-call of expected results, doors, roles and orders. Mark anything not yet walked as unproved. Never give them another report.
>
> After either step, reproduce each fault, test it failing, fix it and check the fix under the rules below. Carry each confirmed fault into the walk. Revisit the sizing and clear each changed walk order before use. On the finished version, every fix has its required fresh reads and every affected route its walk. Then the last GitHub run green → finish the sheet → his look → his “merge live”.

The three paragraphs already following this passage, covering tests between rounds, re-walking and fresh reads of fixes, remain in full.

**Also replace**, in `Which machine runs the gates`, the words

> the pull request opened once the job is built, so it runs during the walk

**With**

> the pull request opened once the job is built, so it runs alongside whichever check comes first

### B. `raptor-port/docs/bug-check-order.md` — §4a

In the opening paragraph, replace `(D11)` with `(D<new>)`.

**Replace** point 1, beginning `**The WALK goes BEFORE the final inspection, not after.**` and ending `three unwired surfaces went out behind it.`

**With**

> 1. **Use §5 to choose which comes first.** The roll-call always comes before both. Readers look for missing connections even when the app has yet to be walked. Only the walk proves those connections work.

Keep points 2 and 3 and the paragraph protecting the approved plan.

**Replace** the closing paragraph beginning `**In one line:**` and ending `with the Walk: line.`

**With**

> **In one line:** challenge the plan → build → both checks in §5 order → report with the `Walk:` line.

### C. `raptor-port/docs/bug-check-order.md` — `With the Claudex loop`

**Replace** the whole paragraph from `They do not compete (D11)` through `See §4a.`

**With**

> Claudex covers the plan and code. This order covers the running app. Keep both, with independent readers who did not write the work. §5 decides which comes first (§4a, D<new>).

### D. `raptor-port/docs/bug-check-checklist.md` — steps 10–19

Leave the detailed instructions for the checks intact.

**Insert after step 10**, before step 11. This is deliberately before the everyday-use round, so that round cannot accidentally start the walk early.

> **When both checks apply, follow §5.** Read first → 17, 18, then 11–16, 18. Walk first → 11–16, 18, then 17, 18. Continue at 19. Keep every applicable test and plan check in either order.

**Replace** step 17's opening words

> `17. **The reads, after the walk**`

**With**

> `17. **The reads, in §5 order**`

**Replace** step 18 in full

> `18. **Fix, then re-walk what the fixes touched** (§5: the re-walk, a fix is new code, the touched suite between rounds).`

**With**

> 18. **After either check, settle its findings.** Test each fix and have it read under §5. Add its affected routes to the coming walk or re-walk them if already walked. Repeat for further fixes.

Step 19 remains unchanged. The checks on the last pushed version must pass.

### E. `.claude/rules/bug-check.md` — step 4 of `Then, before you execute anything`

**Replace**

> Then walk → gates → the model reads → fix → re-walk what the fixes touched → evidence sheet → his look.

**With**

> When both apply, §5 chooses read first or walk first. Fix between them. Check every fix both ways where affected. Gates green → evidence sheet → his look.

Keep the surrounding sizing and real-control requirements.

### F. `.claude/rules/decisions/how-we-work.md` — `What a check is`

**Replace**

> The order covers the running app, the readers the plan and the code. The walk comes before the final read [D11].

**With**

> The order covers the running app, the readers the plan and code. Read first for a changed answer alone. Walk first otherwise. Keep both independent providers on money and earned leave. §5 decides [D<new>].

### G. Two shipping reminders

These also state the old order indirectly.

| File | Replace | With |
|---|---|---|
| `.claude/rules/shipping.md` — `The loop, change by change` | `so its checks run while the app is walked` | `so its checks run alongside the first check` |
| `raptor-port/docs/shipping-steps.md` — `The checks` | `so GitHub's run goes while the app is walked` | `so GitHub's run goes alongside the first check` |
| Same section | `fixes found during the walk are batched and pushed` | `fixes found during either check are batched and pushed` |

### H. The current one-off

In `raptor-port/docs/how-we-work-when-needed.md`, under `Sizing and running a walk`, retire the paragraph beginning `One-off, the same job: its code is read` when D4691 is spent and the new rule is live. Its history stays in the archive.

D4690, which gives Astra the planning of this particular walk, stays separate.

### What changes in his rulings

- **D11 is replaced.** Its division of responsibilities and requirement for both providers on money work survive.
- **D1086 changes only in what GitHub runs alongside.** Opening the pull request promptly, using GitHub's full checks while public, returning them to his PC when private, and requiring a passing final run all stand.
- **D4691 remains the authority for the present job** until spent. It does not establish the general rule.

D5, D7, D607, D608, D151, D4341, D4342, D4345, D4365, D4643 and D4647 stand.

In particular, the first reader gets the **expected** roll-call, with every expected answer grounded in a ruling or identified as a reading. The record of actual presses and results remains empty until walked. The reader must still independently look for omissions. A reader compares the finished work with its plan. Each walker's exact instructions still need independent clearance before starting.

---

## 3. The evidence

### What I counted

I counted the entries in `raptor-port/docs/walk-ledger.md` through 28 December, including those below its published October summary.

I found **357 entries**. Of these, 348 could be assigned to a leading letter without guessing. I kept nine separate — the planted-fault trial, the five-job combined check, five descriptions without an unambiguous leading letter, and two checks of the checking machinery.

For the comparison, I used **147 entries explicitly described as FULL**. I excluded entries merely referring to another FULL check, a follow-up walk alone, or a WALK with extra readers.

I counted rows, not individual faults. That avoids treating one enormous job's dozens of findings as dozens of independent examples.

| Leading kind | All classified rows | FULL rows | Walk found something beyond explicitly older faults | Walk recorded zero or older faults only | Of those, a reader also identified an app fault |
|---|---:|---:|---:|---:|---:|
| A — calculation | 59 | 40 | 19 | 20 | 14 |
| B — new screen | 24 | 15 | 12 | 1 | 1 |
| C — control or gesture | 107 | 31 | 23 | 8 | 4 |
| D — mark or figure in several places | 42 | 19 | 16 | 3 | 3 |
| E — appearance or layout | 68 | 6 | 3 | 3 | 1 |
| F — wording | 4 | 3 | 2 | 1 | 0 |
| G — saving, publishing, Undo or reload | 21 | 18 | 6 | 11 | 9 |
| H — who may act or see | 13 | 10 | 5 | 5 | 4 |
| R — re-test | 10 | 5 | 4 | 1 | 0 |
| **Total** | **348** | **147** | **90** | **53** | **36** |

Four FULL rows are left out of the two walk-result columns because the record combines findings from several sources or leaves the apparent findings as questions. They remain in the FULL total.

The last column is a conservative count of stated reader findings, including older faults. It excludes test-coverage gaps alone, document corrections, unanswered questions and scenario design alone. A reader finding does not necessarily mean the reader alone found it.

### The comparison that matters most

The leading letter by itself is misleading. A calculation job can also introduce several new controls.

I therefore counted again using **all the letters on each FULL row**.

| Combination | FULL rows | Walk recorded zero or older faults only | Reader identified an app fault on those rows |
|---|---:|---:|---:|
| A or G alone, or A and G together | 17 | 15 | 12 |
| Only A, G or H, in any combination | 19 | 17 | 13 |
| A leading, also involving B, C, D or E | 27 | 8 | 6 |

That is the strongest support for the proposed distinction. **A calculation on its own and a calculation delivered through new controls behave differently.**

The original October analysis agrees. Of nine calculation-led walks, only two findings concerned the change itself, both in one warning's output. Twelve concerned older problems. None was recorded as a newly discovered arithmetic mistake in the changed calculation.

### What actually happened on individual jobs

| Job | What the record establishes |
|---|---|
| Earned-leave award | The walk found zero. The two reads led to seven fixes, including competing limits on the award. |
| Input titles | The walk found eight faults in the change, all about independently drawn titles or their appearance. The readers subsequently found seven more. |
| Multi-squadron bell and related fixes, 5 December | The reads happened first because the walk was waiting. Seven fixes were already present in the walked version. The walk recorded zero faults in the change. |
| Pending count, 27 December | Two walkers took 86 and 61 minutes. A wrong-person line was corrected. Four rounds of readers also found people hidden or counted twice and wrong names in orders the walkers had not tried. |
| Shared input count | Tests written first found the wrong count. The walk found a phone window offering Delete without making the alternative visible. |

The December bell job is particularly useful because it records the proposed sequence actually happening.

There are also two recorded examples of reads running beside the walk to save time. Both found further faults and required fresh reads of fixes and further walking.

### What the evidence cannot establish

- These are **not** controlled comparisons of the same job in opposite orders.
- Several rows belong to the same job. Some cover repeat walks.
- The ledger does not consistently record which finding came first, whether it was unique, or the time spent repeating checks.
- A reported zero can mean earlier checks already removed the faults.
- Every FULL row led by H also carries another type. There is very little evidence about permission changes in isolation.
- The two walkers' 86 and 61 minutes are their individual durations. They cannot be added together and claimed as elapsed time saved.

I would not promise a percentage saving.

---

## 4. Why this order, and four worked cases

The original rule had a good reason. On the September earned-leave build, thousands of passing tests and two independent reads still left three places unconnected. The owner found them within minutes. The reads had also found five genuine faults affecting entitlement.

That established the need for **both** checks. It established the danger of giving readers no list of what ought to exist. It did not establish that the walk must always happen first.

A later fix costs something either way. After the walk, it costs another walk of the affected parts. After the read, it costs another fresh read of the fix.

| Case | Order | Why |
|---|---|---|
| **A new screen** for entering leave | **Walk → fix → read** | The principal uncertainties are whether every action is available, reachable and usable on both devices. Correct those before the complete read. A new screen alone may be WALK tier, in which case no additional code read is invented. |
| **An earned-leave calculation** using the existing screens | **Read → fix → walk** | First establish whether the correct person earns the correct amount from the correct published record. Then press every required route and check the actual balance. Both providers remain required. |
| **Who may do what**, changing an existing permission decision | **Read → fix → walk** | First trace every way the action is allowed or refused. Then try each role on the affected screens and check what was saved. The security read stays. If the job also introduces or rearranges controls, walk first. |
| **Who changed what and what counts as pending** | **Read → fix → walk** | The published record and saved history change. Existing controls and displays remain. Settle attribution, counting, ordering and Undo first. Then verify the names, counts and marks everywhere they appear. |

For the present job, the recorded answers are YES to questions 2, 3 and 4, and NO to 5, 6 and 7. That is why the exception for existing displays matters. A blanket rule saying “question 4 means walk first” would send this job in the opposite direction from his one-off decision.

### Why I reject the other choices

**Read first for everything** is simpler. But it spends the complete read on new screens that the walk frequently shows need another round of construction.

**Keep walk first for everything** is also simple and has the strongest history. But it repeatedly exercises calculations that readers may subsequently correct across many routes.

**Both at once** can shorten the elapsed time when neither side finds much. When both find faults, both sets of evidence can become outdated together. I would allow the existing independent scenario planning and GitHub checks to overlap, without adding simultaneous full reads and walks as a third routine order.

**A compulsory short walk before reading** adds another step to every qualifying job. The roll-call, door check, existing drawing checks and preparation of the walk already provide opportunities to catch obvious omissions. Keep the short look where the existing sizing rule calls for it.

---

## 5. The strongest argument against my recommendation

**The ledger measures what the checks found, while the proposed rule is trying to reduce what has to be repeated. Those are different things.**

A reader may find ten mistakes that need only one small re-walk. A walker may find one missing route that forces a substantial rewrite and another expensive read. Counting findings alone could recommend precisely the wrong order.

There is a second risk. Calling something “only a changed answer” could become an excuse to overlook a missing connection. That is why mixed and doubtful jobs default to walking first, and why the roll-call precedes both checks.

### What would prove me wrong after ten jobs

For the next ten jobs requiring both checks, I would add one short line to each existing evidence sheet recording the chosen order, why, time spent repeating reads, time spent repeating walks, and anything first found by him afterwards.

Compare those with recent comparable jobs that walked first, wherever actual times exist.

I would withdraw the recommendation if:

1. Reading first causes as much or more repeat work on comparable jobs, with no improvement in faults caught.
2. A missing screen connection reaches him because the earlier read led the team to accept something it had never actually pressed.
3. The distinction repeatedly needs an argument to apply, despite the existing eight answers and change types.

If ten jobs provide too few comparable examples, the result is inconclusive. That would not justify extending read-first to every job.

**My choice is a narrow read-first exception, with walk-first as the default.**

---

**Rulings:** None recorded in this read-only drafting session. D4691 already authorises the independent drafts.

**Not checked:** No files changed, no app run, no helpers started, and no other drafter's work consulted. The counts come from the ledger's recorded results, without independently reconstructing every underlying evidence sheet.