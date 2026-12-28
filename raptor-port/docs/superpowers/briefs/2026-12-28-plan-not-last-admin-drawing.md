# Plan never counts as a squadron's last admin (D4639): the design to draw for him, then build — chat 632, 28 Dec 26

Nothing here is ruled but what the full row of D4639 says; the rest is the chat's proposal, to be drawn, checked by a fresh reader and put to him. Build only after he answers.

## When it happens
A squadron with no admin of its own (150, new) is left with nobody who holds Plan of it and can sign in. Ranger (142's admin) is its only Plan holder. Saves that do it today:
- Saber (master admin) takes Plan of 150 off him, or makes him a master admin; Hunter or Saber (either an admin of 142) makes him a member, suspends, archives or deletes him.
- His Overseas Sqn or Delete posting, set ahead: Plan ends on its date, by the app itself, nobody pressing (`leavewar/sync.ts`, the posting pass).
- An Undo or a Redo: Saber gives Ranger Plan of 150, then presses Undo; Hunter enables a suspended Ranger, then Undo.
- A move of squadron cannot be made on any screen today (`docs/cannot-happen-today.md`, `man-moved`): not drawn.

## The words (drafted by the chat, reviewed and adjusted by a fresh Opus, 28 Dec 26, D4345)
| Where | To anyone but a master admin | To a master admin |
|---|---|---|
| After Save, one note | Saved. 150 now has no admin. Only a master admin can make one. | Saved. 150 now has no admin. You can make one on 150's Admin → Users. |
| Suspend, Archive, Delete | the whole receipt as today, a full stop, then the same two sentences: "Ranger suspended. 150 now has no admin. …" | the same, the master admin's last sentence |
| Undo ("Redid:" for a Redo) | Undid: (the step's own words). 150 now has no admin. Only a master admin can make one. | Undid: Plan of 150 given · Ranger. 150 now has no admin. You can make one on 150's Admin → Users. |
| A posting set ahead (Overseas Sqn, Delete) | 150 will have no admin from Mon 20 Jul. Only a master admin can make one. | 150 will have no admin from Mon 20 Jul. You can make one on 150's Admin → Users. |
| The same, dated today or earlier | 150 will have no admin from today. Only a master admin can make one. | 150 will have no admin from today. You can make one on 150's Admin → Users. |
| Two squadrons at once | 150 and 151 now have no admin. Only a master admin can make one for each. | 150 and 151 now have no admin. You can make one for each on its own Admin → Users. |

- "150 now has no admin. Only a master admin can make one." is the wording he approved: never changed. The last sentence is chosen by `mayGivePlanNow`, as today's last-admin words are, so a master admin in the member view reads the first column.
- The note is the app's passing note, in its place, amber (`warn`): the save went through, and a warning goes with it. It opens with the receipt because refusals on that page are amber too, and he must see at once that it was saved. One press, one note.
- A posting set ahead: the words stand on the posting sheet, on the amber line just above "Post out", where the code today says "Ranger is 150's last admin. The posting waits until 150 has another admin." He reads it before he presses, so no note follows.
- No note where 150 had nobody before the save too, nor at an Undo of "+ New squadron", which takes the squadron away.
- Suspend, to tell him: Ranger keeps his Plan while suspended (D2311) and switching him back on is not making an admin (D2903), so 142's admin can put 150 right too, with Enable.

## The question with it (D4639's open reading)
Are the master admins told on their bells when a squadron is left with nobody?
- **A, recommended: yes.** Every master admin who can sign in gets one line, also where he has that squadron switched off under Show (a master admin's other squadrons are off by default, D2198; D3329 did the same for bug reports), never the one who made the save. A tap opens 150's Admin → Users. Why: on the day a posting runs nobody presses anything, so with B nobody is told on the day, and the other master admins never are.
- **B: no.** Only whoever makes the save sees the note, once; a posting set ahead, the sheet's line.
- To say on the card: a master admin who has 150 on under Show already gets "Plan of 150 ended: made a member" for Ranger, so with A he gets both lines; a Suspend ends no Plan, so there this line is the only one.
- The line (changed after the page's first check, so that it follows D2624, D2638, D1693 and D2437 with no exception): title **Admins** and its day (the day it was made), the squadron's number put there by the bell as on any squadron's line, then "150 now has no admin · Hunter. Tap to make one." (Hunter made the save); where the app did it on a posting's date, "150 now has no admin. Tap to make one."
- When it ends: a line not yet read goes once 150 has an admin or a Plan holder who can sign in. One already read stays as the record, and a new line says what is true now: title **Admins**, "150 has an admin again · Hunter" (no name where nobody pressed).

## The readings to tell him with it (D4639's row)
A first admin made by mistake is held by the same rule (his Undo refused as today: make Bandit first, then Osprey a member); a squadron with no admin of its own today is not protected on a later date either, so a first admin's move in may be taken back before its day; a move that takes a squadron's only own admin away later is refused though a Plan holder would remain; a master admin at home in a squadron counts there as its own.

## The pictures
From the running app, `main` as built (served from `D:/raptor-work/632/built-main`), the new words put in by a script kept beside the pictures (`raptor-port/docs/mock/2026-12-28-no-admin-note/`); the app's own note, sheet and bell line, nothing restyled. Drivers that worked in chat 622: `D:/raptor-work/622/c10/page/work/lib.mjs`, `run.mjs`, `pics.mjs`. Desktop 1536 × 864 at scale 2, and his iPhone's 402 × 874 at 3.
1. Today: the refusal, "Ranger is 150's last admin. Make another admin of 150 first." (Saber takes Plan off Ranger.)
2. The note to Hunter (142's admin), making Ranger a member. Phone and desktop.
3. The note to Saber (master admin), taking Plan off Ranger.
4. The Undo's note to Saber.
5. The posting sheet: today's amber line, and the new one.
6. Bell, choice A: the line on Saber's bell, 150 switched off under Show; choice B: the same bell without it.

## The build, after his answer
High risk: a written plan, read by Astra and a fresh Opus; a FULL check. `state/lastadmin.ts` is the one rule; never by only taking its Plan branch out ([MSQ-LATER-LIST] C10): "+ New squadron" and a first admin's move in taken back (`fable-first-admin-takeback.test.ts`) pass through it. The posting's wait (`leavewar/sync.ts poHeldReason`) and the save check (`perms.ts lastAdminViolation`) read the same rule. Chat 624 (pull request 1090) keeps parts of `perms.ts`: `D:/raptor-work/622/c10/keep-out.md`; message it before touching `perms.ts` or `accounts.ts`.
