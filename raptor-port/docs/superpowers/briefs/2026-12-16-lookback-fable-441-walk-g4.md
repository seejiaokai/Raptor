Group G4, build 4a3c1370c9, port 80 (browser-local only).

**Chat 441 · 8 PASS, 2 FAIL against the specified expectations, 1 NOT EXERCISED.** Both differences are already on the backlog. I found no wrong saved grant, cross-squadron amendment or incorrect earned leave in the records I checked. The host still needs to reproduce the differences. Sonnet signs off.

[Saved G4 report](D:/raptor-work/441/walks/g4/report.md)

**People.** Saber (142 master admin) gave Hunter (142 admin) Plan for 149 and Ranger (142 member, scenario Ace) View. Ace (142 admin with View) stood in for Viper and for the 142-only admin check in Eagle’s case. Kestrel (149 admin), Osprey (149 member, Finch), Merlin (149 admin, Hawk) and Condor (149 admin) were the other sign-ins.

Pictures are in `desktop/`, including the phone captures. Names below omit `.png`.

| Case | Result | What survived reload and a change of sign-in | Pictures |
|---|---|---|---|
| F1 | PASS | Adding a second person to Saturday’s duty, Undo, Redo and publishing AL2 left two people on 149, the outside signer marked “· 142” and 142 still in draft. | 109-seatAdded, 110-undoSeat, 111-redoSeat, 114-seatSaved, 118-satHome |
| F8 | NOT EXERCISED | No screen moves a person between squadrons in this build. No move was manufactured. | None |
| A20 | PASS | CUR CK offered ten local names. The other three lists put the local scheduler first, then the two ticked outside planners. Removing both ticks removed both choices. The issued names stayed. | 062-sat, 206-bothOff, 207-oldNames, 225-signedAfterLoss |
| A21 | **FAIL** | Signing, blocking, issuing and retaining the original worked. View-only readers could not reopen an earlier issue. | 033-tryPublish, 034-trySign, 048-persistedPending, 049-signedAL, 050-issuedAL, 056-origAgain, 057-fullHistory, 247-localJuly |
| F5 | PASS | Friday’s holiday disappeared on Undo and returned on Redo. Saving one answer left one question. Friday earned nothing until reissue, then 0.5 day for Yes and zero for No. | 137-friWarn, 140-undoFri, 141-redoFri, 146-friLeft, 170-thuOnly, 174-finalCredits |
| A23 | PASS | The member could only read Logic. Changing 149’s threshold from 6h01 to 6h projected one day for six hours. The saved 0.5 became 1 only on AL1. Adding the second person did not double the first credit. 142 kept 6h01. | 066-memberLogic, 073-sixUndo, 074-sixRedo, 076-satPending, 077-projected, 078-unchanged, 081-afterAL, 116-twoEarn |
| A24 | PASS | Thursday’s warning named only Thursday. The Plan holder’s bell opened the one outstanding question on 149 from 142. Reissue added 0.5 and 1 day. No notice named who answered. 142 kept its original, zero credit and no holiday notice. | 148-thuWarn, 158-hunterHome, 159-switchBell, 165-beforeReissue, 170-thuOnly, 176-earnedBell, 236-noNotice, 237-lastHomeOil, 238-final142 |
| A8 | PASS | A Plan holder demoted a 149 admin. Undo refused and stayed disabled after switching away and back. The member and later restored admin each saw the right bell line and pages. | 014-demoted, 015-refuse, 016-again, 017-merlinBell, 020-promoted |
| F24 | **FAIL** | Plan ended with membership. The two kinds of Undo restored different rights but gave identical wording. | 211-noPlan, 212-masterUndo, 213-planBack, 214-masterRedo, 220-localUndo, 221-localResult, 222-undoBell, 224-end149 |
| F14 | PASS | CAT A to B, TF and SANS saved. Callsign, Management, Scheduler and another person’s NVG stayed unchanged. The board counted SANS from 16 December, leaving the 15th alone. | 181-qMgmt, 182-qSched, 183-qOther, 191-qAfter, 193-beforeSans, 194-fromSans, 252-history149 |
| F15 | PASS | Only the open own-row bid saved. Undo restored 18 and Redo returned War bal to 17. Official bal stayed 18, one day pending. No member Approvals or new-bid admin bell. Locking removed the editable box. | 084-closedDay, 096-lockMember, 097-yesterday, 099-merOpen, 103-undoBid, 105-memberPending, 106-afterBid, 107-approvals, 253-lastBalances |

### A21 · Earlier versions, D3134 and D3124

Hunter (142 admin with Plan) cleared an occupied duty’s end on 149 for 13 July. Signing and publishing were blocked on both tries. After restoring 15:00, he published the original, changed the end to 16:30 and published AL1.

The unsigned change survived reload as “Not yet signed” and became “Not yet published” after signing. Kestrel (149 admin) reopened the original with its four names.

Osprey (149 member) had only the latest issue and working draft. On 19 December, pressing AL1 twice left AL2 showing. Ace (142 admin with View) saw the same limit. Reload opened AL2. The admin could still reopen AL1 with its own names.

The record survived, but readers could not compare it as approved. Already filed under SEL-JUMP.

Pictures — 240-tagTap, 244-localTag, 246-secondTag, 248-reopenSat, 249-satVersions, 250-satAL1Look and 251-latestAgain.

### F24 · Undo wording, D2250, D2626 and D2402

In Admin → Users, Saber (master admin) changed Hunter (142 admin with Plan) to Member, saved, then pressed Undo, Redo and Undo. Both rights were present after reload.

The message was “Undid: Hunter’s role” instead of “Undid: Made a member, Plan of 149 ended · Hunter”. Redo said “Redid: Hunter’s role”.

Ace (142 admin with View) repeated the demotion and Undo. The same Undo message accompanied restoration of the 142 role alone. The 149 picker was gone and both sides’ bells retained the Plan ending.

Repeating the demotion without Undo left a member with no Plan. Old signatures remained intact. The wording hides which rights returned. Already filed under MSQ-NIGHT-153-OPEN.

Additional pictures — 216-stillPlan, 225-signedAfterLoss, 231-finalMember, 232-finalRoleBell and 233-finalAdminBell.

### OPEN READING

Ranger (142 member with View) opened 149’s Insights. The working draft’s pending count opened Changes. Ace (142 admin with View) opened All changes there and saw who signed and published. Neither had a top-bar history button on View-only Sched.

Pictures — 202-insights, 205-viewChanges and 242-viewFull.

### Refusal words

Hunter (142 admin with Plan) saw:

- “Blocked: 1 item is missing a time, outlined in red. Monday was not published.”
- “Blocked: 1 item is missing a time, outlined in red. Type the missing time, then sign.”
- “Sign off CUR CK, SKED CK, PLANNED BY, APPROVED BY before publishing AL1” on the disabled amendment button.
- “Only 149’s own admins or a master admin can make an admin of 149, so this can’t be undone.”

During input setup he also saw “Give the input a start and end that are not the same time” and corrected the times.

Osprey (149 member) saw:

- “Only an admin can tick Management”
- “Only an admin can appoint a scheduler”
- “You can only edit your own row”
- “Bidding is closed. To change your leave, seek management’s approval, then file it on the Inputs page. Your approved leave updates here by itself.”

The callsign and another person’s empty leave cell opened no editor.

### Additional checks and limits

I checked that removing access left historical signatures intact and that hiding a SANS row did not lose the pending bid or 1.5 days of earned leave when the row returned.

The phone menu showed nine pages for Plan, only View-only Sched and Help for View, and seven home pages on return. See 198-restoredCredits, 272-phonePlan, 276-phoneView and 282-phoneBack.

The simultaneous balance lock and the before/after move were not exercised. The walk used one sign-in at a time, desktop Chromium and phone-sized WebKit for menus.

**Pictures opened successfully.** All 88 picture references in the report were verified. The driver requested phone pictures at lift and settled. Exact capture latency was not measured.

The port helper invokes Git, so I used the guide’s browser-local route to the frozen folder. Both browsers loaded the matching bundle. No server or booking remained.

No browser console, page or HTTP errors were recorded. Both browsers and the driver stopped. The document check was not run because it invokes Git. No app changes or Git commands.

Token and context figures unavailable.

Rulings: none.