Model: Opus 5.5 (claude-opus-5-5). This was a fresh, blind, narrow read of U6 fix round 5, read commit e95c2fa28, in D:/cx/u6r5-opus only. I saw no other reader's report or walk report, and nothing was pasted in after a compaction.

## Findings

**No confirmed finding.** I could not make anything this round changed fail through the app's own controls.

## What I read

- `raptor-port/src/ui/useraccess-model.ts`: `accessMark`, `accessChangedSince`, `lineOfHis`.
- `raptor-port/src/state/accounts.ts`: `rowsOf`, `readAccounts`, the new `accountRowsNow`, `accountsReadFrom` and `accessFactsOf`, `accountsLoad`, `writeAccounts`, `stampMoments`, `masterOf`, `accountsAfter`, `SEED`.
- What the count depends on: `src/command/commit.ts` (how changes are derived and recorded, and the record of changes itself) and `src/state/people-settings-commit.ts` (the settings records, and how a restore or a write puts a row back to "nothing", stored as null).
- The store's key naming in `engine/hooks.ts`: sign-in and grant rows are kept under plain names, never with a squadron in front, so `acctRowId` and `GRANT_PFX` match them.
- `src/state/undo-wire.ts`'s own row reader. It has the same name as the new export but is local to its file and imports nothing from the new code, so there is no clash.
- The callers in `UsersPanel.tsx`: `judgeRow` on every draw for the whole and archived rows, and the short row's Save.
- The e2e test "R4-3".

## Explicit negatives (checked, nothing found)

1. **The loader through the new reader.** `accountsLoad` now sets `ACCOUNTS_STORED` and then calls `accountsReadFrom(stored, warn)`. The `person` argument is left out, so `readAccounts` falls back to the live roster, as before. No stored rows gives `seedAccounts()` (empty when seeds are off). The way back from a lock-out still runs only on stored rows, adds the seed admin and lets it win every clash. Requests are still read after it.
   - Proof file `src/ui/zz-opus-proof-1.test.tsx`, "opus proof 3" (3 tests, green). On a never-saved store the list is the seeded list. After the first save it is `readAccounts` of the rows. After the Undo (the rollback's own reload) it is the seeded list again; after the Redo, the rows again. The lock-out path still adds `acad` and drops the account that clashes with it. A plain reload of a saved store matches its rows.
   - I found no caller whose reading changed. I cannot compare byte for byte with the old loader body: there is no history in this copy, and I did not look elsewhere.
2. **The count across the first save, its Undo and its Redo, all after the mark.** Rename, Undo, Redo, Undo: Hunter is not changed. The same holds for Saber (the master), Kestrel, Ranger and Hunter together. Osprey, whose own sign-in was renamed and the rename undone, does count as changed, which is correct.
   - Proof "opus proof 1", 3 tests, green.
3. **Through the page.** The short row (Kestrel has Hunter open, View picked; Saber renames Ranger, undoes, redoes; all unseen): Save writes View and no note. The whole row (Saber has Hunter open with a name typed; Kestrel renames Osprey, undoes, redoes): the row stays open, Save keeps the name, no note.
   - Proof "opus proof 2", 2 tests, green.
4. **Rebuilding the rows as they stood at the mark.** Going back sets each row to its "before", or removes it where there was none. Going forward removes a row on a delete or on a "nothing" after, otherwise sets the "after". This matches how changes are derived: one change per record per command, a removed row stored as null and read as absent by `rowsOf`. "Staged" changes are never used. The record of changes is never shortened in the app (only the test reset clears it).
5. **Reading with `person: () => undefined`.** This is deliberate: a man deleted since the mark still reads as changed by the command that took his sign-in. A deleted man's sign-in is removed in the same command, so no stored row can carry one into the clash rules.
6. **Which sign-ins count as his.** The set grows as his man gains sign-ins, so a sign-in newly made for him, moved onto him or moved off him differs. A new sign-in on another man is not counted. Comparing the sorted facts is deterministic.
7. **`accessFactsOf`.** It is the level reader's own account (including the day an admin role was given and the day of the link) plus the sign-in name and whether it is on. The moments, what he has read of his bell, `offBy`, `kept` and `masterFrom` are left out, which is the build's reading. The existing test of it passes.
8. **The way back from a lock-out, judged on today's state inside the count.** It reads today's homes and rights for rows as they stood earlier. It could only make a reading differ if one command turned "no admin can sign in" on or off. The master seed admin stays an admin whatever his home, and the lock-out guard stops anyone switching off the last admin, so I found no way to reach this with the app's controls. Noted, not a finding.
9. **Existing tests.** `src/ui/msq-s2-u6-d3101.test.tsx` runs 39 of 39 green. My proof file runs 8 of 8 green. Each was run alone with `npx vitest run <file>`.

## Not checked

- **The e2e test "R4-3" was not run.** It needs a build and the checks lock, and the brief forbids `npm run build`. Read only: the 700ms bound does separate the 120ms rest from the 1.5s fallback, and `press` returns straight after the click, so the clock starts at the press. Two notes:
  - The margin on a loaded slow PC is about 580ms, a fixed-time bound of the kind D87 warns about. About 1000–1200ms would still fail the wrong path (1.5s) with more room.
  - The file's header still says there is only "the one window" of fixed time; there are now two.
- I did not compare the new loader with its pre-round-5 text, because there is no history here.

## Tidiness note (changed lines only, filed for his ruling, not fixed)

1. **New work in a busy file:** `accounts.ts` takes three new exports. They are the store's own readers, so that is the right home; nothing there looks out of place.
2. **A feature-only branch in a shared flow:** none. The shared loader now calls the reader the count also uses, with no special case for the count.
3. **A helper that already exists:** the round says "no stored row means the seeded list" now has one home, in `accountsReadFrom`. But two other copies remain, both without the lock-out repair:
   - `accountsAfter` in `accounts.ts`: `rows.size ? … : seedAccounts()`.
   - `undo-wire.ts`'s own `accountRowsNow`, which also now shares a name with the new export.

   The rule for applying a change to a row ("delete or nothing after → remove, else set") is also written out three times: in `accountsAfter`, in `requestsAfter` and in the count.

Proof file: D:/cx/u6r5-opus/raptor-port/src/ui/zz-opus-proof-1.test.tsx