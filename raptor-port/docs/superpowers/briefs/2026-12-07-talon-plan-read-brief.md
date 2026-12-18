# Red-team brief — the talon switch plan, [GITHUB-SHRINK] (his D3376; chat 303, 7 Dec 26)

You are one of two blind readers of an important plan (Astra first seat, a fresh Opus second). Do not open `HANDOFF.md`,
anything under `raptor-port/docs/superpowers/briefs/` dated 7 Dec 26, or any other reader's report. Change no file,
run nothing that writes, pushes or calls GitHub's API to change anything. Reading the repo and `git` read commands are
fine.

## The plan

`raptor-port/docs/superpowers/plans/2026-12-06-github-shrink-talon-plan.md` — read it whole. Its "rehearsal's result"
section holds the measured numbers. Nothing in it has been run except the rehearsal and the first backup.

## What it must do — his rulings (read each full row: `grep -h '^| D3376 |' .claude/decisions-full/*.md`)

D3376 (the shrink, the talon route, the backups, the rehearsal, the reads, his go; the switch only after the
multi-squadron batch, pull request 826, is merged live), D3374 (walk pictures out of the project; the project keeps
the approved drawings and each job's deciding pictures), D3373 (D folders; deleting only on his go), D1408, D1535,
D1540 (the secrets scan, a required check; push protection), D106, D89, D1530 (public repo; his PC's runner), D976
(the push guard), D1746 (the merge lock), D3353, D3356, D3367 (the GitHub links), D2906 (Vercel's daily limit),
D2290, D2292 (lean copies). The [GITHUB-SHRINK] and [WALK-PICS-TO-D] items in `OUTSTANDING.md`. The [WALK-PICS-TO-D]
change (`.gitignore`'s walk-pictures lines; `walkPictures()` in `raptor-port/scripts/docsize.mjs`) is built on a
branch, not yet live — it is step 0.4's answer.

Facts the plan rests on are in the repo: `.github/workflows/*.yml`, `.gitleaksignore`, `.claude/hooks/push-guard.mjs`,
`.claude/settings.json`, `raptor-port/scripts/lean-copy.mjs`, `raptor-port/scripts/pages-publish.mjs`,
`raptor-port/scripts/vercel-ignore.mjs`, `vercel.json`, `raptor-port/vite.config.ts`, `raptor-port/src/storage/dataspace.ts`.

## The questions

1. **What would go wrong if this ran as written?** A step out of order, a check that cannot catch what it claims, a
   command that would fail or do something else on his Windows PC (Git Bash, PowerShell, paths, line endings), a
   step whose "way back" does not actually get back.
2. **What is missing?** Anything the project holds that does not reach talon, or reaches it broken: every approved
   drawing and evidence sheet his rulings keep, every branch and open pull request, the workflows' secrets and
   settings, the links he uses on his phone and the data saved under them, the hooks and their copies, the app's own
   settings that name the folder or the project, his memory notes, other devices, Codex's copy.
3. **Is any irreversible step taken before its check?** List each step that cannot be undone, and what is proven
   before it.
4. **The filter rule (step 2.3):** does it drop exactly the old walk pictures and nothing the project must keep? Check
   against the files on `main` (`git ls-files raptor-port/docs/img/handpass | grep -v '\.png$'` and similar), and
   against the places the guides and contracts cite a picture as a drawing of record.
5. **His part:** is each step he must do himself spelled out so a non-technical owner can do it, with what he sees
   next and how he knows it worked?

A claim is a finding only with a concrete failure, its cause and its exact fix (D489). A problem that lives only in data
already stored is not a finding (D56). Give each finding a number, a severity (blocker / should-fix / note), the step,
and the exact change to the plan's text. Rank the top three risks you see, worst first. End with "No findings" for any
question that has none.
