# Section 2, step U2 — fix round 10: the builder's brief (chat A217, 29 Nov 26, the night run)

Round 9's read of four (the reshape, `481c0e6df`) found two faults — each found by two readers independently (the
security reader and the fresh Opus); the fresh Fable found no hole; Astra was stopped by its service before a claim
(his D2232: accepted, listed partial). The host re-ran every proof on the untouched tip and each fails as claimed.
Reports, proofs and runs (outside the repo):
`C:/Users/User/AppData/Roaming/Claude/side-session-notes/local_3335d4ab-0253-45be-9ca2-94908fec50e0/a217/u2fix9read/`
— `{security,opus,fable}/report.md`, `zz-*.test.ts` (Opus's import from `src/state/`), `host-repro-*.log`.

**One builder: a fresh Fable** — R9-2 is round 8's R8-7 come back by the same road (his D2233); R9-1 rides with it
(small, high risk). Worktree `C:/Users/User/projects/Raptor/.claude/worktrees/a217-s2-users`. **Commit nothing, push
nothing, switch no branch, stash nothing, no build, no full suite**; the host commits and runs the whole suite. The
shared rules: rounds 6–9's briefs in this folder (round 9's last section wins over its own rules).

## The faults
- **R9-1 (security S9-2 = Opus 2), HIGH:** a sign-in row written bare, outside every command, is kept, and round 9's
  gate — which takes the stored row as the evidence — trusts it at once. `store.set('account:'+Osprey, {...row,
  role: 'admin'})` makes Osprey 149's admin with no line; Hunter (142's admin, Plan of 149) marks his own row
  `master: true` bare, then runs "+ New squadron" (master-only, D2191) and gives Mako Plan of 149; Ranger (142's
  member) writes his own row admin and master, bare, and is both at the next load. Cause:
  `state/people-settings-commit.ts`'s settings write hook (~410–429) refuses a bare write for the squadron rows, rights,
  homes, the flying plan, the SANS calendar, the members' filing switch and read records, but not `account:`,
  `accessreq:`, `reqseen:` — line ~428 writes any key outside `SETTINGS_KEYS` raw. Fix: refuse those three prefixes
  outside a command beside the existing ones ("A sign-in is written only by its own command"); confirm every honest
  writer (`accounts.ts writeAccounts`, `writeReqs`, `markRequestsSeen`, and boot, seed and hydrate) writes them inside a
  command — a writer found outside one goes through `commitProjection`, never an exempted prefix.
- **R9-2 (security S9-1 = Opus 1), MEDIUM:** a member saves admin-only marks on his own row — sets his Management tick
  (`quals.mgmt`, D1510), or back-dates his SANS start (`sanFrom`/`sanWas`, D2313, D2340) — in memory, calls the exported
  `resyncPeopleBaseline()`, then makes an honest press on his own row: saved. Cause: `perms.ts personBeforeViolation`
  holds a recorded person's before-image to his stored row in nine fields only (`PERSON_GATE_FIELDS`, ~4094), while the
  rules read more — `OWN_ROW_ADMIN_ONLY` (`quals.mgmt`, `archivedOn`, `archivedWho`, `deletedFrom`), the SANS-days rule
  `sanSig` (`sanFrom`, `sanWas`), `PASS_FIELDS` (`sanQ`, `sanBy`, `archivedOn`), `DELETE_MARKS`. Fix: build
  `PERSON_GATE_FIELDS` from the gate's own reader lists (every `OWN_ROW_ADMIN_ONLY` reader, `sanSig`'s values, every
  `PASS_FIELDS` entry, `DELETE_MARKS`, plus today's nine) so the two cannot drift, and a test that fails if a reader is
  added to a rule but not to the list. Not the whole row: the boot mints `ord` in memory.

## Known, not this round
Both readers' notes stay out: the app's own move telling reads memory in its writer and its `account.told` branch, and
the history's write guard reads the accounts list — [GATE-APP-ACTOR-DOORS] and the database step; the lock-out
fallback's seed admin judged by his stored row reaches only data already stored (D56).

## What must be true after
Every round-6 to -9 proof still refused and every honest-press proof still saved; the four new proofs red first, then
green (in `state/msq-s2-u2fix10-gate.test.ts`, new — add it to `docs/file-map.md`); the honest presses the fresh Opus
and Fable pressed (`u2fix9read/opus/zz-opus-proof-{1,2,5}`, `fable/zz-fable-explore*.test.ts`) still pass. Checks: the
nearby set of round 9's brief by path filters, and the type check. Hand back as TEXT: each change and why, every writer
of the three prefixes and where it runs, the field list as built, red/green, counts, what is left.
