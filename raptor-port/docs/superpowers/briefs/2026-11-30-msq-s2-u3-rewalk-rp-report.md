**Model:** Opus 5.5 (claude-opus-5-5).

# Walker RP (phone): re-walk of U3 after fix round 2, 30 Nov 26

## Set-up
- **Build:** I served the frozen build in `D:/wt/a223-u3/raptor-port/dist` myself on port 4749, after checking the port was free. Every run checked that the page loaded bundle `index-B-oKh8XS.js`. I did not rebuild anything. The server is now stopped (port 4749 is no longer listening).
- **Phone:** WebKit, 402×874, touch, 3x pixel scale, Singapore time. Every tap has two pictures: a `-tap` one about 40 ms after the finger lifts, then a settled one.
- **The world:** made fresh on port 4749 by Saber's presses, using the first walk's recipe (squadron 150, Mako as 150's own admin, Hunter given Plan of 149 and View of 150, Ranger given View of 149 and 150). Each script starts from a fresh copy of it. No developer tools were used.
- **Files:**
  - Scripts: `D:/wt/a223-u3/raptor-port/scripts/handpass/n223/rp/`. These are rp-lib, rp-world, rp-b, rp-sheet, rp-sheet2, rp-c, rp-c2, rp-d, rp-a and rp-pu; rp-explore and rp-explore2 are my reading aids only.
  - Pictures: `D:/wt/a223-u3/raptor-port/docs/img/handpass/2026-11-30-msq-s2-u3/rp/`.
  - Logs: `D:/wt/a223-u3/raptor-port/.tmp/n223-rp/`.
- **Errors:** no console error, page error or 4xx in any run.
- **Not done:** nothing committed, pushed, built or edited outside my own `rp/` script and picture folders. The main folder was not touched.

## Items

### 1. B: the role words on the short rows — PASS
- **Kestrel on 149's page, "▾ 142" open (61 rows):**
  - Hunter: "Pilot · CAT IP · admin · also plans 149".
  - Saber: "Pilot · CAT IP · master admin, full access".
  - Ranger: "Pilot · CAT IP · also views 149".
  - Under "▾ 150", Mako: "Pilot · CAT B · admin".
  - The role words show on every admin's row. Members carry none, as in the drawing.
- **Gaps:** I measured the space each side of every dot, letter edge to letter edge, on all 62 short rows. Every gap is 2–3 px. This is the same 1 px spread the untouched whole rows show between their own pieces.
  - The old wide gap before "· admin" / "· also plans 149" is gone. Hunter's row on People shows it before and after (B-14).
  - Hunter's row opened under 142 has the same gaps (B-5b).
- **Saber's own row (as Saber):** "… master admin, full access" then the "YOU" tag, evenly placed (B-8).
- **Beside the drawings:** u6-p-folded-crop and s2-16-p-admin-opened-crop are set beside close-ups of Hunter, Saber, Ranger and Mako in B-13. They match the drawings' look.
- **Whole rows, which the fix must not change:** they are as in the first walk, wide gaps included ("ad9  · Admin  · Pilot"). This is round 1's lead 2, as built.
  - Torch's "POSTED OUT 13 JAN" tag on 142's People is unchanged (B-9b).
  - Round 1's report says nothing else on Admin draws these role words. There is no separate Posting in/out list on the phone: posting shows only as that tag on People rows.
- **Wrapping on a narrow row:**
  - At 402 wide, no short row wraps.
  - I also tried 375 and 320 wide (extra sizes, not the brief's). No short row's pieces wrap there either, so round 1's "about 3 px in" lead cannot be reached on a phone at these widths.
  - The one wrap: at 320 wide, Saber's own "YOU" tag drops to a second line and starts 8 px in, which is the tag's own left margin (B-12-w320-wrap-Saber). **RECORD**, not his phone's width.
  - Also at 320, whole rows wrap and Kestrel's second line starts with "· Pilot". That is code the fix did not touch; RECORD only.
- **Pictures:** B-1…B-3 (foot and folds opened, with tap pictures), B-4-kes-row-{hunter,saber,ranger,mako}, B-4-kes-people-hunter, B-5/B-5b/B-5c, B-6, B-7, B-8, B-9, B-9b, B-10, B-10b, B-11/B-12 (375 and 320), B-13-sheet-beside-drawing, B-14-people-before-after.

### 2. C: a search over an open, changed row — FAIL as the brief's EXPECTED is written (the rest PASS)
- **Presses:** Kestrel, 149's page.
  1. Tap the search, type "Ran": "▾ 142" opens on Ranger.
  2. Open Ranger's short row (View), pick None: it is marked unsaved.
  3. Tap the search, End, three back-spaces, type "Osp".
- **What showed at "Osp":** "▾ 142 · 61 people" stays drawn open, as decision 3 asks. But **nothing is drawn under it**: Ranger's row is not in the page at all, and neither is the None pick (C-4b, C-4c).
  - The brief expected "▾ 142 stays drawn open with Ranger's row open and None picked". The heading part holds; the row part does not.
  - Round 1's own report says this was built on purpose ("The hidden man is not drawn"). **The host decides** whether the brief or the build is right.
  - What he sees: an opened heading with no rows under it, and nothing on screen saying a changed row waits.
- **The pick is kept, though:** in a second road (rp-c2), clearing the search by ✕ instead of pressing the heading brings his row back open with None still picked. No note, nothing saved.
  - It lands at y 2,465 with the screen at the top. This is the first walk's U10 lead again (C2-3b, C2-4, C2-5). Cancel then closes it silently.
- **Then press "▾ 142" (still "Osp") — PASS:** the heading folds and the row closes as Cancel. No row is left open, and no note shows, at once or 1.5 s later (C-5).
- **Clear the search by ✕ — PASS:** the search empties and 142 stays folded. That is round 1's chosen behaviour: a fold pressed over his open row counts as his lasting fold (C-6, C-6b).
  - Ranger's line still reads "also views 149" (C-7b). Opened again, View is picked and the row is not marked unsaved (C-7c). Cancel gives no note (C-7d).
- **Pictures:** C-0…C-7d; C2-0…C2-6.

### 3. D: the CAT choices — PASS
- **Finding a CAT:** no live man of 142, 149 or 150 holds CAT FI. Before any change, 149's Filter offers IP IW IR A B C D OCU, with no FI (D-0b).
- **Set-up, all by presses (Kestrel, 149's page):**
  - "+ Add a person": Finch, Pilot, CAT FI, no sign-in. The note read "Finch added to the roster — set flight and quals on the Quals page". FI is now offered (D-2a).
  - His whole row → Archive: "Finch archived". He leaves People, and "▸ Archived · 1" appears (D-3a, D-3b).
- **Filter after the archive:** FI is still offered (D-4b).
  - Ticked: the button reads "Filter · 1", "Showing 0 of 11", and People shows "Nobody matches." (D-5a…c).
  - Opening "▾ Archived · 1" shows Finch: "no sign-in · Pilot · CAT FI · Archived 30 Nov 26 by Kestrel" (D-6a, D-6b).
  - Clear all puts back all 11 rows (D-7).
- **Other pages (Saber):**
  - 142's page: FI is not offered (D-8b).
  - 150's page: FI is not offered (D-9b).
  - Control, 149's page: FI is offered (D-10).
- **Seen in passing, not judged:** after "Add person", the add form stayed open, emptied, on the page (visible in D-6b). The first walk did not note this; it is probably the form's existing behaviour.

### 4. E: Escape — NOT WALKED (desktop walker's item, as the brief says)

### 5. A: what the fix may have broken — PASS
- **U14 (Kestrel) — PASS:**
  - Hunter on People, View picked, then his row under 142 opened: the People pick is dropped with no note. The fold row reads Plan, only one row is open, and it is in sight (y 458).
  - None in the fold, then People opened: the fold row closes and the People row reads Plan.
  - Cancel: no row open, and both summaries read "admin · also plans 149".
  - View saved from the fold: "Saved", Hunter leaves People, and the fold row reads "also views 149" (U14-5d, U14-5e).
  - Plan given back from the fold: "Saved", and he is on People again.
  - Pictures: U14-0…U14-6d.
- **U13 (Hunter) — PASS:**
  - Mako under 150: one 149 line, Plan greyed with "Only 149's own admins or a master admin can give or end Plan of 149." A tap on Plan picks nothing.
  - View → Save gives "Saved", and reopened it reads View.
  - Ranger: Plan greyed, "Plan is for admins only."
  - Kestrel's whole row: the sign-in box is read-only with "Only 149's own admins or a master admin can change a 149 admin's sign-in." Cancel changes nothing.
  - Pictures: U13-1a…U13-6.
  - Same lead as the first walk: the Role box (Admin) on Kestrel's row is not greyed for Hunter (U13-5).
- **U17 (Hunter) — PASS:**
  - With Ranger's row changed to None, pressing "▸ 150" opens 150 and Ranger's row stays open and unsaved.
  - Pressing "▾ 142" folds it and closes the row as Cancel: no note, at once or 1.2 s later.
  - Reopened: View.
  - With the row unchanged, the heading folds normally. A pick of 142 then goes straight through, with no refusal.
  - Pictures: U17-0a…U17-4c.

### 6. PU-P steps 1–6 (Kestrel) — PASS
- At the foot, both folds open and close. 142's first row is in sight when it opens.
- The Filter closes by its button and by a tap outside.
- "Ranger" opens "▾ 142" on Ranger alone; ✕ empties the search and folds it back.
- Mako's row: View → Cancel keeps None. View → Save gives "Saved", and the line reads "· admin · also views 149".
- The page stays 402 wide throughout.
- Pictures: PU-01…PU-06f (32).

## Summary
- **One FAIL as written:** item 2. At "Osp" the "▾ 142" heading stays open but Ranger's changed row is not drawn under it. Round 1 built it that way on purpose, so it is the host's call whether the brief's EXPECTED or the build stands. The pick itself is kept and comes back when the search is cleared.
- **RECORD:** at 320 wide only, the "YOU" tag wraps with its 8 px margin.
- **Leads carried, unchanged:** the far-below landing after clearing the search (first walk's U10); the Role box not greyed on Kestrel's row for Hunter; the add form staying open after "Add person".

**Walk:** 219 pictures (218 walk pictures + 1 world check) · 6 items: B PASS, C FAIL as written (rest PASS), D PASS, E not walked (desktop's), A (U13, U14, U17) PASS, PU-P 1–6 PASS · 1 finding for the host's ruling (item 2), 1 RECORD (the 320-wide tag), 0 console or page errors.