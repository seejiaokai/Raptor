Model: Opus 5.5 (claude-opus-5-5)

# D3004–D3007 walk — walker D (desktop 1536 wide, Chromium started at 125%, port 4761), 1 Dec 26

Build: `raptor-port/dist` of `claude/msq-s2-d3004-227` (657ebbc24), bundle `index-Cf90xx2_.js`, served by me at
http://localhost:4761/ (proved by the bundle name on every page open), stopped by its port at the end. Real clock (1 Dec
26), real storage in fresh browser contexts, every set-up through the app's own controls. No developer-tools writes, no
storage writes, nothing committed, nothing built.

Pictures: `raptor-port/docs/img/handpass/2026-12-01-msq-s2-d3004/d/` (87). Logs and worlds: `raptor-port/.tmp/n227-d/`
(each run's rows in `rows-<run>.json`, its log in `<run>-out.txt`).

## The world (all by presses)
- `world.json` (d-world.mjs, copied from chat 226): Saber makes 150 (first admin Kestrel), adds Mako on 150 (Pilot,
  CAT B, sign-in mako, Admin), takes Kestrel's 150 access to None; on 142 gives Hunter Plan 149 + View 150, Ranger View
  149 + View 150. `wait.json`, `arch.json`, `both.json` also made (requests / Merlin archived by hand) — not used.
- `o.json` (d-stage.mjs): Saber, on 149's Leave War grid, today's cell → more actions → Post out:
  - Osprey, SANS, dated today → "Osprey · Posted out · now SANS" (Line O);
  - Merlin, Overseas Sqn, today → "Merlin · Posted out · archived" (Line M), Merlin in the Archived fold;
  - **Line D's man is Shrike, not a new "Walkdel"**: a man added today cannot be posted out today (the sheet says
    "Posted in on 1 Dec 26 — the post-out has to be after that day", stage picture in .tmp), so Shrike (149, WSO, CAT C,
    no sign-in) was posted out with Delete, its second ask answered → "Shrike · Posted out · deleted"; no row anywhere.
  - All three lines on Kestrel's and Hunter's bells (Saber's, a master admin with 149 switched off, has none).
- `ow.json`: o + Nova's request for 149 (nova@mail as Nova, NV, Pilot) through the sign-in's Request access.
- `he.json`: world + Saber ends Hunter's Plan of 149 → "Hunter · Plan of 149 ended · Saber" on Kestrel's bell.
- Line H-given ("Hunter · Given Plan of 149 · Saber") is on Kestrel's bell in `world.json` already; Line K (Saber gives
  Kestrel Plan of 142) and Mako's Plan of 149 (A1/A9) made inside their scenarios.

Seats read off the rows: Osprey "us9 · Member · Pilot · CAT A" — so **WSOs (seat) and Admin (role) hide him; Pilots,
CAT A, Member keep him** (Fable's list said WSO; the row says Pilot). Merlin Pilot · CAT B. Hunter Pilot · CAT IP · admin
of 142 · also plans 149. Kestrel Pilot · CAT IP. Mako (150) Pilot · CAT B · admin. Falcon WSO · CAT IW. Ranger (142)
Pilot · CAT IP.

## Counts
99 rows: 92 PASS, 5 RECORD, 2 FAIL (both one finding). Scenarios walked: S1–S13 and A1, A9, with A2–A8 and A10–A14
folded in as the combined list says. S14 is walker P's. Console errors, page errors and 4xx: none on any page of any run.

## Finding

**F1 — FAIL — the Filter panel is cut off, and cannot be used, while "Nobody matches." stands alone.**
- Presses: Kestrel, Admin → Users on 149 (no request waiting, Add form shut); type "zzqq" (with or without Personnel
  ticked); press Filter.
- Showed: the panel opens under Filter but is drawn only down to the Users card's foot — "Seat" and the top 5px of the
  three seat buttons; everything below (CAT, Role, Clear all) is cut off by the card (the Admin pane clips its contents;
  the card ends at 224 CSS px, the panel runs to 416). A real mouse press at the middle of WSOs lands outside the card:
  the panel closes and nothing is ticked ("Filter", WSOs never pressed). With the search empty (a long page) the same
  panel is drawn whole and every box takes a press.
- Expected: the panel drawn whole and usable in every state (Fable's S13 g: "the same line, with the panel showing").
- Pictures: S13-g2-panel-open-short-page.png (with Personnel), S13-g2-panel-open-zzqq-no-tick.png (no tick, after the
  failed press), beside S13-g2-panel-open-long-page.png; the first run's S13-g-panel-open.png (a bad crop) shows the
  same cut edge.
- The gap itself is unaffected (S13.g PASS: "Nobody matches." stays 18 / 22.8 with the panel open and after).
- Likely older than this change: this change only adds 18px of top margin (6 more than U4's 12), so the card grew 6px;
  the state ("Nobody matches." alone, D2994) and the clipping come from U4. Not checked on a before-build (the brief says
  build nothing). A person in this state can still press Clear on the search (×) to get the long page back.

## Scenario by scenario (EXPECTED → what showed)

Notation: "clean" = search empty, button reads "Filter" unlit, the panel opened shows no box ticked, no Showing line.
Every ring read in the page: one ringed row, its box inside the screen and under the top bar's foot (57px), and
`elementFromPoint` at it hits the row itself.

### S11 (walked first) — PASS ×5, RECORD ×1
- 1 Hunter on 142's page, Personnel ticked ("Showing 3 of 61"), the 149 Osprey line → bar 142→149, clean, "People · 8",
  Osprey ringed on People in view. S11-1a-142-personnel, S11-1b-landed.
- 2 Line K: Saber gave Kestrel Plan of 142 ("Saved"); Hunter on 149, WSOs ticked (hides Kestrel), taps "Kestrel ·
  Given Plan of 142 · Saber" → 142's page, clean, "People · 61", Kestrel ringed on People. S11-2a-149-wsos, S11-2b-landed-142.
- 3 Pilots (keeps Osprey) from 142 → 149, "Filter · 1" lit, Pilots still ticked, "Showing 5 of 9 · Clear", ringed.
  S11-3-landed-pilots-kept.
- 4 WSOs set on Users, Admin's Data card shown, the line → Users, clean, ringed. S11-4a-data-card, S11-4b-landed-from-data.
- 5 control RECORD: a tick does NOT survive leaving Admin for the schedule and back, no bell tapped (back on Users:
  "Filter", no ticks). S11-5a-control-back.
- 5 from the schedule page with WSOs set before leaving → Admin → Users, Osprey ringed; button, panel and Showing line
  agree (no tick). S11-5b-landed-from-schedule.

### S12 (A6 folded) — PASS ×8, RECORD ×3
- 1 WSOs, tap → clean, ringed; Undo and Redo greyed "Undo"/"Redo" before and after, the same. S12-1-landed.
- 2 WSOs ticked by hand 2.4s after the tap: read seven times to 7.9s — "Filter · 1" lit, Osprey hidden, no ring each
  time; never cleared again. S12-2-tick-put-back.
- 3a inside the six seconds: his tick, Admin's Data card and back (4.2s): tick kept, Osprey hidden, no ring.
  S12-3a-back-from-data.
- 3b RECORD: then the schedule page and back (7.6s): ticks gone, Osprey shown, NOT ringed — no landing run again; the
  ticks go because leaving Admin always lets them go (S11.5's control). S12-3b-back-from-schedule.
- 4 past six seconds, the same (now read) line again → clean, ringed again; ring gone after 6.5s. S12-4-second-tap.
- A6: a new tick (Pilots) afterwards works normally ("Filter · 1", "Showing 5 of 9"); Undo unchanged. S12-A6-pilots-after.
- 5 double-click on the line (a watcher in the page every frame) → "Nobody matches." shown in 0 frames, never more than
  one ring; result clean, Osprey ringed once. S12-5-double-tap. RECORD: the line stays on the bell.
- 6 RECORD: Kestrel posted Osprey out himself (world.json): the line is on his own bell; the top bar's Undo is greyed
  with "Adding, archiving or restoring a person, and a posting, aren't undone here — use Restore, Delete or the posting
  sheet's own Undo. A delete is final." before and after the landing; so Undo could not be pressed (D350). S12-6-undo-state.

### S13 (desktop gap) — PASS ×15 (+ F1)
Top row's foot to the first thing's box / to its words' ink (line box + font ascent − the words' own ascent, drawn on a
canvas in the same font; the line box top itself is 18.8):
- a "zzqq": "Nobody matches." box 18, words 22.8 (11px; the D3004 rule applies). S13-a-nobody.
- A11 cleared / "Osprey" / "zzqq" again: Waiting 18; People; the line 18/22.8; search, Filter, Add boxes identical in all
  five states (find 638.6, Filter 994.08 76.95 wide, Add 1079.03).
- h Add opened then Cancelled → back at 18/22.8, the same place (190.4). S13-h-after-add-cancel.
- d Add form open + "zzqq": form 10 under the top row (as U4 measured), its rule, "Nobody matches." 14 under the rule
  (its own 8px margin; the D3004 rule does not apply). S13-d-addform-nobody.
- A13 the form's fields: Callsign/Initials, Seat/CAT in pairs, each 287.2×40 at the same top; Sign-in 40 high.
  S13-A13-addform. Cancel with "zzqq" kept → the line first at 18/22.8. S13-A13-cancel-zzqq.
- e Personnel, no search: Waiting 18, "People · 10 / Showing 0 of 11 · Clear / column heads / Nobody matches." in the
  list, 8 under the column heads (rule not applying). S13-e-personnel-empty-people.
- f Personnel + "zzqq": the line 18/22.8, "Filter · 1" lit, one message. Filter widens to 94.29 and the search gives up
  17px (as U4 recorded); Add does not move. S13-f-personnel-zzqq.
- g the panel open, then shut: the line 18/22.8 both times, not moved — but the panel itself is cut off: F1.
- A14 search cleared → People's inner empty state back at its own 8; tick cleared → rows back, no message, no gap left.
  With the Add form open, Personnel and "zzqq": the line under the form's rule, not the new gap. S13-A14-cleared,
  S13-A14-addform-personnel.
- b Nova's request (her own door): "Waiting for access" box 18 at 190.4, left 606.8 — exactly (a)'s line's place and
  left edge; its words 20 (10.5px heading). S13-b-waiting.
- c Waiting 18, the request whole, its rule, "Nobody matches." 14 under the rule (rule not applying). S13-c-waiting-nobody.
- A12 Give access opened: the line stays under Waiting's rule (moves down with the form); shut: back to 300, gap 14.
  S13-A12-give-open.
- i Refuse with "zzqq" typed → the line first, 18/22.8, at 190.4. S13-i-refused-nobody.
- j Saber on 142 and 149, Mako on 150: 18/22.8 each. S13-j-saber-142, S13-j-saber-149, S13-j-mako-150.
- "Before this change" for c, d, e: no before-build made (the brief: build nothing); judged by the line's computed margin
  (8px, not 18) and that the new rule does not match there, and d's form gap equal to U4's walk (10).

### S5 (A5 folded) — PASS ×4
- 1 Member (hides Hunter) → "Plan of 149 ended" line: ticks gone, "▾ 142 · 61 people" open, all 61 listed, Hunter
  ringed in it and in view. S5-1-landed-fold.
- 2 (A5) 142 folded by hand, Admin ticked (under Admin, 142's fold lists only Hunter — it keeps him) → "Filter · 1"
  stays, the fold opens showing only Hunter, ringed. S5-2-admin-kept.
- 3 Plans 149 (he no longer holds it; "Showing 0 of 10") → the tick goes, fold open, Hunter ringed. S5-3-plans-hides-now.
- A5: "Hunter" searched, ▾142 folded by hand → the fold opens on him, ringed, search emptied. S5-A5-search-fold-shut.
- 4 phone: walker P's.

### S6 — PASS ×2
- 1 Member (Hunter gone from People and from under 142) → "Given Plan of 149" line: clean, Hunter ringed on People in
  view; 142 fold left folded; one ringed row only. S6-1-landed-people.
- 2 Plans 149 (keeps Hunter alone) → "Filter · 1", "Showing 1 of 11 · Clear", Hunter ringed. S6-2-plans-kept.

### S10 (A8, A10 folded) — PASS ×3
- 1 (A8) Pilots + Member, "Osprey" typed, the Shrike "deleted" line tapped twice: nothing opens or rings; "Filter · 2" and
  both ticks, the search "Osprey" and the scroll all unchanged; the line stays on the bell, marked read. RECORD: the bell
  list stays open after the tap (the page behind unchanged). S10-1a-before, S10-1b-after-tap.
- 2 Hunter on 149, Pilots + CAT IP (Ranger's own, "Filter · 2"), ▾142, Ranger's short row → "Edit on 142 →": bar 142,
  clean, Ranger's whole row open and ringed. S10-2-edit-on-142.
- A10 Cancel, then pick 149 and back to 142: nothing opened or ringed. S10-A10-ordinary-pick.

### S1 — PASS ×4 (step 4 as RECORD)
- 1 WSOs → clean, "People · 8", Osprey ringed, no note. S1-0-wsos-set, S1-1-landed.  2 panel: no box ticked. S1-2-panel.
- 3 after 6.5s: ring gone, no tick back. S1-3-after-six.
- 4 is the phone's; on the desktop the 149 page fits the window (it cannot be scrolled), so "from the foot" tests
  nothing here — RECORD only: ringed in view, no sideways scroll. S1-4-landed-from-foot.

### S2 — PASS ×3
- 1 Pilots + Admin → both gone, Pilots NOT left ticked. S2-1-pilots-admin.  2 Pilots + CAT A + Admin → all three go.
  S2-2-three-groups.  3 Pilots + WSOs (one group) → both stay, "Filter · 2", "Showing 9 of 9" as before, ringed.
  S2-3-one-group-keeps.

### S3 (A2 folded) — PASS ×4
- 1 Pilots stays, "Showing 5 of 9" unchanged. 2 Pilots + "zzqq" → search emptied, Pilots stays, People back with "Showing
  5 of 9", ringed. 3 Pilots + "osp" → ringed, tick stays; RECORD the search: emptied. S3-1, S3-2a, S3-2b, S3-3.
- A2 Pilots + WSOs + CAT A + Member ("Filter · 4") with "zzqq", empty, "Osprey": all four stay each time, search
  emptied, ringed. S3-A2-zzqq, S3-A2-empty, S3-A2-Osprey.

### S4 — PASS ×3
- 1 WSOs + "zzqq" → clean, the whole page back (Waiting, People · 8, Archived, both folds), ringed; no "Nobody
  matches." left. 2 WSOs + "osp" → the same. S4-1a, S4-1b, S4-2.
- 3 Ranger is a Pilot, so WSOs + "Ranger" finds nothing; the script used Basher (a 142 WSO): "▾ 142" opened by the
  search → after the tap clean, "▸ 142" folded again, Osprey ringed on People. S4-3a, S4-3b.

### S7 (A7 folded) — PASS ×6
- 1 WSOs (Archived line hidden) → clean, "▾ Archived · 1" open, Merlin ringed in it, People back in full. S7-1.
- 2 Archived shut by hand, Pilots → stays "Filter · 1", Archived opens, ringed; RECORD Archived lists Merlin. S7-2.
- A7 Archived shut, Pilots + "zzqq" → search cleared, Pilots stays, Archived open on him. S7-A7-pilots-zzqq.
- 3 WSOs + "Merli" ("Nobody matches.") → clean, Archived open, ringed. S7-3a, S7-3b.
- 4 "zz" typed and cleared → Archived stays open, Merlin listed. S7-4-after-own-search.
- A7 his archived row opened → Post in date, Restore, Delete, Cancel only; no live editor. S7-A7-archived-row-open.

### S8 (A3, A4 folded) — PASS ×5, RECORD ×1
- 1 Osprey's row open, "walk8@mail" typed (unsaved), WSOs → clean, row back STILL OPEN with "walk8@mail", ringed, no
  note; Save and Cancel on screen in the picture (the script's own on-screen read said "off screen" — it read the first
  `#accEdSave` in the page, not the shown one; the picture is the evidence). S8-1-landed-own-row.
- A3 again with "zzqq" → the same typing survives. Cancel, reopen → "us9" (nothing saved by a landing). S8-A3-zzqq-too,
  S8-A3-reopened.
- 2 Save → "Saved", row reads walk8@mail, row closed, "Filter". S8-2a-landed, S8-2b-saved.
- 3 RECORD: Falcon's row open, "Falconx" typed in its sign-in box, WSOs (keeps Falcon) → Osprey ringed, Falcon's row
  closed with no note, typing dropped. S8-3-other-row-dropped. A4: reopened Falcon: box empty, no ring on him.
  S8-A4-falcon-reopened.
- The phone half of S8 is walker P's.

### S9 — PASS ×3
- 1 Add form open with "Walkadd"/"WA", WSOs → clean, ringed; the form's values identical; Waiting and Nova untouched.
  S9-1-add-form-kept.
- 2 Give access open on Nova, WSOs → clean, ringed; the Give access form left open. S9-2-give-access.
- 3 Filter panel left open with WSOs; opening the bell shuts it (an outside press); the line → clean, no box ticked.
  S9-3a-panel-open, S9-3b-landed.

### A1, A9 — PASS ×2
- A9 (first) Saber gave Mako Plan of 149; Mako on 150 with Pilots and "Ma", taps his own "Given Plan of 149: full
  access to 149 · Saber" → nothing opens: bar 150, "Ma", Pilots, no ring (the bell list stays open). A9-1-own-line.
- A1 Kestrel ticks Pilots + CAT B (Mako's own) + Member ("Filter · 3", "Showing 0 of 12") → "Mako · Given Plan of 149 ·
  Saber" → all three gone, no Showing line, Mako ringed on People. A1-1-landed.

## The script's own mistakes (not the app's)
- First stage run: pressing "Overseas Sqn" on Merlin un-chose it (it was already chosen), so the posting was "off the
  manpower". Fixed to press a chip only when not chosen; worlds remade.
- First S7/S10 run stopped: after the deleted man's line the bell list stays open over the page, and the script's next
  press hit the list. Fixed by shutting the bell first; S10 re-run whole (its pictures replaced).
- S8.1's "Save/Cancel off screen" read (above) and S13-g-panel-open.png's crop (shows the card's cut edge, little else).

## Not walked
- S14 and every phone step (S1.4, S5.4, S8's phone half): walker P's.
- Nothing else in D's share was left out.

Walk: 87 pictures · 15 scenarios walked (S1–S13, A1, A9; A2–A8, A10–A14 folded in) · 1 open finding (F1)

## Scripts (`raptor-port/scripts/handpass/n227/d/`)
d-lib.mjs (from n226, port/bundle/folders changed, bell and landing reads added), d-ops.mjs (copied), d-world.mjs
(copied), d-stage.mjs (the Leave War postings; Plan ended), d-probe.mjs, d-s11.mjs, d-s12.mjs, d-s13.mjs, d-s13g.mjs
(F1), d-s5.mjs (S5, A5, S6), d-s1.mjs (S1–S4, A2), d-s7.mjs (S7, S10), d-s8.mjs (S8, S9, A1, A9). Run from
`raptor-port/`, e.g. `RUN=s13g node scripts/handpass/n227/d/d-s13g.mjs` (worlds first: d-world.mjs, then d-stage.mjs).
