Model: Opus 5.5 (claude-opus-5-5), the security reader (D1411), on the copy D:\rr\s2-223u3f2-security.

**Result: no hole found.** I found no finding of any severity in fix round 2, and none in what rounds 1 and 2 together leave open.

I read READ-BRIEF.md whole, and its "Read first" item 3 before making any claim about access (D2956). That covered how-we-work-when-needed.md §The platform and the database, data-model.md §11 with its note of 8 Nov 26, and handover-dataverse.md §1 to §2. So I judged against the app's own roles, since the database refuses nobody. I left out what the brief says is not a finding (D2955, D56, D785 and the filed items).

**What round 2 changes, and my judgement:**
- **R2-1** (UsersPanel.tsx, stillListed, line 1483). The check is now `seen.at.people === onPeople(v, pid)`, so it asks both ways. It closes the round-1 road: a short row put away while the man is given Plan unseen came back open with View picked, and its Save lowered the Plan. Now that row closes, silently.
- **R2-2** (escBackAt at UsersPanel.tsx about lines 1933 to 1939, and the new `back` argument of useEscRow in sheetfocus.ts about lines 282 to 296). This only moves the keyboard after Escape: to the exact row (found by its squadron and its man), or else to that fold's heading. It writes nothing, opens no row and opens no fold. Pressing Enter on the heading only folds or opens that heading. It never puts the keys on the man's other copy, so a later key cannot open the copy he did not press.

**Explicit negatives.** Marked [TEST] where my proof ran and passed; the rest are by reading.

1. [TEST] A short row put away by a **Seat tick** (not the search). Hunter's row opened under ▾142 with View picked, then hidden by the tick. Saber gives him Plan of 149 unseen, then the tick is cleared. The row comes back closed, the Plan stands, and no note is said.
2. [TEST] A short row put away by **leaving Admin → Users** (the list hidden, then shown again), with the same Plan given unseen. It comes back closed, the Plan stands, no note.
3. [TEST] The mirror case. Hunter's row pressed on **People** while he holds Plan, None picked to end the Plan, then put away by leaving the card. Saber lowers the Plan to View unseen. The row comes back closed, View stands, no note.
4. [reading] **Can a Filter hide a Plan holder's People row while showing his fold row?** If it could, that would break the "on People" check (it relies on what the filtered list shows). It cannot:
   - The ticks are judged per man, against the page's squadron, whichever group he is drawn in (usersfilter-model.ts `keeps`; the Plans tick is worked out for the man himself).
   - Plan holders and fold rows are both matched by callsign only (userslist-model.ts: `planners` and `foldsOf`, both with sign-in search off).
   - So both of his rows show or neither does. A man holding a Plan but on no roster has no fold row; when that Plan goes he leaves the list, and the row closes on that.
5. [reading] **Line changes the "on People" check does not catch** (View given or taken while the row is put away):
   - A pick now equal to his line is let go on the next draw (pickNowHeld).
   - A pick made on a sign-in no longer his closes the row (pickCannotGo).
   - What is left is a raising pick (View or Plan) whose result is exactly what the admin chose, from whatever he holds now. No right moves that the screen did not offer.
6. [reading] **"Edit on 142 →"** (UsersPanel.tsx lines 915 to 937 and about 1565):
   - Its press is checked again first.
   - Whether the destination may be edited is checked at the press and again after the pick lands (`UNIT === home && mayEditOn`).
   - The row that opens after landing goes through `adminThere(pageUnit('own'))`, and its contents are read at that moment.
   - Only "Edit on" asks the landing to open a row; the bell and Quals landings only ring or fold.
7. [reading] **The search and the folds show nothing more of another squadron's men:**
   - Another squadron's man is never matched by his sign-in name.
   - A short row carries no account id (decision 2).
   - Its second line shows only his seat and CAT, his role in words, and what he holds of this squadron.
   - The Archived fold holds the page's own squadron's men only.
   - Round 2 touches none of these.
8. [reading] **Round 2's tests only touch the tests.** Its change to msq-s2-u3-model.test.ts is a type cast in the test alone.

**My proof file:** D:\rr\s2-223u3f2-security\raptor-port\src\ui\zz-security-1.test.tsx

Run from raptor-port with `npx vitest run src/ui/zz-security-1.test.tsx`. It printed `Tests  3 passed (3)`.

On the first run, test 3 failed only on my own expectation: I wrote 'main', and the app's word for a View is 'view'. That run already showed the guard held (the row did not reopen, View stood, no note). After correcting the expectation, all three pass.

Names of the three tests:
- "put away by a Seat tick, Plan given unseen, tick cleared: closed, the Plan stands, no note"
- "put away by leaving Admin → Users, Plan given unseen, Users shown again: closed, the Plan stands, no note"
- "pressed on People (Plan holder), None picked to end the Plan, put away; another admin lowers it to View; back: closed, View stands"

These are negatives, so they are not failing tests. I left the file in the copy. I ran no full suite and no build.