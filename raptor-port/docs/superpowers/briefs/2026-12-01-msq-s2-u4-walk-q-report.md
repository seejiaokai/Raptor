Model: Opus 5.5 (claude-opus-5-5)

# Walker Q: U4's walk on the phone (WebKit, 402×874, touch, 3x pictures, port 4749)

**Set-up.** I served the host's build (bundle index-C6syM5J8.js, checked on every page load) and have now stopped my server on its port. Every world was made by presses on the same port, in this order:
- the base world, by copying the kit's u4-world;
- "Two requests" (Nova and Blaze asking 149), by copying u4-stage;
- for U26 only, a stranger, Viper, asking 142, and Kestrel archiving Merlin.

Each was saved once and loaded into fresh phone contexts. I never used `?fresh=1`, never wrote the browser's storage by hand, never used the developer tools to change data, and never changed the clock.

**Errors:** no console error, page error or failed request in any script or in any of the 93 U26 cases.

**Taps:** the picture after each tap landed 58–117 ms after the lift; most were under 100 ms.

**Pictures:** all in `D:/wt/a225-u4/raptor-port/docs/img/handpass/2026-12-01-msq-s2-u4/q/`. Raw logs and JSON are in `D:/wt/a225-u4/raptor-port/.tmp/n226-q/`.

## PU-P: plain-user round (Kestrel on 149) — PASS
1. **Order, top to bottom:** top row (search, Filter, "+ Add a person"); "Waiting for access"; "Nobody is waiting for access."; rule; "People · 10"; column heads; 11 rows, Condor to Shrike; rule; "▸ 142 · 61 people"; "▸ 150 · 1 person"; no Archived line. The page is 402 wide (no sideways scroll). Pictures: PU-1a-top, PU-1b-foot.
2. **"People · 10" pressed** at its left edge and at its middle: nothing folds and the order is unchanged. PU-2a/2b.
3. **142 and 150** open and close; the first 142 row stands in sight. PU-3a–3d (each with its -tap picture).
4. **Filter** closes by its own button, by a tap outside and by Escape; after Escape the focus is on the Filter button. PU-4a–4f.
5. **Pilots ticked:** the button reads "Filter · 1" and the line reads "Showing 6 of 11 · Clear". That line's Clear removes both. PU-5a–5d.
6. **"Osprey" typed:** the page shows only the top row, "People · 10", the column heads and Osprey. No Waiting, no rules, no folds. PU-6-osprey.
7. **The box's own ✕** clears the search and the whole page comes back. PU-7a-x, PU-7b-whole.
8. **Rows:**
   - Osprey's row opens and Cancel closes it.
   - Kestrel's row carries the "you" tag and its button is disabled.
   - The hint reads "Your own account — another admin can change it", and a tap on the row opens nothing.
   - Pictures: PU-8a–8c.
9. **"+ Add a person":** the form opens and the button leaves the top row; Cancel brings it back. PU-9a/9b.
10. **Merlin archived** (note "Merlin archived"):
    - The page reads "People · 9", then "▸ Archived · 1" right under the list, with no rule between them, then a rule, then the folds.
    - Archived opens; Merlin's row opens and closes; the fold folds.
    - Pictures: PU-10a–10g.
11. **Restore:** with a Post in date picked, the note reads "Merlin restored — he'll be asked to check his quals and CAT". The Archived line goes and the heading reads "People · 10". PU-11a–11f.

## U26: unfinished work when leaving — RECORD (KR not built)
Script q-u26 ran 93 cases.
- **Who:** Hunter on 149, every press; Saber on 149, the squadron pick and another page.
- **Set-ups,** each with the work in view and with its group hidden by "zzqq":
  - a whole row (Osprey's sign-in typed as walk9@mail);
  - Ranger's short row (149 line set to None);
  - an archived row (Merlin renamed Walkmerlin in the box);
  - a filled Add form (Walkadd);
  - a changed Give access (Nova, callsign Walknova);
  - an opened but unchanged row.
- Pictures are named `U26-<H|S>-<set-up>-<view|zzqq>-<press>-{1-before, 2-press-tap, 2-press, 3-back}`; there are 396 of them.

**What each press does, both with the work in view and hidden by "zzqq":**
- **Pick a squadron:** refused. The squadron (149), the page, the search ("zzqq" stays) and the ticks are kept. Note: "Blocked: save or cancel the open row, then pick 142."
  - For the Add form: "Blocked: add or cancel the new person, then pick 142."
  - For Give access: "Blocked: finish or cancel giving access, then pick 142."
- **Member-view switch:** refused the same way. Note: "Blocked: … then switch to the member view."
- **Bell** (Viper's 142 line): refused. Note: "Blocked: … then press the bell again."
- **"Edit on 142 →":**
  - On the changed short row it is refused: "Blocked: save or cancel the open row, then pick 142."
  - With the Add form or Give access held, Ranger's row opens beside it, and the press is refused with that work's note.
  - With a whole or archived row held, opening Ranger's row replaces it with no question. The press then lands on 142 with Ranger's whole row open, and the earlier draft is dropped.
- **Undo** (after Hunter's own save of Mako's View of 149): **not refused.** It undid that save ("Undid: View of 149 given · Mako") while the held work stayed exactly as it was.
- **Another page** (☰ menu → Quals): **never refused, and no note.** It went through for every kind of held work, in view or hidden, for Hunter and for Saber. Back on 149's Users the work is gone and all typing is dropped. Picture: U26-H-whole-view-page-2-press-tap shows Quals with no note.
- **After any refused press:** going back to 149 and clearing the search brings the held work back with its typing; all "…-3-back" pictures show this.
- **Opened but unchanged row:** the squadron pick goes straight to 142 and the row closes. Another page also goes through.

**Firm (U4) checks — PASS:**
- **Clearing without leaving** (the clearonly cases), for all five set-ups:
  - The row, the Add form and Give access all come back with their typing.
  - Cancel and reopen shows the saved values (us9; View; Merlin).
- **Opening another row:**
  - Heron's row over Osprey's draft, Osprey's row over Ranger's draft, and Osprey's row over Merlin's: the new row opens with no question.
  - The replaced draft is not saved: reopening shows us9, View and Merlin.
- **Another request:** Blaze's Give access replaces Nova's, and Nova reopens as Nova.
- **RECORD:** with Osprey's changed whole row open, pressing Blaze's Give access opens it beside the row; both are open at once (whole-view-otherreq).

## U27: add people from both doors — PASS
- **The two doors** (the page's "+ Add a person" and Quals' "+ Add person") open the same form. It sits under the top row, on screen, before any scroll (page scroll 0, form at 181–493 of 874). Cancel brings the button back. Pictures: U27-01, -02, -04, -05.
- **Walkpa** (Pilot, CAT B, walkpa@mail, Member, Post in Mon 7 Dec):
  - Note: "Walkpa added — walkpa@mail can sign in now".
  - Heading 10 → 11.
  - Searching "Walkpa" shows People with only his row. U27-08, U27-10.
- **Walkwb** (WSO, CAT C, no sign-in, through Quals' door, "zzqq" typed):
  - "Nobody matches." stays alone under the form.
  - Note: "Walkwb added to the roster — set flight and quals on the Quals page".
  - Heading 12. U27-12.
- **Walkpc** (Personnel, by Saber on 150, "Walkpc" typed): 150's heading 1 → 2, and People shows his row. U27-19.
- **C1:** after each add, with or without a search, the form **stays open and emptied**, which is the code's stated intent. Cancel brings the button back, and no second man is added.
- **Quals:**
  - 149: "Walkpa WP … B" and "Walkwb WB … C".
  - 150: "Walkpc WC".
  - Pictures: U27-16, U27-21.
- **Leave War:**
  - Walkpa is listed under OPS P with 1–6 Dec hatched; he counts from 7 Dec.
  - Walkwb is listed under OPS W.
  - Picture: U27-17.
- **Walkpa signs in:** he lands on 149's member view. U27-22.
- **No sign-in (RECORD):** the row reads "no sign-in · WSO · CAT C". Its Sign-in dot is grey (labelled "No sign-in") and its Roster dot is green. U27-15.
- **Clean-up:** all three deleted; the headings are back to 10 and 1.

## U28: whole-row tasks — PASS
- **Give sign-in:**
  - Note: "Walkgs can sign in now".
  - Both dots turn green, and he signs in. U28-01a–d.
- **Sign-in and access together** (Hunter changes the sign-in to walkgs2@mail and the 142 line to View):
  - Save shows "Saved", and both changes show on reopening.
  - Cancel and Escape each save neither.
  - Pictures: U28-02a–f.
- **"▸ What each role allows"** opens, closes and reopens. The table is readable at 328 wide on a 402 page, and the typed values are kept. U28-03a–d.
- **Suspend:**
  - Note: "Walkgs suspended".
  - RECORD: the Sign-in dot is red ("Sign-in suspended") and the Roster dot green.
  - He can still be found on People.
  - Pictures: U28-04a–c.
- **Suspended sign-in:** "Your access is suspended — Ask an admin to enable it when you're back." U28-05a.
- **Enable:**
  - Note: "Walkgs can sign in again", and he signs in.
  - RECORD: he sees no note.
  - Pictures: U28-05b/c.
- **Hunter on Kestrel's row:** the sign-in box is read-only, with "Only 149's own admins or a master admin can change a 149 admin's sign-in." U28-06.
- **Hunter on Osprey's row:** "Admin" is greyed in the Role box, with "Only 149's own admins or a master admin can make an admin of 149." The box itself is not greyed. U28-07.
- **Own rows** (Hunter and Kestrel on 149, Saber on 142): each carries "you", its button is disabled, and a tap opens nothing. U28-08a–c.

## U29: Archive, rename, Restore, "Restore as" — PASS
- **Archive:**
  - Note: "Walkar archived — his sign-in is suspended".
  - People 11 → 10, and Archived appears with 1.
  - The row reads "Archived 1 Dec 26 by Kestrel" and its sign-in is shown suspended.
  - Picture: U29-01b.
- **"Walkar" typed:** "▾ Archived · 1" stands alone, open on him. U29-02.
- **The archived row** has Callsign/Name, Post in, Restore, Delete and Cancel, and no Enable. U29-03.
- **Rename:** "Save name" gives "Renamed Walkarr". Searching "Walkar" still finds him, and so does "Walkarr". U29-04a/b.
- **Restore** with Post in Thu 3 Dec:
  - Note: "Walkarr restored — he can sign in, and he'll be asked to check his quals and CAT".
  - People goes back to 11 and the row reads "posting in 3 Dec".
  - The Leave War hatches 1–2 Dec.
  - Pictures: U29-05b/c.
- **He signs in:** "Welcome back, Walkarr — check your quals and CAT." "Check my quals" opens Quals. After a second restore, "Later" stays on the schedule. U29-06a/b.
- **Archived again, with a new live Walkarr added:** the archived row says "Walkarr is taken on the roster — give him another callsign." and offers "Restore as Walkarr 2". U29-07.
- **"Restore as Walkas":**
  - Two people now exist: Walkarr (no sign-in) and Walkas (walkar@mail).
  - Quals shows both with their own initials.
  - walkar@mail signs in as "Welcome back, Walkas".
  - Pictures: U29-08a–d.
- **Clean-up:** both deleted; People 10.

## U30: Delete — PASS
- **First press, on both the live and the archived row:** the button reads "Tap again to delete <cs>", with "Goes: his account, his Quals row, every day still to come. Days he flew keep his puck. Can't be undone." U30-live-1, U30-arch-1.
- **Backing out:** Cancel, closing the row with a press on it, or opening Osprey all leave "Delete" no longer armed on reopening. U30-*-2a/2b/2c.
- **Armed, hidden by "zzqq", then cleared:** the row comes back open and not armed (A's expectation). U30-*-3a/3b.
- **Two presses:**
  - Notes "Walkdl deleted" and "Walkda deleted".
  - With the callsign still typed, there is exactly one "Nobody matches.".
  - After clearing, People reads 10 and the emptied Archived heading has gone.
  - Pictures: U30-*-5, -6, U30-7.
- **No Restore, and Undo greyed.** Its words: "Adding, archiving or restoring a person, and a posting, aren't undone here — use Restore, Delete or the posting sheet's own Undo. A delete is final." Pressing it does nothing. U30-8.
- **Gone everywhere:**
  - Gone from the roster picker in Give access (it listed Walkdl among 10 choices before, 9 after).
  - Gone from Quals and from the Leave War.

## U31: short-row access — PASS
- **Ranger's row under "142"** shows only this squadron's line, plus Save and Cancel:
  - "Edit on 142 →" appears for Saber (on 149 and on 150) and for Hunter.
  - It does not appear for Kestrel or Mako.
  - Pictures: U31-01a–e.
- **None, then Cancel:** View stays.
- **None, then Save:**
  - Note: "Saved", and the row loses "also views 149".
  - Ranger's squadron menu then offers 142 and 150 only.
- **View given back:** 149 returns as "View only". Pictures: U31-02a–e.
- **An unsaved None survives** "zzqq" and clearing the search. U31-05a/b.
- **Plan given:** Kestrel gives the throwaway 142 admin Walkfa Plan of 149 ("Saved"). Walkfa's menu then shows "149 Full access", and he reaches 149's Users. U31-03a–d.
- **Hunter, a Plan holder, on Walkfa's 149 line:** all three choices are greyed, with "Only 149's own admins or a master admin can give or end Plan of 149." U31-04.
- **Rows of other squadrons' men** (member Ranger, admin Walkfa, master admin Saber, no-sign-in Ace): none shows a sign-in, a dot, posting details or whole-row actions.
- **No-sign-in row (RECORD):** "No sign-in. Ask 142's admin to give him one first."; Cancel only.
- Pictures: U31-06-*.

## U32: taps on every box, controls inside controls, refusals — PASS (focus after Cancel and Save: RECORD)
- **Every box takes its tap** over Add, Give access (both modes), a whole row, a short row and the archived row. A tap on a Post in box opens the calendar.
- **The calendar,** over Add, Give access and Archived, closes by the backdrop, by Escape and by picking a day. Every form underneath is intact. U32-cal-*.
- **Filter over an edited row:**
  - The first Escape closes Filter only, and the focus goes to its button.
  - The second Escape closes the row unsaved (it reopens as us9). U32-k1/k2.
- **A tap outside Filter, on Osprey's row:** Filter closes and the row opens once. U32-o1.
- **Refusals:**
  - Overlong: "A callsign or name is at most 14 letters — use a short form" (mark and note).
  - Callsign in use: "Osprey is already taken — callsigns must be unique".
  - Sign-in in use: "us9 already has an account".
  - No callsign: "Type the callsign or name".
  - No seat: "Pick pilot, WSO or personnel".
  - Each time nothing is added and the other fields are kept. After tapping away, coming back and retyping, the add succeeds with no stale warning. U32-r1–r5b.
  - First-run note: my blank-initials test added the man; that is correct, because blank initials are allowed (D225).
- **Hunter on Kestrel's sign-in box:** a tap reaches it, but it is read-only and a typed key changes nothing. U32-h1.
- **Focus (RECORD — the gap already filed):**
  - After Add's Cancel: the "+ Add a person" button.
  - After Give access, short-row or archived Cancel: nowhere (the page body).
  - After Save: the page body.

## Clashes on my run
**C1 (U27):** after a successful add, with or without a search, the form stays open and emptied. That matches the code's intent and A's expectation, not F's. U27-08, U27-12, U27-19. C2–C4 are not on my run.

## Leads to check (not findings; the host judges)
1. **A row tapped near the foot of the phone screen opens out of sight.** Its Save and Cancel sit below the screen and the page does not scroll them up.
   - Measured: tap at y 814 of 874; Cancel's top at 1101 (Shrike's whole row), 913 (Ranger), 875 (Saber) and 871 (Ace). Still out of sight after 1.2 s.
   - The page only scrolls a row into view on a landing.
   - It is not U4's change, but it goes against "nothing opens out of sight".
   - Script q-sight; pictures SIGHT-1…4 (each with -tap), and U31-06-master.
2. **(RECORD)** With the search box focused, a keyboard Escape shut a filled Add form ("Walkesc"). Its typing was lost and no note appeared. A phone has no Escape key, so this is walkers D and E's case. Picture U32-esc-search.
3. **Saber's short row** (a master admin, on 149's page) shows Save and Cancel with no line to change. Same picture: U31-06-master.

## Not walked
Nothing on my run is owed.

**Walk:** 705 pictures (396 of them U26) · 8 scenarios walked (PU-P, U26–U32) · 0 open findings (3 leads to check).

## Scripts
All in `D:/wt/a225-u4/raptor-port/scripts/handpass/n226/q/`:
- **Shared library:** q-lib.mjs, copied from u4-lib (port 4749, this build's bundle, a tap-picture timer, a page-order reader, a date picker).
- **World builders:** q-world.mjs, q-stage.mjs, q-stage2.mjs.
- **Scenarios:** q-pu.mjs, q-u26.mjs (plus the q-u26-sum.mjs reader), q-u27.mjs, q-u28.mjs, q-u29.mjs, q-u30.mjs, q-u31.mjs, q-u32.mjs, q-u32r.mjs.
- **Extra checks:** q-sight.mjs (lead 1), q-explore.mjs (read-only).

The pictures in this report are from each script's last run. Earlier runs of q-pu, q-u28 and q-u32 were overwritten under the same names.