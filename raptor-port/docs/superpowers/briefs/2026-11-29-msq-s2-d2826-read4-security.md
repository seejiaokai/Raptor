SECURITY READER: fix round 4 of D2826, the "Add a person" form half typed at his own midnight move. Blind read of my own copy, D:/rr/s2-222r4-security.

RESULT: no hole found.

What I read: READ-BRIEF.md whole. The plan's Brief 1: decisions (a)–(j), §3, §4, §8 and §9. READ-D2826-FIX4.patch, with the earlier patches as context. The finished code: in raptor-port/src/ui/UsersPanel.tsx, pressAdd, judgeAdd, stillHim, adminThere, the new adminByAccount, the addDay/add wiring and addWrite/addFound. In raptor-port/src/state/accounts.ts, sessionNow, sessionLapsed, sessionFor (where `acct` comes from adminNow), levelIn, adminNow, mayGivePlanNow and makeAdminProblem, plus the door addPersonAndAccount. In state/roster-add.ts, addRosterPerson, newHomeProblem and notAdminAddWords. In state/perms.ts, adminOfUnit and asAdminInForce. In state/units-model.ts, levelFrom, adminRoleHolds and mayGivePlanAt.

Why the new refusal opens no road and refuses no honest add:
- What it adds: `if (sessionLapsed() && !adminByAccount(a.on.unit))` (UsersPanel.tsx l.1784) only refuses more. It sends nothing; its only output is the door's existing words and a repaint (done → notify). It writes nothing.
- When an honest add could reach the door on a stale session: only if his session has lapsed, it is still his, and his account is still an admin of the form's squadron.
  - adminByAccount(u) is true only when the account's own level there is admin (levelFrom).
  - That holds in three cases: a master admin whose role is admin; an admin at home whose admin role holds there; or a Plan holder whose admin role still holds at home (K3, the levelFrom grant branch).
  - In every one of those cases adminNow(a) is true too.
  - sessionFor sets `acct` from adminNow, and sessionNow says the session has lapsed only when that answer or the person changed.
  - A changed person already fails stillHim. So the stale-session case needs a session that was made as a member's and has since become an admin's.
  - Such a session cannot have held the Admin page, so the form could not be open on it.
- Where the door is reached without a lapse: the session matches the account. The door's own checks then judge his right on the form's squadron by what his account gives now (newHomeProblem → adminOfUnit; makeAdminProblem → mayGivePlanNow, which reads mine.role and mine.on).
- Where his session has lapsed and his account is no longer an admin of the form's squadron:
  - Before this round, the door judged by the session's role, still admin. Only the save gate stopped the add, and he read "That did not save".
  - Now the press refuses first, in the door's own words. The day gone by is handed to nothing.
- An honest press refused: none found. When his session lapses and he is still his, his admin standing flipped. He is now an admin nowhere, or a master admin whose role is a member's, so a refusal is right.

Proof file (a check that the roads hold, expected to pass, not a failing test): raptor-port/src/ui/zz-security-1.test.tsx. Run alone with `npx vitest run src/ui/zz-security-1.test.tsx`. It printed: Test Files 1 passed (1), Tests 3 passed (3).
- N1: Hunter (142's admin, Plan of 149) on 149 by his Plan, with Bandit, a sign-in and Role on Admin typed. Saber makes him a member, nothing redrawn, Add pressed. Bandit is on no roster, no account is made, and the only words are "Only an admin can add a person".
- N2: the same after an ordinary midnight with Post in never set. Same result; yesterday's date is never written.
- N3: Hunter on 142, made a member, Add pressed and pressed again if the button is still there. Bandit is added nowhere. Only its final assertion (Bandit on no roster) carries weight; its first assertion compares the session's role with itself and checks nothing.
(I did not rerun the change's own test file; the four honest-add tests and the three suspend/archive/delete pins there cover the rest.)

Explicit negatives (pressed, nothing found):
1. A man put on a squadron other than the one the form was opened on. The door is always given that squadron (a.on.unit), never the page's squadron read again. The new branch adds no door call.
2. A lapsed session's right. A man made a member, by any Role and with or without a sign-in, at 142 or at 149 by his Plan, before or after midnight, gets the door's words and nothing is added (my N1–N3 and the round's own tests).
3. A Plan lowered or a master mark taken, his role unchanged. The session does not lapse; the door refuses because his account no longer gives him that squadron. Q8 (making an admin) reads his account's role and its switch, so a stale session cannot make an admin.
4. Suspended, archived, deleted, his account gone or put on another person. stillHim fails first, so nothing is sent and nothing is said, as before (the round's pins, midnight included).
5. A stale-session add reaching the door with yesterday's date. As set out above, adminByAccount's true answer implies an account that has not changed under the session, so this cannot be reached by the app's controls.
6. The new words. They are the door's existing sentences, from one shared helper; no new sentence. They go to the same signed-in person, then the repaint makes his session a member's. Nothing is said after a sign-out or to the next person.
7. Other doors. Admin → Users' Add is the only call into the add door in the app's code, and Quals' "+ Add person" opens that same form. No new way to write exists; the door's checks are unchanged apart from the shared words.

Observation (not a finding, no harm): the comment above pressAdd and the honest-add test name "made a master admin" as a case where the app makes his session again. sessionNow does not make it again for that, since an admin made a master admin stays an admin. The honest add goes through either way.

Summary: no hole found. No findings, so no severities.