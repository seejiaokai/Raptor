Group G1, build 4a3c1370c9, port 4601.

Server stopped, port released. Every browser my scripts started was closed by the script. No app file changed. I did not write report.md; this message is the report. Scripts: raptor-port/scripts/handpass/l441/g1/g1-*.mjs. Pictures: D:/raptor-work/441/walks/g1/ (sub-folders a, b2, c, d, e, f, g, h-desk, h-phone, i, j, k, n, o). Per-run logs: raptor-port/.tmp/l441-g1/*.txt.

**Method note.** My scripts print every observation as an "OBS" row and I judged the verdicts afterwards from those logs. I opened only a few pictures (the Hunter row, Edit Schedule on 149, the phone question, the holiday form and saved holiday list). Most pictures were taken but not opened. The verdicts rest on read-back text from the screen and on reloads.

**People mapping**
- Hunter is the 142 admin with Plan of 149 (Hunter had View of 150 until the A10 step ended it).
- Saber is the master admin.
- Kestrel is 149's own admin.
- Merlin is "Hawk", the second 149 admin. Saber gave him a sign-in "mer9" as Admin.
- Condor is "Finch".
- Ghost is "Eagle" and "Viper". He is a 142 admin (sign-in "gh1", given by Saber). I used him as the person Plan or View is given to, and as the View holder.
- Ranger is the 142 member.
- Osprey is the 149 member.
- Squadron 150: Saber made it through Admin → Squadrons → + New squadron with Kestrel as first admin. Saber then added Talon (home 150, Admin).

**Results**

| Id | Result | What happened | Pictures |
|---|---|---|---|
| F1 | PASS, with one part not exercised | Hunter on 149 signed four boxes and pressed Publish day. The toast said "Monday published and approved". The View-only Sched Signed line read "PLANNED Saber · 142". CUR CK never offered Hunter. SKED CK, PLANNED BY and APPROVED BY offered only Kestrel and "Saber · 142", because Hunter has no Scheduler tick. I did not tick Hunter, so "Hunter offered when ticked" is NOT EXERCISED. 142's Monday stayed unsigned and unpublished (4 to sign, no mark, only its own note). | j-before, j-signed, j-published, j-viewer-149 |
| F5 | OPEN READING (a fault candidate, below) | Hunter added a Public holiday on published Mon 13 Jul in 149's Leave War, through Settings → Events…. It saved. 142's list did not gain it. No "Already published as working days…" warning showed, and no OIL list opened. No bell line went to Kestrel, Merlin, Hunter or Saber. I had filed no input on that day, so a bell line may not be expected. | n-form, n-after-save, o-142-holidays |
| F16 | NOT EXERCISED | Needs a 149 bid, bidding opened and the decision. I ran out of budget. | – |
| F19 | PASS | In Hunter's Role box on 149, Admin was greyed with "Only 149's own admins or a master admin can make an admin of 149." (Osprey; Condor too). Kestrel's and Merlin's sign-in boxes were read-only, with "…can change a 149 admin's sign-in." Typing in the box timed out. Hunter made Merlin a member and it saved ("Saved"). Undo was refused with "Only 149's own admins or a master admin can make an admin of 149, so this can't be undone." The Undo button then greyed with those words, and Merlin was still a member after a reload. | b-h-merlin-demoted, b-h-undo, b-h-merlin-after |
| F20 | PASS | Hunter's Plan button for Ghost was greyed with "Only 149's own admins or a master admin can give or end Plan of 149." After Kestrel gave it, Hunter's None, View and Plan buttons were all greyed. Kestrel gave Ghost Plan of 149 and it held after reload. A bell line "Given Plan of 149" reached Merlin, Ghost and Hunter. Kestrel did the giving, so he has no line of his own. For a member (Ranger), Plan was greyed with "Plan is for admins only." For a man with no sign-in, Kestrel saw "No sign-in. Ask 142's admin to give him one first." Those are not the draft words "Give him a sign-in first to give access." (Merlin and Condor showed that line on 149's own page.) | c-k-ghost-plan-saved, c-h-ghost-plan-locked, c-k-ranger-plan-grey |
| F21 | PASS | Kestrel was 149's only own admin. Hunter on Member, Suspend, Archive and Delete got "Kestrel is 149's last admin. Only 149's own admins or a master admin can make another." Saber got "Kestrel is 149's last admin. Make another admin of 149 first." Delete's first-press text was "Goes: his account, his Quals row, every day still to come. Days he flew keep his puck. Can't be undone." Kestrel stayed Admin after a reload both times. The second press of Delete also refused. A "fellow admin" could not exist while Kestrel was last, so that person was not walked. The posting route was NOT EXERCISED. | a-h-kestrel-*, a-s-kestrel-*, b-hunter-kestrel-member |
| F24 | PASS | Hunter made Ghost, who held Plan of 149, a member. It saved. Plan of 149 ended in the same change. Kestrel, Merlin and Ghost got "Plan of 149 ended: made a member · Hunter". Hunter pressed Undo and it said "Undid: Ghost's role". After a reload Ghost was Admin again but without Plan (the Plan button is greyed for Hunter). Hunter cannot give Plan, so I read this as D2402. Nobody was left holding Plan as a member. | c-h-ghost-member, c-h-ghost-undo |
| F30 | **FAIL**, two parts | (a) Hunter changed Ghost's sign-in name on 142's Admin → Users, then picked 149. Undo was NOT greyed: it read "Undo — Ghost's sign-in name". Pressing it under 149 undid the 142 change ("Undid: Ghost's sign-in name"). D2593 says an access change belongs to the squadron it was made on and its Undo waits there. (b) With a 142 schedule note (a different kind of step), Undo under 149 was greyed, but its words were only "Undo". They did not say the 142 changes are on 142's Undo, which D2593's line requires. Pictures d-h-undo-149-greyed and e-h-149-undo-state. After the picks, the 142 change was undone under 149 and nothing was left on 142. | d-h-undo-149-greyed, e-h-142-note, e-h-149-undo-state |
| F31 | PASS on desktop and phone | A half-typed "Add a person" form (two boxes) plus picking 149 asked "Discard what you typed?" with Discard and Keep editing. Keep editing left the form and its values on 142. Discard moved to 149 with the form closed and no "Probe" person on either squadron. On the phone the question showed in the ☰ drawer (picture h-P-pick-with-form). The "Not saved" part is NOT EXERCISED. | h-D-pick-question, h-P-pick-with-form, i-pick149, i-keep, i-discard |
| F36 | OPEN READING (settlement 6) | I made one day-note change on 142 and one on 149, then cleared edit history with 149 in view. The first press said "Tap again to clear 3 entries". The second said "Cleared 3 entries". 149's history went from 1 to 0. 142's history stayed at 1, and 142's note stayed. So it cleared the squadron in view only. Neither the page nor the note names which squadron. The "3" is unexplained: I counted 1 change this week on each side. I did not press "Clear old clutter". | e-h-hist-149, f-h-hist149-after, f-h-hist142-after |
| A5 | PASS | Hunter gave Ghost View of 149 and it saved. Plan stayed greyed with the same words. No Save route changed Plan. Nothing to ask of existing Plan holders, since Ghost was the only other one then. Ghost's own bell line for View was not read, because a later Undo took the View back (see F30 and A32). | c-h-ghost-open, c-h-ghost-plan-grey |
| A6 | PASS (waiting-request route NOT EXERCISED) | On 149, Hunter saw Admin greyed in the Role box and in the Give sign-in role list (admin is disabled). Kestrel saw Admin enabled and gave Condor "con9" as Admin. After a reload he was Admin, and he signed in with the Admin pages. Condor's bell said "Made an admin of 149 · Kestrel". The + Add a person form on 149 has no Role box, so it can only add a member. Give access to a waiting request was not walked. | g-h-condor-give, a-h-add149 |
| A7 | PASS, posting route not exercised | Kestrel suspended Merlin, an admin. Hunter opened him: the sign-in box was read-only and Enable worked ("Merlin can sign in again"). After a reload Merlin was Admin with his sign-in "mer9". Kestrel archived him and Hunter pressed Restore. Merlin was back as Admin with "mer9", and he signed in with the Admin pages. The note read "he'll be asked to check his quals and CAT". A suspended member as comparison was not walked. | b-h-merlin-suspended, c-h-merlin-restored |
| A8 | PASS | Same steps as F19. Kestrel promoted Merlin back (Saved) and he held after reload. Merlin signed in as "Merlin · Admin". | b-k-merlin-restored |
| A10 | PASS | Before 150 had its own admin, Saber trying to end Kestrel's Plan of 150 got "Kestrel is 150's last admin. Make another admin of 150 first." It stayed after a reload. Saber added Talon (home 150) and made him Admin. After that Saber could end Kestrel's Plan of 150 ("Saved"). Hunter's picker offered "142 Your squadron, 149 Full access, 150 View only". On 150 he got only View-only Sched and Help, badge "Hunter · View only". Hunter's View of 150 was in place from the start of the walk. The Plan-holder-refused-on-a-squadron-with-no-admin wording ("Only a master admin can make another") was not reached, because only Saber pressed there. | g-s-add150, g-s-talon-admin, g-h-150 |
| A12 | PASS in one part, other part NOT EXERCISED | Two admins on one row is a two-live-tab case, so it is NOT EXERCISED (D4182). The same-admin version, using the sign-in name: Kestrel changed Osprey's sign-in name (us9 to us9b) and Saved. He reopened the row, typed a new value, then pressed his own Undo. The note said "Osprey's row changed while it was open, so nothing was saved. Open it again." The form closed and the typed value was lost, so no later Save could overwrite. After a reload the name was back to us9. I never pressed Save on a stale form. The refusal came at the Undo press. Pictures: h2-after-undo, h2-after-save. | h2-after-undo, h2-after-save |
| A21 | PASS | While 149's Monday was incomplete, Publish was greyed with "Sign off CUR CK, SKED CK, PLANNED BY, APPROVED BY before publishing Monday". After the sign-offs it published. A change on the published day (a note) showed "1 pending" and the four names fell, and "Publish AL1" was greyed with "Sign off … before publishing AL1". I re-signed and published. The note read "Published AL1 · 1 item on Mon only · approved by Kestrel". View-only Sched then showed "AL1 — as issued" and the Signed line. The original stayed readable under "ORIG". The "time missing blocks signing" part was not walked. Viper and Ace on 149 had no edit controls (Ghost, a View holder, got View-only Sched and Help). 142 stayed unpublished, with no second amendment. | j-signed, j-after-change, k-al1 |
| A24 | NOT EXERCISED beyond F5 | I did not file OIL questions, so Later, the bell tap and "only 149 gains the holiday" were not walked. | – |
| A31 | PASS, with a clear caveat | Ranger (member) had no Admin page. Ghost, a View holder, on 149 had only View-only Sched and Help. Hunter on 149 reached Admin → Data and the clear worked as in F36. Saber was not pressed on Data. | f-ghost-149 |
| A32 | **FAIL** (same cause as F30) | Hunter's Undo list ran in one order across squadrons. With 149 picked, Undo undid a 142 step. On 142, Undo undid a step made on 149 ("View of 149 given · Ghost"). Redo then redid it. The Redo button read "Redo — Ghost's sign-in name" and carried the 142 step while on 149. "Other squadron's steps wait" did not hold. The conflict with another person's change on the same item is NOT EXERCISED (Undo clears at sign-out, so it can't be walked in one browser). "Sign out clears the list" was only seen as an absent button on the view-only page. | d-h-undo-149-greyed, rows A32.* in d.txt |
| A33 | PASS on desktop and phone | Bell tap on a 149 line with a half-typed form asked "Discard what you typed?". Keep editing left the form and the page in place. The member-view switch asked the same and Keep editing left Hunter as "Admin" with the form kept. The Input window, self-saving box and Not saved parts were NOT EXERCISED. | h-D-bell-question, i-memberview |

**FAIL in full: F30 / A32 (one cause)**
- Signed in: Hunter, a 142 admin with Plan of 149.
- Steps pressed, F30(a): on 142's Admin → Users he opened Ghost's row, changed the sign-in name (gh1 → gh2) and pressed Save ("Saved"). He picked 149 and pressed Undo.
- What the screen showed: the Undo button read "Undo — Ghost's sign-in name" and was live. Pressing it said "Undid: Ghost's sign-in name". Back on 142 the Undo was greyed.
- Saved after reload: the sign-in name was back to gh1. The change was undone from 149.
- Other places: the other order also happened. A step made on 149 (View of 149 given · Ghost) was undone from 142. The Redo button on 149 listed a 142 step.
- Expected: Undo reaches only the squadron in view, the greyed Undo saying why ("Your 142 changes are on 142's Undo"), and "a change of someone's access belongs to the squadron it was made on" (D2593).
- Pictures: d-h-undo-149-greyed, e-h-149-undo-state, c-h-undo-on-149. The Undo title text, not a picture, shows the refusal words missing.
- A 142 schedule-note step was correctly greyed under 149, but with the bare label "Undo" and no reason shown (F30(b)). The host may want to see whether the reason appears on hover or long-press. I read only the button's title text.

**OPEN READINGS**
- F36 (settlement 6): the clear took only 149's entries, but the screen never names the squadron. The count "3" does not match what the history windows showed (1 and 1 for the week).
- F5: the "Already published as working days: Mon 13 Jul…" warning (D2193) did not show when Hunter saved a holiday on published Monday 13 Jul. No OIL list opened. This may be fine if there was no input to ask, but the warning wording is separate from the OIL list. Please check this one.
- F24: Hunter's Undo restored the admin role but not Plan, with the word "Undid: Ghost's role" (no mention of Plan). I read this as the D2402 "only if the presser may give that Plan" case, but it is a reading.
- F30(a) shows "Undo is live under 149 for a 142 access step". It may only be a gap for Users pages if D2593 was only built for schedule steps. The host should say whether D2593 covers the Users page.
- A12: the refusal came at the Undo press (the form closed and the typed value was lost), not at a later Save press. This differs from the scenario's wording, and the "last screen wins" fault did not appear.

**NOT EXERCISED**
- F16 and A24 (Leave War decision and OIL answers).
- The "Hunter offered when ticked" half of F1.
- Waiting-request route of A6 and A2.
- The posting route in F21 and A30.
- Two admins on one row (A12 first half).
- A32 conflict naming the other person.
- F31/A33 "Not saved" band.
- A31 for Saber.

**Refusal words seen (who saw each)**
- "Kestrel is 149's last admin. Only 149's own admins or a master admin can make another." (Hunter)
- "Kestrel is 149's last admin. Make another admin of 149 first." (Saber)
- "Kestrel is 150's last admin. Make another admin of 150 first." (Saber)
- "Only 149's own admins or a master admin can make an admin of 149." (Hunter, Role and Give sign-in)
- "Only 149's own admins or a master admin can change a 149 admin's sign-in." (Hunter)
- "Only 149's own admins or a master admin can give or end Plan of 149." (Hunter)
- "Only an admin of 150 can give access to 150." (Hunter)
- "Plan is for admins only." (Kestrel; Hunter on Osprey)
- "Give him a sign-in first to give access." (Hunter on Condor and Merlin)
- "No sign-in. Ask 142's admin to give him one first." (Kestrel on Ghost)
- "…so this can't be undone." (Hunter's Undo)
- "Osprey's row changed while it was open, so nothing was saved. Open it again." (Kestrel)

**Console errors:** none in any run (errs [] every time).

**Token figure:** not known.