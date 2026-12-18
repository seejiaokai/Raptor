Read an exported copy of commit c893bf8d3 (D:/rc214a), read only, nothing changed. Security reader (D1411), blind.

# Summary

No hole lets anyone do what the rule forbids, or stops anyone the rule allows: every changed sentence is reached only
after `mayEditInput` / `mayDeleteInput` has already said no, and `state/perms.ts` is not in the change. One low-grade
exposure: the new account-state test inside `oneManRefusal` lets a member infer that another member's account has been
suspended (or made an admin), a fact otherwise shown only on Admin → Users and on that man's own bell. That test goes
beyond D2944's words, so it is a reading that should go to him. Three smaller notes follow. None of them is a blocker.

# Findings

## S1 (low): a member can infer that another man's account was suspended (or made an admin)

- **Setup:** the members' switch is on. Hex (a member) files a Meeting for Saber. The card on the Inputs list says "By Hex".
- **Action:** Bolt (a third member) opens Saber's meeting, or presses Delete on it in the calendar. He is told "Only
  Saber, Hex (who filed it) or an admin can change this." An admin then suspends Hex's account on Admin → Users, without
  archiving him. Bolt opens the same meeting again.
- **What is exposed:** the sentence now reads "Only Saber or an admin can change this.", while the card still says
  "By Hex". The switch is still on (Bolt can still file for others) and the kind has not changed (still a Meeting).
  Hex is still on the roster, not archived, so Bolt can rule out an archive. What is left is that Hex's account was
  suspended, or Hex was made an admin. A member cannot learn either fact anywhere else on screen: suspension shows only
  on Admin → Users and on Hex's own bell (people-accounts page, the line citing D2251, D2200). The same thing happens
  when Hex is made an admin, since `isAdminAccount` also drops his name.
  Cause: `ui/inputedit.tsx` `oneManRefusal` → `signsIn` = `a.on !== false && !p.archived && !p.deleted && !isAdminAccount(a)`.
- **Why it matters:** this is a small leak. It needs a before-and-after comparison, or knowledge of the switch and the
  kind, and it gives no reason for the suspension. But it is an account fact the app otherwise keeps to admins, and it
  is not what he ruled. D2944 says to name the filer "only where he may change it (the members' switch on, a kind he
  may file for others)". The account test (from Fable's scenario M7) and the admin test go beyond his words. Under D2611
  and [READINGS-LAPSE-FIX], a reading of his words goes to him before it is built.
- **The trade-off to put to him:** the current wording is more accurate, because a suspended Hex cannot sign in and so
  cannot change the meeting. Dropping the test reveals nothing, but names a man who cannot act until his account is
  enabled again.
- **Fix steps (recommended, his call first):**
  1. In `oneManRefusal`, reduce `signsIn` to the facts a member can already see: `!!p && !p.archived && !p.deleted`.
     Drop `accountOfPid` / `a.on` / `isAdminAccount`, and drop the `state/accounts` import if nothing else uses it.
     An admin filer then reads "Hex (who filed it)", which is also true: `filedForOther` holds for him and he may
     change it as an admin anyway.
  2. Write a failing test first. Hex is a member, the switch is on, Hex files a Meeting for Saber, and a member reader
     opens it. The window's foot is identical before and after `a.on = false` on Hex's account, and identical before
     and after Hex's account becomes an admin.
  3. If he prefers the accurate form, keep the code and record his ruling instead, with the inference named.
     Alternatively, apply the account test only when the reader is an admin, who can see Admin → Users anyway.

## S2 (note, for the database step): the sentence reads other people's account rows on a member's device

- `oneManRefusal` calls `accountOfPid(filer)` for a member reader. Today every account row is on every device, so this
  works. At the database step a member's role may not be allowed to read other people's account rows. `accountOfPid`
  would then return nothing, and the filer would never be named.
- This fails safe: the sentence gets narrower, and nothing is granted. But the words would silently break D2944's
  two-form rule. Fix S1's step 1 removes the dependency. If S1 is not taken, file it on the database-step list
  (`data-schema.md` / `handover-dataverse.md`): either the refusal needs a "can sign in" fact a member may read, or it
  drops the test.

## S3 (minor wording): an id the roster does not hold is printed raw

- `cs = id => PEOPLE[id] ? PEOPLE[id].cs : String(id ?? '')`. For a lead missing from the roster, the sentence prints
  the stored person id (for example "rocky"). The old code said "its owner" here, and the card's own rule says "someone
  no longer listed" (`ui/placedline.ts` nameOf).
- In practice this is hard to reach. A deleted man keeps his row with a "deleted" mark, and a person leaves the roster
  only when the undo/rollback of an add removes him. So it is a wording slip, not a real exposure.
- Fix: make `cs` return `''` for an id the roster does not hold, so the existing `|| 'its owner'` applies. Add a test
  with a lead id missing from the roster.

## S4 (accuracy, not exposure): the switch is read for the reader's squadron, not the filer's

- `filedForOther(x, r, r)` reads `membersFileOn()`, which is the switch of the signed-in reader's own squadron
  (`pageUnit('own')`). When Hex himself signs in, the rule reads his squadron's switch. After a transfer between
  squadrons whose switches differ, the sentence can name a filer who may not act, or leave out one who may.
- These are words only; the rule decides at the door. It is rare, and on another squadron's Inputs a member mostly sees
  only his own squadron (D2252). If it matters, read the switch for the filer's home on the input's day. Otherwise
  leave it.

# Explicit negatives — what was checked and found sound

1. **Enforcement is unchanged.** Each new sentence sits behind an existing refusal that the change leaves alone:
   `saveInputEdit` (`!mayEditInput`), `removeInput` (`!mayDeleteInput`), `caldrag.commitChipMove` (`!mayEditInput`),
   the calendar's keyboard delete (`!mayDeleteInput`), and the window's read-only foot (`readOnly`, computed outside
   the diff). `state/perms.ts`, the commit gate and Undo's ownership check are not in the diff. `filedForOther` is
   called only to choose words, and it changes no state. No door that used to refuse now lets someone through, and no
   door that used to let someone through now refuses. The routing changes (ALL AVAIL / ALL now going to the shared
   sentence in the calendar and in a calendar move) are words only.
2. **The filer's name is already on screen.** The filer named is the record's `by`, shown as "By Hex" on the card
   (`ui/inputcard-model.ts` cardOf) and as "Placed by…" in the window. `grpBy` exists only on records in the old shape
   (`engine/inputown.ts` deletes it on conversion), and `sharedRefusal` already named it, so it is demo data only (D56).
   A record with a `by` but no readable stamp, where the card hides "By" but the sentence names him, is also old data only (D56).
3. **No kind, reason, medical detail or answer is in any changed sentence.** The filer is named only for "Duty & other
   commitments" kinds (`memberFilesForOthers`). A member never files leave, a medical or an upchit for another man, so
   these refusals never name who filed one of those.
4. **The Leave War OIL card's "Where it came from"** names nobody ("Awarded by hand by an admin."). The same card
   already shows "Given by" and "Entered by" for a hand award, so the new line adds no fact about a person. The
   members' read-only sheet (RaptorSheet) still shows only the app's own credit.
5. **The OIL mode hint** drops "Whoever filed this … answered No" for "The OIL answer … is No". It names nobody, so it
   shows less than before (D2802).
6. **The hidden-warning note and hover** (`engine/warnhide.ts` hideNote, hideTitle) are fixed text, escaped where they
   go into the page (`esc(...)` in `ui/html.ts` and `ui/board.ts`), and shown only where a scheduler may hide a warning.
   `keptByItems` is the same test as the old two-item check, so which warnings stay hidden does not change.
7. **The Logic page's input line** is fixed text, and it says nothing about any person.
8. **Who reaches the account read, and failing open:** `oneManRefusal` runs only after a refusal. An admin in force
   passes the rule, so in practice the readers are members, or an admin switched to the member view, which is a member
   (R5). The guest view is gone (D2239). A pending or suspended person has no access to the pages. With no session,
   the rule answers yes and the sentence is never reached. Every missing piece leaves the filer out of the sentence: no
   account, no roster row, the switch off, a kind he may not file for others, or a record with no filer. None of these
   grants anything, so it fails safe, never open.
