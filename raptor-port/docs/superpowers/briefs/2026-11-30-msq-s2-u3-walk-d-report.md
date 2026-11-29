I'm Opus 5.5 (claude-opus-5-5). This is walker D's report: desktop 1536 wide, Chromium started at 125% scaling, port 4746, the frozen build `index-DJWfIlDG.js`.

**Walk: 145 pictures · 31 scenarios walked (5 not walked, U25 test only) · 3 open findings + 8 leads**

No console error, page error or failed request was seen in any run. The server on 4746 is stopped. I committed, built and edited nothing.

## Open findings

**F1 – No role words on short rows on desktop (U01; also U31a).**
- To reproduce: Kestrel → 149 → Admin → Users → open "▸ 142" → look at Hunter's and Saber's rows.
- What shows: Hunter reads "Pilot · CAT IP · also plans 149" and Saber reads "Pilot · CAT IP". The words "admin" and "master admin, full access" are in the page but hidden from 821px wide up.
- Cause: the phone-only style sheet line `#page-admin .od-rw{display:none}` in `postout.css`, shown again only at ≤820px.
- Expected: role in words on each short row. The desktop drawings `u6-d-folded-crop` and `s2-16-d-admin-opened-crop` show "· admin" and "· master admin, full access".
- U31a has the same cause: Mako, after being made a master admin, lands ringed reading only "Mako Pilot · CAT C".
- Pictures: `U01-5-no-role-word-hunter.png`, `U01-5-no-role-word-saber.png`, `U31a-1-tapped-kestrel.png`.

**F2 – The squadron number at the top left never flashes (U19 step 1, U21 step 1).**
- An observer on every animation in the top bar and the squadron button saw none after an ordinary pick, after "Edit on 142 →", or after a bell landing.
- I found no code for this flash (D2620) in the build, so it is probably not built yet rather than a U3 fault. Everything else in U19 and U21 passed.

**F3 – The Filter button moves when it lights (U04 step 7).**
- To reproduce: tick Pilots. "Filter" becomes "Filter · 1", the button grows 17px to the left, and the search box shrinks 18px.
- Expected: the Filter button and the search box never move. This probably predates U3.
- Picture: `U04-2-pilots-top.png`.

## Leads (to check, not filed)

- **L1 (U10 step 4):** Ranger's row open with None unsaved, then search "Osp". The row disappears and "▸ 142" is drawn closed while the row is still held: clearing the search brings it back, None still picked. That is a changed row out of sight, which decision 3 ("drawn open while the row is open, whatever the search does") seems to rule out. Pictures: `U10-4-osp.png`, `U10-5-after-osp-cleared.png`.
- **L2 (U18 step 2):** "+ Add a person" with a changed fold row open: the form opened and Ranger's row stayed open with None kept, not dropped.
- **L3:** There is an uneven gap before "· also views/plans 149" ("CAT IP   · also views 149"), about 8px wider than the drawing's spacing. Picture: `U01-5-gap-before-also-ranger.png`.
- **L4 (U35):** After reaching "Edit on 142 →" by keyboard and pressing Enter, the focus goes to the top of the page, not to the landed row.
- **L5 (U04):** "Showing 6 of 11" sits under "People · 10". Showing counts Hunter, who is on the People list as a Plan holder; the heading does not. Probably predates U3.
- **L6 (U31b/c):** Tapping "Plan of 149 ended: archived" or "…: deleted" only greys the line. The list stays open and nothing says why nothing opened. Picture: `U31b-1-tapped-kestrel.png`.
- **L7 (U27):** Kestrel can open Saber's short row. It shows "149 Full access" with a Save button that has nothing to save.
- **L8 (U13 step 5):** Hunter, a Plan holder of 149, opens Kestrel's whole row and the Role box there is not greyed. Outside U3; worth checking against the rulings.

## Your route for squadron 150 with Mako as its own admin (open point 1), all through the app's own controls

1. Saber: Admin → Squadrons → "+ New squadron" 150, Home base, first admin Hunter.
2. Saber picks 150 → Users → "+ Add a person": Mako, MK, Pilot, CAT C, sign-in "mako", Role Admin.
3. Saber on 142 → Hunter's whole row: 149 Plan, 150 View → Save.
4. Saber on 142 → Ranger's whole row: 149 View, 150 View → Save.
5. Mako signs in with any password, lands on 150 as admin.

Script: `scripts/handpass/n223/d/d-world.mjs`; picture `W-0-world-add-mako.png`. Sign-ins: ad/a, ad2/a2, us/us, ad9/a9, us9/us9, mako/x. A reload signs the user out in this build, so my scripts sign in again after one.

## Each scenario

- **PU-D — PASS.**
  - Both folds, the Filter (by its button and by a press outside), the search ✕, Mako's View (Cancel, then Save → "also views 149", note "Saved") and "+ Add a person"/Cancel all open and close.
  - Hunter's "Edit on 142 →" landed on Ranger's whole row, and Cancel closed it. Page width 1536, the top bar stays on top.
  - Step 7 had no Archived fold on 149 (nobody archived); it was walked in U18 and U28.
  - Pictures: `PU-*.png`.
- **U01 — FAIL (F1).**
  - Order for Kestrel, Hunter and Saber alike: search row, Waiting for access, People · 10, "▸ 142 · 61 people", "▸ 150 · 1 person".
  - ▾142 has 61 rows, A to Z, with no grey number, dots, sign-ins, posting tags or held notes; Hunter is listed on People and in the fold.
  - The pressed heading does not move, and the other moves only by the opened list.
  - RECORD role words: Hunter's page text is "· admin · also plans 149" and Saber's "· master admin, full access", but the role words are hidden on screen.
  - Pictures: `U01-*.png`.
- **U02 — PASS.** Mako with Plan of 149 sees "▸ 150" before "▸ 142". Saber on 150 sees 142 then 149; on 142, 149 then 150. Pictures: `U02-*.png`.
- **U03 — PASS.**
  - Filter groups are Seat, CAT and Role only. Role reads "Member, Admin, Plans 142, Master admin" on 142's page and "…Plans 149…" on 149's. No Squadron ticks.
  - Folds are 142/150 on 149's page and 142/149 on 150's. A master admin still gets a short row in a fold.
  - Pictures: `U03-*.png`.
- **U04 — FAIL (F3).**
  - Ticks act inside the fold; the fold count stays 61 and the People count stays 10. The button is pale blue reading "Filter · 1".
  - Pilots+WSOs show both seats; CAT C shows only C. The panel closes by its button and by a press outside, keeping the ticks; Clear all restores A to Z with the fold still open.
- **U05 — PASS.** I did no Quals change: CAT IR is already held only in 142 (by Reaper).
  - IR is offered before 142 is opened. Ticked, People reads "Nobody matches." plus "Showing 0 of 11 · Clear"; RECORD: ▸142 stays closed.
  - Opened, 142 shows only Reaper; cleared, the count never changed.
- **U06 — PASS.**
  - "Rang" opens ▾142 on Ranger. "us" finds only Osprey, and "us9" and "osp" find Osprey.
  - "ad2" finds nothing anywhere. "Hunt" finds Hunter on People and under ▾142.
  - "ad" finds Kestrel, plus Blade and Nomad under 142, never Saber. Clearing restores everything.
- **U08 — PASS.** RECORD: with 150 open by hand, typing "Ranger" leaves 150 open but empty, and the search box keeps the keyboard. The ✕ and deleting letters both restore the folds; reversed (Mako searched) also restores.
- **U09 — PASS.** A heading the search opened stays closed while "Ran" is typed, reopens on "g", and is closed after clearing.
- **U10 — PASS, with lead L1.** Clearing keeps the row open with None picked and no note. RECORD for "Osp": see L1. After Cancel, View is still saved.
- **U11 — PASS.** None survives Cancel; saved, it survives a reload. Ranger's picker offers 142 and 150. With View given back, Ranger on 149 sees View-only Sched and Help only.
- **U12 — PASS.**
  - Mako's row: "149 None View Plan" with Save and Cancel only.
  - View saved; RECORD summary "also views 149"; the fold stays open and the count is unchanged.
  - Plan's words: "Full access to 149, every page: its schedule and publishing, its settings, its people and their sign-ins."
  - Saving the same value does nothing. Plan saved puts him on People and under 150. Mako then reaches Admin → Users on 149.
  - After Plan → View he leaves People, and on 149 sees View-only Sched and Help only.
- **U13 — PASS.**
  - Hunter on Mako's row: Plan is greyed with "Only 149's own admins or a master admin can give or end Plan of 149."; pressing it does nothing; View saves.
  - Ranger's row: "Plan is for admins only."
  - Kestrel's whole row: the sign-in box is read-only with the exact D2907 words. Cancel changes nothing.
- **U14 — PASS.** Hunter is open in only one place at a time; the unsaved pick drops silently; saving View from the fold leaves him on 142 only; Plan given back.
- **U15 — PASS.** Opening another man's row drops the pick silently; Osprey gets a whole row; Ranger still reads View.
- **U16 — PASS.**
  - Bandit added on 142 with no sign-in. RECORD words: "No sign-in. Ask 142's admin to give him one first." with Cancel only for Kestrel.
  - Hunter gets the same words plus "Edit on 142 →", which lands on Bandit's whole row, ringed, with "Give sign-in". Cancel leaves him with no sign-in.
- **U17 — PASS.** Another heading leaves the changed row open. Folding ▾142 closes it as Cancel does, with no note, and View is kept. A pick of 150 goes straight through.
- **U18 — RECORD** (Merlin archived by Kestrel to give 149 an Archived fold). The Archived fold and the Filter leave the row untouched; "+ Add a person": see L2.
- **U19 — FAIL (F2).**
  - On 150 the search "a" and both ticks are kept; no editor of the wrong man is left open; cleared, 150 shows its whole rows with 142 and 149 folded.
  - 19b RECORD: "Blocked: save or cancel the open row, then pick 150." appears 21px under the squadron button, with the row and None kept.
  - Without the pick, Hunter on 150 has no Admin page. Back on 149 the folds are both closed.
- **U20 — PASS.**

  | Who | Row | What shows |
  |---|---|---|
  | Hunter | Ranger | "Edit on 142 →" to the right of Save and Cancel, same line, blue |
  | Saber | Ranger | "Edit on 142 →" |
  | Kestrel | Ranger | no link |
  | Mako (Plan of 149) | Ranger | no link |
  | Hunter | Mako | no link |
  | Saber | Mako | "Edit on 150 →" |

  RECORD: Hunter's own row (in both places) and Saber's own row cannot be pressed; the button is disabled with the tooltip "Your own account — another admin can change it".
- **U21 — FAIL (F2 only).**
  - The landing is on 142, on Ranger's whole row, with the ring 8px outside the row and clear of his name, in view, no short row left over, no note. 142's search and Filter are empty.
  - RECORD: Hunter cannot change Ranger's 150 line (greyed, "Only an admin of 150 can give access to 150."). I walked steps 2–3 on the 149 line instead: Cancel keeps View; None saved survives a reload; the 150 line is unchanged.
  - RECORD step 4: back on 149 the search and Filter were cleared (`U21-4-back-on-149.png`).
- **U22 — PASS.**
  - From 149 with Plans 149 + IP ticked and "Hunter" searched: lands on 142 with Hunter's whole row ringed, search and Filter clear, People · 61.
  - The three desktop routes (150 → Hunter, 142 → Osprey, 142 → Mako) each land ringed, clear, with one open row.
  - RECORD: Undo is greyed and says nothing.
- **U23 — RECORD.** "Blocked: save or cancel the open row, then pick 142." appears under the squadron button; 149 stays; None is kept; no ring. After Cancel, View.
- **U24 — NOT WALKED.** I could not make an unsaved chart change: a ball dragged in Tracker → "Edit chart layout" saved at once ("● saved"), and the link went through with no question.
- **U25** — test only. **U26, U32, U33 — NOT WALKED**: no route was given by the host.
- **U27 — PASS.**
  - The 62 rows under 142 and 150 carry only callsign, seat, CAT, role and 149 access. Five sample rows opened show Save/Cancel only.
  - The browser's find gives 0 hits for "ad2" and no "@" anywhere. My checks for "outlaw" and "hex" matched those men's callsigns, not sign-ins; that was the script's error and is not counted.
  - Kestrel, Ranger (at 142, 149, 150), Osprey and Hunter on 150 have no Admin page; Mako without Plan is not offered 149.
- **U28 — PASS.** 142's Archived holds Ace, not Osprey. On 142's page, "Osprey" and "us9" find nothing. 149's Archived holds Osprey (callsign, Post in, Restore, Delete). Kestrel's ▾142 reads 60 (was 61) without Ace; "Ace" finds nothing.
- **U29 — PASS.**
  - Live men only: Bandit (no sign-in) in, Ace (archived) and Anvil (deleted) out; rows equal the count; a search and a tick don't change the count.
  - A waiting man, Newman, was made through the sign-in page's request; he shows under Waiting for access on 142 and not in 149's ▸142 fold, by search either.
  - Squadron 151, made with nobody in it, gets no heading on any page.
- **U30 — PASS.**
  - Saber with 149 shown in his bell, on another page: "Given Plan of 149" lands on 149 → Users, ▾150 open, Mako ringed in view, 142 unchanged, bell closed, line read.
  - "Plan of 149 ended" does the same, also with the fold already open and with it closed by hand. The ringed row reads View, as saved.
- **U31 — a: FAIL (F1); b, c, d: PASS.**
  - (a) Line "Plan of 149 ended: made a master admin · Saber": lands on 149 with ▾150 open and Mako ringed, but no role word shows.
  - (b) and (c) "…archived" / "…deleted": nothing opens (see L6); 149's search and Archived don't show him.
  - (d) "…made a member": lands on 149 with ▾142 open and Hunter ringed.
- **U34 — RECORD.** The folds and the Archived fold act alike at every step: kept through Squadrons and back, and through picking 142 then 149; reset by a reload and by a round trip through another page and squadron. The bell landing was walked in U30.
- **U35 — PASS.**
  - Keyboard: Tab reaches the folds (14 Tabs) with a visible ring; Enter and Space open and close.
  - "Edit on 142 →" reached by keyboard lands the same as U21 (focus: L4). Escape closes the Filter and a row, returning focus to the opener.
  - One add button; side-by-side boxes all 40px tall. At 1536, 1920 and 2560 wide: headings on one line, no sideways scroll, the link 382px clear of Cancel, the top bar on top at the foot.
  - Measured against the drawings: heading 126×29 against about 125×28.5; rows 52 against about 51.
- **U06z — PASS.** Saber gave Ranger the sign-in "zebra.quagga". "zebra.quagga" and "zebra" open nothing; "Ranger" finds him; the browser's find for "zebra" with every fold open gives 0 hits.

Every scenario ran in its own fresh copy of the world. Where a scenario was run more than once, the pictures in the folder are from its final run.

Files are in `D:\wt\a223-u3\raptor-port`:
- Pictures (145): `docs\img\handpass\2026-11-30-msq-s2-u3\d\`
- Scripts: `scripts\handpass\n223\d\`
- Logs and result files: `.tmp\n223-d\`