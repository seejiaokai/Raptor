# The built rules sorted against their tests — the plan (chat 274, 4 Dec 26)

His D3306 ("A", 4 Dec 26), filed as [RULES-PAGES-TIGHTEN]: the whole-page rewording of the rulings pages is stopped
(it saved 0.8% — `raptor-port/docs/superpowers/briefs/2026-12-04-rules-pages-tighten-measure.md`); each built rule
stated on a page is sorted against the tests that name it. Held whole, its line leaves for the "Built, held by tests"
line; needing more tests, they are written and then it leaves; one no test can hold stays. No rule dropped or changed.
**This plan is put to him before the job starts; nothing below is begun.**

## 1. What is being cut, and what a pilot measured

The "Built, stated here: their tests hold only part" sections: 180 lines, 56,915 bytes (41%) of the scheduler's page;
158 lines, 55,087 bytes (50%) of the Leave War's. Each line is a rule that is built, kept written out because its tests
guard only part of it (D1944, D1941). People & accounts' page has no such section and is not in this job.

**The pilot (4 Dec 26):** two fresh Opus helpers each sorted one sub-section of the scheduler's page, claim by claim,
strictly — a claim counts as held only with the assertion that would fail named. Their reports, whole:
`raptor-port/docs/superpowers/briefs/2026-12-04-built-rules-sort-pilot-insights.md` and `…-pilot-board.md`.

| | Insights (rules of logic) | The Scheduler Board (layout and looks) | Both |
|---|---|---|---|
| Lines | 16 | 16 | 32 |
| Claims they make | 91 | 109 | 200 |
| Claims a test already holds | 63 | 62 | 125 (62%) |
| Claims no test holds | 28 | 41 | 69 |
| Claims no test could hold | 0 | 6 | 6 |
| **Lines held whole today** | **3** (the helper said 4) | **0** | **3 (9%)** |
| Lines that keep a few words on the page for good | 0 | 5 | 5 |
| Test cases missing | 24 (22 unit, 2 browser) | 31 (12 unit, 19 browser) | 55 |

- **The host's check of the helper:** one of the four lines called "held whole" was not — its own table says half of
  one claim rests on a case that is missing. The same lesson as the rules diet's three trials (its plan, step 5b): a
  sorter's "held" is generous. So a sorter's word never moves a line (§3, step 3).
- **Weak tests found on the way:** tests that pass on the wrong thing — a check that the window "contains Blue", which
  the colour key alone satisfies; a "stays at the top" test that never checks the window scrolled.
- **Places where the page and the app seem to disagree — eight in 32 lines, none yet checked:** among them the Logic
  switch the page calls "Track blue/red sorties" where the app's label reads "Track Blue and Red sorties"; "a sim row
  always shows one spare seat" where a test holds that a read-only board shows none; a grey ring the page names that
  the style sheet does not have. Each is either a stale line or a fault, and nobody knew.

**What that means for the whole job, scaled from the pilot (an estimate, to be replaced by step 1's count):**

| | The scheduler's page | The Leave War's page |
|---|---|---|
| Lines that can leave with no new test (about 9%) | about 16 lines, 5,000 bytes — 3.5% of the page | about 14 lines, 5,000 bytes — 4.5% |
| Test cases to write for the rest (1.7 a line) | about 300 | about 270 |
| Lines that keep a few words for good (about 1 in 6) | about 30 | about 25 |
| The cut once every test is written | about 45,000 bytes — a third of the page | about 44,000 — four tenths |

So the sorting alone is a small cut, about five times the rewording's. The large cut is the test-writing, about 570
cases across the two pages, roughly six in ten of them unit tests and four in ten browser tests.

## 2. What "a test holds a rule whole" means here

A line may leave only when, for EVERY claim it makes — each behaviour, condition, exception, exact on-screen word,
number, "on a phone too", "never X" — breaking that claim in the app makes a named test fail. Three consequences:

1. **A claim is proved held by breaking it.** For each claim of a line about to leave, the app is changed on purpose
   in a scratch copy so the claim is false, the named test is run and must fail, and the change is thrown away. A test
   that stays green is not holding the claim, whatever its title says. Nothing of this is ever committed.
2. **A new test is seen to fail the same way** before it counts — the rule already works, so a new test passes the
   moment it is written; only breaking the app shows it guards anything.
3. **What no test can hold stays on the page, shortened to itself:** an instruction to the builder ("not re-proposed",
   "another job"), a thing only his iPhone shows (the real keyboard), a matter of feel. The line is cut to those words
   and keeps its rulings; that shortening is a rewording, read for meaning by both readers.

The test names the ruling's number, as the document check already requires for the "Built, held by tests" line.

## 3. The steps, one sub-section at a time

A batch is one sub-section of a page's built section (the scheduler's has twelve, the Leave War's ten), 5 to 25 lines.

1. **Sort (a fresh Opus helper, one a sub-section).** Each line split into claims; each claim HELD with its assertion
   named, NOT HELD with the missing case written out (set-up, action, what to assert; unit or browser), or CANNOT with
   the reason. Every place the app and the page disagree is listed, not judged.
2. **The disagreements first (the host).** Each is reproduced in the running app or the code. A stale line is
   corrected from its full row; a fault in the app is filed in the backlog with its place — fixed at once only if it
   harms people now (wrong published record, wrong OIL, lost data); a line whose meaning is in doubt goes to him.
   No line with an open disagreement leaves the page.
3. **Prove what is held (the host, by breaking it — §2).** Unit tests one file at a time, no lock needed; browser
   tests under the checks lock, in one run a batch.
4. **Write the missing tests (Opus builds — tests only, no change to the app's behaviour).** Each seen to fail against
   the broken app, then pass. A case that proves flaky after three tries is not forced: its claim stays on the page.
5. **Move the lines.** The number joins the "Built, held by tests" line; the statement leaves the built section; a
   remainder stays, cut to itself. The page's size limit is lowered to its new size in the same change (a ratchet).
6. **Two blind reads of the batch — Astra and a fresh Opus, each blind to the other (D3306):** for every line that
   left, does the named set of tests fail on each claim; for every remainder, is the meaning unchanged; is any rule
   gone from both the page and the tests. Every finding reproduced by the host before it counts; a line in doubt goes
   back on the page.
7. **His "merge live"**, one pull request a batch, GitHub's run green. The bug check's tier: no app behaviour changes,
   so no walk; the new browser tests are the app being driven.

**Beside the other chats:** a batch only deletes whole lines of the built section and adds numbers to one line, so it
rarely meets another chat's edit. Before a batch, the host lists the lines of that sub-section any open pull request
also changes (the batch's, chats 262, 276, 277) and leaves those lines for later; the coordinator is told before each
merge, as now.

## 4. The order, and where it can stop

- **Stage 1 — sort everything, move what is already held (about a day).** Steps 1 to 3 and 5 to 7 for all 22
  sub-sections, writing no test. He gets: both pages about 4% shorter; every disagreement between the pages and the
  app, checked, as one list; and the exact list of missing test cases by sub-section, counted, not estimated.
- **Stage 2 — write the tests, batch by batch, the sub-sections of logic first** (Insights, warnings, publishing,
  history, OIL, balances: mostly unit tests, the most lines freed for each test), the layout sub-sections last (mostly
  browser tests, slower and more likely to flake). Each batch is useful alone, so the job can stop after any of them.
  A batch suits an unattended night: tests only, each proved by breaking the app, nothing merged without his word.
- **A cost to know:** about 230 new browser tests would lengthen GitHub's run of every pull request, now about six
  minutes. Stage 1's count will say by how much; the layout batches can be weighed then, one at a time.

## 5. Who does what

- Fable (this chat or its successor) plans, checks the helpers, reproduces every finding and decides what leaves.
- Fresh Opus helpers sort; Opus writes the tests (medium risk: no app behaviour changes).
- Astra and a fresh Opus, each blind to the other, read every batch before his "merge live".
- The coordinator orders the merges.

## 6. Questions for him

1. **Go for Stage 1?** Recommended: yes.
2. **Stage 2 — decide now, or after Stage 1's real count?** Recommended: after — the count will show which batches
   are worth their tests.

## 7. What this plan does not do

The two other parts filed with the same item — the look-only lines for work not yet built moved to their job notes
(D3241, D3243), and the chains of changed rulings restated (D3244) — are untouched by it. The "Not built yet" sections
(24,000 bytes of the scheduler's page) leave as that work is built and its tests land, by the same step 5.
