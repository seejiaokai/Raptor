# The Astra look-back's confirmed faults (chat 389, 13 Dec 26)

Seven fresh Astra reads of `d4cf3f72b` (the multi-squadron batch, `claude/msq-s1-guard-340`, pull request 826) made 53
claims; Astra wrote 42 tests (claims already filed or ruled to wait were skipped); the host ran all 42 red under the lock,
each failing on an assertion; seven more fresh Astra sessions checked each test against the rulings (`reports/`,
`tests/`, and the checks below). The host checked every NOT-A-FINDING verdict's reason.

**Verdicts: 35 REAL (34 distinct — R3-6 and R4-6 are one fault), 5 NOT A FINDING, 2 UNSURE (his to decide).**

| Test | Area | Fault (the app today) | Harm | Owner of the fix |
|---|---|---|---|---|
| R1-1 | OIL | declaring or removing a holiday on a published day changes nobody's OIL and leaves no amendment waiting | High | OIL fix chat |
| R1-2 | OIL, msq | filing work in one squadron opens and answers another squadron's OIL list | High | chat 388 |
| R1-3 | OIL | a grant gives a deleted man awards on and after his deletion date (Undo / Redo too) | Medium | OIL fix chat |
| R1-4 | OIL | a cancelled SPARE puck offers a switch that removes the MAIN seat's credit | Medium | OIL fix chat |
| R1-5 | OIL | an input longer than 400 days loses its last OIL days and leave taken | High | OIL fix chat |
| R1-6 | OIL | "Yes to all" skips a new Saturday another person already had | Medium | OIL fix chat |
| R1-7 | OIL | moving a duty to Sunday and back loses Saturday's Yes | Medium | OIL fix chat |
| R2-1 | published | a changed overseas duty remark goes out under the old four signatures | High | published-record fix chat |
| R2-3 | published | Info only, the red box and a programme reorder leave no History line | Medium | published-record fix chat |
| R2-4 | published | a move out of a shared meeting to SODB loses where he went | Medium | published-record fix chat |
| R2-5 | published | the pending list credits one admin's addition to another | Medium | published-record fix chat |
| R2-6 | published | next week's note edit changes who is credited for this week's | Medium | published-record fix chat |
| R2-7 | published | putting Stores back to its published state still asks for an amendment | Medium | published-record fix chat |
| R2-8 | published | deleting one day note counts as two changes | Medium | published-record fix chat |
| R2-9 | published | a brief-lead setting change invents a change on an empty flight line | Low | published-record fix chat |
| R2-10 | published | two actions 900 ms apart show in History as one invented move | Low | published-record fix chat |
| R2-11 | published | a Traffic amendment reads "1 traffic → 1 traffic" | Medium | published-record fix chat |
| R3-1 | msq | an admin who lost Plan still opens the other squadron's duty from the bell | High | chat 388 |
| R3-4 | msq / Tracker | restoring a Tracker course brings back a deleted, unfinished student until restart | Medium | chat 388 |
| R3-5 | msq | a 149 holiday notice hides a 142 OIL question on the bell | Medium | chat 388 |
| R3-6 = R4-6 | msq | a brand-new admin gets no "made an admin" bell line, by either route (D3328) | Low | chat 388 |
| R5-4 | msq guard | Undo or another admin's save changes the count of edited boxes, so the discard question is missed or wrong | Medium | chat 388 |
| R6-1 | msq posting | archiving or deleting a moved man erases his Leave War history and past manpower in his old squadron | Medium | chat 388 |
| R6-2 | msq posting | deleting him leaves future bids and OIL awards in the old squadron | Medium | chat 388 |
| R6-3 | msq posting | a posting held for another admin already takes him out of manpower and ALL AVAIL | Medium | chat 388 |
| R6-4 | msq posting | a pilot posted in is offered for crew, Available all day and CUR CK on days BEFORE his post-in date (ALL AVAIL already leaves him out); from his post-in date on he must stay offered, however far ahead it is planned — his example, 13 Dec 26: today 5 Dec, he joins 10 Dec, the scheduler plans him from 10 Dec on (D308, D2328; the test already requires it) (also [FABLE-READ-FAULTS] r) | High | chat 388 |
| R6-5 | msq posting | View of another squadron counts the wrong ALL AVAIL crowd (also [FABLE-READ-FAULTS] n) | Medium | chat 388 |
| R6-6 | msq posting | a restored member can bid in the gap between his postings | Medium | chat 388 |
| R6-7 | msq posting | the manpower breakdown counts another squadron's SANS commitments | Low | chat 388 |
| R7-1 | accounts | a member can delete a shared input for everyone after a scheduler added him to it — **no longer a fault: his D4239 (13 Dec 26) removed the rule it broke; becomes the build of D4239** (drop the lock; the warning naming everyone with "take only me out", and the scheduler told — mock-up first, D1625) | — | accounts fix (D4239 build) |
| R7-2 | accounts | a member removing another person leaves LATE hidden and the change date stale — **no longer a fault: his D4494 (24 Dec 26), taking someone off never touches LATE; held by `src/ui/late-takeoff.test.ts`, its saved test, which asked for the opposite, gone** | Medium | accounts fix chat |
| R7-3 | sign-in | the next person's name and "Saved" vanish when only a document is still saving — **accepted, not fixed (D4182, 28 Dec 26): someone signs out while only a document is saving, and the name the next person has typed does not survive the reload (`Login.tsx changeSettling`). He types it again. The Microsoft build has neither this sign-in card nor Logout** | Low | accounts fix chat |
| R7-4 | sign-in | three extra demo accounts check passwords, against D166 / D223 — **accepted, not fixed (D4182, 28 Dec 26): `accounts.ts SEED_PASS` checks five demo passwords where D223 says two; the harm is that a tester's wrong password is refused. The sign-in card goes at the move to Microsoft's platform** | Low | accounts fix chat |
| R7-5 | Quals | Quals says ticking SXO appoints a scheduler and names the old View As filter — **fixed 28 Dec 26 in the words of his D4662; its test is `src/ui/quals-sxo-words.test.ts`** | Low | accounts fix chat |

**Not a finding (5):** R1-8 (the publish sentence D2314 sets; the exception is [OIL-UNANSWERED-NOTE-OVERRIDE], his
choice pending); R4-1 (Undo by squadron held to group B, [MSQ-PICK-GUARD], D2636 — R5's read gave the same reason for
its 1, 2, 7); R4-2, R4-3, R4-4 (each needs two tabs with an out-of-date list: [DB-READINESS] group B item 6,
[ACCOUNTS-SEED-FIRST-WRITE]).

**Unsure — his, parked (D994: put when he says):** R2-2 — an approver loses Plan of the other squadron after approving,
before it publishes: does his approval still stand? R5-5 — a bell line withdrawn by Undo while its tap waits on
"Discard what you typed?": does the waiting tap go ahead, or is it cancelled?

**Fixes:** each with its test from `tests/`, red first; by the risk rules (OIL, permissions, the published record and
saved data are high risk — D2258, the Model B trial D3941, D3991 for the multi-squadron build).
