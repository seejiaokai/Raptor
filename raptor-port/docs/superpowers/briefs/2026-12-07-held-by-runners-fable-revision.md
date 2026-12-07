# Fable's revision of the [HELD-BY-RUNNERS] plan (7 Dec 26)

Read: the plan whole, D3312, D3380, the item, the register's head and rows, `deploy.yml`, `checks-passed.mjs`, both test settings, the shard sequencer, the document check's page section, the head of `DECISIONS.md`. **Not verified first-hand:** the two reporters' JSON shapes — this copy has no `node_modules`, so those are from my knowledge of Vitest 4 and Playwright 1.62. Build step 0 below closes that.

## 1. Holes in the runner guard

**H1 — a skipped guard job passes (the worst one).** `verdict()` fails a gate only on `failure` or `cancelled`; it demands `success` only of `SPLIT`. Adding the new job to `GATES` alone means a guard that GitHub skips (its `if:` wrong, a `needs` leg skipped) reads as a pass. **Change §1.3:** add it to `SPLIT` as well (must be `success` whenever `pc` is not), and to `checks-passed`'s `needs:`; a test for "guard skipped, code changed → FAILED".

**H2 — §1.4 is not one line.** `NOTES_ONLY` holds `**.md`; `toRe` has no "except"; a test holds the list equal to the push trigger's `paths-ignore`, and GitHub's `paths-ignore` takes no `!` exception. **Change:** an `EXCEPT` list in `checks-passed.mjs` (`raptor-port/docs/held-by-tests.md`), the push trigger rewritten as `paths:` with `!` lines and the register last, the equality test rewritten. Say also: a register-only pull request then runs the full six minutes and is never a self-merging notes change.

**H3 — Playwright's "expected" is not "passed".** A test marked `test.fail()` reports `status: "expected"` while its result is `failed`. **Change §1.2:** a Playwright case counts only when `expectedStatus === "passed"` and its last result is `passed` (or flaky as the plan says). Vitest's `.fails` reports plain `passed` — the runners cannot see it; only the text check does, and not through an imported helper or an options variable. **Add to the register's new "neither sees" list:** an inverted test hidden that way.

**H4 — file paths differ per runner.** Vitest gives an absolute path (`/home/runner/…/raptor-port/src/…`; `C:/…` on his PC). Playwright gives the file relative to its test folder (`insights.spec.ts`, not `e2e/insights.spec.ts`) plus `config.rootDir`. **Change:** state the normalising rule (Vitest: cut at the last `/raptor-port/`; Playwright: join `rootDir`, then the same), case-kept, and red when a result's path cannot be normalised. Fixture cases for Linux and Windows forms.

**H5 — titles.** Match the test's own `title` (Vitest) / `spec.title` (Playwright), never `fullName`. Undo every escape the source may hold (`\'`, `\"`, `\\`, `` \` ``, `\n`, `\u…`), not one. A template with under about 12 fixed characters is refused (a bare `${x}` would match every test in the file). `%s`/`$name` titles of `test.each` are not cited today (20 template rows, none of that kind): refuse them with a clear message rather than half-support them. Two tests of one title in a file: all must pass — the plan already says so; keep a fixture for it.

**H6 — "a report the job expects" needs a source.** If the expected list is typed into the script, a seventh shard added later is silently unexpected-and-fine, and a dropped one is caught only by luck. **Change:** the guard reads the two matrices from `deploy.yml` and requires exactly one readable report per leg; each report must also say it is that leg (Playwright `config.shard`, Vitest's file count above zero, `numTotalTests > 0`). Artifact names carry project and shard; `overwrite: true`, so "re-run failed jobs" does not die on a name clash.

**H7 — files no report covers.** The text check accepts `.test.mjs` (the scripts' own tests) and the Tracker smoke has no report. **Change:** the guard reds any row whose file is not under `src/` or `e2e/` with "cannot be cited until its runner reports".

**H8 — row counts.** The guard prints "N rows read, N held" and fails if N differs from the text check's count on the same file (same reader, so a parsing slip cannot shrink the register unseen). Zero rows is red.

**H9 — pushes to `main`.** No `checks passed` job exists there; a red guard on `main` only makes the run red — which stops the GitHub link rebuilding. That is right, but say it. The realistic cause is two pull requests each green alone (one adds a row, one renames the test); the level check before every merge already covers it — name it in the plan.

**H10 — a live canary.** One permanently skipped test in a unit file and one in a browser file, named `held-by-runners canary`; every run the guard must find both as skipped. Proves on every run, not once, that it still reads "skipped" from the real reports after a tool update.

Sound as planned: lost shard, cancelled or timed-out leg (no report → red), renamed file or title (none found → red), the custom sequencer dropping a file, flaky-counts-as-pass.

## 2. Step two against D3380's words

- **"A new ruling" is dropped.** The draft reads as leave for any line already on a page to move, which D3312 keeps to named sections, a night at a time, on his word. Put "new" back and say so.
- **"and passes in GitHub's run"** is the agent's addition, not his words. Keep it, marked as a reading.
- **"how we work"** is in the item, not the row — fine, cite the item.
- **"archive"** in his words; the plan sends it to the register, and the ruling stays live with its full row. Say that, or a reader will think of the replaced-rulings archive.
- **Missing:** "one in doubt stays on its page" (D3243's test); how it differs from a look-only choice (looks → job notes; one thing's behaviour → register; behaviour of every screen → page).
- **The check, bullet 1,** changes `docsize-rulings.mjs` (`pageDebts`) and the self-test — neither is in §4's file list. The register needs a machine-read mark per entry (`Held under D3380: D####`); the plan gives none. The cited test must itself carry the number — the existing "any test anywhere names it" finder must not satisfy it.
- **Bullet 3** (a proof file exists) proves nothing; cut it from the check and put it in the readers' brief.

**Proposed words:**
> A new ruling that only settles how one built thing behaves does not stay on a page. It is stated on its page until a test holds it whole. Then the line moves, whole, to the register of rules held by tests, which is searched and never loaded. "Holds it" means all five: the test covers every claim; it names the ruling; it says "his ruling — ask him before changing"; it was seen failing with the app broken on purpose; it ran and passed in GitHub's run (the agent's reading of D3312). In doubt, it stays on the page. His tastes and standing preferences, how we work, who may do what, what is saved, OIL and the published record always stay on the pages. Lines already on the pages are the sorting's, on his word (D3380, D3312).

**To him as a question, not a reading:** where the ruling sits between the day he makes it and the day its test holds it. His words say "never onto a loaded page"; the plan puts it on the page meanwhile. A: on the page until held (safer — every chat reads it; my recommendation). B: in the job's notes, as look-only choices are (no bloat at all, but a chat in another area never sees it before the test exists). Also tell him: under A each move rides that build's own "merge live" with one fresh reader (text moved whole), not a separate ask.

## 3. Size

- **Split into two pull requests, one job:** the guard first (a workflow change that can turn every chat's checks red), the rule and its check second. Different readers, different risk; D3312 wants the guard live before any line moves anyway.
- **Defer the PC job's wiring (§1.5):** it cannot be proved while the runner is stopped. Cover Windows paths by fixture now; file the wiring in the runner's restart steps with a one-run proof. Must not be forgotten: add it to `gates-and-deploy.md`.
- **Do not cut:** H1, H2, H3, H6 — each is a green-while-broken path.

## 4. Order and proof

0. Add the reporters and uploads only; download one real run's reports (`gh run download`); cut the fixtures from them. Hand-made reports alone test the author's guess of the shape.
1. Script and tests, red first, on those fixtures.
2. Wire the job and the gate.
3. Live proof — the imported-helper skip is right, but do **both** runners in the one commit (one unit row, one `e2e/insights.spec.ts` row), and expect two named reds. A second throwaway commit deletes one leg's upload step: the guard must red on the missing report.
4. Revert; green.

## 5. Cost

Agent work: guard and tests 3 h; workflow and notes-only change 2 h; the rule's check and self-test 3 h; words and records 1.5 h; two blind reads on two subjects, findings reproduced and fixed, 4 h. **About 13–15 hours, likely two sittings.** GitHub runs: reports-only 1, wiring 2–3 (workflow slips are usual), proofs 2, revert 1, after reads' fixes 1–2, after bringing `main` in 1, the second pull request 2 — **10 to 12 runs, about 6 minutes each**, each waited out (no push while one runs). The plan's "two extra runs" counts only the proof.
