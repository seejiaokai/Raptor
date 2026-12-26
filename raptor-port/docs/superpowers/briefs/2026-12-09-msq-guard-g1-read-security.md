# G1 "Discard what you typed?" — the security read (chat 325, his D1411)

I read an exported copy of `cba894330` (D:/raptor-work/325/rc), blind: I did not write this code and saw no other
reader's report, brief or handoff block. No handoff block was pasted into my context. I changed nothing in the copy.
My one question: can this change let anyone do, see or keep something their rights do not allow?

## Result: no finding

I found no hole. Every place the change waits for an answer re-checks rights after the wait, or is caught by a check
that was already there. The card only ever names forms the person already has open on their own screen. Details below,
with one proof test that I ran.

## Proof test (run, passes)

`D:/raptor-work/325/reads/security-scratch/sec-pick-rights.test.tsx` (its own `vitest.config.ts` beside it; run from that
folder with `npx vitest run sec-pick-rights.test.tsx --config vitest.config.ts --maxWorkers=2`; it needs a `node_modules`
junction to the main folder's, which I made and then removed with `rmdir` — never `rm -rf` through a junction).

The setup: Hunter (142's admin, with Plan of 149) types two boxes in "Add a person" and picks 149 from the top bar, so the
card stands. While it stands, his Plan of 149 is taken out of the store underneath him, the way another admin's save would
land. The test checks that 149 is no longer one of the squadrons he may read, that the card is still up, and then presses
Discard.

The result: he is not left on 149. Discard runs the pick again with no check of its own that 149 is still his to read
(`state/pick.ts` l.103–125 → `enterPicked` → `state/store.ts` `enterSquadron` l.1366). But the notify that comes straight
after the entry runs the old midnight re-entry check (`store.ts` `maybeReenter` l.1468 → `entryDue` l.1445
`pickStandsOn`). That check moves him home in the same run, before anything is drawn. 1 test, 1 passed.

## What I checked, and found nothing

**1. The names on the card's second line** (`ui/guard.ts` `discardName` l.667, `recordName` l.658;
`ui/discard-names.ts`).
- Every name comes from one of two places. One is a form the person has open now: a window's own heading, a Leave War
  sheet's head or the Input window's title, all read from the page. The other is the record that open form edits: the
  man's callsign on his open row, the request's callsign in Give access, a squadron's number, a place's name. In every
  case it is text already on that person's screen. No name is built from data the form does not already show.
- The words are shown as plain text (`DiscardCard.tsx` NamesLine; `AskCard` puts the text in as text). Nothing is
  written in as raw HTML, so a name cannot run as code.
- Members and guests: their forms are the Input window, Help's report, their own Leave War sheets, and the Tracker
  windows. A member's flex settings count no boxes (`FlexSettings.jsx`, `admin ? … : opened`). So their cards name only
  their own forms.
- View or Plan of another squadron: Admin is not offered on a squadron he only views. Plan forms are drawn on that
  squadron's Admin, which he may already see.
- Rights changing while the card stands. The card is dropped, as Keep editing, when the person changes, when the
  squadron in view changes, or when every form it names has closed (`ui/discard.ts` `discardStale` l.45; checked on every
  store change, `DiscardCard.tsx` l.146). A sign-out or sign-in answers it too (`POPS_RESET`, `discard.ts` l.49). A
  midnight move changes the squadron in view, so the card goes. A right lost while the form stays open leaves the card
  naming a form still on his screen. That shows him nothing new.
- At Logout the card is answered first (`ui/logout.ts` l.59–76). After Discard the session ends and the page reloads,
  or, with a save still waiting, the sign-in screen replaces everything. A sign-in pressed meanwhile is held until that
  reload (D2322, unchanged).
- After a squadron switch: the switch only goes on after the answer, and a squadron change while the card stands drops
  it.

**2. Undo and Redo** (`state/undo-wire.ts` `squadronRefusal` l.673, `askFirst` l.726, `rerun` l.738, `withAnswer` l.715;
`ui/UsersPanel.tsx` `afterStep` l.592, `rowClosesAt` / `giveClosesAt` l.805–806; `ui/guard.ts` `stepAtRisk` l.712,
`judgedClosedBy` l.727).
- The hook runs after every check of the engine's own: who may undo (D148), conflicts, the blocked steps, the restore
  rules (`undo/timeline.ts` l.1199–1219 and l.1239–1254). While a card stands it only returns "refused for now". Nothing
  is written, nothing is marked blocked, and no older step is taken in its place.
- Discard does not apply the answer directly. It presses Undo or Redo again, through the full engine, so every rights
  check and the commit gate run again after the wait. The answer it holds is only good for that one call and that same
  step and direction (`withAnswer`'s `finally`, `entry.seq`), and it only stops the card asking twice.
- The "who is looking over the step" judge only decides whether to ask. Its `rows` / `afterStep` reads work on copies:
  `accountRowsNow` builds a new list (`accounts.ts` l.256–263), and so does `unitRowsAfter` (`units.ts` l.86–93). Nothing
  in the live store is changed by the judging. All real decisions still read the live store: `judge` (l.807) calls
  `judgeRow` / `judgeGive` with the default live reads, and the extra rows arguments added to `adminNow`,
  `accessLinesOf` and `accessChangedSince` change nothing when they are left out. With no step passed,
  `accessChangedSince` reads exactly as before (`past === envs`).
- Keep editing: the step is not taken, so his rights are unchanged and the form stays exactly as his rights already
  allowed.
- Discard: the step is taken by the engine as before. Forms are then closed by their own live judges, which were
  already there. The new closing after the step (`after`) only ever closes, and no press hands it a closer yet
  (`topstate.ts` `undoPress` with no third argument). The admin-only windows hide themselves the moment their right goes
  (`InputsSettings.tsx` l.42, `SansSettings.tsx` l.40, `DaysWindow.tsx` l.108: `adminOfUnit` read live). A demoted admin
  is moved off Admin and Edit Schedule by `refreshAccess`, which this change leaves alone.

**3. The doors**
- Squadron pick: covered by the proof test above.
- View switch: after Discard it runs again from the top, and its first step asks again whether he may switch at all
  (`store.ts` `switchFrom` l.976; `maySwitchViewHere`). Its last step checks that and the role again
  (`closeThenSwitch`).
- Page tabs and the ☰ links: after Discard `setPage` runs again (`store.ts` l.302 / l.314), which asks again whether the
  page is offered. Where it is not, it goes the other squadron's way, through its refusal and landing.
- The Undo's own page change (`stepPage` l.364): `pageOffered` is checked first, as before.
- Bell lines, the OIL list card and the access-request tap: run again after Discard through `enterForLine`
  (`belltap.ts` l.85), which asks again whether his pages may be that squadron, then the refusal. `openNotice` checks
  again that the line is still his, and `openBellRequest` reads the newest request on his own bell again. "Edit on 142 →"
  checks `mayEditOn` again once the pick has landed (`UsersPanel.tsx` l.1072–1073); after Keep editing nothing opens,
  because the squadron did not change.
- What a press carries (`discard`, `asks: 'undrawn'`) is read only by the card's own ask and by the test-only checker.
  `refuse`, the save waits and the rights checks never read it (searched every place it is read), so carrying an answer
  cannot get past a refusal.
- The member view never keeps admin forms. The switch to it only happens after Discard, and its closing then closes
  every form. After Keep editing, nothing switches.
- Logout is never left half done. Keep editing (or the Tracker's Stay) leaves him fully signed in. Discard closes the
  named forms quietly, ends the session, and then reloads, or leaves only the sign-in screen while a save waits. The card
  itself is only drawn inside the signed-in screens (`App.tsx` l.62–65).

**4. Anything else**
- Keep editing's "bring it back into view" asks Admin for its own Users or Squadrons section. It only happens while
  Admin is already mounted for him (`usersOutOfSight` reads Admin's own section report), and it opens nothing new.
- The record of the box typed last (`ui/lastcaret.ts`) also notes the password box on the Login screen. It keeps the box,
  never its value, and is read only to put the caret back inside a form the card named. Nothing leaks.
- The Tracker's three forms: Discard only runs the way out's own close. While a Tracker card stands, its Ctrl+Z and
  Delete keys do nothing. That takes nothing away from his rights and adds nothing.

## Notes, not findings (no way to misuse them; for the host to weigh)

1. **The pick does not check the squadron again after the card's wait.** After Discard, the squadron pick and its second
   ask (`state/pick.ts` l.103–121) enter `u` without asking `readableUnits()` again. They rely on the old midnight
   re-entry check to move him home in the same run (proved above), as the waits for a save and for the Tracker's question
   already did before this change. If an extra guard is wanted: add `|| !readableUnits(todayIso()).includes(u)` to the
   stop test in `closeThenPick` (l.124). Not needed for safety today.
2. **A card can be left unanswered if the signed-in screens are swapped out.** If those screens give way to the
   access screen (role pending or off) while a card stands, nothing draws the card and nothing answers it, until the next
   question or a sign-out. The press it held then never goes on (it fails safe), and the Tracker's Ctrl+Z and Delete stay
   off until then. I found no way to reach this in one browser tab while a card stands.
3. **Logout can be cancelled with nothing said.** If the Logout card is dropped as stale (a midnight move, or every form
   it named closed some other way), or answered Keep editing by a press off the card or by Enter, `logOut` returns with
   him still signed in. That is his ruling (D3413 138 A: Keep editing, he stays signed in), and the app stays plainly on
   screen. Noted only in case a shared computer matters to him.

The tidiness note was left out: it is outside this narrow brief.
