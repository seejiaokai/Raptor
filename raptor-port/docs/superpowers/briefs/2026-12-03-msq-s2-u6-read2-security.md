Model: Opus 5.5 (claude-opus-5-5). Seat: the security reader (D1411), brief §8, a narrow read of fix rounds 2 and 3 (c5bbc8d11..04d3d97a1, raptor-port/src). I read the range with `git diff` from the worktree's history because the copy has no .git; I did not open any other reader's or walker's report. I wrote no report file in the scratchpad: your instruction to work only in D:/cx/u6r3-sec and give the report as my final message overrides brief §7.

## Findings: none (no security hole in what these rounds changed)

## Proofs run (in D:/cx/u6r3-sec/raptor-port/src/ui/)

**zz-security-proof-1.test.tsx: 11 of 11 pass.**
These are D3101 roads the shipped tests do not name. In each, another admin's change to the man's access is reversed before the admin presses Save. Every case gives the same result: nothing written, no command recorded, the note said once, the row closed.
- **The short row, on each surface** (the ▾ 142 fold, the "From other squadrons" block, "View only"):
  - his sign-in switched off then on;
  - his Plan or View of 149 ended then given back;
  - on the fold and the block, his master admin mark given then taken. Ranger is a member, so he cannot be made master; "View only" has no such case.
- **The whole row** (Osprey, a new sign-in name typed): switched off then on, and made admin then member again, both landing before the next draw. The name stays as it was.
- **The short row:** Hunter's sign-in put on a 142 man with no sign-in, then put back.

**zz-security-proof-1c.test.tsx: the control.** It is the same file with the guard's count of changes switched off. 8 of 11 then fail: every case whose end state equals its start state. So the proofs depend on the count (fix round 3's Astra 2 / R-1 fix). The 3 that still pass are the master-mark and re-link cases. Those drop his lines for good, so the simple before/after comparison catches them as well.

## What I checked and found sound (by reading, unless a proof is named above)

**The D3101 guard's count of changes**
- Account and grant rows both live in the `settings` collection: the collection the count filters on, and the one the gate reads (perms.ts, acctlines.ts).
- Grants name their account by the account id (`validGrant`, `grantsIn(r, acct.id, …)`). The count's set of his accounts matches that, and it includes any account whose `pid` was his before or after a change.
- `acctFacts` covers every account field that changes access: pid, name, role, adminOf, master, on.
  - `adminFrom` moves only with `adminOf`; `kept` moves only with the master mark; `offBy` moves with `on`.
  - Home rows can change today's lines only on a day not yet begun, and those are refused, so leaving them out of the count opens nothing.
- The record of changes is only ever added to in the app. The only thing that empties it is the test-only reset. Admin → Data's "Clear edit history…" does not touch it. So the "record shorter than the mark" case cannot happen through the app's controls, and if it did, the guard reads it as changed.
- Undo and Redo go through the same commit path, so they are recorded and counted.
- There is no cross-tab sync, so nothing writes the store outside the record.

**Every writer on a row**
- The short row's line press only sets a pick; its only write is Save, which now asks both checks.
- "Edit on 142 →" writes no access.
- The whole and archived rows' writers (Save, Suspend/Enable, Give sign-in, Archive, Delete, Restore, Save name) all go through `askAgain` → `judgeRow`, which now asks the count for those row kinds.
- The mark is taken again only at a fresh opening and by Save name's `ownWrite`. Save name runs synchronously after its own `askAgain`, so no change can slip in between and be swallowed.

**The incoming tag and the as-of-today count**
- A fold row of another squadron's man shows only the arriving tag (the one D3128 rules), never the "posted out …" tag.
- `postedOutStays` feeds only `todayCount`, so it shows a heading number and nothing about any one man. The day it uses (the posting date plus one) matches the row tag's date.

**The left column's list and the jumps**
- `useWide()` in AdminPage only draws the page again when the width changes. Nothing new is drawn and no new data is read.
- The fix round 2 tests already pin that the pad and the band come and go correctly when the window is drawn across the breakpoint.
- The landing kept as "spent" only ever hides a landing, never adds one.
- The jump clocks were reworked, but they change only timing and which jump is lit. None of them writes, opens a door or closes a row.

**Nothing left on another page or another person's session**
- The scroll-anchoring switch (`useListRemade`) is removed on unmount; a shipped test pins it.
- The keys' lift `lower()`, now with its sticky-parent skip, runs only while the root pad is above zero, which is only on Admin → Users. Other pages are unchanged.
- The two landing counters live only inside UsersPanel and go with it.

## What I could not check
- A real browser or phone: the column on Squadrons, Squadron config or Data; a phone turned; the page zoomed.
- A real sign-out followed by another sign-in in the same tab, beyond the unmount the tests cover.
- Two real devices: the app has no shared store yet, so "another admin" can only be proven in one session, as the shipped tests do.

## Tidiness note (D489), filed for his ruling, not fixed
1. **A new job in a busy file:** useraccess-model.ts, a screen-words and model file, now reads the command layer's record of changes and the stored row shapes of accounts and grants. That job belongs with the account readers in state/.
2. **A branch for one feature in a shared flow:** `judgeRow`, the one judge for every row, now carries a row-kind branch for the count. The short row asks the count only at its Save, the others on every draw. That is deliberate and commented, but it is a second rule inside the shared judge.
3. **A helper that may already exist:** `accessChangedSince` walks the record and picks out account rows itself. state/accounts.ts (`rowChanges(changes, ACCOUNT_PFX)`) and state/acctlines.ts already do the same.

Rulings: none this session.