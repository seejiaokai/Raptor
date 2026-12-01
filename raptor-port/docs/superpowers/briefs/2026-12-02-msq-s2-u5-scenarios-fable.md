Model: Fable 5.2 (claude-fable-5-2).

**Read:** the designers' brief; the U5 build brief whole (head sections first, C1–C8); the builder's reports Pass 0 (its §6 first), A, B1 (with its "Fix after"), B2, C, D; the full rows of D3081–D3086, D2625, D2629, D2641, D2643, D2647, D2650, D2652, D2730, D2806, D2816, D2825, D306, D2955, D2956; the People & accounts page's Admin → Users lines; `REPORT.md` of the U5 questions with its "Redraw under D3081", and the pictures `q57-rec1-d`, `q59-rec-d`, `q60-rec1-p`, the listings `q61-rec1-d`, `q59-rec2-d`; the file names of the `s2-*` / `j6-*` drawings (their look is described in the brief and reports; I did not open each picture); the page's changed code (`UsersPanel.tsx` diff, `usersfilter-model.ts` whole, `postout.css` diff), the names of every U5 page test; `msq-world.ts withThird()`; `how-we-work-when-needed.md` §The platform and the database and `data-model.md` §11 with its 8 Nov 26 note; the head of U4's combined list (form and world steps only); the checklist's §7.11 lessons.
**Not opened:** `HANDOFF.md`; any `*u5-scenarios*` file; the other designer's folder; the red-team reports (`*u5-redteam*`). No handoff block was pasted into my context. I changed no file and ran nothing.
**Not checked by me, so the walker checks first:** the words of the Leave War's posting sheet beyond what `REPORT.md` quotes; which bell lines exist for a View given and for a posting; whether a second browser tab keeps the first tab signed in (F16).

# U5 walk — Fable's list (F01–F44)

## Rules for every scenario

- **Cast** (check each on screen first): Saber — master admin, home 142, sign-in `ad`. Hunter — 142's admin, Plan of 149, View of 150, `ad2`. Ranger — 142's member, View of 149 and 150, `us`. Kestrel — 149's own admin, `ad9`. Osprey — 149's member, `us9`. Mako — 150's own admin, `mako`.
- **149's men:** pilots Condor (CAT OCU), Harrier (C), Kestrel (IP), Merlin (B), Osprey (A); WSOs Falcon (IW), Gannet (OCU), Heron (A), Raven (B), Shrike (C). Only Kestrel and Osprey have sign-ins. Hunter, Saber and Ranger are pilots, CAT IP.
- **Base world**, made through the app as U4's list did (150 made, Mako added there as its admin, Kestrel's access to 150 set to None, Hunter Plan of 149 and View of 150, Ranger View of 149 and 150). No posting, no archived man, no request.
- **Base page, Kestrel on 149** (top to bottom): the top row (search · Filter · "+ Add a person"); "Waiting for access" with "Nobody is waiting for access."; a rule; "People · 10", column heads, ten rows A to Z; "▾ From other squadrons · 3" with Hunter (grey "142", "Pilot · CAT IP · admin · also plans 149"), Saber (grey "142", "Pilot · CAT IP · master admin, full access"), then "▸ View only · 1 person"; a rule; "▸ 142 · 61 people"; "▸ 150 · 1 person". No Archived line, no Outgoing, no Incoming. The walker reads every count before each scenario; a drawing's example numbers are never the expected ones.
- **Dates.** T is the day on the walk's clock. "Tomorrow" is T+1. D1 < D2 < D3 are three days four to eight weeks ahead, D0 a day about a week ahead. Tags read in the app's own form, for example "posting out 4 Jan · Overseas Sqn".
- **How a posting out is made:** on the Leave War, the man's cell today → more actions → Post out → pick the outcome (Overseas Sqn, SANS, auto delete — the app asks twice — or none) → pick the date on the sheet's own calendar → Post out. The walker writes down the sheet's own line each time ("On 4 Jan: archived.").
- **How a man arriving is made:** (a) Admin → Users, open a man's row, Archive; open "▸ Archived", open his row, pick a "Post in" date ahead, Restore. (b) "+ Add a person", fill the form, pick a "Post in" date ahead, "Add person".
- **A day passing** is done by moving the test browser's clock past midnight ("midnight by the page's clock") — a stand-in for a day passing, never a road a person takes. Named in each scenario that uses it.
- **Search strings** (re-check after any man is added): `hun` Hunter alone; `rang` Ranger alone; `sab` Saber alone; `mako` Mako alone; `nt` Hunter, Saint, Trident; `ger` Ranger, Ledger; `outlaw` Outlaw (142's member, no right in 149); `rav` Raven; `heron` Heron (never `her` — it finds 142's Basher); `osprey`; `us9` Osprey's sign-in; `ad2` Hunter's sign-in; `zzqq` nobody; `er` on 149's page: Harrier, Heron, Merlin of 149, Hunter, Saber and Ranger from outside, and eleven more of 142.
- **Sizes:** D = desktop 1536 wide, browser started at 125%. P = phone 402 wide, touch, WebKit. On P every tap gets a picture within about 100 ms of the lift and a settled one; what a press opens is pictured before any scroll.
- **Limits:** ordinary controls only; no developer tools; no typing into storage. KR is not built: anything KR would change is RECORD. "Transfer to Sqn" is not built: no man arriving from another squadron. U6's jumps are not built. A fault only in stored data is not a finding. No scheduler who is not an admin.
- **SHOW HIM** marks a point built on the orchestrator's or the agent's reading: checked as built, pictured, put to him — never a silent pass.
- **RECORD** means: write exactly what the screen says, with a picture; not pass or fail.

---

## A. The plain-user round

**F01 — The plain-user round on 149** · Signed in: Kestrel, D and P · Set-up: base world, then Raven posted out Overseas Sqn from D1, Heron archived and restored with Post in D2, Merlin archived.
1. Open Admin → Users → EXPECTED top to bottom: top row; "Waiting for access", "Nobody is waiting for access."; a rule; "People · 7" (Condor, Falcon, Gannet, Harrier, Kestrel, Osprey, Shrike), column heads; "▸ Archived · 1"; "▾ Outgoing · 1" with Raven's full row (his tag "posting out <D1> · Overseas Sqn"); "▾ Incoming · 1" with Heron's full row ("posting in <D2>"); "▾ From other squadrons · 3" (Hunter, Saber, "▸ View only · 1 person"); a rule; "▸ 142 · 61 people"; "▸ 150 · 1 person". No rule between People, Archived, Outgoing, Incoming and "From other squadrons". No column heads inside Outgoing, Incoming or the block.
2. Press "People · 7", on its words and where an arrow would stand → nothing folds; it has no arrow.
3. Press each of "▾ Outgoing · 1", "▾ Incoming · 1", "▾ From other squadrons · 3" once → each reads "▸ … · n" with its count kept and nothing under it; the headings below move up; press again → back as it was.
4. Press "▸ View only · 1 person" → "▾ View only · 1 person", Ranger under it with grey "142" and "Pilot · CAT IP · also views 149". Press again → folded.
5. Open "▸ Archived · 1", then "▸ 142", then "▸ 150"; fold each again → each opens and closes; nothing else on the page changes its fold.
6. Press Raven's row under Outgoing → his whole row opens there, with the same controls Gannet's row shows when opened on People (open Gannet's to compare; opening Gannet's closes Raven's). Cancel.
7. Press Heron's row under Incoming → opens there, the same controls. Cancel.
8. Press Hunter's row in the block → one line "149 · None · View · Plan" with Plan lit, Save and Cancel, no "Edit on 142 →". Cancel.
9. Press Kestrel's own row on People → nothing opens; it wears "you"; on D hovering reads "Your own account — another admin can change it".
10. Filter: open, tick Pilots → "Filter · 1" lit; "People · 7" with "Showing 4 of 7 · Clear" (Condor, Harrier, Kestrel, Osprey); "▾ Outgoing · 1" with "Nobody matches." under it; "▾ Incoming · 1" with "Nobody matches."; the block keeps Hunter and Saber. Press "Clear" → all back.
11. Type "rav" → only the top row and "▾ Outgoing · 1" with Raven's row. Clear with the box's ✕ (P) and by deleting (D) → step 1's page whole.
12. "+ Add a person" → the form opens in the top row; Cancel → the button is back; the page below as it was.
13. Leave to the Leave War and come back to Admin → Users → RECORD whether the folds he left folded are still folded (fold one first).
- Checks: D1557; D2650; D2652 N13 e, h, k; D3081; D3082; D3085; R1, R7; V31.
- Lessons: 1, 3, 17, 27 (measure the neighbouring headings' boxes before and after each fold, D and P), 28, 30.

**F02 — The plain-user round on 142 and on 150** · Signed in: Saber on 142 (D, P); Mako on 150 (D, P) · Set-up: base world.
1. Saber, 142 → EXPECTED: "People · 61"; "▾ From other squadrons" with no count and one grey line "Nobody from another squadron plans or views 142."; no "View only"; a rule; "▸ 149 · 10 people"; "▸ 150 · 1 person". RECORD whether any 142 man shows under Outgoing (the demo's Torch reads "posted out …", which is not Outgoing).
2. Fold "▾ From other squadrons" → "▸ From other squadrons", no count, the grey line hidden. Unfold.
3. Tick Pilots in Filter → the empty block still shows its grey line and never "Nobody matches." (nobody is in it to hide). Clear.
4. Mako, 150 → "People · 1" (Mako, "you"); "▾ From other squadrons · 3": Saber named ("master admin, full access", grey "142"); "▸ View only · 2 people"; a rule; "▸ 142 · 61 people"; "▸ 149 · 10 people".
5. Open "View only" → Hunter ("Pilot · CAT IP · admin · also views 150") then Ranger ("… · also views 150"), A to Z, each with grey "142".
6. Mako opens Hunter's row there → "150 · None · View · Plan", View lit. Cancel. Opens Ranger's → Plan greyed with "Plan is for admins only.". Cancel. Opens Saber's → "150 Full access", nothing to pick. Cancel.
7. Mako presses his own row → nothing opens.
- Checks: D2641; D2652 N3 b–d, N4, N13 e; s2-08, s2-13, s2-21; R2.
- Lessons: 1, 3, 25.

**F03 — Who reaches the page at all** · Signed in: Ranger, Osprey, Hunter, Kestrel in turn, D · Set-up: base world.
1. Ranger signs in → RECORD exactly what Admin offers him: EXPECTED no Admin → Users at all, on 142, and none on 149 or 150 (he only views them).
2. Osprey → the same: no Admin → Users.
3. Hunter picks 150 in the Schedules menu (he holds only View) → no Admin → Users for 150. Hunter picks 149 → 149's Admin → Users opens.
4. Kestrel → the Schedules menu offers him no 142 and no 150.
- Checks: D2629, D2635, D2381; the brief's "Ranger and Osprey where they can open the page at all".
- Lessons: 23 (the ruled answer is "no page", not what the build shows), 33.

---

## B. "From other squadrons" — who is in it, per viewer

**F04 — The block's table: page × viewer** · D and P · Set-up: base world. One picture per cell, the block cropped.

| Page | Viewer | Named rows | "View only" | Heading | His own row |
|---|---|---|---|---|---|
| 149 | Kestrel | Hunter, Saber | Ranger · "1 person" | "· 3" | none in the block |
| 149 | Hunter (149 picked) | Hunter ("you", cannot be opened), Saber | Ranger | "· 3" | Hunter |
| 149 | Saber (149 picked) | Hunter, Saber ("you", cannot be opened) | Ranger | "· 3" | Saber |
| 150 | Mako | Saber | Hunter, Ranger · "2 people" | "· 3" | none |
| 150 | Saber (150 picked) | Saber ("you") | Hunter, Ranger | "· 3" | Saber |
| 142 | Saber | — "Nobody from another squadron plans or views 142." | none | no count | none |
| 142 | Hunter | the same empty block | none | no count | none |

- EXPECTED in every cell: the named rows A to Z; each row wears the grey "142"; no sign-in name, no dots, no role badge, no posting tag on any block row; nobody in the block who is the page's own man; nobody missing who holds a right there.
- On Hunter's 149: his own row under "▸ 142" (open the fold) also wears "you" and cannot be opened.
- Checks: D2641, D2625, D2652 N3 b–e, N4; s2-37; R2; lesson-1 table.
- Lessons: 1, 9, 25.

**F05 — What each viewer's opened block row holds** · D (P for Kestrel's rows) · Set-up: base world.
1. Kestrel opens Hunter → "149 · None · View · Plan", Plan lit, Save, Cancel; no "Edit on 142 →"; the opened row still wears the grey "142" (drawing q59-rec); no sign-in, Role, Suspend, Archive or Delete.
2. Kestrel opens Saber → "149 Full access" with the line "Full access to 149, every page: its schedule and publishing, its settings, its people and their sign-ins."; nothing to pick. RECORD whether Save is offered and what pressing it says — SHOW HIM (a Save with nothing to save, now in plain sight in the block).
3. Kestrel opens Ranger in "View only" → View lit; Plan greyed, "Plan is for admins only.".
4. Hunter on 149 opens Ranger in "View only" → the same line, and "Edit on 142 →". Hunter opens Saber → "Edit on 142 →" too.
5. Hunter on 149 opens Mako under "▸ 150" → RECORD exactly which of None · View · Plan he can press and the grey line under any he cannot (a Plan holder gives View, never Plan).
6. Saber on 149 opens Hunter in the block → the access line and "Edit on 142 →".
- Checks: D2625, D2652 N5, D2655, D2806, D2211; s2-14; [MSQ-S2-U3-LEADS] 7.
- Lessons: 1, 32 (step 5: both sides pictured), 33.

**F06 — Giving, lowering and ending a right through the block: where he goes and what tells Kestrel** · Signed in: Kestrel on 149, D and P · Set-up: base world.
1. Open "▸ 150", open Mako, pick View, Save → the note "Saved"; "▾ From other squadrons · 4"; "▸ View only · 2 people"; Mako still under "▾ 150". RECORD whether "View only" stays folded — if so nothing in sight shows where Mako went but the two counts (picture it).
2. Open "View only" → Mako then Ranger, A to Z. Open Mako there, pick Plan, Save → Mako now among the named rows, A to Z: Hunter, Mako, Saber; "also plans 149"; "▸ View only · 1 person"; heading still "· 4".
3. Open Mako in the named rows, pick View, Save → he is back in "View only"; RECORD whether "View only", open from step 2, stays open and shows him.
4. Fold "View only". Open Hunter in the named rows, pick View, Save → Hunter leaves the named rows; "▸ View only · 3 people"; heading "· 4". RECORD what in sight tells Kestrel where Hunter went (the fold is closed). Open "View only" → Hunter, Mako, Ranger.
5. Open Ranger in "View only", pick None, Save → "View only · 2 people", heading "· 3"; Ranger only under "▸ 142" now, his row there without "also views 149".
6. Lower Hunter and Mako to None the same way → after the last one "View only" is gone, pill and all; "▾ From other squadrons · 1" with Saber alone.
7. Put the base world back (Saber gives Hunter Plan of 149; Kestrel gives Ranger View).
- After each Save: the row closes; no other heading folds or opens; People's count never changes; the page does not jump (P: picture the settled screen — is the block still where the finger was).
- Checks: D2641; R2 (the count is all of them); N13 j; one opened row a page; lesson 3.
- Lessons: 1, 3, 25, 27, 28.

**F07 — A man whose right ends away from this page** · Signed in: Saber then Kestrel, D · Set-up: base world.
1. Saber on 142 suspends Ranger (his row → Suspend). Kestrel on 149 → Ranger still in "View only · 1 person"; his row there shows nothing of the suspension (no dot, no word).
2. Saber on 142 archives Ranger. Kestrel on 149 → no "View only" at all; "▾ From other squadrons · 2"; "▸ 142 · 60 people". Searching "rang" → "Nobody matches.".
3. Saber restores Ranger (Post in today) → RECORD on 149's page: is Ranger back in "View only" or not (does an archive end his View for good). SHOW HIM whichever it is.
4. Saber on 142 makes Hunter a Member (his row → Role → Member → Save). Kestrel on 149 → Hunter gone from the named rows; heading and counts one down; Kestrel's bell carries a line about Hunter's Plan of 149 ending — RECORD its words and what a tap on it opens.
5. Saber makes Hunter an Admin again → RECORD whether his Plan of 149 is back or must be given again. Restore the base world.
- Checks: D2311, D2641, D2808, D2203; R2 "not here: an archived man".
- Lessons: 25, 32, 33.

**F08 — A second master admin** · Signed in: Saber, Kestrel, Mako, D · Set-up: base world.
1. Saber on 142 makes Hunter a master admin. Kestrel on 149 → Hunter still named, his row now "Pilot · CAT IP · master admin, full access" and no "also plans 149"; heading "· 3".
2. Kestrel opens Hunter → "149 Full access", nothing to pick.
3. Kestrel ticks Filter → Role → "Plans 149" → RECORD whether Hunter is kept or hidden now; tick "Master admin" instead → Hunter and Saber kept.
4. Mako on 150 → Hunter has moved from "View only" to the named rows (Hunter, Saber); "▸ View only · 1 person" (Ranger); heading still "· 3".
5. Saber on 142's page → still the empty block (both master admins are 142's own).
6. Saber makes Hunter an Admin again; check 149 and 150 read as the base world. RECORD whether Hunter's Plan of 149 and View of 150 came back.
- Checks: D2652 N3 d; D2990 (Plan ended by being made a master admin); R2.
- Lessons: 1, 25, 32.

---

## C. "View only"

**F09 — "View only" opened, folded over an open row, and the block folded over it** · Signed in: Kestrel on 149, D and P · Set-up: base world.
1. Open "View only"; open Ranger; pick None (do not save). Press "▾ View only · 1 person" → the fold closes and Ranger's row closes as its Cancel does: no note, nothing saved. Open "View only" again → Ranger closed, View still his.
2. Open Ranger, pick None. Press "▾ From other squadrons · 3" → the whole block folds; reopen it → Ranger's row closed, nothing saved, no note; RECORD whether "View only" is open or folded now (expected: as he left it — open).
3. Open Ranger, change nothing. Fold "View only" → the row closes, no note.
4. Open Ranger in "View only", then press Hunter in the named rows → Ranger's closes, Hunter's opens; "View only" stays open.
5. Open Ranger in "View only", then open "▸ 142" and press Ranger's row there → the "View only" copy closes, the one under 142 opens (its row has no grey number). Press the "View only" copy → it opens, 142's closes.
6. With Ranger's row open in "View only", press Escape → the row closes, the keys are on Ranger's row in "View only". SHOW HIM.
- Checks: D2654 E9h; R7, R8; A4, O4; one opened row a page.
- Lessons: 3, 17, 19, 27.

**F10 — "View only" under a search** · Signed in: Kestrel on 149, D and P · Set-up: base world, "View only" folded.
1. Type "rang" → under the top row only "▾ From other squadrons · 3" and inside it only "▾ View only · 1 person" with Ranger; no Hunter, no Saber, no People, no "▸ 142", no rule. The block's heading 18px under the top row.
2. Press "▾ View only" during the search → it folds: the block's heading with only the folded pill under it. Press again → open. Clear the search → "View only" folded as he left it before the search; "▸ 142" folded.
3. Open "View only" by hand, type "hun" → the block shows Hunter alone; "View only" is not drawn at all (no match in it). Clear → "View only" open again, as he left it.
4. Fold the block by hand; type "rang" → the block opens and "View only" opens on Ranger. Clear → the block folded again.
5. Type "ger" → "View only" open on Ranger in the block; "▾ 142" open on Ledger alone, never Ranger; a rule above the 142 fold.
- Checks: D2647; D2652 N13 d, j; D3086; R6, R7; s2-06.
- Lessons: 1, 17, 22.

---

## D. Shown once while searching, and the open row that follows

**F11 — Shown once, each kind of man** · Signed in: Kestrel on 149, D and P; step 6 Mako on 150 · Set-up: base world.
1. "hun" → the block with Hunter alone; "· 3" kept; no "▸ 142"; no rule; never "Nobody matches.".
2. "sab" → the block with Saber alone; no 142.
3. "nt" → the block with Hunter; a rule; "▾ 142 · 61 people" open on Saint and Trident only.
4. "er" → People (Harrier, Heron, Merlin) under "People · 10"; the block with Hunter, Saber and "▾ View only · 1 person" open on Ranger; "▾ 142 · 61 people" open on its eleven others — none of Hunter, Saber, Ranger under it. Count the 142 rows.
5. Clear → Hunter, Saber and Ranger are again under "▸ 142" when it is opened (no search: both places).
6. Mako on 150, "hun" → Hunter in "View only" alone; no 142.
7. Kestrel gives Mako Plan of 149; "mako" → Mako in the block alone; no "▸ 150". Take the Plan back.
- Every heading keeps its whole count while searching.
- Checks: D2652 N13 d, j, N4; D2647; R5, R6.
- Lessons: 1, 22, 25.

**F12 — His open row follows him into the block and back** · Signed in: Kestrel on 149, D and P · Set-up: base world.
1. Open "▸ 142", open Hunter's row there, pick View (not saved). Type "hun" → Hunter's row is open in the block, wearing the grey "142", View still lit, Save and Cancel; no "▸ 142" on the page; no note.
2. Clear the search → his row is open again under "▾ 142", View still lit; his block row closed. P: RECORD what is in sight right after clearing — his open row sits some twenty rows down under 142 (picture the screen as it lands, before scrolling).
3. Again to step 1's state, then type "nt" → his row open in the block; "▾ 142" open on Saint and Trident, no Hunter under it.
4. Step 1's state again; press Save in the block → "Saved", View written (Hunter moves to "View only"); clear → no row open. Put Plan back (Saber).
5. Step 1's state; press Cancel → closed; clear → no row open under 142; "▾ 142" open as his tap left it.
6. Step 1's state; press Hunter's own row (its top line) in the block → RECORD: it closes as a second press on an open row does; clear → not back.
7. Step 1's state; fold "▾ From other squadrons" → the row closes as Cancel does; clear → not back under 142.
8. Step 1's state; go on typing to "hunz" → "Nobody matches." alone; delete the "z" → RECORD whether his row is open in the block with View still lit (expected: yes — held, not closed); clear → open under "▾ 142".
9. Ranger: open "▸ 142", open Ranger there, pick None; type "rang" → his row open in "View only", the block and "View only" both open on it, None lit; clear → open under "▾ 142"; "View only" folded as he left it.
10. Open Hunter in the block itself, pick View, type "hun" → stays open in the block; clear → still in the block.
- Checks: D3084; R6, R8; drawings q59-rec, q59-rec2.
- Lessons: 3, 5, 25, 28, 30.

**F13 — A row his search or a tick hides** · Signed in: Kestrel on 149, D · Set-up: base world.
1. Open Hunter in the block, pick View. Type "osprey" → only "People · 10" with Osprey; the block not drawn; no note. Clear → Hunter's row open in the block, View lit.
2. Same, then tick WSOs (no search) → the block reads "▾ From other squadrons · 3", "Nobody matches.", "▸ View only · 1 person"; RECORD whether Hunter's open row is shown or held; untick → open with View lit.
3. With Hunter's row held by "osprey", press Osprey's row → Osprey's opens; clear → Hunter's is closed, nothing saved, no note.
- Checks: U4 decision 3; D2821; R8.
- Lessons: 3, 17.

**F14 — A sign-in never finds another squadron's man — the block, "View only" and their headings tell nothing** · Signed in: Saber, then Kestrel, D and P · Set-up: base world; Saber on 142 changes Ranger's sign-in to a string that matches nothing else (for example `qview7`; check it), saves.
1. Kestrel on 149 types "zzqq" → picture the whole page: the top row and "Nobody matches." alone.
2. Types "qview7" → the page is the same as step 1's, pixel for pixel but the box's letters: no block, no "View only", no count, no fold.
3. Types "ad2" (Hunter's sign-in) → the same as step 1's.
4. Types "ad" → Kestrel on People (his own sign-in `ad9`); "▾ 142" open on Blade and Nomad only; the block not drawn — Hunter (`ad2`) and Saber (`ad`) are not found.
5. Types "us" → Osprey alone (`us9`); no block, no "View only" (Ranger's old sign-in was `us`).
6. Saber on 142 types "qview7" → Ranger found on People (his own squadron's page). Put Ranger's sign-in back to `us`.
- Checks: D2730 Q9; D2625; R5; the security line of the brief.
- Lessons: 22, 33.

---

## E. A right changing while his row is open

**F15 — A regrouping he can see: his own Undo and Redo** · Signed in: Kestrel on 149, D · Set-up: base world; Kestrel gives Mako View of 149, then Plan (two Saves).
1. Open Mako in the named rows, pick None (not saved). Press the top bar's Undo (it takes the Plan back to View) → Mako's row is now open in "View only", the block and "View only" both open on it, None still lit; no note.
2. Press Undo again (View back to nothing) → his row open under "▾ 150", None still lit; RECORD whether Save is still offered and what it does now (he holds nothing and None is picked).
3. Press Redo twice → the row is back in "View only", then in the named rows, the pick kept each time.
4. Repeat step 1 with the row pressed open under "▾ 150" instead (open the fold, press Mako there) → RECORD where the open row is drawn after each Undo; it must stay open, the pick kept, in exactly one place.
5. Cancel; take Mako's right away.
- Checks: R8 ("a regrouping by no act of his takes the open row to where he now stands"); D148.
- Lessons: 1, 3, 25.

**F16 — A Save after another admin's change he has not seen, from each copy (SHOW HIM)** · Signed in: Kestrel and Saber · D · Set-up: base world. In one tab nothing can change unseen, so this is walked with **a second tab of the same browser as a stand-in for a second admin's device** — named so in the evidence sheet. First: open a second tab and sign in there as Saber; RECORD whether the first tab stays signed in as Kestrel. If it does not, stop: mark the case "not reachable in the walk; held by the unit tests of the guard's block fact" — never a pass.
1. Tab 1, Kestrel: open Hunter in the block, pick View. Tab 2, Saber on 149: set Hunter to None, Save. Tab 1: press Save without touching anything else → EXPECTED: refused — the row closes, the note "Hunter’s row changed while it was open, so nothing was saved. Open it again.", nothing written. Check in tab 2 (reload it) that Hunter holds nothing of 149. If tab 1 instead writes View, RECORD it whole: a right given back after it was taken.
2. The same with Hunter's row pressed open under "▾ 142".
3. Saber lowers Plan to View unseen; Kestrel's pick None; Save from the block; then from under "▾ 142" → each refused with the note.
4. Mako holds nothing; Kestrel has Mako's row open under "▾ 150" with Plan picked; Saber gives Mako View unseen; Save → refused, Mako's View stands.
5. A line pressed (None, View or Plan) instead of Save, after an unseen change → refused the same way: the row closes with the note. SHOW HIM — it used to be dropped without a word or saved.
6. After each refusal press the same row again → it opens afresh showing what he holds now.
- Checks: R8a; D2730 Q13; D5; the brief's "two changes made on purpose".
- Lessons: 3, 16, 32.

---

## F. Outgoing and Incoming

**F17 — The four kinds of posting out, and a man arriving: one place each** · Signed in: Kestrel on 149, D and P · Set-up: Harrier posted out with no outcome from D0; Raven Overseas Sqn from D1; Shrike SANS from D2; Merlin auto delete from D3; Heron archived and restored with Post in D2.
1. Admin → Users → "People · 5": Condor, Falcon, Gannet, Kestrel, Osprey. "▾ Outgoing · 4": Harrier ("posting out <D0>"), Raven ("posting out <D1> · Overseas Sqn"), Shrike ("posting out <D2> · SANS"), Merlin ("posting out <D3> · auto delete") — in that order. "▾ Incoming · 1": Heron ("posting in <D2>"). None of the five on People. People 5 + Outgoing 4 + Incoming 1 = 10.
2. Each row under the two headings is the man's full People row: "no sign-in", seat and CAT, the amber tag, both dots; no grey number. No column heads over them — measure that each row's two dots stand straight under People's "Sign-in" and "Roster" columns, D and P.
3. P: the tag takes a line of its own where the row is full; the longest ("posting out <D3> · auto delete") is not cut and the page is never wider than the screen.
4. Open "▸ 142" as Kestrel → nothing of 149's postings there. Saber on 142's page → "▸ 149 · 10 people" (whole count); opened, Raven's short row has no tag; 142's page has no Outgoing for 149's men.
5. The Leave War and ALL AVAIL still count the five until their dates — RECORD one reading each (the Leave War's manning for T).
- Checks: D3081; D2643; D2730 Q5; D303; C1, C2; drawing q57-rec1; s2-23 (headings and rows).
- Lessons: 1, 8, 9, 25.

**F18 — The order by date, A to Z within a date, and a date changed** · Signed in: Kestrel on 149, D · Set-up: F17's world.
1. Post Falcon out (SANS) from D1 — the same day as Raven → Outgoing: Harrier, Falcon, Raven, Shrike, Merlin (Falcon before Raven within D1). "People · 4".
2. On the Leave War change Merlin's posting date to a day before D0 (RECORD the control used — the posting sheet opened again on him) → back on Admin → Users Merlin is first.
3. Archive Gannet, restore with Post in D1 → Incoming: Gannet (D1) above Heron (D2).
4. Type "er" → Outgoing keeps its date order among its matches (Merlin, Harrier …), never A to Z.
- Checks: D3083; R4.
- Lessons: 1, 25.

**F19 — An Outgoing or Incoming row opens with every control** · Signed in: Kestrel on 149, D and P · Set-up: Raven out (Overseas Sqn, D1); Osprey out (SANS, D2); Heron arriving (D2).
1. Open Gannet on People; list every control. Open Raven under Outgoing → the very same list (Give sign-in, Archive, Delete and whatever else Gannet's has); Gannet's row has closed.
2. Open Osprey under Outgoing → his sign-in name `us9`, Role, Suspend, Archive, Delete, Save, Cancel — the same as Osprey's row had on People before his posting (picture it before the set-up).
3. In Osprey's open row press Suspend → his Sign-in dot turns red in place under Outgoing; he does not move; Outgoing's count unchanged. Enable again.
4. Change Osprey's Role to Admin, Save → "Saved"; he stays under Outgoing wearing the Admin badge; People's count unchanged. Set him back to Member.
5. Open Raven, Give sign-in (a new name), finish → he stays under Outgoing, now showing the sign-in name and a green dot. RECORD the steps.
6. Open Heron under Incoming → his whole row; its controls the same as Gannet's on People.
7. One opened row a page: with Heron open, press Raven → Heron closes; press Hunter in the block → Raven closes; open "▸ 142" and press Outlaw → Hunter closes; open "▸ Archived" (archive Condor first) and press Condor → RECORD (the Archived fold keeps its own rule).
8. Escape on Raven's open row → closed, the keys on Raven's row under Outgoing.
- Checks: D3081 ("every control kept"); D3082; D2730 Q6; R8.
- Lessons: 1, 3, 25, 27 (measure the rows beside an opened row before and after).

**F20 — Acts on a man under Outgoing or Incoming that move him** · Signed in: Kestrel on 149, D and P · Set-up: Raven out (SANS, D1) and nobody else; Heron arriving (D2).
1. Open Raven under Outgoing, press Archive → Raven leaves Outgoing; "Outgoing" is gone, heading and all (he was its last man); "▸ Archived · 1"; "People · 8" unchanged. RECORD what tells Kestrel where he went.
2. Open "▸ Archived", open Raven, Restore with Post in today → Raven on People, no tag (RECORD whether his old posting out came back: is he on People or under Outgoing again). SHOW HIM whichever.
3. Restore instead with Post in D1 (archive him again first) → under Incoming, above Heron (D1 before D2).
4. Open Heron under Incoming, press Delete, confirm → Heron gone from the page; "▾ Incoming · 1" (Raven) or the heading gone if empty.
5. Post Gannet out (none, D0) while his row is open on People: open Gannet's row, pick nothing, go to the Leave War, post him out, come back → Gannet under Outgoing; RECORD whether his row is still open there.
6. Press the top bar's Undo (taking Gannet's posting back) while on Admin → Users with his row open under Outgoing → Gannet is back on People, "People" count up by one, Outgoing down or gone; his row open on People, no note. Redo → under Outgoing again.
- Checks: D3081; N13 e; R8; D323 (Archive is "posted out from today").
- Lessons: 3, 25, 32.

**F21 — A man added with a Post in date ahead** · Signed in: Kestrel on 149, D and P · Set-up: base world.
1. "+ Add a person": callsign "Walknova", initials, Pilot, a CAT, no sign-in, Post in D1, "Add person" → EXPECTED: "People · 10" unchanged; "▾ Incoming · 1" with Walknova, "no sign-in", "posting in <D1>". P: RECORD what is on screen right after the press — the form is at the top and Incoming is below People: is anything in sight telling him the man was added and where (picture before any scroll).
2. Add "Walkadm" with a sign-in and Role Admin, Post in D2 → under Incoming after Walknova, his sign-in name, green dot, Admin badge.
3. Open Walkadm under Incoming → his whole row (sign-in, Role, Suspend, Archive, Delete).
4. Sign out; RECORD whether Walkadm can sign in before D2 and, if he can, what his own Admin → Users shows (his own row under Incoming wearing "you", not openable).
5. Fold Incoming, then add a third man with Post in ahead → RECORD whether Incoming opens for him or stays folded with "· 3".
6. Delete the three.
- Checks: D3081, D3082; O9; D308; R4.
- Lessons: 3, 5, 25, 28.

**F22 — A man both arriving and leaving; a posting for today** · Signed in: Kestrel on 149, D · Set-up: base world.
1. Add "Walkboth" with Post in D1; on the Leave War post him out from D3 (if the sheet allows it — RECORD if it refuses) → EXPECTED on Admin → Users: he stands in exactly one place. RECORD which (the tag reads "posting in" first) and that People + Outgoing + Incoming still add up to the squadron's men.
2. Post Condor out from today (no outcome) → he reads "posted out <today>" on People and is not under Outgoing.
3. Post Falcon out Overseas Sqn from today → archived at once: "▸ Archived · 1", not Outgoing.
- Checks: D3081 ("never in neither place nor in both"); R4.
- Lessons: 25, 32.

**F23 — A Filter tick that empties a group; the counts** · Signed in: Kestrel on 149, D and P · Set-up: Raven and Shrike (both WSOs) posted out (D1, D2); Heron (WSO) arriving (D2).
1. Tick Pilots → "Filter · 1" lit; "People · 7", "Showing 5 of 7 · Clear" (Condor, Harrier, Kestrel, Merlin, Osprey); "▾ Outgoing · 2" with "Nobody matches." under it; "▾ Incoming · 1" with "Nobody matches."; the block keeps Hunter and Saber and "▸ View only · 1 person". Only one of the three "Nobody matches." lines may be People's own; measure each line 6px under its heading and in the same grey.
2. Fold "▾ Outgoing · 2" → "▸ Outgoing · 2", the line hidden. Unfold.
3. Untick Pilots, tick WSOs → People "Showing 2 of 7" (Falcon, Gannet); Outgoing shows Raven and Shrike; Incoming shows Heron; the block: "▾ From other squadrons · 3", "Nobody matches.", "▸ View only · 1 person" — press the pill → it opens to nothing under it. RECORD exactly what an open, empty "View only" looks like. Fold it.
4. Untick; tick Role → Member → People: Osprey only ("Showing 1 of 7"); Outgoing and Incoming "Nobody matches." (no sign-ins); the block: no named row (Hunter is an admin, Saber a master admin), "▸ View only · 1 person" keeping Ranger — the heading stands over the folded pill alone, with no "Nobody matches.". RECORD and SHOW HIM (not drawn).
5. Tick Role → Admin as well → Hunter back in the block.
6. With Pilots ticked type "rav" → "Nobody matches." alone under the top row, "Filter · 1" still lit; no Outgoing heading. Clear the search → step 1's page.
7. With Pilots ticked, press "Clear" on the Showing line → every "Nobody matches." gone, every group whole.
- Checks: D3085; D2994; D8 ("Showing" counts People alone, search-narrowed); drawing q60-rec1.
- Lessons: 1, 8, 17, 23b, 27.

**F24 — A heading he folded opens on a match and folds again** · Signed in: Kestrel on 149, D and P · Set-up: F17's world.
1. Fold Outgoing, Incoming and "From other squadrons" by hand. Type "rav" → only "▾ Outgoing · 4" open on Raven, first under the top row at 18px; Incoming and the block not drawn. Clear → all three folded again.
2. Type "heron" → "▾ Incoming · 1" open on Heron alone. Clear → folded.
3. Type "hun" → "▾ From other squadrons · 3" open on Hunter. Clear → folded.
4. Type "rav"; press "▾ Outgoing · 4" during the search → it folds: the heading alone, count kept, no Raven. Change the search to "rave" → RECORD whether it opens again on the match. Clear → folded.
5. Leave all three open; type "zzqq" → none drawn, "Nobody matches."; clear → all three open.
6. Type "osprey" (no match in the three) → none of the three drawn; clear → each as he left it.
- Checks: D3086; D2647; R7; drawing q61-rec1.
- Lessons: 1, 17, 22.

**F25 — A search finds a leaving or arriving man once, with his row open** · Signed in: Kestrel on 149, D · Set-up: Raven out (D1), Osprey out (SANS, D2), Heron arriving.
1. "rav" → Raven under Outgoing only; no "People" heading at all.
2. "us9" → Osprey under Outgoing only (his own squadron's page finds him by sign-in).
3. "heron" → Heron under Incoming only.
4. "er" → "People · 7" with Harrier and Merlin; Outgoing not drawn (neither Raven nor Osprey holds "er"); "▾ Incoming · 1" with Heron — not on People; the block and 142 as F11 step 4.
5. Open Osprey's row under Outgoing, change his Role (not saved); type "rav" → Osprey's row is hidden with his heading's other rows (only Raven drawn); no note; clear → Osprey's row open again, the Role change kept.
6. With that row held, type "us9" → Osprey's row open under Outgoing, the change kept.
- Checks: D3081 (a search finds him once); D2647; U4 decision 3.
- Lessons: 3, 22.

---

## G. The last admin

**F26 — Kestrel, 149's last admin, posts himself out** · Signed in: Kestrel, D and P · Set-up: base world.
1. On the Leave War post Kestrel out, no outcome, from D1 → RECORD the sheet's line before the confirm, word for word.
2. Admin → Users → "People · 9" without Kestrel; "▾ Outgoing · 1": Kestrel's full row, `ad9`, Admin badge, "you", his tag; a press on it opens nothing; hover (D) reads "Your own account — another admin can change it".
3. Undo it. Post himself out Overseas Sqn from D1 → RECORD the sheet's words: EXPECTED it says before the confirm that the posting will wait because he is 149's last admin who can sign in. His row under Outgoing: RECORD any line about waiting.
4. Undo. Post himself out auto delete from D1 → RECORD the same.
5. As Hunter (Plan of 149) on 149's page → Kestrel under Outgoing; Hunter opens his row: every control; RECORD the last-admin words on Role ("Kestrel is 149's last admin. Only 149's own admins or a master admin can make another.").
6. As Saber on 149 → opens Kestrel's row under Outgoing; the last-admin note reads "Kestrel is 149's last admin. Make another admin of 149 first.".
- Checks: D306; D2806, D2816; D3081; the "Drawn on the running app" line; C7.
- Lessons: 23, 32, 33.

**F27 — The last admin's day comes** (clock stand-in) · Signed in: Kestrel, D · Set-up: Kestrel posted out Overseas Sqn from tomorrow; the page left open on Admin → Users.
1. Move the test browser's clock past midnight (a stand-in for a day passing); bring the page to the front → EXPECTED: Kestrel is not archived (the posting waits whole); he is no longer under Outgoing — the heading gone — and stands on People with "you" and the app's line saying why it waits. RECORD every word.
2. Open Osprey, make him Admin, Save → RECORD what happens to Kestrel at once: the posting runs by itself — is he archived while signed in, and what does his screen show next.
3. Fresh world: the same with no outcome → past midnight Kestrel on People reading "posted out <date>", still signed in, still an admin.
- Checks: D306 ("runs by itself once the reason goes"); R4 ("held on its date is not Outgoing").
- Lessons: 29, 32.

---

## H. The day a posting lands

**F28 — The page left open across the day** (clock stand-in) · Signed in: Kestrel on 149, D and P · Set-up: from tomorrow — Harrier none, Raven Overseas Sqn, Merlin auto delete, Shrike SANS; Heron arriving tomorrow. Admin → Users open: "People · 5", "▾ Outgoing · 4", "▾ Incoming · 1".
1. Move the clock past midnight; bring the page to the front without reloading → EXPECTED: no Outgoing, no Incoming, heading and all; "People · 8": Harrier ("posted out <date>"), Shrike ("posted out <date> · SANS" — RECORD the exact tag once the SANS step has run), Heron with no tag, and the five others; "▸ Archived · 1" (Raven); Merlin nowhere. The block has moved up; no gap left where the two headings stood.
2. Reload → the same page.
3. Sign out and in as Hunter on 149 → the same.
4. Fresh world, same set-up, but leave the app on the Leave War overnight; open Admin → Users after midnight → the same as step 1.
5. Fresh world, same set-up, with Outgoing folded by hand before midnight → after it, no folded leftover heading; post Condor out for a later day → RECORD whether the new "Outgoing" comes up folded or open.
- Checks: R4 ("on the day: gone from both"); V34; A5, O9, O10.
- Lessons: 10, 29.

**F29 — The day lands with his row open** (clock stand-in) · Signed in: Kestrel on 149, D · Set-up: per step, the man posted from tomorrow.
1. Osprey, no outcome; open his row under Outgoing, change his Role (not saved); clock past midnight, page to the front → his row is open on People, the Role change kept, no note; Outgoing gone.
2. Raven, Overseas Sqn; his row open under Outgoing; past midnight → the row closes with "Raven’s row changed while it was open, so nothing was saved. Open it again."; Raven under "▸ Archived · 1".
3. Merlin, auto delete; his row open; past midnight → the row closes with no note; Merlin gone.
4. Heron arriving tomorrow; his row open under Incoming; past midnight → open on People, no tag, no note; Incoming gone.
5. Osprey again (none), row open with a change; past midnight; without first bringing anything else to the front, press Save at once → RECORD: either the page had already redrawn (then step 1's result and the Save writes), or the Save is refused with the note and nothing is written. Both are right; a Save that writes while the screen still shows him under Outgoing is not.
6. Hunter's row open in the block while Hunter (posted out of 142 Overseas Sqn from tomorrow, by Saber) reaches his day → on Kestrel's page the row closes with the note; Hunter gone from the block; "· 2"; "▸ 142 · 60 people".
- Checks: R8; D2730 Q13; s2-36; the one rule of a refused press.
- Lessons: 3, 29.

---

## I. Another squadron's man who is himself leaving

**F30 — Hunter posting out of 142, seen from 142 and from 149** · Signed in: Saber, Hunter, Kestrel, D and P · Set-up: Saber posts Hunter out of 142, Overseas Sqn, from D1.
1. Saber on 142 → "▾ Outgoing · 1": Hunter's full row, `ad2`, Admin badge, his tag; "People · 60".
2. Hunter on 142 → his own row under Outgoing wears "you" and cannot be opened.
3. Kestrel on 149 → Hunter still in the block, the same short row — no tag, no date, nothing that says he is leaving; under "▾ 142" (opened) the same; "▸ 142 · 61 people" whole; 149's page has no Outgoing.
4. Kestrel types "hun" → the block alone, as in the base world.
5. Kestrel opens Hunter in the block → the access line only; nothing of his posting.
6. Saber on 149 opens Hunter in the block, presses "Edit on 142 →" → 142's Admin → Users with Hunter's row found under "▾ Outgoing · 1" (not on People) — ringed or opened as that link lands; do it again with Saber having folded 142's Outgoing first → Outgoing opened for him. RECORD exactly what the landing shows.
- Checks: D2625 (nothing of his own squadron's state on 149's page); C5 (no short row wears a tag); D2652 N5; R9.
- Lessons: 23, 25, 33.

---

## J. Landings

**F31 — A bell line's tap lands in the block with both folds closed** · Signed in: Saber, Kestrel, Hunter, D and P · Set-up: base world.
1. Saber on 149 gives Mako Plan of 149. Kestrel: fold "From other squadrons" by hand; open his bell; tap the line about Mako's Plan of 149 → 149's Admin → Users, the block opened, Mako ringed in the named rows, the ring 8px outside the row each side and not cut by the block's edges; after the ring fades the block stays open.
2. Kestrel lowers Mako to View (he goes to "View only"); folds "View only" and the block. Find a bell line that names Mako or Ranger as a View holder (RECORD which lines exist — a View given, a Plan lowered); tap it → both "From other squadrons" and "View only" open, the man ringed in "View only", in sight. If no such line exists, RECORD that the landing in "View only" has no road through the bell today and is held by its unit tests only.
3. Before tapping (step 1 again): type "osprey" and tick WSOs → the tap clears the search and every tick; Mako ringed in the block.
4. P: the ringed row is in sight when the page settles — not above the top row or below the screen; picture it before any scroll.
5. Hunter taps the same Plan line on his own bell (he is 142's, with 142 picked) → 149's page, Mako ringed in the block. KR is not built: RECORD what happens to anything Hunter had open.
- Checks: D2730 Q4; R9; A4, O4; D3005, D3007; D1694; s2-34.
- Lessons: 3, 5, 23, 28.

**F32 — A landing on a man under Outgoing or Incoming** · Signed in: Kestrel on 149, D and P · Set-up: Raven out (D1), Heron arriving (D2); Outgoing and Incoming folded by hand.
1. Find any bell line that names Raven or Heron (RECORD which exist: a posting the app could not run, the "off the manpower" line, a restore). Tap it → the page opens with his group unfolded, him ringed under Outgoing (or Incoming), never on People; the group stays open after.
2. If no line exists for a man still to leave, RECORD it, and use the Quals page's or the Leave War's link to his row on Admin → Users if one exists (RECORD which).
- Checks: R9; D1691; D3081.
- Lessons: 5, 23.

**F33 — "Edit on 142 →"** · Signed in: Saber on 149; Hunter on 149; D and P · Set-up: base world.
1. Saber opens Hunter in the block, picks View (not saved), presses "Edit on 142 →" → 142's Admin → Users at Hunter's row on People; the unsaved View is dropped with no note; back on 149 Hunter still holds Plan.
2. Saber opens Ranger in "View only", presses the link → 142's page at Ranger's row.
3. Hunter on 149 opens Ranger in "View only", presses the link → 142's page at Ranger's row; Hunter can change him there.
4. Hunter opens Saber in the block, presses the link → 142's page at Saber's row; RECORD what Hunter can do there.
5. Kestrel has no such link on any block row (he is not 142's admin).
6. P: the link is whole on one line or wraps cleanly; the row it lands on is in sight.
- Checks: D2652 N5; D2821, D2825; R2.
- Lessons: 3, 5, 23, 28.

---

## K. The look

**F34 — The first line's 18px gap under the top row** · Signed in: Kestrel on 149; Saber on 142; Mako on 150 · D and P · Measure, on each page, the distance from the top row's foot to the first line's top (the heading's box), for each state:

| State | First line | Expected |
|---|---|---|
| No search, nobody waiting | "Waiting for access" | 18px |
| "osprey" (149) / own man (142, 150) | "People · n" | 18px |
| "hun" on 149 | "▾ From other squadrons · 3" | 18px |
| "rang" on 149 | the block's heading, "View only" open under it | 18px |
| "rav", Raven posted out | "▾ Outgoing · 1" | 18px |
| "heron", Heron arriving | "▾ Incoming · 1" | 18px |
| an archived man's callsign | "▾ Archived · 1" | 18px |
| "outlaw" on 149 (only a squadron's fold matches) | "▾ 142 · 61 people" | RECORD the gap — SHOW HIM if not 18 |
| "zzqq" | "Nobody matches." | 18px (the gap "Waiting for access" has) |
| one request waiting + "hun" | "Waiting for access" first, then a rule, then the block | RECORD the gap between the rule and the block |
| the Add form open + "hun" | the form | RECORD what stands under the form and its gap |
| Pilots ticked + "hun" | the block | 18px |

- Also with no search: the gap above each of Outgoing, Incoming and the block is 24px from what stands above it; a folded heading takes the same height as in drawing j6-fold.
- Checks: D3004, D3006; R7; O6; B1's open item 1.
- Lessons: 8, 9, 22, 23b.

**F35 — Every picture the drawing check compares** · Signed in: as each drawing · D (1536 at 125%) and P (402) · The walker makes the app's own state for each drawing and hands the host a full-page picture and its crop:
- `s2-23-{d,p}` — Outgoing's and Incoming's headings and rows only (three leaving: Overseas Sqn, SANS, auto delete; one arriving).
- `q57-rec1-{d,p}` — People and the two groups (F17's world less Harrier).
- `q59-rec-{d,p}` — "hun" typed, Hunter's row open in the block with the grey "142", View picked; `q59-rec2-{d,p}` — cleared, open under "▾ 142".
- `q60-rec1-{d,p}` — Raven and Shrike out, Pilots ticked.
- `q61-rec1-{d,p}` — Outgoing folded by hand, "rav" typed.
- `s2-08-{d,p}` — the empty block (142's page); `q00-empty-fold` — the same folded.
- `s2-13-{d,p}` — "View only" opened; `s2-14-{d,p}` — a block row opened; `s2-37-{d,p}` — Hunter's own row in the block, "you".
- `s2-06-{d,p}` — a search opening "View only" on a match (with the 18px gap, not the drawing's older one).
- `s2-09-{d,p}` — a group not on the page (its page half); `s2-34-{d,p}-lands` — the Plan line's landing.
- `j6-d-A-149`, `j6-p-149`, `j6-d-A-142`, `j6-p-142`, `j6-d-A-fold`, `j6-p-fold` — the page's order and the headings' look only.
- EXPECTED: every part within about 2px of its drawing in place, size, colour and text line; each difference listed and marked. Known and not differences: the world's counts ("· 3", not the drawings' "· 4"); no jump buttons; no man of another squadron under Incoming.
- Checks: C6; D1494, D1495, D1424.
- Lessons: 8, 22.

**F36 — Rows measured in every group** · Signed in: Kestrel on 149 · D and P · Set-up: F17's world, Osprey also posted out, "View only" open, "▾ 142" open.
- Measure on each kind of row — People's, Outgoing's (no sign-in; with a sign-in and badge), Incoming's, the block's named, "View only"'s, a 142 fold's: the callsign's left edge, the second line's left edge, the dots' centres against People's column heads, the badge's right edge, the row's height, the rule under it. EXPECTED: one left edge for every list; dots in one column down the page; Outgoing's and Incoming's rows the same height as People's rows of the same kind; the grey "142" on one line with the callsign; "you" and the amber tag never over the dots.
- P with an iPhone's letters: the tag's own line; "View only"'s pill and the squadrons' pills one height; no row wider than the screen.
- Checks: D3081 ("his full People row"); s2-23; lesson 9.
- Lessons: 9, 23b.

**F37 — A phone tap near the page's foot** · Signed in: Kestrel on 149, P · Set-up: F17's world.
1. Scroll to the page's very foot. Tap "▸ View only · 1 person" → it opens; RECORD whether Ranger's row is in sight or below the screen (picture before scrolling).
2. Tap Hunter's row in the block when it is the last thing on screen → RECORD whether the opened line, Save and Cancel are in sight.
3. Tap "▾ From other squadrons · 3" near the foot → it folds; RECORD whether the heading stays under the finger or jumps. The same for "▾ Outgoing" and "▾ Incoming", and for "▸ 150 · 1 person".
4. Open "▸ 142" (61 rows), scroll to its last row, tap it → RECORD where the opened row is.
5. Flick to the foot and back to the top → the top row and every heading where they were.
- All RECORD, for his look: known leads, not put to him as questions.
- Checks: [MSQ-S2-U3-LEADS] 1; [MSQ-S2-U4-LEADS] 2.
- Lessons: 3, 5, 24, 28, 30.

**F38 — The keys** · Signed in: Kestrel on 149, D · Set-up: F17's world.
1. Tab from the search box down the page → every new heading (Outgoing, Incoming, "From other squadrons", "View only") takes the keys in page order with a visible ring; Enter and Space fold and unfold each; a screen reader's state is "expanded" / "collapsed" (read `aria-expanded` through the accessibility tree, not the code).
2. Open Hunter in the block with Enter; Escape → the row closes; RECORD where the keys are (built: the block's heading where his row is gone, his row where it stands) — SHOW HIM.
3. Open Raven under Outgoing; Escape → the keys on Raven's row there.
4. Fold a heading by the keys while a row under it is open with a change → closes as Cancel does.
- Checks: R7 ("reached by the keys"); the brief's second SHOW HIM.
- Lessons: 14, 19.

---

## L. With the rest of the page

**F39 — Requests waiting, the Add form, and the new groups** · Signed in: Kestrel on 149, D · Set-up: F17's world; one request waiting for 149 ("Blaze").
1. No search → Waiting shows the request; everything else as F17.
2. "rav" → Waiting still whole with its request, a rule, then "▾ Outgoing · 4" with Raven.
3. "zzqq" → Waiting, then "Nobody matches." under it; no Outgoing, Incoming or block.
4. Open "+ Add a person", type a callsign, then type "hun" in the search → the form stays as typed; under it the block with Hunter.
5. Cancel the form; refuse the request.
- Checks: D2992, D2995; R1.
- Lessons: 1, 17.

**F40 — Open work in the block when he leaves the squadron or the page (RECORD — KR is not built)** · Signed in: Saber on 149, D · Set-up: base world.
1. Open Hunter in the block, pick View. Pick 142 in the Schedules menu → RECORD what happens to the open row and whether any note shows. Back on 149 → RECORD.
2. The same, then tap a bell line of another squadron → RECORD.
3. The same with the row followed into the block by a search ("hun") → RECORD.
4. Open Raven under Outgoing with a change; open another page (Quals) and come back → RECORD whether the row is still open.
- Checks: D2825 (not built — nothing here is pass or fail).
- Lessons: 3, 10.

**F41 — The page hidden and shown again** · Signed in: Kestrel on 149, D and P (WebKit) · Set-up: base world, Admin → Users open, Outgoing not yet on the page.
1. Go to the Leave War; post Raven out (D1); come back by the Admin tab → "People · 9", "▾ Outgoing · 1" at once, first frame included (picture the first frame).
2. Go to the Leave War; take the posting back (its sheet, or Undo); come back by the browser's Back → Outgoing gone, "People · 10".
3. Put the browser in the background for longer than the app's idle time, bring it back → the page as left; folds as left.
- Checks: R4; lesson 10.
- Lessons: 10, 22.

---

## M. What one squadron's admin can learn of another's man

**F42 — The sweep: everything 149's page says about Hunter, Saber and Ranger** · Signed in: Kestrel on 149, D and P · Set-up: base world, then in turn (by Saber on 142): Ranger suspended; Ranger's sign-in removed and given again; Hunter posted out of 142; Hunter's CAT changed on Quals.
- For each state, picture Hunter's, Saber's and Ranger's rows in the block, in "View only", under "▾ 142", opened and closed, and the same while "hun" / "rang" is typed. EXPECTED on every one: only the callsign, the grey "142", seat, CAT, the role in words ("admin", "master admin, full access", nothing for a member), "also plans 149" / "also views 149", and the 149 access line when opened. Never: a sign-in name, a dot, a badge, "no sign-in", a posting tag, a held note, suspended or not.
- The counts: "From other squadrons · 3", "View only · 1 person" and "▸ 142 · 61 people" do not change when Ranger is suspended or his sign-in is changed.
- Filter → Role, on 149's page: tick Member, Admin, Master admin, "Plans 149" one at a time with "▾ 142" open → RECORD which 142 men each tick keeps. A Role tick keeps only men with a sign-in, so "Member" under "▾ 142" lists exactly 142's men who can sign in as members — RECORD it as what the ticks tell Kestrel about another squadron's sign-ins (a known lead; SHOW HIM, do not judge it here).
- The block under those ticks tells nothing new: every man in it has a sign-in by holding a right.
- Checks: D2625, D2652 N3; D2730 Q9; R5; [MSQ-S2-U4-LEADS] 6; D2956 (the app's own page is the only lock).
- Lessons: 22, 32, 33.

**F43 — Counts and headings as a side channel** · Signed in: Kestrel on 149, D · Set-up: base world.
1. Type each of: a 142 man's callsign who holds nothing of 149 ("outlaw"), Ranger's callsign, Ranger's sign-in, a string matching nobody. Picture the whole page each time.
2. EXPECTED: the block's heading shows only for "rang"; its count reads "· 3" whenever it shows; "View only" reads "· 1 person" whenever it shows; no heading, count, rule or fold differs between Ranger's sign-in and the string matching nobody.
3. Tick Pilots and repeat → the same holds.
4. As Mako on 150 with "hun", Hunter's sign-in `ad2`, and "zzqq" → the same holds for 150's block.
- Checks: R5 ("a heading appearing or vanishing must never give back a sign-in the short row hides"); N13 j.
- Lessons: 22.

**F44 — A readings pass on every new line of words** · Signed in: each viewer who sees it · D and P · Read each as its reader, pictured in place: "From other squadrons · 3"; "From other squadrons" (no count); "Nobody from another squadron plans or views 142."; "▸ View only · 1 person" / "· 2 people"; "Outgoing · n"; "Incoming · n"; "Nobody matches." under each of the three headings; the note after a refused press; the tags. For each: who reads it, does it say what is true for that viewer (for example "Nobody from another squadron plans or views 142." read by Hunter, who is 142's own), is the number its page's own, and does any line ask the reader for something that is not his to do. Sibling lines left as they were ("Nobody matches." of People and of the page; "Nobody is waiting for access.") pictured beside the new ones.
- Checks: §4 of the build brief ("the exact words — no others"); D2441.
- Lessons: 33.

---

## §7.11 lessons → where covered

1. F04 (page × viewer), F01, F06, F17, F23, F34 (state tables). 
2. Cannot apply — the change adds no drag or swipe.
3. F06, F12, F20, F21, F31 (what tells him; what is out of sight).
4. Cannot apply — no window over the page is added.
5. F12 step 2, F31, F33, F37 (a row brought into sight, pictured where it rests).
6. Cannot apply — nothing is handed to the phone itself.
7. Cannot apply — nothing steered frame by frame.
8. F35, with F17, F23, F34.
9. F36, F17 step 2.
10. F41, F28 step 4, F40.
11. Cannot apply — no reading here depends on how much fits on screen.
12. Cannot apply — no window; the landings (F31–F33) cover each way onto the page.
13. Cannot apply — no pinch.
14. F38 (the walker finds every box and button by searching the page's code for the new headings, then taps each on the phone in F01).
15. Cannot apply — no new bar over a scrolling area (the top row is unchanged; F37 step 5 looks at it).
16. F16 step 6 (after the refusal, the row pressed afresh).
17. F01 step 3, F09, F10, F23, F24 (every fold both ways, the page measured).
18. Cannot apply — nothing printed or downloaded.
19. F09, F38 (each way a row closes: Cancel, Escape, a second press, a fold over it), D and touch.
20. Cannot apply — no gesture.
21. F37 names what only his phone shows (the heading under the finger; the bounce at the foot).
22. F34, F35, F43 (checked by what is drawn, first frames in F41).
23. F03, F26, F31, F32, F33 (the ruled landing or answer is the expected one).
23b. F23, F34, F36 (side-by-side boxes one height and one line).
24. F37 step 5.
25. F04, F06, F17, F19, F21, F22 (made through the app's own controls in every place it can stand).
26. Cannot apply — no gesture.
27. F01 step 3, F09, F19, F23 (neighbouring boxes before and after).
28. F12, F21, F31, F37 (what a press opens proved on screen before any scroll).
29. F27, F28, F29 (past midnight, page open, and on reopening).
30. Every P scenario — the two pictures per tap; F37.
31. Cannot apply — the page is not a fitted page scrolling inside itself.
32. F05 step 5, F07, F16, F20 step 2, F22, F26, F42 (each reading shown to him, never a pass).
33. F44, with F03, F14, F26, F42.
