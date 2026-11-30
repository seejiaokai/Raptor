Model: Fable 5.2 (claude-fable-5-2).

Read, in D:/wt/a225-u4, changing nothing: the scenario brief; U4's build brief whole (head sections first); the Pass 0, Pass A and Pass B reports; the full rows of D2992, D2993, D2994, D2995 and D2956; the People & accounts page's Admin → Users lines (the "across squadrons" and "While a search is typed" lines among them); the code diff 3428ea02c..912195acf for the page, the model and the stylesheet; the test world (`withThird()`), the 149 seed list and the 142 callsigns and seeded sign-ins; the questions' REPORT.md; the pictures s2-06-d, j6-d-A-149, q1-rec-d-nobody, q2-recA-d-merlin, q3-rec-d-a, q4-rec-p-nobody; `how-we-work-when-needed.md` §The platform and the database and `data-model.md` §11 with its 8 Nov 26 note; the head and section titles of U3's combined list (form only); the checklist's §7.11 lessons. Not opened: HANDOFF.md, any `*u4-scenarios*` file, the two red-team reports, `handover-dataverse.md`.

Not checked by me in the running app (nothing was run): every count below. Walkers read each heading's count with no search first and use that figure; the drawings' example numbers are never the expected ones.

# U4 walk scenarios — designer F

## Rules for every scenario
- **Cast:** Saber (master admin, home 142, `ad`), Hunter (142's admin, Plan of 149, View of 150, `ad2`), Ranger (142's member, View of 149 and 150, `us`), Kestrel (149's own admin, `ad9`), Osprey (149's member, `us9`), Mako (150's own admin, `mako`).
- **149's men:** Condor, Falcon, Gannet, Harrier, Heron, Kestrel, Merlin, Osprey, Raven, Shrike. Hunter also stands on 149's People list (Plan holder) but is not in the heading's count.
- **Search strings, checked against the callsigns and seeded sign-ins:**
  - "zzqq": nobody anywhere.
  - "Viper": nobody anywhere (free callsign).
  - "Ranger": one 142 man only.
  - "Saber": one 142 man only.
  - "Osprey": one 149 man only.
  - "Merlin": one 149 man only ("Marlin" is a different, 142 man).
  - "rl": Merlin (149) and Marlin (142) — People and "142" together.
  - "hunter": Hunter on 149's People and under 142.
  - "ad": by sign-in Saber, Hunter, Kestrel; by callsign Blade and Nomad (142).
  - "us": by sign-in Ranger and Osprey; no callsign.
  - The walker re-checks each string against the page before using it, and again after any man or request is added.
- **Set-ups through the app only:**
  - "Merlin archived" = Kestrel opens Merlin's row and presses Archive.
  - "Two requests" = two new sign-ins (nova@mail as Nova, blaze@mail as Blaze) each press "Request access" asking 149.
- **Limits:** no developer tools, no typed storage, no clock change. One tab, people take turns.
- **Devices:** D = desktop 1536 wide, browser started at 125%. P = phone 402 wide, touch.
  - On P every tap gets a picture within about 100 ms of the lift, then the settled one.
  - Whatever a press opens is pictured before scrolling to it.
- **On every picture:** side-by-side boxes one height and one line; the page never wider than the window.
- **"The top row"** = search box, Filter, "+ Add a person" (on P the Add button full width under the search).
- **RECORD** = write down what the screen shows, with a picture; not pass or fail.
- **(reading)** = an orchestrator's or agent's reading; checked as built and shown to him.

---

## A. The plain-user round

**F01 — Plain-user round, 149's page** · Kestrel · D and P · Set-up: none.
Presses → EXPECTED:
1. Open Admin → Users. Top to bottom: top row; "Waiting for access" with "Nobody is waiting for access."; a rule; "People · n" (plain words, no arrow); column heads; rows A to Z; a rule; "▸ 142 · N people"; "▸ 150 · N". No "Archived" line.
2. Press "People · n". Nothing happens, nothing folds.
3. Open "▸ 142", close it. Open "▸ 150", close it.
4. Open Filter. Close it by its button. Open again, close by a press outside.
5. Tick Pilots. "Filter · 1" lit; "Showing n of m · Clear" under People. Press "Clear": tick gone, line gone.
6. Type "Osprey". Only the top row, then "People · n" (same n), column heads and Osprey's row. No Waiting, no rules, no folds.
7. Clear with the box's ✕ (P), and by deleting the letters (D). The page of step 1 is back whole.
8. Open Osprey's row, Cancel. Press Kestrel's own row: "Your own row can't be opened".
9. Open "+ Add a person", Cancel.
10. Archive Merlin. "People · n−1"; "▸ Archived · 1" appears between People's list and the rule above the folds, with no rule between People and Archived. Open it, open Merlin's row, close, fold it.
11. Restore Merlin. The Archived line is gone; "People · n".
- Every control that opens also closes. Nothing opens out of sight.

Checks: D1557, D2652 N13 k, R1, R2, D2647, D322. Lessons: 1, 3, 17, 28, 30.

**F02 — Plain-user round, 142's page and 150's page** · Saber (142, then picks 150), then Mako (150) · D and P.
Presses → EXPECTED:
1. Saber on 142: order as F01. The folds are "149" and "150". RECORD whether any fold is open by itself (the ruling says a master admin's own primary is open on his own page, the rest folded; on his own 142 page there is no 142 fold).
2. Saber types "Osprey": only "▾ 149 · N people" open on Osprey's short row straight under the top row. No rule above it; no People heading; no "▸ 150".
3. Clear: all back.
4. Saber picks 150, Admin → Users. People holds Mako. Folds: Saber's home first ("142"), then "149".
5. Mako on 150: "People · n" with his own row ("Your own row can't be opened" on a press). Folds in his order: 142 then 149 (RECORD the order shown).
6. Mako types "Mako": People only. "zzqq": "Nobody matches." alone. Clear.

Checks: D1557, R1, D2730 Q1, D2631. Lessons: 1, 25.

---

## B. The order, the rules, the headings

**F03 — The page's order beside the drawings** · Kestrel on 149; Saber on 142 · D and P · Set-up: Merlin archived (for the Archived line's place), then restored after.
- EXPECTED, measured beside `j6-d-A-149`, `j6-p-149`, `j6-d-A-142`, `j6-p-142`, `j6-d-A-fold` (U5's and U6's parts of those drawings — Outgoing, Incoming, "From other squadrons", the jumps — are not built and not compared):
  - the top row; Waiting; rule; "PEOPLE · n" in the small-heading look; list; "▸ Archived · 1"; one rule; the folds.
  - Never a rule between People and Archived. Never two rules touching. Never a rule as the last or first thing under the top row.
- The gap between the rule above the folds and the first fold is measured and RECORDED: the builder left it untuned.
- That rule is new on the page: U3's own drawings (`s2-21-*-master-foot`) show the foot without it. Name the difference and show him both pictures.

Checks: D2650, D2652 N13, R1, D1494, D1495. Lessons: 8, 9, 32.

**F04 — "Waiting for access" gap and the Add form's place** · Kestrel · D and P · Set-up: two requests.
Presses → EXPECTED:
1. No search: the Waiting heading's distance under the top row measured beside `s2-10-d-waiting`, `s2-10-p-waiting`.
2. Open "+ Add a person": the form's heading, fields and its own rule measured beside the core's drawing of the form. The form's place is the same as before U4 (compare with a picture from `main`'s build if the host has one).
3. With the form open, the Waiting heading now follows the form's rule. Measure its gap and RECORD it; it must not jump when the form opens or shuts beyond the form's own height.
4. Cancel: the Waiting heading is back at step 1's place exactly.

Checks: F8, D1494, s2-10. Lessons: 8, 17, 27.

**F05 — The top row never moves** · Kestrel · D and P · Set-up: two requests, Merlin archived.
- Measure the boxes of the search box, Filter and "+ Add a person" with no search.
- Measure again at each of: "Osprey", "Merlin", "Ranger", "zzqq", Pilots ticked + "Ranger", cleared.
- EXPECTED: all three boxes identical in every state, on D and on P. The page never scrolls sideways. On P, typing does not zoom the page.

Checks: lesson 27 as a rule; D487. Lessons: 17, 27.

---

## C. The search, each state (the table of lesson 1)

**F06 — Nothing matches, the plainest case** · Kestrel · D and P · Set-up: none.
- Type "zzqq". EXPECTED: under the top row one line only, "Nobody matches." — no "Waiting for access", no "Nobody is waiting for access.", no "People" heading, no column heads, no rule, no fold. Compare `s2-07-d-nobody`, `s2-07-p-nobody`.
- Type one letter at a time ("z", "zz", …): the page collapses at the first letter that leaves no match and does not flicker between.
- Clear: whole page back.
- Type three spaces only: the page stays as with no search (nothing hides, no "Nobody matches.").
- Type "OSPREY" and " osprey ": both find Osprey.

Checks: D2647, R4, s2-07. Lessons: 1, 8, 22.

**F07 — A match in another squadron only** · Kestrel · D and P.
1. Type "Ranger". EXPECTED: straight under the top row "▾ 142 · N people" (N the whole count read before), open on Ranger's short row alone. No rule above it; no People heading or column heads; no Waiting; no "150". Compare `s2-06-d-search`, `s2-06-p-search` for the look of a group standing first under the top row.
2. Press "▾ 142": it folds and stays on screen as "▸ 142 · N people". "Nobody matches." does not appear.
3. Add a letter then delete it (search changed and back): "▾ 142" is open on Ranger again.
4. Clear: People back; "142" folded as it was before the search.

Checks: D2647, F4, R3, N13 j. Lessons: 1, 3, 17.

**F08 — Matches in People and in a fold together** · Kestrel · D and P.
1. Type "rl". EXPECTED: "People · n" with Merlin's row only; one rule; "▾ 142 · N people" open on Marlin only. No Waiting, no "150".
2. Type "hunter": People with Hunter's row; the rule; "▾ 142" open on Hunter's short row. He is shown in both places (U5 will show him once — name it at his look).
3. Type "ad": People shows Kestrel only. "▾ 142" shows Blade and Nomad only — never Saber, never Hunter.
- Rows inside each group stay A to Z.

Checks: D2647, D322, R1 rule B, R5, R6. Lessons: 1, 9.

**F09 — Folds he set before a search come back as he left them** · Kestrel · D and P.
1. Open "▸ 150". Leave "142" folded. Type "Ranger": "150" is gone; "142" open on Ranger.
2. Clear: "▾ 150" open as he left it; "▸ 142" folded as he left it.
3. Now open "142" by hand, type "Ranger", press "▾ 142" (folds for this search), clear: "▾ 142" is open again (his choice before the search).
4. Type "Osprey" (neither fold matches), clear: both folds as before step 4.

Checks: R3 "as he left it", V35, U3 folds. Lessons: 17.

**F10 — Requests waiting: the search never touches them** · Kestrel · D and P · Set-up: two requests.
1. Type "zzqq". EXPECTED: "Waiting for access", both requests in full, each with "Give access" and "Refuse"; a rule; then "Nobody matches." alone. Compare `q1-rec-d-nobody`, `q1-rec-p-nobody`.
2. Type "Nova" (a waiting request's own name): the same — both requests, the rule, "Nobody matches.". The request is not treated as a match and Blaze's request is not hidden.
3. Type "Osprey": both requests, the rule, "People · n", Osprey. Compare `q1-rec-{d,p}-osprey`.
4. Type "Ranger": both requests, one rule, then "▾ 142" open on Ranger — one rule only between them, never two.
5. Clear: whole page.

Checks: D2992, R1 (one rule), Pass 0 B.12. Lessons: 1, 8.

**F11 — "Give access" open while he searches; acting on a request during a search** · Kestrel · D and P · Set-up: two requests.
1. Press "Give access" on Nova, change a box in it, then type "zzqq". EXPECTED: Nova's opened request and what he typed stay exactly; "Nobody matches." under the rule.
2. Clear the search, then type "Nova" and finish Give access (as a new person). EXPECTED: Nova's request leaves Waiting; "People · n+1" appears with Nova's row; "Nobody matches." gone; Blaze's request still above with its rule.
3. Refuse Blaze while "Nova" is still typed. EXPECTED: the Waiting heading and its rule go (nobody waiting while a search is typed); People with Nova stands straight under the top row; no "Nobody is waiting for access.".
4. Clear: "Waiting for access · Nobody is waiting for access." back.

Checks: D2992, D2821. Lessons: 3, 25, 27.

**F12 — The Archived fold while he searches** · Kestrel · D and P · Set-up: Merlin archived.
1. No search: "People · n−1", "▸ Archived · 1" closed.
2. "Osprey": People with Osprey; no Archived line. Compare `q2-recA-{d,p}-osprey`.
3. "Merlin": straight under the top row "▾ Archived · 1" open on Merlin's row with its column heads and "Archived … by Kestrel" line; no People heading, no rule, no folds. Compare `q2-recA-{d,p}-merlin`.
4. "zzqq": "Nobody matches." alone, no Archived line. Compare `q2-recA-{d,p}-nobody`.
5. "rl": Merlin under Archived, and Marlin under "▾ 142" — one rule between Archived and the fold.
6. Clear: Archived closed as he left it.

Checks: D2993, R1. Lessons: 1, 8.

**F13 — The Archived fold keeps his choice across a search** · Kestrel · D and P · Set-up: Merlin archived.
1. Open Archived by hand. Type "Osprey" (Archived hides). Clear. EXPECTED: "▾ Archived · 1" still open.
2. Fold it by hand. Type "Merlin" (opens on him). Clear. EXPECTED: folded.
3. Type "Merlin", press "▾ Archived · 1": folds, stays on screen as "▸ Archived · 1", no "Nobody matches.". Change the search by a letter and back: open again.
4. Archived open by hand, type "Merlin", fold it during the search, clear: open (his choice before the search).

Checks: R3a, A5, Fable R7 pin. Lessons: 17.

**F14 — The Archived fold's choice and another squadron's page** (reading) · Saber · D · Set-up: Merlin archived on 149; one 142 man archived by Saber.
1. On 149's page open Archived. Pick 142 in the top bar.
- RECORD: is 142's Archived fold open by itself, though he never opened it there? Show him; the build keeps one choice for the Archived fold whatever squadron the page is on (the builder's reading).
2. With "Merlin" typed on 149, pick 142. RECORD whether the search is kept; whatever it shows, the page must obey F06–F12's rules for that text on 142's page.

Checks: R3a "as he left it", lesson 25. Lessons: 12, 25, 32.

**F15 — A Filter tick and a search** · Kestrel · D and P.
1. Tick Pilots. Type "Ranger". EXPECTED: "Filter · 1" lit; no People heading; no "Showing … · Clear" line; no "Nobody matches."; no Waiting; no "150"; "▾ 142" open on Ranger alone, straight under the top row. Compare `q3-rec-d-a`, `q3-rec-p-a`.
2. Open Filter and untick Pilots while "Ranger" stays typed: same page, "Filter" unlit.
3. Tick WSOs with "Ranger" typed (Ranger is a pilot): "Nobody matches." alone, "Filter · 1" lit.
4. Tick Pilots, type "Osprey": "People · n", a "Showing …" line, Osprey. RECORD the line's exact figures (a known lead: it reads the search's matches as its "of"). Press "Clear" on that line: tick gone, Osprey still shown, search still typed.
5. Tick Personnel, no search: "People · n", "Showing 0 of m · Clear", column heads, "Nobody matches." under them; Waiting, rules and folds all still there. Open "▸ 142": its Personnel listed.
6. Still Personnel, type "zzqq": collapses to "Nobody matches." alone (one line, not two). Clear the search: step 5's page back.

Checks: D2994 both halves, D2654. Lessons: 1, 8, 16.

**F16 — A tick that hides the archived man** · Kestrel · D · Set-up: Merlin (a pilot) archived.
1. Tick WSOs, no search. RECORD: the Archived line goes (as before U4).
2. Type "Merlin": "Nobody matches." alone; "Filter · 1" lit.
3. Untick: "▾ Archived · 1" open on Merlin.
4. Tick Pilots, no search: "▸ Archived · 1".

Checks: Pass 0 C.5 (the orchestrator's answer 2) (reading). Lessons: 1, 32.

**F17 — "+ Add a person" open while he searches** · Kestrel · D and P.
1. Open the form, type "Viper" in Callsign/name and pick a seat. Type "Viper" in the search. EXPECTED: the form whole and as typed; its own rule; "Nobody matches." alone. Compare `q4-rec-{d,p}-nobody`. On P the Add button is not in the top row while the form is open.
2. Search "Osprey": form as typed; its rule; "People · n"; Osprey. Compare `q4-rec-{d,p}-osprey`.
3. Search "Ranger": form; its rule; "▾ 142" on Ranger — one rule only.
4. Clear: whole page under the form; "Viper" and the seat still there.
5. Search "Viper" again and finish the form (fill the rest, "Add person"). EXPECTED: the form closes as it does with no search; "People · n+1" with Viper's row; "Nobody matches." gone; the search still reads "Viper".
6. Repeat step 1, then Cancel with "zzqq" typed: the form closes; "Nobody matches." alone under the top row; the Add button back in place.

Checks: D2995, D2726, D2826. Lessons: 1, 3, 8, 25, 27.

**F18 — Form open, requests waiting, archived man, tick on — all at once** · Kestrel · D and P · Set-up: two requests; Merlin archived.
- Open the form, type a callsign. Tick Pilots.
- Type "zzqq": top row ("Filter · 1" lit); form; its rule; Waiting with both requests; a rule; "Nobody matches.". Nothing else.
- Type "Merlin": form; rule; requests; rule; "▾ Archived · 1" on Merlin. No People heading or Showing line.
- Type "rl": form; rule; requests; rule; Archived on Merlin; one rule; "▾ 142" on Marlin.
- Clear search, untick: everything back; form's typing kept; Archived closed.

Checks: D2992–D2995 together, R1. Lessons: 1.

**F19 — Archive, restore and delete while a search is typed** · Kestrel · D and P.
1. Type "Merlin" (People with Merlin). Open his row, Archive. EXPECTED: People goes; "▾ Archived · 1" open on Merlin stands under the top row. Nothing says "Nobody matches.".
2. Open his archived row, Restore: Archived line goes; "People · n" with Merlin.
3. Archive again, then Delete from his archived row: "Nobody matches." alone.
4. Clear: "People · n−1", no Archived line.

Checks: D2993, D322, lesson 25. Lessons: 3, 25.

---

## D. An open row and the search

**F20 — A short row open, its group hidden by the search** · Hunter on 149's page · D and P.
1. Open "▸ 142", open Ranger's short row, pick None (do not save).
2. Type "zzqq". EXPECTED: "Nobody matches." alone; no grey note anywhere; nothing saved.
3. Clear: "▾ 142" open, Ranger's row open with None still picked. Cancel: he still reads "also views 149".
4. Repeat 1, type "Osprey" (People only): "142" hidden. Clear: as step 3.
5. Repeat 1, type "Saber": "▾ 142" open on Saber alone, Ranger's row out of sight. Press "▾ 142": it folds. Clear: "▸ 142" folded; Ranger's row closed, his access unchanged; no note.

Checks: R7, U3 decision 3 as narrowed (reading — show him), D2654 E9h, D2821. Lessons: 3, 4, 32.

**F21 — A whole row open on People, People hidden by the search** · Kestrel · D and P.
1. Open Osprey's row, change a field (not saved). Type "Ranger": People gone, "▾ 142" on Ranger. No note.
2. Open Ranger's short row while Osprey's is hidden. EXPECTED (one opened row a page; typing on the first dropped without a note): Ranger's opens. Clear: Osprey's row is closed, his field unchanged. RECORD exactly what happened.
3. Repeat step 1, then clear without pressing anything: Osprey's row open, the typing kept.
4. Repeat step 1, then press Escape (D): RECORD what closes and where the keyboard focus lands. It must land on something on screen (the search box at least), never nowhere.

Checks: R7, D2821, U3 one-row rule. Lessons: 3, 14.

**F22 — An archived row open, folded or hidden** · Kestrel · D and P · Set-up: Merlin archived.
1. Open Archived, open Merlin's row, type a new callsign in its box (not saved). Type "Merlin", press "▾ Archived · 1": folds; no note. Press again: his row open, typing kept.
2. Type "Osprey" (Archived hidden). Clear: Archived open, row open, typing kept.
3. With the row open and typed, search the NEW unsaved callsign: RECORD (the list still knows him as Merlin, so expect "Nobody matches."); clear → typing kept.

Checks: R3a, the coordinator's pin, R7. Lessons: 3.

**F23 — A row open and hidden, then a squadron pick (KR not built)** · Hunter · D.
- Ranger's short row open with None picked on 149's page; type "zzqq"; pick 142 in the top bar.
- RECORD everything: whether the pick goes, any note and its words, what 149's page shows on coming back and clearing. Not pass or fail.

Checks: D2825 (KR, not built). Lessons: —.

---

## E. Landings

**F24 — A bell line's landing with a search typed** · Kestrel · D and P · Set-up: something that puts a line about a 149 man on Kestrel's bell (for example Saber gives Osprey View of 142, or a new request approved).
1. On Admin → Users type "zzqq" ("Nobody matches."). Open the bell, tap the line about Osprey. EXPECTED: the search box is empty; the whole page is back; Osprey's row ringed and on screen (on P, proven on screen before any scroll).
2. Tick Personnel first, then "zzqq", then tap the line: RECORD whether the tick is let go and that his row is on screen ringed either way.
3. Open Osprey's row and type in it; type "Osprey" (only he matches); tap the bell line about him: RECORD — the build keeps the search here. His row must be on screen, ringed, typing kept.

Checks: R9, D1691. Lessons: 3, 5, 12, 28.

**F25 — A landing and the Archived fold** (reading) · Kestrel · D · Set-up: Merlin archived (his archive leaves a bell line for another 149 admin — if Kestrel gets none, make Osprey an admin first and use his bell; say which).
1. Open Archived by hand. Tap a bell line about Osprey (on the roster). RECORD: the Archived fold is shut by the landing (kept as before U4 — the builder's choice; show him).
2. Type "zzqq", tap the bell line about Merlin. EXPECTED: search cleared, "▾ Archived · 1" open, Merlin's row ringed. Then type "Osprey" and clear: Archived still open.

Checks: R9, R3a, Pass B's doubt. Lessons: 3, 32.

**F26 — "Edit on 142 →" with a search and a tick** · Hunter · D and P.
1. On 149's page tick Pilots, type "Ranger", open his short row under "▾ 142", press "Edit on 142 →". EXPECTED: 142's page; search box empty; "Filter" unlit; every group of 142's page shown; Ranger's whole row open on People, on screen.
2. Cancel his row. Type "zzqq" on 142's page: "Nobody matches." alone. Clear.
3. Go back to 149's page: RECORD whether "Ranger" and the tick are still there; the page must match what the box shows.

Checks: U3 decision 12, R9. Lessons: 3, 12, 28.

**F27 — The Plan line's landing into a fold** · Kestrel, Saber · D and P · Set-up: Saber gives a 142 man with a sign-in a Plan or View line that puts a bell line on Kestrel's bell landing on a man under "142" (the walker finds which bell line of U3's lands in a fold and names it; if none can be made through the app, say so).
- With "zzqq" typed, and "150" open by hand, tap that line. EXPECTED: search cleared; "▾ 142" open; his short row ringed and on screen; "▾ 150" as he left it; People and Waiting back.

Checks: R9, U3 R8. Lessons: 3, 5, 28.

---

## F. What one squadron's search may show of another's men

**F28 — A sign-in never moves a heading** · Kestrel on 149 · D and P.
1. "zzqq": picture.
2. "ad2" (Hunter's sign-in): the page must be the same picture as step 1 in every part — no People heading, no "142", "Nobody matches." alone.
3. Tick Pilots; "zzqq" then "ad2": again identical to each other, "Filter · 1" lit.
4. Tick the role tick "Plans 149" (Hunter passes it); "zzqq" then "ad2": identical. Then "hunter": he is found (People and "▾ 142").
5. "us": People with Osprey only (his sign-in is the page's own); no "142" heading, though Ranger's sign-in is "us".
6. Type "a", "ad", "ad2" a letter at a time and write which headings stand at each: "142" must stand only while a 142 callsign holds the letters (Blade, Nomad at "ad"), and go at "ad2".

Checks: D2730 Q9, R5, D2625, D2956's reading. Lessons: 1, 22, 32.

**F29 — A distinctive sign-in, with a positive control** · Saber, then Kestrel · D.
1. Saber on 142's page opens Ranger's row and changes his sign-in to zebra.quagga@mail (check the save lands; the string matches nothing else). Types "zebra" on 142's page: Ranger found on People.
2. Kestrel on 149's page types "zebra", then "quagga", then "zebra.quagga@mail": each "Nobody matches." alone, identical to "zzqq".
3. Hunter on 149's page (he knows 142's sign-ins as its admin) types "zebra": the same "Nobody matches." — the rule is the page's, not the viewer's.
4. Hunter on 142's page types "zebra": Ranger found.

Checks: R5, F11, D2625. Lessons: 25, 32.

**F30 — The other way round, and the third squadron** · Saber on 150's page; Mako on 150's page · D and P.
1. Saber on 150: "Osprey" → "▾ 149" open on Osprey only, no "142", no People heading. "us9" → "Nobody matches.". "ad9" → "Nobody matches.". "ad" → RECORD which rows (expect only callsign matches under "142": Blade, Nomad; Saber's own "ad" sign-in is 142's, not 150's page's).
2. Mako on 150: "Ranger" → "▾ 142" on Ranger ("also views 150"). "us" → "Nobody matches.". "mako" → People with Mako.
3. Saber on 142: "us9" → nothing under "149" ("Nobody matches."); "Osprey" → "▾ 149" on him; "us" → Ranger on People only.

Checks: R5, F12, D2629. Lessons: 1, 25.

**F31 — An archived man of another squadron, and a man posted from tomorrow** · Kestrel; Saber · D · Set-up: Saber archives one 142 man (callsign X, not Ranger); Saber posts Osprey out to 142 dated tomorrow through his row.
1. Kestrel on 149 types X: "Nobody matches." — no "142" heading (or, if other 142 men match the letters, X not among them).
2. Kestrel types "us9" today: Osprey still found on People (he is 149's today). RECORD his row's posting line.
3. Saber on 142 types "us9" today: "Nobody matches." or no Osprey by sign-in; "Osprey" finds him only where today's lists put him. RECORD.
- What the page shows tomorrow cannot be walked (no clock change) — named in the lessons list.

Checks: U3 V12, R5 "that day". Lessons: 25, 29 (part).

**F32 — Each kind of holder: who reaches the page and sees the folds** · Hunter, Ranger, Osprey, Mako · D and P.
1. Hunter on 149's page (Plan): the page as Kestrel's, the folds included; "Ranger" opens "142"; "zzqq" → "Nobody matches.". His own row on People: "Your own row can't be opened".
2. Hunter on 142's page (his own): folds "149", "150"; "Osprey" → "▾ 149".
3. Hunter picks 150 (View only): RECORD whether Admin → Users is offered at all; if a page shows, no folds and no other squadron's men may show, and no search may bring any.
4. Ranger (member; View of 149 and 150), on 142, 149 and 150: Admin → Users is not offered on any. RECORD what Admin shows him.
5. Osprey (149's member): the same on 149.
6. Mako picks 149 or 142 (holds nothing there): RECORD; no Users page of theirs.

Checks: D2629, D2635, D2381, D785. Lessons: 1, 12.

---

## G. Coming and going, measuring

**F33 — Leave the page and come back** · Kestrel · D and P (WebKit on P).
1. Type "Ranger", open "150"?—not possible while hidden; instead: open "150" by hand, type "Ranger", fold "▾ 142".
2. Go to Admin → Squadron config and back; then to the Schedule page and back; then (P) put the browser in the background and return.
- RECORD for each route: is the search still typed, are the folds as left. Whatever the box shows, the page under it must agree with it (never a typed search over a whole page, never an empty box over "Nobody matches."). Picture the first frame on return.
3. Sign out and Hunter signs in on 149's page: the search box is empty, every fold closed, the page whole.

Checks: "kept while the page is mounted"; lesson 10. Lessons: 10, 12.

**F34 — A long list hidden and shown: the page's height and scroll** · Saber on 142's page · D and P.
1. Scroll to the page's foot (below 60 rows). Type… (the search box is at the top: scroll up, type "zzqq"). EXPECTED: the page shrinks to one line; no blank scrolled area; the top bar is whole and nothing shows through it.
2. Clear: the list is back, scrolled to the top, columns lined up — "SIGN-IN" and "ROSTER" heads over their dots on every kind of row (own man, Plan holder, archived row in its fold).
3. On P flick to the very foot and back with "rl" typed and with no search.
4. Under "▾ 149" (short rows, no column heads): no column heads drawn anywhere while People is hidden.

Checks: F7, D1518 share, lesson 9. Lessons: 9, 15, 24.

**F35 — Keyboard on a phone, and the search's own ✕** · Kestrel · P.
- Tap the search box: the keyboard opens; the page does not zoom. Type "zzqq": "Nobody matches." is visible above the keyboard.
- Tap ✕: page back, RECORD whether the keyboard stays.
- Tap Filter with a search typed: the tick box opens fully on screen; tick Pilots; close.
- What only his iPhone can show (the keyboard's own push of the page, Apple's letters in the top row's fit at 402): named for his look.

Checks: D1557, lesson 6. Lessons: 6, 14, 28, 30.

**F36 — Undo and the search** · Kestrel · D.
- Type "Merlin", archive him (Archived opens on him). Press Undo in the top bar. EXPECTED: Archived line gone, "People · n" with Merlin, search still typed. Redo: Archived on Merlin again.
- "zzqq" typed, Undo of the archive: page stays "Nobody matches." alone; clear → Merlin on People.

Checks: D148, D2993. Lessons: 3.

**F37 — The words, read as their reader** · Kestrel · D and P.
- In every state of F06–F18 the only words the search adds are "Nobody matches.". Read it under two waiting requests (F10 step 2, typing the waiting man's own name): does it read as if the requests were not people? RECORD his likely reading and show him that one picture.
- "Nobody is waiting for access." never shows while a search is typed.
- Headings keep their whole counts in every picture ("People · n", "Archived · 1", "142 · N people").

Checks: D2992, N13 j, brief §4. Lessons: 33.

**F38 — The drawing check's pictures (host)** · Kestrel on 149, Saber on 142 · D and P.
Each built screen measured against its drawing, differences over about 2px listed with marked pictures side by side:
- `s2-07-{d,p}-nobody` — F06.
- `s2-06-{d,p}-search` — F07 (the group first under the top row; its block and jumps are U5's and U6's, not compared).
- `s2-10-{d,p}-waiting` — F04.
- `j6-d-A-149`, `j6-p-149`, `j6-d-A-142`, `j6-p-142`, `j6-d-A-fold` — F03.
- the core's drawing of the Add form's place — F04.
- `q1-rec-{d,p}-{nobody,osprey}` — F10.
- `q2-recA-{d,p}-{osprey,merlin,nobody}` — F12.
- `q3-rec-{d,p}-a` — F15.
- `q4-rec-{d,p}-{nobody,osprey}` — F17.
- Named departures to show him: the new rule above the folds against U3's `s2-21-*-master-foot`; the untuned gap under it; the Waiting rule kept between the requests and "Nobody matches." (the drawer's choice, in his answered picture).

Checks: D1494, D1495, D1424, decision 5. Lessons: 8, 22.

---

## The §7.11 lessons → where each is covered

1. States table — F06–F18 (search × tick × waiting × archived × form), F28, F32.
2. Drags and swipes at ordinary speed — cannot apply: U4 adds no drag or swipe; the flick to the foot is F34.
3. What tells him it happened / what is out of sight — F01, F07, F11, F19–F22, F24–F27, F36.
4. A window leaving the page working — F20 (the page behind an open row), F35 (Filter box over a searched page).
5. A row moved into sight at its resting place — F24, F27.
6. Handed to the phone itself — F35 (keyboard; his iPhone look named).
7. Steered frame by frame — cannot apply: nothing is animated or steered.
8. Approved drawing compared — F03, F04, F38.
9. Lists measured, heads over figures — F03, F08, F34.
10. Hidden and shown again — F33.
11. A reading that depends on how much fits — cannot apply: no reading here changes with zoom; the page's width is checked on every picture.
12. Every page a window opens from — F24–F27 (the landings), F32, F33.
13. A pinch — cannot apply: no pinch surface on this page.
14. Keyboard walk's boxes — F21 step 4, F35.
15. Bars over a scrolling area — F34 (the top bar; the phone's pinned search row is U6's, not built).
16. After a refusal at a box — F15 step 3 ("Nobody matches." then the tick changed and retyped); no new refusal is built.
17. Controls that show/hide/resize — F01, F04, F05, F07, F09, F13.
18. Print or download — cannot apply.
19. A window over another closed each way — F01 step 4 (Filter), F17 (form Cancel and Add).
20, 21, 26. Gestures — cannot apply; F35 names what only his phone shows.
22. Checked by what is drawn — F06, F28 (pictures compared, not the page's code), F38.
23. What a tap opens by the rulings — F24–F27. 23b. Side-by-side boxes — every picture (the rules at the head), F05.
24. Against the top bar, flicked to the foot — F34.
25. Made through the app's own controls in every place — F11, F14, F17, F19, F29, F30, F31.
27. Neighbouring controls measured — F04, F05, F11, F17.
28. Phone: what a press opens proved before scrolling — F01, F24, F26, F27, F35.
29. Reads today past midnight — cannot be walked (no clock change allowed): "callsign only for a man not on the page's roster that day" turning over at midnight for a man posted from tomorrow is left to a unit test with the world's `pastMidnight()`; F31 records today's side. The host should name that test or file it.
30. Phone taps pictured within 100 ms — the rules at the head; every P scenario.
31. A page scrolling inside itself at 125% — F34 on D (browser started at 125%); Admin's own inner scroll is not changed by U4.
32. A ruled word the build had to read — F03 (the new rule), F14, F16, F20, F25, F28–F29 (each reading marked, both sides shown to him).
33. Words read as their reader — F37.

Readings to show him, gathered: one Archived choice across squadrons (F14); a tick hiding the Archived line and its count (F16); the open row's group hiding with the search (F20); landings shutting the Archived fold for a man on the roster (F25); the rule above the folds and its gap (F03); the rule kept between waiting requests and "Nobody matches." (F10, F38); "Nobody matches." under a request bearing the typed name (F37); Hunter shown twice until U5 (F08).