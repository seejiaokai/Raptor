# U4 fix round 3 — the brief for one fresh Opus fixer (chat 226, 1 Dec 26)

Two NEW faults fix round 2 brought in (his D2233: new faults are Opus's). Branch `claude/msq-s2-u4-225`, worktree
`D:/wt/a225-u4` (HEAD `fff15f4be`; round 2's code `6f1cd2457`). You did not build U4 or either fix. First line of your
final reply: the model you run on (name and id). Red first: each test seen failing on the code as it is, then the fix,
then green.

Read first: `raptor-port/CLAUDE.md`; the build brief `…/briefs/2026-11-30-msq-s2-u4-brief.md` (head sections win; R3,
R3a, R7, decision 3); round 2's brief and report `…-u4-fix2-{brief,report}.md`; and **round 2's narrow read,
`…/briefs/2026-12-01-msq-s2-u4-fix2-read.md` — your work order: its findings 1 and 2, each with its scenario, failing
output, cause and a two-line fix the reader ran green on a copy.**

- **Finding 1 (high — work dropped silently):** an open archived row held open only by round 2's hold is closed with no
  note and its typing lost as soon as anything puts it out of sight (a search "zzqq", his own press on "▾ Archived" —
  which breaks R3a's pin that his press folds it over the row, held and counted — another Admin card and back, a tick).
  Cause: `stillListed` (`UsersPanel.tsx` ~l.1503–1509) recomputes the fold's open state without the hold. The reader's
  fix: `rowInView(v, pid, true)` there and delete `archOpenIn`; its alternative: record the hold in `ListAt` and pass
  `held` in `stillListed`. Choose, and say why.
- **Finding 2 (medium):** with the fold held open on Merlin's row, pressing Osprey's archived row (both archived) shuts the
  fold and raises the "changed while it was open" note. Cause: the hold is let go on the first draw for the new man before
  it is taken (~l.2201–2202). The reader's fix: in `toggle`, right after `setOpenAt(at)`, `setArchOver(P(pid)?.archived ? pid : null)`.

Write the reader's P2, P3, P4 (with the control: the fold opened by his own tap) and finding 2's scenario as real tests in
`raptor-port/src/ui/msq-s2-page.test.tsx`'s R3a block, red first; keep rounds 1 and 2's tests. Then run every test file
that mentions `UsersPanel` or `usersfilter-model` (find them by search; accounts-newperson, onedoor-users, postout-landing
and msq-guard-open among them) and `npx tsc -b` from `raptor-port/`. Never the whole suite, never a build, no browser test.

Limits: touch only `raptor-port/src/ui/UsersPanel.tsx` (and `usersfilter-model.ts` if needed) and their tests; correct
any comment the change makes untrue. Do not commit, stage or push; do not edit `HANDOFF.md`. Final reply: the red tests
and failing output; the fix and why; the green output; pins changed and why; `tsc -b`'s result; anything not done.
