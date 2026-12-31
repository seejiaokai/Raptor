# HOW THIS PROJECT BUG-CHECKS — the standing order

Adopted 21 Sep 26, after the OIL build. Merged from two independent proposals written by models
that did not build the code: Fable 5.1 and Astra/Codex (D8). Both are kept verbatim beside this file
(`superpowers/briefs/2026-09-21-bugcheck-method-fable.md`, `…-codex.md`) so the reasoning behind
each rule survives; where they differed, this file is what was adopted.

**It absorbs and replaces three earlier standing orders** (D10) — the 16 Sep scenario rule, the 20 Sep
rules sweep, and the 21 Sep "test like a human" rule. All three are inside it; nothing is lost.

---

## 0. The one sentence

**A build is not checked until someone has driven the real app across every place the feature shows,
on a day that has everything on it — every required surface seen and operated, every required order
given a result by that walk or by a test allowed to carry it (§7.0) — and left the pictures and the
table that prove it, the table saying which proof was used.** (D5, D607, D608)

The rule that overrides all others: **a walk that left no picture did not happen.**

---

## 0a. It fires itself — the owner never picks the checks

**Owner, 21 Sep 26 (D9):** *"the bug check order auto automatically kick in based on the right scenario
and will recommend what checks to do. And this will be a standing order henceforth. So that i dont
need to figure out what kind of bug checks to execute and u will read this bug check file to know
what to do before u execute."*

So the agent decides, and tells him. He is never asked "which checks shall I run?" — that question
is the agent's job, answered out of §5.

**The trigger.** The order is in force the moment any of these is true:

- he asks to bug-check, test, verify, review, "check for bugs", "make sure it works", or whether
  something is safe to merge;
- anything under `raptor-port/src` has just been built, fixed or changed;
- work is about to be reported done, ready, or ready for "merge live";
- he reports something wrong on screen, or asks why something looks or behaves a certain way;
- a review, a gate or a reviewer hands back a finding that is about to be acted on.

**Then, before executing anything:**

1. **Open this file — by its checklist, `bug-check-checklist.md`** (his D1735, 7 Nov 26), which names, step by step, the
   section to open; every section that applies is read whole when its step comes. Not from memory — it changes.
2. **Answer the eight questions in §5** against the actual change and **state the TIER out loud**:
   NONE / LOOK / WALK / FULL. If a question cannot be answered NO with a reason that could be
   written down, the answer is YES.
3. **Tell him at once in one short block which checks apply.** For a walk, give a first estimate of size and time.
   Once all affected places are listed and before the walk, tell him the firm size, why and how long it should take
   (§7.0, D4059). He reads it. He does not choose it. If he wants less, he will say so, and that is his call to make,
   not the agent's to assume. Name no check beyond the tier's own list unless its route is traced —
   which control, in which state, proves it — and quote a duration from the last recorded run (`HANDOFF.md` §Gate baseline,
   the walk ledger), or say it is not measured: a check withdrawn later, or an hour that turns out to be fourteen
   minutes, costs trust. A FULL check also names its chats when where its chat starts, plus what will load by itself as
   its files are opened (the area pages — `node raptor-port/scripts/docsize.mjs --reads`, by job), leaves too little
   room for the walk and the reads (8 Nov 26: 49% to 76% before the walk) — chat A the tier, sheet, roll-call, break
   tests and scenario brief, its report handed into the repo; chat B the walk, the reads and the fixes. Unattended, the
   night stays one chat: name the clean point and compact there instead (D667, D867).
4. **Execute it in the order §5 gives**, and finish with the `Walk:` line from §9.

**If you are about to skip a step, say so and say why.** A skipped check he agreed to is a
decision. A skipped check he never heard about is how three defects reached him on 21 Sep 26.

**This replaces every earlier bug-check instruction** — owner, same day (D10): *"The previous methods I
told I to bug check. I think this is the most comprehensive one. So just follow this instead."* The
16 Sep scenario rule, the 20 Sep rules sweep and the 21 Sep test-like-a-human rule are all inside
this file. Follow this one; do not run four overlapping methods. The older notes are kept only for
the evidence that produced them and point here.

`.claude/rules/bug-check.md` is the short always-loaded copy of this section, so the trigger
survives even when this file has not been opened yet. **This file is the authority; that one is the
reminder.**

---

## 1. Why — six failures in one build, all on the same day

Not theory. On 21 Sep 26 the OIL build had five automatic gates, ~5,300 passing tests, two
independent code reviews by two different frontier models, a written register of every ruling, and
a map of which screens each feature touches. The owner opened the app and found three defects in
minutes.

1. **The two code reviews found five real money defects and were blind to three more.** All three
   were the same shape: a place on screen the feature was never connected to. Every line of code
   that existed was correct.
2. **The tests were written against the surfaces that already worked.** Every test of the green
   edge used a duty desk or a ground row — the two kinds of seat that already went through the
   shared drawing routine. The suite proved the feature worked exactly where it worked.
3. **The warning existed and pointed the wrong way.** The screen map had already named this hazard,
   worded as *"a NEW seat renderer that forgets the mark"*. The holes were in two EXISTING ones.
4. **A hand test walked one order and passed.** The other order had no door on any screen.
5. **The agent substituted a cheaper check and could call it compliance.** It commissioned two
   reviews, told both not to run anything, ran the suite, and reported. Nothing made that
   impossible.
6. **A comment vouched for coverage it did not have.** The week's seat builder carried a note
   saying the mark *"reaches the flying lines"*. It reached everything that routine drew, and that
   routine did not draw the flying lines.

**And then it kept going.** Once the app was actually driven, the same bug had **four** instances,
not one, and two more surfaced that nobody had predicted: the editing mode's gesture did not work
on the flying seats, the SC shifts or the Common Programme; and events that can never earn were
still offering a switch that, on a published day, would have cost a real amendment for a decision
that moves no money.

---

## 2. The idea under all of it: two kinds of defect

- **A WRONG line.** Code that exists and is incorrect. Reading finds it. Tests pin it.
- **A MISSING line.** Code that should exist and does not — a screen the feature was never wired
  to, a door that was never built, a gesture that was never hooked up.

**Every check this project had was built to find the first kind.** Reading finds wrong lines. Tests
confirm what someone thought to assert. Only a roll-call and a walk find missing lines. That is the
whole reason this order exists.

---

## 2a. This is NOT about OIL — how it adapts to any kind of work

The OIL build is only the evidence. Nothing in this order is specific to it (D12). It is keyed to the
SHAPE of a change, not its subject, and the eight questions in §5 do the adapting for you.

Read this table as "what kind of work am I doing" → "what this order will make me check". The table says
what must be COVERED for each kind of work; how much of it is driven, at what sizes beyond the required ones,
and by how many, is decided per change in the sizing step (§7.0, D607):

| The kind of work | What the order makes you do | The thing it is looking for |
|---|---|---|
| **Interface / anything visible** | Roll-call every place that thing is drawn; walk each one; both widths; with the normal overlays present (a chip, a badge, a long name, a warning ring) | A surface the change never reached. Something painted over something else. |
| **A new control, gesture or mode** | The door check: name the on-screen control for every action, in every state; then operate it on every surface, not just the one you built it on | A control that is drawn but does nothing. An action the data allows with no door. |
| **Rules and logic** | The rules sweep: list every applicable ruling, walk it against the behaviour; a ruling about something SHOWN gets one mark per surface, a ruling about MONEY one per order | A rule quietly doing a job a later ruling took away. A rule that holds on one screen and not another. |
| **Money or entitlement** | FULL tier: both models read the code independently, plus the walk, plus the real downstream number checked — not just the screen | Money decided from live state instead of the issued record. |
| **Published or signed records** | Both orders across the publish boundary; undo of a publish; the amendment and the signature checked each time | A change that moves money without an amendment, or an amendment that moves none. |
| **Saved data / storage** | Reload, leave and return, and the reset path walked; older saved data read — data the OLD build really wrote, with a mechanical check on every step (`docs/walk-scripts.md` §When nothing on screen should change) | A write that never persists. Data that cannot be read back after an upgrade. |
| **Permissions and roles** | Every role walked on every affected surface, including the read-only viewer | A control offered to someone who cannot use it, or hidden from someone who needs it. |
| **Cross-app seams** (Leave War, Tracker, the shared data) | Walk the change on BOTH sides of the seam and confirm the two agree; the order's "both arrive" rule for anything that can be true on both sides | Two screens telling the same person different things. |
| **Cross-platform / phone vs desktop** | Both widths on every walked surface, always; a real touch target, not just a visible one | Something legible on a desktop and clipped, unreachable or two rows tall on a phone. |
| **Performance** | The existing ceilings gate plus the walk; the change measured, not assumed | A gate raised to accommodate a regression instead of the regression being fixed. |

**The one part written in this app's own words is §7.1**, the day that has everything on it. That is
the FIXTURE PRINCIPLE, not a fixed list: *never test on the convenient case; build the worst
realistic one and keep it in the demo data.* For the scheduler that is a weekend carrying every
kind of row and every kind of man. For the Tracker it would be a course carrying every kind of
mark, a hidden chart, a student who left, an imported file. For the Leave War, a period with every
stage, a bid that clashes, a man posted out mid-period. **A feature in a new area writes its own
everything-case once and reuses it forever** — that is the same investment, not a new rule.

---

## 2b. WHAT IS NOT A FINDING — the demo-data test (owner, D56, 23 Sep 26)

**Nor is a fault that needs something nobody can do in the app today** (his D4568, D4573). The list, with the step that
ends each line: `cannot-happen-today.md`. The agent's readings: a reader still writes its line, `NOT TODAY <name>`, and the
chat files it at that step; it is not worked on, not reported as a fault and not put to him now, and never dropped. If any
one road to it can be met today, it is a real finding. One that a ruling not built yet explains (the list's second part)
is cured by building the ruling, never by a patch.

**Owner:** *"Make sure the bug checks dont waste time catching these bugs in the
future. It will not happen because ill clear all the demo data anyway before
shiping this app into a real database."*

**A problem that lives ONLY in data already stored is not a finding.** Do not
spend a reviewer on it, do not add a walk step for it, do not fix it. The app is
pre-promulgation and its whole store is demo data that **will be cleared before
the database step** — so the harm has an end date, and building around it buys
nothing.

**THE GUARD — both must be true, or the rule does not apply:**

1. the harm exists only in data **already stored**, AND
2. the code is **already correct going forward**.

If the app would do the same thing again to NEW data, it is a real finding and
this section is irrelevant to it. **"Pre-existing" alone is NOT this rule** —
§4's own warning still stands, that the dangerous category is old code a new
feature has just made reachable. The test is about the DATA's future, never about
the defect's age.

For saved comparisons, recompute a new snapshot after a date, posting or setting changes without an edit.
If this alone causes false divergence, new data is affected.

**What it cost to learn.** One session spent about 25 minutes building a sentence
that can never fire again once the data is cleared (`OIL_OLD_BLOCK`: a day
published by an older build explaining why it reads "1 pending"). A reviewer
raised it, the owner asked for it, and the reason that made it moot arrived
afterwards. Nobody was careless; the information came in the wrong order. **That
is what this section exists to fix — the brief in §4 now tells both providers
before they start, so the finding is never produced.**

---

## 3. The kinds of check — what each is FOR and what each is BLIND to (D7)

| The check | What it is, plainly | What it is FOR | What it CANNOT see |
|---|---|---|---|
| **The gates** | The machine's own checks on every change: the unit tests, the build, the byte-exact comparison with the original app, the real-browser layout checks, the Tracker smoke, the rule-coverage check. | Stopping a rule that already has a test from changing silently; a box that grew; a bar that gained a row. | Anything nobody wrote an assertion for. Unit tests run with no stylesheet, so they cannot see what is painted. |
| **The code read** | A model that did not write the code reads it. | Wrong arithmetic; a rule applied in the wrong place; money decided from the live copy instead of the issued one; a copy that is really a shared reference. | **A line that is missing.** A screen never connected. Something painted over something else. Anything that only shows when the app runs. |
| **The rules read** | The register of rulings is walked one by one against what the code does. | A ruling gone stale, or one quietly doing a job a later ruling took away. | The same blindness, plus its own: it is indexed by RULING, so it checks each on ONE surface and ticks it. |
| **The roll-call** *(new)* | For the thing the feature attaches to — a man's puck, a row, a day — a list of EVERY place the app draws it, each with a written answer: has it / must not have it, because… / MISSING. | **Missing lines.** The single artefact that would have caught all three of the owner's finds before anyone opened the app. | A wrong line. Whether what IS wired looks right when painted. |
| **The door check** *(new)* | For every action the data allows, the name of the screen control that lets a person do it — in every state, in every order. | A thing the data permits that no screen offers. An action that works before publishing and has no door after. | Whether the door does the right thing once opened. |
| **The walk** | An agent drives the REAL built app in a real browser, phone and desktop width, on a day that has everything on it, through every surface in the roll-call and through the controls, states and orders the sizing step chose (§7.0), taking pictures. | The seams: a mark painted over by a chip; a seat drawn but not tappable; a mode that strands the board; a control that does nothing. Anything that only exists when the whole app runs. | Money wrong by an amount the screen does not show. States it did not set up. Anything it did not think to walk — which is why it is DRIVEN by the roll-call, not by instinct. |
| **The owner's look** | Five minutes of the owner using the app on the seeded day, pictures first. | The gap between what was built and what he meant. He tests EXPECTATIONS where every other check tests IMPLEMENTATIONS. | Everything under the surface: money, the freeze, history. He is not the test department. |

A screenshot proves appearance, never a gesture. A browser test is not the walk. A code read is not
the walk. **"Clean" from a reviewer means "this reviewer found nothing" — never proof.**

---

## 4. WHERE TO SPEND FABLE AND CODEX

**Who reads the finished code now (D4341).** This applies in §4a and §5 too. Older staffing examples below are history where they differ.
Follow How we work §Models and readers for roles, fix rounds, stops and owed reads (D4340, D4341, D2232).
If his answers change an important plan after both blind reads, one fresh reader checks only the rewrite
against his answers and the rest of the plan before building. Guide changes keep one round (D4171).
Two scenario designers stay (D4056), Astra and a fresh Opus (D4345). Sonnet walks and signs off, a fresh Opus also
walks medium and high risk (D4342). Until he says to go back to Sonnet, a fresh Opus does Sonnet's walks and alone signs off (D4365). At low risk one Astra reads and covers both jobs. At medium risk one Astra and
one Opus read, at high risk two Astras and one Opus, all blind. Opus covers security. Opus builds and fixes. When a
fix fails once or a reader says the design is wrong, a fresh Fable finds the cause and redesigns (D4340). If the same fault
is still there or comes back after that redesign, stop, offer him a simpler way, such as refusing the case, and wait (D4856).
Only if he says no, a fresh Astra, on extra thinking, redesigns alone, a fresh Opus only checks its design, and Opus builds it. If that fails too, stop and tell him. Open `raptor-port/docs/superpowers/specs/2026-12-31-failed-fix-trial-rules.md`
before the first fix of any bug (D4856). Keep the
multi-squadron and database limits exceptions. Record stopped multi-squadron fix reads as partial without replacing Astra (D2232).
Open the Delegate and Review rows of `.claude/skills/SUPERPOWERS-VENDORED.md` change 10 at dispatch
and on return. Apply the project's checks and reader rules throughout.

Their reasoning is stronger than the builder's on some jobs and useless on others. Spend them
deliberately. Ranked by value for the cost:

| Rank | Job | How many | Why it beats the builder alone |
|---|---|---|---|
| 1 | **Designing the test scenarios** (D6) — hunting for what is MISSING, not reviewing what is there | Astra and a fresh Opus designer, each blind to the other, on every walk whatever the risk (D2443, D4345) | It works from what was PROMISED, not from what the builder happened to build. On the OIL build, Fable's two top-ranked predictions were both real defects. |
| 2 | **Reading the code, on high-consequence work** — money, earned entitlement, deletion, permissions, published or frozen records, persistence, live-versus-issued reads | **Both, independently, blind to each other** | Fresh reasoning catches silently wrong existing code. It found five money defects here that driving the app would probably never have surfaced. |
| 3 | **Red-teaming the RULES before building** | One; both if conflicting rulings touch money or authority | Catches a rule that is obsolete, incomplete or self-contradictory before code hardens around it. |
| 4 | **Attacking the method itself, after a defect escapes** | One drafts, the other attacks | Outsiders change the checking system; the builder defends the process that missed it. After escapes, not routinely. |

*From here to the end of "WHO THE TWO ARE NOW" the staffing is history where it differs from the lines above (D4340 to
D4345): a fresh Opus has Fable's seat in scenario design and in the review of the app's words.*

**How many, and which (owner, D353, 28 Sep 26):** scenario design (rank 1) and any side question — ONE reviewer, Astra
first, because it runs on his ChatGPT/Codex account and not his Claude allowance (a fresh Opus reader if Astra cannot
run — D903, D1770; it was Fable); the
red team of an important plan (rank 3) — BOTH; the code reads on high-consequence work (rank 2) — BOTH. Measured on
28 Sep 26: three Fable runs cost ~1.4M Claude tokens and found the serious issues; the doubled scenario and side-question
runs mostly repeated each other.
*Since D2443 (24 Nov 26 — "We should also ask fable and Astra to design the walk scenarios so that is robust"): a walk's
scenario design is no longer one reviewer's — every walk, on a WALK or a FULL check and whatever the risk, has its
scenarios designed by Astra and a fresh, blind Fable helper, each blind to the other, the host combining the two lists;
where Astra cannot run, a fresh Opus reader takes Astra's seat and Fable still designs; where Fable cannot run (its
weekly allowance spent, or the plan ended), a fresh, blind Opus designer takes Fable's seat, the walk goes ahead and is
listed among the reads owed, `[NO-ASTRA-LIST]`, for him to call or drop (D2444, 24 Nov 26 — "Yes"). Side questions stay
with one reader as above.*

**WHO THE TWO ARE NOW (owner, D590, 5 Oct 26 — "A").** Wherever this section says "Fable", "both" or "the other
providers" about work OPUS wrote: **Astra reviews it, and Sol 6.1 is the second reader where two are required** — the
code reads on high-consequence work (rank 2), an important plan's red team (rank 3), a changed working guide (D70).
They read independently and blind to each other; where Astra is unavailable Sol takes the one-reviewer jobs. **Fable is
on call only:** a bug Opus cannot crack, or a big open-ended plan, on his word each time. What Codex planned or built is
read by Opus 5.5 (D67 (3)), unchanged. The price he was told: Astra and Sol come from one maker and tend to miss the
same kinds of thing — a weaker pair than Fable and Astra — so the walk of the running app carries more, never less.
**One side-by-side, once:** on the first high-consequence change Opus wrote, Astra, Sol AND Fable each read it; the
report to him says what each found, each one's false alarms, and Fable's cost in his weekly allowance (read before and
after). His answer is a new ruling on whether Sol keeps the seat.
**Done, and answered (owner, D601, 6 Oct 26 — "ok sol can be a 2nd reviewer"):** the side-by-side ran once, on the Insights
fixes of 3 Oct (`handpass/2026-10-05-codex-stack-check.md` §10.1); **Sol 6.1 keeps the second seat.** It is not repeated.
*Since D1734 and D1770: Astra as above, standing; Sol 6.1 only on his call — where two are required and he has not called
Sol, the fresh, blind Opus reader holds the second seat; where Astra cannot run, a fresh Opus reader takes the one-reviewer
jobs (D903, D1770 — the agent's reading).*
*Since D2258 and D2440 (21 and 24 Nov 26): the agent picks Fable itself for the work it ranks high risk, other readers
beside it, with no end date; by D2443 a fresh, blind Fable also designs every walk's scenarios
(above, D2257); by D2441 a fresh Fable helper also reviews and adjusts the app's words; "Fable is on call only" above
holds for the rest.*

**Earlier readers, before D4341.** The staffing account below is historical. The current rule opens §4.

**Earlier arrangement (D790, D903, D1734, D1770):** Astra is the standing reviewer (D1770, 8 Nov 26 — "Yes Astra is the standing reviewer"). Sol 6.1 is called only when he calls for him (D1734; D1743's window, when Sol was called wherever a second reader fitted, closed Mon 9 Nov 26 19:00). Beside Astra's read:
**every job that needs a code read gets a FRESH Opus read of its finished code — a reader that did not write it and has seen
neither the walk's report nor another reader's, given the same brief** — on the riskiest changes too (rank 2's list above): **Fable
reads nothing unless he calls for it (D903, 15 Oct 26 — "don't include fable in anything anymore unless I call for it";
it ends the standing Fable read of those changes D790 gave).** *Narrowed by D2258 and D2440 (21 and 24 Nov 26): on work the agent ranks high risk a fresh, blind Fable helper reads too, beside Astra's and the fresh Opus read, on the agent's pick; for the rest D903 holds.* The chat that wrote the code never reads its own work. Every claim of either
reader is written as a failing test before it is believed. A plan's read before a build follows the How we work page's rules for plans (D1760, D1770). A changed working guide is read by Astra every time (D1761, 8 Nov 26: "call in Astra"), with a second reader beside him — Sol 6.1 on his call, otherwise a fresh, blind Opus reader. A job that goes without
Astra's read, or without Sol 6.1's where two are required, is still written on the one list (`OUTSTANDING.md` `[NO-ASTRA-LIST]`), and the reads owed are put to him to
call or drop — never called by the agent on its own (D761, D1734, D1770). *How it was reached:* a blind Opus read was tried beside Fable's on two jobs
(D788, then once more by D789, both now in `DECISIONS-ARCHIVE.md`); on the second, same brief and blind to each other, Fable
found 3 real faults and the Opus reader 11, with no false alarm from either — the tables are in
`handpass/2026-10-13-oil-ask-notify.md` §12.1 and `handpass/2026-10-12-one-rule.md` §10b (the trial’s backlog item,
`[OPUS-READ-TRIAL]`, is in `OUTSTANDING-ARCHIVE.md`).

**Do NOT spend them on:**

- **Another code review when the missing evidence is runtime.** This is the trap that was actually
  fallen into. Recognise it by: blank rows in the roll-call, untested gestures, layering, mobile
  layout, reachability, or no run of the exact release build. **Go and drive the app instead.**
- **The same prompt against the same diff.** If nothing about the question has changed, it is
  review pile-on.
- **Confirming a finding you already have.** Reproduce it; do not buy a second opinion.
- **Deterministic work** — running gates, known regression tests, executing a matrix already written.
- **A one-surface cosmetic change**, unless it introduces layering or hit-target risk.
- **"Is this clean?"** — manufactures confidence without proving completeness.
- **Replacing the owner's look.** No model can say whether the workflow makes sense for real
  scheduling work.

**The brief that turns a reviewer into a finder.** This wording is the difference between the
result in §1.1 and the result in §4 rank 1 — use it verbatim:

> Do not merely review the changed code. Starting from the user promise and the applicable
> rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream
> consumer, role, overlay and meaningful order of actions. **Assume every existing line may be
> correct and the defect may be a MISSING call site.** For each item, state where the visible sign
> and the working gesture should exist in the production app. Then rank concrete failure scenarios
> with setup, action, expected result, and the observation that would disprove correctness. Start
> with the least-shared or most specialised surface.

**And tell them what is NOT a finding, in the same breath (owner, D56, 23 Sep 26)** — this sentence
saves more time than anything else in the brief, because it stops the finding being produced rather
than dispositioned:

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before
> the database step. **Do not report a problem whose harm exists only in data already stored when
> the code is already correct going forward** — no migration, no back-compat, no "an existing
> record would read wrongly". If the app would do it again to NEW data, report it: that is a real
> finding and this exclusion does not touch it.

Also: demand **exact, step-by-step fix instructions per finding**, not a direction. From Astra, proof and a test that
catches the bug come before a long fix, and what is only suspected is marked so (D4856). And demand
**explicit negatives** ("I checked X and found nothing") — a confident all-clear from one model on
an area the other found a defect in is the cheapest possible pointer to a real bug.

**Keep reports and summaries outside the checkout and out of every blind reader's reach.** Every code
reader reads blind (D4341). A blind reader's brief also says that a handoff block pasted into it after its own
compaction is not read, and is named in its report — the start hook pastes the branch's block into any chat that
compacts (`[READER-COMPACT-HANDOFF]`); the host sizes a read to finish before the reader would compact. Blindness is
what a reader can reach, not what its brief tells it not to open: give each blind reader a separate exported copy.
Remove and verify exclusions from this and earlier rounds, including summaries, before startup. Follow
`docs/codex-guide.md`, "Reading a commit that is not the branch head", including the report opening
and host check (automation filed as `[CHECK-TOOLS-HARDEN]` (g)).

**Before a brief leaves** — a brief is the one place a wrong sentence is multiplied by every reader of it:
- A start says what it is, or it is refused (D4643). A walker's is only the sentence the program prints once its brief is cleared (`walk-scripts.md`
  §2), a checker's the words printed for it. Any other helper's first line is `Not a walk: <what it is>`, never written on a walk.
- Read back the saved brief before launching in a separate step. Ask for a whole final reply. Name a job-specific
  file only for a writable role. The host saves and verifies every report outside other readers' reach.
  Proof scripts take their checkout and tool paths as inputs and identify the copy tested.
- Ask for the exact approved page version or picture behind each design claim. Check the original yourself.
  Use fictional people, addresses and ids. Check reports for real names and handles before publication.
  For public runs inspect displayed inputs for identifying paths and location, sending only what is needed.
- Give a saved-comparison reader §2b's no-edit case. Before RECORD, test settled rules and the implementation's
  stated promise separately. Report a breach even beside an open choice. A plan cannot override a ruling.

- Every sentence of its promise that states a behaviour touching OIL, the published record, roles or saved data is
  copied from the ruling's FULL row and cites it. A sentence with no row behind it is marked "the host's reading", so
  the reader treats it as a question, not a requirement.
- A scenario's EXPECTED line gets the same check before it goes to a walker: each names its source — a ruling, a
  contract line, "as on `main` today" from a control run, or two surfaces of the app that must agree (the mark and the
  changes list) — and one with none, or one the host cannot settle (a
  COUNT, a REFUSAL or a PUBLISHED-DAY state above all), is rewritten "RECORD exactly what it says". A ruling is a
  source only for what its words say: an EXPECTED that rests on an open reading is written RECORD, with a case on each
  side of it, each marked "the reading's case — shown to him", never a pass. An expectation that
  differs by surface (a window that blocks or not, a role, a size) is read from its own roll-call column, set row by
  row before the script is written; a surface walked under two roles names, for each, the records it should find — or
  says they differ, and why (17 Nov 26: a member's page holds other people's awards by design, and one "missing"
  award cost a reproduction). (13 Oct 26: four of one walk's five FAILs, and about twelve on the job before, were
  the host's own expected line contradicting an older ruling; 2 and 8 Nov 26: three more, each an expectation with no
  source.)
- Each reader's brief holds only its own job, decided when the brief is written: a paragraph meant for one reader (the
  security reader's scope, D1411, above all) goes in that reader's own prompt, never in the brief the code readers share
  (the same brief, D790) — wording meant for one reader can stop another's run. The shared brief asks for the code
  checked against the rulings and contracts it names, and for each finding to be stated in the run's output the moment
  it is confirmed — a Codex read runs read-only and its `-o` file holds only its last message, so the run's log is the
  only copy until it ends — so a stopped run keeps what it found. A stopped run is never re-run on a brief reworded
  after the stop: its log is read for claims, another reader is sent to chase any claim no other reader made, and the
  lost read goes on the reads-owed list (19 and 20 Nov 26: readers stopped by their provider in fix reads 5, 8, 9, 10,
  11 and 13; a re-run on a cut brief was refused).
- A code reader's brief says where its proof tests go — its own scratch folder, never a test name under the app's
  source, except in an exported copy of its own, where they go under `raptor-port/src/` so that they can be sent (`codex-guide.md`, step 3: D4851) (staging while helpers work: the dispatching guide's "Stage by explicit path") (8 Nov 26: a reader's
  deliberately failing test was swept into the builder's commit).
- A recommended answer to a question parked for him is checked against his words in the full rows — not only that
  the question is still open.
- A brief — a plan's, a code reader's, a scenario designer's — lists every open reading on the rulings it names and in
  the files changed (`npm run readings`, never from memory) as targets, each to be ruled supported / contradicted / the
  owner's to decide, never as part of the promise; and it asks what the code or plan makes each ruled word in the
  promise cover, so a reading nobody listed is found — and every file the plan treats by its shape (add-only, one owner, never edited) as a claim the
  red team breaks with a named commit from that file's own history (8 Nov 26: four "add-only" record files were
  disproved in minutes). Where the plan under review IS a test plan (a re-test, a walk), its red team and the scenario
  design are one round, with one brief — sent to Astra and one fresh, blind Opus (D4345; the same Opus does both, the agent's reading), each blind to the other, as every
  walk's scenario design is (D2443), and, for an important plan, to the red team's second reader as well (Sol 6.1 on
  his call, otherwise a fresh, blind Opus reader — D353, D1760, D1770); never a second scenarios-only run.
- Offer a reader only the checks its sandbox can perform. One that cannot run anything is told so, and asked to name
  the exact input it would run; the host runs every such case before dispositioning the finding. Every file the brief
  names sits inside the copy the reader is given or the session's scratchpad: Codex's read-only sandbox was refused the
  shared notes folder under the roaming application-data folder, after a full run (7 Nov 26) — copy such a file in, and
  probe each named path with a one-line read before the long run.
- A conformance read's brief (a page, a summary or a port checked against its sources) has the reader search related
  sources by the subject of each claim — the actions, screens and terms it names — never by the name of the document
  under review: a later ruling that changes a subject rarely names every document that describes it (8 Nov 26: the
  step's most serious gap was found only that way).

**What to do with what they hand back** — this is the requesting agent's job, not theirs:

1. Reproduce each finding through the real production route on the exact revision — its stated REASON as well as its
   symptom: where a finding says something is "unchanged" or "invisible", probe every reader of that state (what
   draws it, what validates it, who is available because of it, what consumes it downstream). A finding that fails
   there is dispositioned a false positive (item 5), marked "checked", with the reader that disproves it, and the
   right behaviour is pinned by a test. Every name of the app's a finding uses — a kind, a page, a control — is checked
   against the app's own list (the code's table, the screen) before it is repeated to him, and a probe built on a value
   no screen can make is run again with one it can (3 Nov 26: a reader's medical kind "MC", which the app does not
   have, reached him and was then wrongly translated).
2. Check it against the governing ruling. Then search the tests, the code comments and the records for a decision that
   pins as INTENDED either the behaviour the finding calls a defect, or any behaviour the fix would change beyond the
   rule the finding cites. If the finding's own behaviour is pinned, it goes to him as a question and is not fixed; if
   only the wider behaviour is, fix the cited defect and put the rest to him. Either way with a safe interim (the
   action SAYS what it does).
3. **Compare against `main` before calling anything newly introduced.** Severity depends on it, and
   the two models disagreed about this on three findings here.
4. Record user impact, reachability and provenance SEPARATELY. "Pre-existing" never erases severity
   — the dangerous category is *old code a new feature has just made reachable*.
5. Disposition every claim: confirmed-new / confirmed-pre-existing / duplicate / false positive /
   unresolved.
6. Settle disagreements with evidence, never by confidence or majority.
7. Every confirmed defect gets a regression test and a row in the roll-call.

A saved report's head — who read, blind to what, which commit, how long, why an earlier run stopped — is copied from
the brief, the run command and the run log, opened at that moment; a claim not found there is left out (7 Nov 26: two
heads written from memory were wrong on exactly the facts the reads were later compared by).

**Opus sizes the coverage for this change (§7.0; owner, D607, 7 Oct 26). The host may take a short look. Sonnet 5.6
walks and alone signs off, a fresh Opus that did not build the change walking too at medium and high risk, re-walks
included (D4342). Until he says to go back to Sonnet, a fresh Opus walks, and alone signs off, wherever this order names Sonnet as the walker (D4365).
If the chosen pass is long, D16 requires parallel helpers, as below.**
**A long walk is FANNED OUT across parallel helpers, not walked serially (owner, D16, 21 Sep 26).** The
helpers are Sonnet 5.6 walkers, with a fresh Opus walker too on medium and high risk (D588, D4342 — the paragraph at the end of this block), and each walks its own WORLD — its own port, its own fresh browser context, its own
copy of the demo data — so no two share a fixture; each is handed the fixture recipe rather than left to
rediscover it. (Where the harness's limit of five preview servers a folder — its preview tool counts every chat's —
leaves none free, walkers share ONE server of the frozen build, each in its own fresh browser context: what keeps two worlds
apart is the browser's storage, not the port. A chat stops the servers it started when its walk ends.) The price of the speed: a helper's "found nothing" is weaker evidence than the host's own look,
so each returns PICTURES and a filled table, and the host REPRODUCES every finding before it enters the
evidence sheet. **While they walk, nobody rebuilds the build they are served** (23 Sep 26): a rebuild swaps the
bundle under them and mixes pre-fix and post-fix behaviour in one walk. The host fixing in parallel typechecks
without writing output (`npx tsc --noEmit -p tsconfig.app.json` — the root config lists no files and checks nothing)
and runs unit tests; the rebuild, the gates and the re-walk of the fixes wait for the walkers' reports.
**Each walk ROUND is served from its own folder**, named for the app's commit, made once and never written again — a
later round makes a new one (6 Oct 26: a frozen folder "refreshed" for the next round, under a walker of the last).
**And the reader's half: while a reader reads the folder, nothing rewrites the source it reads** — a break test, a
mid-flight fix, the next step's build. Break in a separate worktree, or hand the reader a commit (10 Oct 26: a
reader reported a line a break test had cut out for one minute). The same for a helper running a check that builds
(the drawing check, a measure): it builds from a named commit the host hands it (`git archive`), never from the live
folder while the host fixes; and before its result is quoted, the host checks its label (`git diff --stat <its commit>
HEAD -- raptor-port/src`, and the build's time against the commits') and re-runs the cheap part on a fixed commit
where the code moved under it (8 Nov 26: a helper's "unchanged since" was false by two commits).

**What each part of a check holds still, on ONE checkout** (14 Oct 26 — written once, so the order is not worked out
again under load; a wrong order costs a false finding or a mixed walk):

| Part | Needs held still | Changes |
|---|---|---|
| A walker | the served build folder | nothing in the tree |
| A code reader | the source it reads (or the commit it is handed) | nothing — though it may RUN a unit file from the tree |
| A break test | the whole tree until it prints DONE — no edit, build, browser test or commit meanwhile (`docs/walk-scripts.md` §9) | the source, for minutes |
| A build, or a browser test (which builds) | the source it builds | the built folder |
| A unit test | the source | nothing |
| A document edit | — | the documents the document check reads |

The order that follows: the reader (handed a commit) and the walker (on a frozen folder), one after the other as §5 says,
with the documents and the NEW tests written meanwhile. Run break tests only while no reader is using that checkout.
Follow §5 and the checklist for their place in the job. After them the build and the browser tests; then the gates.

**FROM 5 OCT 26 THE WALKERS ARE SONNET 5.5 (owner, D588 — "Walk, checks, chores + one trial fix").** A walk's helpers
are Sonnet 5.5, each in its own world as above; running the check set and reading its results, and documents-only
chores, may go to a Sonnet helper too. Unchanged, and the price of it: each walker returns PICTURES and a filled table,
and the host opens the pictures and REPRODUCES every finding before it enters the evidence sheet. **Saving tokens never
costs this (owner, D1271, 23 Oct 26 — "I don't want u to loose quality for debugging or quality check"):** a look at a picture that
decides whether something is wrong or right — a fault's cause, a fix's check, a finding — stays the host's; only a look
whose answer the host does not rely on alone (picking pictures to send him) may go to Sonnet. **The host saves tokens by
cropping instead (owner, D1273, 23 Oct 26):** a picture is cut to the area being judged — the fault and what is beside it
— before the host opens it; a whole screen only when the question is about the whole screen. **Sonnet never reads
code to find bugs** (in one outside code-review test it caught 6 of 13 known bugs where Opus caught 8 to 10, with more
false alarms), never decides whether a finding is real, never writes the roll-call, a plan or a scenario list. Two trials led here (D476, D480 — both run — and the one check made before the reset, D508; their text:
`docs/archive/codex-arrangement-2026-10-07.md`). Following the second, on a build with five known faults, the agent kept
Sonnet 5.5 as the walk helpers, without an Opus walker beside them for comparison (D595; told to him the same night);
the sizing step still lets the host run a short walk itself (§7.0, D608). Every helper's walk brief carries three
conditions: the host opens the pictures behind every FAIL and every high-consequence PASS (OIL, a published day, a role,
saved data); a scenario with an EXPECTED line is judged PASS or FAIL — "RECORDED" is only for scenarios the host marks
so, and the host re-judges any RECORDED row that has an EXPECTED line; a walker's conclusion is a finding only after the
host reproduces it. How the brief and the walk scripts are written, and what each trap in them has cost:
`docs/walk-scripts.md`. One building trial is still to run: ONE small low-risk fix
(`[OG-TAG-OVER-COUNT]`) built by a Sonnet helper to a precise spec, its diff and tests read by Opus, checked as its tier
requires, and touching nothing of earned leave, permissions, the published record, saved data or the rules engine. The host
also checks what a check run or a document chore hands back before accepting it (D588). **Since D595 (the same night — "make a
smaller comparison to make a decision from there yourself"): a trial of a cheaper model is kept SMALL — a handful of scenarios, never a
full share walked twice — and the AGENT decides from the comparison what that model takes, writes the decision and its reasons in the
evidence sheet and here, and tells him; he can overrule.** His answer to each
  report was to be a new ruling (D588). For current build and fix roles use How we work §Models and readers
  (D4340, D4341). Haiku stays closed.
**As it stands (owner, D4342, 22 Dec 26 — "Walk I'll go with sonnet plus opus"):** the walk’s helpers are Sonnet 5.6, and
Sonnet’s walk alone signs off. On a walk of medium or high risk a fresh Opus, never the chat that built the change, walks
too: it makes bad data appear, presses the last button after a switch and checks what was saved, not only the screen; its
finds count once the host reproduces them. A low-risk walk is Sonnet’s alone. **For now (D4365, 22 Dec 26), until he says to go back to Sonnet:** a fresh Opus does Sonnet’s walks, with Sonnet’s brief, and alone signs off; on medium and high risk the second walker above is a second fresh Opus. No Sonnet-against-Opus walker trial is run or offered. The host still opens the pictures, reproduces every finding and may run a short look itself (§7.0).

**The owner's trigger rule, in one line:**

> Call one other model whenever a change affects more than one surface, door, role or app
> boundary, or when a ruling has to be turned into test scenarios. Call **both** whenever a wrong
> result could silently pay, withhold, delete, authorise, publish, freeze or corrupt lasting data.
> Call them again only after a new KIND of defect escapes — not because more reassurance is wanted.
> **If what is missing is seeing, clicking, layering or reachability in the running app, go and
> drive the app instead.**

*Since D2443 (24 Nov 26): a walk's test scenarios are designed by two, since 22 Dec 26 Astra and a fresh Opus (D4345), each blind to
the other, whatever the risk (above).*

---

## 4a. How this fits the Claudex loop

They do not compete. **Claudex covers the plan and the code; this order covers the running app** (D4692).
Claudex's independent reviewer is never bypassed (`.claude/rules/raptor-executor.md`). The chat that wrote the code
never reviews it. Use §4's current reader assignments, including a separate fresh session for any Astra build (D4341).
This order adds checks; it never removes one of Claudex's.

| Claudex stage | What it is | What this order says about it |
|---|---|---|
| **Plan review** — challenge before code | The pre-build red team | §4 rank 3. For important plans keep both blind readers and their one round, then §4's narrow check if his answers change the plan (D4341, D4171). The design loop's separate cap stays. |
| **Build** — assigned implementer | — | Keep the approved implementation in the assigned session. Use How we work §Models and readers for permitted roles (D4340). |
| **Final inspection** — fresh readers | The post-build code read | §4 rank 2, with the steps below. |
| *(nothing)* | — | **Claudex has no step that runs the app.** That is the gap this order fills, and it is where every defect the owner found tonight lived. |

**Three things this order changes about how Claudex is used:**

1. **§5 says which comes first, the walk or the final inspection (D4692).** Fix what the first finds, then
   give the second the finished code. Readers get the same brief, every other report kept out (D4341). Reading for
   absence works when there is a roll-call in hand; reading cold does not. On the OIL build the inspection
   ran first, passed, and three unwired surfaces went out behind it: a passed inspection never drops or shrinks the walk.
2. **Use the reader seats for the actual risk (§4, D4341).** Keep the separate jobs and independence
   required at that risk. The earlier independent reads caught five defects the walk likely missed.
3. **The inspection brief gets the finder wording from §4.** Claudex's inspector is asked whether
   the code is wrong. Add the sentence that asks what is MISSING, or it will answer only the first
   question.

**And one thing that does not change:** Claudex binds approval to the plan's path and hash. A
bug check never re-opens an approved plan. If the walk finds behaviour the plan never decided,
that is a question for the owner (§11), not a change made under cover of a fix.

**In one line:** run Claudex to harden the plan, build, then **walk the app** and run Claudex's inspection under §4,
in §5's order, and only then report with the `Walk:` line.

---

## With the Claudex loop

Follow §4a and §5. Independent inspection and the walk are both required wherever the job calls for them.

## 5. Which checks for which change

All of it on everything would be abandoned in a week (D7). The tier is decided by facts read off the
change, not by a feeling about risk. **Eight questions — if the agent cannot answer NO with a
reason it could write down, the answer is YES:**

1. **Money** — does it touch what a man is owed or paid, or how many count as present **Earned leave counts** — OIL is time off banked, not pay (D25), and a wrong answer there is owed just the same, so it fires this question.
2. **The published record** — publishing, signing, amendments, the issued copy, a saved version,
   undo of a publish?
3. **Saved data** — what is stored, the reset version, how older data is read?
4. **A shared drawer** — a drawing routine called from more than one place, or a mark that must
   appear wherever a man, a row or a day is drawn?
5. **A new gesture or mode** — a new control, tap target, mode or button?
6. **A new surface** — a new screen, panel, sheet or kind of row?
7. **Roles** — who may do or see something?
8. **The warning list** — what the warnings say, or how a rule is read?

**YES to 1, 2, 3, 7 or 8 → FULL. Otherwise YES to 4, 5 or 6 → WALK. Otherwise cosmetic on one
surface → LOOK. Words only → NONE.**

**The server question (owner, D202, 26 Sep 26) — CARRIED BY A TEST since `[ACCOUNTS]` (26 Sep 26; D202 spent):** a
change to **who may do something**, **what someone is owed**, **an official record** or **who can see personal details**
is made in ONE place — `src/state/perms.ts` — and `perms.test.ts` fails until `docs/data-model.md` §11 (the table the
database's security is built from) says the same; `perms-scan.test.ts` fails if the rule is decided anywhere else. So a
bug check no longer asks it by hand: it checks those two tests ran green, and the evidence sheet names any §11 row the
change touched.

**Security (D1411, D4341).** Changes to sign-in, permissions or what one person sees of another require
a security read whatever the tier. At medium and high risk the Opus reader covers it without an extra seat. The whole app still gets
a full security review before the database step.

Note what this does to "display only": the green edge was display only, and three of its defects
lived in a shared drawer and a new mode. **A cosmetic change to a shared drawer is never LOOK.**

| Tier | What is done | Cost on top of the build |
|---|---|---|
| **NONE** | Nothing, but the `Guide:` line where words people see changed (§9, D4634). | 0 |
| **LOOK** | The gates; one before/after picture at phone and desktop; a two-line evidence sheet. | 15–20 min |
| **WALK** | The gates; the scenarios designed by Astra and a fresh Opus (§4, D2443, D4345); the roll-call (if a shared drawer); the door check (if a gesture); a walk of the touched surfaces at both widths, sized by the sizing step (§7.0); the new gesture in both orders; a break test per surface; the sheet. | 1–1½ h, plus the two designers' runs (not yet measured, D2443) |
| **FULL** | Everything: the rules sweep; Astra and a fresh Opus design the scenarios (§4, D2443, D4345); the roll-call; the door check; a walk sized by the sizing step (§7.0); break tests; the case seeded into the demo data; the readers §4 names for the risk read the finished code and the same brief under §4's blindness rules, and are asked for absences; re-walk what the fixes touched; the sheet with its pictures; then the owner's look. | 3–5 h of agent time, plus the designers' runs (not yet measured, D2443) |

The walk is the dearest part and the part whose cost varies most: what past walks of each type of change cost
and found is in `docs/walk-ledger.md` §The figures (D607).
**A LOOK whose surface an earlier walk script already pictures** re-runs that one step into a new folder (its step
filter, `docs/walk-scripts.md` §6): the old run's pictures are the before (26 Oct 26 — a minute, with its fit check).

**One check for a batch (owner, D485, 2 Oct 26 — "batch the checks").** Related features are built together on one branch
and checked ONCE: the tier is the highest any one change in the batch would get alone; the roll-call, the scenario list and
the evidence sheet cover every feature, named one by one; each feature still lands with its own tests and the gates as it
is built; nothing of the batch merges before its check (one pull request, one "merge live"). Keep a batch to what one
check can hold — about two to four features of one area. A feature he wants live at once may go alone.

**Features first, fixes riding along, one whole-app check at the end (owner, D490, 2 Oct 26).** New features are built first,
grouped by area. An area's open small finds, and any tidy-up of its code, go into the feature batch that touches that area —
never fixed and checked just before a feature changes the same screens, which pays for the check twice. A harmful fault
(a wrong published record, wrong earned leave, lost data) is fixed before other faults, not held for a batch; at once only
when people use the app (the agent's readings, D490, D4911). Once the features are in, and
before the database step (D473), ONE check of the whole app is run; its shape is designed when it is due.

**Which machine runs the gates (owner D1086, 20 Oct 26):** while the repo is public, GitHub's run of the pull request is
the gate set — the pull request opened once the job is built, so it runs during the walk or the read, whichever is first. Each save that
fixes something then gets a quick check, and the whole set runs once more on the final files (`docs/shipping-steps.md` §"The loop", D4701); on his PC only the touched tests
and the walk's build. Once the repo is private again, the gates run on his PC (`.claude/rules/shipping.md` §The checks).

**Before building any change, a fix included — does it add something he will see? (owner D1625, 3 Nov 26 — "U didn’t show me a mock up right before u built this").** A question box, a message, a mark, a button — new to the screen, even one that is only part of a fault fix or copies a look the app already has — is drawn as a mock-up and shown to him before it is built (D541, D853). The Inputs batch's F2 put a new "Close it and lose them?" box into the input window, its look copied from the swap question, as part of a fix; he saw it first in the walk's pictures.

**Which comes first, the walk or the read (owner, D4692, 28 Dec 26; it replaces D11's one order).** Where a job needs
both, choose once for the whole job, from the eight answers:

| The job | Order |
|---|---|
| FULL, questions 5 and 6 both NO, no mark on a screen or kind of row that did not show it before (an old mark giving a new answer is not new: the agent's reading), **and** it changes only what the app works out, saves or allows (how earned leave is counted) | **read → fix → walk** |
| Every other job: a YES to 5 or 6 (a new window for filing leave), a mark in a new place, a WALK, and any job mixed or in doubt | **walk → fix → read** |

- **Read first.** Before the readers start, the host presses the job's main route once on the built app, to check it
  works: a quick look, never the walk or its sign-off. A MISSING the roll-call already shows is settled before they start
  (the agent's reading). The readers get what §4 gives them, and the roll-call and the door check, their rows marked not
  yet walked; they are asked what is MISSING. Each fault they prove becomes a scenario of the walk;
  a walker never gets a reader's report. Size the walk after the readers' fixes (§7.0): it is never smaller, or dropped,
  because a read came first.
- **Whichever is second finds a fault:** a failing test, the fix, a fresh read of the fix (D4341), and the routes it
  touches walked. No check is dropped in either order (D5).
- **Ten jobs are counted,** in the walk ledger's sizing step, line 5; then he is told whether this saved repeat work.

(The agent's readings, in D4692's full row: a WALK, a batch and a mixed job walk first; what readers who come first are
handed; their faults becoming scenarios; the walk sized after their fixes; how the ten jobs are counted.)

**Order of steps in FULL:** build → open the pull request into `main` (GitHub's run is the gates; it goes during the first
check) → roll-call and door check → the walk and the required reads (the same brief under §4) in the order above, **the
sizing step (§7.0)** before the walk; what the first finds is fixed before the second starts (the touched tests, by `shipping-steps.md` §The checks;
the fixes pushed as a draft once the run in progress has finished, D151, D4701) → fix what the second finds → re-walk only what the fixes
touched → finish and push the sheet and the closing records → a draft marked ready (a job that needed no fix is ready already), GitHub's full check green on the last pushed commit (never the quick one, D4701) → the owner's look → his "merge live". Once the
repo is private again, each "gates" step is the full set on his PC (D1086).

The roll-call comes before both: reading for absence works when there is a list in hand.

**Between fix rounds, run the touched surface's own suite — not once at the end** (23 Sep 26). Two fixes that
are each right can contradict each other: a hint that names a door, beside a fix that removed that door. And
when a fix removes or gates a door, search every sentence on screen that names it. And run the type check —
`npx tsc -b` in `raptor-port/` (it writes no `dist`; after `npm ci` in a fresh worktree) — beside the touched tests
before each push: the unit runner does not type-check (29 Oct 26: a fix's new test
passed its runner and turned GitHub's whole run red three pushes in a row, unseen until the next chat).

Find every affected walk by previous words and routes, including scripts omitted from the handoff.
Compare its revision to today's rules and code. Update stale expectations with the change and replay affected steps.

**The re-walk** (23 Sep 26). Write walk scripts as assertions of the RIGHT behaviour (a PASS means correct), so
re-running them on the fixed build IS the re-walk. Send it to a separate output folder — the first walk's
pictures are the defect's evidence. Read every re-walk FAIL against the NEW flow before calling it a
regression: a step whose premise the fix itself consumed (nothing unsaved is left to test; a refusal now drawn
on top of the window it used to hide behind) is walked again with a fresh premise, not reported.

**Before any fix,** list and test the bug's nearby cases, and order the simplest complete fix: step 1 of
`raptor-port/docs/superpowers/specs/2026-12-31-failed-fix-trial-rules.md` (D4856).

**A fix is new code.** Give fresh readers just the fix and the findings it answers, at the seats and rounds
in How we work §Models and readers (D4341). Ask "is each fix right and complete, and what did it break beside it?"
Repeat on each round's fixes for at most about three rounds (the agent's cap). The sheet says which round
was last and what carries the rest. At that point record what must be fixed, what can be filed and what
must stay unchanged until proved. Keep every required final read. A fault still there after its fix, one that comes back, or any
reader's design objection stops patching immediately for a fresh Fable rethink (D4340), or, for the same fault after
a Fable's redesign, for the question to him and, only on his no, the redesign §4 names (D4856). "All
findings fixed" is a claim about the findings, not about the fixes. **A fix that turns a refusal into a skip, a block
or a lasting state** lists every twin path (undo AND redo, add AND remove) and every step that can sit behind the blocked
one and still pick it, each with a test, before it is called complete (22 Oct 26: the read's fix unjammed Undo; the
narrow read found the same jam on Redo one step later). And for a finding of the form "X is written
outside the rules", ask first — and write the answer in its disposition — whether X should be written at all, by this
actor, from this copy, before making the write conform (30 Sep 26: a bare write was wrapped to satisfy the check,
when the write itself was the defect).

---

## 6. The roll-call — the defence against "never wired up"

**The question, asked of the feature before anything else:**

> *Name the THING this feature attaches to. List every place the app draws that thing. For each
> place answer three columns: does it SHOW the new mark, is the new gesture USABLE there, and what
> else is PAINTED on the same pixels?*

Produced mechanically in fifteen minutes: every call site of the shared drawing routine, plus every
kind of row that can hold the thing. **Every line gets YES / NO-because / MISSING. No blank cells,
and no "not applicable" without a reason.**

On the OIL build this one table would have caught all three of the owner's finds before the app was
opened: the board's cockpit and Common Programme drawers appear in the list and pass no mark
(column 1); the same two emit no tap hook (column 2); and the warning chip is the first thing drawn
inside the puck, over exactly the strip the mark occupies (column 3).

**Two rules that follow from failure 3 and failure 6:**

- **A hazard is never written pointing forward.** "A NEW drawer that forgets X" will be read as not
  applying to anything that exists. Write it as a roll-call of the EXISTING drawers — *"X must
  appear in these seven; the test walks them"* — and run that roll-call the day you write it.
- **A comment that vouches for coverage names the test that proves it, or it is deleted.** A
  comment is a claim, not a proof.

**And two from later walks (23 Sep 26):**

- **A new floating surface names every surface it can open over.** Its third-column answer lists every
  full-screen or fixed surface beneath it, and a browser test on each asserts that the element at the new
  surface's centre is the surface or inside it (`hit = document.elementFromPoint(x, y)`;
  `hit === surface || surface.contains(hit)`). Layering is a missing
  line only a real browser can see: a window shipped stacked below the full-screen board it had to float
  over, and opened invisibly there, while every test passed.
- For competing paint states, activate both through real controls. List each mark sharing the property.
  Prove which rule wins by computed style and visible pixels, including hover. For words also search by verbs,
  new phrasing and other ways the app answers the same question.
- **A wording ruling, or a fix to one writer of a record, gets its own small roll-call in the same commit** —
  every place that draws that text or writes that record. The fix is STRUCTURAL (one shared constant or one
  shared body), with a test that renders or drives each place. The "grep for the old wording" rule already
  existed both times this failed. Search for each exact old phrase on its own, and each old WORD alone, ignoring case
  and with no assertion's shape around it, across the app, every test folder, unit and browser, and every script that
  writes words a person reads (`scripts/` — a guide, a deck, an export) — a test holds words in a pattern or a list as
  well as in a string — and list FILES, with no cap: a capped or cut-short list is no list
  (15 Oct 26: a common phrase searched beside it filled `head -40`, and two tests that read the old words failed only
  in the full run, fifteen minutes later; 30 Oct 26: two browser tests, the words in a pattern and in a list, escaped a
  search for the literal strings; 15 Nov 26: two renamed check names still stood in the IT flow guide's generator).

**And more rows, each from a fault a roll-call missed (24 Sep – 12 Oct 26):**

- **A navigating action gets one row per OPENER** — every call site of the jump, the "go to", the link — with "is the
  person still on the page they started from: YES / NO, because…". A reused handler inherits its first surface's
  assumptions (his find: a tap in the changes list, opened from a second page, left that page).
- **A changed quantity is listed where it is SHOWN and where it is BRANCHED on.** Map each surface a ruling names to
  the function that computes its number — a sibling that works the same number out by itself never sees the change —
  and list every early exit, "nothing to do" message and confirm gate that tests it: each one's sentence must still
  be true.
- **A rule is asked of every SURFACE that draws the thing, by that surface's own builder** (week, board, preview,
  print) — not of the one file where the rule is written: a surface that never called the rule is written MISSING,
  never left out. A new mechanism built "like X" is plugged in at every place X is (search X's entry points).
- **A change that REMOVES or replaces a control, a form or panel, an event or a way out** lists, from the removed CODE
  and not from memory: every action it gave, in each role and at each size, with the control that gives it afterwards
  (an empty cell is a build item or a question for him — and the check is sized from this list, not from how the
  change looks); everything that stood BELOW it on the page, and every pop-up there
  placed against the screen rather than against its own button (his find, 10 Oct 26: a calendar opened one screen
  down once the form above it was gone); what else ran on the event it removes — a deferred paint, a save, a
  tidy-up: still runs / now triggered here / no longer needed, because…; and, for a way out, the surface's own
  positioning rules, with a real-browser test that presses the new way out.
- **A change that removes, renames or moves a selector — a class, a test id, the element that scrolls —** lists every
  reader of the old one, found by searching each exact selector on its own across the whole app, every test folder
  and the probes, uncapped — never only the area's own files. Each test that queried it is run before the first push
  and checked not to have gone hollow (it must still find what it reads); and where the scroller moved, a carried
  thing is held just inside each new edge of the visible area — under a pinned bar, above a pinned foot (28 Oct 26: a
  test's list of cut names went empty, so it could never fail; 8 Nov 26: an older spec still scrolled the old pane,
  and the drag's edge band still measured from it, hidden under the new pinned bar).
- **A fix that changes when a writer reports "nothing happened"** — its return value, its no-change condition — lists
  every caller that reads the return or compares again after the call.
- **A listener added above its own component** (the document or the window; a key, a press) lists every state in
  which it is alive while its surface is hidden, covered or not in front, and who is entitled to the input then —
  with a test for each. For Escape it joins the app's one Escape list (`ui/sheetfocus.ts`), never a list of its own.
  Where a click can cancel a press that waits for a second one, test clicks on the app's own controls and clicks that
  change nothing: which keep the waiting press, which cancel it (20 Dec 26: one Escape closed two windows; a click to
  copy his words cost him a third press).
- **A component that gains a second home on a page** (a hidden form kept mounted counts) has its tests' queries
  scoped to their container in the same change.
- For any change to what is saved, before building, list and test writes inside the command, records adopted
  from before it, writes during delivery and later flushes. Await the final write. For a replaced or split
  record, also save twice through every holder of its old address.
- Before changing a wait or reload, map states × actors × event orders against the rulings. Test each cell's
  action and visible result. Ask readers which cells are missing.
- **A storage change adds a column per writer:** on its FIRST write, and when it re-places a list, does it write ONLY
  what its own action changed? Any answer but a plain yes gets a two-tab step, the second tab opened before the first
  write.

**And from the walks and reads of 13–26 Oct 26:**

- **A new branch that SKIPS a call the others make** (an ending that validates and saves, an after-step, a notify) lists
  each thing that call does, with where the new branch gets it or why it does not need it — written in the comment
  beside the skip; and the readers' brief asks "what does the changed path no longer run?" (13 Oct 26: a put-back that
  skipped the schedule's usual ending kept a "goes out" mark on an issued row).
- **A change that runs a try-and-throw-away save** (a dry run of a save) lists every holder of a record across it — an
  open window in each mode, a sheet's leftover rows, a plan — each with a test that ACTS through it after the try: the
  rollback hands every record back as a new object, and the holders keep the old ones (18 Oct 26).
- **A new kind of an existing record** (a new member of a family of kinds — UNA among the war's records) lists every
  place the code branches on the kind (`=== '…'`, `!== '…'`, a switch), each marked "falls through rightly" or "needs
  this change"; a read-only helper can make the list beside the build. The type checker flags none of them (24 Oct 26:
  about 120 lines in 28 files, ten wrong — one would have reset the whole war on reload).
- **A change to where an input is filed, to who counts as away, or to which settings a day reads** (a published day
  keeping its own, D2005) carries one row per READER of that input or setting, not only per screen that shows its
  result — the warnings, counts, notes and marks worked out each time a screen is drawn among them. For availability:
  Edit Schedule's crew list (nothing picked, and a seat picked), the board's crew column, the day panel's counts, the
  free-crew strip, ALL AVAIL, the Leave War's count (25 Oct 26: a course moved under Unavailable was drawn free on all
  four; 13 Nov 26: a published day's red "no usable times" line, worked out live, still read today's settings — only
  the blind code read found it).

**And from the walks and reads of 27 Oct – 9 Nov 26:**

- **A part the app draws in more than one COPY** (a header, its pinned bar's sliding row, that bar's frozen corner) is
  listed copy by copy, found on the running page by the element's own class, not from the component; a value that
  changes as the view moves (a scroll, a turn of the year) is walked moving in each copy, judged on what is drawn on
  top (`elementFromPoint`), never on the first match (2 Nov 26: the frozen corner, a third copy, kept the old year).
- **A part drawn inside another surface but owned by a different component** (drawn there through a portal) lists the
  handlers of BOTH — press to bring forward, Escape, a press outside, the focus trap — each pressed in the real browser
  at a phone's size: its answer button pressed, not only seen, and Escape typed on the part and elsewhere. A unit test
  dispatches events straight at the element and passes all four (4 Nov 26: four of six finds had this one cause).
- **A new answer to a question the app already answers about a person** (is he planned, away, counted, owed, allowed)
  lists every place that answers it, each one's rule in a line beside the ruling's words; a difference is MISSING until
  he rules it (§7.11 lesson 32).

---

## 7. The walk

**7.0 Size the walk before it starts (owner, D607, 7 Oct 26; the wording approved D608).** A walk is the dearest
part of a bug check and the only part that finds a screen nobody wired up, so its size is decided for THIS change —
never by habit, in either direction. After the roll-call (and the readers' fixes, where §5 puts the read first) and before any walker starts, Opus (the host when the host
is Opus, an Opus helper otherwise) writes the five sizing lines of `docs/walk-ledger.md` into the evidence sheet —
the type of change, what only a walk could find here, what the ledger says about walks of that type, the walk
chosen, and its row added afterwards. Once all affected places are listed and before walking, tell him the firm size,
why and how long it should take. The tier block gives a first estimate (§0a, step 3, D4059).
Check later rulings against earlier fixtures and expected results. Strike invalid coverage and give walkers
the changed cases, including any setup helper whose name no longer describes its result.
Read the job's earlier plans for each fault, gap or doubt they noted and left. Each gets a scenario, or its reason
beside it in the sheet as for a scenario set aside (below); "not changed" or "no reader reported it" alone is no reason.
A fault whose harm goes with the web build at the database move is marked accepted, no check built (D4182; §7.11's
head). (20 Dec 26: two plans had noted lesson 63's ignored refusal and left it.)

- **What can be chosen:** how many walkers (a long pass is fanned out, §4, D16; who walks is D4342's: Sonnet always, a
  fresh Opus too at medium and high risk; until he says to go back to Sonnet, a fresh Opus in Sonnet's place, D4365; the host may take a short look); how
  many scenarios; which sizes are useful BEYOND the required ones (phone and desktop width always, §7.2's short screen
  where it applies, and — for a layout change to a page that fits the screen or scrolls inside itself — the narrowest
  desktop width just above the phone split and a mid width, its sideways scroll walked at the narrow one: 13 Nov 26,
  two faults only a narrower desktop window shows were found by the code readers, not the walk); and which repeated
  cases are driven and which are carried by a test.
- **The floor.** A WALK or FULL change cannot have no walk. The host or the assigned helpers drive the required
  real controls on the exact build and open the pictures; the host checks a helper's evidence and reproduces every
  finding (§4, D588); the `Walk:` line is written (§9; D5). Every roll-call row still gets its mark by being SEEN
  and OPERATED on its own surface (§7.3) — the roll-call is not sized.
- **A screen with an approved drawing gets the drawing check (his D1494, 29 Oct 26; made a standing step, D1495).** The
  sizing lines name each such surface's drawing and the check's part list for it (`scripts/drawcheck/specs/`); the
  check is run as §7.10 says, and the walk does not stand in for it, nor it for the walk: a drawing proves appearance, never reachability — a
  build faithful to it carries the drawing's own faults too, so every control the change moves is PRESSED in each state
  the drawing shows (a window open over it) (5 Nov 26: a control the drawing showed covered). A surface whose drawing has no
  part list or no record yet gets both first (`docs/walk-scripts.md` §10). Saved figures from the drawing script may
  help prepare them; they do not replace the checks approved in D1495. A screen drawn at one size only is said so
  here, and its other size is carried by the walk. Where no drawing exists, nothing here applies.
- **What a test may carry, and what it may not.** A named test may carry repeated cases of a calculation where the
  sizing step says why their route on screen and their behaviour there are the same as a route already walked. It
  cannot replace seeing and operating a distinct surface, door, role, gesture or order whose behaviour on screen
  differs. For each case left to a test, the sheet names the test, the exact claim it proves, and whether it works
  through the app's real controls or calls the calculation or the writer directly. **A test that changes the state
  directly does not prove that the screen offers a working route** — that a control exists, can be reached, works
  in that state and shows the right result is proved only in the running app. A claim carried by nothing is a gap,
  not a saving.
- **The size is looked at again when the evidence changes.** A real fault or a MISSING row has Opus review what
  the sizing assumed, and write down its decision: widen the walk where the finding shows a surface, a state, a
  route or a shared cause of THIS change that has no proof; otherwise record the finding's disposition and why the
  scope still holds. An older fault met in passing does not by itself enlarge the walk.
- **A scenario an independent designer wrote is set aside only with its reason written beside it in the sheet** — a
  named test carries it (as above), it cannot be reached, it was walked on code this change leaves as it was (name that
  walk), or the sizing lines say what makes a walk of it unable to find anything here. "Older behaviour this change does
  not touch" is never that reason when the change touches the same listener family, the same component or the same scope
  rule (10 Oct 26: two real faults sat among eight scenarios set aside that way) — drive those once: a scripted step is
  cheaper than a second round of reads.
- **A change that reads stored state** asks what else makes that field appear, change or vanish besides the control
  under test — a week loaded, a sign-in, a reload, a page change — and walks one scenario per answer (26 Oct 26: the
  war read a mark worked out only for the week on screen; the walk never changed the week, the code read found it).
- **It sizes the walk and nothing else.** The tier, the roll-call, the door check, the tests, the gates, the code
  reads and his look are as this order gives them. It applies to the WALK and FULL tiers; a LOOK is already one
  before-and-after picture, and a re-walk is already "only what the fixes touched" (§5).

**7.0a The plain-user round (his D1557, 2 Nov 26 — "2 yes add it").** Every walk of a screen includes one, on top of the
change's own scenarios and sized with them: the area's everyday tasks done start to finish as a user would — file, open, edit,
close, undo — pressing EVERY control that opens or closes something (a window over a window: its Close, its ✕, Escape, a tap
outside), then every other place that should show the result looked at: the Inputs page, the schedule, the bell, the person
window, another year or period. Pictures as for any step. The scenario designer's brief asks for it. Why: the night of 1–2 Nov
26 walked its four fixes and opened a document but never pressed Close; he found in one tap, as a user, that Close shut the
window behind it first.

**7.1 Build the day that has everything on it — never the convenient one.** A published Saturday, an
unpublished Sunday, a weekday beside them, and a public holiday declared after the Saturday went
out. Carrying every kind of row and every kind of man: a flying line; an SC shift with a MAIN and a
SPARE; an exempt AVALON/BB line and its desk; a duty desk with times and one without; a sim with
passengers; a ground row with times, one that came from an input, an ⓘ info-only row, a cancelled
row, a zero-length row; a Common Programme row with ALL AVAIL and one with named people; a claim
answered yes, one answered no, one taken off the programme; an overseas duty under Unavailable; a
SANS man on the programme and a hidden one; a named ground-crew man; a man posted out since the day
was published; a man wearing a warning chip; a man on four rows where two count; a parked plan; an
amendment pending; a day whose issues list mixes all three levels — a red item, an amber one and a note — with a
man each names alone.

**It lives in the demo seed**, so a fresh boot shows it, the owner's look starts on it, and the next
session does not rebuild it from memory. Extended in the same change whenever a new kind arrives.

**7.2 Stand up the real thing.** The production build, served locally, opened fresh, phone and
desktop width, with the browser's error list watched throughout. Any error during the walk is a
finding.

- **For a long hand pass, drive it with a SCRIPTED real browser from the start (owner, D17, 21 Sep 26)**, not
  the in-app browser panel. Both run the real bundle, but the panel is one click per message, resizes under you
  and times out on screenshots, so the pictures this order requires come out unusable. The scripted driver
  replays a whole day in about a minute, saves full-size pictures to disk, and is what makes handing the walk to
  parallel helpers possible (§4). The reusable drivers live in `raptor-port/scripts/handpass/` — use the
  surface's own helper (`lib.mjs` for the scheduler and OIL walks, `trk-lib.mjs` for the Tracker). Looking at
  the pictures is still the agent's job — the tool changed, the looking did not.
- **The driver moves the view the way a person does** (23 Sep 26) — with the surface's own scroll or
  drag-to-pan (in some modes the wheel zooms instead), and checks the target sits inside its scroll box before
  acting. A scripted gesture that fails is looked at on its picture before it is called a defect: a generic
  scroll-into-view that parks the target under a toolbar manufactures findings.
- **Walk a SHORT screen as well as the two widths** (23 Sep 26) — a phone on its side, a 700px-tall laptop
  window — for any surface built as a viewport-tall column, and measure EVERY edge-docked control against the
  screen edges, not only the one being changed. (Room to scroll past the end goes inside the scroll box as a
  spacer, never as padding on it: padding sets the box's smallest height.)
- **On a phone, what a press opens is proved ON SCREEN before anything in it is pressed** (his find, 10 Oct 26): the
  page not scrolled by the script, the pop-up's box inside the screen, a finger at a point on it meeting it — and
  its controls are then pressed at a point. A scripted press that scrolls its target into view first can work on a
  pop-up nobody could find: four browser tests and every walker passed a calendar drawn below the foot of the screen.
- **A layout fix is walked once with wider letters too.** GitHub's Linux machines and his iPhone draw wider letters
  than this PC: force them from the first paint (the Leave War browser tests' `LW_WIDE_LETTERS=1`, an init script — a
  style added after the page loads misses what the app measures as it loads), in the test's own order of resizes
  (23 Oct 26: three geometry tests red only on Linux, all reproduced here that way). And a NEW browser test that asserts
  text fits a width pins its letters from the first paint (Arial, Liberation Sans) unless it is about the device's own
  letters, and is run once with wide letters before its first push (8 Nov 26: the same trap met again, a merge stalled
  — a check that does this by itself is filed, `[CHECK-TOOLS-HARDEN]`).
- **How a walk script, a walker's brief and a break-test list are written — and what each trap in them has cost —
  is `docs/walk-scripts.md`.** Read it before writing one; every walker's brief names it.

**7.3 Walk the surfaces, not the rulings.** This is the difference that cost the OIL build three
defects. A ruling about something SHOWN or TAPPED gets **one mark per surface**. A ruling about
MONEY gets **one recorded result per required order**, saying whether the walk or a test allowed to carry it
(§7.0) proved it.

**7.4 Account for every order.** List each action from each state; every PAIR of the feature's own
actions in BOTH orders, on a published day and an unpublished one; after each, undo, redo, reload; every
action with an opposite, in the opposite direction AFTER publishing, because that is where money
freezes. Every line of that list gets a result. Each distinct order on screen is DRIVEN; repeated cases
may be carried by a test within §7.0's limits, and the sheet says which is which. **A control that holds state
between presses gets its state table too** (9 Oct 26: a walk of a new date picker passed 16 of 16, and two reads then
found six faults, every one an order of action): each state × each event that can arrive in it — its own presses,
the record changed behind it, another record opened, each answer to each question — a walk step where it needs the
screen, a test otherwise; and the readers are asked the same in their brief. **So does anything with a lifetime** — a
mark that lasts a few seconds, a timer, a note that waits, an animation (14 Oct 26: a walk sized "no new control"
pressed only once inside a six-second mark; the read found three faults, each an order of action inside it). Its
smallest table: the same trigger again inside the lifetime; a second, different trigger inside it; the thing removed,
hidden or re-made while it runs; and its end arriving while another is running. **The states include the one each
role's DEFAULT controls produce** (an admin's "Approve what I enter" is ticked, so his bid lands approved, not pending),
and the red test of a fix goes once through the real door that makes that state (24 Oct 26: a store-only fixture kept
the bid pending and the fixed line drew nothing in the app). **A press that moves the keys** (a menu opening on its
first item, a window taking the keys) is walked with the key HELD as well as pressed once — two `keyboard.down` in
Playwright send a repeat, which lands on what the first press moved the keys onto (8 Nov 26: on the live app a held
Enter on + Block added a block nobody chose; two keyboard walks had pressed once).

**7.5 You have walked enough when** every roll-call row has a mark in every column, every order line
has a result — from the walk, or from a test §7.0 allows to carry it — every MISSING has a disposition, the error list is empty or named, and the pictures
exist. Not when it feels fine.

**7.6 A MISSING has three dispositions and no fourth:** fixed with a test that was red before the
fix; ruled "leave it" by the owner, with the date; or filed in `OUTSTANDING.md` with its place in
the order. **"Rare" is not a disposition unless a scenario proves it rare.**

**7.7 Create the fixture through the app's own controls.** If the state cannot be reached that way,
that IS the finding — a missing door. Do not inject it and call the route tested. **Never sign in again
mid-fixture on a fresh demo world** (24 Sep 26): a sign-in reloads the page, and a world nobody has written to
yet comes back WITHOUT its Leave War OIL story while its Inputs survive — the walk then runs against a different
world. Make one write before any reload (the app's own controls, this rule's first sentence); or, when the
fixture must stay unwritten, change the role in place through the localhost probe bridge — `window.lwSetRole` /
`window.raptorRole` via `page.evaluate` in a walk script, or their Playwright wrappers `lwRole` / `raptorRole`
(`raptor-port/e2e/app.ts`) in an e2e test. That changes only the role a person would reach by signing in, not
the world.

**7.8 A gesture step asserts what the person SEES, in screen terms — never only that a value moved** (23 Sep
26). For a zoom, what was under the fingers stays under them: measure its on-screen position before and after,
against where the fingers end. For a drag, the thing follows the finger. A pinch that "zoomed 100% → 147%"
passed while aiming 800px away from the fingers. Drive multi-finger gestures for real — an
`Input.dispatchTouchEvent` sequence over CDP (`touchStart`, one or more `touchMove`, `touchEnd`) with two touch
points gives real pointer events — in EVERY mode the surface has.
Worked example: `raptor-port/scripts/handpass/trk-pinch.mjs`.

**7.9 A walk proves the engine it ran in** (24 Sep 26). When a change redraws or removes the element under a
held finger — or relies on which element receives the lift — list how each engine the owner uses delivers
those events (Safari can send a touch's later events to the element it landed on even after a redraw removed
it; Chromium retargets them), and add a synthetic check per difference: dispatch the other engine's sequence
directly on the element it would reach. Name in the evidence sheet every line only a real device can prove,
and put it on the owner's look card.
- **A control the phone draws itself** (a date, time, select or file box) cannot be proved fixed in an emulated walk —
  the desktop draws it differently. Replace it with the app's own control, or mark the fix "unproven until seen on the
  device" on the sheet and on his look card (13 Oct 26: a date box "fitted" in a Windows browser ran off his iPhone
  five days after it was written up as fixed).
- **A stand-in is believed only once it is calibrated** — a forced font, a stand-in keyboard, an injected metric. Run it
  on a state the real environment passed and on one it failed: it may judge a new case only if it passes the first and
  fails the second (21 Oct 26: a forced Verdana wrapped a row GitHub had passed; 25 Oct 26: three keyboard fixes passed
  a stand-in that had never reproduced his fault). For a motion the phone itself makes, even a calibrated stand-in
  proves nothing (§7.11 lesson 7).
- **A fault one engine shows and the suite's engine cannot:** find the metric that differs and inject it in the suite's
  own engine — Safari's shorter line for 12px text, as `line-height: 14px` on the chips — stating the rule in its
  engine-free form ("as tall as the leave buttons, whatever line the fonts give"): red before the fix, green after,
  in every project (24 Oct 26).

**7.10 The moment after a press, and the drawing beside the build (owner D1281, 23 Oct 26).** Three faults he found on
his iPhone in one day had passed every walk, each a state no step looked at. So, for every walk of a screen:
- **A picture right after the press.** On a phone, a step that taps takes one picture within about 100 ms of the
  lift, with the pointer left where it pressed, as well as the settled one — an iPhone keeps what was tapped
  "hovered" until the next tap, where the test browser drops it in a quarter of a second, so a tint or a see-through
  cell that lives in that state showed only on his phone (the month strip's dirty block, in the app since 19 Aug 26).
  The walker opens it beside the settled picture and names any tint, see-through cell or shifted box that only the
  pressed one shows.
- **No pinned cell turns see-through.** Each dense screen keeps a standing browser test that presses its controls on
  a phone, the pointer left on each, and asserts every pinned (sticky) cell stays fully opaque (a cell that paints nothing by design aside). The Leave War has it
  (`e2e/leavewar.spec.ts`, "pressing the Leave War's controls on a phone never turns a pinned cell see-through");
  the Scheduler Board, the week, Quals and the Tracker get theirs when each is next worked on, not swept now.
- **Built to the drawing, from the first line (his D1424, 27 Oct 26 — "Don't u use that as a reference to build?").** A screen
  with an approved drawing is put beside that drawing AS it is built and after every fix, not first at the walk; a departure
  is made only on purpose, for a better design ("if u have better ideas and changed it, it's ok"), and named to him with its
  picture and its reason — never left for him to find. The same holds before a build, for a later mock-up round that
  redraws an approved part (his D1478, 28 Oct 26): it is put beside its approved drawing before the page goes to him.
  **And a difference found after the build is shown to him before it is put back (his D1426):** side by side, each one
  highlighted with a recommendation, and he chooses which go back to the drawing; an outright fault (words breaking, something
  covered or off screen, a wrong behaviour) is fixed without asking.
- **The built screen beside its drawing — measured as well as looked at (his D1494, 29 Oct 26; a standing step, D1495).**
  The drawing check (`scripts/drawcheck/check.mjs`, `docs/walk-scripts.md` §10) measures each named part of the build
  against the approved drawing at the size that drawing was taken at — where it sits, its size, its fill, edges and
  corners, where its words sit and what they say — and lists every difference over about 2px with the two side by side
  and laid over each other. Its part list carries a state at his iPhone's size and at his PC's for every screen drawn
  at both. It runs while the screen is built and after every fix. The check sees only the parts its list names; the
  side-by-side look by eye stays, for everything the list does not name. **"Matches" is a verdict that needs its
  evidence too:** every surface with an approved drawing gets its pair — differences ringed, a match shown unringed —
  or its check's record, and a "matches" line cites it; a surface with neither is "not compared", never "matching"
  (27 Oct 26: a phone bar listed as matching carried the three differences he then ruled on for the desktop). Before
  a difference is built "back to the drawing", look at where the drawing meets the live page: a drawn panel can cover
  a live part, and the difference is then the drawing's own (29 Oct 26).
  While the screen is built, a difference is put back to the drawing (D1424), or kept on purpose for a better design
  and named to him with its picture; once the build has gone for his look, each difference is shown to him side by
  side before any is put back, an outright fault (words breaking, something covered or off screen, a wrong behaviour)
  fixed without asking (D1426). The check stays red until each difference is put back or he has ruled to keep it — one
  put to him and not yet answered stays red; a difference he keeps is recorded as §10 says.
  Each row's height and each pair of side-by-side boxes (his lessons 42 and 43, `docs/design-practices.md` §9) are
  named as parts with their place and size, so a row taller than drawn or a box off its neighbour's line shows as a
  difference from the drawing; the check does not test two built boxes against each other, so lesson 43 on a row the
  drawing does not show is measured by the walk.
  Checked by eye, M4's screens reached him with differences he found himself (D1424) and M5a's with seven its walk had
  to find (D1493); run on M5a's build as it stood, the check caught every one that build still had, found the Grades
  window matching, and found two more nobody had seen.
- **A close-up of every new or restyled control.** After the walkers return, one picture per new or restyled control,
  cut to it at twice the pixels, beside a neighbour of its kind: over 300 full-screen pictures, three walkers and two
  readers passed two new buttons drawn in the browser's bare grey, which the close-ups showed at once (22 Oct 26).

---

**7.11 The faults he found that a walk missed — and what each teaches (owner D4057, 15 Dec 26).** The day he finds
a fault a walk missed, without asking him, show it in a failing test, fix it and write here why the walk missed it.
Name the kind of gap, never just the screen. Number lessons in the order written. The list starts with his finds of
24 Oct 26 and earlier misses in the evidence sheets (lessons 25–30 swept in on 10 Nov 26). One fresh reader checks
each lesson says what was missed. Every closing report names the lessons added, and he may strike any.
A fault whose harm is only in parts of the web build that go at the database move is marked accepted where it is
recorded, with its reason: no fix, no check (D4182).
**When sizing each later walk (§7.0), check the scenarios against the whole list once.** For each lesson, name the
scenario or test that covers it, or say why it cannot apply. Give each walker only the lessons for its part. Check
the combined results cover every lesson. A lesson that cannot apply counts as covered once the sizing step says why.
**And each lesson's fault is a case in the code reader's test set (his D1410, 27 Oct 26 — to build, [REVIEW-LAYERS]):** when
the reader's instructions or model change, it is run on every case and a change that catches fewer is not kept.
1. **A reading checked in one state only (D1296, the Leave War M3, 24 Oct 26).** The bid window's day line was read before a
   bid that turns a row red, never in the window reopened on that bid — where it said "No manning row turns amber or red"
   with Available P red. **Lesson:** a surface with more than one state (new / already placed, empty / full, open / closed)
   gets a table of state × every reading it shows (each line, figure and word), each cell a scenario or a named test (§7.4).
2. **A gesture at one speed only (D1294, the same look).** The "Open for bidding" months were dragged slowly; a quick
   sideways swipe, as a person makes it, picked nothing (the hold before a drag read it as a scroll). **Lesson:** every drag
   and swipe is driven at a person's ordinary speed as well as slowly — a quick flick, a short hold — on the phone.
3. **Feedback never looked for (D1289, D1295, the same look).** No step asked whether the tapped day showed it was picked,
   or whether a list said more was below its foot. **Lesson:** after every press, the walk asks what tells the person it
   happened and what is out of sight, and pictures that (the design guide's lessons 45, 46).
4. **A press on the page behind an open window (D1298, the Inputs calendar, 24 Oct 26).** With a new input's window open (it
   leaves the page working, D641), a click on another date lit it as picked while the window kept its date. **Lesson:** for
   every window that leaves the page behind it working, the walk presses the page behind it — another date, another row —
   and asks whether what lights matches what the window then says.
5. **A box brought into sight, never checked against what stands over it (his report, the input window on his iPhone,
   25 Oct 26).** The keyboard walk of 19 Oct 26 checked that a tapped box ended above the keys, never that nothing in the
   window itself covered it: with the window fitted into the space above the keys (or the page shortened for them), its
   Cancel / Add, pinned to its foot, stood exactly where Remarks was lifted. **Lesson:** wherever a box or row is moved into sight (a scroll, a lift, a jump to it), the walk checks it at
   its resting place against everything that can stand over it — the keys, and the window's own pinned bars and buttons,
   a banner, a bubble, a sticky heading — and pictures it there.
6. **Something only the real phone draws (D1405, the Tracker's chart, 27 Oct 26).** Handing the chart's scrolling to the
   iPhone (D992) brought the iPhone's own fading scroll bars, drawn mid-chart and at the top left during a pinch; the walk
   ran in a desktop browser, which never draws them — and a test browser hides even a desktop's bars unless told not to.
   **Lesson:** when a change hands anything to the phone itself (its scrolling, its keyboard, its bounce), the sizing step
   names what only the real phone draws and asks him for a look or a recording on his iPhone before merge; a walk that
   judges scroll bars launches with the test browser's `--hide-scrollbars` taken off.
7. **A mechanism tuned to a model of the phone is proved only by the model (D1412, the keyboard's six rounds, 25–27 Oct 26).** Six
   rounds moved, held and then glided a window against a model of his iPhone's keyboard slide; each passed the stand-in keyboard,
   which played that very model, and each failed on his phone, where the real slide, its timing and what the phone draws between
   the app's frames were never quite the model. **Lesson:** where a change steers something frame by frame against a motion the
   phone itself makes, no stand-in can prove it — the sizing step says so, asks for his recording before anything is called
   fixed, and the design question comes first: hand the motion to the phone (the board, D1081; the windows, D1412) rather than
   model it, and keep a model only where he has seen it work on his own screen.
8. **A fix that reshaped an approved drawing, and a reading of it nobody held beside the picture (D1424, the Leave War M4's
   Approvals, 27 Oct 26).** On a phone "New 1" broke onto two lines; the fix gave New two columns and Approve all a row of its
   own — four rows where his drawing has three — chosen without opening the drawing. On a desktop the build read "the list
   held to one eye-span" as the CARD narrowed, where the drawing has a full-width card with the list held inside it. The
   drawing comparison (§7.10) was planned for after the walk, so neither was seen beside its drawing until he looked.
   **Lesson:** a screen with an approved drawing is compared with it while it is built and after every fix to it — the
   sizing step names the drawing for each surface and the walker's brief carries it; a fix for a fault keeps the drawn
   layout, and a departure chosen on purpose is named to him with its picture and reason.
9. **A list's alignment judged by eye, one kind of row at a time (D1437, D1438, the Leave War M4's Approvals, 27 Oct 26).** Three
   walkers and a drawing comparison passed the Approvals list's alignment; he found, from two pictures, its headings off
   their figures by 12 to 24px on a phone and 16px on a desktop, and a WSO's name at the right of its puck — the list's own
   right-align class was named `r`, the puck's class for a rear seat, so only WSO pucks moved and the walk's pilot rows looked
   right. **Lesson:** every list or table a change draws is MEASURED, not looked at — each heading against its figures on every
   line, at a phone's width and a desktop's (`scripts/handpass/lw-m4-colalign.mjs` is the pattern) — and a puck, chip or row
   drawn inside it is checked in every KIND it comes in (pilot and WSO, SANS, every CAT), because a page's own class can collide
   with the app's.
10. **A way back to a page walked only straight from where it was left (his video and picture, the Leave War M4, 28 Oct 26).**
   The walks went from the grid to Approvals and back, at once. He went Approvals → the View picker (another period) → read a
   while → OIL → back: the grid came back every day striped ("not drawn yet") until he scrolled, and the OIL tab flashed the
   grid for one frame on the way. While a page is hidden the app goes on changing it (a period's landing) and its background
   work goes to rest once idle; on his iPhone, showing it again sends no scroll event, and only a scroll had woken the
   drawing. **Lesson:** for every surface a page hides and shows again, the walk changes what the hidden page shows while it
   is hidden, waits past its idle time (two seconds and more), comes back by every route (each tab, each ✕, the bell), and
   counts what stands drawn at once without a touch, in WebKit; and every switch between pages is pictured on its first
   frame. (`scripts/handpass/lw-appr-stripes.mjs`, `lw-appr-return-walk.mjs`.)
11. **A reading worked out from how much is on screen, walked only at the sizes the walks always use (D1477, the Leave War's month
   strip, 28 Oct 26).** The lit month was the one filling most of the screen; every walk ran at his PC's 1536 and a phone, where a
   month pressed fills most of it. His own desktop, its grid zoomed out (his pictures measure 18px a day), shows three or four months at once, so JAN pressed lit MAR. **Lesson:** a
   reading or a mark that depends on how much fits on screen — a wider screen or a zoomed-out grid (which month, which day, what
   is "in view", what folds) — is walked zoomed out at his 1536 (Ctrl+scroll, D1228) and at a wider screen (2560) as well, and
   pressed at the year's two ends, where the view cannot scroll as far as the press asks (`scripts/handpass/lw-month-strip-check.mjs`).
12. **A window opened from one page only (D1503, D1506 and his ⚙ question, the Leave War M5b look, 29 Oct 26).** The walks opened the
   OIL tracker and ⚙ Settings from the grid; from the Balances and Approvals pages — which stand in the grid's place while the
   grid, which owns those windows, is hidden — OIL first took the page down (its ✕ then landed on the grid) and ⚙ opened a
   window nobody could see. **Lesson:** the roll-call lists every page each window can be opened from — each tab, each
   button, My leave, a person window — and the walk opens it from each, closes it, and asks: is the window in sight, and is
   the page under it the one he left, at the same place (`scripts/handpass/lw-m5b-look-walk.mjs`).
13. **A pinch walked at the top of a list only (D1504, D1505, the Balances page, 29 Oct 26).** The M5a walk pinched the Balances
   page near its top, where the app holds the picture's top edge still. Part-way down, the fingers drifting as a person's do,
   the heading's words were held but its dark strip rode with the list — the rows showed through the words and the strip cut
   a row in two. **Lesson:** a pinch is walked part-way down a list as well as at its top, the fingers drifting, with a
   picture held mid-pinch, and the walk asks whether every pinned row's fill stays behind its words
   (`scripts/handpass/lw-bal-head-probe.mjs`).
14. **A window with boxes left off the keyboard walk's list (his recording of the Tracker's Flex settings, 29 Oct 26).** The keyboard
   walks of 19–27 Oct 26 went over the windows they remembered; none opened the Tracker's Flex settings, whose boxes sit low
   in a window fixed near the top, and on his iPhone a tapped box there was carried to the very top of the screen. **Lesson:**
   a keyboard walk's roll-call is made by searching the code for every box to type in, page and window, never from memory,
   and each is tapped on the phone.
15. **A pinned bar checked by where it sits, never by what it lets through (D1518, D1519, the Balances page, 29 Oct 26).** The
   fix of D1505 measured where the heading strip stood and widened its dark cover, in WebKit and Chromium, where nothing spilled;
   on his iPhone, zoomed out, a row's boxes showed through the bar above it, which had no fill of its own. **Lesson:** every bar
   over a scrolling area is checked for its own fill and its place above what scrolls (it stands in front, solid), and the walk
   forces the spill a test browser does not draw — the list let draw past its edge and slid under the bar — red on the build
   before the fix (`scripts/handpass/lw-bal-spill-calib.mjs`); and a pinned part is walked zoomed in and out and scrolled.
16. **A warning cleared only by a change of value (his picture of Echo's CCL, 29 Oct 26).** The walks typed new figures after a
   refusal; none typed the same figure again. A fresh tap readies a box so typing replaces it (D1080) by rewriting the box, and
   the same figure typed leaves it as it was, so the box's change never fired and "Type a figure" stayed. **Lesson:** after every
   refusal or warning at a box, the walk taps away, taps the box afresh and types the figure it shows
   (`scripts/handpass/lw-typefig-walk.mjs`). *Also (the walk's own lesson, not his fault):* a "tap away" is checked to have
   left the box — a window's title bar is its drag handle and keeps the keys.
17. **A control that changes a page's width, checked at rest only (his pictures of Edit Schedule's crew panel, D1528, 30 Oct 26).**
   The pinned-part sweep made the CREW tab solid and pictured it, but never pressed it: hiding the crew panel slid it past the
   window's edge (the browser's own grey sideways bar came up) and left the week's foot bar at its old width. **Lesson:** every
   control that shows, hides or resizes a part of a page is pressed, both ways and back, and after each press the walk measures
   that the page is no wider than the window and that everything sized from the changed part (a foot bar, a pinned header)
   fits it again (`scripts/handpass/crew-toggle-walk.mjs`).

18. **Something only a real browser's print draws (his picture, Edit Schedule's Export as PDF on his iPhone, 1 Nov 26).** The
   export prints through the browser's own print dialog, which no headless walk can open: the tests stubbed the print and counted
   calls, and the backlog's "confirm on his iPhone" ([PDF-PRINT-TWICE], 29 Sep 26) was never done — so for five weeks his iPhone
   printed the working copy's screen instead of the published report. **From now on:** a change that prints or downloads names, in
   its sizing step, how its RESULT is seen — print-media pictures in Chromium AND WebKit of what the dialog would print — and puts
   the real phone's look on his look card; an "only his phone can confirm" left in the backlog is put to him with the next look he
   is asked for, not left waiting.
19. **A window opened over a window, never closed (his find on his iPhone, the document viewer, 2 Nov 26).** The night's walk
   (H2, P2) opened the viewer from the bid window's chip and asked only that it opened; nobody pressed its Close, so the tap
   shield of the window under it — which on a touch screen eats every tap outside that window — was never met: on his iPhone
   Close closed the window behind and the viewer stayed. **Lesson:** every window or pop-up that opens over another is closed
   in the walk by each of its own ways — its Close, its ✕, its own surround, Escape — on a touch screen in WebKit as well as a
   desktop, with a picture after the one tap, and the walk asks: is it gone, and is the window under it still there as it was
   (`scripts/handpass/lw-nb-docclose.mjs` on the branch `claude/lw-next-batch-1101`; its evidence `docs/handpass/2026-11-01-lw-next-batch.md` §His find).
   Where the app asks a question of its own over a window ("Discard what you typed?"), answer it each way it offers;
   while the window still stands, take the same way out again and answer again; check what stayed, what closed and what
   was saved (20 Dec 26: ✕, then Discard, twice, never closed the drag window).
20. **A gesture walked once, slowly, and pictured only at rest (his iPhone recording, the swipe from one week into the next on
   Edit Schedule, 3 Nov 26).** The August walks of the cross between weeks drove one clean, slow drag off Monday and Sunday and
   pictured the day before and after; nobody swiped again before the snap settled, flicked short and quick, swiped with a
   thumb's curling arc, or measured where the two sliding copies stood on their first and last frames against the real day. On
   his iPhone the cross jumped (the leaving copy snapped back, each copy snapped itself, the slide was over in a frame) and
   swipes only bounced (a second swipe while settling, a short flick under the distance, a curl judged on the whole path).
   **Lesson:** a gesture is walked the ways a hand does it — slow and quick, short and long, straight and curling, again at
   once before what it started has settled — and a moving change is checked by a frame-by-frame trace of where each moving
   part stands, its first and last frame against the place the page settles; a picture at rest proves neither (`e2e/weekswipe.spec.ts`;
   its evidence `docs/handpass/2026-11-03-week-swipe-keys.md`).
21. **A test browser's touch taken for his phone's (his iPhone recordings the morning after lesson 20, 3 Nov 26, 05:41 and
   06:00).** The night's walk swiped Tuesday → Monday and straight on, by real touch in Chromium and by touches raised inside
   the page in WebKit — 24 of 24 crossed. On his iPhone Monday only stretched and sprang back: a swipe begun while the strip
   is still gliding into its snap reaches the page as no touch at all — no start, no move, no end — though Safari moves the
   strip under the finger. Neither test browser can do that: both hand the page every touch the script sends, and neither
   pulls a strip past its end. Only a log on his own screen (`?swdebug`) showed it, in one recording.
   **Lesson:** a gesture's walk in a test browser proves what the app does with the events it is given, never which events his
   phone gives it. Where a fault he sees on his iPhone does not happen in the walk, the next step is an on-screen log of what
   his phone hands the page (switched on by the address, off for everyone else), read off one recording of his — before any
   fix is guessed; and every gesture's evidence sheet names what only his phone can show (`src/ui/swdebug.ts`;
   `src/ui/swipeweeks.test.tsx` "a swipe Safari gave the page no touch for"; its evidence
   `docs/handpass/2026-11-03-week-swipe-keys.md` §11).
22. **A thing judged "shown" by being there, not by what it draws (his iPhone recording, the loading claw on the Leave War,
   3 Nov 26, 20:46).** The walk passed "0.12 s after the tap the claw already shows": the claw's element was on the page and
   fully opaque. On his phone the tap was followed by a dark page for 0.1–0.2 s, then the claw: its scratch starts from
   nothing, easing in, so its first 0.1 s drew 0% to 12% of the first claw — present, opaque and invisible. No check read
   the pixels.
   **Lesson:** whatever a person is meant to SEE — a mark, a loading sign, an animation's first moments — is checked by what
   is drawn on the screen (the screen's own frames, its pixels counted in the thing's box), not by the element being there or
   its opacity; and an animation's first frames are checked as well as its middle (`scripts/handpass/talon-page-claw-walk.mjs`
   case V; its evidence `docs/handpass/2026-11-03-talon-pages.md` §His find).
23. **A tap's window taken from the build's own reading, never set against the rulings for that entry elsewhere (his iPhone
   pictures, the D1720 build, 6 Nov 26).** The walk tapped the OD drawn over Diesel's posted-out days, saw the day's list open
   and called it PASS — because the build had chosen the day's list. His D1565 already said an entry of several days filed
   on the Inputs page opens whole from a tap on any of its days; on an ordinary day the same OD opened that window, so the
   two looked different side by side. The sizing step also never read this list, as §7.11 asks.
   **Lesson:** before a walk asserts what a tap opens, search the rulings for what a tap on that kind of entry opens on an
   ordinary day, and walk the two side by side — the ruled window is the expected one, never the build's; and the sizing
   lines name, lesson by lesson, what covers this list (`scripts/handpass/lw-d1720-walk.mjs` step B, re-walked; his D1722).

23b. **A fault in the picture, looked past because it was not the thing under test (his iPhone picture, Admin → Users' "Add a
   person", 5 Nov 26; numbered a second 23 until 20 Nov 26 — older sheets and briefs cite it as "lesson 23").** The
   posting-out bell walk pictured Admin → Users on a phone at every landing; in those very pictures "PILOT, WSO OR
   PERSONNEL" broke onto two lines and its box stood lower than CAT's, a text box shorter than the pick-list
   beside it — against his lesson 43 since 23 Oct 26. The walk checked the ringed row and nothing else on the screen.
   **Lesson:** every screen a walk pictures is also checked for the standing layout lessons — each pair of side-by-side boxes
   measured one height and one line (lesson 43), at a phone's width with an iPhone's letters as well as a desktop's — not only
   the part the change made (`scripts/handpass/adm-pairs-measure.mjs` is the pattern).

24. **A walk that never flicked to the page's foot on a phone (his iPhone recording, the Leave War, 8 Nov 26, 14:31).**
   Every walk of the pinned dates row scrolled to set places and flicked in the middle of the page. On his iPhone a hard
   flick to the page's foot bounced it, Safari folded its toolbar, and for a moment the bounce carried the top bar off
   screen; the screen-size change Safari sends then re-measured the pinned row from where the bar stood, and the row
   stayed up there, missing, until he scrolled back up. The PC's Chromium neither bounces nor folds a toolbar.
   **Lesson:** a walk of anything placed against the top bar, or measured on a scroll or a screen-size change, flicks to
   the page's very foot and back on a phone, and the walk's sizing names what the PC cannot show (the bounce, the folding
   toolbar) as a look for his iPhone; a test stands the bar out of place for a moment and sends the screen-size change
   (`e2e/leavewar.spec.ts` and `e2e/geometry.spec.ts`, "…carried off for a moment"; `[TOPBAR-BOUNCE-AWAY]`).

*Lessons 25 to 30 come from D1297's sweep of the evidence sheets up to 24 Oct 26 (10 Nov 26, chat 53 — the sweep's table,
and a seventh kind left out as doubtful, in `docs/superpowers/briefs/2026-11-10-d1297-sweep-candidates.md`).*

25. **A thing walked only where the demo already had it (his find on his phone, OIL mode's ALL AVAIL count, 22 Sep 26).**
   Every ALL AVAIL row the OIL walk examined was one the demo seed already carried — a Common Programme row, one of the two
   places the crowd is honoured. Minutes after the sheet called the walk done he put ALL AVAIL on a duty desk he had added
   himself, and it counted and earned nobody, silently. The same gap let a counter row's Rearrange fault through on
   15 Oct 26: the default war has no counter, so no walk dragged one (`docs/handpass/2026-10-15-lw-landing-line.md`).
   **Lesson:** the roll-call lists every place a person can PUT the thing — each kind of row, seat or list it can be
   dropped on, typed into or dragged within — not only the places the demo data already shows it; the walk makes each one
   through the app's own controls (§7.7) and reads the result there (anti-pattern 2; `docs/handpass/2026-09-22-oil-walk.md`
   §11).
26. **A gesture checked by the number it moved, not by where the thing went (his report, the Tracker's pinch, 23 Sep 26).**
   The walk's Edit-layout step asked that "the pinch zooms" — the zoom figure changed — and passed. The chart was zooming
   about a point below and right of the fingers, 807px off on a phone in the ordinary chart, 56px in Edit chart layout.
   **Lesson:** a gesture step measures what the person
   sees in screen terms — what was under the fingers stays under them, the dragged thing follows the finger — before and
   after, in every mode the surface has; a figure that moved proves nothing (§7.8; `scripts/handpass/trk-pinch.mjs`;
   `docs/handpass/2026-09-23-tracker-pinch.md` §6).
27. **A control's place never measured across the change beside it (his iPhone pictures, the Inputs tab, 9 Oct 26; again
   21 and 23 Oct 26).** His standing rule (2 Sep 26) is that a control never moves under the finger that pressed it. Three
   walks passed screens where it did: the Calendar / List switch jumped left on the List (D687); pressing the filter button
   sent the gear to a line of its own (D693); the › beside a day or month name moved as the words changed, up to 38.7px
   (D1122); "Open for bidding", docked at the foot, grew upward and moved its month buttons each time a line was added
   (D1264). Lesson 17 measures that a page still fits after such a press, not that the controls around it stay put.
   **Lesson:** for every press that changes what stands beside a control — a view switched, a fold opened, a value with
   words of another length, a line added to a window — the walk measures each neighbouring control's box before and after,
   at a phone's width and a desktop's, and any move is a fault unless he ruled it
   (`docs/handpass/2026-10-08-inputs-sans-calendar-check.md` §17, §20; `scripts/handpass/bsw-arrows.mjs`).
28. **A press made by a script that scrolls first (his iPhone picture, the Inputs List's dates calendar, 10 Oct 26).** On a
   phone the calendar opened a whole screen below its button, out of sight. Four browser tests and every walker of the
   night's FULL check pressed its dates by a scripted press that first scrolls its target into view, so each step passed;
   a finger does not scroll the page to something it cannot see. The removal that moved the button (the List's own add
   form) was listed as taken away, never as moving what stood under it. **Lesson:** on a phone, what a press opens is
   proved on screen before anything in it is pressed — the page not scrolled by the script, the pop-up's box inside the
   screen, a finger at a point on it — and a change that removes or adds a part names in its roll-call what that moves up
   or down the page (§7.2; `scripts/handpass/rng-repro.mjs`; `docs/handpass/2026-10-10-list-dates-picker.md` §1).
29. **A page left open while the day turns (his iPhone, the Leave War's today ring, 23 Oct 26).** He opened the page before
   midnight and looked after it: the today ring stayed on 22 Oct while the chip already read from the 23rd, and a member's
   dimmed and outlined days stayed a day behind. M1's code read had found it and filed it, older than M1, for M2
   ([LW-M1-READ-LEFTOVERS] item 3); no walk kept a page open across midnight, so nothing showed it would meet him the
   next morning. **Lesson:** anything that reads
   today — a ring, a lock, a "from today" count, a landing day — is walked with the clock moved past midnight while the
   page stays open, and again on reopening, and every reading is checked to follow the new day without a reload
   (`src/leavewar/ui/dayclock.ts`, `src/leavewar/ui/dayclock.test.ts`; `docs/handpass/2026-10-22-lw-m1-open-dates.md` §16,
   D1266).
30. **A tint left by a press, unseen because the test browser drops it (his report, the Leave War's month strip,
   23 Oct 26).** When months were pressed, the grid's row-hover tint reached the month strip and turned its pinned cell
   see-through for as long as the strip counted as under the pointer — on an iPhone until the next tap, in the test
   browser for a quarter of a second. It made §7.10's first two bullets (D1281); this entry points there so this list
   alone answers the sizing step. **Lesson:** on a phone every tap is pictured within about 100ms of the lift with the
   pointer left where it pressed, beside the settled picture, and each dense screen keeps a standing test that its pinned
   cells stay opaque while pressed (§7.10; `docs/handpass/2026-10-23-lw-m2-looks.md`, his look of 23 Oct midday).
31. **A page fitted to the screen, in a real window at 125% (his report, the Leave War's Balances page, 11 Nov 26).**
   On his PC's Chrome the whole page shifted up a little when the Balances list reached its end, and the wheel rolled up
   at once from the list's foot did nothing until it had rested. A real window is a whole number of screen pixels tall,
   so at 125% the page's own height is often a fraction (733.6) that the browser's rounded figure calls 734: the page,
   fitted to the rounded figure, stood taller than the screen, the window behind it scrolled by one screen pixel
   (measured) and, the sheet reasons, took the wheel. The M5a walk and the browser tests missed it because each ran at an emulated screen size, which is
   always a whole number; and a test browser's wheel is not held by the window as a real one is, so the stuck list was
   never reproduced. **Lesson:** a page fitted to the screen that scrolls inside itself is measured in real browser
   windows started at 125% with no screen size emulated, at neighbouring heights so that some make the page's height a
   fraction, and the window behind it must scroll by nothing; a list that scrolls inside it keeps the wheel at its ends on a
   desktop as on a phone; what only a real wheel shows is named as a look for his PC
   (`docs/handpass/2026-11-11-bal-scroll-stuck.md`).
32. **A builder's reading of one ruled word, left in a code comment (his question, the SANS reminder, 24 Nov 26).** His
   rulings say the reminder lists the days a SANS man is "planned" with nothing filed. The first build (22 Nov 26) read
   "planned" as named on any row of the day — the ground programme, a duty desk, all hands — while the scheduler's own
   check of the same question (the crew list's strike, the warning list) reads only flying seats and sims, the only things
   SANS availability covers. The reading was marked "his to change" in a code comment and never put to him; three bug checks
   (the sheet's rounds 5–7: their reads, re-reads and walks w5–w13) then judged the code against it, because the readers'
   brief restated the rule without defining the word, and the scenarios that put him on a ground row or a duty desk expected
   it to count — the reading written as the expected result. He found it by asking what there is to file for a
   ground event. **Lesson:** a reading is his to settle — put to him with a worked example, never left only in a comment
   (`DECISIONS.md`, "A reading"); a brief lists the open ones as readings to judge, never as part of the rule, and asks
   for the unlisted, and a scenario resting on one holds a case on each side, shown to him, never passed (§4, "Before a
   brief leaves"); the roll-call sets a second answer to one question beside the first, a difference MISSING until he
   rules it (§6); and §12 holds a box for it (here, a SANS man on a ground row only).
33. **A line of words matched to the brief, never read for who it speaks to (his look, the crew list's SANS reason,
   25 Nov 26 — D2587).** A SANS man struck for a day from his posting's date, while that date was still ahead, read "SANS
   from Fri 17 Jul: no availability filed. File it on the Inputs page's SANS tab." — telling the scheduler, who reads the
   crew list, to do the man's own job. The words were the ones of 23 Nov (D2340). On 24 Nov he asked of the line under the
   same struck name, "Shouldn't the user be the one filing usually?" (D2420); the agent's reading, told to him, left the
   picked-seat words, the hover and the note as built. The 25 Nov walk of D2573 pictured this line many times and passed
   it, because its brief gave the words as the expected result; Fable's scenario list saw the sentence speaks to the
   scheduler, but did not raise it because of that reading, and no one put it to him. **Lesson:** every line of words a
   walk pictures is read twice — matched to the words expected, and read as its reader: who sees it, does any instruction
   in it ask that person to do what is theirs, and is the thing it tells them to use on their screen at that moment; a
   ruling that settles a point for one line lists its sibling lines (the same struck name, the same reason, the hover,
   the note, the armed seat) in the roll-call's wording row, and any left as it was is shown to him with its picture,
   never left to stand on a reading (lesson 32); and a walker's
   brief carries the newest ruling on what such a line may say beside its expected words
   (`src/leavewar/sans-unfiled.test.ts`, `src/engine/avail.ts sansNoneWhy`). On their screen: 20 Dec 26, a note said to
   copy his words before closing, and the posting form hid them.
34. **A pinned part counted inside the root's scroll-padding (walker D, U6, 3 Dec 26 — F1, F2, F5; caught by the walk,
   not by a test).** The stuck row on Admin → Users stood inside the pad that was to keep things clear of it, so the
   browser took it for hidden: a key typed into its search moved the page, Tab onto it moved it by hundreds, and the
   browser's scroll anchoring opened a row pressed half under it ~300px off. jsdom draws no scrolling, and the build's own
   browser measures scrolled by script; Pass E even met the page moving under a driver's click and set it down as the
   driver's trap. **Lesson:** anything that sticks while the root carries a scroll-padding is walked with real keys and a
   real mouse — typing in it, Tab onto it, a row pressed half under it — and the page's place read after each; a page that
   moves under the instrument is a finding until shown otherwise (`e2e/msq-s2-u6-band.spec.ts`).
35. **A rule about what a gesture scrolls, tested only where the keys were put by hand (U6, F3).** "A key aimed at the page
   ends the hold" was tested with the keys on the page; after a real mouse press they sat on the jump in the left column,
   which the rule excluded though it did not scroll. **Lesson:** a rule that turns on where a key or wheel lands is
   walked with the keys where the app's own presses leave them, and judged by what actually moved.
36. **A test of focus in a browser that gives none (U6, F4).** jsdom never moves the keys on a mouse press, so the test
   "the keys stay where the press put them" pre-focused the jump and pinned the very state that, in Chromium, made Space
   press the jump again and then fold its group. **Lesson:** where the keys go after a pointer press is the browser's; it
   is walked with a real press and the next real key (Space, Enter, Tab) in a real browser, never only asserted in jsdom.
37. **A measure recorded as built against the ruling's words (U6, F6).** His D3102 says the page goes "back to its top";
   the build measured 64px from it and wrote that as built. **Lesson:** a measured figure is set beside the ruling's own
   words, and any difference is a finding or a reading put to him (lesson 32), never "as built".
38. **A cure for boxes under a pinned part, never tried on a box inside it (walkers P and Q, U6, 3 Dec 26 — F-P1).** The
   keys' lift brought a box left under the pinned rows down to their foot; the pinned search box itself stands above
   that foot and cannot come down, so the page moved 82px under it at every tap. The tests placed every box in the list.
   **Lesson:** a rule that moves the page for "a box above a line" is tested and walked with a box that sticks there —
   each control of the pinned part itself tapped with the keys up, the page's place read (`src/ui/kbscroll.test.ts`).
39. **The browser's scroll anchoring keeps a part he cannot see (walker Q, U6 — F-Q1; the same root as lesson 34's F5).**
   With the list shrunk to one man hidden behind the pinned rows, taking the Filter tick off threw the page thousands
   of pixels: the browser held that hidden row in place. It showed only in the taller pinned looks (the page zoomed).
   **Lesson:** where rows are pinned over a list, every control in them that makes the list again (a search, a filter,
   its clearing) is walked mid-list at each pinned look and zoom, the page's place read before and after — and a page
   that lands far from where he stood is a finding, whatever the lit mark says (`e2e/msq-s2-u6-fix2.spec.ts`).
40. **"Is it on his screen" asked once, at a draw (walker E, U6 — F-E2).** The Admin page asked the window's width when
   it drew and nothing drew it again when the width alone changed, so Users shown by widening the window had no lit
   jump and no stopping line. Every test reached Users by its entry. **Lesson:** a state that depends on the window's
   width is tested by changing the width with nothing else pressed, both ways, from every screen that can stand there
   — the lesson-17 walk (shows, hides, resizes) starts from the phone's first screen too.
41. **Room for a focus ring measured at rest, not at the scroll edge (walker E, U6 — F-E1).** The column's 4px of room is
   padding, scrolled away exactly where Tab stands an entry flush on the column's foot. **Lesson:** a part that scrolls
   inside itself has its rings read with the keys at both scroll edges, in a window short enough to make it scroll.
42. **A "changed while open" guard that compares values cannot see a change put back (the reads, U6 — Astra 2, security
   R-1).** **Lesson:** every scenario list for such a guard carries a change-and-put-back case, by another admin and by
   Undo then Redo, and the guard holds a count of changes, not only values.
43. **A guard holding "his X" left out one stored field of X (the reads, U6 — Astra 1: the sign-in's name).**
   **Lesson:** list every stored field of X and give each a written in or out before the tests are planned.
44. **Older tests pinned the hole (U6 fix round 3).** Four passed only because a change was put back or a field was left
   out. **Lesson:** when a guard is widened, search the older tests for the same steps and re-point them in the same change.
45. **A hold's input that moves nothing (the reads, U6 — Astra 7).** Every planned hold test sent a wheel without asking
   whether the page moved. **Lesson:** a hold or timer rule has a case where the input moves nothing, and one where it does.
46. **A part drawn fresh each time a page reappears (the reads, U6 — Opus 3, a bell landing taken twice).** **Lesson:**
   leave and re-enter within the life of any one-off signal the part consumes, such as a ring.
47. **Measured against the visible screen in one measure only (the reads, U6 — Astra 6).** **Lesson:** anything measured
   against the iPhone's visible screen is tested in its visible-top measure as well as the layout measure.
48. **A count as of today checked only before a posting's date (the reads, U6 — Astra 3).** **Lesson:** counts are
   checked a day past each kind of posting date — no outcome, SANS, held — not only before it.
49. **"Rest" decided by clocks (the reads, U6 — Fable F3).** **Lesson:** a clock-decided rule is tested with a run that
   starts late and one that runs past the latest clock.
50. **A guard that reads the record of changes, tested only on a store already written to (the reads, U6 — R4-1).** The
   test set-up had always saved the sign-ins, so the first-save shape never ran. **Lesson:** such a guard is tested on a
   store as the demo first opens, never saved, as well.
51. **A note kept for "the run" shared by every run (the reads, U6 — R4-2).** Every round-3 hold test used one run.
   **Lesson:** a note for a run lives on the run, and each fix to a hold is tested with a second press straight after.
52. **"A press that moves nothing" stubbed with a heading that had somewhere to go (the reads, U6 — R4-3).** **Lesson:**
   the stub's heading truly has nowhere to go (on its line, or the page at its end), and a scroll with no wheel or key
   before it (the scrollbar) is tried inside every window a clock leaves open.
53. **A rule the store owns re-derived by hand in a screen's count (the reads, U6 — R4-1 then R5-1).** Round 4 fixed one
   direction (the first save of sign-ins) and its mirror (that save's Undo) slipped. **Lesson:** a count over the record of
   changes reads the thing through the store's own reader before and after each command, and every "first save" scenario
   carries its Undo and Redo twins on a never-saved store.
54. **A browser test that waits for a sign with no time bound (the reads, U6 — R5-2).** It cannot fail when the sign arrives
   late by a fallback clock. **Lesson:** where the timing is the thing tested, the wait is bounded, and the test is shown
   failing with the measure forced wrong before it is believed.

*Lessons 55 to 62 come from G1's FULL check of the multi-squadron guard rail — the question card "Discard what you
typed?" (9 Dec 26; the findings are numbered in its evidence sheet, `docs/handpass/2026-12-09-msq-guard-g1/README.md`
§10).*

55. **A question card answered by one clean press only (G1's FULL check, 9 Dec 26 — findings 13, 14; caught by the
   walkers, not by a test).** A fast double tap on Discard pressed 149's "Quals" in the ☰ menu, which stood under the
   finger once the card had gone. Ctrl+Z, the browser's own undo, emptied the boxes behind the card while it stood. The
   unit tests' browser runs neither a double tap's timing nor the browser's undo of typing. Later rounds found the same
   keys taking typing away behind the Input window's own question and its four question sheets, wherever they open —
   over the window or over the page (findings 25, 34, 44). **Lesson:** every question card or sheet a person answers is
   walked in a real browser with a fast double tap on each answer — a picture after, and the walk asks what the second
   tap pressed — and with Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z while it stands, the boxes behind it read before and after.
   *(Met again 23 Dec 26, the input window's second walk, S40 and O-A2: two walkers sent by this lesson double-tapped the
   window's cards, the OIL question and the holiday's OIL list. "Keep editing" lit an OIL answer on another man's row. Only
   "Discard what you typed?" had been cured. The new cure then missed the list's ✕ and the grey around the question (the
   sixth read). **Added:** a cure for one card is tried the same day on every other, on each answer, the ✕ and the grey
   around it.)*
56. **A door reached by the keys while a pop-up covers the bar (G1's FULL check, 9 Dec 26 — finding 18; caught by the
   walkers).** With the schedule's Input pop-up open, a squadron picked by the keys, and Logout by the keys, brought the
   question card up behind the pop-up's backdrop, which covered its buttons. Only the keys reach those doors there, so
   only a walker using the keys met it. Filed, not fixed (`[G1-CARD-UNDER-POPUP-KEYS]`). **Lesson:** for every pop-up that covers the bar, the walk
   reaches each door behind it by the keys as well, and asks whether the card that comes stands in front of the pop-up
   and can be answered.
57. **A control that opens a form, pressed once only (G1's FULL check, 9 Dec 26 — findings 26, 30, 31, 39; the first
   caught by the second walk, not by the tests or the reads).** The Leave War day list's "Edit…", pressed again on the
   OIL award already open, folded the editor and dropped two typed boxes, nothing asked. "Edit…" on another award of
   the same day opened that award instead, the typing dropped the same way. Move and Delete on another line of the list
   lost it too. The walk could not press another award: no day in the demo held two. **Lesson:** every control that
   opens a form in place is pressed again with the form open and two boxes typed — on its own row, and on another row —
   and every other control on the same list (Move, Delete) is pressed the same way; the walk asks whether the typing is
   kept or asked about, and where the demo has no second row, the walk makes one (lesson 25).
58. **A press that waits on a question, the right to it taken meanwhile (G1's FULL check, 9 Dec 26 — findings 27, 28,
   35).** While "Discard what you typed?" or the Tracker's "Save them before switching to 149?" stood, another admin
   took his right away. Discard, or "Discard them", still dropped his typing or his chart edits, and only then was the
   press refused. Fix round 4's roll-call found one more door of the same shape that the reads had not named, the
   switch to the member view. **Lesson:** for every press that waits on a question, the scenario list holds a case
   where the right is taken away while the question stands and the question is then answered the way that loses work —
   nothing may close and nothing may be dropped; the roll-call lists every place that waits; and where two admins
   cannot be walked, a named test carries the case.
59. **A roll-call that listed by name the pieces of code that ask the question (G1's FULL check, 9 Dec 26 — findings
   37, 38).** Fix round 4's roll-call listed five of them, by name. The very next door, the day list's, was built on a
   sixth, and its presses judged nothing after the card: Discard dropped two typed boxes for a Move whose leave had been
   deleted meanwhile. **Lesson:** a roll-call lists what can lose work — every place that calls any piece of code that
   asks, found by a search (lesson 14), never a list of names — and each "has it" cell names what its check reads; a
   check that reads nothing fails.
60. **A thing kept while a window is up, kept after the window had gone (G1's FULL check, 9 Dec 26 — finding 46).** Fix
   round 5 kept the day list up beside the award editor. The day was then emptied by its own Deletes, so the list went
   and the day's own window opened. When one entry arrived on the day, the list jumped back over that window, and what
   he had typed there (Remarks, "till") was lost, nothing asked. **Lesson:** a thing kept while a window is up is let go when that
   window leaves the screen for any reason; the scenarios send the window away by a road other than its own Close — its
   subject emptied, deleted, moved — and then ask what comes back.
61. **A safeguard each press had to remember to ask for (G1's FULL check, 9 Dec 26 — findings 48, 50–52; it came back
   after fix round 6).** Fix round 6 made the page judge a bell press again after its card, but only for a press that
   asked for it, and only the input's line did. The reads then found the Plan line, the posting line, the access
   request, the Leave War line and the SANS reminder without it: on a Plan or posting line, with the man archived while
   the card stood, Discard dropped Help's report and opened Admin → Users for nothing. **Lesson:** a safeguard is built
   into the one place every press passes, and a test fails a press that arrives without it; when a fix gives one press
   a check, the roll-call lists every other press on the same road, each with its has it / must not, because….
62. **A press run again that looked afresh (G1's FULL check, 9 Dec 26 — finding 56; the reads of fix round 7).** Two
   access requests waited and he pressed the lit bell. The newest was answered while the card stood, and Discard then
   acted on the other, older request instead — Admin → Users opened and Help's report was gone, for a request he had
   not pressed. The bell's OIL tap ran the whole bell again the same way. The check of lesson 61 was already built into
   this press; run again after Discard, the press picked the newest request afresh. **Lesson:** when a press waits, ask
   what it was for — the thing, not the kind of thing — and judge that same thing again after the wait; every such
   scenario holds two of the kind, the one pressed going while the question stands, and asks that nothing is done to
   the other.
63. **A save's "yes", or a count, taken as proof of a change (round 15's fix rounds, 20–22 Dec 26; caught by the blind
   reads, not by a test).** The Inputs save refused his remark by answering false, and the drag window, which never read
   that answer, closed and lost it. The same posting pressed again answered true, and Auto-approve counted days that
   already held the bid with none to approve: both changed nothing, yet the typed words were saved. Every test had
   refused only the press's own last save step. **Lesson:** walk and test three shapes: the save inside another save
   refusing; a press repeated, which answers yes and changes nothing; a count with everything already there and nothing
   new possible. The code reads each answer and acts on a "no"; the check sets it beside what the screen says, the Undo
   steps and what is saved after a reload.
64. **A window followed its input by the rules of the kind it was saved as (the input window's redesign, 23 Dec 26; the fifth
   read's A).** The new table said of each part what Save would write for the kind the input HAD. "Goes to" is written only
   for an Other, so a course whose place an Undo had changed read as unchanged, and made an Other in the window it was
   filed where it had stood before. Every test that changed something behind the window did so under an input whose own kind
   had that box. **Lesson:** a change behind an open window is tried twice: with the kind as saved, and with the kind
   changed in the window, before it or after it, to one that has a box the saved kind has not.
65. **A test that held a lit answer covering part of its row (the holiday's OIL list; the second walk's S24, 23 Dec 26).** A holiday
   was shortened and put back under a lit Yes.
   The Yes stayed lit, the heading counted the row as still to answer, and Save wrote one day of the two, with no word.
   Two older tests held this as right. One read all three and accepted that they disagreed; the other read only what was
   saved. **Lesson:** where a pick stands on something that can shrink and grow, take part away and give it back while the
   pick stands. What is lit, what the heading counts and what Save writes must agree; a test that expects them to differ is
   itself the fault.
66. **A button still waiting for its second tap when the squadron changed (the full check of pull request 826, 27 Dec 26;
   reader 6, A1).** "Move…" was pressed on one squadron's holiday, the other squadron picked, a day tapped: the other
   squadron's own holiday moved, saved, with no question. The scenarios picked a squadron over open windows and typed boxes,
   and with only one button half used, "Clear edit history…" (33), because it had failed before. **Lesson:** each control that
   waits for a second press is left waiting while the squadron, the page, the period and the member view change; the
   roll-call finds every such control by a search (lesson 59). The next press must change nothing it was not started for.
67. **A right taken away came back by Undo, because the man had changed in between (the same check; reader 4, A2).** Plan was
   taken, the man archived, then one Undo pressed: he held Plan again once restored. The scenarios archived a man after a
   right was given, never after one was taken. **Lesson:** an Undo that gives something back to a person is tried after he is
   archived, suspended or posted overseas, and what he may do is looked at after he is restored too.
68. **A note that named two things by one name (the same check; reader 1, A4).** Two places were both called "Home base", so
   the note said a move was "Already undone" while it stood. The demo has one place, and no scenario made two alike.
   **Lesson:** wherever the app lets two things share a name, the walk makes two; what the sentence says happened is held
   against what is saved, and the words tell the two apart.
69. **A figure read only on its full page (the same check; reader 2, A5).** The Leave War's Approvals bar counted from the other
   squadron's last visit after a pick, and missed "1 new"; the page itself was right. **Lesson:** a figure shown in more than one
   place is read in each after a pick, with something new waiting on one squadron only, the bar over the grid too, and
   compared with the page opened fresh.

## 8. Making the checks FIND rather than CONFIRM

Open the Test row of `.claude/skills/SUPERPOWERS-VENDORED.md` change 10 before writing tests.
Verify inclusion in the pipeline type check. Name any file it skips.

- Isolate a slow new case first. Assert each setup response and resulting state. After replacement fetch by id
  again. For first entry into blank fields verify every saved companion value through every writer.
  For a visual claim drive the real parent through its event and redraw.
- Replay a helper's proof in a separate clean copy, holding tests fixed and varying only the repair.
  Verify each intended assertion fails then passes. Missing code and setup errors prove nothing.
- Before relaxing a check list all its refusals. Test each surviving one beside the new allowance and
  name the nearest misuse in the fix brief. Trace shared guards through callers and seed readers.
  Distinguish changed expectations from incidental fixtures. Never edit files under a running check.
- For ordering claims exhaust small permutations and their reversals. For generated cases assert input
  diversity, bounds and path visits. Compare old and new against independent
  expectations, counting fixes and new failures separately. Try a large input too.
- When tests are the deliverable, size the plan for at least two read-and-fix rounds and state before the
  first read what is fixed, what is filed and what falls back to the safe state. Have readers run the breaks (§4).

1. **Tests loop over the roll-call, never over one fixture.** A test of a mark walks every KIND of
   seat and asserts each by name. Where an invariant must hold for every output of one central function, attach
   it to the function instead of to new fixtures: a checker the global test set-up installs on a hook that does
   nothing in production, so every existing test's own input is checked the moment it is built — with one test
   that feeds the checker a broken example.
2. **The fixture is the everything day.** A test that sets up a duty desk and a ground row tests a
   duty desk and a ground row.
3. **Fixtures write the way the app writes.** A test that replaces an object where the app changes
   it in place is testing a different program — that is how a published day rewriting itself passed
   5,326 tests. Sign through the real signing path; mark through the real gesture; publish through
   the real publish. A test that cannot is RENAMED to say what it actually proves.
4. **Red first, and the break test.** Before a fix goes in, a test must fail on the bug. And for
   every surface the roll-call marks as wired, break that wire once on purpose and watch a named
   test go red. If nothing goes red, **that surface has no test, by proof** — write one before
   continuing. Two or three minutes per surface. The runners are `scripts/handpass/breaks.mjs` (unit tests) and
   `scripts/handpass/breaks-browser.mjs` (what only a browser can see): a job writes a LIST for them, never
   another copy of the loop; a unit list naming several test files runs on GitHub's machines (D4430), split across several
   (`breaks.yml` — how to start and read it: `docs/walk-scripts.md` §Break tests). And before writing the missing test, rule out the other readings of a break that
   stayed green — it never met a test able to see it, the wire is invisible to that test world, or the line
   decides nothing (`docs/walk-scripts.md` §Break tests). **A test builds its own precondition and asserts it:** a skip
   when the precondition did not happen reads green and proves nothing on that run — it is a finding; and the break
   turns the test red at the assertion that matters, not at the set-up (9 Nov 26: a test that "hoped" its box landed
   low on the screen skipped whenever the demo data moved it; 17 Nov 26: two browser tests kept their check inside
   "if the row is found", no row was ever found, and they stayed green on every machine).
5. **Astra and a fresh Opus design the scenarios, neither the builder (D4345).** The builder's tests encode the builder's picture of
   the feature and share its blind spots.
6. **Reviewers are handed the roll-call and asked for absences**, not only for errors — and, of the tests, for every
   condition or early return around an assertion (point 4).
7. **A ruling's "left as it is today" half is a requirement too** (23 Sep 26). Before building the changed half,
   pin the unchanged half with a test against today's behaviour, so the new half cannot absorb it. (Last Flown
   worked out from the flights marked done would have overwritten a day typed by hand the moment any OLDER
   flight was marked — the ruling had kept that half as it was.)
8. **A new writer is tested on what it SAVED, and a new kind of record on its whole life** (27 Sep – 12 Oct 26).
   At least one test of every new writer — a command, a pass, a door — reads the stored copy, not the live model
   (seventeen tests of a delete all read memory; the delete was never saved). A new kind of record gets one round
   trip first — make it, undo it, redo it, reload it — because each registration list it was left out of fails a
   different leg. And a new optional stored field gets one seeded record that carries it, or the structural tests
   that walk real records never meet it.
9. **A test the register of held rules names is the only place its rule is still stated** (his D3306, D3307,
   5 Dec 26). A built rule leaves its rulings page once tests are proved to hold every claim it makes; the line is
   kept whole in `docs/held-by-tests.md`, each claim beside its test file, test title and assertion. Before a change
   removes, renames, skips or loosens a test or one of its assertions, search the register for that file. If the
   register names it, the same change does one of two things. **It supplies proved cover:** the new assertion passes
   on the app as it is, and fails — at that assertion, not by a crash or a neighbouring one — when the app is changed
   so that the one claim is false (a number or an exact word broken both ways), the break written down, and the
   register's row brought up to date (file, title, assertion, the commit proved on). **Or it puts the rule's line
   back on its rulings page:** the line returns whole from the register, its entry is marked as stated on the page
   again, and each ruling number that line cites leaves the page's "Built, held by tests" line, unless it stood
   there before the line left.
   The document check is a tripwire only — it fails on a title gone, skipped, inverted or conditional, and the
   register's introduction lists what it does not see; a weakened assertion is one, so this step is the guard.

---

## 9. The evidence, and the owner's sixty-second check

One file per build, mostly tables, plus a folder of pictures, written DURING the walk:
`docs/handpass/<date>-<feature>.md`, pictures in the chat's folder on D, `D:/raptor-work/<chat>/walks/<date>-<feature>/`,
never in the project (his D3391): kept there until two weeks after the job is merged live; the few that decided
something — a fault, a fix's proof, what he approved — and one picture of the everything-day per walk copied to
`docs/handpass/kept/<date>-<feature>/`, which the sheet links (`docs/walk-scripts.md` §5). Lay down every section
below as an empty heading when the sheet is created, with the roll-call table drawn — one row per surface — so a
row nobody walked shows as a blank during the walk, not at the close. Before the sheet goes to a reader, every
test or file that a "proved by" cell names is checked to exist: a plan's "proved by" is a promise, the sheet's
must be a fact.

It holds: the eight answers and the tier · the roll-call table · **the five sizing lines (§7.0)** · the
orders walked, with what the screen said and what the money said · **the cases carried by a test, each
with its test and what that test proves** · the pictures · the break tests · errors seen · **what was NOT
walked and why** · the gate counts so far (the last full check's go in the report, D4701) · what the walk found and each disposition.

Before signing off, tally passes, failures and notes from raw results. Account for every failed line and
match row ids to what showed, worked and was painted, with scenarios and pictures. Use the Finish row of
`.claude/skills/SUPERPOWERS-VENDORED.md` change 10.

**The closing report must carry both lines. D4301 requires the `Not checked:` line.**

`Walk: docs/handpass/<file> · <n> pictures · <k> surfaces · <m> orders · MISSING: <fixed/ruled/filed>`

or, in those words, `Walk: NOT DONE — <reason>`. A WALK or FULL change with no Walk line **cannot**
be reported as ready for "merge live". Silence is not an option the format allows. The `Walk:` line
counts only the surfaces and orders actually walked; results carried by a test are listed apart (§7.0).

`Not checked:` Say plainly what a person could meet that was not tested or looked at, and why.
If nothing is left, say so and name what was covered. Keep every claim in the report within
what was checked (the agent's reading, D4301).

`Guide:` On a change people see, at any size of check, name the routes added to or corrected in
`docs/find-your-way.md`, or say why none was needed (the agent's reading, D4634).

**And the program's own print (D4643).** Just before a closing report on a job goes, run
`node raptor-port/scripts/report.mjs <pull request>...`: what GitHub and git prove of its jobs, live or not, GitHub's
checks, the plan's clearance, what is unsaved on this PC. Name every pull request the report speaks of, none where there
is none, and add `--test "<words of its title>"` for each test it says was written. Paste the print into the report
unchanged, each line on a line of its own, never in a code box, under the report's own lines and above what he does next,
and put right whatever it contradicts. What it cannot prove reads NOT CHECKED, and stays so. It reads no walk, time, count
or check run on his PC: those are your own word. A message with both lines above that speaks of GitHub, a pull request, a
merge or of being live comes back to you once where it has no print, or one altered or over 15 minutes old
(`.claude/hooks/report-printed.mjs`); a chat without hooks runs it by hand.

**And two lines about the documents, copied from the output of `npm run docsize`, never retyped**
([DOCS-GUARD], Fable F3/F8, 23 Sep 26). The first says whether every filed record survived the
change, measured line by line against the base — a heading count cannot see a body that was cut or
doubled. The second says whether the files are within their line budgets:

`Docs: OUTSTANDING <n> items (+<a> −<b>, −<b> all in ARCHIVE) · DECISIONS D<x>–D<y> · homes OK`
`docsize: OK` — or `docsize: OVER by <n>, deferred (D29)` on a change that touches `raptor-port/src`.

The second value is LEGAL: a code change is never the place to trim the docs (D29 rule 3), so being
over budget there is reported and left for its own docs-only pass. On a docs-only change, over
budget is a failure — that change IS the trim pass.

**The owner checks five things, in a minute:**

1. Is there a sheet, linked from the report? No sheet, no walk.
2. Open the pictures the sheet links. Can he see the everything-day — a flying line, an SC shift, a desk, a sim, a
   ground row, a Common Programme row, an input, an ALL AVAIL, a man with a warning? Its one kept picture is there
   for this (his D3391); pictures of one kind of row mean it was not walked.
3. Does every roll-call row have a mark in every column, and every MISSING a disposition?
4. Does every order on the list — both directions, and the after-publish ones — have a result, with the
   walked ones and the ones carried by a test told apart?
5. Is there one red break test per wired surface?

Any no, and the answer to "merge live" is no.

## 9a. The scorecard (his D1409, 27 Oct 26)

Every two weeks the agent puts one page to him: the faults he found after a change went live, the changes undone or
redone within two weeks, and the merges in those two weeks — each beside the two weeks before. Speed counts only while
the first two hold. The first scorecard is the baseline,
taken before [REVIEW-LAYERS] changes how work merges.
**Made by** `node raptor-port/scripts/scorecard.mjs --end <date> --list` (how each number is counted: its header); **the
scorecards:** 1, the baseline — `docs/superpowers/plans/2026-10-31-scorecard-1.md`; each later one a page beside it.

---

## 10. The anti-patterns, by name

Use these names in reviews and reports.

1. **The read called a test** — a "bug test" with no picture and no table; reviewers told not to run
   anything, and their report presented as the check. *(This is the one that was actually fallen
   into.)*
2. **Testing where it works** — every assertion against the one kind of row that already worked.
3. **The warning aimed at the future** — "a NEW X that forgets Y…".
4. **The comment that vouches** — "this reaches every surface", with no test named.
5. **The one-way street** — one order, one starting state.
6. **Walking the rules, not the rooms** — one pass per ruling instead of one mark per surface.
7. **The convenient day** — a fixture with a duty desk and a ground row and nothing else.
8. **Green means done** — "5,341 tests pass" offered as the reason it works.
9. **Reading for wrong, never for missing.**
10. **The self-designed scenario** — the builder wrote its own list.
11. **The fixture that replaces where the app mutates.**
12. **Deferred as rare** — closed as narrow with no scenario.
13. **The pass with no picture** — "hand-tested at both widths", nothing attached.
14. **Teaching the test to look away** — relaxing an assertion so a change can pass.
15. **Review pile-on** — commissioning more static reviewers instead of doing the missing runtime
    check.
16. **Screenshot-as-gesture** — a still image used to claim a control can be operated.
17. **Stale-bundle proof** — inspecting an old preview rather than the exact revision.
18. **Blank-cell approval** — the check marked passed while part of the matrix is blank or vaguely
    "not applicable".
19. **Owner-as-QA** — handing him an unverified build and relying on him to find the defects.
20. **The demo-data defect** *(owner, D56, 23 Sep 26)* — a check, a reviewer or a fix spent on harm
    that exists only in data already stored, when the code is already right going forward. The data
    is cleared before the database step; the harm has an end date. Recognise it by the fix being a
    migration, a back-compat path, or a sentence explaining a record an older build wrote. **Not**
    to be confused with "pre-existing", which is about the defect's age and says nothing about
    whether new data still gets hurt (see §2b).
21. **The picture taken, not looked at** *(his find, 28 Sep 26 — `[ONE-DOOR]`)* — the walk saved the
    picture that showed the defect, and its step asserted only that a class was switched on. A mark,
    an outline or a highlight is asserted as PAINTED (a computed style on each element it must cover —
    a pinned column paints its own background over a row's outline), and every picture a step saves
    is opened before the step counts as looked at. A mark with more than one colour is asserted per man as
    PAINTED — its computed colour against that man's own item — never only that the mark is on *(his find,
    11 Oct 26: an open issues list lit every man it named in the day's worst colour)*.
22. **The walk by habit** *(owner, D607, 7 Oct 26)* — the same number of walkers and scenarios whatever the
    change: five walkers on a rule inside one calculation, 2.24 million tokens, no fault found in the rule
    (`[OIL-WORK-START]`, 6–7 Oct 26). The sizing step (§7.0) is the answer.
23. **The walk sized to nothing** *(D607, D608)* — the sizing step used to skip the walk on a change that had a
    surface to find, or a test of the arithmetic named as proof that a button works. "The tests cover it" is how
    three unwired screens went out on 21 Sep 26.

---

## 11. Where the owner fits

He knows what the app is FOR. He reads a Saturday and knows the flying crews earn; he expects to
tap a puck and have it respond. **He tests expectations where every other check tests
implementations** — and no check indexed by what EXISTS can notice the absence of something that
should.

- He looks **last**, for five minutes, on a day that is already built, pictures first.
- He gets a **"look here" card** of three to five lines written as expectations in the app's own
  words — never a list of cases to work through.
- He answers the product questions the walk raises, and nothing else. "Leave it" is an answer and is
  recorded with its date, so it is never re-fixed later as a bug.
- **A change to the LOOK or LAYOUT of a surface he uses daily is shown to him before it is built** — the whole
  screen, before and after — whoever filed it, and even when it reached the list as a defect (27 Sep 26: one was
  built, walked, read and gated, and he chose the old look on sight). The look card then carries only questions
  about behaviour. The method: `.claude/skills/brainstorming/mockups-on-the-real-app.md`.
- He never picks the tier, reads code, or runs a gate.
- **Every defect he finds costs the method a line.** A find of his is, by definition, something every
  check missed — so it is a method failure before it is a bug, and it adds a roll-call row, an order
  line, a kind to the everything-day, or an anti-pattern above, in the same change as the fix. That
  is how the method improves instead of the owner getting tired.

---

## 12. Before calling a change bug-checked — the non-substitution checklist

No other check may be substituted for an unticked box.

- [ ] The eight questions answered and the tier chosen, in writing.
- [ ] Applicable rulings listed; any clash flagged and resolved.
- [ ] `npm run readings` shows no reading "not asked" on what this change builds or words — each already put to him
  (`DECISIONS.md`, "A reading").
- [ ] Roll-call complete — surfaces, doors, downstream results, roles, overlays, orders. No blanks.
- [ ] The exact production build was driven, at both widths.
- [ ] The fixture was created through the app's own controls.
- [ ] Every required surface was both SEEN and OPERATED.
- [ ] The walk was sized in writing before it started (§7.0); every required surface and door was seen and
      operated; every required order has a result — walked, or carried by a test §7.0 allows — including after
      publishing.
- [ ] The real downstream result was observed — the money, not just the screen.
- [ ] Tests use production routes, or are renamed to say what they actually prove.
- [ ] One red break test per wired surface.
- [ ] The five gates pass.
- [ ] Required model reads done, reconciled, and every finding dispositioned against `main`.
- [ ] The sheet exists with its pictures, and names what was NOT walked.
- [ ] The owner's look done, or explicitly waived.

---

## 13. If only one step could be kept

**The walk of the everything-day, driven by the roll-call, with pictures.** Both models chose this
independently. It is the only check that sees ABSENCE, which is the class that beat everything
else; it is the only one the owner can verify happened without reading anything; and on this
project's own record it has found the most per hour.

Said plainly: losing the two-model code read on a money change would be a **real** loss, not a free
one — it found five money defects here that driving would not have surfaced. The two are
complementary and neither substitutes for the other. That is the whole point of this document.
