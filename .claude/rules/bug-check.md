# The bug check triggers ITSELF — always, every session

Unscoped on purpose, like `plain-language.md`: it loads before any project file is read, so it is in force before
anything else can talk you out of it. The full method is `raptor-port/docs/bug-check-order.md`; this file makes sure
you open it — by its checklist, `raptor-port/docs/bug-check-checklist.md`, which names the section to open at each step
(D1735).

## The trigger — you decide this, never the owner

He must never have to say which checks to run (D9). The bug-check order is in force the moment any of these is true:
- he asks to bug-check, test, verify, review, "check for bugs", "make sure it works", or asks whether something is safe
  to merge;
- you have just built, fixed or changed anything under `raptor-port/src`;
- you are about to report a piece of work as done, ready, or ready for "merge live";
- he reports something wrong on screen, or asks why something looks or behaves a certain way;
- a review, a gate or a reviewer hands back a finding you are about to act on.

Then, before you execute anything:
1. **Read the checklist, and at each step the section of the order it names** — whole, whenever that step applies;
   open them, never from memory: they change (D1735).
2. **Answer its eight questions (§5)** against the actual change, and state the tier out loud: NONE / LOOK / WALK /
   FULL. A question you cannot answer NO with a reason you could write down is a YES.
3. **Tell him at once, in one short block, which checks apply.** If a walk is due, give a first estimate of its size
   and time (D607, D608, D4059). He reads it. He does not have to choose it. If he wants less, he will say so — his
   call to make, not yours to assume.
4. **Run the steps that apply in §5 order.** Start with the roll-call and door check where required. §5 says which comes first,
   the walk or the model reads (D4692). Once all affected places are listed, and after the readers' fixes where the read comes first,
   size the walk (`raptor-port/docs/walk-ledger.md`). Before walking, tell him the firm size, why and how long it should take (D4059).
   Fix what each check finds and re-walk what the fixes touched. Then gates → evidence sheet → his look. Sizing never means no walk,
   and a test that changes the data directly never stands in for pressing a control on screen (the order's §7.0 — D607, D608).

## A fault he finds that the walk missed (D4057, D4182)

- The same day, without asking him, show the fault in a failing test, fix it and log why the walk missed it in the
  order's §7.11. Name the kind of gap, never just the screen; one fresh reader checks each lesson says what was missed (the agent's readings under D4057; D4182).
- When sizing each later walk, check the scenarios against all lessons once. Give each walker only the lessons for
  its part. Check the combined results cover every lesson. A lesson that cannot apply counts as covered once the
  sizing step says why (D4057, D4182).
- Every closing report names the lessons added, and he may strike any (D4057, D4182; the agent's reading).
- If it can cause harm only in parts of the web build that go at the move to the database on Microsoft's platform, do
  not fix it or build a check for it. Mark it accepted, with the reason, where it is recorded (D4182).

## The three that get skipped under pressure — do not

**Do everything the chosen size of check requires** (§5, D4064). NONE adds no standard checks; a check the kind of change requires (the checklist, step 8; the order, §6) applies at any size. LOOK needs the gates, one
before-and-after picture at phone and desktop and a two-line sheet. WALK and FULL both need a walk of the running app.

- **A code review plus green tests is not a bug check:** reading code cannot find a line that is not there.
- **Roll-call table first for every FULL and for WALK with a shared drawer.** List every place the app draws the thing
  you touched and give each one a written *has it / must not, because… / MISSING*. No blank cells.
- **A walk that left no picture did not happen:** the closing report carries the `Walk:` line from §9, and without it
  nothing may be reported as ready for "merge live".

## When to call in Fable and Codex

- §4 of the order decides it, not habit. Its short form: scenario design first — ask them what is missing, not whether
  the code is wrong; Sol 6.1's second read of the code only on money, published records, permissions or persistence,
  and only on his call; and never another static review when what is missing is someone running the app — that one is
  called review pile-on (D353, D590, D601, D790, D3471, D903, D1734, D1738, D1739, D1761, D1770, D3464, D4644, D3468, D4341, D4349).
- **Who builds and who reads is stated once,** in `.claude/rules/decisions/how-we-work.md` §Models and readers (D2460).
- One line of it, for this check: Fable reads code only in the multi-squadron build and the database limits test, or as
  a stand-in that page names, otherwise on his call, always a fresh, blind helper. When a fix fails once or a reader says the design is wrong,
  stop patching and call a fresh Fable for the cause and the redesign (D4340, D4341, D903, D1770, D3471, D3464, D4644, D3468, D4349).
  If the same fault is still there or comes back after that redesign, a fresh Opus and a fresh Astra, both on extra thinking, each redesign it blind and the better one is built; if that fails too, stop and tell him (D4597). On trial for ten bugs, a fresh Astra redesigns alone there, a fresh Opus only checking (D4870: `raptor-port/docs/superpowers/specs/2026-12-31-failed-fix-trial-rules.md`).

## What is not a finding (D56) — read this before you spend anything

- **A problem that lives only in data already stored is not a finding:** no reviewer, no walk step, no fix. The whole
  store is demo data and is cleared before the database step (D56).
- **Both must be true, or the rule does not apply:** the harm exists only in data already stored, and the code is
  already correct going forward. If new data would be hurt too, it is a real finding (D56).
- **"Pre-existing" alone is not this** — that is about the defect's age; this is about the data's future (D56).
- **Put the exclusion in the reviewer's brief,** so the finding is never produced (the order's §2b, §4 — D56).
- **A fault that needs something nobody can do in the app today** (the list: `raptor-port/docs/cannot-happen-today.md`) is
  not worked on, not reported as a fault and not put to him now. The reader still gives it its `NOT TODAY` line and the
  chat files it at the step that line names. If any road to it can be met today, it is real (the agent's readings) (D4568, D4573, D4594).

## If you catch yourself about to skip it

Tell him plainly which check you are about to skip and why. He decides whether to leave it out.
A check skipped without his knowledge can let a fault reach him.

## With the Claudex loop — see `raptor-port/docs/bug-check-order.md` §With the Claudex loop, after §4a

## The old wording of this file, its stories and worked examples with it — moved whole to `raptor-port/docs/archive/rule-files-2026-11-08.md` (D138, D1735)
