# Section 2, step U2 — fix round 7: the builder's brief (chat A217, 29 Nov 26, the night run)

The read of four over fix round 6 (tip `a650a8560`, app code as at `024152eae`) found five faults; the host re-ran
every proof on the untouched tip and each fails as its reader said. Reports, proofs and the host's runs (outside the
repo): `C:/Users/User/AppData/Roaming/Claude/side-session-notes/local_3335d4ab-0253-45be-9ca2-94908fec50e0/a217/u2fix6read/`
— `{astra,fable,opus,security}/report.md` and their `zz-*.test.ts` proofs, `host-repro-*.log`.

**One builder: a fresh Fable** — the "untold move" fault came back after round 6's fix (his D2233). Worktree
`C:/Users/User/projects/Raptor/.claude/worktrees/a217-s2-users` (branch `a217-s2-users`). **Commit nothing, push
nothing, switch no branch, stash nothing, no build, no full suite** — the host commits by path and runs the checks.

Read first: round 6's brief, `raptor-port/docs/superpowers/briefs/2026-11-28-msq-s2-u2fix6-brief.md` — its shared rules
(the rulings D2908, D2626, D2251, D2903, D2907, D2910, D2911; what is not a fault; U2L's lines not built yet;
red first; comments say why; the readings check; the docs to keep true; the checks by path filters; hand back as
TEXT) all stand for this round. Then the five reports.

## The faults — one root: what a hand-made command can change that the gate does not read

- **R6-1 (Fable 1, security 1, Opus 1 — medium):** a person's `people.edit` setting the mover's placeholder mark
  (`special`) — or a truthy non-`true` `deleted` (`1`) — passes the gate; `acctlines.ts moveTellingsOwed` then owes
  him nothing, so 149's admins and he are never told; with the mark on, the narrow rule no longer guards a delete.
- **R6-2 (security 2 — medium):** the same mark lets an admin end a man's View or Plan with no line (B3 skips a
  placeholder after the command), then clear it.
- **R6-3 (all four — low/medium):** a hand-made account role change on the move day (the role door's own command
  with tell-first switched off, or a raw `account.update`) passes, and the mover's own "Made a member: you moved to
  150" is lost (`movedParts` reads today's stored role for the day before the move).
- **R6-4 (Opus 3 — low, master admin only):** one hand-made `account.add` making a new sign-in AND its Plan of 149
  owes no line — B3's loops skip an account missing on either side.
- **R6-5 (Astra 1 — medium):** a hand-made command labelled `origin: 'restore'`, with no Undo or Redo behind it, gives
  Plan with no lines — B3's completeness runs only for `origin === 'user'` and the restore exemption is taken on the
  label, not on the timeline's replay verification (`REPLAY(env)`).

## What must be true after
1. No person's command writes or clears the placeholder mark, nor a `deleted` that is not exactly `true` or absent —
   the system, `remote`, `seed` and a VERIFIED replay apart (no door writes `special`; only the seeded ALL / ALL AVAIL
   carry it). Every reader of `deleted` the gate asks for these rules reads it as the writer does.
2. **One general rule replaces the narrow rule's list** (the readers' common fix): for a person's command, work out
   the moves owed before (`noticesBefore`, the rows, accounts and people before) and after (the bell as the command
   leaves it, the rows, accounts and people after) with the one body `moveTellingsOwed`; refuse where a line owed
   before — the mover's own lines, at least; the squadron readers' audience may change by D2908, do not compare it —
   is neither owed after nor written by this command, unless `moveHeld` holds for that move. Delete, account removed,
   re-link, a role or admin-record change, a mark — one rule. Every honest door tells first, so it passes; prove it.
3. B3's account and Plan loops read a sign-in the command creates as holding nothing before (R6-4); a person not a
   placeholder or deleted BEFORE the command is not skipped for being one after (R6-2's belt).
4. The B3 completeness and every round-6 exemption granted to a restore ask the timeline's replay verification for
   the records they exempt; an unverified "restore" is judged as a forward command (R6-5). Check what other
   round-6 rules exempt `origin: 'restore'` by its label alone, and close those the same way.
5. Every legitimate door, Undo and Redo still passes — name the doors you checked.

**Tests:** the readers' proofs (in each reader's folder) adapted into `msq-s2-u2fix6-gate.test.ts` (or a new
`msq-s2-u2fix7-gate.test.ts`, then add it to `docs/file-map.md`), each red first, with their controls; then the
nearby set `npx vitest run msq- acctlines postout notices perms onedoor src/undo/ quals-write reshape-plan-audit` and
the type check. **Your files:** `state/perms.ts`, `state/acctlines.ts`, `state/notices.ts`, the gate test files, and any
older test a now-refused hand-made command needs to carry what its door would (keep its point and verdict; hand
back any that cannot); docs only where your change makes a line untrue.
