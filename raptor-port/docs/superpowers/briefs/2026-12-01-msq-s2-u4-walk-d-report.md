Model: Opus 5.5 (claude-opus-5-5)

# Walker D: U4 walk report (desktop, port 4746)

**Set-up.** Chromium was started at 125% scaling (`--force-device-scale-factor=1.25`, `deviceScaleFactor 1.25`) on a 1536×864 window. It served the frozen build in `dist` (bundle `index-C6syM5J8.js`, from `cce35111a`). The real clock ran throughout.
- I built my own base world through the app's own controls, following `u4-world` and `u4-stage`, into `raptor-port/.tmp/n226-d/`:
  - `world.json`: the base world.
  - `wait.json`: plus the two requests, Nova and Blaze.
  - `arch.json`: plus Merlin archived.
  - `both.json`: plus both.
- Each scenario ran in a fresh browser context loaded from one of these. I never used `?fresh=1`, never used devtools writes, and never changed the clock.
- I did not take the checks lock, commit, build, or touch another walker's folder. My server on 4746 is stopped (by its port).
- Console errors, page errors and 4xx responses were watched in every context: **none occurred in any run.**
- Pictures: `raptor-port/docs/img/handpass/2026-12-01-msq-s2-u4/d/`. Run logs and verdict files: `raptor-port/.tmp/n226-d/` (`rows-*.json`, `s*.out`).

## Results by scenario

**PU-D: PASS** (all 11 steps and the "throughout" checks).
- Top to bottom: top row / Waiting / "Nobody is waiting for access." / rule / "People · 10" / column heads / 11 rows A–Z / rule / "▸ 142 · 61 people", "▸ 150 · 1 person". No Archived line.
- The People heading is a plain heading element. Pressing it, including where an arrow would stand, changes nothing.
- Folds open and close. Filter closes by its button, by a press outside, and by Escape, and focus returns to Filter.
- Pilots → "Filter · 1" lit and "Showing 6 of 11 · Clear"; that Clear drops the tick.
- "Osprey" → only People with Osprey. Deleting the letters restores the whole page.
- Kestrel's own row carries a "YOU" tag, is disabled, and its hover text reads "Your own account — another admin can change it".
- Add opens and its opener leaves the top row; Cancel brings it back.
- Archive Merlin → "People · 9", with "▸ Archived · 1" between People's list and the rule. Restore with a picked date → Archived gone, "People · 10".
- No sideways scroll; the top bar is opaque when scrolled.
- Pictures: PU-1-page, PU-2…, PU-3a/3b, PU-4a, PU-5a/5b, PU-6, PU-7, PU-8a/8b, PU-9a, PU-10a/b/c, PU-11, PU-12.

**U01: PASS.**
- Saber sees 142 "People · 61", 149 "People · 10" (11 rows), 150 "People · 1" (Mako). Each page shows Waiting with "Nobody is waiting…", folds closed, no Archived.
- All six people sign in to the right home.
- Pictures: U01-1-saber-{142,149,150}, U01-2.

**U02: PASS.**
- Saber on 142: folds 149, then 150.
- **C2 RECORD:** every fold is closed on Saber's own 142 page; none opened by itself.
- "Osprey" → only "▾ 149 · 10 people" on Osprey, straight under the top row. Clearing restores the page.
- Saber on 150: People · 1 (Mako); folds 142 then 149.
- Mako on 150: own row "you", not openable; folds 142, 149 (recorded). "Mako" → People only; "zzqq" → "Nobody matches." alone.
- Pictures: U02-1, U02-2, U02-4, U02-5, U02-6a, U02-6.

**U03: PASS.**
- The who-reaches-Users table matches exactly.
- RECORD for each page without Users: the Admin tab is simply absent from the top bar.
  - Hunter on 150 and Ranger on 149/150: the bar shows only "View-only Sched" and "Help".
  - Ranger on 142 and Osprey on 149: the normal member tabs.
- Hunter on 149: Kestrel's page and folds; "Ranger" → "▾ 142" on Ranger; "zzqq" → "Nobody matches." alone; his own row "you", disabled.
- Home man versus foreign man: Osprey opens as a whole row, Ranger as a short row (149 line plus "Edit on 142 →").
- Hunter on 142: folds 149, 150; "Osprey" → "▾ 149" short row.
- Kestrel gives Mako Plan of 149 → "Saved". Mako then gets 149's Users, where "▸ 150" stands before "▸ 142", and 142 is not offered to him.
- Kestrel sets Mako to None → 149 is no longer offered to Mako.
- Pictures: U03-0-* (5 top bars), U03-1, U03-2, U03-3, U03-4, U03-5, U03-6.

**U04: PASS.**
- The script's FAILs on steps 4 and 5 were its own mistakes:
  - Step 4: its dot selector was wrong. Picture U04-3 shows the Archived row's grey and red dots under SIGN-IN and ROSTER.
  - Step 5: it expected "149 · 10" in the archived world, where "149 · 9" is right.
- Order with Merlin archived: … "People · 9" / list / "▸ Archived · 1" / one rule / folds. No rule between People and Archived; no rule first, last, or doubled. The People heading looks identical to the Waiting heading (10.5px, weight 800, same tracking and colour).
- Pressing People changes nothing, and Tab never stops on it.
- Counts stay whole open and closed. Foreign short rows have no column heads and no dots. No Outgoing, Incoming or "From other squadrons".
- **RECORD, gaps in CSS px:**

  | Where | Above | Under |
  |---|---|---|
  | Rule above the folds | 18 (from the Archived line) | 14 (to the first fold) |
  | Rule under Waiting | 18 | 14 |

  Folds are 12 apart, and both rules are 584 wide. So the new rule matches the Waiting rule's spacing exactly. It is shown against `s2-21-d-master-foot` in U46-pair-s2-21-d-master-foot and U04-6-rule-above-folds.
- Pictures: U04-1-149-archived, U04-3-archived-open, U04-4-142-open-short-rows, U04-5b, U04-6.

**U05: PASS.**
- The script's FAIL on step 2 came from a wrong expected number. The CSS and its comment say the form stands 2px nearer than the row's own 12 (so 10), and the build shows 10.
- Waiting heading sits 18px under the top row (`margin-top: 18px`, the +6). The open Add form's heading sits 10px under the top row, unchanged from before U4.
- RECORD with the form open: Waiting sits 14px under the form's rule, and moved 313px for a 288px form plus its rule.
- Cancel → Waiting back at exactly the same place (190 → 190).
- The build matches the s1-add2-a drawing by eye.
- Pictures: U05-1, U05-2, U05-4.

**U06: PASS.**
- Search, Filter and Add boxes are pixel-identical with no search, "Osprey", "Merlin", "Ranger", "zzqq", and after clearing.
- RECORD on ticking Filter: the button widens from 76.95 to 94.29 ("Filter · 1"). The search box gives up 17px, and Add does not move. The same happens with "Pilots + Ranger".
- Add open: the opener goes and the search widens into its place (find wrapper 379 → 499); the boxes come back identical after Cancel.
- No sideways scroll.
- Pictures: U06-0, U06-1, U06-2, U06-3.

**U07: PASS.**
- "zzqq" → one line only: "Nobody matches."
- "z" → "▾ 142" on Zenith and Zulu. "zz" → the one line; a per-frame sampler saw no in-between frame.
- Clearing restores the page. Three spaces count as no search. "OSPREY" and " osprey " both find Osprey.
- Pictures: U07-1, U07-2a, U07-2b, U07-4, U07-5.

**U08: PASS.**
- "Ranger" → only "▾ 142" on Ranger. "Osprey" → People only. "Mako" → only "▾ 150". "zzqq" → the one line.
- Clear → 150 open and 142 closed, as left. "Range" → Ranger.
- Pictures: U08-1, U08-2, U08-3, U08-5.

**U09: PASS** (both runs, 142 closed and 142 open before the search).
- Folding "▾ 142" during the search leaves "▸ 142 · 61 people" and never brings "Nobody matches."
- Reopening shows Ranger. A new search ("Range", or adding and deleting a letter) reopens the group.
- Clearing restores 142 as it was before the search.
- Pictures: U09-{closed,open}-2, U09-{closed,open}-5.

**U10: PASS.**
- "rl" → People with Merlin / rule / "▾ 142" on Marlin.
- "hunter" → in both places; folding 142 keeps People's Hunter.
- Only the copy just pressed has an editor.
- "ad" → Kestrel on People; Blade and Nomad under 142.
- "er" → rows A–Z in each group (14 under 142).
- Pictures: U10-1, U10-2a, U10-2b, U10-3, U10-4.

**U11: PASS.** All four steps: folds come back as he left them. Picture: U11-4.

**U12: PASS** (the step 1 FAIL was a script read: the tick read needs the panel open; the button still read "Filter · 1" and the Showing line stayed after all three closes).
- Pilots + "Ranger": only "▾ 142" on Ranger. Matches the drawing `q3-rec-d-a`.
- Unticking keeps the page. WSOs + "Ranger" → "Nobody matches." alone.
- Clearing the search brings "Showing 6 of 11" back; its Clear drops only the tick.
- **RECORD:** Pilots + "Osprey" → "Showing 1 of 1 · Clear". Its Clear keeps the search.
- Personnel with no search → "People · 10" / "Showing 0 of 11 · Clear" / column heads / "Nobody matches." inside the list / Waiting, rules and folds kept / "▾ 142" on Cotter, Ratchet, Widget.
- Personnel + "zzqq" or + "Ranger" → the one line. "Clear all" keeps the search.
- Pilots + WSOs → 11 of 11 ("Filter · 2"). Adding CAT B → 2 of 11 ("Filter · 3"). Adding Member → 0 of 11 ("Filter · 4").
- Pictures: U12-1, U12-2, U12-4, U12-6, U12-7, U12-8, U12-9.

**U13: PASS.**
- Both requests show whole, e.g. "nova@mail asked as Nova · NV · Pilot · CAT OCU · 1/12 04:16", each with Give access and Refuse.
- "zzqq", "Nova", "nova@mail", "Blaze" → requests whole / rule / "Nobody matches."
- "Osprey" and "Ranger" → one rule each. Ticks never filter a request.
- Pictures: U13-1, U13-2, U13-3-nova, U13-4, U13-5.

**U14: PASS.**
- Give access opens in New person mode with her fields; each mode keeps its own choices.
- "zzqq" keeps the open form and its typing. Cancel then reopen starts afresh. Opening Blaze's form leaves Nova's unanswered.
- Under "Nova": note "Nova added — nova@mail can sign in now", "People · 11" with Nova, Blaze still waiting above a rule.
- Refuse Blaze → the Waiting heading and its rule go.
- Clear → "Nobody is waiting for access." is back.
- Nova signs in to 149 as a Member.
- **RECORD for Blaze:** the "Request access" screen again ("You're not on the squadron's list yet…").
- Kestrel deletes Nova: "Tap again to delete Nova", then "Nova deleted", "People · 10".
- Pictures: U14-1a, U14-2, U14-4, U14-5, U14-6, U14-8-blaze-signin.

**U15: PASS** (all 10 steps).
- "Merlin" → only "▾ Archived · 1" with its column heads and the line "Archived 1 Dec 26 by Kestrel". Matches the drawing `q2-recA-d-merlin`.
- The fold keeps his choice across searches; folding during a search never brings "Nobody matches."
- Pictures: U15-2, U15-3, U15-4, U15-5, U15-9.

**U16: PASS.**
- WSOs → the Archived line goes. Adding "Merlin" → "Nobody matches." alone, "Filter · 1" lit. Untick → "▾ Archived · 1" on Merlin.
- Walkwso added and archived → "Archived · 2". Under "Merlin" it still reads "Archived · 2". WSOs with no search → "Archived · 1". Walkwso deleted.
- Pictures: U16-2, U16-5.

**U17: RECORD** (reading 4).
- Saber opened Archived on 149, then picked 142: 142's Archived was open on Walk142 though never opened there. One choice is kept across squadrons.
- "Merlin" typed on 149, then pick 142: the search is kept, and 142 shows "Nobody matches." alone. 149's Merlin never shows on 142.
- Walk142 deleted.
- Pictures: U17-1, U17-1b, U17-2.

**U18: PASS.**
- The form fills, and the opener leaves.
- "Viper" → form / rule / "Nobody matches." "Osprey" → form / rule / People. "Ranger" → form / rule / "▾ 142". Clearing keeps every field and the picked date.
- With two requests and Merlin archived: form, rule, Waiting, rule, then the groups.
- Emptying the sign-in hides Role and the button reads "Add person"; putting it back restores both.
- Personnel greys CAT as "None — personnel".
- Add under "Viper" → "Viper added — viper@mail can sign in now", "People · 11", search still "Viper".
- **C1 RECORD: the form stays OPEN and emptied** (post-in back to today). This matches the code's intent, A's reading.
- Cancel and Escape under "zzqq" each close the form; reopening gives a blank form dated "Tue 1 Dec 26".
- Hunter on 149: Admin is greyed. **RECORD:** "Only 149's own admins or a master admin can make an admin of 149." (reading 11).
- Viper deleted.
- Pictures: U18-1, U18-2, U18-3, U18-4, U18-6, U18-8, U18-9, U18-10-Cancel, U18-10-Escape, U18-11.

**U19: PASS** (all four steps; with Pilots, "rl" shows no 142, and unticking adds the rule and 142 on Marlin). Pictures: U19-1, U19-2, U19-3.

**U20: PASS.** 144 combinations in total, each with the 8 searches: 1008 searches judged, 0 failed.
- Combinations covered: Filter (none/Pilots) × requests (none/two) × Merlin (live/archived) × Add (shut/filled) × open row (none / Osprey unchanged / Osprey with an unsaved sign-in) × folds before (closed/open) × Archived before (closed/open where present).
- At every combination:
  - each group folded by hand keeps its heading and count, with no "Nobody matches.";
  - a new search reopens the groups;
  - Clear all keeps the search;
  - clearing restores the page exactly, with the open row's typing and every Add field kept.
- The same was checked as Hunter and as Saber on 149 (requests and Merlin archived; Filter × Add).
- **C4 RECORD:** "er" + Pilots + Merlin archived → "People · 9", "Showing 2 of 3 · Clear" (picture U20-both-48-er-pil-add).
- Pictures: U20-{world,wait,arch,both}-1-er and -24/48-er-pil-add, U20-hunter-149-er, U20-saber-149-er.

**U21: PASS.**
- Archive under "Merlin" → "▾ Archived · 1" on him, under the top row.
- Restore → "People · 10" with Merlin.
- Walkdel archived, then deleted with two presses → "Walkdel deleted", "Nobody matches." alone.
- Clear → no Archived line.
- Pictures: U21-1, U21-2, U21-3.

**U22: PASS**, as both Hunter and Kestrel.
- Ranger's unsaved None survives "zzqq" and "Osprey" with no note anywhere. Clearing gives "▾ 142" with his row open on None. Cancel → "also views 149".
- Save after clearing → "Saved"; Ranger loses 149. View given back.
- Step 6: the Add form typing, Nova's Give access typing ("NQ") and Ranger's held None all survive. `d-s6`'s FAIL here was its own read (it took Give access's form as "the open row"); `d-s6b` re-read Ranger's own row.
- Pictures: U22-{hunter,kestrel}-1, -2, -4, U22-6b-ranger-before, U22-6b-zzqq, U22-6b-ranger-after.

**U23: PASS, with RECORDs.**
- Osprey's typed "walk9@mail" is hidden by "Ranger" and back on clearing; Cancel and reopen gives "us9".
- **RECORD step 3:** opening Ranger's row while Osprey's was hidden opens Ranger's. On clearing, Osprey's row is closed and unchanged, with no note.
- Hunter's View draft on People is hidden and comes back; his copy under 142 opens afresh with Plan; nothing saved.
- **RECORD step 5:** Escape pressed in the search box clears the search (the browser's own search-box behaviour). Osprey's row is then back in view, open, with "walk9@mail" kept. Focus stays in the search box.
- A row in view closes by a row press, by Cancel, and by Escape. After Cancel focus goes to the page body: this is the already-filed focus-return gap (RECORD).
- Pictures: U23-1, U23-3, U23-5.

**U24: PASS.**
- "Walkmerlin" and the picked date survive "Osprey", "zzqq", folding Archived over the editor, and folding during "Merlin".
- **RECORD:** searching the unsaved name "Walkmerlin" gives "Nobody matches."
- Save name → "Renamed Walkmerlin", and "Merlin" still finds him. Renamed "Walkhawk" under "Merlin" → only its own "Renamed Walkhawk" note, and "Nobody matches."
- **RECORD:** after clearing, his row is open as Walkhawk with the date kept (Tue 8 Dec 26).
- Cancel and reopen → Walkhawk with today's date. Renamed back to Merlin.
- Pictures: U24-2, U24-4, U24-5, U24-6.

**U25: PASS**, as Hunter and Kestrel.
- "Saber" → "▾ 142" on Saber alone. Folding it cancels Ranger's None, with no note. Clearing leaves it folded. Reopening shows View saved.
- The same with the row in view, and with nothing changed.
- Under "Osprey" there is no 142 heading at all.
- Picture: U25-{hunter,kestrel}-1.

**U33: PASS**; step 7 NOT WALKED (it belongs to U26, walker E).
- From Hunter on 149 (Pilots ticked, "Ranger" typed, Ranger's short row) → 142's page:
  - search empty, Filter unlit, "People · 61", every group;
  - Ranger's whole row open, ringed with a 2px blue inset line, on screen and uncovered.
- Cancel and Escape each close it. "zzqq" on 142 gives the one line.
- **RECORD step 3:** back on 149 the search and tick are cleared, and the page is whole (it agrees with the box).
- As Saber, from both of Hunter's copies → 142, Hunter ringed.
- Zenith (no sign-in), from 149 → his whole row with "Give sign-in", ringed.
- Kestrel's short row has no link.
- Reading 12: picture U33-1.
- Pictures: U33-1, U33-3, U33-4a, U33-4b, U33-5, U33-6.

**U34: partly walked** (two RECORDs below for the host).
- **Set-up RECORD:** the list's route put no line on any bell. Saber gave Osprey View of 142 and archived Merlin on 149, and no line about Osprey or Merlin appeared on Kestrel's or Saber's bell. Kestrel's bell held only "Hunter · Given Plan of 149 · Saber" and his own Plan lines.
- I walked the line about Hunter instead (a man standing on 149's People), in `d-s7b`:
  - Step 1 PASS: search cleared, whole page, Hunter ringed on People and on screen. RECORD: Archived, opened by hand before, is shut after the landing.
  - Step 3 PASS: a fresh landing after another no-match search.
  - **Step 4 RECORD:** with Pilots, the tick stays and he is ringed. With Personnel (a tick that hides him) the tick stays and the search clears, but **his row is not on screen and nothing is ringed.** The page shows "Showing 0 of 10 · Clear / Nobody matches." (picture U34b-4-personnel-landing, reading 13; show him).
  - Step 5 RECORD: his row open with View picked and "Hunter" typed → the search clears, his draft (View) stays, ringed on screen.
  - Step 6 RECORD: Falcon's editor closes; Hunter is ringed.
- Step 2 (an archived man's line): NOT WALKED, because no such line could be made through the app; I did not attempt the Leave War posting route.
- The first attempt's FAILs, in `rows-s7.json`, are the missing lines, not app faults.
- Pictures: U34-0-bell, U34b-1, U34b-4, U34b-5, U34b-6.

**U35: PASS.**
- Saber's bell chips went from "142*" to "142*, 149*".
- **RECORD:** Hunter (a Plan holder) also receives the line. Its exact words: "Mako · 149 · Tue 1 Dec · Given Plan of 149 · Kestrel".
- Step 1, **C3:** 149's Users, search cleared, Waiting back, **Mako ringed on People**. "▾ 150" stays open as he left it, with Mako's second copy under it.
- Step 2: the "Plan of 149 ended · Kestrel" line → 149's Users, cleared, "▾ 150" open with Mako's short row ringed; he is not on People.
- Step 3: tapped from 142's page it lands on 149.
- **Step 4 RECORD:** with Personnel the tick stays and the page shows "Showing 0 of 11 / Nobody matches."; "▾ 150" is still open, but **nothing is ringed** (same shape as U34 step 4).
- Step 5: both lines name Mako.
- Pictures: U35-1, U35-2, U35-3, U35-4, U35-5.

**U36: PASS** (all 8 steps).
- "ad2" is identical to "zzqq" in every token and every y-position, plain, with Pilots, and with "Plans 149".
- "hunter" is found in both places. Hunter's editor held in either place, with or without Pilots, then "ad2" → no heading.
- "us" → Osprey only.
- Letter by letter: "a" → wide matches; "ad" → Kestrel plus Blade and Nomad; "ad2" → the one line.
- Hunter and Saber on 149 see the same as Kestrel. On 142, "ad2" → Hunter's whole home row.
- Pictures: U36-1, U36-3, U36-5, U36-7-hunter, U36-7-saber, U36-8.

**U37: PASS** (all 10 checks, as listed).
- Mako's view of Ranger reads "also views 150".
- Pictures: U37-1, U37-2, U37-3.

**U38: PASS.**
- On 142, Walkarch142's callsign and his sign-in both find him in Archived.
- On 149 and 150 (Saber, Kestrel, Mako), with plain, Pilots, and Add-open variants, and with requests waiting on 149: callsign, sign-in and "walkarch" are each identical to "zzqq" (36 checks).
- Restored, his callsign finds him under "▾ 142 · 62 people" on 149 and 150; his sign-in finds nothing there.
- Deleted.
- Pictures: U38-1, U38-2, U38-4.

**U41: RECORD, PASS, with two parts NOT WALKED.**
- **Step 1 RECORD:** a pick keeps both the search and the ticks: "Ranger" and "Filter · 1" carried to 142 → "People · 61 / Showing 1 of 1 / Ranger" (agrees with the box).
- "ad2": nothing on 149 → Hunter on 142 by his home sign-in → nothing again on 149. PASS.
- **Step 2 RECORD:**
  - Squadron config and back: the search "Ranger" and the folds are kept.
  - Edit Schedule and back: the search is cleared and the page is whole.
  - Both agree with the box. First frames: U41-2a, U41-2b.
- Step 3 NOT WALKED: Quals showed no editable callsign box for the new man Walkq in the time I had, so the rename could not be done there.
- Step 4 PASS: Hunter after sign-out and in → empty box, every fold closed.
- Step 5 NOT WALKED: it belongs to U26.
- Pictures: U41-1, U41-1b, U41-2a, U41-2b, U41-3-*, U41-4.

**U42: PASS.**
- Foot of 142 at scrollY 2897 (page 3761 tall). Scrolling up and typing "zzqq" shrinks the page to 864, exactly the window, at scrollY 0, with the top bar whole.
- Heads over their dots measure exactly: sign-in 1031.2 and roster 1093.2 on Saber, Hunter, Ranger, Zenith and Ace. The archived row was checked in U04-3.
- "Osprey" on 142 → short rows and no column heads anywhere.
- No inner-scrolling panel exists on the page.
- Pictures: U42-1a, U42-1b, U42-2.

**U45: PASS + RECORD.**
- Across 40 states (plain, two requests, Add filled, Pilots, Give access open, × 8 searches), the only words a search adds are "Nobody matches."
- "Nobody is waiting for access." never shows while a search is typed.
- **RECORD:** with "Nova" typed, "Nobody matches." sits right under a request naming Nova, so it can read as "Nova is nobody". Show him U13-3-nova (reading 8).

**U46: PASS for measures and windows; the drawing pairs are made, and I opened 7 of 17.**
- 17 side-by-side pairs (drawing left, build right): `U46-pair-*.png`.
- Opened, no difference beyond the scale of the 125% render:
  - s2-07, s2-06, q3-rec, q4-rec-nobody, q2-recA-merlin, s2-21-foot;
  - s1-add2 against U05-2, and q1-rec-nobody against U13-2.
- Waiting's rule between the requests and "Nobody matches." is as his answered picture shows (reading 7).
- Measures:
  - search wrapper, Filter and Add are all 36 tall on one line;
  - the Add form's pairs are 40 tall on one line each;
  - Add person and Cancel are both 27;
  - all People rows are 52;
  - the Waiting and People headings are both at x 607, h 14.
- 1536×730 and 1536×960 at 125%: no sideways scroll. Pictures U46-h730-*, U46-h960-page.
- **Not opened:** the j6-* pairs, q1-rec-osprey, q2-recA-osprey/nobody, q4-rec-osprey, s2-10, u6-folded. These are made but unread; the host should open them.

**Last, fresh world:**
- **U14m: FAIL against its EXPECTED** (see below).
- **U39: PASS.**
  - Saber saved Ranger's sign-in as `zebra.quagga@mail`. On 142, "zebra" and "quagga" find only Ranger, for Saber and for Hunter.
  - On 149 "Ranger" → under 142.
  - "zebra", "quagga" and "zebra.quagga@mail" are identical to "zzqq" (tokens and y-positions) in 7 set-ups as Kestrel: plain, Pilots, Add filled, requests, plus Merlin archived, all together, and Ranger's unsaved short row held.
  - The same as Hunter and Saber on 149, and Saber and Mako on 150.
  - Ranger's "us" restored, and he signs in.
  - Pictures: U39-1, U39-3, U39-4, U39-6.
- **U40: NOT WALKED.** No door posts Osprey out to 142: the Leave War posting sheet leaves out "Transfer to Sqn" until the Transfer step (his D2659), and planting it is barred.
- **U47: NOT WALKED.** Not exercised under the no-clock-change limit; the run was about 04:15–05:30 Singapore time, with no midnight.

## The one FAIL

**U14m: a request asking as "Merlin" opens Give access with an empty roster box.**
- **Steps to reproduce:**
  1. On the sign-in screen, sign-in `walkmer@mail` presses Request access, asking 149 as Merlin / ML / Pilot.
  2. Kestrel opens Admin → Users and presses Give access on that request.
- **What showed:** the form opens on "On the roster", but the callsign box reads "Pick a callsign or name…". A note says "He typed Merlin — Merlin is on the roster. Pick them if this is them."
  - Pressing Give access as it opened gives the note "That did not save", which does not say why.
  - After picking Merlin by hand, Give access → "walkmer@mail can sign in now", "People · 10" unchanged, and the sign-in signs in as Merlin (149, Member).
- **What was expected:** "Give access opens on 'On the roster' with Merlin".
- **For the host:** check the ruling. This may be deliberate (pick by hand) and is not U4's change. Even so, the "That did not save" note on an empty pick is worth a look under lesson 16.
- Pictures: U14m-1-give-on-roster, U14m-2-give-unpicked-pressed.

## Clashes on my run
- **C1** (U18.9): the form stays open, emptied for the next man, post-in back to today. Matches the code; A's reading.
- **C2** (U02.1): Saber's own 142 page has every fold closed; none opens by itself. Picture U02-1.
- **C3** (U35.1): the given-Plan landing rings Mako on People. "▾ 150" stays as he left it (open), with his second copy unringed. Picture U35-1. Settle this against U30.
- **C4:** "Showing 2 of 3 · Clear" (er + Pilots + Merlin archived, U20) and "Showing 1 of 1 · Clear" (Pilots + Osprey, U12.6). Recorded with A's figure.

## Leads for the host (RECORDs, not filed as findings)
1. **A bell landing while a tick hides the man lands on nothing visible** (U34 step 4, U35 step 4). The tick stays, the search clears, and no row is ringed or shown. Pictures U34b-4, U35-4 (reading 13).
2. **The list's bell set-up makes no line** (U34): neither Saber's change to Osprey's access nor Saber's archive of Merlin put a line on Kestrel's bell (corrections 11 and A25).
3. **Escape in the search box clears the search** (the browser's own search-box behaviour) and brings the held row back into view (U23.5).

## Script mistakes, each re-checked on evidence (no app fault)
- U04.4: wrong dot selector.
- U04.5: wrong expected "149 · 10" in the archived world.
- U05.2: wrong expected +6.
- U12.1: the tick read needs the panel open.
- U22.6 (first read) and the first U34 run: as described above.
- PU-D.8, U02.5, U03: the first run's "you" read; fixed and re-run clean. The pictures from that first run were deleted before the final run.

Walk: 230 pictures · 40 scenarios on my run, 38 walked (U40 and U47 not walked; parts of U33, U34, U41 not walked, with reasons above) · 1 open finding (U14m, to check against the rulings) plus 3 leads recorded.

Scripts, in `D:/wt/a225-u4/raptor-port/scripts/handpass/n226/d/`:
- Libraries: `d-lib.mjs`, `d-ops.mjs`.
- World builder: `d-world.mjs`.
- Calibration (read-only): `d-probe.mjs`.
- Walks: `d-s1.mjs` (PU, U01–U03), `d-s2.mjs` (U04–U06), `d-s3.mjs` (U07–U13), `d-s4.mjs` (U14–U19), `d-s5.mjs` (U20, U21), `d-s6.mjs` + `d-s6b.mjs` (U22–U25), `d-s7.mjs` + `d-s7b.mjs` (U33–U38), `d-s8.mjs` (U41, U42, U45, U46, U47), `d-s9.mjs` (U14m, U39, U40).
