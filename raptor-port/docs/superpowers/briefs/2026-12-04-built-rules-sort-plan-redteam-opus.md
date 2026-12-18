(A fresh Opus reader read an exported copy of commit b124bfaeb, 4 Dec 26, blind to the other reader. Its report, whole:)

# Red team — "The built rules sorted against their tests" (plan of 4 Dec 26)

Reader: a fresh, blind Opus. Read: the plan; the measure; both pilot reports; the full rows of D3306, D1944, D1941 (and
D29); the heads, built sections and "Built, held by tests" lines of `scheduler.md` and `leave-war.md`, and the war's
"From other areas"; `docsize-rulings.mjs` (TRIAL_MARK, BUILT_LINE, pageDebts) and `docsize.mjs` (the ceilings head,
PAGE_LIMITS, `ceilingMovedWithCode`); the rules-diet plan's "held whole" passages; `how-we-work.md` §Records and §Models
and readers; `how-we-work-when-needed.md` §The rules diet. Ran read-only greps for which rulings tests name.

Verdict: the direction is sound, but the plan has two ways to lose a rule (F1, F2) and one clash with a hard rule and
with the document check (F3). Those three should be fixed before it goes to him.

---

## Findings, most serious first

### F1 — The "Built, held by tests" line is per ruling. The sorting is per line. Moving a line can mark a ruling "held whole" when it is not.

**Plan's words:** §3 step 5, "The number joins the 'Built, held by tests' line; the statement leaves the built section."

**Concrete case.** Of the pilot's three lines held whole, Insights bullet 14 cites only D530. D530 is also cited on four
lines that stay: bullets 1, 11, 12 and 15. Claims there are NOT HELD (1.2, 1.7, 11.2, 11.4, 15.3). Step 5 puts D530 on the
Built line, and the line's own heading then says D530 is "named by a test that holds it whole". That is false. It has
happened before: **D598 is on the scheduler's Built line today**, and the pilot shows it is cited on five lines that stay,
with claims 10.4 to 10.9 and 11.4 not held. Later chats read the Built line as "done". A chat that gets to bullet 11 or
15, or a reader checking a remainder, sees D530 or D598 already listed and treats their claims as held. At that point a
claim is held by neither the page nor a test.

**Second case, the gate.** Bullet 6 cites D514, D520 and D521, and **no test names any of them** (pilot; my grep agrees:
zero test files). Step 5 adds those numbers to the Built line. The document check then fails each one as `untested`
(`pageDebts`, `why: 'untested'`). Stage 1 is "writing no test", so it cannot fix that. Each of the three is still stated
on another line (D514 on line 200; D520 and D521 on bullets 1, 2 and 9), so no number needed to move at all.

**Why.** D1944 and D1941 use "held whole" about a **ruling**, and the gate counts per number. The plan proves claims per
**line**. A ruling is often spread over several lines.

**Fix (new text for step 5):** "A line whose every claim is proved held leaves the page. Each of its numbers joins the
Built line only if (a) no line that stays, on any page, still states it, and (b) a test names it, with the naming
assertion being one that the break in §2 proved. A number still stated elsewhere stays off the Built line until its
last line leaves. Stage 1 also re-proves every number already on both Built lines (D598 is one known not held whole);
any number that fails goes back on its page from its full row."

### F2 — Once a line leaves, nothing stops its holding test being weakened or deleted later. The moved text and its claim-to-test map are kept nowhere.

**Plan's words:** §2, "breaking that claim in the app makes a named test fail" and "The test names the ruling's number,
as the document check already requires"; §3 step 5, "the statement leaves the built section".

**Concrete case.** Bullet 13 (D525) leaves, held by `mission-role-persist.test.ts`, `mission-roles.test.ts` and
`mission-role.test.ts`. A later multi-squadron batch reshapes role saving and rewrites the persist test so it no longer
reloads. That is a reasonable change to a test whose title does not say it carries one of his rules. Two other test files
still contain "D525", so the document check stays green (`namedByTest` only asks whether any test file names the number
as a word). The rule "remembered across a reload" is now on no page and in no test. The full row has his words, but
nobody reads it while building, which is the lapse D29(2) and `record-decisions.md` exist to stop. The builder who changed
the test never saw a page line warning them, because the line had left.

Also: "the statement leaves" does not say where the text goes. The page line is the agent's combined, current wording,
not his words. `doc-structure.md` says what is no longer needed is "moved whole, never deleted", and AGENTS.md says
"Never delete data or history".

**Fix (new text for step 5):** "The leaving line is moved whole, by `backlog-archive.mjs --move`, to a register of held
rules (a tier-3 file under `raptor-port/docs/`, searched, never loaded). Each entry gives the line, then each claim with
the test file, the test title, the assertion, and the break that made it fail. Each holding assertion carries the ruling
number in its message, e.g. `'D525: his rule — remembered across a reload'`, so anyone changing it sees whose rule it is.
A small check added to the document check fails if a test title named in the register no longer exists." Without this,
"held by tests" lasts only until the next refactor.

### F3 — "Tests and the line moves in the same change", plus "the size limit lowered in the same change", breaks D29 and fails the document check.

**Plan's words:** §3 step 4, "Write the missing tests"; step 5, "The page's size limit is lowered to its new size in the
same change (a ratchet)"; step 7, "one pull request a batch".

**Concrete case.** A Stage 2 Insights batch adds `src/ui/insights-mix.test.tsx` cases (under `raptor-port/src`), moves
lines off `scheduler.md`, and lowers rows 369 and 485 of `docsize.mjs`.
- AGENTS.md's hard limit: "A change inside `raptor-port/src` never trims a document" (D29, rule 3). The unit tests live
  in `raptor-port/src`.
- `ceilingMovedWithCode` fails any commit that changes a ceiling row and touches `raptor-port/src/` ("A ceiling constant
  may change only in a commit that touches no raptor-port/src file").
- The "ratchet" is the clause `docsize.mjs` records as **withdrawn**: "CEILINGS CARRY HEADROOM ON PURPOSE. The old rule
  here was a ratchet that lowered a ceiling to the file's new size after every trim — zero headroom ... WITHDRAWN (D29
  as corrected)."

With zero headroom, every parallel chat that adds a line (chats 262, 276, 277, the multi-squadron batch), and every
stale line that step 2 corrects into a longer one, trips the hard limit. Each then needs a raise naming his ruling, and
two branches raising the same row in `docsize.mjs` conflict, as the very long history comments on rows 369 and 485 show.
The Leave War page sits at 109,503 against 121,825. Lowering it to its new size takes away about 12 KB of room that
other chats are using today.

**Fix:** "Each batch is two pull requests. First, the tests only (code, its own checks); this one merges first. Second,
the line moves only (notes), cut from `main` after the first merges, with the break proofs re-run on that tree. The size
limit is not ratcheted. It is lowered only once per page, at the end of a stage, with headroom left (D29 as corrected),
in a commit that touches no `src`. Both the ceiling row and the PAGE_LIMITS row are changed together." Name the two rows
in the plan.

### F4 — §2's break test can say "held" when it isn't. The plan does not say how a break is chosen or what counts as the right failure.

**Plan's words:** §2.1, "the app is changed on purpose in a scratch copy so the claim is false, the named test is run and
must fail"; §3 step 3, "browser tests under the checks lock, in one run a batch".

**Concrete cases.**
- **The break chosen is not the claim.** Board bullet 13, "exactly ONE spare seat". A break that gives zero spares fails
  `simspare.test.tsx` (`> 0`) and gets recorded as held. A break that gives two spares passes, and two is what the app
  does today. A numeric, exact or "only" claim needs a break on each side.
- **Broken the wrong way.** The glow claims are held by CSS-reading tests. A break that edits the stylesheet fails them.
  A glow drawn as an inline style passes (the pilot's own caveat). Which break is used decides the verdict.
- **The test fails for another reason.** A test with ten assertions fails at an earlier one, or a CSS-reading test fails
  because the file no longer parses. "The named test fails" is not "the named assertion fails".
- **"In one run a batch."** Several breaks applied together in one browser run hide each other: test X goes red because
  of break B, and break A is recorded as caught. One break per run is needed. Each browser break also needs its own build
  of the app (memory: one Playwright file rebuilds `dist`) and a free test port that no other chat's preview holds.

**Fix (new text for §2.1):** "One break at a time, its own run. For each claim the sorter writes the break, and the host
applies it. Numbers and exact words are broken both ways, and 'only' or 'never' claims by adding the forbidden case. A
claim counts as held only if the failure output shows the named assertion (its message or line) failing. A different
red does not count. The break's diff and the failing output go into a break log that the step 6 readers receive. The
scratch copy is an export with no git, its own `dist` and its own port, so nothing can be committed, stashed (the stash
stack is shared) or served from it."

### F5 — The step 6 readers are asked to judge "does the test fail" by reading. The rules diet found that judgement wrong about half the time.

**Plan's words:** §3 step 6, "for every line that left, does the named set of tests fail on each claim".

**Case.** Astra and a fresh Opus are read-only. Without the break log they repeat the static guess that the rules-diet
trials found wrong on 25 of 56 numbers in one trial and 19 of about 39 in another (rules-diet plan, step 5b). And
"reading code cannot find a line that is not there" (`bug-check.md`).

**Fix:** "The readers get each leaving line, its claims, the break log (diff and failing output), and the new tests.
They judge (a) whether each break really falsifies its claim, (b) whether a break is missing for some part of the claim,
and (c) whether each new test asserts the claim or something next to it, such as 'contains Blue' matching the colour key.
They do not judge whether a test 'would' fail."

### F6 — Lines go stale between sorting and moving, and the plan has no re-check.

**Plan's words:** §4, "Stage 1 — sort everything ... Stage 2 — write the tests, batch by batch"; §3 "Beside the other
chats ... leaves those lines for later".

**Case.** Stage 1 sorts the Insights sub-section on day 1. The multi-squadron batch brings in a per-squadron Logic
change and rewrites `insights-mix.test.tsx` (it brings `main` in every day or two, D3003). Stage 2 starts weeks later
from Stage 1's missing-case list and HELD verdicts. Both are now stale: a claim held on day 1 may be unheld, and a test
named as holding may have been changed. The same thing can happen inside one batch, between step 3's proof and step
7's merge, if `main` moves.

**Fix:** "Before each batch's notes pull request merges, the host re-runs the breaks on the merge tree for every holding
test file or app file that changed since the proof (`git diff <proof-commit>..HEAD -- <files>`). A Stage 2 batch starts
by re-sorting its lines against `main` (only what changed)."

### F7 — "Skip the lines an open pull request also changes" misses most of what other branches do to these rules.

**Plan's words:** §3, "the host lists the lines of that sub-section any open pull request also changes (the batch's,
chats 262, 276, 277) and leaves those lines for later".

**Cases.**
- A branch with no pull request yet (memory: "Rulings on open branches") records a new ruling narrowing D529. Its line
  elsewhere has to carry the change mark, but the D529 line here has already left. The narrowing branch's chat finds no
  line to rewrite (D3244).
- An open branch edits a **holding test file**, not a page line: the multi-squadron batch changing
  `mission-roles.test.ts`. The plan's check sees no page overlap.
- Every batch edits the one Built line, which is a single very long line on each page. Any other branch that marks a
  ruling built edits the same line, so a text conflict is certain, not "rarely". The gate catches a number dropped in a
  hand merge only if its line has also gone.

**Fix:** "Before a batch: list every remote branch, not only pull requests, that changes (a) this sub-section's lines,
(b) any holding test file or the app files its breaks touch, or (c) a ruling that cites a leaving line's numbers with a
change verb. Leave those lines. Tell the owning chats which Built-line numbers this batch adds, and resolve a Built-line
conflict as the union of both sides, checked by the gate."

### F8 — Other pages rely on scheduler lines that may leave.

**Plan's words:** missing. Step 1 does not ask who else points at a line.

**Case.** The Leave War page's "From other areas" points to scheduler rulings, saying "each stated on its own area's
file": D641, D642, D644, D645 (the war's windows and the Event sheet), D796, D797, D916, D901, D1012, D1020 (the date
calendar), and D1048, D1081, D1412, D263. D1949 and D1973 tell a Leave War job to open the scheduler page "before
changing what the scheduler's lines above govern". If the scheduler's "Leave War's rows and the Event sheet" sub-section
leaves for the Built line, that instruction leads to a bare number. D1020 was already found not held whole in an
earlier trial.

**Fix:** step 1 adds "for each line, every pointer on another page that names its numbers". A line that is pointed to
leaves only once the pointer is updated (to the register from F2) in the same notes change.

### F9 — The estimate is given as single numbers. The sample cannot support that, and Stage 1's "about a day" is not credible.

**Plan's words:** §1, "Lines that can leave with no new test (about 9%)"; "about 570 cases"; §4, "Stage 1 ... (about a
day)".

**Why.**
- 3 of 32 lines is a sample of two sub-sections the planner chose. The 95% range for 3 in 32 is about 2% to 25%.
- The helper judged a line "held" generously in 1 of 4 cases.
- Many board "HELD" verdicts are CSS-file reads. Under F4's stricter break they may turn into NOT HELD.
- Eight disagreements in 32 lines means about a quarter of lines cannot leave until a fault fix or his answer. That
  takes the "third of the page once every test is written" down too.
- Stage 1 has a lot in it: about 21 sorting helpers; about 85 disagreements, each reproduced in the running app, some
  going to him; break proofs; 22 pull requests, each with two blind reads (44 reads) and a "merge live". That is several
  days, not one. It is also more reading than option B, which he turned down as too costly for about 1%, and Stage 1's
  cut is about 4%.

**Fix:** give ranges, about 2% to 10% for Stage 1 and 20% to 35% after Stage 2, and say they depend on the break
standard and the disagreements. Merge Stage 1 into **one notes pull request per page**: two read rounds, two "merge
live". Give Stage 1 as several days, and say what he will be asked: the disagreement list, possibly dozens of
questions.

### F10 — Browser-test cost: the plan should say what it does to every pull request's check.

**Plan's words:** §4, "about 230 new browser tests would lengthen GitHub's run of every pull request, now about six
minutes. Stage 1's count will say by how much".

**Case.** At a few seconds each, 230 browser tests (pinch, sideways phone with fake keys, touch drag at the edges) add
minutes to every pull request in every chat. The pilot helper itself calls the edge-scroll and keyboard cases "flaky
unless measured by distance per frame". The rule for a flaky case ("not forced, the claim stays") is good. But a case
that is flaky on GitHub's machines often shows only after it merges, which brings re-runs (D84) to every chat.

**Fix:** "One browser spec per sub-section, one page load, many assertions. Unit CSS-read cases wherever a unit case can
hold the claim. Measure the run time after the first layout batch and put it to him before the rest. A new browser
case runs 20 times locally before it counts."

### F11 — Smaller points

- **Step 2: "fixed at once only if it harms people now".** A fault fix inside this job would mix an app change with a
  document trim (D29) and break §5's "tests only". Fix: such a fix goes on its own branch from `main`; its lines wait.
- **Step 7: "no walk".** New tests are under `raptor-port/src`, so `bug-check.md`'s trigger fires. The plan should
  state the tier (LOOK or NONE) with the eight questions answered, not just say "no walk".
- **Step 6 has no fallback if Astra cannot run.** The diet's rule is: he is told first, and the step does not go on
  without that read (D1738, D1761). Add that.
- **The claims are taken from the page line, not the full row.** A page line that already dropped a condition (earlier
  trials found many) gets "held whole" for less than the ruling says. Fix: step 1 splits claims from the full row's
  ruling cell, and also lists any claim the row has that the line lacks.

---

## Questions (doubts without a concrete failure)

1. Is a look detail of a built screen (button order, a margin) one that D1941 already lets live in "the app and its
   tests" without a new test, or does D3243 ("held by a test that names its ruling") require one? This decides about
   half of the browser tests, and it is his question, not the plan's.
2. Who is the host: Fable (§5) or the Opus chat that wrote the plan? It matters for D2440's "the chat that wrote a piece
   never reads it".
3. Would he prefer the cheaper part only: Stage 1, plus tests only for the logic sub-sections, with the layout lines
   staying as they are? The plan allows that, but does not offer it as a choice in §6.
4. Does the docsize gate's change-mark check (`s.states`) apply to the Built line? If a later ruling changes a number
   that sits only on the Built line, is the missing mark caught anywhere?

---

## The three changes I would make before the plan goes to him

1. **Fix the moving rule (F1 + F2).** A number joins the Built line only once no line still states it and a proved
   assertion names it. The leaving line is moved whole to a searched register with its claim-to-test map and breaks,
   each holding assertion carries the ruling number, and the gate checks the register's test titles still exist.
   Stage 1 also re-proves the numbers already on both Built lines (D598 is not held whole today).
2. **Split each batch into a tests pull request and a separate notes pull request, and drop the ratchet (F3, F6).**
   Re-prove the breaks on the merge tree before the notes merge. Lower the size limits once per page at the end of a
   stage, with headroom, in a commit that touches no `src`.
3. **Make the break standard concrete, and give its log to the readers (F4, F5).** One break per run, both directions
   for numbers and exact words, the named assertion must be the one that fails, and the scratch copy has no git and its
   own build and port. Then restate the estimate as ranges, Stage 1 as several days in one pull request per page, and
   the owner's likely number of questions (F9).
