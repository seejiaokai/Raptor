Model: Opus 5.5 (claude-opus-5-5). I am walker RD: desktop 1536×864, Chromium started at 125% (forced device scale 1.25). I served the frozen build on port 4748 and checked the page loaded `index-B-oKh8XS.js` (fix round 2). I rebuilt nothing and committed, pushed or edited no app or test file. I did not touch the MAIN folder. Port 4748 was free before I started; I stopped the server by that port at the end, and it is free again.

**Walk: 44 pictures in the final run · 6 items walked (9 runs) · 1 FAIL against the brief's EXPECTED (item 2, C) · no console error, page error or failed request in any run.**

I built the world through the app's own controls with a copy of the first walk's world script (`rd-world.mjs`): 150 made with Mako as its own admin, Hunter given Plan of 149 and View of 150, Ranger given View of both. Every run started from a fresh copy of that world.

## 1. B: the role words on the short rows — PASS
- Kestrel, 149's page, "▾ 142" and "▾ 150" open (62 short rows).
- Hunter reads "Pilot · CAT IP · admin · also plans 149".
- Saber reads "Pilot · CAT IP · master admin, full access".
- Ranger, a member, reads "Pilot · CAT IP · also views 149", with no role word.
- Mako, under 150, reads "Pilot · CAT C · admin".
- No short row has its role word in the page but hidden.
- The gap is even round every dot on all 62 rows: 3.1–3.2px before and after each of 64 dots, the gap before "· also plans/views 149" included. The first walk's wider gap (its L3) is gone.
- Beside the drawings (`B-4-rows-beside-drawings.png`, both shown at one scale): the same words and look as `u6-d-folded-crop` ("Pilot · CAT IP · admin") and `s2-16-d-admin-opened-crop` ("· master admin, full access").
- **Also, the other places:**
  - Admin has no "Posting in / out" page in this build. Its sections are Users, Squadrons, Squadron config and Data.
  - The fix report says the only other rows that carry the role words are the whole rows on People. They are as before: Kestrel's and Osprey's role is in the right-hand badge (ADMIN / MEMBER), and the words stay hidden on desktop.
  - The whole rows keep their old wide gap after the sign-in name ("ad9   · Pilot", 8px). That is round 1's unfixed lead 2, unchanged.
  - Hunter's People copy is a short row and shows "· admin · also plans 149", as the fix intends.
- One thing to check, not a finding: in `B-3-people-whole-rows.png` Merlin's name is blue. The mouse probably rested over that row (hover); I did not check it.
- Pictures: `B-1-row-hunter`, `B-1-row-saber`, `B-1-row-ranger`, `B-1-row-mako-150`, `B-2-folds-open`, `B-3-people-whole-rows`, `B-4-rows-beside-drawings`.

## 2. C: the search over an open, changed row (U10 step 4) — FAIL against the brief's EXPECTED
This looks like the fix builder's deliberate choice, not a slip. The host should decide it.

1. "Ran" typed, Ranger's short row under 142 opened, None picked (not saved). Picture `C-1`.
2. "Osp" typed in place of "Ran".
   - "▾ 142 · 61 people" **stays drawn open**: decision 3's heading holds.
   - It is open on **no rows**. **Ranger's row and his None are not drawn.** No note. People shows Osprey only.
   - EXPECTED was Ranger's row open with None picked. Fix round 1's report says "The hidden man is not drawn" (the heading stays open, "possibly on no rows").
   - Picture `C-2-osp-typed`.
3. "▾ 142" pressed: it folds. No open row is left anywhere and no note shows: the row closed as Cancel. Picture `C-3-142-pressed`.
4. The search cleared with its ✕: "▸ 142" stays folded. This is round 1's chosen reading, "a fold pressed over the open row counts as his fold". No row opens and no note shows. Picture `C-4-search-cleared`.
5. Ranger still reads "also views 149", and opened he reads View: nothing was saved. Picture `C-5-ranger-reads-view`.

- To reproduce: Kestrel → 149 → Admin → Users → search "Ran" → open Ranger under 142 → pick None → type "Osp" in place of "Ran". The screen shows "▾ 142" open and empty; the brief expected Ranger's open row with None in it.
- **C2, an extra check:** after "Osp", I cleared the search instead of pressing the heading. Ranger's row came back open under "▾ 142" with None still picked and unsaved, and no note. Cancel then showed View. The pick is held while it is out of sight. Picture `C2-1-osp-then-cleared-row-back`.

## 3. D: the CAT choices — PASS
- Before: the Filter offers IP, IW, IR, A, B, C, D, OCU. The add form's Pilot CATs also include FI, which nobody living holds.
- Kestrel added Finch (Pilot, CAT FI, no sign-in) through "+ Add a person", then archived him from his whole row. The note said "Finch archived" and he left People.
- The Filter then offered FI. Ticking FI: "Filter · 1", "Showing 0 of 11", and the Archived fold showed Finch only ("Archived 30 Nov 26 by Kestrel").
- Kestrel cannot reach 142, so I used Saber (master admin). On 142's page FI is **not** offered, nor on 150's. On 149's page it is.
- Pictures: `D-1-add-finch`, `D-2-finch-row`, `D-3-filter-cat-offered`, `D-4-ticked-archived-shows-finch`, `D-5-saber-142-filter`.

## 4. E: Escape by the keyboard (round 1's E and round 2's R2-2) — PASS
- **Round 1's case:**
  - Tab ×13 from the search reached "▸ 142" (blue focus ring); Enter opened it.
  - Hunter's row under 142 was opened by Enter; Tab ×6 reached Cancel; Escape closed it.
  - **The keys went to his row under 142**, with a visible ring, not to People. Picture `E-2-after-escape-keys-on-142-row`.
- **His People copy:** opened by Enter, Tab to Cancel, Escape: the keys are on his People row, ring visible. Picture `E-3`.
- **Round 2's case, 142 open only because his row is:**
  - "Hunt" opens "▾ 142"; his row there opened by Enter; the search cleared by keys. 142 stays open with 61 rows and his row still open.
  - Tab ×41 to Cancel, then Escape: the row closes, **142 folds back to "▸ 142"**, and **the keys are on the "▸ 142" heading** with its blue ring. Picture `E-5-hunter-after-escape-keys-on-142-heading`.
  - Then "Osp" typed and cleared: 142 stays folded, as R4 says.
- **The same for Ranger** ("Ran", Tab ×51): the same result. Picture `E-5-ranger-…`.
- **The pin:** with 142 tapped open by hand first, Escape keeps 142 open and the keys land on Ranger's row. Picture `E-6`.
- One look I checked: in the pictures "admin" can look blue on the focused row. Its colour read at that moment was the normal grey (138, 150, 163), and an enlarged crop shows grey. That comes from shrinking the picture, not the app.

## 5. A: what the fix may have broken — PASS
- **U14:**
  - Hunter's People row with View unsaved; then his row under 142 opened: the People row closes, the pick is dropped with no note, and the fold row reads Plan.
  - None picked in the fold, then the People row pressed: the fold row closes and People reads Plan.
  - Cancel: both read "also plans 149".
  - View saved from the fold: "Saved", he **leaves People**, and the fold reads "also views 149".
  - Plan given back: he is on People again.
- **U13 (as Hunter):**
  - Mako's row: Plan is greyed with "Only 149's own admins or a master admin can give or end Plan of 149."; pressing it picks nothing; View saves.
  - Ranger's row: Plan greyed with "Plan is for admins only."
  - Kestrel's whole row: the sign-in box is read-only, with the D2998 words. Cancel changes nothing.
- **U17:**
  - "▸ 150" pressed over Ranger's changed row: 150 opens and the row stays changed.
  - "▾ 142" pressed: it folds and the row closes as Cancel, with no note. Reopened, Ranger reads View.
  - With the row open and unchanged, a pick of 150 goes straight through.
  - Folding over the unchanged row closes it normally.
- Pictures: `A-U14-1/2/3/5`, `A-U13-1/3/4/5`, `A-U17-1/2/5`.

## 6. The plain-user round, PU-D steps 1–6 — PASS
- At the foot the page is 1536 wide and the top bar stays on top.
- 142 (61 rows) and 150 (1 row) each open and close.
- The Filter closes by its button and by a press outside.
- "Ranger" opens 142 on him; the ✕ clears the search and the folds go back.
- Mako's short row: View then Cancel leaves None; View then Save shows "Saved" and "Mako Pilot · CAT C · admin · also views 149".
- Pictures: `PU-1-foot`, `PU-2-142-open`, `PU-3-150-open`, `PU-4-filter-open`, `PU-5-search-ranger`, `PU-6-mako-open`, `PU-6-mako-saved`.

## Files
- Pictures: `D:\wt\a223-u3\raptor-port\docs\img\handpass\2026-11-30-msq-s2-u3\rd\` (44, all from the one final run).
- Scripts: `D:\wt\a223-u3\raptor-port\scripts\handpass\n223\rd\`
  - `rd-lib.mjs` and `rd-help.mjs`: copies of the first walk's, with port 4748, the new bundle and the rd folders.
  - `rd-world.mjs`: builds the world.
  - `rd-walk.mjs`: the walk (`ONLY=B,C,C2,D,E,A-U14,A-U13,A-U17,PU`).
  - `rd-probe.mjs`, `rd-probe2.mjs`, `rd-probe3.mjs`: read-only probes.
  - `rd-zoom.mjs`: makes an enlarged crop.
- Run log and rows: `D:\wt\a223-u3\raptor-port\.tmp\n223-rd\` (`final-run.txt`, `rows-final.json`; trial runs in `try1`–`try3`, not cited).