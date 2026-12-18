# [HELD-BY-RUNNERS] and D3380's new rule — the plan (chat 304, 7 Dec 26) — version 2, approved by him 7 Dec 26 ("all as recommended": D3392 the go, Part A first; D3393 his Q2 — a new built ruling stays on its page until a test holds it; D3394 his Q3 — the sorting goes on across every area, riskiest first)

The first step of [RULES-PAGES-TIGHTEN] by his D3312 and D3380: one job, before any further line leaves a page.
Version 1 was drafted by Opus; a fresh Fable helper revised it (the item: "Fable plans and checks the check") — its
report, `superpowers/briefs/2026-12-07-held-by-runners-fable-revision.md`; every finding below marked (F-H1 …) was
checked against the files by the host before it was taken (H1 and H2 read in `checks-passed.mjs` and `deploy.yml`).
Nothing is built before his go.

## 0. Why

Today's check (`scripts/held-by-tests.mjs`, inside `npm run docsize`) reads the test files' TEXT. The register's head
lists what it cannot see, each reproduced on 5 Dec 26: a skip in a helper imported from another file; a skip through an
options object in a variable or `({ skip }) => skip()`; a test that returns early; a unit file the Vitest settings no
longer run; a browser file Playwright's settings exclude; a weakened assertion. All but the last two are a test that did
not run or did not pass — and the test runners know that for certain. So the sound guard asks them, in GitHub's run.

## 1. Part A — the runner guard (its own pull request, first)

A workflow change that can turn every chat's checks red: built, read and merged on its own, before Part B (F-§3).

1. **Reports first (build step 0, F-§4).** Each unit leg adds Vitest's JSON reporter beside its usual one; each browser
   leg adds Playwright's (`--reporter=list,json`). Each uploads its report as a run artifact named by project and shard
   (`if: always()`, `overwrite: true` so a re-run of a failed leg does not clash — F-H6). One real run's reports are
   downloaded and the guard's test fixtures cut from them — not from a guess of their shape.
2. **The guard, `scripts/held-by-runners.mjs`,** in a new job `held by the runners` that needs every unit and geometry
   leg and runs when they end (`if: always()`, code changed). It reads the register with the text check's own reader.
   For each row:
   - **The file** is normalised the same way for both runners (Vitest gives an absolute path, Linux or Windows: cut at
     the last `/raptor-port/`; Playwright gives it relative to its test folder: joined to the report's `rootDir`, then
     the same). A path it cannot normalise is red (F-H4).
   - **The title** is the test's own title (Vitest `title`, Playwright `spec.title`, never the full name with its
     describes). Every escape the source may hold is undone (`\'`, `\"`, `\\`, `` \` ``, `\n`, `\u…`). A template title
     (`${page}`) becomes a pattern; one with fewer than about 12 fixed characters is refused, as is a `%s`/`$name`
     title of `test.each` (none is cited today) — each with a plain message (F-H5).
   - **Held** only when at least one result is found, and every result found — every project, every shard, every
     duplicate of the title in the file — passed. In Playwright that means expected to pass and its last result passed
     (`test.fail()` reports "expected" while failing — F-H3); a case that failed once and passed on its one retry is
     "flaky": held, printed as a warning.
   - **Red** when none is found (excluded by settings, a renamed file or title, a lost shard), when any is skipped,
     todo, failed, timed out or interrupted, and for a row whose file no runner reports (a `.test.mjs` script test, the
     Tracker smoke): "cannot be cited until its runner reports" (F-H7).
   - **Every leg accounted for:** the guard reads the unit and browser matrices from `deploy.yml` and wants exactly one
     readable report per leg, each saying it is that leg and holding more than zero tests; a missing or empty one is
     red (F-H6). It prints "N rows read, N held" and is red if N differs from the text check's count, or is zero (F-H8).
3. **A canary on every run (F-H10).** One test in a unit file and one in a browser file, each `held-by-runners canary`,
   switched off on purpose; the guard must find both as skipped, or it is red — so a tool update that changes what
   "skipped" looks like in the reports is caught on the next run, not years later.
4. **It is a gate — and a skipped guard is never a pass (F-H1).** `checks-passed.mjs` takes it in GATES, in SPLIT (it
   must say success whenever the PC job did not run) and in the job's `needs`; a test: "guard skipped while code
   changed → checks failed".
5. **A pull request that only changes the register runs the tests (F-H2).** `checks-passed.mjs` gains an EXCEPT list
   (`raptor-port/docs/held-by-tests.md`); the push trigger's `paths-ignore` becomes `paths:` with `!` lines and the
   register last; the test that holds the two lists equal is rewritten. Such a pull request then runs the full six
   minutes and never merges by itself as notes.
6. **Pushes to `main`:** a red guard makes `main`'s run red, which stops the GitHub link rebuilding — right, and said
   so. The likely cause (two pull requests each green alone: one adds a row, one renames its test) is already met by
   the level check before every merge (`shipping.md`).
7. **The text check stays** as the quick tripwire in `npm run docsize` (seconds, on his PC and in the Docs guard). The
   register's head is rewritten: what the runners now close, and what neither check sees — a weakened assertion, an
   early return before the assertions, and a Vitest `.fails` hidden in an imported helper or an options variable
   (Vitest reports it "passed" — F-H3). Those stay with the reading the checklist asks (`bug-check-checklist.md` step
   16) and the proof by breaking the app when a line moves.
8. **Not in this job (F-§3):** his PC's job (`pc`, only while the repo is private) — it cannot be proved while his
   runner is stopped. Windows paths are covered by fixture now; the wiring is filed in the runner's restart steps in
   `gates-and-deploy.md`, with a one-run proof then. The older "Built, held by tests" lines (Tracker, Inputs, Leave
   War, scheduler — taken when any test merely names the number, D1941) are not runner-held until each becomes a
   register row; that is the sorting's own work. Both filed in the item.
9. **Red first, then two live proofs (F-§4).** The guard's tests (`scripts/held-by-runners.test.mjs`, run by the Docs
   guard as `checks-passed.test.mjs` is) on the cut fixtures, each written to fail first. Then on GitHub, throwaway
   commits, reverted after: (a) one unit row and one browser row each switched off by a skip inside an IMPORTED helper
   — a hole the text check cannot see: `npm run docsize` stays green, the guard names both rows red; (b) one leg's
   upload step removed: the guard is red on the missing report.

## 2. Part B — the new rule and its check (its own pull request, after Part A is live)

**The words (Fable's, from the draft; Astra and a fresh Opus read them, D1738):**
> A new ruling that only settles how one built thing behaves does not stay on a page. It is stated on its page until a
> test holds it whole. Then the line moves, whole, to the register of rules held by tests, which is searched and never
> loaded; the ruling stays live, its full row kept. "Holds it" means all five: the test covers every claim; it names
> the ruling; it says "his ruling — ask him before changing"; it was seen failing with the app broken on purpose; it
> ran and passed in GitHub's run (the agent's reading of D3312). In doubt, it stays on the page. His tastes and standing
> preferences, how we work, who may do what, what is saved, OIL and the published record always stay on the pages.
> Lines already on the pages are the sorting's, on his word (D3380, D3312).

How it differs from a look-only choice (D3241, D3243), said beside it: how one screen looks → the job's notes; how one
built thing behaves → the register once held; how every screen behaves → the page.

Where: `record-decisions.md` (a bullet beside the look-only one), the head of `DECISIONS.md` (beside its look-only
paragraph), the ruling row of `doc-structure.md`'s table.

**Its check:** each register entry under this rule carries a machine-read mark (`Held under D3380: D####`); the
document check (`docsize-rulings.mjs` pageDebts, and its self-test) then takes that ruling as homed with no page line
and no number on a "Built, held by tests" line; the cited test must itself carry the number and the words "ask him
before changing" in its title or a comment inside or just above it — the old "any test anywhere names it" finder does
not count. The proof by breaking the app is the readers' to check from the brief it names, not the script's (F-§2).

**D3380 is not on `main`:** it sits on chat 301's branch `claude/msq-s1-guard-6ae5e1` (no pull request, behind
`main`). Part B carries its full row, its page line and the item's paragraph across word for word, telling chat 301,
so whichever merges second keeps one copy.

## 3. Readers and checks

- **Fable** revised this plan (above); at the end of Part A it checks the guard's tests for a case they let through.
- **Astra and a fresh, blind Opus**, each blind to the other, on exported copies: Part A's code, then Part B's code and
  words (D790, D1738) — one round each, every finding reproduced as a failing test before it counts.
- **Bug-check tier:** no app file, nothing he sees — no walk; the proof is the red-first tests, the canaries and the
  live red runs. Said to him with the plan.
- **Merge:** each part is a workflow or an always-loaded rule file — never notes-only; live only on his "merge live"
  (D1737, D1407). Pull request 917 merges first (his word, 7 Dec); this branch brings `main` in after it.

- **His D3396 (7 Dec 26, "just do without astra for now"):** Part A's pull request (918) goes to his "merge live" without waiting for Astra's round-2 read of round 1's fixes, which its service's usage limit held until 8 Dec 03:45; the read stays owed ([NO-ASTRA-LIST]), runs by itself on an exported copy after the limit lifts, and any finding is fixed after the merge. Astra's round 2 is owed (D3396, spent); a finding it makes is fixed in Part B's pull request or one of its own (the agent's reading of "for now", not checked with him).

## 4. Files, and the other chats

Part A: `.github/workflows/deploy.yml`, `raptor-port/scripts/held-by-runners.mjs` and its test (new), two canary tests,
`raptor-port/scripts/ci/checks-passed.mjs` and its test, `raptor-port/docs/held-by-tests.md` (head),
`raptor-port/docs/gates-and-deploy.md`, `raptor-port/docs/file-map.md`. Part B: `raptor-port/scripts/held-by-tests.mjs`,
`raptor-port/scripts/docsize-rulings.mjs` and its self-test, `.claude/rules/record-decisions.md`, `DECISIONS.md` (head),
`.claude/rules/doc-structure.md` (one row), the D3380 row and line. Both: `OUTSTANDING.md` (the item), `HANDOFF.md`
(this chat's block). No other open branch changes the workflow or the check scripts (checked 7 Dec); chat 305's pull
request 917 changes the How we work row of `DECISIONS.md`'s map and one How we work line — not these parts.

## 5. Cost (his question of 7 Dec) — estimated now, measured as it runs

Fable's estimate: about 13–15 hours of agent work, likely two sittings — the guard and its tests 3, the workflow and
notes-only change 2, the rule's check 3, words and records 1.5, the blind reads and their fixes 4 — and 10 to 12 GitHub
runs of about 6 minutes each, waited out one at a time. Measured so far, the plan: about 10 minutes by the clock (21:57 to 22:07, 7 Dec), the weekly
allowance 4% to 5%, this chat about 210,000 tokens of context and the Fable helper about 149,000. Each part's hours, runs and allowance are recorded
in the item when it closes and reported before the sorting goes on.

**Part A measured (chats 304 and 312):** live 8 Dec 26 (pull request 918) — about 2 h 45 min by the clock, about 1.45 million Claude tokens (chat 304 about 490k, its four readers 634k, chat 312 about 225k, its check of a spent ruling 99k; Astra not counted), GitHub runs 10, three of them only bringing `main` in.

## 6. His answers of 8 Dec 26 — what the rest of the job is now

Put to him after his question whether the job is worth its tokens; two answers of a fresh Fable (`D:/raptor-work/312/`, scratch copies `fable-advice.md`, `fable-advice-2.md`) and Opus's figures. His words: "yes to all, Fable drafts".

- **Part B, next, in a fresh chat** — §2 as written, and with it his D3398: a one-off permission, once used, is archived without the fresh reader's check (`record-decisions.md`, the head of `DECISIONS.md` step 2, already written on Part B's branch); Astra and a fresh Opus read both, with the How we work page line restated for D3397 and D3399.
- **Then the scheduler's unbuilt lines** (his D3397): the page's "Not built yet" section, 24,226 bytes, 17% of the page, moves word for word into each feature's job notes, a one-line pointer left per feature; a job of its own, planned first, read blind by Astra and a fresh Opus; the Leave War's (3,790 bytes) stay.
- **Then the lines he ticks** (his D3399): a fresh Fable drafts a short list from the scheduler's "Settled — leave as they are" section (17,799 bytes) — records of one moment, notes about a checking tool, built screen detail already in a reference document — each with a plain reason; he ticks on a questions page; Opus moves only those, word for word; Astra and a fresh Opus read the move. Never a model's own choice.
- **The night-by-night sorting is paused** (his D3397): an old built line leaves when a job working on its screen writes the test holding it whole; restarted only on his word.
