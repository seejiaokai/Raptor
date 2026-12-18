# Read brief — [WALK-PICS-TO-D], a working-guide change (chat 303, 7 Dec 26)

You are one of two blind readers (Astra first seat, a fresh Opus second). Do not open `HANDOFF.md`, anything under
`raptor-port/docs/superpowers/briefs/` dated 7 Dec 26, or any other reader's report. Change no file.

## What changed

One commit, `915e5be79`, on top of `main`'s `f148f9c2e`: `git diff f148f9c2e 915e5be79` (in an exported copy, the copy
holds `915e5be79` alone — read the files named below whole and compare them with the rulings).

- `.gitignore` — new walk pictures under `raptor-port/docs/img/handpass/` left out, the drawing check's `drawcheck` and
  `drawcheck-records` folders kept.
- `raptor-port/scripts/docsize.mjs` — `walkPictures()` (search for it) and its one line in the failure list: fails a walk
  picture forced in (`git add -f`) after the change; a commit counts only if its own `.gitignore` holds the rule line.
- `raptor-port/scripts/docsize-selftest.mjs` — seven new cases (search "WALK PICTURES").
- `raptor-port/scripts/lean-copy.mjs` — the note handed to a helper (`note()`), and the header comment.
- `raptor-port/docs/walk-scripts.md` §2 (the lean-copy bullet) and §5 (a new first bullet; two bullets reworded).
- `raptor-port/docs/bug-check-order.md` §9 (the evidence sheet's first paragraph).
- `raptor-port/docs/gates-and-deploy.md` §Lean working copies (its first paragraph).
- `raptor-port/docs/file-map.md` (its first entry; the `docs/handpass/` row), `OUTSTANDING.md` ([WALK-PICS-TO-D] and
  [COPY-CLEANUP-STEPS]).

## What it must do — his rulings (read each full row: `grep -h '^| D3374 |' .claude/decisions-full/*.md`)

D3374 (the job itself), D3373 (one folder on D per chat; copies deleted after merge live, never written results; a
weekly sweep deleting only on his go), D2290 and D2292 (copies leave the old pictures out; D3374 narrows D2290),
D3376 (the talon shrink — its plan, `raptor-port/docs/superpowers/plans/2026-12-06-github-shrink-talon-plan.md`, step
0.4 and step 2.3's filter rule, which this change must not undercut), D1494/D1495 (the drawing check).
Also read: `.claude/rules/bug-check.md` (§"A walk that left no picture did not happen"), `.claude/rules/doc-structure.md`,
`.claude/rules/raptor-executor.md`.

## The questions

1. Does each changed passage say what D3374 means — no more, no less? Name any place it covers a case he did not rule
   on, or leaves out one he did.
2. Does anything here contradict another guide, a rule file or a ruling — including passages this change did NOT edit
   that still tell a walker to save pictures into the project (search the guides, skills and agents for
   `img/handpass`)?
3. Does it drop a safeguard (proof of a walk, the phone-tap picture, the drawing check's records, the lean-copy commit
   guard, the evidence a reviewer needs) or add bulk?
4. The check in `docsize.mjs`: find any concrete case where it fails wrongly (blocks work it should pass — e.g. the
   multi-squadron batch, pull request 826, and its pull-request run on GitHub, which checks out the merge with `main`)
   or passes wrongly (lets new walk pictures into the project). Consider renames, odd file names, upper-case endings,
   CI's merge commit, a local run with no `origin/main`, a branch that brings `main` in.
5. Does any picture the project should keep for good (an approved drawing, a deciding picture) end up somewhere the
   talon filter (step 2.3) would drop, or that `.gitignore` now hides?

A claim is a finding only with a concrete failure, its cause and its exact fix (D489). A problem that lives only in data
already stored is not a finding (D56). Give each finding a number, a severity (blocker / should-fix / note), the file
and passage, and the exact replacement text or code. End with "No findings" for any question that has none.
