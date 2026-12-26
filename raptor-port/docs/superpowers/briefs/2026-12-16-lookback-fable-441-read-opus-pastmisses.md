Seat: opus (security read). Model: Opus 5.5. My answers to the past-misses list are below.

Seven items hold, one is named only as the brief asks, and two I did not check: item 5 not at all, and item 10 only by reading part of the code.

New probe file: D:/r441c/raptor-port/src/zz-scratch-opus/pm-past-misses.test.ts. It has 4 tests and all pass, so none is OPEN. The earlier probes in that folder also pass.

1. **The Plan holder forgotten, or let in where a ruling keeps him out (D2242, D2806, D2998, D2626): HOLDS.**
   - Checked by reading the code that decides who may act:
     - who counts as an admin of a squadron, and the page's squadron, both count Plan as admin (perms.ts adminOfUnit, pageUnit);
     - the requests list, Add a person and moving a squadron count it too (accounts.ts adminOfRequest; roster-add.ts newHomeProblem; units.ts signedInAdminOf).
   - Where he is kept out, the one reader asked is mayGivePlanNow, which says no to a Plan holder. It is asked by the Role box and its grey line (UserAccess and UsersPanel rowLocks and RoleSelect) and the squadron lines' Plan button (lineState). It is also asked by the doors that make an admin (makeAdminProblem, makeAdminOfStep for the sign-in name), give Plan (saveAccess, setGrant) or re-link a sign-in (relinkRightsProblem). The gate asks the same rule (mayGivePlanOf in the unit-row check).
   - Admin → Users matches the rulings for a Plan holder: "Admin" greyed with the D2806 words, a 149 admin's sign-in box read-only with the D2998 words, Plan greyed with D2626's words. Giving View is allowed (D2336).
2. **A master admin in the member view acting as an admin (K1, D2253): HOLDS.**
   - Test "2 — Saber (master) in the member view acts as admin nowhere". In the member view Saber is no admin of 149, his own pages are 142's, moving 149 is refused, a change to Ranger's access is refused, and a Quals edit on Osprey saves nothing.
   - The earlier p8 probe also covers Hunter (Plan of 149) and Kestrel in the member view.
3. **A master admin made a member while he holds the mark (K2, D2260, D2303): HOLDS.**
   - Test "3 — Kestrel cannot make Saber a member…". Both the account door (updateAccount) and the opened row's one Save (saveAccess) refuse him, and Saber keeps the mark.
   - By reading: updateAccount refuses Member while the mark stands. saveAccess takes the mark off only for a master admin (MASTER_ONLY_WORDS), and the Role box is greyed for anyone else (roleLocked).
4. **An admin who moved squadron keeping admin rights, or a move approved by the squadron he joins (K3, K4): HOLDS.**
   - Test "4 — Hunter moved to 149 by Saber arrives a member there…". After midnight his home is 149, he is not an admin there, and he signs in as a member.
   - By reading the move door (units.ts setHome): the man is moved by an admin of the squadron he is in (otherSquadronPersonProblem), never by the squadron he joins.
   - No screen moves a man yet, so this path is reached only through the code.
5. **A balance typed for a man of a war not loaded (K5, D1695): NOT CHECKED.** I did not read the Leave War's balance doors or the gate's balance check (setLwBalanceProbe in perms.ts).
6. **The gate trusting the page's own memory (fix read 17, K2/K3): NAMED, not chased, as the brief says.** I did see it is narrowed in places: the gate reads the stored account row and the saved person, not the copy in memory (actorRowBefore, personAsSaved in perms.ts planActorOf). The rest is held for the database step.
7. **A Plan holder moving himself or the master admin (the Plan audit's R1): HOLDS.**
   - Test "7 — Hunter (Plan of 149) moves neither himself nor the master admin". Both moves are refused and neither man's squadron changes.
   - The door refuses a master admin's move (masterChangeProblem) and a man moving himself (D2249's words) before anything is written.
8. **Undo or Redo putting back what its presser may not give (fix read 4's O2, D2807): HOLDS for what I tested and read.**
   - Probe p5b: after Hunter's Plan of 149 is taken in another session, his Undo of a 149 Quals edit changes nothing on 149, and his older 142 step is still undone.
   - By reading: the gate asks an Undo or Redo of a Plan row of its presser as he stands today, with no exemption for a put-back (perms.ts unitRowViolation). The first-admin mark passes only as the very row a step recorded, its presser still judged.
   - I did not re-run D2807 itself (the Undo of making a 149 admin a member); existing tests in the msq-s2-u2 group cover it.
9. **A bell line left after the right ended (D2218, D2310): HOLDS by reading; no new test.**
   - notices.ts: a squadron's admin lines show only while he holds an admin right there that began no later than the line (rightHolds, rightStart). That right is read from his account, not the member view.
   - Lines he got only as an input's filer stay only through his home or a right he still holds.
   - The day a man moves, his old squadron's lines leave his bell (noticeLeftBell).
10. **A refused change leaving a history line, a pending mark or a bell line: NOT CHECKED in full.**
    - What I read holds:
      - the doors make every check before they write (saveAccess, updateAccount, archivePerson, deletePerson);
      - access bell lines are written inside the command (tellAccess), so a refused command drops them;
      - the change history keeps a line only once its command stands, and a refused history clear gives -1 with the list unchanged (elogSweep).
    - Gap: tellMovesFirst runs outside any command, before the door's own commit. It writes only lines a due move already owes, and moves are reached only through the code.
    - Not read: pending marks on published days, and the Leave War's refused writes.