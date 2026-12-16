# Round 15 FULL check: the combined walk list (Fable F01–F77, H1–H4 with Astra A01–A86, plus the host's roll-call)

I read: the brief, both designers' lists whole, the roll-call draft, walk-scripts §1–§4, bug-check-order §4 ("Before a brief leaves") and §7.0a, and plan §1–§8. In Git Bash I opened the full row of every ruling either designer cited (89 ids), and the test names added this round in the carrying files. No repo file was changed, nothing was committed and no build or browser was run.

## Header: counts

| | Rows |
|---|---|
| Merged (both designers in one row) | **59** (G1 19 · G2 22 · G3 18) |
| Fable only | **18** |
| Astra only | **26** (25 WALK + A86 as G4's own) |
| Added by the host (roll-call MISSING items, plain-user rounds) | **5** (G1-30, G3-34, three plain-user rounds) |
| Carried by tests only (no walk) | **4** (TC-1 to TC-4). 21 more WALK rows name a test as their fallback, and 2 rows are GAPs. |
| **Walker groups** | **G1 = 38** (bid windows and sign-in) · **G2 = 34** (Approvals) · **G3 = 35** (the rule across doors, other screens, Undo across people) · **G4 = 31** (Astra: 30 rows shared with G1–G3, plus A86) |

Every F, H and A id is placed. Sign-in fix H moved from G3 to G1 so the groups come out even. G1-27, sign-out with typed work, is the same door.

**One true disagreement between the designers**, in G2-21 (going to another app page and back). Other rows where one designer wrote RECORD and the other an EXPECTED are now RECORD because the EXPECTED rests on an agent's reading in plan §6. Each such row says so.

**SOURCE NOT FOUND (now RECORD):**
- G3-20: manning (D1364 is the manning bubble's wording, and its row says not built).
- G3-24: D3318 (it is about changing squadron).
- G1-28: D166 (for the armed state and the outline).
- G3-07: D1669 (the schedule's refusal words).
- G1-18: one bell line for days decided together.
- G2-22: where the phone puts the period links.
- G2-29: own placement not counted as news (D1231).
- G2-22: no decision buttons on Also since lines (D1231).
- G3-19: Astra's "unread reversed notice goes".
- Also corrected: D4127 is a process rule, not a source of words. Plan §3 and §5 hold the reviewed words. D3038 is the day window's ruling; the skipped day in a picked range takes its source from plan §4 and D4118.

### Legend (goes into every walker's brief)
- **People:** R = Ranger (`us`/`us`, member, `bane` in the data). S = Saber (`ad`/`a`, admin). H = Hex (a second admin; if not seeded, add him on Admin → Users). Piston, Cinch and Blade are members.
- **Worlds:** **F** = R's refused LL on Tue 10 Feb 2026 with the remark "Wedding" and one small readable file, made through the app (R bids, S refuses). **F3** = the same for Mon 9 – Wed 11 Feb. Bidding open, enough balance, week unlocked, and the clock set before the dates and left **running** (walk-scripts §1).
- **Sizes:** B = both · P = WebKit 402×874 · D = Chromium 1440×900.
- **The words were reviewed** by a fresh Astra after this list was combined (chat 434, his D4127) and every line was kept as built in `apprnote.ts`, `refusedwords.ts` and `PlacedLine.tsx`. The bid-window note's words come from `words.mjs` (D4118). The Approvals note's words come from D4062 Q2. The Undo refusal lines come from plan §5. Where the words on screen differ: RECORD exactly, then judge whether what was ruled is there (who, what, which day).
- **Saved records** are read under the built app's keys `raptor:leavewar/rec:…`, proved once on a write the script has just made (walk-scripts §4).
- **[2TAB]** = two tabs (pages) in ONE browser context, each signed in separately. Separate contexts share no stored data, and Undo lists clear at sign-out (D148), so one tab cannot stand in. **Designers' warning, backed by walk-scripts §3** ("two live tabs are two devices that never sync"):
  1. First prove that an edit in tab 1 reaches tab 2 without a reload.
  2. If it does not: RECORD that, mark the scenario NOT WALKED, and name the carrying test given on its line.
  3. Never write the result with a hook in place of the press.
  4. A FAIL seen with two live tabs is reproduced in one tab before it is filed.
- **WALK** rows are pressed through the app's own controls. A setup hook is only ever setup (§7.0).

---

## G1 — the bid windows, their note, and sign-in (Sonnet walker 1; own port and world) — 38

**G1-01 · F12 + A73 · one-day bid window, grid.**
- Size: B, plus a 360-wide phone and a real desktop window at 125% (plan §9).
- Roles: R; repeated with S for R.
- Setup: the 9 cells (refused whole / AM / PM × new whole / AM / PM, OL), plus two separate refused halves under a new whole day.
- Action: for each, open the window, read the note, tap, look at the grid, Undo, Redo. The Move and Inputs repeats ride G3-01 and G3-02.
- EXPECTED:
  - Overlap: the refused bid is gone whole and only the new box shows.
  - No overlap (AM against PM): both stay, and there is no note.
  - Two halves under a whole day: both go in one tap.
  - One Undo brings everything back exactly, remark and file included. Redo does it again. A second tap is never asked.
- SOURCE: D4069, D4097, plan §1 rules 1–3, 5 and 12.
- Disproof: a refused half left behind; a note on a half that does not clash; a second tap; Undo needing two presses or losing the file.
- Lessons: 1, 22, 25, 30, 37 · WALK.

**G1-02 · F66 + F67 + A74 · the note's look (examples 1, 2, 3a, 3b, 4).**
- Size: B.
- Roles: R; S with Auto-approve on and off.
- Setup: a refused whole day, then a refused PM alone.
- Action: Whole day ↔ AM ↔ PM and back; a short note ↔ a longer one (the refused bid with remark and file).
- EXPECTED:
  - Each example's words exactly as `words.mjs`.
  - No gap when the note is absent.
  - The Duration row, the 8 leave buttons and the CSE row move 0 px as the note comes, goes or changes length. Only what is above it moves.
  - The drawing check shows no difference over 2 px, or names it.
- SOURCE: D4111, D4118, D1494, D1424.
- Disproof: other words; any movement below the note; room kept for an absent note.
- Lessons: 8, 22, 23b, 26, 27, 28 · WALK.

**G1-03 · F71 + A74 (Placed line) · the Placed / Decided line.**
- Size: B · Role: R.
- Setup: windows on a pending LL (whole day); an approved LL (PM) alone; a refused LL (PM) alone with AM lit (no note); AM LL beside PM OL.
- Action: read each line.
- EXPECTED:
  - Each line starts with its leave as the grid draws its box (a refused one struck).
  - "(AM)" or "(PM)" on any half, even when it is the day's only entry; a whole day shows the code alone.
  - A refused one reads "LL · Placed Ranger · … · Refused Saber · …".
- SOURCE: D4113, D4114, D4119.
- Disproof: a half missing when it stands alone; a refused line without its leave.
- Lessons: 9, 23b, 33 · WALK.

**G1-04 · F72 + A75 · the quiet line (example 5, Q6 A).**
- Size: B · Roles: R; S.
- Setup: F with each of: remark only; one file only; 2 files; a 200-character remark; neither.
- Action: open the window; open the old paperclip and each file; close the viewer by ✕, Escape and a tap outside; type new words, leave the box, bid.
- EXPECTED:
  - One read-only line, "Refused bid's remarks: “…”", that wraps and never scrolls sideways.
  - The paperclip's count is right and it opens the files.
  - Below it, the Remarks box and Document are empty, with the till-box as on any new bid. No quiet line when there is neither remark nor file.
  - The new bid takes only its own words and file.
  - RECORD whether the viewer offers Remove or Add.
  - With the viewer over the bid window (roll-call doubt 11): the bid window stays under it and they close in that order.
- SOURCE: D4115 (its rule sentence), D1333, D4097, D4118.
- Disproof: the box pre-filled with "Wedding"; the old file editable from the new box; the new bid inheriting.
- Lessons: 8, 14, 19, 32 · WALK.

**G1-05 · F03 + F20 + A76 · the whole-leave window on a refused run (examples 6a, 6b).**
- Size: B · Role: R.
- Setup: F3 (remark "Wedding", file 1).
- Action:
  - (a) Open Tue: read the "All 3 days" note; tap "Tue 10" and read the note for that day only. RECORD the "till" words beside Remarks (mock 6b says "till 10 Feb").
  - (b) Type "Dentist" twice: once leaving the box first, once tapping OL straight from the box with no blur. Add file 2. Tap OL.
  - (c) Undo.
  - (d) Again with "All 3 days" lit, tap OL.
- EXPECTED:
  - (a) Words as 6a / 6b.
  - (b) Only Tue is replaced. Tue's OL has "Dentist" and file 2 only. Mon and Wed are still refused, with "Wedding" and file 1.
  - (c) All three are refused again with "Wedding" and file 1, and every paperclip opens its real file.
  - (d) All three are replaced as one entry.
  - RECORD the Placed line shown while the note names three days (roll-call doubt 10: it is the tapped day's).
- SOURCE: D4069 ("q4 middle"), D4097, D4118, plan rules 2, 11, 12.
- Disproof: Mon or Wed carrying "Dentist" or two files; Undo bringing back Tue with "Dentist"; "All" lit but one day placed; a paperclip opening nothing.
- Lessons: 3, 8, 14, 25, 27 · WALK.

**G1-06 · F19 + A77 · "Pick a range" with a skipped day (examples 6c, 6d).**
- Size: B · Role: R.
- Setup: Tue holds approved OL (AM) and refused LL (PM).
- Action: from Mon, pick 9–11 Feb. With Whole day (expect no note), tap LL; Undo. Then with PM (expect "…refused LL (PM) on Tue 10 Feb only"), tap LL.
- EXPECTED:
  - Whole day: Mon and Wed placed; Tue skipped with its reason; refused PM and approved AM both stay.
  - PM: all three PMs placed; the refused PM gone; approved AM kept.
- SOURCE: D4118 (6c, 6d), plan §4 ("No note", "Only days the leave can really reach count").
- Disproof: a note promising what does not happen, or the reverse; the approved morning lost.
- Lessons: 1, 8, 27, 28 · WALK.

**G1-07 · F69 + A78 · the combined below-zero line (example 7).**
- Size: B · Role: R at 0 CL · Setup: F.
- Action:
  - (a) Tap CL once, then again.
  - (b) After the first tap, change Duration; then tap CL.
  - (c) After the first tap, switch "All 3 days" ↔ "Tue 10" (on F3), or pick a range.
  - (d) After the first tap, tap a different leave.
  - (e) On a day with no refused bid, tap CL.
- EXPECTED:
  - (a) One amber line in the note's place, words as example 7. Two taps in all, the second doing both. Nothing below moves, and CL does not move between the taps.
  - (b) The press line goes, the standing note comes back, and the next CL tap asks again.
  - (c) and (d) No stale line, and the second tap never acts on the old choice.
  - (e) The below-zero line stands above the leave buttons, as today.
- SOURCE: D4112, D2994, D4118, plan §4.
- Disproof: three taps; two warnings; a line naming days no longer picked; the button moving between its two taps.
- Lessons: 16, 26, 27 · WALK.

**G1-08 · F68 + A78 (tall window) · the tall window on a phone.**
- Size: P · Role: R.
- Setup: the range calendar open, so the window is at full height.
- Action: make the note appear, change and go; then scroll the window by hand and change Duration again.
- EXPECTED: the Duration row and leave buttons stay still; the contents slip up inside the window (about one line); his own scroll is not undone.
- SOURCE: D4118 (tall window), D4111.
- Disproof: the button under the thumb moves.
- Lessons: 6, 13, 21, 26, 47 · WALK. The sheet names the iPhone look as owed.

**G1-09 · F70 + A79 · several people (examples 8a, 8b, Q7 A).**
- Size: B · Role: S.
- Setup and action: drag Piston + Ranger over Tue (only Ranger refused); then Cinch (refused OL PM) + Ranger; then three people; then one man with two refused halves; then both men at 0 CL and press CL twice.
- EXPECTED:
  - The note above Whole day names only the men whose bid goes.
  - One line for each such man, name first ("Ranger · LL · Placed …"); none for Piston.
  - The group's below-zero warning is one line in the note's place, and the second tap places both.
  - RECORD how one man with two refused halves is listed (D4120: "one line per selected person with a refusal").
- SOURCE: D4116, D4120, D4112, D4118.
- Disproof: Piston named; Ranger missing; wrong balances.
- Lessons: 1, 8, 9, 32 · WALK.

**G1-10 · F01 + F02 + A04 · the drag window's words on a refused day.**
- Size: B · Roles: S for R (one man); R on his own row.
- Setup: F3 ("Wedding" and its file). Drag Tue–Wed only.
- Action:
  - (a) Type nothing, tap OL; Undo.
  - (b) Type "Dentist", attach a 2nd file, ✕ without placing.
  - (c) Type "Dentist", tap OL.
  - (d) Type "Dentist", then Approve; then Move.
- EXPECTED:
  - (a) The new OL has no remark and no paperclip; the Remarks box was never pre-filled with "Wedding"; one Undo brings the LL back with "Wedding" and its file.
  - (c) The OL carries "Dentist" only; Mon (outside the drag) is unchanged.
  - (b) and (d) RECORD both sides, each the reading's case, shown to him. Side A, D1339 / D1341 (words typed in the drag window apply to every day dragged, whatever is pressed): the refused Tue and Wed read "Dentist". Side B, READING D4115 (open): the refused bid is unchanged.
- SOURCE: D4097; D1339 and D1341 against READING D4115.
- Disproof for (a) and (c): the OL shows "Wedding" or a paperclip; Mon changed.
- Lessons: 1, 3, 4, 19, 25, 32, 57 · WALK.

**G1-11 · F04 · the one-day window closed without placing.**
- Size: B · Role: R · Setup: F.
- Action: (a) type "Dentist", ✕; (b) pick a file, ✕; (c) both, then tap outside; (d) Escape.
- EXPECTED: RECORD whether "Discard what you typed?" is asked and what is saved, each side the reading's case, shown to him.
  - Side A, READING D4115: the refused bid is unchanged (the code follows A: round3 "R2 guard, D4115: closing without a leave tapped leaves the refusal as it stood").
  - Side B, plan §6 item 15: closing saves onto the refused bid "as today".
  - Under D3613 typed work is never lost without a question.
- SOURCE: READING D4115 (open) against plan §6 item 15; D3613.
- Lessons: 19, 32, 55 · WALK.

**G1-12 · F05 + F18 + A07 · CSE, OD, Other, Attach and Grant OIL from a refused day.**
- Size: B · Roles: R (CSE, OD, Attach, and CSE over a range); S (Other, Grant OIL).
- Setup: F; type distinct words and attach a different file.
- Action: file each; reload; open each file.
- EXPECTED:
  - The refused LL stays whole every time.
  - No note for these, and the note's words read as about leave only.
  - Each filed entry keeps its own words and file, and its viewer opens the file after the reload (as on main today).
  - No replacement line in "Changes".
- SOURCE: plan §1 rule 10, plan §4 "No note".
- Disproof: a paperclip opening nothing; "Wedding" inherited; the refused bid gone.
- Lessons: 12, 19, 25 · WALK.

**G1-13 · F06 + A08 · a free half beside a refusal.**
- Size: B · Role: R · Setup: refused AM LL with "Wedding" and its file.
- Action: pick PM, type "Dentist", attach a different file, bid OL. Repeat typing before changing Duration.
- EXPECTED: the refused AM is whole and unchanged; the PM gets the new words and file only; no note for the PM.
- SOURCE: D4069 (the other half stays), D4097, D4115 (rule sentence), plan §4.
- Disproof: the AM edited; the PM's words lost.
- Lessons: 1, 14, 27 · WALK.

**G1-14 · F07 · typed work, then the refusal sent back to waiting in the same window.**
- Size: B · Role: S for R · Setup: F.
- Action: S types "Check with OC", picks a file, taps the lit "Refused" (back to waiting), then ✕.
- EXPECTED: RECORD exactly. The build's aim (fix C1): the boxes become the now-waiting bid's unsaved change, and ✕ saves them onto that bid. Words or files must never be lost, and a paperclip must never open nothing.
- SOURCE: no ruling (build fixes F2 / F2-M), so RECORD.
- Lessons: 42, 60 · WALK.

**G1-15 · A06 [2TAB] · the refusal becomes waiting under R's open window.**
- Size: B · Roles: R; S.
- Setup: R opens F, types "Dentist" and picks a file.
- Action: S sends the refusal back to waiting while R's window stays open. R then tries ✕, Enter and OL, each in its own run.
- EXPECTED: RECORD where the words and the file go. No saved paperclip may open nothing.
- SOURCE: no ruling (D4115 open), so RECORD.
- Lessons: 1, 32, 42, 60, 62.
- WALK [2TAB]. If delivery fails: NOT WALKED. Nearest test: round3.test.tsx "C1 — held remarks and files in the bid window" (its case "guard — pending at open, refused before OL…" is the reverse order). The host must confirm a test holds this order; else GAP.

**G1-16 · A09 · words for a new bid, then a range picked.**
- Size: B · Role: R · Setup: F; type "Dentist", attach a file.
- Action: pick a range that includes Tue; in another run, one that excludes it; place OL.
- EXPECTED: RECORD what the boxes hold before and after the range and what is saved on each date. The old words never travel as the new request's (D4097). An excluded Tue is unchanged.
- SOURCE: D4097; who owns the draft is a reading (Astra E4), so RECORD.
- Lessons: 1, 4, 32, 60 · WALK. Round3 holds "guard, D4115 — words and a file given, then a range picked…".

**G1-17 · A10 · a file dropped, then Delete.**
- Size: B · Roles: S; R.
- Setup: F with two old files. Pick a third file for a new bid, remove it, add it again.
- Action: pick a range and Delete; repeat with ✕ and with Discard; Undo the Delete.
- EXPECTED: the restored refusal holds only its two original files, each opening; no extra file shows on another request.
- SOURCE: D4097; plan §2 (a removed bid's documents are never deleted).
- Lessons: 19, 25, 60 · WALK. The unseen unused file is carried by round3 "F4 — a range draft stores on pick as usual, Delete keeps no further file" and "guard — pick, remove, ✕ stores nothing".

**G1-18 · F09 + F10 + A80 (approve) · approving a refused bid directly.**
- Size: B · Role: S for R.
- Setup and action: Approve from four doors: F alone on its day (one-day window); F3 ("All 3 days"); a drag Mon–Wed; a day with F plus another entry (the day's list). Undo after each.
- EXPECTED:
  - Approve, the lit Refuse, Move and Delete are there, and the leave's button is ringed.
  - Approve gives an approved LL carrying "Wedding" and its file.
  - Bell "LL approved"; "Changes" shows an approval line, never a replacement line.
  - Undo makes it refused again.
  - RECORD the bell lines for days decided together (SOURCE NOT FOUND).
- SOURCE: D1544, D1355, plan §1 table (approving a refused bid), plan §3.
- Disproof: no Approve on a refused bid's day; the approved leave clean; a "replaced" line.
- Lessons: 12, 23, 25 · WALK.

**G1-19 · F11 + F30 + A80 (other presses) · fresh leave, sending back, Delete.**
- Size: B · Role: S (Auto-approve on) for R · Setup: F with "Wedding" and its file.
- Action:
  - (a) Tap LL (fresh leave).
  - (b) Tap the lit "Refused" (back to waiting).
  - (c) Tap the lit "Approved" on an approved bid (back to waiting).
  - (d) Delete, with its two steps ("Delete — sure?").
- EXPECTED:
  - (a) The refusal is replaced; the approved LL is clean; "Changes" has the replacement line; the bell says "added and approved".
  - (b) and (c) A waiting line appears on Approvals.
  - (d) Bell "LL bid deleted"; "Changes" a deleted line (a struck line in the person window is right here).
- SOURCE: D1422, D4097, D4098, plan §3, D4036.
- Disproof: the bell says "LL approved" as if the old bid were approved; the leave carries "Wedding"; Delete reads "replaced".
- Lessons: 23, 25, 33 · WALK.

**G1-20 · F21 · widening or re-typing a bid.**
- Size: B · Role: R · Setup: pending LL (AM) and refused OL (PM).
- Action: (a) re-type the AM LL as CL; (b) light Whole day, then tap LL.
- EXPECTED: (a) no note, and the refused PM stays; (b) a note shows, the whole day lands pending, and the refused PM is gone.
- SOURCE: D4097 (widening is a route), D4069, plan §1 table.
- Lessons: 1, 25 · WALK.

**G1-21 · F24 + A81 (refused press) · a press the war refuses.**
- Size: B · Role: R.
- Setup: refused LL (PM); the morning held by a medical or approved leave; Whole day lit.
- Action: tap LL; tap away; tap again; switch to PM.
- EXPECTED: the press is refused with its reason in the note's place, nothing is placed, and the refused PM stays; the same on the second try. RECORD whether PM leave lands beside the medical.
- SOURCE: plan §1 rule 8, plan §4; D4069 (no leave lands, so nothing is replaced).
- Disproof: the refusal gone though nothing was placed.
- Lessons: 16 · WALK.

**G1-22 · F73 · words the drawing does not show.**
- Size: B · Role: S on his OWN refused bid ("…replaces Saber's refused LL"?).
- Setup and action: also an admin with AM lit; a range reaching 2 days of a 3-day refused run; two refused days that are not next to each other; two bids with remarks.
- EXPECTED: RECORD each line exactly, read as its reader. They go to Astra's word review (D4127) and to him (D1424).
- Lessons: 33 · WALK.

**G1-23 · F74 + roll-call doubt 12 · where no note may show.**
- Size: B · Role: R.
- Setup: his closed day with a refused bid; a held day; the posting sheet; the Inputs page's own leave window over a refused bid.
- EXPECTED:
  - Closed day and held day: no leave buttons and no note. Posting sheet: no note. (plan §4 "No note")
  - Inputs window: RECORD, each side the reading's case, shown to him. Side A: no note (plan §6 item 5, an agent's reading). Side B: a note as in the bid window.
- SOURCE: plan §4; plan §6 item 5 (open).
- Lessons: 32 · WALK.

**G1-24 · F75 + roll-call doubt 11 · every way in and out of the refused day's window.**
- Size: B · Roles: R; S.
- Action:
  - Open the window from: a grid tap; Approvals → dates → grid (slim bar up); a bell line; a My leave line; the clash note.
  - Close it by ✕, Escape, a tap outside, and a placing tap.
  - Open the quiet line's files over it.
- EXPECTED:
  - The same window, note and lines each time.
  - The cyan marks on the grid match the days the note names.
  - The page under it is left as it was.
  - RECORD, with the bid window over the slim bar: which stands in front, and whether Back ▴ and ✕ can be reached (not walked before).
- SOURCE: two surfaces must agree (the note's days and the cyan marks); plan §4.
- Lessons: 4, 12, 19 · WALK.

**G1-25 · F76 · the phone keyboard.**
- Size: P · Role: R.
- Action: tap Remarks on a refused day, and the drag window's box. The walker first finds the windows' typing boxes by searching the code.
- EXPECTED: the box sits above the keys; the note stays readable; once the keys go, the leave buttons are where they were.
- SOURCE: D1048.
- Lessons: 6, 14 · WALK.

**G1-26 · F77 · midnight.**
- Size: B · Role: R.
- Setup: the window open on today's refused bid. Action: move the running clock past midnight.
- EXPECTED: RECORD. For a member the day becomes past: the note and leave buttons should go without a reload, and a tap must not place.
- SOURCE: D1211 (a member never bids on a past day); D1266 covers the grid only, so the window's part is RECORD.
- Lessons: 29 · WALK.

**G1-27 · F08 + A05 + roll-call doubt 7 · sign-out with typed work.**
- Size: B · Roles: R; S.
- Action:
  - (a) On F, give words and a file for a new bid; Sign out; Keep editing; Sign out again; Discard and finish.
  - (b) Type in a pending bid's box without leaving it; Sign out.
  - (c) The same typed work in the drag window, the day's list and the closed-day window (these are not marked to close on sign-out).
- EXPECTED:
  - (a) "Discard what you typed?" is asked. Keep leaves the draft. Discard leaves the refused bid unchanged (RECORD if changed: D4115 is open). The next person sees no draft.
  - (b) The words are never lost without a question. RECORD whether they are saved on the pending bid under its author.
  - (c) RECORD whether each asks, keeps or loses. Losing words silently is against D3613.
- SOURCE: D3613, D3413.
- Lessons: 14, 19, 55, 59, 60 · WALK.

**G1-28 · H1 · a shared computer, the ordinary case.**
- Size: B · Roles: S, then R, one tab.
- Setup: S signs out with the note up, Approve all armed, an outline showing and a window open. Then R signs in.
- EXPECTED: R's Undo list is empty (D148); the note is gone (plan §7). RECORD the armed state and the outline (SOURCE NOT FOUND: D166).
- Lessons: 60 · WALK.

**G1-29 · H2 + A35 · Sign in held.**
- Size: B · Roles: S, then R.
- Setup: S signs out with a change still saving (real storage with `?savefail`; walk-scripts §3).
- Action: R presses Sign in; retries while the failure lasts; saving is put back; Retry.
- EXPECTED:
  - "Signing in…" greyed, with "The last change has not saved yet — check the connection. Sign in waits until it saves."
  - Once the save lands the page reloads with the name kept, the password empty, and "Saved. Press Sign in again."
  - He is never signed in by himself, and S's change is not lost.
- SOURCE: D2205, D2322.
- Lessons: 14, 33, 49, 51, 54.
- WALK if a save can be held. Else NOT WALKED, carried by signout-join.test.tsx "U2 — belt: …" and "U5 — a save that never answers gives Sign in a message or ends the wait".

**G1-30 · host (roll-call doubt 8) · a greyed Sign in with no words under it.**
- Size: B · Roles: S, then R.
- Setup: sign-out still sending, owed, or waiting on the warning, with no save settling. Action: R presses Sign in.
- EXPECTED: RECORD exactly. D2322 gives the words for a change not saved; a greyed button with nothing under it is not ruled and goes to him.
- Lessons: 49, 51.
- WALK if reachable. Else GAP — needs a test (none found by name).

**G1-31 · H3 + A39 · a save problem at startup.**
- Size: B · Role: R.
- Setup: a page whose first save failed, with nobody signed out on it. Action: sign in.
- EXPECTED: Sign in goes through under the "Not saved" band and is never held.
- SOURCE: D2205 (the hold applies only to a tab whose last person's save is waiting).
- Lessons: 1, 49, 50 · WALK. Also signout-join "U1 — a failed save at startup allows sign-in or a way to cancel".

**G1-32 · H4 + A36 · the document warning while the same man is held.**
- Size: B · Role: S.
- Setup: a document save fails and the text save is delayed; S signs out and presses Sign in himself. Text lands before the warning ends; then again with the warning after the text.
- EXPECTED: the warning keeps its few seconds (at most about 12); the held card takes no other press; no early "Saved. Press Sign in again."; the button is never stuck grey.
- SOURCE: D3469, D3953, D3459.
- Lessons: 1, 49, 51, 54 · WALK. Also signout-join "U3 — …" (both cases).

**G1-33 · A37 · another person signs in during the warning.**
- Size: B · Roles: S; R.
- Setup: S logs out with one failed document, then several, with and without text waiting. R presses Sign in before the warning ends.
- EXPECTED: the warning goes at once, file names too; text is still protected; it is never carried across the reload.
- SOURCE: D3469 (as narrowed by D3953).
- Lessons: 1, 33, 49, 60 · WALK.

**G1-34 · A38 · wrong, unknown and waiting names during the warning.**
- Size: B · Roles: S; R; a guest.
- Action: a wrong password for a seeded account; an unknown name; a waiting applicant; a switched-off account.
- EXPECTED: RECORD which presses take the warning away. No old session opens. A waiting applicant sees only the waiting screen.
- SOURCE: D2239; the rest RECORD.
- Lessons: 1, 32, 33, 43 · WALK. signout-join "U4 — a mistyped unknown name clears the warning and reloads without signing in".

**G1-35 · A40 · a cancelled reload, and Sign in pressed again.**
- Size: B · Roles: S; R.
- EXPECTED: no session opens in the old world; the fresh card has the right name and no password, and takes a deliberate sign-in.
- SOURCE: D2322.
- Lessons: 19, 49, 51, 54 · WALK.

**G1-36 · A41 · the name edited while the press is held.**
- Size: B · Roles: S; R.
- EXPECTED: RECORD the name during the wait, the name after the reload, and whose warning was kept. No password is carried and nobody signs in by himself.
- SOURCE: D2322 (never the password kept).
- Lessons: 14, 32, 43, 51 · WALK.

**G1-37 · A42 · sign-out pressed twice, and the Tracker's own question.**
- Size: B · Role: S · Setup: typed work in a war window and in the Tracker.
- Action: Logout twice; Keep editing; then the Tracker's question both ways.
- EXPECTED: one logout at a time; the right question in front; no early reload.
- SOURCE: D3613, D3413.
- Lessons: 19, 55, 56, 59, 62 · WALK.

**G1-38 · plain-user round (host; §7.0a)** — see the end of the list.

---

## G2 — Approvals (Sonnet walker 2; own port and world) — 34

**G2-01 · F46 · one decision, and the note's words.**
- Size: B · Role: S · Setup: 6+ waiting lines, including a whole day, an AM, a PM and a 3-day run.
- Action: Approve one of each kind; Refuse one.
- EXPECTED:
  - The line leaves at once and the lines below slide (about 0.2 s).
  - The note sits at the foot, words left and Undo right: "Approved Ranger's LL · Thu 12 Feb", a half adding AM or PM, "Refused …". RECORD how a run's dates read.
  - The page's count and the tab's count drop.
  - The last line is never covered, and nothing else moves as the note comes and goes (measure the headings, the chips and Approve all).
- SOURCE: D4036, D4062 Q1–Q2, D1152.
- Lessons: 3, 9, 15, 27 · WALK (on a phone, also flicked to the foot and back; lesson 24).

**G2-02 · F47 + F50 + A47 · double tap, and twin lines.**
- Size: P touch and D mouse · Role: S.
- Setup: two people's lines next to each other; Ranger's 10 Feb AM and PM as twins; Ranger's Mon and Tue with different remarks.
- Action: a quick double tap on the upper Approve; the same on Refuse; a mouse double-click.
- EXPECTED: exactly one decided; the note names the right half or day; the line that slid in is untouched; the buttons look the same during the split second.
- SOURCE: D4036, D4062, plan §8 cases 1, 3 and 6.
- Lessons: 2, 20, 21, 22, 27, 30 · WALK. His iPhone's real double tap is named as owed.

**G2-03 · F48 (long press) + A48 · a long press across the guard.**
- Size: B · Role: S.
- Action: decide the first line; press the next, moved line at 0.4 s and lift at 0.9 s; the same on its dates, its clip and Refuse.
- EXPECTED: nothing is decided or opened, and the note's timer is untouched.
- SOURCE: plan §8 case 2 and its guard list; D4036.
- Lessons: 20, 45, 49, 51 · WALK.

**G2-04 · F48 (mouse) + A49 · where a mouse double-click stops counting.**
- Size: D · Role: S.
- Action: second clicks about 31 and 33 px away, at 0.7–1 s; then a fresh click after 1 s.
- EXPECTED: within 32 px and 1 s there is no second decision; a later deliberate click works.
- SOURCE: plan §8.
- Lessons: 20, 37, 49, 54 · WALK.

**G2-05 · F48 (keyboard) + A54 · keyboard focus and held keys.**
- Size: D · Role: S.
- Action: Enter twice; hold Enter; Refuse; Space; Tab; decide the last line; repeat after a mouse press.
- EXPECTED:
  - One decision for each deliberate press.
  - Focus moves to the same column on the next line, and the page does not scroll.
  - A held key does nothing more; a mouse press never moves focus by itself.
  - With no line left focus goes to "All". RECORD which control that is: the code falls to the element marked `appr-all`. If it is "Approve all", press Enter once more and RECORD.
- SOURCE: plan §8 case 4; D4062 (the builder's keyboard decision).
- Lessons: 14, 35, 36, 41 · WALK.

**G2-06 · F49 + A50 · the last line at the foot.**
- Size: B · Role: S · Setup: a list longer than the screen, scrolled to the foot.
- Action: decide the last line and tap the same spot at once; then decide the second-last.
- EXPECTED: the line that lands there is guarded for 0.6 s; the note never hides a button; the page behind does not move.
- SOURCE: plan §8 case 5; D4062 Q1.
- Lessons: 5, 15, 20, 24, 31 · WALK.

**G2-07 · F51 + A51 + A72 · a blocked press and its red reason.**
- Size: B · Role: S.
- Setup: a line whose Approve is refused (a Delete posting, or a medical on the day), lines below it, and an Also since line.
- Action: press Approve; double tap; press a lower line at once; decide an unrelated line; go to the grid, remove the cause with its own control, come Back; repeat with the blocked request moved or re-typed.
- EXPECTED:
  - The line stays with its red reason: no note, no slide.
  - Lower lines pushed down by the taller line are guarded.
  - An unrelated success leaves the reason. It is cleared when the request changes, judged again on Back, and never follows a moved request.
- SOURCE: plan §7 (red reasons), plan §8 cases 7 and 17.
- Lessons: 5, 9, 10, 16, 17, 20, 27 · WALK.

**G2-08 · F52 + A53 · the note's Undo.**
- Size: B · Role: S.
- Action: decide; tap Undo inside 0.6 s; start a hold inside the guard; tap after it; double tap.
- EXPECTED: the first two do nothing; Undo restores exactly one request, outlined and in view; "Undid…" never covers it; the second tap of the double decides nothing.
- SOURCE: D4036; D4013 as narrowed by D4036; D672; plan §8 cases 8, 9 and 16.
- Lessons: 5, 20, 49, 51 · WALK.

**G2-09 · F53 + A31 + A32 + A52 · two decisions and two Undo buttons.**
- Size: B · Role: S.
- Action:
  - Decide A, then B. Note Undo, then the top-bar Undo.
  - Start a press on A's note Undo and finish it after B's note has replaced it.
  - Start the note Undo but finish the top-bar Undo first; then the other way round.
  - Scroll, and make an ignored press.
- EXPECTED:
  - One note, B's; its Undo restores B only; the top bar then restores A.
  - The stale press does nothing, and there is never a third step.
  - Scrolling and ignored presses neither close the note nor extend its 6 s.
- SOURCE: D4062 (the note's Undo takes only its own decision; Q3), plan §8 cases 10–13.
- Lessons: 20, 36, 42, 45, 49, 51, 62 · WALK.

**G2-10 · A33 · a decision, then another step in between.**
- Size: B · Role: S.
- Action: decide; make an unrelated allowed edit and take it back; look at the old note and press where it was.
- EXPECTED: the note retires once its step is no longer next; it cannot undo the edit in between, and does not come back when the values match again.
- SOURCE: plan §8 case 12; D4062.
- Lessons: 42, 46, 51 · WALK.

**G2-11 · A34 + roll-call doubt 5 · the note's Undo and OIL Earn.**
- Size: B · Role: S.
- Action: switch on OIL Earn; see whether it is still on at Approvals; decide; note Undo; repeat with the top-bar Undo.
- EXPECTED: the note's Undo takes back only its decision. RECORD whether OIL Earn stays on after it (the code skips the OIL step there and its comment does not say so). The top-bar Undo keeps today's step: its first press closes the mode.
- SOURCE: D4062; the top bar as on main today.
- Lessons: 12, 32, 61.
- WALK. If no route keeps the mode on at Approvals: NOT WALKED, carried by m4list.test.tsx "12 OIL Earn armed at the boundary, %s Undo".

**G2-12 · F54 + A56 + roll-call MISSING 2 · how the note leaves, and what it sits over.**
- Size: B · Role: S.
- Action, one at a time: wait 6 s; tap a chip; tap a guarded line (ignored); scroll; change period; tap a line's dates (the page goes behind the grid); open the bell; tap a puck (person window); open the OIL tracker from it; let a passing note arrive, before and after a decision; open Pick dates; open the phone's menu; the slim bar's place.
- EXPECTED:
  - The note goes at the next tap that does something elsewhere, or after 6 s. An ignored tap and a scroll leave it and its timer alone.
  - It goes on a period change, when the page goes behind the grid, and when a window or the OIL tracker opens over the page.
  - The note and a passing note each take the other down; the restored line is clear of "Undid…".
  - Layering: with the note up, read what is under the note's middle and under the last line (elementFromPoint), with each surface beneath it in turn (the list, a passing note, Pick dates, the phone menu, the bell list, windows, the OIL tracker). The note is never over an open window. RECORD the phone menu case.
- SOURCE: D4062 Q3; plan §7 (the note), §8 cases 15–16; D672.
- Lessons: 1, 5, 15, 19, 22, 27 · WALK. The browser tests have no per-surface layering test: GAP — needs a test after the walk.

**G2-13 · F55 + A43 · Approve all, with part success.**
- Size: B · Role: S · Setup: 3 lines: one blocked by a Delete posting, one valid half day, one valid range.
- Action: tap (armed); tap again inside 0.6 s; tap after; one Undo; again with all three free; a double tap from rest; under a month filter.
- EXPECTED:
  - "Approved 2 of 3 bids"; the blocked line stays with its reason.
  - One Undo restores only the two, and the count.
  - All free: "Approved 3 bids".
  - A double tap from rest approves nothing; under a filter only the shown lines.
- SOURCE: D4062 (Q2 and the builder's decisions), D1420, plan §8 cases 19–20.
- Lessons: 1, 9, 25, 33 · WALK.

**G2-14 · A44 · Approve all with one line, and with none possible.**
- Size: B · Role: S · Action: filter to one waiting line; then to two blocked lines; Approve all.
- EXPECTED:
  - One line: RECORD whether the note uses the person's words or a count (no wording ruled).
  - None possible: the reasons stay; no success note and no Undo for nothing.
- SOURCE: plan §8 case 17, §7 (the words come from the outcomes).
- Lessons: 1, 32, 33 · WALK.

**G2-15 · F56 (a, b) + F57 (a) + A62 · a look at the grid, Back, and Approve all armed.**
- Size: B · Role: S · Setup: "Feb" picked, scrolled well down, Approve all armed.
- Action: (a) tap the dates, look at the grid, wait past idle, Back, and press the same spot at once; (b) on the grid move the bid it covers and move it back, then Back; double tap "Back ▴".
- EXPECTED: "Feb" and the place are kept; nothing outlined; the button is back to "Approve all n", and one tap approves nothing; nothing slides; nothing is decided under the press.
- SOURCE: D4062, D1420 (narrowed), plan §8 case 21.
- Lessons: 10, 20, 46 · WALK.

**G2-16 · F57 (b, c) + A57 · Back after a decision on the grid splits a run.**
- Size: B · Role: S · Setup: a waiting Mon–Wed run and another person's request.
- Action: enter the grid through the other request; decide Tue only; Back; then refuse Wed.
- EXPECTED: Tue is not listed; Mon and Wed show as two lines with today's figures; then only Mon.
- SOURCE: D4062; plan §7 (a split run's days as their own lines).
- Lessons: 1, 9, 25 · WALK.

**G2-17 · F57 (d) + A63 · Back after a new bid in the period.**
- Size: B · Role: S · Setup: "Feb" picked.
- Action: open Ranger's dates; with Auto-approve off add Blade on 3 Mar; Back. Repeat with two new bids, and with one joining a run.
- EXPECTED: "All", with his new waiting lines outlined and the first in view.
- SOURCE: D4092.
- Lessons: 5, 10, 25, 46 · WALK.

**G2-18 · F57 (f) + A64 · Back after a change of kind, half or words.**
- Size: B · Role: S (H for the other-actor case, [2TAB]).
- Action: LL→OL; whole day→AM; remarks only; a file only; Back after each.
- EXPECTED:
  - Kind or half: "All", the changed request outlined and in view.
  - Remarks only, file only: RECORD.
  - Another admin's change alone: the view is kept.
- SOURCE: D4094; plan §7 (someone else's arrival changes nothing).
- Lessons: 1, 32, 42, 43 · WALK.

**G2-19 · F57 (e) + A65 + F65 · Back after a Move.**
- Size: D, then P · Role: S · Setup: "Feb" picked.
- Action: Move a waiting bid to March, and in another run into JAN–DEC 27; Back. On the phone, try the Move bar under the slim bar.
- EXPECTED:
  - Same period: "All", the moved bid outlined.
  - Other period: "Feb" kept, the bid gone, a link "+1 in JAN - DEC 27 ›".
  - On the phone the slim bar covering the Move bar is the known open fault [LW-SLIMBAR-HIDES-MOVE]. RECORD it with a real tap and never force the press.
- SOURCE: D4092, D4094.
- Lessons: 5, 11, 15, 28 · WALK.

**G2-20 · F58 + A66 · Back after changes no ruling names.**
- Size: B · Role: S.
- Action, on the grid: (a) send a refused bid back to waiting; (b) put approved leave back to waiting; (c) place a bid and Undo it; (d) Undo an earlier decision; (e) a mixed trip — add Blade, move another bid out of the period, decide a third, undo a fourth — then again with the changed request deleted before Back.
- EXPECTED:
  - RECORD the filter and which lines are outlined. The code outlines any request of his that ends up newly waiting (a reading nobody listed); each is the reading's case, shown to him.
  - A decided or departed request is never shown as waiting (D4036).
- Lessons: 1, 32, 42, 46 · WALK.

**G2-21 · F59 + A67 + A68 · phone month chips.**
- Size: P · Role: S (R and H for the [2TAB] cases).
- Setup: chips "New · All · Aug · Sep", "All" picked, one request in Aug and one in Sep.
- Action: empty Aug by S's decision; by a note Undo then deciding again; by a decision on the grid; by an Undo that takes a bid back; [2TAB] by Ranger's withdrawal; [2TAB] by Hex's delete.
- EXPECTED:
  - Aug stays in place, dimmed, and Sep's box does not move (measured). A request coming back gives Aug its ordinary look.
  - Cleared by: pressing Sep or the lit "All"; a completed Pick dates; a period change; Balances and back; the automatic "All" on Back.
  - Kept by: Pick dates opened and cancelled; a look-only Back.
  - Tapping the dim chip: RECORD what the list says. A single-day completed range: RECORD.
  - **Going to another app page (Inputs) and back: RECORD — DESIGNERS DISAGREE.** Astra expects the chip gone. Fable records it as a reading nobody listed (the code clears only on another tab of the war). D4091's own words are "or he leaves Approvals".
- SOURCE: D4091, D4062, plan §7 (chips).
- Lessons: 1, 17, 27, 39, 42 · WALK. The withdrawal case is carried by e2e "D1444 (B) D4091 a phone month arrives with its first request and stays dim after withdrawal and cancelled dates". For Hex's delete no test was found: GAP if two tabs cannot show it.

**G2-22 · F60 + A69 + A70 + roll-call doubt 6 · the empty-period card, an empty filter, Also since.**
- Size: B · Roles: S (R first on the same tab, then S).
- Setup: JAN–DEC 26 empty; one request in 2025 and two in 2027.
- Action: open Approvals on 2026; follow each link and come back; in another world, decide 2026's last request; nothing waiting anywhere; a filter matching nothing; R withdraws one and files leave on Inputs, then S opens New, All and an empty date filter and follows each Also since date.
- EXPECTED:
  - "Nothing pending in JAN - DEC 26." at once, with one link per period each showing its own count; the tab's total is 3; a link switches period.
  - Nothing anywhere: today's line. A filter with no match: "Nothing here for these dates."
  - RECORD: whether the card holds a link of its own or relies on the header's links, beside the drawing.
  - RECORD: where the phone puts the links (SOURCE NOT FOUND in D4096).
  - RECORD: that Also since lines carry no decision buttons (SOURCE NOT FOUND in D1231; as on main today).
- SOURCE: D4096, plan §7 (the empty period).
- Lessons: 1, 9, 11, 12, 33 · WALK.

**G2-23 · F61 + A58 · Undo and Redo on Approvals across periods.**
- Size: B · Role: S.
- Action: approve a Feb request; switch to 2027; Undo; enter the grid through another waiting request; Redo there; Back.
- EXPECTED: Undo switches to Feb with the request outlined, in view, its figures as they are now; Redo leaves it decided and not listed, and the period stays switched; after Back nothing decided is listed.
- SOURCE: D4013 (narrowed by D4036), D4006, plan §7.
- Lessons: 10, 11, 46 · WALK.

**G2-24 · A59 + A60 · the older journeys (a middle day, repeated trips).**
- Size: B · Role: S.
- Action: approve a waiting Mon–Wed run; through another request open the grid and delete Tue only; again refusing Tue; Back; reopen. Then approve a request and delete it on the grid; refuse another and move it; Back; enter the grid again; Undo; Back.
- EXPECTED: Mon and Wed stay approved and Tue is gone or refused; nothing decided comes back to Approvals; the right approval or refusal is restored. RECORD a moved refusal.
- SOURCE: D4036, D4062, plan §9 step 2.
- Lessons: 1, 10, 25, 42, 46 · WALK.

**G2-25 · A61 · several lines brought back by one Undo.**
- Size: B · Role: S.
- Setup: a PM LL, another day's LL, an AM LL and a PM OL, approved together.
- Action: Back; Undo; Redo.
- EXPECTED: every request returns with the right times, kinds and figures; the first one is outlined and in view; Redo takes them off again.
- SOURCE: D4013 (narrowed by D4036), plan §5 (Undo lands on a restored waiting request first).
- Lessons: 1, 9, 25, 53 · WALK. Also m4list "round 14.6 both halves replaced together…".

**G2-26 · F63 + A55 · reduced motion, and 125%.**
- Size: D (a real window started at 125%, not emulated); B for reduced motion · Role: S.
- Action: decide lines mid-list and at the foot; then make changes from elsewhere (Undo, Redo).
- EXPECTED:
  - Only lines that moved slide (about 0.2 s).
  - With reduced motion: no slide, and the guard is still 0.6 s.
  - At 125%: the note is clear of the last line, the list keeps the wheel at both ends, and the page behind does not scroll.
  - Nothing slides on Back.
- SOURCE: plan §8.
- Lessons: 11, 22, 26, 31, 45 · WALK.

**G2-27 · F64 · the page hidden and shown again.**
- Size: P (WebKit) and D · Role: S.
- Setup: Approvals with a note up, Approve all armed and a dim chip.
- Action: go to Inputs; file leave for a man with a waiting bid (it replaces that bid, with today's notice); wait past idle; come back by the tab, by the bell and by Undo.
- EXPECTED: the list is true to the records on the first frame; Approve all disarmed; no stale note; the dim chip cleared.
- SOURCE: plan §7, D4091, D4062.
- Lessons: 10 · WALK.

**G2-28 · A46 + roll-call section e · a decision while Pick dates is open.**
- Size: B · Role: S · Setup: a long list, the calendar open, a decision button under it.
- Action: press outside on that button, hold more than 1 s, lift after the calendar closes; repeat on a still control, with a cancelled drag, and on the scrollbar.
- EXPECTED: a row that moved under the press is never decided; the next real press works.
- SOURCE: plan §7 (the Pick dates click-taker is kept), plan §8.
- Lessons: 4, 20, 35, 45, 52 · WALK.

**G2-29 · A71 · New marks and Undo.**
- Size: B · Roles: R, then S, one tab.
- Action: R places a bid after S's last visit; S places one himself; S opens New, decides R's request, Undo, visits the grid and comes back; leaves and reopens Approvals.
- EXPECTED: counts and filter agree after the Undo (D1152). RECORD that S's own placement is not counted as news (SOURCE NOT FOUND in D1231), and the first-visit and same-time cases.
- Lessons: 1, 10, 32, 46 · WALK.

**G2-30 · F62 + A84 · windows over a filtered Approvals.**
- Size: B · Role: S · Setup: filtered and scrolled, note up.
- Action:
  - Open the dates, a paperclip, the person window, My leave, the OIL tracker from the person window, the bell, settings, Events, bidding dates, the squadron and period controls; close each by every way it has.
  - With typed work in a form and the change in another period: top-bar Undo and Redo, then "Discard what you typed?" answered Keep editing and Discard. Double tap each answer, and press the Undo keys while the question stands.
- EXPECTED:
  - The right window in front; the note retired; the view kept on return. The OIL tracker closes back onto Approvals with its dots, dates and place.
  - Keep editing changes nothing; Discard switches period and shows the change.
  - A change already in view stays still.
- SOURCE: D1506, D4005, D4006, D672, plan §7.
- Lessons: 4, 5, 10, 12, 19, 55, 56, 57, 60, 62 · WALK.

**G2-31 · F56 (c) + A29 [2TAB] · Approve all changed by another admin.**
- Size: B · Roles: S; H.
- Action: S arms Approve all. H moves the bid it covers Tue→Wed (and back), changes its kind, its half, and adds then withdraws a request. S waits past 0.6 s and taps once.
- EXPECTED: one tap approves nothing; the button reads "Approve all n" again.
- SOURCE: D4062 (a cancelled Approve all starts again from the first tap), plan §7, plan §6 item 14.
- Lessons: 10, 42, 43, 51.
- WALK [2TAB]. If delivery fails: carried by m4list.test.tsx "Approve all forgets its first tap after another admin's %s" (arrival and withdrawal, move, move and return, kind, half) and e2e "D4062 20 Approve all twice only arms, an arrival and withdrawal disarm for good".

**G2-32 · A30 [2TAB] · what an armed Approve all covers.**
- Size: B · Roles: S; H.
- Action: S arms on a filtered list; H changes, one at a time: the remark, the till, the file, the person, the dates, the kind, the half, a request outside the filter. S presses after each.
- EXPECTED: dates, kind, half and person disarm it (plan §7: what it compares covers person, period, date, kind and half). The remark, till, file and the outside request: RECORD. A different request is never approved without a fresh first tap.
- SOURCE: plan §7, plan §6 item 14.
- Lessons: 1, 32, 42, 43.
- WALK [2TAB]. If delivery fails: m4list "Approve all forgets its first tap…" carries the ruled part; the remark, till and file cases are a GAP.

**G2-33 · A85 · layout and widths (Approvals and Balances).**
- Size: B; also the 360 and 402 phone widths, a narrow desktop, real 125% windows at neighbouring heights, and 1536 and 2560 zoomed out · Roles: S; R.
- Setup: every kind of row, a deep list, long names, files, several periods, every month.
- Action: flick to the foot and back; pinch at the top and mid-list; change the width without pressing; open windows; switch tabs; keyboard and wheel at both edges.
- EXPECTED: headings line up on every line; controls keep one height; pinned parts are not see-through; outlines visible; nothing spills; the page behind does not scroll.
- SOURCE: D672, D1494, D4062, plan §7–§8, the standing layout lessons.
- Lessons: 2, 5–11, 13–15, 17, 20–24, 26–28, 31, 34–41, 45–47, 52 · WALK.

**G2-34 · plain-user round (host)** — see the end of the list.

---

## G3 — the rule across doors and every other screen, Undo / Redo (Sonnet walker 3; own port and world) — 35

**G3-01 · F13 + A73 (Move) · Move, and dragging a bid.**
- Size: B (drag on desktop, the Move button on a phone) · Role: S.
- Action: (a) R's waiting Mon LL moved onto the refused Tue; (b) his approved Mon LL moved onto Tue; (c) his refused Mon bid moved onto a day holding another refused bid of his.
- EXPECTED:
  - (a) and (b) Tue shows only the moved leave; no note anywhere; bell "bid moved" / "moved"; one Undo puts both days back.
  - (c) The moved bid lands waiting and the other refusal goes.
  - "Changes": RECORD the move line beside the replacement line (plan §6 item 4 is a reading).
- SOURCE: D4097, D4069 (no note on a drag), plan §1 table, plan §3.
- Lessons: 2, 20, 25 · WALK.

**G3-02 · F14 + A23 · set hours on the Inputs page.**
- Size: B · Roles: R; S.
- Setup: a refused AM and a refused PM (separate); a refused whole day.
- Action: file on Inputs: a whole day; an AM; 10:00–14:00 over the refused AM and PM; 13:00–15:00 over the refused AM; a leave ending at 12:00.
- EXPECTED: the first three remove the refusals (both halves for 10:00–14:00); 13:00–15:00 leaves the refused AM; no notice and no "!" on the war; the save is not refused; one replacement line for the date.
- SOURCE: plan §1 rule 4; Seat B (no notice record); D4098.
- Lessons: 1, 16, 25, 37 · WALK.

**G3-03 · A24 · minute boundaries.**
- Size: B · Role: S · Setup: separate AM and PM refusals.
- Action: set-hour ranges ending at 12:00, 12:01 and 12:02, and starting at each.
- EXPECTED: RECORD the times accepted, which half was reached, and whether the preview and the saved result agree.
- SOURCE: none ruled, so RECORD.
- Lessons: 16, 32, 37 · WALK.

**G3-04 · F15 + A27 · saving an Inputs leave again.**
- Size: B · Roles: R; S.
- Setup: approved LL (AM) on Inputs beside a refused LL (PM).
- Action: (a) edit the remark only; (b) change the document only; (c) split one person's row; (d) widen to the whole day; (e) move the hours, same length.
- EXPECTED:
  - (d) The refused PM goes.
  - (a), (b), (c) and (e) RECORD, each the reading's case, shown to him. Side A: only hours newly covered remove a refusal, so the PM stays (plan §6 item 7). Side B: any save over those hours removes it.
- SOURCE: D4097 for (d); plan §6 item 7 (a reading) for the rest.
- Lessons: 1, 25, 32, 53 · WALK.

**G3-05 · F16 + A01 · group leave: date and membership changed in one save.**
- Size: B · Role: S.
- Setup: a group OL on Mon for Ranger and Cinch; both refused on Tue; Cinch also waiting on Tue PM.
- Action: in one save move the date to Tue and take Cinch out; Undo; Redo; reload.
- EXPECTED: only Ranger's refusal goes; Cinch's refused and waiting bids, words and file are untouched, with no notice; the save goes through; Undo restores both people and dates; Redo repeats.
- SOURCE: D4097, D4069 ("his"), plan §1 Seat B (per man and date).
- Lessons: 1, 25, 53 · WALK. Also m4group "the save replaces only the man still in the leave; Undo restores both; Redo repeats it".

**G3-06 · A02 · group swap and change of kind.**
- Size: B · Role: S.
- Setup: Mon OL for Ranger and Piston; three men refused on Tue.
- Action: change the date, remove Piston and add Blade in one save; repeat changing a shared Meeting to OL.
- EXPECTED: only the final two lose their refusals; the man taken out is untouched; the man added is reached.
- SOURCE: D4097, plan §1 Seat B.
- Lessons: 1, 25, 53 · WALK (m4group "move and swap in one save…", "retyping a Meeting to OL excludes the person removed in the same save").

**G3-07 · A03 · group conflict.**
- Size: B · Role: S.
- Setup: as G3-05, with the man taken out holding Tue LL, then ATT C, then a waiting bid; then the man staying holding the conflict.
- EXPECTED: the outgoing man's conflict neither blocks the save nor is changed by it; a real conflict on the man staying blocks the whole save and leaves both sides whole.
- SOURCE: plan §1 Seat B; the block as on main today (D1669: SOURCE NOT FOUND for the war).
- Lessons: 1, 16, 25, 53 · WALK (m4group "the staying man's LL still blocks both the trial and the save, leaving both stores whole").

**G3-08 · A28 · a medical split in two.**
- Size: B · Role: S.
- Setup: ATT C on Mon, ATT B on Wed, LL Tue–Thu, refusals where possible.
- Action: stretch the ATT C across the days, keeping Wed's status.
- EXPECTED: two ATT C stretches saved, ATT B kept, the leave cut as today; no refusal removed by the medical.
- SOURCE: plan rule 9 (D4097); the rest as on main today.
- Lessons: 1, 19, 25 · WALK (m4group "the medical sheet keeps the middle status, makes both pieces and cuts leave").

**G3-09 · F17 + F22 + F23 + A81 · a medical, a Delete posting, a locked week.**
- Size: B · Roles: R; S with Auto-approve on.
- Action:
  - (a) On F, R files ATT C (AM) on Inputs.
  - (b) Ranger posted out from Mon 9 Feb with the Delete outcome; S opens Tue (note), taps LL; then tries direct Approve, the ordinary Approvals and Approve all.
  - (c) The same with a locked week.
  - (d) The same with a posting to another squadron.
- EXPECTED:
  - (a) The refusal stays whole; Approve greyed with "ATT C holds 10 Feb, so the bid can't be approved"; Refuse and Delete stay.
  - (b) The LL lands waiting, the window says why, and the refusal goes at once; approving is refused after the Delete posting.
  - (c) RECORD, each side the reading's case (replaced at once, or refusal kept). D4090's wider reading is not checked with him.
  - (d) RECORD (D1541: other postings refuse nothing).
- SOURCE: D4097, D1544, D4090, D1545, D1541.
- Lessons: 1, 16, 23, 32, 48 · WALK.

**G3-10 · F25 + A21 · a member on a closed day, on the Inputs page.**
- Size: B · Role: R · Setup: the day closed; a waiting AM and a refused PM.
- Action: file (a) a whole-day OL; (b) AM only; (c) PM only; Undo and Redo after each.
- EXPECTED: (a) both go, with today's "replaces your LL bid" notice for the waiting one only; (b) the waiting AM goes and the refused PM stays; (c) the refused PM goes and the waiting AM stays; Undo restores; Redo repeats; never "could not be saved".
- SOURCE: D1166, D4097, plan §1 "What must NOT change" (the waiting bid's notice).
- Lessons: 1, 25, 53 · WALK.

**G3-11 · F26 + A22 · bidding closes after the step.**
- Size: B · Roles: R; S.
- Setup: on an open day R bids OL over F (in a second world, a waiting AM and refused PM replaced together); S closes the dates.
- Action: R presses Undo, then Redo.
- EXPECTED:
  - Undo: RECORD, each side the reading's case (plan §6 item 11). Side A: the OL goes and the refusal comes back with its remark. Side B: refused, under D1263's words "a bid of his".
  - Redo: never puts his live bid back on a closed day (D1263). RECORD its words.
- SOURCE: D1263; plan §5 "Also standing" (a reading).
- Lessons: 29, 32, 48 · WALK.

**G3-12 · F27 · clearing a refusal after bidding closes.**
- Size: B · Role: R · Setup: a closed day with a refused LL.
- Action: file LL on Inputs, then delete it.
- EXPECTED: the grid is empty; the bell still holds "refused"; "Changes" holds the refusal and the replacement.
- SOURCE: D4097 (he was told this with Q1), D4098.
- Lessons: 25 · WALK.

**G3-13 · F28 · another man's bid.**
- Size: B · Roles: S; then R.
- Setup: Piston and Ranger both refused on Tue.
- Action: S places leave for Ranger only; then R looks at Piston's Tue.
- EXPECTED: Piston's bid is untouched; R's view is read only, with no note and no leave buttons.
- SOURCE: D4069 ("his"), plan §4.
- Lessons: 25 · WALK.

**G3-14 · F29 + A26 · posted out, or moving squadron.**
- Size: B · Roles: S; H.
- Setup: Ranger refused LL on 20 Feb, posted out from 15 Feb (a) to another squadron, (b) to no squadron. Leave for 20 Feb on Inputs; also a leave across the move.
- EXPECTED: RECORD, each side the reading's case. Side A: the old war's refusal is not cleared on a day now another squadron's (plan §6 item 8). Side B: it is cleared. Then Undo restores.
- SOURCE: plan §1 Seat B, §6 item 8 (a reading).
- Lessons: 25, 32, 48 · WALK. Also multi-sqn-fixread17 "D4069 — leave on a day now belonging to 149 leaves the refusal in 142 intact".

**G3-15 · A11 · the same hours, approved by another squadron.**
- Size: B · Roles: S; H · Setup: a man moving between 142 and 149.
- EXPECTED: RECORD which war gained the leave and which lost a refusal. A real replacement is never described as "bid taken away" (D4098).
- Lessons: 1, 25, 32, 53 · WALK if reachable; else carried by changelines-lw "same hours become this war's leave via %s after approval elsewhere" and m4sec "leave approved on another squadron's war cannot remove this war's refused PM".

**G3-16 · A25 · overnight across New Year.**
- Size: B · Roles: R; S.
- Setup: refusals on both halves of 31 Dec and 1 Jan, with a period for each year.
- Action: file an overnight leave reaching only the evening and the next morning; Undo from the other period.
- EXPECTED: only 31 Dec PM and 1 Jan AM go; both years restore.
- SOURCE: plan rule 4; Seat B (overnight tails included).
- Lessons: 1, 11, 25, 29.
- WALK if the Inputs window can type an overnight leave. Else NOT WALKED, carried by m4sec "an overnight filing reaches only the real tail on the next date", inputgate "D4069 overnight — take the PM and the real tail on the next date" and m4decide "D4069 — %s from Dec 31 reaches the refused Jan 1 in the next period".

**G3-17 · F31 + A83 (Changes) · the change history ("Changes").**
- Size: B · Role: S reading.
- Setup: after G1-01 (one day), a 3-day range, G3-02 (Inputs), G3-01 (Move), G1-19a (Auto-approve), and a whole day over two refused halves; then rename the person who acted.
- EXPECTED:
  - One replacement line a day (three for the range), never "deleted", "kind changed" or "bid taken away", never struck.
  - RECORD the door's own line beside it (plan §6 item 4).
  - The name as it was at the time after the rename (D1589).
  - **Half days: RECORD, each side the reading's case.** Plan §3's reviewed words print the code with its star (`*LL / OL* 10 Feb`); D1525 says "LL (AM)" wherever the war writes a half in words.
- SOURCE: D4098, plan §3, D1525, D1589.
- Lessons: 25, 33 · WALK.

**G3-18 · F32 + A83 (person window) · the person window and My leave.**
- Size: B · Roles: R; S.
- EXPECTED: after a replacement, only the new leave in its state, with no crossed-out or "Replaced" entry; after Undo, the refused entry as before.
- SOURCE: D4098.
- Lessons: 9 · WALK.

**G3-19 · F33 + A83 (bell) + roll-call doubt 13 · his bell.**
- Size: B · Role: R.
- Setup: his "refused" line (a) unread, (b) read.
- Action: replace the bid by each door (bid, Move, Inputs, Auto-approve); Undo; Redo; tap the old line.
- EXPECTED:
  - The "refused" line stays through everything, and no line is sent for the removal.
  - Each door's own lines are as plan §3.
  - Tapping the line opens the grid on the day, which now shows the new leave.
  - RECORD Astra's "an unread reversed notice goes, a read one says taken back" (SOURCE NOT FOUND).
- SOURCE: D4069, D4098, plan §1 rule 13, plan §3.
- Lessons: 3, 23, 46 · WALK.

**G3-20 · F34 + A82 · Balances, manning, counts, every leave kind.**
- Size: B · Roles: S; R.
- Setup and action: before and after a replacement by a bid and by Auto-approve; each of the 8 leave kinds once, OIL taken included; a half day.
- EXPECTED:
  - Pending and War bal move by the new leave only (a refusal never counted), and .5 is kept.
  - The Approvals tab goes up by one for a waiting bid and never shows the refused one.
  - A bid spending OIL replaces too: the walk shows it (Fable: tell him).
  - Manning: RECORD (SOURCE NOT FOUND: D1364 is the manning bubble's wording, marked not built). Check the day line and the Manning rows agree with the grid (two surfaces).
- SOURCE: D1153, D1246, D1152, D4097.
- Lessons: 1, 9, 25, 37, 53 · WALK.

**G3-21 · F35 · Inputs list, Inputs calendar, the schedule's Unavailable.**
- Size: B · Role: S · Setup: after Auto-approve and Inputs replacements.
- EXPECTED: shown as any approved leave, with nothing of the refused bid; waiting bids never on the schedule.
- SOURCE: two surfaces must agree; plan §1.
- Lessons: 25 · WALK.

**G3-22 · F36 + roll-call doubts 3, 4 · the day's list.**
- Size: B · Roles: R; S.
- Setup: a day with a refused LL (AM) and an OIL award; then R bids PM; then AM. Separately, S on a day with a refused bid and a waiting half.
- EXPECTED:
  - The list's lines as today (no leave box at the start, READING D4114, open): picture them beside the bid window's line for him.
  - After the AM bid the refused line is gone.
  - RECORD (doubt 3): tapping a day with a refused bid and any other record opens the day's list, with no leave buttons and no note.
  - RECORD (doubt 4): S can edit the refused bid's remark and files in the day's list while the bid window shows them read only.
  - Both are the reading's case, shown to him.
- SOURCE: READING D4114 (open), READING D4115 (open), D4061 reading 9.
- Lessons: 23, 32 · WALK.

**G3-23 · F42 · one man's ordinary Undo.**
- Size: B · Roles: R; S for R.
- Action: bid over F; Undo; Redo — with the day in view, scrolled a month away, and in another period.
- EXPECTED: one step each way; the screen stays still when the change is in view and moves when it is not; "Undid…" never covers the row; the refused bid comes back with its file.
- SOURCE: D4097, plan rule 12, D672.
- Lessons: 5 · WALK.

**G3-24 · F43 · Undo from the Inputs page.**
- Size: D and P · Role: R.
- Action: file leave on Inputs over F; stay on Inputs; Undo.
- EXPECTED: the leave goes and the refusal is back on the war. RECORD where the screen goes (SOURCE NOT FOUND: D3318).
- SOURCE: D4097.
- Lessons: 12 · WALK.

**G3-25 · F44 · one admin, in order.**
- Size: B · Role: S.
- Action: delete R's refused LL; file OL for R on Inputs; Undo; Undo.
- EXPECTED: the first takes the OL, the second restores the refusal, with no refusal words.
- SOURCE: plan §5 (an ordinary replacement is untouched).
- WALK.

**G3-26 · F45 + A20 · Redo of a Move onto a Delete posting's day.**
- Size: B · Roles: S; H.
- Setup: Ranger, Delete posting from 9 Feb; approved LL on Fri 6 Feb; refused LL on Tue 10.
- Action: move the approved LL onto Tue; Undo; Redo. The check beside it: approve a waiting bid before the posting, add the posting, Undo / Redo the approval; also an AM approved while the PM is sent back.
- EXPECTED: the Move passes and removes the refusal; Undo restores both; Redo passes; the approval's Redo is refused as today; the AM-for-PM exchange is not treated as a Move.
- SOURCE: D1545, plan §5 "Also standing".
- Lessons: 1, 32, 43, 48 · WALK. Also deleteposting-restore "D1545 D4069 — Redo carries approved leave over a refusal after the Delete posting is set" and "D4069 — a refused AM really approved in exchange for a PM is no Move".

**G3-27 · F37 + A12 [2TAB] · Undo of deleting a refusal, after an Inputs filing.**
- Size: B · Roles: H; R.
- Action: H deletes R's refused LL on Tue; R files OL on Inputs; H presses Undo, and again (with an earlier step of H's waiting).
- EXPECTED:
  - Refused. A line naming Ranger, the date, and that it can't be undone (plan §5: "Ranger added leave for Tue 10 Feb after your action — it can't be undone now." — RECORD the exact words).
  - The OL stays alone.
  - The second press passes over to H's earlier step (plan §5, the builder's decision, told to him).
  - R's bell and "Changes" keep the refusal.
- SOURCE: D4093, plan §5.
- Lessons: 1, 32, 49, 62.
- [2TAB]. If delivery fails: movestandard.test.ts "a b l m n — deletion under later leave (%s)".

**G3-28 · F38 + A13 + A17 [2TAB] · who the refusal line names.**
- Size: B · Roles: H; S; R.
- Action: H deletes F; then:
  - (b) R places OL (a waiting bid), H presses Undo; again after S approves it.
  - (j) S moves R's waiting Mon bid onto Tue.
  - (k) S moves approved leave onto Tue.
  - (m) R files, then S edits only the remark.
- EXPECTED: the newer leave stays alone in every case. Names: RECORD, each the reading's case (plan §6 item 12: the person who brought the leave there — Saber for (j) and (k), Ranger for (m) and for (b) even after the approval).
- SOURCE: D4093, plan §5 "Who the line names".
- Lessons: 32, 33, 42, 43.
- [2TAB]. If delivery fails: movestandard "j k — names the mover of Monday's leave, not the placer", "a b l m n…", "keeps the filer ahead of a later approval…".

**G3-29 · F39 + A14 [2TAB] · the mirror.**
- Roles: S; R; H.
- Action: S deletes R's approved OL on Inputs (or moves it off Tue); R bids LL; H refuses it; S presses Undo.
- EXPECTED: RECORD, each side the reading's case. Side A (built): refused with "Hex refused a bid for Tue 10 Feb after your action — it can't be undone now.", and the refused LL stays alone. Side B: the OL comes back and clears Hex's refusal. Never both answers on the same hours.
- SOURCE: plan §5 way 2, §6 item 2 (a reading).
- Lessons: 1, 32, 62.
- [2TAB]. If delivery fails: movestandard "e f h — putting approved OL back over a refusal (%s)".

**G3-30 · F40 + A16 [2TAB] · an approval since.**
- Roles: H; S; R.
- Action: H sends a refused LL back to waiting (or H deletes, R bids); S approves; H presses Undo; then Redo; then with Auto-approve of LL and of OL.
- EXPECTED: "Saber approved the bid for Tue 10 Feb after your action — it can't be undone now." (RECORD exact words). RECORD the wording when the kind differs.
- SOURCE: plan §5 (fix D1).
- Lessons: 32, 33.
- [2TAB]. If delivery fails: movestandard "%s names the admin who approved the already pending bid", "Auto-approve of %s calls only the same kind an approval of the pending LL".

**G3-31 · F41 + A19 [2TAB] · separate halves, and a two-day step.**
- Roles: S; H.
- Action: S deletes an approved AM; H refuses a PM bid since; S presses Undo. Then a two-day removal where only the second day clashes.
- EXPECTED: the halves case passes and both stand; the two-day step is refused whole, with no part restored.
- SOURCE: D4069, plan §5 ("refused whole").
- Lessons: 1, 25, 32.
- [2TAB]. If delivery fails: movestandard "i — restoring the approved morning leaves a later refused afternoon alone".

**G3-32 · A15 [2TAB] · Redo the other way round, and one man's own reach.**
- Roles: R; S.
- Action: R files OL, then undoes it; S places and refuses an LL on the same hours; R presses Redo. Also: R deletes his OL, bids LL, S refuses it, R presses Undo twice.
- EXPECTED: no step leaves both answers on the same hours. RECORD both refusal sentences and whether the second step is still offered (plan §5 "reachable by one man", a reading).
- SOURCE: plan §5.
- Lessons: 32, 42, 49.
- [2TAB]. If delivery fails: movestandard "g — his own bid was refused, then his earlier deletion cannot be undone either", "e f h … (redo)".

**G3-33 · A18 [2TAB] · the same person's later change, on two devices.**
- Role: S.
- EXPECTED: RECORD that the refusal reads "You changed this somewhere else after this action…" and that a retry works once the change in the way is removed.
- SOURCE: fix D1, a builder's decision, so RECORD.
- Lessons: 32, 42, 62.
- [2TAB]. If delivery fails: movestandard "retries Redo after he clears his own later refusal", "retries Undo after he removes his own later filing on another device".

**G3-34 · host (roll-call MISSING 1) [2TAB] · a tab opened before the replacement writes after it.**
- Size: B · Roles: S in tab 1; S (or H) in tab 2.
- Setup: tab 2 opened on the day before tab 1's replacement.
- Action: tab 1 places leave over F (the refusal goes); tab 2 then edits the refused bid's words, refuses or approves on that day; reload both.
- EXPECTED: RECORD what is stored after both, read from the saved records and after reload. The replaced refusal must not come back, and tab 1's leave must not be lost (the old "stale tab brings back a deleted record" fault).
- SOURCE: none ruled, so RECORD. The order's storage-writer rule requires the step.
- Lessons: 42, 50, 53.
- GAP — no test of this shape found by name.

**G3-35 · plain-user round (host)** — see the end of the list.

---

## G4 — Astra walker, its own brief and world (the saved-data, permissions and Undo-across-people subset) — 31

Astra walks these beside Sonnet's walk. Sonnet's walk signs off.
- From G1: G1-10, G1-11, G1-15, G1-17, G1-27, G1-29, G1-30, G1-34.
- From G2: G2-31, G2-32.
- From G3: G3-04, G3-05, G3-06, G3-07, G3-09, G3-10, G3-11, G3-12, G3-14, G3-15, G3-16, G3-26, G3-27, G3-28, G3-29, G3-30, G3-31, G3-32, G3-33, G3-34.
- Plus **G4-01 · A86 · the whole ordinary journey and who may do what** (it is also G4's plain-user round):
  - Size: B · Roles: all.
  - Setup: a fresh world with open, closed and expired bidding dates, a clash, a posted-out man and two periods.
  - Action: R bids, withdraws, replaces, opens files and files on Inputs; S decides, changes a decision on the grid and restores it. The same actions tried in member view, a View-only grant to another squadron, Plan, a waiting applicant and signed out. Cross midnight with a form open and with it closed. Follow the results to the schedule and the bell.
  - EXPECTED: only the person allowed completes each action; no war writes in member view or for a waiting or signed-out person; no old action survives sign-out (D148); a posting's reversal stays in its own control.
  - SOURCE: D785, D148, D1166, D2239, D350.
  - Lessons: 1, 3, 10, 12, 14, 23, 25, 29, 33, 48, 50, 58–62 · WALK.

## The plain-user round, one in each group (§7.0a; neither designer wrote one per group)

- **G1-38 · B · R, then S.**
  - R: opens a refused day, reads the note, bids OL, opens the day again, Undo, Redo. Opens a waiting day, types a remark, closes by ✕, Escape and a tap outside. Opens a paperclip's file and closes the viewer each way; the window behind must stay.
  - S: drags a block, places, Undo.
  - Then look at Approvals, My leave, the person window, the bell, "Changes", the Inputs page, the schedule and another period.
  - EXPECTED: each control opens and closes only its own layer; every surface tells the same story (two surfaces must agree).
  - Lessons: 3, 12, 19, 25.
- **G2-34 · B · S.**
  - Open Approvals from the tab and from the clash note's "Decide it in Approvals ›". Decide, Undo, filter months.
  - Pick dates: open and cancel, open and complete, close by Escape and a tap outside.
  - A request's dates → grid → Back ▴, and the slim bar's ✕. A paperclip opened and closed. The person window opened and closed.
  - Then look at the grid, the member's bell, "Changes", My leave, Balances, the person window and another period.
  - EXPECTED: as G1-38.
- **G3-35 · B · R, then S.**
  - R files leave in the Inputs window: open, type, attach, Save; reopen, edit, Cancel; close by ✕, Escape and a tap outside; "Discard what you typed?" answered both ways. He sees it on the Inputs calendar and the war.
  - S opens the person window, the bell, "Changes", Balances and the schedule's Unavailable for that day. Undo and Redo from the top bar on each page. S signs out; R signs in.
  - EXPECTED: as G1-38.

## Carried by tests only (no control in the app reaches them)

- **TC-1 · A45 · a decision rolled back at the save:** m4list.test.tsx "18 a command rolled back leaves no note and no bell line (guard)".
- **TC-2 · roll-call doubt 9 · a newer refusal over an older refused bid:** the removal is held by oil-award-add.test.ts "a newer refusal removes the older one whole, even when the request keeps its id". What "Changes" and the person window then say is question a27.
- **TC-3 · approved leave put back to waiting or refused over a refused bid:** m4decide.test.ts "putting approved leave back as %s replaces the refused request". The two cannot stand together once the rule is live.
- **TC-4 · a single command changing leave and a medical, a forged closed-day command, an unused picked file:** m4sec.test.ts "D4069 — the final hours of a medical changed in this command protect only its new half", "removing a refused bid with leave cannot also add a live bid on a closed day"; round3.test.tsx "guard — pick, remove, ✕ stores nothing". Astra's "a nested refusal's message colour": no test located — GAP.

---

## (a) Questions for him (merged; each one line, with both designers' ids)

1. **D4115, open:** is the refused bid's remark read only from the bid window, or editable beside the new bid's? And what does ✕ after typing do (plan §6 item 15 says "saved onto the refused bid")? — F02, F04 / A04, A75, Astra E1 (G1-10, G1-11).
2. **The drag window:** D1339 / D1341 (typed words apply to every day dragged, whatever is pressed) against D4115. — F02 / A04, Astra's register `SelectSheet.tsx:244` (G1-10).
3. **The day's list:** it lets an admin edit a refused bid's remark and files while the bid window makes them read only — two answers to one question. — roll-call doubt 4 / Astra E1; Fable F36 (G3-22).
4. **D4114, open:** should the day's list lines also start with the leave's box? — F36 / Astra's register for D4114 (G3-22).
5. **D4090 wider:** does every reason a bid lands waiting (a locked week, …) still replace the refusal? — F23 / A81, Astra C (G3-09c).
6. **D4093 the other way round:** is an Undo or Redo that would put leave back over a newer refusal refused? — F39 / A14, A15 (G3-29, G3-32).
7. **Who the Undo refusal names:** the mover or the first placer; the filer or a later approver; never a remark-only editor. — F38 / A13, A16, A17 (G3-28, G3-30).
8. **The refusal is said once, then that step is passed over;** his own later change can be retried. — Fable's readings on D4093 / A18, Astra D "Refused once" (G3-27, G3-33).
9. **Back outlines any request of his that ends up newly waiting** (a refusal sent back, approved leave put back, an Undo on the grid). — F58 / A66, Astra E6 (G2-20).
10. **A bid that spends OIL also replaces a refused bid.** Tell him. Astra reads it as supported. — Fable's new reading / Astra D "Leave" (G3-20).
11. **Leave approved in another squadron's war,** a day now another squadron's, and a day with no squadron (plan §6 item 8). — F29 / A11, A26, Astra E10 (G3-14, G3-15).
12. **"Changes" for a half day:** the code with its star (plan §3's reviewed words) or "LL (AM)" (D1525). — F31 (Fable only) (G3-17).
13. **The note on an admin's OWN row** reads "Placing leave replaces Saber's refused LL". — F73 (Fable only) (G1-22).
14. **No note on the Inputs page's leave window** (plan §6 item 5). — F74 / roll-call doubt 12 (G1-23).
15. **A day with a refused bid plus any other record** opens the day's list: no leave buttons, no note, so the bid window's path cannot replace it. — roll-call doubt 3 / Astra's state table, A80 (G3-22).
16. **Saving an Inputs leave again with only its remark changed** keeps the refusal (only newly covered hours count; plan §6 item 7). — F15 / A27 (G3-04).
17. **His own Undo brings back a refused bid after bidding has closed** (plan §6 item 11, beside D1263). — F26 / A22 (G3-11).
18. **"Changes":** the door's own line stays and the replacement line is added (plan §6 item 4). — F31 / A83 (G3-17, G3-01).
19. **What is armed by Approve all** when only a remark, till or file changes. — A30, Astra E5 (Astra only) (G2-32).
20. **Approve all with one line:** the person's words or a count? — A44, Astra E9 (Astra only) (G2-14).
21. **Minutes around noon** (12:00, 12:01, 12:02). — A24, Astra E11 (Astra only) (G3-03).
22. **Words typed before picking a range:** whose draft are they? — A09, Astra E4 (Astra only) (G1-16).
23. **The drag window:** one man with two refused halves, or two identical refusals with a gap between. — A79, Astra E2, E3; F70 in part (G1-09).
24. **Sign-in:** an unknown name, a wrong password and a waiting applicant clearing the warning; the name edited while the press is held; an old kept name. — A38, A41, Astra E12, E13 (Astra only) (G1-34, G1-36).
25. **Names after a rename** in the bid window's Placed line (it reads today's names). — A83, Astra E14 (Astra only) (G3-17).
26. **An approved half sent back while the other half waits or is refused.** — Astra E15; A19, A80 (Astra only).
27. **What "Changes" says for a newer refusal over an older one,** and its struck line in the person window (plan §6 item 6). — roll-call doubt 9 (host) (TC-2).
28. **The whole-leave window's Placed line** is the tapped day's while the note names all the days. — roll-call doubt 10 (host) (G1-05).
29. **The empty-period card has no link inside it;** the plan says "beside the link". — roll-call doubt 6 (host) (G2-22).
30. **Astra only, outside this round's change (from the unrecorded readings):** `sync.ts:1731` (the bell for bidding closed: the 14-day limit), `sync.ts:2741` (ALL AVAIL with named people), `sync.ts:5058` (Also since lists only withdrawals and Inputs leave), `BidPicker.tsx:1205` (Post in's words), `SelectSheet.tsx:136` (the worst person-day's manning), `SelectSheet.tsx:559` (no per-button balances with several people), `perms.ts:2398` (account-like fields against Quals), `perms.ts:3023` (re-linking another squadron's grant). Astra rules `ApprovalsPage.tsx:693` already settled by D1440 and D1445.

**Checks, not questions:**
- G2-21: the dim chip after another app page and back. D4091's words say "gone"; the designers disagree on what the code does.
- G2-05: where focus lands with no line left. If it is "Approve all", that is a fault against plan §8.

## (b) Roll-call rows the designers say the sheet lacks (merged)

"Draft has it: row N" means the host's draft already carries it.

**Objects and writers:**
- A bid that spends OIL also replaces (F ★, A eight kinds). MISSING in the draft.
- The picked-but-unplaced file in the draft store (F ★, A draft files) — draft §2f (in part).
- Draft remarks and the till choice (A) — MISSING.
- Group leave: dates and membership in one save; change of kind; one person split out (A) — draft row 13 (in part).
- Leave whose approving squadron changes; a posted-out man with no squadron (A) — draft row 12 (in part).
- Set hours, overnight, a medical split in two (A) — MISSING as rows.
- A waiting bid replaced by Inputs, with today's notice kept (A) — MISSING.
- A refused bid; two refused halves; a waiting bid; an acknowledged request; approved leave (A) — the draft's "THE THING" (in part).
- Medical, course, OD, Other and Attach, and each kind of OIL award, filed from a refused day with a picked file (F ★, A) — draft door table (in part).
- Move from the one-day window, a joined leave, the day's list, a picked block, and the grid's direct drag (A) — draft row 1 and door table.
- Auto-approve: wholly, partly, landing waiting (A) — draft door table.
- Approving a refusal directly in every window; sending a decision back; Delete against withdrawal (A) — draft door table (in part).
- Undo and Redo, and Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z with a window open (F ★, A) — draft row 17 (no keys).
- Sign-out with a window open (F ★, A) — draft §2h (closeOnSignOut).
- A trial, refused or abandoned save (A) — MISSING.

**Surfaces:**
- The manning bubble, the day line and the Manning rows (F ★, A) — draft row 20.
- The Approvals tab's count across periods (F ★, A) — MISSING.
- The viewer opened from the quiet line's paperclip (F ★, A) — draft row 21.
- The dots on Pick a range's calendar (F ★ D3039, A small calendars) — MISSING.
- The clash note (F ★, A clash list) — draft §2c (as an opener only).
- The sign-in card and the "Not saved" band (F ★, A) — draft §3.
- A grid day holding several things (A) — draft row 1 (the "+1" mark).
- A member's approved-leave remarks window; the closed-day window; the war window of an entry filed on Inputs; posting windows; the award window (A) — draft row 18 (closed day only); the rest MISSING.
- Each Approvals line's columns; the header and filters; Also since; the three empty states; the links to other periods; the red reasons (F ★ view state, A) — draft rows 6 and 22 (in part).
- The OIL tracker, OIL Earn, the Answer OIL bar (A) — draft rows 6 and 17 (OIL Earn as doubt 5).
- Names in old records after a rename (A) — MISSING.
- The medical view and its clash question; the schedule's other availability readers (crew availability, ALL AVAIL, free crew) (A) — draft row 15 (Unavailable only).
- Undo pressed on other pages (A) — draft row 17 (in part).

**Roles:**
- An admin on his own row (F ★, A) — MISSING.
- A second admin; an admin in member view; an admin with Plan of another squadron; View only or no access to it; the master admin; posted, archived, SANS, incoming and held postings; a waiting applicant, a guest, signed out (A) — MISSING.

**Overlays:**
- The dimmed chip, the note, an armed Approve all, the outline, the red reason as view state (F ★) — draft §2a, §2e.
- Pick dates' calendar; a file over a window; the person window, My leave and the OIL tracker over Approvals; settings, periods, bidding dates and Events windows; the bell, page menu, squadron picker and role switch; "Discard what you typed?"; passing notes and save bands; Logout and the Tracker's own question (A) — draft §2a (in part).

## (c) Lessons table (§7.11; the checklist one-lines 1–33 and 23b, and §7.11 itself runs to 62)

| Lesson | Combined rows, or why it cannot apply |
|---|---|
| 1 states × readings | G1-01, G1-05, G1-09, G2-12, G2-21, G2-22, G3-04–G3-07, G3-10, G3-20 (and Astra's state table) |
| 2 ordinary-speed gestures | G2-02, G3-01, G1-10, G2-33 |
| 3 what tells him | G1-05, G1-10, G2-01, G3-19, the plain-user rounds |
| 4 the page behind a window | G1-10, G1-16, G1-24, G2-28, G2-30 |
| 5 moved into sight against what can cover it | G2-06, G2-07, G2-08, G2-12, G2-17, G2-19, G3-23 |
| 6 handed to the phone | G1-08, G1-25, G2-33 (the iPhone look owed) |
| 7 steering against the phone's motion | Cannot apply: nothing here steers against the phone's own scrolling; the slide is a 0.2 s animation (both designers). G2-26 and G2-33 RECORD any conflict. |
| 8 approved drawing | G1-02, G1-04–G1-09 |
| 9 lists measured | G1-03, G1-09, G2-01, G2-13, G2-16, G2-25, G3-18, G3-20, G2-33 |
| 10 hidden and shown | G2-07, G2-15–G2-20, G2-23, G2-24, G2-27, G2-29, G2-30 |
| 11 how much fits | G2-26, G2-33 (1536 and 2560), G2-19, G2-22, G2-23, G3-16 (the year's ends) |
| 12 every page a window opens from | G1-12, G1-18, G1-24, G2-30, G3-19, G3-24, the plain-user rounds |
| 13 a pinch part-way | G1-08 (the window's own scroll), G2-33 (mid-list); the grid's pinch is untouched |
| 14 typing boxes found by search | G1-25 (search first), G1-04, G1-05, G1-13, G1-27, G1-29, G1-36, G2-05 |
| 15 bars over scrolling areas | G2-01, G2-06, G2-12, G2-19, G2-26, G2-33 |
| 16 after a refusal, tap away and afresh | G1-07, G1-21, G2-07, G3-02, G3-03, G3-07, G3-09 |
| 17 show, hide, resize | G1-02, G1-07, G2-07, G2-21, G2-33 |
| 18 print or download | Cannot apply: nothing printed or downloaded is changed. Where the viewer offers a download, G1-04 and G1-12 open the file (Astra). |
| 19 windows closed each way | G1-04, G1-11, G1-12, G1-17, G1-24, G1-27, G1-35, G1-37, G2-12, G2-30, the plain-user rounds |
| 20 a gesture every way a hand makes it | G1-07, G2-02–G2-09, G2-15, G2-26, G2-28, G3-01 |
| 21 test touch is not his phone | G1-08, G2-02, G2-06, G2-33 (the sheet names the iPhone look) |
| 22 what is drawn | G1-01, G1-02, G2-02, G2-12, G2-26, every picture |
| 23 what the ruling says a tap opens | G1-18, G1-19, G3-09, G3-19, G3-22 (an ordinary day beside a day with several entries) |
| 23b side-by-side boxes | G1-02, G1-03, G1-09, G2-33 |
| 24 the top bar, flicked to the foot | G2-01 (phone, flicked to the foot and back), G2-06, G2-33 |
| 25 made in every place | G1-01, G1-05, G1-10, G1-12, G1-18, G3-01–G3-07, G3-10, G3-12, G3-13, G3-17, G3-20, G3-21 |
| 26 what was under the fingers stays | G1-02, G1-07, G1-08, G2-19, G2-26, G2-33 |
| 27 neighbours measured | G1-02, G1-05, G1-06, G1-07, G1-13, G2-01, G2-02, G2-07, G2-12, G2-21, G2-33 |
| 28 phone: proved on screen before pressing | every phone row (no script scrolls first); G1-02, G1-06, G2-19, G2-30 |
| 29 midnight | G1-26, G3-11, G3-16, G4-01 |
| 30 phone tap pictured within 100 ms | G1-01, G2-02, every phone row |
| 31 a page scrolling inside itself at 125% | G2-06, G2-26, G2-33 |
| 32 ruled words and open readings | G1-09, G1-10, G1-11, G1-14, G1-16, G1-23, G1-34, G1-36, G2-14, G2-18, G2-20, G2-21, G2-32, G3-03, G3-04, G3-09, G3-11, G3-14, G3-15, G3-22, G3-27–G3-34 |
| 33 words read as their reader | G1-03, G1-22, G2-01, G2-13, G2-14, G2-22, G3-17, G3-28, G1-29, G1-33 |
| 34 a pinned part with real keys and mouse | G2-05, G2-33 |
| 35 what scrolls with focus placed naturally | G2-05, G2-28, G2-33 |
| 36 a pointer, then a real key | G2-05, G2-09, G2-33 |
| 37 measures beside his exact words | G1-01, G1-02, G1-07, G2-04, G3-02, G3-03, G3-20, G2-33 |
| 38 boxes inside a pinned part | G2-33 |
| 39 scroll anchoring under a filter | G2-21, G2-22, G2-29, G2-33 |
| 40 a width change with no press | G2-33 |
| 41 focus rings at the scroll edges | G2-05, G2-33 |
| 42 changed, then put back | G1-14, G1-15, G2-07, G2-09, G2-10, G2-18, G2-20, G2-21, G2-24, G2-31, G2-32, G3-28, G3-32, G3-33, G3-34 |
| 43 every stored part of a protected thing | G2-18, G2-31, G2-32, G3-26, G3-28, G1-36 |
| 44 old tests holding the old behaviour | G1-01–G1-09, G1-18, G2-16, G2-23–G2-25 (the host checks the saved-record halves of plan §9's tests to delete and rewrite moved first) |
| 45 a press that moves nothing | G2-03, G2-09, G2-26, G2-28, G2-33 |
| 46 coming back inside an outline's life | G2-10, G2-15, G2-17, G2-20, G2-23, G2-24, G2-29, G3-19 |
| 47 visible against layout height | G1-07, G1-08, G2-33 |
| 48 the day after each posting | G3-09, G3-11, G3-14, G3-26, G4-01 |
| 49 late starts and overlong timers | G2-03, G2-04, G2-08, G2-09, G3-27, G3-32, G1-29, G1-32, G1-33, G1-35 |
| 50 a world never saved | G1-31, G3-34, G4-01 |
| 51 separate messages, presses in a row | G2-03, G2-08, G2-09, G2-10, G2-31, G1-29, G1-32, G1-35, G1-36 |
| 52 no movement possible, and the scrollbar | G2-28, G2-33 |
| 53 the saved record read before and after | G1-01 (stored read after reload), G2-25, G3-04–G3-07, G3-10, G3-15, G3-20, G3-34 |
| 54 a time-bounded look | G1-29, G1-31–G1-35, G2-04, G2-09, G2-33 |
| 55 double answers and the Undo keys on a question | G1-11, G1-27, G1-37, G2-30 |
| 56 keys reaching a control behind a pop-up | G1-37, G2-30 |
| 57 the same and another row with typed work | G1-10, G1-15, G2-30 |
| 58 the right taken away while a press waits | G4-01, G2-30. If two tabs cannot show it: no specific test was named by either designer — GAP. |
| 59 every route that risks a form | G1-27, G1-37, G2-30, G4-01 |
| 60 state left over after an unexpected exit | G1-14, G1-15, G1-16, G1-17, G1-27, G1-28, G1-33, G2-30, G4-01 |
| 61 the same protection at every door | G1-18, G2-11, G3-01, G3-09, G2-30, G4-01 |
| 62 a waiting press still means its first subject | G1-15, G2-09, G3-27, G3-29, G3-33, G1-37, G2-30 |

Walk: not run (combining only). Rulings: none made. Files changed: none.