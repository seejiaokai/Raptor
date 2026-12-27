# Section 2, step U2 — fix round 8: the builder's brief (chat A217, 29 Nov 26, the night run)

The read of four over fix round 7 found five faults; the host re-ran every proof on the untouched tip and each fails
as its reader said. Reports, proofs and runs (outside the repo):
`C:/Users/User/AppData/Roaming/Claude/side-session-notes/local_3335d4ab-0253-45be-9ca2-94908fec50e0/a217/u2fix7read/`
— `{astra,fable,opus,security}/report.md` with their `zz-*.test.ts` proofs, `host-repro-*.log`. The same faults are
summed up in `HANDOFF.md`'s A217 block ("Round 7 read so far").

**One builder: a fresh Fable** — the "a command's own label is trusted" fault came back after round 7's fix (his
D2233). Worktree `C:/Users/User/projects/Raptor/.claude/worktrees/a217-s2-users`. **Commit nothing, push nothing,
switch no branch, stash nothing, no build, no full suite**; the host commits and runs the whole suite. The shared
rules are round 6's brief's (`2026-11-28-msq-s2-u2fix6-brief.md`) and round 7's (`2026-11-29-msq-s2-u2fix7-brief.md`).

## The faults
- **R7-1 (security S7-1 = Fable 2):** `perms.ts storedRowViolation` excuses a restore on its label (`env.origin ===
  'restore'` in the `raw == null` branch, and before the carry) — a hand-made "restore" saves a bell line or request
  made up in memory. Ask the timeline instead (`REPLAY(env) != null`), correct the comment that says a person's
  command is always `user`, and move `leavewar/multi-sqn-fixread12.test.ts`'s "(honest, a restore)" case onto a real
  Undo (its point kept).
- **R7-2 (security S7-2 = Opus 2):** `forwardForLines` excuses every label but `user` and an unvouched `restore` — a
  person's own command labelled `projection` owes no lines. Excuse only `remote`, `seed` and a restore the timeline
  vouches for (the one honest person-actor projection, `elog.sweep`, touches no account or unit row — prove it).
- **R7-3 (Fable 1 = Astra A1):** B3 pairs before and after by account id — a sign-in row removed, or swapped for a new
  id, changes a man's role, Plan, View or switch with no line. Refuse a person's command that leaves an account gone
  unless the same command deletes his man or it is the timeline's verified replay (the Undo of Add a sign-in, + Add a
  person, Give access); and pair a new id with the same man's gone account.
- **R7-4 (Opus 1, HIGH):** a person's mark set on the LIVE roster inside a command without enlisting it is never seen:
  `state/people-settings-commit.ts`'s roster store signs itself with the SAVED roster (`signature: () => baseline()`),
  so `command/commit.ts` guardCheck never fires, and `perms.ts buildWorlds` reads unrecorded people from live
  `PEOPLE`. Make the signature read the live roster (as SR-005 asks of the scheduler store) and read an unrecorded
  person from the saved roster in `buildWorlds`. This touches every command that changes the roster — say in your
  hand-back which honest writers you checked enlist it.
- **R7-5 (Astra A2):** an admin can dress a manual suspension as the app's own posting run (a made-up posting marker),
  so it goes unsigned and owes no line. The app's posting signature must be the posting pass's alone.
- Also seen, label-shaped, lower: the retired-type check and the master mark's type check — make them ask the same.

## What must be true after
Every round-6 and round-7 proof still refused; each new proof red first, then green; every honest door, Undo and Redo
still passes; no older test's expectation changed except where a hand-made command must now carry what its door would
(keep its point; hand back any that cannot). Tests in `msq-s2-u2fix8-gate.test.ts` (new; add it to
`docs/file-map.md`). Checks: the nearby set `npx vitest run msq- acctlines postout notices perms onedoor src/undo/
quals-write reshape-plan-audit multi-sqn-fixread src/leavewar/ people-settings person-delete` and the type check. Hand
back as TEXT: each change and why, the doors checked, red/green, counts, what is left.
