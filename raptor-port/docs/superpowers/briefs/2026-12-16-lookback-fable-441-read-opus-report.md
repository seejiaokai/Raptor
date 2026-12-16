Seat: opus (security read, D1411 / D4128). Model: Opus 5.5 (claude-opus-5-5), fresh and blind.

## Findings
I have no proved finding. Nothing I tried failed. Every road I could reach by pressing a control was refused at the door or at the commit gate, in line with the rulings.

## Probes written and run (all pass, so none is a finding)
All are in D:/r441c/raptor-port/src/zz-scratch-opus/.

1. **p5b-undo-jam-quals.test.ts**, test "the 149 Quals step lost with his Plan: not applied, and his older 142 step still his".
   - Hunter changes Ranger's initials on Quals, then Osprey's while he holds Plan of 149.
   - Kestrel takes the Plan from another session. Hunter then presses Undo three times.
   - Osprey's row stays as Hunter left it, and Hunter's older 142 step is still undone. Nothing is changed on 149 and his Undo list does not jam (D148, D2593).
   - I deleted an earlier version (p5). Signing in as Kestrel had cleared Hunter's Undo list, so it proved nothing.
2. **p8-squadrons.test.ts**, three tests:
   - Hunter (a plain admin) cannot make a squadron: the door lets the call through, but the gate refuses it and no squadron appears (D2171, D2629).
   - Hunter in the member view cannot move 149 to a new place (D2253, D292).
   - Kestrel in the member view cannot rename or re-zone his place.

## Not proved (checked by reading, no red test)
- **A master admin's row seen by a plain admin of his squadron (Admin → Users).** Suspend, Archive and Delete stay pressable, and so does the sign-in box. Only the Role box is greyed. Each press is refused at the door with "Only a master admin can do that" and nothing is saved. No ruling says these must be greyed: D2205 is about who may change the account, and the doors and gate hold that. So it is offered-then-refused, not a forbidden control. Flagged in case he wants these greyed, as D2998 does for a Plan holder on a 149 admin's sign-in.
- **A Plan holder of 149, on 149's Admin → Users.** These match the rulings: "Admin" greyed with the D2806 words (rowLocks, RoleSelect), a 149 admin's sign-in box read-only with the D2998 words, the Plan button greyed with planWords. View may be given (D2336). Demoting a 149 admin is allowed and still guarded by the last-admin lock (D2807, D2247). Suspend, Enable, Archive and Delete are allowed (D2903). Give sign-in, Add a person and Approve as admin are refused by makeAdminProblem.
- **Kinds of person.**
  - Waiting and suspended people get only AccessScreen (App.tsx).
  - A deleted account signs in as a stranger who can only ask for access.
  - An archived man's Enable is refused (updateAccount).
  - Archive with the last-admin lock is refused whole.
  - The member view puts both the Leave War role and the gate's role in force at member.
  - A View-only pick offers only View-only Sched and Help (pageOffered).
  - The Admin page denies anyone whose role in force is not admin.
- **Squadron-owned writes.** Admin → Data's two clears ask maySchedEditPage, and the change history loads and sweeps only the squadron in view (elogLoad filters by squadron). The Quals column list is kept per squadron. Bell, colour and notice-seen settings are each written under their owner's name.

## Tests weakened
- I could not compare against earlier versions (no git history, by the brief).
- I scanned the state, ui, command, leavewar and undo folders for skipped, todo and only tests. The skips and todos I found are all labelled as not yet written or waiting on his answers (msq-guard-*, msq-s2-page, timeguard-screens). None reads as a security case taken out.
- I found no loosened assertion by reading, but I did not read the test files in full.

## What I did not read
- **Read whole or in part:** UsersPanel.tsx's row editors (PersonEditor, ForeignEditor, rowLocks, RoleSelect); UserAccess.tsx; useraccess-model.ts; AdminPage.tsx's page part; accounts.ts's doors (saveAccess, updateAccount, setMaster, approve, add, delete); quals-write.ts; person-delete.ts's door; archivePerson in leavewar/sync.ts; the Plan and unit-row parts of perms.ts (roughly lines 200–720 and 3120–3420); notices.ts's audience and read rules; the Undo's squadron reach in undo/timeline.ts; units.ts's squadron and place doors.
- **Not read, or only searched:** the rest of perms.ts (input, posting-pass and Leave War gates); command/; people-settings-commit.ts; undo-wire.ts; the Leave War store's doors and its ui/ beyond searches; Shell.tsx beyond its gating lines; QualsPage.tsx's cells beyond the edit-rights lines; inputedit.tsx and InputsPage.tsx beyond the clears and the gear; AccessScreen.tsx's body; the Tracker; SquadronsPanel.tsx's body; the archived-row editor's doors.
- The rulings: I read people-accounts.md whole and the D2205 full row. I did not read the scheduler, Leave War, OIL, Inputs or Tracker rulings pages, or data-model.md §11.

I am ready for the host's list of past misses, and will answer it separately.