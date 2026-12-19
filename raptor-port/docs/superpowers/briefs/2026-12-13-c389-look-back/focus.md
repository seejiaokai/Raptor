# The seven focuses — one per read (each order is common.md + its focus + the rules pages the loader adds)

## R1 OIL
**This read's area: OIL — earned leave, time off banked, never pay.** Start from `raptor-port/src/engine/oil.ts`,
`engine/oilev.ts`, `leavewar/engine/oiltracker.ts`, `ui/oil*.ts`, `ui/OilConfirm.tsx`, `ui/OilDayList.tsx`,
`ui/OilWaitSheet.tsx`, `leavewar/ui/OilAmount.tsx`, `leavewar/ui/OilTracker.tsx`, and follow every caller. Check that:
- each person earns exactly the OIL the OIL page's rules give for each issued day, weekend and duty — no more, no less,
  never twice for the same day, and never for a day he was not on;
- a published day keeps the OIL values it went out with; a changed setting reaches it only from its next amendment;
- the pending mark, the wait sheet, signing and putting back OIL do what the rules say, and Undo / Redo of each leaves
  every person's OIL as it was;
- deleting, archiving, restoring or posting a man out or in keeps his OIL right in both squadrons;
- the OIL shown on the Leave War, the board and the OIL pages agree with what is saved;
- who may award, change or approve OIL matches the rules, in his own squadron and another.

## R2 The published record
**This read's area: the published record — publishing a day, amendments after it, signing, and the change history.**
Start from `engine/publish.ts`, `engine/drafts.ts`, `engine/editlog.ts`, `engine/restore.ts`, `state/plan.ts`,
`state/sched-commit.ts`, `state/sign-more.ts`, `state/changes.ts`, `state/changelines.ts`, `state/history.ts`,
`ui/DraftsModal.tsx`, `ui/ChangesWindow.tsx`, and follow every caller. Check that:
- once a day is published, every later change to it reaches the next amendment, marked, and nothing reaches the
  published day any other way — through every write path, Undo / Redo, a reload and a restore;
- an amendment shows exactly what changed since the day went out — no change missing, none invented, none twice;
- signing and publishing are allowed only to the people the rules allow, in their own squadron, and refused elsewhere;
- a published day keeps the Logic settings it went out with (its brief lead, every setting its checks read, its OIL
  values);
- the change history records each change once, with who made it, and nobody can erase it from the app except as the
  rules allow.

## R3 Multi-squadron: who sees and changes what
**This read's area: who may see and change what across squadrons.** Start from `state/perms.ts`, `state/units.ts`,
`state/units-model.ts`, `state/notices.ts`, `state/bellsqn.ts`, `state/plan-foreign.ts`, `command/permissions.ts`,
`command/door.ts`, `command/actor.ts`, `undo/`, `state/person-delete.ts`, `state/roster-restore.ts`. Check that:
- for each kind of person — a master admin, a squadron's admin, an admin holding Plan or View of another squadron, a
  member, a guest, a person waiting for access, a man who has moved squadron — every page and every command lets him see
  and change exactly what the rules give him, in his own squadron and in each other one, and nothing more;
- every check of who may do something asks the one permissions module, at the page, the write and the command, and the
  three agree;
- grants of Plan or View start and end on the dates the rules say, and a change made while a grant was held stays right
  after it ends;
- the bell tells exactly the people the rules say, in the right squadron, once each;
- Undo / Redo undoes only the signed-in person's own changes, and refuses, naming who, where someone else has since
  changed the same thing; delete and restore of a person keep both squadrons' records right.

## R4 Multi-squadron: saving changes, and Admin → Users
**This read's area: how a change is saved, and Admin → Users.** Start from `command/commit.ts`, `command/latch.ts`,
`command/registry.ts`, `state/people-settings-commit.ts`, `state/people-settings-wire.ts`, `state/settingsrows.ts`,
`state/roster-add.ts`, `state/accounts.ts`, `ui/UsersPanel.tsx`, `ui/userslist-model.ts`, `ui/usersfilter-model.ts`,
`ui/UserAccess.tsx`, `ui/useraccess-model.ts`. Check that:
- every change is saved only through its command, whole or not at all, and a change that is refused leaves nothing
  half-saved;
- the save check reads only what is saved, lets a restore through only for what the restore itself changes, and
  refuses any row written outside its own command;
- the people list on Admin → Users stays right while someone else changes it at the same time;
- a posting's suspension mark, adding a person, a callsign held by another squadron's archived man, and the rows for a
  man whose home squadron cannot be read all behave as the rules say;
- what each kind of admin can see and change on Admin → Users matches the rules, in his squadron and another.

## R5 Multi-squadron: the guard rail
**This read's area: the guard rail — "Discard what you typed?" and what a squadron pick or a change of view closes.**
Start from `state/guard.ts`, `ui/guard.ts`, `ui/guardnote.ts`, `ui/discard.ts`, `ui/discard-names.ts`,
`ui/DiscardCard.tsx`, `state/typing-hold.ts`, `ui/squadronchange.ts`, `state/pick.ts`, `ui/SquadronMenu.tsx`,
`ui/trackerdiscard.ts`. Check that:
- picking another squadron or changing the view closes what is open, and only typing that is not saved asks first;
- whatever the person answers, nothing he typed is saved in the wrong squadron or lost without asking;
- every way to leave — the top bar, the keys, the bell, a link, sign-out, Undo / Redo — goes through the same guard;
- two admins at once, or a bell line pressed while a card stands open, still end with the right squadron's data.

## R6 Multi-squadron: posting in and out
**This read's area: a man posted from one squadron to another.** Start from `state/accounts.ts`, `state/acctlines.ts`,
`state/roster-add.ts`, `state/person-delete.ts`, `ui/UsersPanel.tsx` (Outgoing, Incoming, "From other squadrons"),
`ui/MoveBand.tsx`, `ui/postout.css`'s screen, `leavewar/engine/people.ts`, `leavewar/state/foreign.ts`,
`leavewar/state/merge.ts`, `leavewar/ui/BalancesPage.tsx`, `engine/people.ts`. Check that:
- a man belongs to his old squadron up to his move and to the new one from his own midnight, on every page, by the one
  clock the rules name;
- each squadron sees and changes only what the rules give it of him, before and after the move;
- his leave balance arrives as the rules say when he is posted in, including from outside the app;
- adding a person on the day of his move, deleting or restoring a posting, and Undo / Redo of each leave both squadrons'
  records right;
- his past published days, OIL and leave stay right in the squadron where they happened.

## R7 Accounts and who may do what inside a squadron
**This read's area: sign-in and the roles inside one squadron.** Start from `state/auth.ts`, `state/accounts.ts`,
`state/lastadmin.ts`, `state/doorwait.ts`, `state/perms.ts`, `state/quals-write.ts`, `state/memberfile.ts`,
`ui/AccessScreen.tsx`, `ui/Login.tsx`, `ui/UserAccess.tsx`, `ui/rolestable.ts`, `ui/QualsPage.tsx`,
`leavewar/engine/access.ts`, `leavewar/inputgate.ts`, `leavewar/ui/BalancesPage.tsx`. Check that:
- the master admin switch, an admin, a member, a guest and a person waiting for access can each do exactly what the rules
  give them — on every page, every button and every command — and nothing more;
- the last admin cannot be removed except as the rules allow;
- who may tick Scheduler, and the other ticks on a person, match the rules;
- a member may write his own Inputs, Quals row and leave figures as the rules say, and nobody else's; the Balances lock
  holds;
- what only an admin may import or change on the Leave War is refused to everyone else;
- a guest's save and a person waiting for access see the screens and warnings the rules say.
