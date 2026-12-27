I am Opus 5.5 (claude-opus-5-5), the security reader (D1411), on fix round 5 only.

# Security read of U6 fix round 5: the reshaped count behind the D3101 Save guard

**No holes found.** Through the app's own controls I could not get another admin's change past the reshaped count. I also found no change in how sign-ins are read at load or after an Undo or Redo. My proofs are all green; none failed.

## What I read
- **The count and its mark:** `raptor-port/src/ui/useraccess-model.ts`.
- **The store's reader:** `raptor-port/src/state/accounts.ts`, covering the new reader, the loader that now calls it, the row-level reader underneath, the level reader, the access facts, the sign-in write and the Save.
- **Where the record of changes is kept and how each change is recorded:** `raptor-port/src/command/commit.ts` and `raptor-port/src/state/people-settings-commit.ts`.
- **The two places the count is asked:** `raptor-port/src/ui/UsersPanel.tsx`. One is the short row's Save; the other is the whole row and the archived row on every draw.
- **The browser test change:** `raptor-port/e2e/msq-s2-u6-band.spec.ts`, "R4-3". Only a timeout was added; it has nothing to do with security.

The count can only refuse a Save. It never lets one through. So the only hole it could open is missing a real change, and that is what I probed.

## Explicit negatives, each with its proof
Proof file: `D:/cx/u6r5-sec/raptor-port/src/ui/zz-security-proof-1.test.tsx`. Result: 8 passed of 8.

- **S1 — the count reads sign-ins exactly as the app holds them.** I compared the count's reading of the stored sign-ins with the app's own list at five states:
  - a store that never saved sign-ins
  - after its first save
  - after that save's Undo
  - after its Redo
  - after a man is deleted

  Each was equal.
- **S2 — the loader after Undo of the first save.** The seeded list comes back byte for byte. Saber, Hunter, Ranger, Kestrel and Osprey each sign in with their own passwords as their own man, and the undone name no longer signs in.
- **S3 — another admin's change to the man, made as the store's first save and then undone by that admin, is still a change.** This is the case round 5 reshaped. It holds for:
  - a rename then Undo
  - switching his sign-in off then Undo
  - a rename, Undo, the row opened, then Redo

  On screen: Kestrel (149's admin) opens Hunter (142's admin) in the folded 142 group and picks View of 149. Saber (master admin) renames Hunter, which is the store's first save, and undoes it. Kestrel opens "▸ 150" and presses Save. The result: nothing is written, Hunter keeps his Plan of 149, the note is said once and the row closes.
- **S4 — a sign-in moved off a man, or onto him.** Saber links Ranger's (142's member) sign-in to another 142 man who had none. The count reads it as a change for both men, because the man a sign-in belongs to is part of what it compares.
- **S5 — the count does not refuse when nobody changed the man.** I took Hunter's mark on a store that never saved sign-ins. Saber then renamed Osprey (149's member), which was the first save, and ended Ranger's View of 149. Both were undone and one was redone. Hunter's Save is not stopped.
- **Regression runs:**
  - The D3101 test file: 39 of 39 passed.
  - The loader and Undo tests, run together (`src/state/accounts.test.ts`, `msq-fix2-undo-right-lock.test.ts`, `msq-fix2-undo-jam-plan-lost.test.ts`, `multi-sqn-job2-lock.test.ts`, `person-delete.test.ts`): 74 of 74 passed.

## Checked by reading, nothing found
- **The loader for every caller.** The loader now reads through the new reader without naming a roster. The old default, today's roster, still applies, so a deleted man's sign-in is still dropped at load. "No row stored" still means the seeded list, with none on a shared store. The way back from a lock-out (the seed admin put back where no admin can sign in) is unchanged. The other readers of stored sign-ins call the row-level reader directly, so this round does not change them.
- **The rebuild of the rows as they stood when the row opened.** Every write of a sign-in row goes through a recorded command; any other write is refused. Each recorded change carries what the row held before, with "no row" handled both ways. Sign-in rows are shared by every squadron, so switching squadron cannot change what the rebuild sees. The record of changes is never trimmed or cleared in the app; only a test reset clears it.
- **The walk does not alter the record of changes.** It only holds references to the recorded rows, and nothing in the reading changes them.
- **What the count compares covers everything the Save sends.** The short row sends one line. The whole row sends his role, the master admin switch, his lines and his sign-in name. All of these are compared. Fields the Save takes from the stored sign-in as it is at the moment of saving (the moments, what he has read of his bell, the kept Plans, the day the master admin switch was given) cannot carry an old value back.
- **The lock-out repair in the count's past readings uses today's roster.** It could only hide a change in a state where no admin anywhere can sign in. The app's last-admin guard refuses that state, so it is not reachable through the app's own controls.

## Not checked
- This copy has no history, so I could not compare the old loader line by line. I judged it by behaviour instead (S1, S2 and the 74 tests).
- I ran no browser walk.
- Data already stored was left out (D56).

## Tidiness note (D489), filed for his ruling, not fixed
1. **A busy file gains a job.** `accounts.ts` now also exports a reader whose shape (a set of rows, an optional roster) was made for the Admin → Users count. It is still the loader's own body, so this is acceptable.
2. **Something one feature needed sits in a shared path.** Every load now goes through a reader built for that one count. The loader turns the rows into a lookup and the reader turns them back into a list. This is harmless.
3. **A helper that already exists.** The Undo wiring (`src/state/undo-wire.ts`) has its own private helper with the same name as the new export, `accountRowsNow`, doing nearly the same thing, and `src/state/acctlines.ts` reads the same rows by hand. Both read stored sign-ins without the "no row means the seeded list" rule. That is two names for one reading, and a second way of reading sign-ins of the kind this round removed from the count.

Rulings: none this session.