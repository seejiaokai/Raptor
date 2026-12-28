# Draft rewrite of the order rule (the Fable's draft, thinking level high)

**Recommendation: order by kind of change, decided by two of the eight questions already answered. Not "read first for every job", and not the rule as it stands.** Read only: no file changed, no helper started. Three throwaway counting scripts were written to the scratchpad, outside the project.

## For him (about 150 words)

Today the app is always pressed through on screen first, then fresh helpers read the code. I suggest keeping every check and changing only the order, by one test the chat has already answered: does the job add anything new to press, or a new screen?

1. **No: read first.** Example: a change to how earned leave is worked out. Nothing new is on screen, so the readers find the wrong sums, those are fixed, and the walkers then press through the finished app once.
2. **Yes, or in doubt: press first, as now.** Example: a new window for filing leave. The walkers find what is cut off, hidden or dead on a phone, that is fixed, and the readers read the finished code.

Whichever comes second, anything it makes us fix is read and pressed again. The past record supports this split but cannot prove the saving, so the next ten jobs are counted.

## The three answers, weighed

| Answer | For | Against |
|---|---|---|
| As it stands (walk first always) | Right where a job puts something new on screen. | On FULL jobs with no new screen or control the walk found nothing in the change on 24 of 42 rows; the readers then found faults, and their fixes were walked again. |
| Read first for every job | One line; the whole walk is always on finished code. | On FULL jobs with a new screen or control the walk found something in the change on 34 of 44 rows, so most would need reading again after the walk. Only three rows ran that way on a job with a new control. |
| **By kind (recommended)** | Changes the order only where the record gives a reason, and is decided from answers already written. | The saving is argued, not measured (see the last section). |

## The exact new text, place by place

`D-new` stands for the new ruling's number. Opus writes the final lines (D4349). All of this needs his "merge live", because it touches rule files and a working guide.

**1. `raptor-port/docs/bug-check-order.md` §5 — the rule's home.**
Replace from `**Order of steps in FULL:** build → open the pull request…` through `…reading for absence works when there is a list in hand.` with:

> **Which comes first, the walk or the read (owner, D-new; it replaces D11's fixed order).** Every check is done whichever comes first: the same readers, walkers, tests, plan check and sizes. Only the order changes, by the eight questions already answered:
>
> | The job | First | Second |
> |---|---|---|
> | FULL, and questions 5 and 6 are both NO: no new control, gesture, mode, screen, window, panel or kind of row. What changes is what the app works out, saves, records, allows or says. | the read; its faults fixed, each fix read | the walk, whole, on the code as fixed |
> | Every other job: a YES to 5 or 6, a WALK, and any job mixed or in doubt (a doubt is a YES, as in the eight) | the walk; its faults fixed | the read of the code as fixed, as before |
>
> The tier block names the order and its reason in one line (§0a step 3); the sheet records it.
>
> - **Read first.** Before the readers start, the host presses the job's main route once on the built app, phone and desktop: a look, never the walk, and no sign-off. The readers are given what they are given today: the same brief, the roll-call and the door check made from the code, their rows said to be not yet walked, and the question what is MISSING. Each fault they prove becomes a scenario of the walk, pressed with its twin routes; walkers get scenarios, never the readers' reports. The walk is sized after the readers' fixes (§7.0) and is never made smaller because a read came first.
> - **The second check finds a fault.** Fix it with a test that fails first. The fix round's readers read the fix (D4341) and the walk is repeated where the fix shows on screen. Where the walk's fixes after a read are together more than a small fix (D4643's 40 lines of the app's code) or change the design, the last round's readers read the whole change, not only the fix.
> - **Not both at once,** unless he asks for speed: then both on one frozen version, and every fix from either is read and walked as above.
> - **GitHub's run** does not change: the pull request is opened as soon as the job is built and its run goes during whichever check comes first; fixes are pushed once the run in progress has finished (D151); the run is green on the last pushed commit before his look.
>
> **Order of steps in FULL:** build → open the pull request into `main` → roll-call and door check → the first check and its fixes (the touched tests on his PC) → the second check and its fixes, **the sizing step (§7.0) before the walk wherever the walk falls** → what each fix touched read and walked again → GitHub's run green on the last pushed commit → finish the sheet → the owner's look → his "merge live". Once the repo is private again, each "gates" step is the full set on his PC (D1086).
>
> Why two orders: a walk's fixes add what was missing on screen, so where a job puts something new there the readers read after them. Where a job changes only what the app works out, its faults are wrong lines, which reading finds (§2), and the walk presses the finished answer once. The roll-call a reader needs for absences is made before either.

Same section, the line on which machine runs the gates: replace `so it runs during the walk` with `so it runs during the first check, the walk or the read`.

**2. Same file, §4a.** Replace item 1 (`1. **The WALK goes BEFORE the final inspection, not after.** … three unwired surfaces went out behind it.`) with:

> 1. **The walk and the final inspection both run; §5 says which comes first.** Whichever is second sees the code as the first left it, fixed. The readers get the same brief and the roll-call, every other report kept out (D4341). On the OIL build the inspection ran first, passed, and three unwired surfaces went out behind it: a passed inspection is never a reason to drop or shorten the walk.

Replace `**In one line:** run Claudex to harden the plan, build, then **walk the app**, then run Claudex's inspection under §4 and only then report with the `Walk:` line.` with:

> **In one line:** run Claudex to harden the plan, build, then the walk and Claudex's inspection in §5's order, each fix read and walked, and only then report with the `Walk:` line.

**3. Same file, "With the Claudex loop".** Replace `Order of operations: harden the plan with Claudex → build → **WALK THE APP** → then Claudex's final inspection → report. Walk first and fix what it finds, then give the readers the finished code and the same brief under §4's current blindness and staffing rules (D4341). On the OIL build inspection came first, passed and missed three unwired surfaces.` with:

> Order of operations: harden the plan with Claudex → build → the walk and Claudex's final inspection, in the order §5 gives → report. The readers get the same brief under §4's current blindness and staffing rules (D4341). On the OIL build the inspection passed and missed three unwired surfaces: the walk is never dropped or shortened because an inspection came first.

**4. `raptor-port/docs/bug-check-checklist.md`.**
- Step 3: after `**Tell him at once, in one block, the tier and its checks** (§0a step 3, D4059).` add: `Say which comes first, the walk or the reads, and why (§5, D-new): the reads on a FULL whose questions 5 and 6 are both NO, otherwise the walk.`
- Step 10: after `**Size the walk** — ` add: `after the readers' fixes where the reads came first, their proved faults added as scenarios (§5) — `
- Step 17: replace `**The reads, after the walk**` with `**The reads — before step 13 where §5 puts them first, otherwise here, after the walk**`, and add at its end: `Read first: the host presses the main route once before the readers start; the readers get the roll-call and door check as made from the code, said to be not yet walked.`
- Step 18: replace `**Fix, then re-walk what the fixes touched**` with `**Fix, then what each fix touched is read and walked again**`; add `past a small fix after a read-first walk, the whole change is read again (§5)`.

**5. `.claude/rules/bug-check.md`, step 4.** Replace `Then walk → gates → the model reads → fix → re-walk what the fixes touched → evidence sheet → his look.` (it wraps over two lines) with:

> Then the walk and the model reads in the order §5 gives (the reads first on a FULL check that adds no new control or screen, otherwise the walk) → gates → fix → what each fix touched read and walked again → evidence sheet → his look.

**6. `.claude/rules/decisions/how-we-work.md`, §Checking the running app.** Replace `The walk comes before the final read [D11].` with:

> The walk and the code read are both always done. On a FULL check that adds no new control or screen the read comes first and the walk presses the fixed code; on every other job, and in any doubt, the walk comes first. Whatever a fix touches is read and walked again [D-new].

This adds about 200 characters to a page with a size limit.

**7. `.claude/rules/shipping.md` (§The loop) and `raptor-port/docs/shipping-steps.md` (§The checks).** Replace `so its checks run while the app is walked` and `so GitHub's run goes while the app is walked` with `… while the job's first check, the walk or the read, runs`.

**8. `raptor-port/docs/how-we-work-when-needed.md` §Sizing and running a walk.** Remove the line starting `One-off, the same job: its code is read and the faults fixed before the app is walked` once D4691 is marked spent and archived. The line above it (D4690) stays until its walk is done.

**9. `raptor-port/docs/walk-ledger.md`, sizing step, line 5.** After `with what it found` add: `, which check came first, and what the second made the first repeat (a re-walk, a second whole walk, a read of a fix, the whole change read again)`. Without this the ten-job test below cannot be made.

**Rulings this changes**
- **D11:** its order is replaced. Its other half (Claudex covers the plan and the code, the order covers the running app) should be restated in D-new so D11 can go to the archive (D3244).
- **D1086:** wording only. The pull request still opens as soon as the job is built.
- **D4341:** one addition. After a read-first walk, fixes past a small fix get the whole change read again by the last round's readers. Seats, rounds and blindness are untouched.
- **D4691:** spent.
- **New and small:** the host's one press before a read-first read. It is the only added step, and he may strike it.
- **Untouched:** D5, D7, D607, D608, D4059, D4342, D4365, D4643, D4056, D2443, D4057.

## The evidence

**What I counted.** `walk-ledger.md` holds 357 dated rows, 21 Sep to 28 Dec 26. Types are the agent's, given afterwards, and most jobs carry several. Counts are by keyword on the ledger's own cells unless I say "by hand".

- **The ledger's own figures (7 Oct, 65 rows):** walks that found a real fault were D 10 of 10, R 5 of 5, H 2 of 2, B 4 of 5, C 8 of 15, G 4 of 7, E 4 of 10, A 5 of 9. For A, only 2 finds were in the change itself.
- **All 357 rows, by leading type, where the walk's cell says "none", "0" or "0 in the change":**

| Leading type | Rows | Walk found nothing in the change |
|---|---|---|
| A (a rule in one calculation) | 60 | 21 |
| G (saved data, publish, undo) | 21 | 13 |
| H (who may do or see) | 13 | 6 |
| B (new screen) | 24 | 3 |
| C (new control) | 107 | 55 |
| D (drawn in several places) | 43 | 13 |
| E (layout) | 68 | 42 |
| R (re-test) | 10 | 5 |

- **The closest test of my dividing line:** 93 rows whose walk cell begins "FULL". With no B or C among the letters (my stand-in for "questions 5 and 6 NO"): 43 rows, 42 readable, nothing in the change on **24**. With B or C: 48 rows, 44 readable, nothing on **10**.
- **By hand, 59 rows led by A, G or H with no B, C or E:** the walk found nothing on 36, only older faults on 8, and a fault in the change on 15. Those 15 were mostly screen things: a keyboard ring not showing, scrolling, a quick second tap.
- **The readers:** 245 rows name a code read; on 213 it found something, small, older and test-only finds included. In the 59-row group it is 41 of 49.
- **Repeats under today's order:** 186 rows name a re-walk, second walk or re-run; 93 name a read of a fix or a further round of reads. Five high-risk rows of 23 to 26 Dec record whole walks repeated ("in all four", "the first… the last"). Reads ran to five to nine rounds on four rows (25 Nov, 9, 11 and 23 Dec).
- **The 27 Dec row** (the job the brief describes): two walkers, 86 and 61 minutes, nothing in the change that was not live already; "the blind readers, four rounds of three" found people hidden or counted twice and wrong names, "none of which a walker met".
- **Reads before the walk:** six rows (26 Nov; 5, 6, 9, 11, 12 Dec). The walk afterwards found nothing in the change on five and one fault on the sixth. A logged note on the 5 Dec job says the walk "ran once on the fixed build: 161 pass", at the cost of a narrow read for any later fix.
- **Reads beside the walk "for time":** four rows (12 Oct, 12 Nov twice, 6 Dec). None says what it cost afterwards.

**What it does not show.**
- Nearly every job ran walk first, so there is no like-for-like comparison of the two orders.
- No cell records what a repeat cost. The keyword counts of repeats are rough.
- "Found something" mixes serious and trivial finds; nothing says whether a walk would have met a reader's find.
- The type letters stand in for questions 5 and 6; the old rows do not record the eight answers.
- H is thin: 13 rows, most of which also add controls.
- 30 rows lack the table's ten cells. I read most cells cut to 100 to 400 characters and opened no evidence sheet behind them.

## Four worked cases

1. **A new screen** (question 6 YES): **walk first.** On FULL jobs with a new screen or control the walk found something in the change on 34 of 44 rows. Its fixes add what was missing, and the readers then read the finished code once.
2. **A money or earned-leave rule** (question 1 YES, 5 and 6 NO): **read first.** A wrong sum is a wrong line. The ledger's own summary is nine walks and two finds in the change, the rest found by tests and reads. The walk then presses every place that shows the figure, once. If the rule comes with a new switch, question 5 is YES and the walk goes first.
3. **Who may do what** (question 7 YES, 5 and 6 NO): **read first.** The security read finds the hole in the rule: on 22 Oct "the two code readers… found the rule's hole", and on 18 and 19 Nov the walks found none while the reads found 12 and 11. The walk then goes through each person's own view on the fixed rule. A new button for someone makes it walk first. The record here is thin.
4. **A job like this one** (published record, saved data and shared drawer YES; 5 and 6 NO; its sheet says "every button and drag was there; each now leaves a line"): **read first.** This is the 27 Dec pattern, and five more rows of 24 to 28 Dec say "0 in the change". Each fault the readers prove, such as a wrong name or a person counted twice, becomes a walk scenario, and one walk runs on the fixed code.

## The strongest argument against this rewrite

**The saving is argued, not measured.** The record shows what each check finds, not what each order costs. Changing the order does not make a walk find more. On these jobs the ledger's own words are that the walks "had no scenario" for the odd orders, which is a miss in scenario design, not in order. If the readers' proved faults are not really fed into the walk, the rule only moves two steps around and adds reads of the walk's fixes.

A second argument comes from the other side: the rule is too timid. The dearest jobs, a new window that also saves, still walk first, and those are the rows with up to nine read rounds and a second whole walk.

**What would show it wrong after ten jobs** (from the ledger addition in place 9):
- On read-first jobs, the "whole change read again" guard fires on several, or his look finds a fault in something a walk fix changed. Then the line is too wide: go back to walk first.
- Read-first jobs repeat walks as often as the December rows did. Then there is no saving.
- On most walk-first mixed jobs the readers' fixes force a second whole walk, while read-first jobs needed one. Then widen read first to every FULL job.

## What I skipped

- `bug-check-order.md`: §4 by search only; §7.0 its head only; §2a, §2b and §7.1 onward not read.
- The two founding briefs of 21 Sep: not opened.
- D4643's full row: cut at 6,000 characters.
- `how-we-work-when-needed.md` and `shipping-steps.md`: only the lines named above.
- The evidence sheets behind the ledger: none opened, except the head of this job's own sheet.
- Under `D:/raptor-work/628`: nothing opened but the brief.

FIND 1 | NOT THE APP | `raptor-port/docs/walk-ledger.md`: 161 of its 357 rows sit after the closing `<!-- /ledger:rows -->` marker; 156 of them (24 Oct to 28 Dec) follow the prose of "The figures" with no table heading, and "The figures" still counts only the first 65 rows
FIND 2 | NOT THE APP | `raptor-port/docs/walk-ledger.md`: 30 of its 357 rows do not have the table's ten cells, so what the walk found cannot be read from them
