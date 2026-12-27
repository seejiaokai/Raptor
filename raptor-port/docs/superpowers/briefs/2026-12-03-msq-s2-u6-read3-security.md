Model: Opus 5.5 (claude-opus-5-5). Seat: the security reader (D1411). This was a narrow read of fix round 4 only. I worked only in D:/cx/u6r4-sec. I did not open any other reader's report or the Astra log, and I did not compact.

**Result: no hole found in fix round 4.** Nothing this round changed lets a Save, a line press or any other writer give or keep a right that another admin's change took or changed. The jumps' new timing writes nothing and shows nothing new.

Proof file: `D:/cx/u6r4-sec/raptor-port/src/ui/zz-security-proof-1.test.tsx`. I ran it alone with `npx vitest run`: 7 passed out of 7. The round's own files also pass in this copy (`msq-s2-u6-d3101.test.tsx` and `msq-s2-u6-page.test.tsx`, 169 out of 169).

## What round 4 changed and why it opens no hole
- **The change.** In `useraccess-model.ts`, `accessChangedSince` now treats a sign-in row written with nothing before it (`before == null`) as a change only if its facts differ from the last known facts. That means the mark's facts first, then each change read after the mark. Any other id with nothing known about it still counts as changed.
- **Where it could matter.** It relaxes the count in only one case: the man's own sign-in rewritten by the first save with exactly the facts it had at the mark. `changed` is sticky, so a later write that matches cannot hide an earlier real change.
- **Grants are untouched.** The grant path still counts every grant row of his sign-ins. Grants have no seeds (`state/units.ts` SEED `grants: []`), so there is no first save of all grants that could mislead it.

## Negatives proved
All of these run on a store whose sign-ins were never saved:
1. Saber makes Hunter a member, and that is the first save: counted as changed.
2. Saber makes Hunter a master admin, as the first save: counted as changed.
3. Hunter's sign-in put on another man (Mako, who has none on that store), as the first save: the move goes through and is counted as changed.
4. An unrelated first save (Ranger renamed) alone does not count for Hunter. Hunter turned off and back on after it does count.
5. Hunter's Plan of 149 taken and given back: counted, through the grant path.
6. End to end on the short row: Kestrel opens Hunter under "▾ 142" and picks View. Saber makes Hunter a member, as the first save. Kestrel presses Save: nothing is written, the row closes, and no View lands.
7. The mirror case. Saber deletes Osprey under Kestrel's open whole row:
   - The first save leaves a dropped sign-in out with no change recorded (`writeAccounts` writes nothing over a row never stored). So the count alone answers "not changed": I logged it as false.
   - This is harmless. The row's own "gone" check stops the Save: nothing written, row closed.
   - The Undo is refused ("A delete is final."), so his sign-in cannot be put back unseen.
   - This behaviour predates round 4.

## The jumps' timing (`UsersJumps.tsx`, round 4)
- **What I checked.** The per-run note of his own scroll (`own`), the new `hasWay` measure and the 120 ms rest for a run with nowhere to go.
- **What I found.** These parts only read the page's layout and set a white mark on a heading. They write nothing and add no count or lit state.
- **Guards still in place.** `whiteOn` still requires the newest run and Users on screen. The ask effect still returns when Users is not shown.
- **Cleanup.** Every window listener is removed on unmount, and `run.drop` clears the run's timers and white mark. Nothing carries over to another page or to a sign-out and sign-in in the same tab.
- **Proof.** No new proof needed beyond the passing page suite.

## Not checked
- **A lead, not a finding (outside this round).** The facts counted (`acctFacts`) leave out `adminFrom`, the day his admin role was recorded. `adminRoleHolds` uses that day to decide whether his admin role still holds. A change of `adminFrom` alone, for example an admin who has moved since being made one being made admin again, could change whether he is an admin without changing the facts. On the short row, the direct comparison of his access at Save would still catch it. A change put back would not be caught. This predates round 4 and I wrote no proof, so it is not a finding.
- **Changes from another browser tab.** The record of changes the count reads is kept per tab, in memory. A change made in another tab never reaches it. Outside this round.

## Tidiness note (changed lines only, filed, not fixed)
1. **A new duty in a busy file.** The Users model file now reads the record of changes and keeps a per-sign-in memory of facts. That is bookkeeping for the record of changes, not a read behind his row.
2. **One idea described twice.** "What his access is" now exists as `acctFacts` (this file) and as `accessOf` (`UsersPanel.tsx`), in different shapes. A field added to one could be missed in the other.
3. **One measure written twice.** `hasWay` measures the stopping line again (the pinned foot plus the gap, `STOP_GAP`), which the place reading in the same file also measures. Worth one helper.

Rulings: none this session.