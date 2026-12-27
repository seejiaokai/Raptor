# U5 walk — walker Q's report (phone 402 WebKit; its final reply, saved by the host, 2 Dec 26)

Model: Opus 5.5 (claude-opus-5-5). Walker Q: phone, WebKit, 402 wide, touch, 3x, port 4784, frozen bundle index-B7GzD9Y1.js (checked on every load). Server stopped by its port at the end. Console errors, page errors and 4xx: none in any run.

All pictures are under raptor-port/docs/img/handpass/2026-12-02-msq-s2-u5/q/<scenario>/ and are named below relative to that folder. Logs are in raptor-port/.tmp/n232-q/.

**Set-ups.** The base world was built on the phone by Saber's presses (q-world). From it, Kestrel's presses on the phone made these copies (q-stage): pu, fourout, u23, u24, base2, out3, out2. Two more were made the same way for the posting day: dayset and u31.

**Sheet lines written down as I posted:**
- Harrier, no outcome: "On 20 Dec: off the manpower, nothing else."
- Raven, Overseas Sqn: "On 4 Jan: archived."
- Shrike, SANS: "On 11 Jan: becomes SANS."
- Merlin, Delete: "On 18 Jan the app deletes him automatically. Days he flew keep his puck." The card read "Delete Merlin? …".

**Clock stand-in, named.**
- Used in U30, U31 and U48. Playwright's clock was installed running, then fast-forwarded to 00:00:01 on T+1 (3 Dec 26). The jump fires due timers once, so the app's own midnight timer runs.
- A second tab was brought to the front during the jump, then the app's page was brought back.
- Headless WebKit kept the app's page "visible" throughout (logged). So what was exercised is the app's midnight timer, not its "shown again" check.
- A first try with setSystemTime fired no timer and changed nothing. That was the script's error and its result is not counted.

## Results

**PU-P — PASS (steps 1–12), step 13 RECORD.**
- 1: The page reads, in order: top row (Add button full width); Waiting; a rule; People · 7 (Condor, Falcon, Gannet, Harrier, Kestrel, Osprey, Shrike); ▸ Archived · 1; ▾ Outgoing · 1 with Raven tagged "posting out 4 Jan · Overseas Sqn"; ▾ Incoming · 1 with Heron tagged "posting in 14 Dec"; ▾ From other squadrons · 3 (Hunter, Saber, ▸ View only · 1 person); a rule; ▸ 142 · 61, ▸ 150 · 1. Exactly two rules. Column heads only over People. No sideways scroll. (PU-1-page-top, PU-1-page-groups)
- 2: Pressing "People · 7" folds nothing. (PU-2-*)
- 3: Outgoing, Incoming and the block each fold to "▸ … · n" with the count kept. The headings below move up by the group's height and come back exactly on unfold, measured. (PU-3-*-fold/unfold, tap pictures too)
- 4: "View only" opens on Ranger, grey 142, "Pilot · CAT IP · also views 149". (PU-4-*)
- 5: Archived, 142 and 150 each open and fold with nothing else changing. (PU-5-*)
- 6–7: Raven opens in Outgoing and Heron in Incoming, with the same controls as Gannet: Give sign-in, Archive, Delete, Cancel, the name and role boxes. Opening Gannet closes Raven. (PU-6-*, PU-7-*)
- 8: Hunter in the block shows "149 · None · View · Plan" with Plan lit, the full-access line, Save and Cancel. No "Edit on 142 →". (PU-8-hunter-open)
- 9: Kestrel's own row wears "you"; a tap opens nothing. (PU-9-*)
- 10: Filter opens and closes by its button, by a press outside and by Escape, and focus goes back to Filter. With Pilots ticked: "Filter · 1", "Showing 4 of 7 · Clear" (Condor, Harrier, Kestrel, Osprey); Outgoing and Incoming each say "Nobody matches."; the block keeps Hunter and Saber. Clear brings everything back. (PU-10-*)
- 11: Typing `rav` leaves only the top row and "▾ Outgoing · 1" with Raven. The box's ✕ clears it and the page comes back whole. (PU-11-*)
- 12: The Add form opens in place, its opener leaves the top row, and Cancel restores the page. (PU-12-*)
- 13 RECORD: Outgoing was folded, then I went to the Leave War and back. It came back open ("▾ Outgoing · 1"). (PU-13-after-leavewar)

**U01 — PASS.**
- RECORD, step-3 block on 150: before, "▾ From other squadrons · 2" with Kestrel and Saber; after, "· 1" with Saber only. (U01-1-150-block-before, U01-2-150-block-after)
- The 142, 149 and 150 pages match the headings table exactly, including the 150 fold order "▸ 142 · 61, ▸ 149 · 10". (U01-3-*)
- The six sign-ins land as the right person and home: Saber 142 Admin, Hunter 142 Admin, Ranger 142 Member, Kestrel 149 Admin, Osprey 149 Member, Mako 150 Admin. (U01-4-signin-*)

**U02 — PASS.** Matches the table.
- Saber has Users on all three squadrons.
- Hunter has Users on 142 and 149. On 150 (View only) there is no Admin in his menu at all.
- Ranger and Osprey have no Admin anywhere.
- Kestrel and Mako have no squadron list ("149 · Your squadron" only) and Users on their own squadron.
- Kestrel with Hunter's block row open and `hun` typed signs out; Osprey signs in and lands on View-only Sched. No Admin, no top row, no groups and no search are left over. (U02-*)

**U23 — PASS (steps 1–7); step 6b RECORD.**
- Raven and Heron (no sign-in) carry the same controls as Gannet.
- Osprey under Outgoing carries exactly his People controls: us9, Role, Save, Suspend, Archive, Delete, Cancel, "What each role allows".
- Suspend turns his sign-in dot red in place; he stays under Outgoing and the counts are unchanged. Note: "Osprey suspended". Enable: "Osprey can sign in again".
- Role to Admin, Save: "Saved"; he stays under Outgoing showing Admin. Back to Member: "Saved".
- Raven given wkraven@mail: "Raven can sign in now"; he stays under Outgoing with a green dot.
- Heron given a sign-in: "Heron can sign in now"; he stays under Incoming.
- 6b RECORD: once a sign-in is given there is no way back to "none" — only Save, Suspend, Archive, Delete, Cancel.
- Searching `us9`, `rav` and `heron` each shows one full row in his group.
- (U23-0 … U23-7-*)

**U24 — steps 1, 3, 4 PASS; 2 SHOW HIM; 5 RECORD; 6 NOT WALKED.**
- 1: Raven archived from Outgoing (SANS). Outgoing goes, heading and all; ▸ Archived · 1; People · 8. What tells Kestrel is the note "Raven archived; his posting out on 4 Jan (SANS) is replaced". (U24-1-*)
- 2 SHOW HIM: restored with Post in today (the box defaulted to 2 Dec), he lands on People with no tag and the old posting does not come back. Note: "Raven restored — he'll be asked to check his quals and CAT". (U24-2-*)
- 3: Archived again and restored with Post in 13 Dec: Incoming reads Raven (13 Dec) above Heron (14 Dec). (U24-3-incoming)
- 4: One press arms Delete ("Tap again to delete Heron" plus the goes-note). Cancel and re-open shows it not armed. Two presses: "Heron deleted"; "Incoming · 1" (Raven). (U24-4-*)
- 5 RECORD: Gannet's row was open on People; I posted him out on the Leave War (no outcome, 20 Dec) and came back. He is under Outgoing tagged "posting out 20 Dec", and his row is closed. (U24-5-back-from-leavewar)
- 6 NOT WALKED: the top-bar Undo is greyed after a posting. Its title reads "Adding, archiving or restoring a person, and a posting, aren't undone here — use Restore, Delete or the posting sheet's own Undo. A delete is final." The scenario's premise (Undo takes the posting back from Users) is not reachable in this build; this matches D350. (U24-6-undo-disabled)

**U25 — steps 1, 2, 3, 6 PASS; step 1 (what is in sight) RECORD, 4 RECORD, 5 RECORD.**
- 1: Walknova added with Post in 14 Dec. People stays at 10; "▾ Incoming · 1" shows him, "no sign-in", "posting in 14 Dec". Note: "Walknova added to the roster — set flight and quals on the Quals page".
- 1 RECORD: right after the press, the Add form stays open (cleared) at the top and the note shows. His Incoming row is off-screen below, at 1161 on an 874 screen. (U25-1-add-press-tap, U25-1-add-press)
- 2: Walkboss added with an Admin sign-in and Post in 15 Dec: he sits after Walknova with his sign-in, a green dot and Admin. Note: "Walkboss added — wkboss@mail can sign in now". (U25-2-*)
- 3: His opened row is whole. (U25-3-*)
- 4 RECORD: wkboss@mail CAN sign in before 15 Dec. His own Users page shows his row under Incoming wearing "you", and a tap opens nothing. (U25-4-*)
- 5 RECORD: with Incoming folded, adding Walkbeta (16 Dec) leaves it folded at "▸ Incoming · 3". (U25-5-after-walkbeta)
- 6: All three deleted; Incoming gone. (U25-6-after-deletes)

**U43 — PASS (all six steps).**
- With no request, `zzqq` leaves one "Nobody matches." (18px under the top row). With the Add form open, the form shows and a single "Nobody matches." sits below it.
- With Nova waiting, Waiting shows her request.
- `rav` shows Waiting, a rule, then "▾ Outgoing · 4" with Raven.
- `zzqq` and `nova` each show Waiting plus one "Nobody matches.".
- The Add form keeps "Walkalpha" while `hun` is typed, with the block and Hunter under it.
- Refuse: "Refused nova@mail"; nobody added.
- (U43-*)

**U44 — PASS: all 30 steps, six runs.** The runs were Hunter@142, Kestrel@149, Mako@150 and Saber@142/149/150.
- Cancel keeps nothing.
- People goes up by one (62 / 11 / 2). Walkone shows "no sign-in", a grey sign-in dot and a green roster dot.
- "What each role allows" opens and closes.
- Give sign-in: "Walkone can sign in now". Cancel keeps the saved sign-in; Save: "Saved".
- Suspended, his sign-in shows "Your access is suspended … Ask an admin to enable it when you're back." Enabled, it works.
- Groups and counts do not change through Suspend and Enable. Delete: "Walkone deleted".
- (U44-<user>-<sqn>-*)

**U45 — PASS on 149 (Kestrel), 142 (Hunter) and 150 (Mako).**
- `zzqq` with Personnel ticked: Waiting shows all three requests with Give access and Refuse, and one "Nobody matches." below.
- Give access opens on "On the roster" with the note "He typed Walkroster — Walkroster is on the roster. Pick them if this is them."
- New person ↔ On the roster switching works, the picker does not close the form, Cancel closes it.
- Linking to Walkroster gives one row and no second one: "wkroster@mail can sign in now".
- Walknew as a New person with Post in 14 Dec goes to Incoming, not People: "Walknew added — wknew@mail can sign in now".
- Refuse: "Refused wkrefuse@mail".
- A request to 150 (wkother@mail) never showed on 149.
- (U45-*)

**U46 — PASS on 149, 142 and 150; step 3b RECORD.**
- Archive: "Walkone archived — his sign-in is suspended".
- Save name: "Renamed Walkreturn"; he stays archived.
- "Restore as Walkback" with Post in 14 Dec: "Walkback restored — he can sign in, and he'll be asked to check his quals and CAT". He goes under Incoming; People unchanged.
- 3b RECORD: his sign-in works before the date ("Welcome back, Walkback — check your quals and CAT"). His row says "posting in 14 Dec".
- Delete arms, Cancel, re-open, two presses: "Walkback deleted". Afterwards his sign-in reaches only the Request access card.
- (U46-*)

**U47 — box and calendar checks PASS on 149, 142 and 150; the rest RECORD.**
- Every box takes the finger and the Add form stays open.
- Side-by-side pairs (callsign/initials, seat/CAT, sign-in/Post in) share one top (220, 296, 361) and one height (40), with Personnel chosen as well.
- Calendar: the month/year lists close first on Escape and the calendar stays; a second Escape closes the calendar with the form and typing kept; the title press and the scrim behave the same.
- RECORD, ways out of the Add form: Escape (focus in callsign) closes the form and drops the typing; a press outside keeps it; Cancel closes it.
- RECORD, lead for the host: Escape with "What each role allows" open inside Osprey's opened row closes the whole row, not just the fold. His typed sign-in is dropped, nothing saved.
- RECORD: "What each role allows" is offered in an opened row and in a Give-sign-in row, but not in the Add form.
- RECORD, warnings: "A callsign or name is at most 14 letters — use a short form" stays while the long value stands and clears on a valid one. A taken callsign is refused at Add with "Osprey is already taken — callsigns must be unique", and that clears.
- (U47-*)

**U39 — 14 rows at 18px PASS, 1 FAIL, 2 RECORD, plus the group gaps.**
- PASS at 18px: Waiting first; `osprey`; `hun`; `rang` (View only open); `rav`; `heron`; `merlin` (archived); `zzqq` on 149/142/150; Pilots ticked + `hun`; own man on 142 (`outlaw`) and 150 (`mako`).
- **FAIL (clash 2): `outlaw` on 149.** "▾ 142 · 61 people" stands first, **12px** under the Add button's foot instead of 18; the box measured is the fold pill's. Archived's pill in the same spot measures 18. To reproduce: Kestrel on 149 → Admin → Users → type `outlaw`. For the host to check against the build before U5. (U39-8-outlaw; compare U39-7-merlin-archived)
- RECORD: a request waiting + `hun` — Waiting is first at 18; the block sits 24px under Waiting's rule. (U39-10-request-hun)
- RECORD: Add form open + `hun` — the form, a rule 18px under it, then the block 24px under the rule. (U39-11-*)
- No search: Outgoing, Incoming and the block each stand 24px below what is above them, open and folded. Headings 28px tall, the Archived pill 30. (U39-13-*)

**U40, phone half — by eye.**
- Made through the app, full page and 3x crop each: q57-rec1, q59-rec, q59-rec2, q60-rec1, q61-rec1, s2-23, s2-08, q00-empty-fold, s2-13, s2-14, s2-37, s2-06, s2-09, j6-p-149, j6-p-142, j6-p-fold. (U40/<state>-full / -crop)
- I compared q57-rec1 and q59-rec side by side with their drawings: no visible difference.
- The scripted drawing check is the host's.
- s2-34-p-lands NOT WALKED: the bell landing is U35's (Walkers D and P), not on my run.

**U41 — PASS.**
- Every list has one callsign left edge (37) and one second-line edge (37).
- Dots stand in one column on every row with dots (286 / 342).
- Tags take their own line and never reach the dots; "you" is clear of them; the grey 142 sits on the callsign's line. Page width 402.
- Rows with a tag are 63 tall against 46 for an untagged People row, because the tag has its own line.
- (U41-people-out-in, U41-block-viewonly, U41-f142)

**U42 — RECORD, phone only.** The page was scrolled by script; WebKit touches cannot scroll.
- 1: "▸ View only" tapped at the screen's foot: Ranger opens below the screen (top 876 of 874), not in sight. (U42-1-*)
- 2: Hunter tapped as the last row on screen: the opened line, Save and Cancel all open below the screen. (U42-2-*)
- 3: The block, Outgoing, Incoming and "▸ 150" tapped near the foot each stay under the finger, slow and quick, with no shift. (U42-3-*)
- 4: 142's last row: the opened part runs 864–932 on an 874 screen, partly off. (U42-4-*)
- 5: To the foot and back: everything returns to place and the top bar is opaque — PASS. (U42-5-*)
- These match the known leads.

**U53 — RECORD.**
- Lines read: 142 by Hunter and by Saber: "▾ From other squadrons" with no count and "Nobody from another squadron plans or views 142." — true for both.
- 150: "From other squadrons · 3", "▸ View only · 2 people".
- 149: "Outgoing · 4", "Incoming · 1", "From other squadrons · 3", "View only · 1 person". With Personnel ticked, four "Nobody matches." lines (People's, Outgoing's, Incoming's, the block's).
- Tags as listed above. Torch reads "posted out 13 Jan". At the day: Harrier "posted out 3 Dec", Shrike "posted out 3 Dec · SANS".
- The refused-press note is not produced on my run (U31 step 3 and U50 belong to other walkers). Kestrel's held words show on the posting sheet, not on his Users row (see U32).
- (U53-*)

**U48 — steps 1, 2b, 5, 6 PASS; 2, 3, 4 RECORD.**
- 1: Done with Raven's posting dated **20 Dec 26, not 4 Jan 27**. The Leave War runs Jan–Dec 26 only, so a January 2027 cell — where "Undo post out" lives — cannot be reached. Admin first lands on its section list; the first frame of Users shows People · 9 and ▾ Outgoing · 1.
- 2 RECORD: taken back with "Undo post out" on his greyed 20 Dec cell. The browser's Back then leaves the app for about:blank.
- 2b: Users shows People · 10, no Outgoing.
- 3 RECORD: the block folded by hand is kept across another Admin section and back, but comes back open after Quals and back.
- 4 RECORD: 31 minutes in the background (second tab, clock moved): the page is as left.
- 5: Harrier posted from T+1; Users hidden over midnight. The first frame on return already shows People · 10 and no Outgoing.
- 6: Osprey sees no Admin and nothing of the admin's page.
- (U48-*)

**U30 — PASS (steps 1, 2, 3, 4); 4b RECORD.** Run last, fresh copies.
- 1: After midnight, with no reload: no Outgoing or Incoming. People · 8 = Condor, Falcon, Gannet, Harrier ("posted out 3 Dec"), Heron (no tag), Kestrel, Osprey, Shrike ("posted out 3 Dec · SANS"). ▸ Archived · 1 (Raven). Merlin is nowhere. The block moved up with no gap. (U30-1-*)
- 2: A reload returned the sign-in screen (RECORD). Signed in again, the page is the same; Hunter on 149 sees the same. (U30-2-*)
- 3: Left on the Leave War over midnight, then Users: as step 1. (U30-3-*)
- 4: Outgoing folded by hand before midnight: no leftover heading after. (U30-4-*)
- 4b RECORD: a new posting for Condor brings Outgoing back OPEN ("▾ Outgoing · 1").

**U31 step 1 — PASS.** Osprey's row was open under Outgoing with Role changed to Admin. After midnight the row is open on People with the change kept, no note at any time, and Outgoing gone. Cancel and re-open shows Member — nothing saved. (U31-1-*) Steps 2–8 are left out per the split.

**U32 — steps 2, 3, 5, 6 PASS; 1, 4 RECORD.**
- 1 RECORD: sheet line "On 18 Jan: off the manpower, nothing else." with no warning.
- 2: People · 9; "▾ Outgoing · 1" with his full row: ad9, Admin, "posting out 18 Jan", "you". A tap opens nothing.
- 3: The Overseas sheet says "Kestrel is 149's last admin. The posting waits until 149 has another admin." with line "On 18 Jan: archived, account suspended."; Post out is not greyed. His Outgoing row carries only the tag "posting out 18 Jan · Overseas Sqn", no extra line.
- 4 RECORD: the Delete sheet's warning reads "Kestrel is 149's last admin. He is not deleted until 149 has another admin." Card: "Delete Kestrel? On 18 Jan the app deletes him automatically, with his account. Days he flew keep his puck." It was cancelled.
- **Deviation:** the "Undo" between steps 3 and 4 could not be reached on the phone (a 2027 date; Leave War period ends Dec 26). Each new posting replaced the old one through the sheet instead.
- 5: Hunter opens Kestrel under Outgoing and sees every control. Member + Save is refused with "Kestrel is 149's last admin. Only 149's own admins or a master admin can make another."
- 6: Saber is refused with "Kestrel is 149's last admin. Make another admin of 149 first."
- (U32-*)

**Clashes on my run:** clash 2 (U39) as above — 12px, picture U39-8-outlaw. Clash 1 (U50) is not on my run.

**Leads for the host, not findings:**
1. Escape inside "What each role allows" closes the whole opened row (U47).
2. A reload signs the user out (U30 step 2).
3. A scenario premise unreachable on this build: the top-bar Undo refuses postings (U24 step 6).

Walk: 465 pictures · 20 scenarios walked (PU-P, U01, U02, U23, U24, U25, U43, U44, U45, U46, U47, U39, U40 phone, U41, U42, U53, U48, U30, U31 step 1, U32) · open findings: 1 (U39 `outlaw` gap 12px, clash 2).

Scripts, in raptor-port/scripts/handpass/n232/q/: q-lib.mjs, q-day.mjs, q-undo.mjs, q-world.mjs, q-stage.mjs, q-pu.mjs, q-u02.mjs, q-u23.mjs, q-u24.mjs, q-u25.mjs, q-u30.mjs, q-u31.mjs, q-u32.mjs, q-u39.mjs, q-u40.mjs, q-u41.mjs, q-u42.mjs, q-u43.mjs, q-u44.mjs, q-u45.mjs, q-u46.mjs, q-u47.mjs, q-u48.mjs, q-u53.mjs, q-probe.mjs (read-only). Nothing committed or pushed; no app, test or record file touched.
