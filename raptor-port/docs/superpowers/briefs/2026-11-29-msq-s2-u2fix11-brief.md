# Section 2, step U2 — fix round 11: the builder's brief (chat A217, 29 Nov 26, the night run)

Round 10's read of four (`c5ebaa86a`) — every proof re-run by the host on the untouched tip, failing as claimed.
Reports, proofs and runs (outside the repo):
`C:/Users/User/AppData/Roaming/Claude/side-session-notes/local_3335d4ab-0253-45be-9ca2-94908fec50e0/a217/u2fix10read/`
— `{fable,security,…}/report.md`, `zz-*.test.ts`, `host-repro-*.log` (the security reader's `fix-1-prototype.mjs` is
the fix it tried, put back after). Any later reader's findings are added at the foot before the build starts.

**One builder: a fresh Fable** — R10-1 is round 10's R9-1 come back by another road (his D2233). Worktree
`C:/Users/User/projects/Raptor/.claude/worktrees/a217-s2-users`. **Commit nothing, push nothing, switch no branch,
stash nothing, no build, no full suite** (the nearby set under the checks lock is yours; release it the moment it
ends). The shared rules: rounds 6–10's briefs in this folder.

## The faults
- **R10-1 (Fable 1 = security S10-1), CRITICAL:** round 10's "a sign-in is written only by its own command" — and the
  same refusal of every guarded row (squadron rows, rights, homes, the flying plan, the SANS calendar, the members'
  filing switch, read records) — is passed by a raw write from code that runs AROUND a command but outside the part the
  gate records: a `deferEffect` (Ranger, 142's member, made himself a master admin, then made a squadron and gave
  Plan of 149; Hunter, 142's admin, wrote Mako's Plan of 149 right, nobody told), an `onCommit` listener (Kestrel made
  Osprey 149's admin, nobody told), an `onPipelineBegin` hook (the write lands before the before-image, so round 9's
  gate trusts it as saved). Cause: the settings write hook (`state/people-settings-commit.ts`, ~422–445) refuses only
  when `!isCommitting()`, and `command/commit.ts isCommitting()` is true for the whole pipeline (reducer and post
  phases). Fix (both readers', the security reader's prototype tried green on 14 nearby files):
  1. `command/commit.ts`: a flag `restoring`, true around `rollback(txn)`'s restore loop and around `guardCheck`'s
     `rec.store.restore(rec.snap)` (try/finally; reset in `dispatch`'s finally and `_resetCommandEngine`); export
     `isWritingOwnChanges = () => active != null && phase === 'reducer' && (applying || restoring)`; re-export it from
     `command/index.ts`.
  2. In the hook, every guarded-row refusal tests `!isWritingOwnChanges()` instead of `!isCommitting()`.
  3. The hook's fall-through: `if (isWritingOwnChanges() || !SETTINGS_KEYS.includes(k)) { raw(key, v); return }`, then
     `commitSettings(...)` — so a known setting written outside a command's own body becomes its own judged command
     (closes **R10-3**, Fable 3: a member's `deferEffect` overwrote 142's Logic settings unjudged). The suite must show
     no honest effect writes a setting raw in the post phase; if one does, hand it back.
  4. The same guards elsewhere: `state/units.ts` (~213, 414, 422, 431), `state/person-delete.ts` (~192),
     `state/roster-add.ts` (~126) — `isCommitting()` → `isWritingOwnChanges()` where they guard a write.
- **R10-2 (security S10-2), MEDIUM-HIGH:** a bare `store.set('bellsqn:kes9', {u149: false})` by Hunter switches off
  Kestrel's (149's admin) bell for his own squadron, so the "Given Plan of 149" line owed him never shows — and with one
  squadron he has no Show row to switch it back. Cause: `bellsqn:` (like `seen:`, `apprseen:`, `lwseen:`) is a
  `SETTINGS_ROW_PREFIXES` row but not refused bare. Fix: refuse a bare write of every `SETTINGS_ROW_PREFIXES` row
  outside a command's own body (each has its own command); confirm each one's writer runs inside one.

## Known, not this round
Fable 2: one exported call (`setStoredRowProbe(null)`, `setStoredRowsWhole(false)`) switches the saved-row test off —
the class of the security reader's S8-5 (rewriting the gate's own evidence in memory), filed under
[GATE-APP-ACTOR-DOORS] for the security review before the database step.

## What must be true after
Every round-6 to -10 proof still refused and every honest-press proof still saved; the new proofs red first, then green
(`state/msq-s2-u2fix11-gate.test.ts`, new — add it to `docs/file-map.md`); Fable's `zz-fable-explore-4` (nine honest
flows with the saved copy wired) still 9/9. Checks: round 9's nearby set by path filters plus `bell-switch`, and the
type check. Hand back as TEXT: each change and why, every writer of each guarded prefix and the phase it runs in,
red/green, counts, what is left.

## Added before the build (09:25): the fresh Opus reader
- **Opus 1 = R10-1** (a third reader, the same root): an `onCommit` subscriber or a begin hook writes Ranger's row an
  admin's and a master admin's around his honest note; he then gives Mako Plan of 149 and makes squadron 152; a right
  row the same (`u2fix10read/opus/zz-opus-proof-1`, 4 red). Its trial fix — `isApplyingCommand()` (the reducer phase,
  inside the command's own apply) plus a `SETTINGS_RESTORING` flag around `restoreSettings`, the guarded lines testing
  `!(isApplyingCommand() || SETTINGS_RESTORING)`, the end of the hook keeping `isCommitting()` — passed 731 tests in 24
  nearby files (`opus/trialfix-regress.txt`). It and the two readers' form agree; choose one, and say which. Note its
  point 4: Opus kept the raw-or-command decision at the hook's end on `isCommitting()`; R10-3 (Fable 3) needs it moved
  to "inside the command's own body" — do that, and show the suite holds.
- **Opus's note, filed, not this round:** a session's role changed in memory (`SESSION.role = 'admin'`) is taken as
  his role in force at home, so a member demoted 142's admin (`opus/zz-opus-proof-3`) — the class of
  [LAPSED-SESSION-DOORS], whose "cannot happen today" holds only without page code; at the database step the role is
  the server's.
- Astra's read was still running when the build started; its findings, if any, go to the next round.
