# Section 2, step U2 — fix round 12: the builder's brief (chat A217, written the morning of 29 Nov 26; NOT YET BUILT)

Round 11's read of four (`6b43ea8cd`) — every proof re-run by the host on the untouched tip and failing as claimed.
Reports, proofs and runs (outside the repo):
`C:/Users/User/AppData/Roaming/Claude/side-session-notes/local_3335d4ab-0253-45be-9ca2-94908fec50e0/a217/u2fix11read/`
— `{security,opus,fable,astra}/report.md`, `zz-*.test.ts` (Opus's import from `src/state/`), `host-repro-*.log`.
Readers still out when this was written are added at the foot (see the A217 block in `HANDOFF.md`).

**Builder:** a fresh Fable — the same family (a guarded write the gate never sees) came back after round 11's fix by
another road (his D2233). The shared rules: rounds 6–11's briefs in this folder.

## The faults
- **R11-1 (security S11-1 = Opus 1), CRITICAL:** a row written in a hand-made command's OWN BODY, before that command
  enlists the settings store, is never judged and is kept. Ranger (142's member) writes his sign-in row a master
  admin's, then enlists the settings store and makes a harmless change: ok, no change recorded; he then makes squadron
  152 and gives Mako Plan of 149 at the real doors. Hunter (142's admin, Plan of 149) the same on Osprey's sign-in
  (made 149's admin, nobody told) and on a right row (Mako holds Plan of 149, Kestrel untold). A made-up store enlisted
  under the key `settings` first makes the real one's enlist a no-op (security proof 2). Kestrel's bell switch for 149
  written off the same way silences the Plan line owed him (security proof 3 — round 10's S10-2 back). Cause, all in
  `command/commit.ts`: `enlist` takes the store's before-image at the moment of the call (`cloneRecords(store.records())`,
  `store.capture()`), and the settings store reads its live rows, so a row written first is already "before";
  `guardCheck` skips every enlisted store by key; `enlist` knows a store by key alone. Fix (both readers agree in shape):
  1. Keep the phase-2 whole-world snapshot on the transaction (`txn.guardBefore`, set right after `guardSnapshot()`).
  2. In `enlist`: a store whose key is a registered guarded store's must BE that store (`reg !== store` → refused,
     "a store enlisted as "<key>" is not that store"); one already enlisted under that key must be the same object.
  3. In `enlist`, for a registered store with a phase-2 entry: if its signature now differs from that entry's, record
     the entry with the phase-2 snap (so the rollback puts back the pre-apply state) and refuse ("store "<key>" changed
     before it was enlisted"). Opus warns: the scheduler store's capture is moved on purpose by `resyncBeforeEnlist`
     before it is enlisted (the posting pass, Post out, restore) — compare signatures, not captures, or exempt that one
     road by name; prove no honest press is refused.
  4. Belt (Opus): the settings write hook refuses a settings record written inside an apply that has not yet enlisted
     the settings store ("A setting is written only after its command has joined the settings store"); the group hook
     the same. Every honest writer enlists first (`commitSettingsIntent`, `commitPeopleSettingsIntent`,
     `person-delete`, the Leave War's archive, restore, Post out and posting-pass commands) — confirm.
- **R11-2 (Opus 2), MEDIUM, same cause, the roster:** Ranger changes Kestrel's person in memory, calls the exported
  `finishPeopleWrite()` (it moves the roster baseline), then enlists the people store and makes his own honest change —
  passes; Kestrel's next save writes the forged field into his saved row. Fix: step 3 covers the people store (its
  capture reads the moved baseline — the signature check against the phase-2 entry catches it); and
  `finishPeopleWrite` throws unless the people store is enlisted in the running command.

## What must be true after
Every round-6 to -11 proof still refused and every honest-press proof still saved; the new proofs red first, then
green (`state/msq-s2-u2fix12-gate.test.ts`, new, in `docs/file-map.md`); round 10's honest flows
(`u2fix10read/fable/zz-fable-explore-4`) 9/9; the whole suite by the host, the two browser files
(`users-fit`, `msq-job2`) with it. Hand back as TEXT: each change and why, every honest command that writes before it
enlists (expected none) and how you know, red/green, counts, what is left.

## Added (10:58): the fresh Fable reader — all reproduced (`u2fix11read/host-repro-fable.log`)
- **Fable 1 = R11-1** (a third reader). Its trial of a narrower step 1 — `isWritingOwnChanges(ownStore)` true inside
  apply only when THAT object is already enlisted; `guardCheck` skips a store only when the enlisted object IS it;
  `enlist` refuses another object under a guarded store's key — turned its proof green with ten nearby files still
  green (`fable/trial-fix-commit.diff`). Choose between it and the security reader's signature check (or both), and say
  which.
- **R11-3 (Fable 2), CRITICAL:** a key OBJECT whose `toString()` answers `'zz-harmless'` first and `'account:<id>'`
  after is judged under one name and stored under the other — a sign-in or a right written bare with no command
  (`state/people-settings-commit.ts` ~418 judges `localOf(String(key))`, then `raw(key, v)` passes the object on and
  `engine/hooks.ts rawStoreSet → storedKey` calls `String(k)` again). Fix: `store.set` turns the key into a string ONCE
  and hands the hook that string and a raw writer pinned to it (`fable/trial-fix-hooks.diff`, tried green); the same in
  `store.get`, `store.group`, `settingsStore.write`.
- **Fable 3, filed, not this round:** the guards' own setters (`setSettingsWriteHook(null)` and the rest, `invariants()`
  returning the live list) switch them off — [GATE-APP-ACTOR-DOORS], the class of S8-5.
- Astra's read of round 11 (checked 11:25, 29 Nov): stopped by its service as a "cybersecurity risk" with no report
  saved (`…/u2fix11read/astra/run.log`); not run again (his D2953), listed in `[NO-ASTRA-LIST]`. Nothing to add.
- **Built by:** a fresh Fable, from 29 Nov 26 about 11:30, on his "go".
