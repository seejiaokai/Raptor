# Red team of a plan — "The built rules sorted against their tests" (4 Dec 26)

You are reading an exported copy of the repository, made for this read. This chat's block in `HANDOFF.md` has been
taken out of the copy on purpose; do not look for it. Another reader is reading the same plan, blind to you: read
nothing of theirs, and write nothing into this folder. Read-only: change no file, run no build and no test suite.

## What to read

1. The plan, whole: `raptor-port/docs/superpowers/plans/2026-12-04-built-rules-sort-plan.md`.
2. What it rests on:
   - the measure that led to it: `raptor-port/docs/superpowers/briefs/2026-12-04-rules-pages-tighten-measure.md`;
   - the pilot's two reports: `raptor-port/docs/superpowers/briefs/2026-12-04-built-rules-sort-pilot-insights.md` and
     `…-pilot-board.md`;
   - the owner's ruling it serves, D3306, and the two it leans on, D1944 and D1941 — their full rows:
     `grep -h '^| D3306 |' .claude/decisions-full/*.md` (and the same for D1944, D1941);
   - the two pages it will change: `.claude/rules/decisions/scheduler.md` and `.claude/rules/decisions/leave-war.md` —
     their heads, their "## Built, stated here: their tests hold only part" sections and their "## Built, held by
     tests" line (do not read them whole unless you need to);
   - how the document check treats that line: `raptor-port/scripts/docsize-rulings.mjs`, the comments at
     `TRIAL_MARK`, `BUILT_LINE` and `pageDebts`;
   - what the earlier attempts at the same sorting found: `raptor-port/docs/superpowers/plans/2026-11-07-rules-diet-plan.md`,
     search it for "held whole" (do not read it whole);
   - the general rules for readers and merges this plan must keep: `.claude/rules/decisions/how-we-work.md`
     §Records and §Models and readers; `raptor-port/docs/how-we-work-when-needed.md` §The rules diet.

## What the owner wants from the job

The rulings pages are loaded at the start of every job in their area and have grown large. He wants them smaller with
NO rule dropped or changed in meaning. He is not technical; he decides product direction and gives the go ("merge
live") for each step. The plan is put to him before anything starts.

## What to attack

Ask what is MISSING or WRONG in the plan, not whether it reads well. In particular:

1. **Can a rule be lost?** Find any path through the plan's steps by which a rule ends up on neither the page nor
   held by a test — a claim nobody listed, a remainder cut too short, a test later deleted or weakened, a line that
   leaves while a disagreement about it is open, a rule another area's page relied on this page to state.
2. **Is §2's standard sound and workable?** "Break the claim, see the named test fail." Where does it give a false
   "held" (the break chosen is not the claim; the test fails for another reason), and where is it impossible or
   unsafe to carry out? Is doing it in a scratch copy, never committed, enough of a guard?
3. **Is the estimate honest?** The pilot is 32 lines of one page, two sub-sections chosen by the planner, sorted by
   helpers one of whom was already caught being generous. What could make the real figures much worse or better, and
   what should the plan say about that to the owner?
4. **The order and the stopping points.** Is "sort everything first, write tests after" right, or does it leave the
   pages in a worse state at some point? What happens to a line between being sorted and being moved if the app
   changes underneath it?
5. **The readers and the merge rules.** Does each step that needs two blind readers get them? Does anything in the
   plan merge without the owner's word that should not? Does lowering the page's size limit in the same change break
   any rule or script?
6. **The other chats.** Several chats hold unmerged lines for the same pages. Is "skip the lines an open pull request
   also changes" enough? What breaks when the "Built, held by tests" line is edited by two branches?
7. **Cost against benefit.** About 570 new tests, four in ten of them browser tests. What does that do to the checks'
   running time and reliability, and is there a cheaper route to the same cut that the plan has missed?
8. **Anything the plan says that contradicts a ruling or a working rule** in the files named above.

## What counts as a finding

A finding has: the exact words of the plan it is about (or "missing"), a concrete case in which it goes wrong, why,
and the exact change to the plan that fixes it. A doubt without a concrete case goes under "Questions", not
"Findings". A problem that lives only in data already stored in a browser is not a finding. Rank the findings, most
serious first. Say plainly if you find nothing serious. End with: the three changes you would make before this plan
goes to the owner.
