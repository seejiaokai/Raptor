# Section 2, step U2 — fix round 13: the builder's brief (chat A217, 29 Nov 26 afternoon)

**NOT BUILT — FILED (his D2955, 29 Nov 26, "Ok c"):** every road below needs code typed into the browser's developer
tools, and at the database step the app's own roles are the only lock (the IT side's answers of 8 Nov 26; D1751), so a
determined person could go round the app altogether. These five, and the sixth at the foot, are kept here with their
written fixes for the database step's design of access (`OUTSTANDING.md` [DB-SECURITY-ROLES]) and the one full
security review before that step (D1411). U2 merged into the batch without them.

Round 12's read of four (`6af2aca1a`) — every proof re-run by the host on the untouched tip and failing as claimed.
Reports, proofs and runs (outside the repo):
`C:/Users/User/AppData/Roaming/Claude/side-session-notes/local_3335d4ab-0253-45be-9ca2-94908fec50e0/a217/u2fix12read/`
— `{security,opus,fable}/report.md`, `astra/finding1-saved.md` (Astra was stopped by its service after one finding;
not re-run, his D2953), `*/zz-*.test.ts`, `host-repro-*.log`. Round 12's builder report: `…/a217/u2fix12build/`.

**Builder:** a fresh Fable (his D2233 — the same family, a before-image the gate trusts that the body made, came back
by new roads). The shared rules: rounds 6–12's briefs in this folder.

## The faults (one root, found by all four readers: the gate trusts a before-image the command's own body supplied)

- **R12-1, HIGH (Opus 2):** a store of the command's own making, under a fresh key, records a change of Kestrel's
  (149's admin) own sign-in row whose before-image carries the master admin mark; `perms.ts actorRowBefore` (~1737)
  and `buildWorlds` (~2274) take the actor's account from that change, so Kestrel gives Mako (150's admin) Plan of 142
  at the real door, saved. Cause: `command/commit.ts enlist` lets any unregistered object join and record changes in
  any collection, and the gate never asks which store a change came from. **Fix (Opus's steps 1–5):** a sealed map in
  `commit.ts` from each store object to the collections it owns, filled at registration (the guarded stores, plus the
  enlisted-but-unguarded ones — `weekstashStore`, `lw.hist` and any other found by reading every `enlist` site), the
  per-squadron calendar and Leave War kept-copy stores added by their own factories; `enlist` refuses any object not
  in the map, under any key; `deriveChanges` refuses a change in a collection its store does not own;
  `registerGuardedStore` refused after start-up except from those factories; belt: `actorRowBefore` and `buildWorlds`
  read `mine.before` only from a change the settings store recorded. Closes Opus 1b and security 1-C too.
- **R12-2, MEDIUM-HIGH (security 1 = Opus 1):** Hunter (142's plain admin, no right in 149) rewrites or empties a
  saved 149 planning note through his own delete of Ranger — the note's before-image made up (A: the exported
  `keepPlan` replaces the kept copy before the real Delete door; B: `storedPlan('u149')` loaded, `put` before the
  enlist, `loadsAsItJoins` skipping round 12's test; C: R12-1's road). Cause: `perms.ts deleteStripsOnly` (~1677)
  judges the strip against the change's own before-image, never the stored row; the stored-row probe covers only
  `inputs`, `notices`, `people`. **Fix:** `StoredRowProbe` widened to `'plan'`; `storedRowViolation` maps `plan`
  changes as it does inputs (the stored row put in as `before` and the second pass run; no stored row but a non-null
  before = never saved); `deleteStripsOnly` then reads the real note. `plan-foreign.ts`: `put`, `drop`, `write` refused
  unless the store is enlisted (only `load` before the join); `load` builds from the whiteboard rows whenever wired,
  never `KEPT` (a display cache only), and `person-delete.ts stripOtherCalendars` scans the same stored rows;
  `keepPlan` not exported beyond `state/store.ts`, or guarded. The same for `leavewar/state/foreign.ts` `setPost`,
  `dropRec`, `dropEntry` (Opus: the gate's lwx delete rule reads `b.pid`, `b.date`).
- **R12-3, MEDIUM (Astra 1 = Fable 2):** a page sets `loadsAsItJoins = true` on `peopleStore` (or any unfrozen store)
  and round 12's enlist test is skipped. **Fix (Fable's):** a private `WeakSet` in `commit.ts`, filled in
  `registerGuardedStore` from the mark as it stands at registration; `enlist` asks the set, never the property;
  `Object.freeze` `peopleStore`, `schedStore`, `lwStore`, `roleStore` and what both kept-copy `makeStore`s return (check
  no test spies on them; round 9's test that assigns onto `peopleStore` is handed back or given its door, its point
  kept).
- **R12-4, MEDIUM (Fable 1 = security 2):** the Leave War store passes round 12's enlist test on a persist counter:
  `installDemoOil`/`installDemoBalances`/`installDemoCounters`/`remapPersonKeys`/`lwHistInit` move world and image
  without moving `LW_SIG`, and `capture` returns `LW_BASELINE` by reference (a change in place moves it and phase 2's
  snapshot together; a body's write survives a throw). Ranger's back-dated pending bid is saved unjudged. **Fix:**
  `capture` a copy by value; Fable's `stoodAs?(preSnap)` on `EnlistableStore`, the non-string branch of `stoodAsBegun`
  asking it (no signature clause where the image is not a string); `lwStore.stoodAs` true when the image is the
  snapshot, or equal to it outside `lw.postouts` with every posting saved (the posting pass's
  `revertUnsavedPostOuts()` road — prove it with a stray posting in memory); `lwHistInit` and the four installers throw
  inside a command (`cmdIsCommitting()`).
- **R12-5, LOW (security 3 = Fable 3 = Opus 3):** Ranger changes Kestrel's person in memory with no command (and may
  call the exported `resyncPeopleBaseline()`); Kestrel signs in on the same page and his own next save carries the
  field. **Fix:** `resyncPeopleBaseline` runs only at boot, hydrate and unit reset (refused inside a command, and after
  boot outside those callers); `resetSession` calls `revertUnsavedPeople()` whenever the signed-in person changes, and
  puts the schedule's unsaved edits back the same way if it can be done without touching an honest flow.
- **Filed, not this round (security's note, Fable 3 of round 11):** a bare write one level below `store.set` — the
  storage backend's `setItem`, or the exported `setSettingsWriteHook(null)` — needs no command and cannot be closed in
  the browser: [GATE-APP-ACTOR-DOORS], for the database step's design of access (no server check stands there either:
  the app's own roles are the only lock — data-model §11's note of 8 Nov 26, D1751, his D2955).

## What must be true after
Every round-6 to -12 proof still refused and every honest-press proof still saved; round 12's new proofs red first,
then green (`state/msq-s2-u2fix13-gate.test.ts`, new, in `docs/file-map.md`); round 10's honest flows 9/9; the nearby
set (round 12's filters plus `plan-foreign`, `foreign`, `person-delete`, `leavewar`) by path filters under the lock.
Hand back as TEXT: each change and why; the map of stores to collections and how you found every enlist site; every
honest command your new refusals could touch and how you know none is refused; red/green, counts, what is left.
