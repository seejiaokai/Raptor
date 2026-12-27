# U3's fix round 2 — the brief for one fresh Fable builder (chat 223, 30 Nov 26)

You fix two faults the read of four found in U3's fix round 1, in the worktree `D:/wt/a223-u3` (local branch
`a223-u3`, fix round 1 at `dbd3877a5`). Both are faults round 1 meant to close and did not — yours by his D2233.
**Check first that you run on Fable** — say your model in your first line. You did not build round 1.

## Read first
- Round 1's brief and report: `raptor-port/docs/superpowers/briefs/2026-11-30-msq-s2-u3-fix1-brief.md`, `…-fix1-report.md`.
- The four reports on round 1: `…/briefs/2026-11-30-msq-s2-u3-fix1-read-{astra,fable,opus,security}.md`; their proofs in
  `…/briefs/2026-11-30-msq-s2-u3-fix1-read-proofs/*.txt` (each a `.test.tsx` saved as text).
- U3's brief `…/2026-11-28-msq-s2-u3-brief.md` (decisions 1–14 at its head win; R4, R5), and the design guide's keyboard
  rule on where focus returns (`raptor-port/docs/design-practices.md`, search "return").
- Not findings: D2955, D56, D785, [MSQ-S2-U1-READS-LEFT] (f), K11.

## The faults — the host re-ran every proof on `dbd3877a5` (logs beside the proofs)
**R2-1 (MEDIUM — all four readers).** Kestrel (149's admin) opens Hunter's (142's admin, nothing of 149) short row
under "▸ 142", picks View, puts it away by a search; Saber (master admin) gives Hunter Plan of 149; Kestrel clears the
search: the row comes back OPEN with View picked, and Save lowers the Plan to View, no note. It should come back closed,
silently, as the mirror case does (Plan taken while put away). Cause: `ui/UsersPanel.tsx` `stillListed` asks the
People standing one way only (`!(seen.at.people && !onPeople(v, pid))`). Fix (all four agree): compare both ways —
`&& seen.at.people === onPeople(v, pid)` — and the comment over `PageAt` says "changed, either way". Proofs
`zz-fable-1`, `zz-opus-1`, `zz-security-2-f1`, `zz-astra-1`; keep one as a lasting test in `msq-s2-rejudge10.test.tsx`
§60 at U3, beside round 1's "given Plan unseen" case.

**R2-2 (LOW — Fable 2 = Astra 2).** A short row whose group stands open only because it holds the open row (the search
that opened "▾ 142" since cleared, or the man carried there by a regrouping — R5): Escape, Cancel or Save closes the row,
the group folds back as he left it, and the keyboard is left on nothing (the page body), or on the man's People copy.
**Build Astra's shape, not the group-stays-open one** — nothing he sees changes: the keys go to that exact row when it is
still drawn, otherwise to that fold's heading (`[data-fold="<unit>"]`); no cross-copy fallback for this case; no
remembered heading press made up to keep focus (R4's fold rules stand). `useEscRow` / `sheetfocus.ts keysBack` take an
optional return-target resolver, other callers unchanged. Check Cancel and a row's own Save land the keys the same way
(whatever the page already does for them — name it). Proofs `zz-fable-2` (two roads), `zz-astra-2` (Hunter and Ranger);
lasting tests in `msq-s2-u3-page.test.tsx` beside round 1's E.

## How
- Red first: copy each proof into `src/ui/`, see it fail, fix, see it pass; make the lasting tests; delete the `zz-` files.
- Run, one file at a time: the changed and new test files; `msq-s2-rejudge10`, `msq-s2-rejudge5`, `msq-s2-rejudge9`,
  `msq-s2-u3-model`, `msq-s2-u3-page`, `msq-s2-u3-edit`, every test file that names `useEscRow`, `keysBack` or
  `sheetfocus`; and the two source-text scans (`engine/inputs-readers`, `state/perms-scan`).
- Work only in `D:/wt/a223-u3`. Do not commit, push, build, take the checks lock, or run the full suite. Do not touch the
  MAIN folder, `HANDOFF.md` or any record file. No new words a person reads.

## Hand back (your final message — a report file is refused)
Per fault: the cause as found, what you changed, the tests seen failing then passing. Every file changed. Anything a
person will now see differently. Leads, unfixed.
