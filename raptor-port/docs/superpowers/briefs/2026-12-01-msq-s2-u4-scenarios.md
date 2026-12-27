Model: Opus 5.5 (claude-opus-5-5). I read both lists whole, the designers' brief, the U4 build brief (head sections first), Pass 0, A and B reports, the full rows of D3092–D3095 and D350, U3's combined list (for its form), the questions' REPORT.md, u4-world.mjs and u4-stage.mjs. I checked every name, sign-in and search string against the test world, the 142 roster, the 149 seed and the seeded sign-ins. I checked the app's words and five behaviours in the page's code. I changed no file and started nothing.

# U4 walk: one combined list (Astra = A, Fable = F)

## Rules for both walkers
- **Who's who**, by callsign as the app shows it:
  - Saber: master admin, home 142.
  - Hunter: 142's admin, Plan of 149, View of 150.
  - Ranger: 142's member, View of 149 and 150.
  - Kestrel: 149's own admin.
  - Osprey: 149's member.
  - Mako: 150's own admin.
- **Sign-in names:** Saber `ad`, Hunter `ad2`, Ranger `us`, Kestrel `ad9`, Osprey `us9`, Mako `mako`. 142 also has seeded sign-ins `outlaw` (Outlaw) and `hex` (Hex).
  - Passwords are in the seed's list (`state/accounts.ts`). Mako, as an admin-added account, takes any password. They are not repeated here.
- **The rosters:**
  - 149's men: Condor, Falcon, Gannet, Harrier, Heron, Kestrel, Merlin (Pilot, CAT B, no sign-in), Osprey, Raven, Shrike.
  - 142: 61 men. Marlin is a 142 WSO (CAT A). Cotter, Ratchet and Widget are 142's Personnel. 149 has no Personnel.
  - 150: Mako only.
- **Headings with no search:**
  - 142's page: "People · 61".
  - 149's page: "People · 10", with 11 rows (Hunter stands there as a Plan holder and is not counted).
  - 150's page: "People · 1".
  - Folds read "142 · 61 people", "149 · 10 people", "150 · 1 person".
  - Walkers still read each heading before a scenario. The drawings' example numbers are never the expected ones.
- **The base world, built through the app** (as `u4-world.mjs` did; the host's saved copies made by presses may be reused, never `?fresh=1`):
  1. Saber: Admin → Squadrons → "+ New squadron" 150, first admin Kestrel (the form needs one).
  2. Pick 150 → Admin → Users → "+ Add a person": Mako, Pilot, CAT B, sign-in `mako`, Role Admin.
  3. On 150's page, set Kestrel's access to 150 to None.
  4. Pick 142: give Hunter Plan of 149 and View of 150; give Ranger View of 149 and of 150.
- **Set-ups used below:**
  - **"Two requests"**: on the sign-in screen, two unused sign-ins each press "Request access", asking 149: `nova@mail` as Nova (NV, Pilot) and `blaze@mail` as Blaze (BZ, WSO). Each signs out after.
  - **"Merlin archived"**: Kestrel opens Merlin's row on 149 and presses Archive.
  - **"Disposable"**: a man added through "+ Add a person" with a callsign starting "Walk".
  - **Cleaning up:** each set-up is undone through the app (Restore, Delete, None) or re-checked before the next scenario.
- **Search strings, checked against every callsign, sign-in and request** (a page matches its own men by callsign or sign-in, every other squadron's men by callsign only):

| String | 149's page | 142's page | 150's page |
|---|---|---|---|
| `zzqq`, `Viper`, `Nova`, `Blaze`, `Walk…` | nobody (requests never match) | nobody | nobody |
| `Ranger` / `Range` | Ranger under 142 | Ranger | Ranger under 142 |
| `Saber` | Saber under 142 | Saber | Saber under 142 |
| `Osprey` | Osprey | Osprey under 149 | Osprey under 149 |
| `Merlin` / `Merli` | Merlin (not Marlin) | nobody | nobody |
| `Mako` | Mako under 150 | Mako under 150 | Mako |
| `rl` | Merlin, plus Marlin under 142 | Marlin, plus Merlin under 149 | Marlin under 142, Merlin under 149 |
| `hunter` | Hunter on People and under 142 | Hunter | Hunter under 142 |
| `ad` | Kestrel (`ad9`), plus Blade and Nomad under 142 | Saber, Hunter, Blade, Nomad | Blade and Nomad under 142 |
| `us` | Osprey (`us9`) only | Ranger (`us`) only | nobody |
| `ad2` | nobody | Hunter | nobody |
| `us9` | Osprey | nobody | nobody |
| `z` | Zenith and Zulu under 142 | Zenith, Zulu | Zenith, Zulu under 142 |
| `er` | Harrier, Heron, Hunter (and Merlin: on People when live, in Archived when archived), plus 14 under 142 | 14 men | 14 under 142 |

  - The 14 men `er` finds on 142: Basher, Cinder, Cotter, Cutter, Drifter, Hunter, Jester, Ledger, Otter, Ranger, Reaper, Ryder, Saber, Sidewinder. With Pilots ticked: Drifter, Hunter, Jester, Ranger, Reaper, Saber, Sidewinder.
  - The walker re-checks a string after any man or request is added.
- **Not allowed:** the browser's developer tools (D2955), changing stored data by hand, changing the PC's clock. People take turns in one tab, signing out and in.
- **Not in scope:**
  - Step KR (D2825) is not built. Anything KR would change is **RECORD**: write what the screen shows, with a picture. It is not pass or fail.
  - U5 and U6 are not built: no Outgoing, Incoming or "From other squadrons" blocks, no "shown once", no jumps.
  - A fault only in data already stored is not a finding (D56). No scheduler who is not an admin (D785).
- **(reading)** marks the orchestrator's or the builder's reading. It is checked as built and shown to him.
- **Pictures:**
  - Phone (P), every tap: one picture within about 100 ms of lifting the finger, pointer left in place, then the settled picture. Picture whatever a press opens before scrolling to it (lessons 28, 30).
  - Desktop (D): a settled picture after each press.
  - Crop every picture to what matters.
  - On every picture: boxes side by side are one height and one line (23b), and the page is never wider than the window.
- **Drawings:**
  - In `raptor-port/docs/mock/2026-11-25-msq-pick-guard-q3/drawn/`.
  - His answered drawings are in `raptor-port/docs/mock/2026-11-30-msq-s2-u4-questions/`.
  - Use their look, never their example numbers.
- **Walker D:** desktop 1536 wide, browser started at 125% Windows scaling. **Walker P:** phone 402 wide, WebKit, touch.

## Run order
- **Walker D:** PU-D → U01 U02 U03 U04 U05 U06 U07 U08 U09 U10 U11 U12 U13 U14 U15 U16 U17 U18 U19 U20 U21 U22 U23 U24 U25 U26 U27 U28 U29 U30 U31 U32 U33 U34 U35 U36 U37 U38 U41 U42 U44 U45 U46 → last, in a fresh copy of the base world: U14m U39 U40 → U47 only if a natural midnight falls inside the run.
- **Walker P:** PU-P → U01 U02 U03 U04 U05 U06 U07 U08 U09 U10 U11 U12 U13 U14 U15 U16 U18 U19 U20 U21 U22 U23 U24 U25 U26 U27 U28 U29 U30 U31 U32 U33 U34 U35 U36 U37 U38 U41 U42 U43 U45 U46 → last, fresh world: U14m U39 → U47 as above.
- **In both runs:** all but the ones below.
- **Desktop only:** U17, U40, U44. **Phone only:** U43.
- **Too long for one helper.** As listed, each run is about 4–5 hours, past the 2–3-hour target. These carry least for U4 and can go to a third walker (desktop, Walker E, starting with PU-D):
  - U27–U32: the one-door everyday tasks, which U4 changes only through the search.
  - U26 (RECORD only) and U44.
  - That leaves Walker D about 3 hours.
  - On the phone, the same group (U26–U32) can go to a fourth helper (Walker Q, starting with PU-P).
  - U20 is the biggest single scenario (about 45 minutes). Keep it whole on D. If P is still long, P can run its `zzqq`, `Ranger`, `er` and `Merlin` rows only, named as a cut in the evidence sheet.

---

## PU-D / PU-P: the plain-user round, first in each run [F01, A01, D1557]
Signed in: Kestrel on 149's page. Set-up: base world, nobody waiting, no archived man.
1. Admin → Users. Top to bottom you should see:
   - the top row (search · Filter · "+ Add a person");
   - "Waiting for access" with "Nobody is waiting for access.";
   - a rule;
   - "People · 10" (plain words, no arrow), column heads, 11 rows A to Z;
   - a rule;
   - "▸ 142 · 61 people", then "▸ 150 · 1 person";
   - no "Archived" line.
2. Press "People · 10", including where an arrow would stand → nothing folds.
3. Open and close "▸ 142", then "▸ 150".
4. Filter: open it and close it with its button; open it and close it with a press outside; open it and close it with Escape. Focus returns to Filter.
5. Tick Pilots → "Filter · 1" lit; "Showing 6 of 11 · Clear" under "People · 10". Press that line's "Clear" → the tick and the line are gone.
6. Type "Osprey" → only the top row, "People · 10", column heads and Osprey's row. No Waiting, no rules, no folds.
7. Clear the search with the box's ✕ (P) and by deleting the letters (D) → step 1's page, whole.
8. Open Osprey's row, then Cancel. Kestrel's own row carries a "you" tag. A press on it opens nothing. On D, hovering it reads "Your own account — another admin can change it".
9. "+ Add a person" → the form opens and its opener leaves the top row. Cancel → the opener is back.
10. Archive Merlin → "People · 9".
    - "▸ Archived · 1" stands between People's list and the rule above the folds, with no rule between People and Archived.
    - Open Archived, open Merlin's row, close the row, fold Archived.
11. Open Merlin's archived row, pick a Post in date, Restore → the Archived line is gone; "People · 10".
- **EXPECTED throughout:**
  - Every control that opens also closes.
  - Nothing opens out of sight.
  - The page never scrolls sideways.
  - The top bar never shows the page through it while scrolling.

Rulings: D1557, D2652 N13 k, D2647, D322. Lessons 1, 3, 17, 28, 30.

---

## A. The world, who reaches the page, the order

**U01: the world and starting counts** (D and P) [A01]
Signed in: Saber, then each of the six.
- Pick 142, 149 and 150 in turn → "People · 61", "People · 10" (11 rows), "People · 1" (Mako).
- Each page, search empty and no ticks: "Waiting for access" with "Nobody is waiting for access.", People, the other squadrons folded below, no Archived heading.
- Sign in as each of the six → the right person and home squadron.
- Before each later set-up, write the counts down. Every man added, archived, restored or deleted accounts for the change.

Rulings: the scenario brief's cast and limits; D1557, D2955. Lessons 1, 23, 25, 33.

**U02: 142's and 150's pages** (D and P) [F02, A03]
1. Saber on 142: the order is the plain round's. The folds are "▸ 149 · 10 people" then "▸ 150 · 1 person".
   - RECORD whether any fold opens by itself (see clash C2).
2. Saber types "Osprey" → only "▾ 149 · 10 people", open on Osprey's short row, straight under the top row. No rule above it, no People heading, no "▸ 150".
3. Clear → everything is back.
4. Saber picks 150, then Admin → Users → "People · 1" (Mako). Folds: 142, then 149.
5. Mako on 150 → "People · 1", his own row tagged "you" and not openable. Folds 142, then 149 (RECORD the order).
6. Mako types "Mako" → People only. Types "zzqq" → "Nobody matches." alone. Clear.

Rulings: D1557, R1, D2730 Q1, D2631. Lessons 1, 25.

**U03: who reaches each squadron's Users page** (D and P) [A02 + F32]
Signed in: all six, taking turns. Set-up: base world.

| Person | 142 | 149 | 150 |
|---|---|---|---|
| Saber | Users | Users | Users |
| Hunter | Users | Users (Plan) | View only; no Users |
| Ranger | member; no Users | View only; no Users | View only; no Users |
| Kestrel | no access | Users | no access |
| Osprey | no access | member; no Users | no access |
| Mako | no access | no access | Users |

- On each page without Users: RECORD what Admin shows. Try the ordinary navigation → no Users list, folds or editing controls appear.
- Hunter on 149: the page is Kestrel's, folds included.
  - "Ranger" → "▾ 142" on Ranger; "zzqq" → "Nobody matches." alone.
  - His own row on People: "you", not openable.
- Hunter on 142: folds 149 and 150; "Osprey" → "▾ 149" on Osprey.
- On every Users page, search a home man and a foreign man → whole row against short row, Saber included.
- Kestrel opens "▾ 150" → Mako's short row → Plan → Save.
  - Mako → 149's Users is now his. On that page "▸ 150" stands before "▸ 142". 142 is still closed to him.
- Kestrel sets Mako to None → Mako no longer reaches 149's Users.

Rulings: D2635, D2626, D2629, D2730 Q1/Q8–Q10, D2381, D785. Lessons 1, 12, 23, 25, 33.

**U04: the order, "People" plain, whole counts, the rule above the folds** (D and P) [A03 + F03]
Signed in: Kestrel on 149; Saber on 142 and 150. Set-up: Merlin archived (restore him after).
1. No search, top to bottom:
   - the top row; Waiting; a rule;
   - "People · 9" in the small-heading look, then its list;
   - "▸ Archived · 1";
   - one rule;
   - "▸ 142 · 61 people", "▸ 150 · 1 person".
   - **Never** a rule between People and Archived, never two rules touching, never a rule first under the top row or last on the page.
2. Press "People · 9" → nothing folds. On D, Tab does not stop on it as a button.
3. Open and close each fold → counts stay "142 · 61 people", "150 · 1 person", "Archived · 1".
4. Open Archived → its rows have Sign-in and Roster columns. The foreign short rows have neither.
5. Saber on 142 → folds 149, 150. On 150 → 142, 149.
6. Measure beside `j6-d-A-149-crop`, `j6-p-149-crop`, `j6-d-A-142-crop`, `j6-p-142-crop`, `j6-d-A-fold-crop`, `j6-p-fold-crop`.
   - U5's and U6's parts are not compared.
   - **RECORD** the gap under the rule above the folds (the builder left it untuned).
   - That rule is new. Show it beside `s2-21-d-master-foot` and `u6-d-folded`, which have none (reading: show him).
7. No Outgoing, Incoming, "From other squadrons" or jumps.

Rulings: D2650, D2652 N4/N13 k, D2730 Q1, D322, R1–R2, decision 1. Lessons 8, 9, 17, 23, 27, 32, 33.

**U05: Waiting's gap and the Add form's place** (D and P) [F04]
Set-up: two requests.
1. No search → measure the Waiting heading's distance under the top row beside `s2-10-{d,p}-waiting`. U4 adds 6 px, only here.
2. Open "+ Add a person" → measure the form's place beside `s1-add2-a-{d,p}`. It must be unchanged from before U4.
3. With the form open, Waiting follows the form's own rule. RECORD its gap. Nothing jumps by more than the form's own height when the form opens or shuts.
4. Cancel → the Waiting heading is back exactly at step 1's place.

Rulings: brief F8, D1494, decision 5. Lessons 8, 17, 27.

**U06: the top row never moves** (D and P) [F05, A30]
Set-up: two requests, Merlin archived.
- Measure the search box, Filter and "+ Add a person" with no search.
- Measure again at "Osprey", "Merlin", "Ranger", "zzqq", Pilots ticked with "Ranger", and cleared → **all three boxes identical** in every state.
- Tick and untick Filter → its box: RECORD.
- Open and close Add → the approved change only: on D the search widens into the opener's space; on P search and Filter stay above the form. Tell this apart from any unintended movement.
- Never a sideways scroll. On P, typing does not zoom the page.

Rulings: lesson 27 as a rule; D487. Lessons 17, 23b, 27.

---

## B. The search, state by state

**U07: nothing matches, the plainest case** (D and P) [F06 + A04]
Signed in: Kestrel on 149. Set-up: base world.
1. Type "zzqq" → under the top row, one line only: "Nobody matches."
   - No "Waiting for access", no "Nobody is waiting for access.", no People heading, no column heads, no rule, no fold.
   - Compare `s2-07-{d,p}-nobody`.
2. Type a letter at a time:
   - "z" → "▾ 142 · 61 people" on Zenith and Zulu only.
   - "zz" → collapses to the one line. No flicker in between.
3. Clear → the whole page.
4. Three spaces only → the no-search page: nothing hides, no "Nobody matches."
5. "OSPREY" and " osprey " → Osprey found, each time.

Rulings: D2647, R4. Lessons 1, 8, 22.

**U08: one group at a time** (D and P) [A04 + F07]
Set-up: open "▸ 150" by hand; leave 142 closed.
1. "Ranger" → straight under the top row, "▾ 142 · 61 people" open on Ranger's short row alone.
   - No rule above it.
   - No People heading, column heads or Showing line.
   - No Waiting, no 150, no Archived, no "Nobody matches."
   - Compare `s2-06-{d,p}-search` for the look of a group standing first.
2. "Osprey" → "People · 10", its column heads and Osprey's row only.
3. "Mako" → "▾ 150 · 1 person", open on Mako only.
4. "zzqq" → U07's one line.
5. Clear → Waiting and People are back; "▾ 150" open and "▸ 142" closed, as left.
6. "Range" → Ranger again.

Rulings: D2647, D2652 N13 j, R3–R5. Lessons 1, 3, 17, 22, 28.

**U09: folding a group that matches never means nobody matches** (D and P) [A05 + F07]
Run once with 142 closed before the search, once with it open.
1. "Ranger" → "▾ 142" open on Ranger.
2. Press "▾ 142" → it stays on screen as "▸ 142 · 61 people", closed. Ranger hidden. **No "Nobody matches."**
3. Reopen it → Ranger is back.
4. Fold it again, then change the search ("Range", or add a letter and delete it) → it opens on Ranger again.
5. Clear → 142 as it was before the search: closed in the first run, open in the second.

Rulings: D2647, brief F4, R3. Lessons 1, 3, 17, 27.

**U10: matches in People and in a fold together; Hunter in two places** (D and P) [F08 + A05]
1. "rl" → "People · 10" with Merlin only; one rule; "▾ 142 · 61 people" open on Marlin only. No Waiting, no 150.
2. "hunter" → People with Hunter's row; the rule; "▾ 142" on Hunter's short row.
   - Fold "▾ 142" → People's Hunter stays. Both counts unchanged.
3. Open Hunter on People, then press his copy under 142 → only the copy just pressed has an editor.
4. "ad" → People: Kestrel only. "▾ 142": Blade and Nomad only, never Saber, never Hunter.
5. Rows inside each group stay A to Z.

(reading) Hunter is shown in both places until U5: orchestrator's decision 2. Show him.
Rulings: D2647, D322, D2730 Q6/Q9, R1, R5, R6. Lessons 1, 9, 32.

**U11: the folds he set come back as he left them** (D and P) [F09]
1. Open "▸ 150"; leave 142 folded; "Ranger" → 150 is gone; 142 opens on Ranger.
2. Clear → "▾ 150" open, "▸ 142" folded.
3. Open 142 by hand; "Ranger"; press "▾ 142" (it folds); clear → "▾ 142" open (his choice before the search).
4. "Osprey" (no fold matches); clear → both folds as before this step.

Rulings: R3 ("as he left it"), V35. Lesson 17.

**U12: Filter alone, with a search, and its two Clears** (D and P) [A06 + F15]
Signed in: Kestrel on 149; "▸ 142" open.
1. Tick Pilots:
   - The panel stays open; "Filter · 1"; "Showing 6 of 11 · Clear" under "People · 10".
   - Close the panel by its button, by a press outside, and by Escape, reopening between → the ticks remain.
2. "Ranger" → "Filter · 1" lit; no People heading, no Showing line, no "Nobody matches.", no Waiting, no 150; "▾ 142" on Ranger alone, under the top row. Compare `q3-rec-{d,p}-a`.
3. Untick Pilots with "Ranger" still typed → the same page, Filter unlit.
4. Tick WSOs with "Ranger" typed → "Nobody matches." alone, one line; "Filter · 1" lit.
5. Swap WSOs for Pilots and clear the search → "Showing 6 of 11 · Clear" returns. Press its Clear → the ticks go; the search is unchanged.
6. Pilots with "Osprey" → "People · 10", a Showing line, Osprey.
   - RECORD its figures. Expect "Showing 1 of 1 · Clear": the "of" counts the search's matches, a known lead filed with U3, not a U4 finding.
   - Press the line's Clear → the tick goes; Osprey still shown; search still typed.
7. Personnel, no search → "People · 10", "Showing 0 of 11 · Clear", column heads, "Nobody matches." inside People.
   - Waiting, the rules and the folds all stay.
   - "▾ 142" shows Cotter, Ratchet and Widget.
8. Personnel with "zzqq", then with "Ranger" → "Nobody matches." alone, one line.
   - Filter's "Clear all" → Ranger appears under "▾ 142"; the search stays.
   - Clear the search → step 7's page is back (re-tick Personnel first).
9. Tick several Seat choices, then Seat with CAT with Role → choices in one group add up; different groups each apply; the button counts ticks, not rows.

(reading) Show him: "People · 10" over "of 11", and the "of" following the search.
Rulings: D3094 (both halves), D2654, R4–R5. Lessons 1, 4, 8, 16, 17, 19, 27, 32, 33.

**U13: waiting requests stay whole through every search** (D and P) [A07 + F10]
Set-up: two requests.
1. No search → "Waiting for access" with both requests, e.g. "nova@mail asked as Nova · NV · Pilot · CAT OCU · …". Each has "Give access" and "Refuse".
2. "zzqq" → both requests in full; a rule; "Nobody matches." alone. Compare `q1-rec-{d,p}-nobody`.
3. "Nova", then "nova@mail", then "Blaze" → the same as step 2. A request is never a match, and no request is hidden.
4. "Osprey" → both requests; a rule; "People · 10"; Osprey. Compare `q1-rec-{d,p}-osprey`.
5. "Ranger" → both requests; **one** rule; "▾ 142" on Ranger. Never two rules in a row.
6. Tick WSOs, then Personnel → neither request is filtered.
7. Clear → the whole page.

Rulings: D3092, D3094, R1 (one rule). Lessons 1, 3, 8, 22, 25, 33.

**U14: Give access and Refuse while searching** (D and P) [A08 + F11]
Set-up: two requests.
1. "Give access" on Nova → New person, her fields, Role, Post in.
   - Change a box. Switch between "On the roster" and "New person" → each mode keeps its choices.
2. "zzqq" → her opened request and what he typed are unchanged; the rule; "Nobody matches."
3. Cancel and reopen → it starts afresh from the request.
4. Open Nova's, then Blaze's → only Blaze's form is open; Nova's is still unanswered.
5. Clear; type "Nova"; finish Give access as a new person:
   - The note reads "Nova added — nova@mail can sign in now".
   - Her request leaves Waiting; "People · 11" with Nova's row; "Nobody matches." gone; Blaze's request still above with its rule.
6. Refuse Blaze with "Nova" still typed → the Waiting heading and its rule go; People with Nova stands straight under the top row; no "Nobody is waiting for access."
7. Clear → "Waiting for access" and "Nobody is waiting for access." are back.
8. Sign in as nova@mail → Nova, 149. Blaze's sign-in → no access (RECORD what she sees).
9. Clean up: Kestrel deletes Nova (two presses) → "Nova deleted"; "People · 10".

**U14m (last, fresh world):** a third sign-in requests 149 as "Merlin" (Merlin live, no sign-in).
- Give access opens on "On the roster" with Merlin; Give access → "<sign-in> can sign in now".
- "People · 10" unchanged. Sign in as that sign-in → Merlin.

Rulings: D3092, D2821, D322, D166. Lessons 3, 12, 16, 17, 19, 25, 27, 28, 33.

**U15: the Archived fold while searching, and his choice kept** (D and P) [A09 + F12 + F13]
Set-up: Merlin archived ("People · 9", "▸ Archived · 1").
1. No search → "▸ Archived · 1", closed.
2. "Osprey" → People with Osprey; no Archived line. Compare `q2-recA-{d,p}-osprey`.
3. "Merlin" → straight under the top row, "▾ Archived · 1" open on Merlin, with its column heads and its "Archived … by Kestrel" line.
   - No People heading, no rule, no folds, no "Nobody matches."
   - Compare `q2-recA-{d,p}-merlin`.
4. "zzqq" → "Nobody matches." alone; no Archived. Compare `q2-recA-{d,p}-nobody`.
5. "rl" → Archived on Merlin; one rule; "▾ 142" on Marlin.
6. Clear → Archived closed, as left.
7. Open Archived by hand; "Osprey" (it hides); clear → still open.
8. Fold it by hand; "Merlin" (it opens on him); clear → folded.
9. "Merlin", then press "▾ Archived · 1" → it stays on screen as "▸ Archived · 1"; no "Nobody matches." "Merli" → it opens again.
10. Archived open by hand; "Merlin"; fold it during the search; clear → open (his choice before the search).

Rulings: D3093, R3a, brief A5, the Fable R7 pin. Lessons 1, 8, 17, 22, 27.

**U16: a tick that hides the archived man** (D and P) [F16 + A09]
Set-up: Merlin archived (a pilot).
1. WSOs, no search → the Archived line goes (as before U4).
2. "Merlin" → "Nobody matches." alone; "Filter · 1" lit.
3. Untick → "▾ Archived · 1" open on Merlin.
4. Pilots, no search → "▸ Archived · 1", in his remembered state.
5. Add and archive a disposable 149 WSO (Walkwso) → "Archived · 2".
   - "Merlin" → the heading still reads "Archived · 2", not the number of matches.
   - WSOs ticked, no search → "Archived · 1".
   - Clean up: delete Walkwso.

(reading) The Archived count and presence follow the ticks: the orchestrator's answer 2 in Pass 0. Show him.
Rulings: D3093, Pass 0 C.5. Lessons 1, 17, 25, 32.

**U17: one Archived choice across squadrons** (D) [F14] (reading)
Signed in: Saber. Set-up: Merlin archived on 149; a disposable 142 man (Walk142) added and archived by Saber on 142.
1. On 149's page, open Archived. Pick 142 → RECORD whether 142's Archived fold is open though he never opened it there. The build keeps one choice whatever the squadron (the builder's reading). Show him.
2. With "Merlin" typed on 149, pick 142.
   - RECORD whether the search is kept (U3: an ordinary pick keeps search and ticks).
   - If kept: 142's page shows "Nobody matches." alone. 149's archived man never shows on 142's page.
3. Clean up: delete Walk142.

Rulings: R3a, D2654 E8. Lessons 12, 25, 32.

**U18: "+ Add a person" open while searching** (D and P) [A18 + F17]
Signed in: Kestrel on 149; Hunter on 149 for step 11.
1. Open the form → its opener leaves the top row. Fill:
   - Callsign/Name "Viper", Initials "VP", Pilot, CAT C;
   - sign-in `viper@mail`, Role Member;
   - a chosen Post in date.
2. Search "Viper" → the form whole, as typed; its own rule; "Nobody matches." alone.
   - Compare `q4-rec-{d,p}-nobody`. On P the Add button is not in the top row.
3. "Osprey" → the form; its rule; "People · 10"; Osprey. Compare `q4-rec-{d,p}-osprey`.
4. "Ranger" → the form; its rule; "▾ 142" on Ranger. One rule only.
5. Clear → the whole page under the form; every field and the date unchanged.
6. With two requests and Merlin archived → the form, its rule, Waiting, a rule, then the matching groups.
7. Empty the sign-in → Role disappears; the button reads "Add person". Put the sign-in back → Role returns; "Add person and sign-in".
8. Seat Personnel → CAT greyed, reading "None — personnel". Back to Pilot and pick a CAT.
9. Search "Viper" and press "Add person and sign-in":
   - The note reads "Viper added — viper@mail can sign in now".
   - "People · 11" with Viper's row; "Nobody matches." gone; the search still reads "Viper".
   - **RECORD the form after the add:** open and emptied for the next man (A; the page's code says so), or closed (F)? See clash C1.
10. Clear and close the form. Open it, type a callsign, search "zzqq", press Cancel:
    - The form closes; "Nobody matches." alone; the opener is back.
    - Reopen → blank, with today's Post in. Repeat, closing with Escape.
11. As Hunter on 149 → Admin cannot be chosen. RECORD the grey sentence explaining who may make a 149 admin (reading: show him).
12. Clean up: delete Viper.

Rulings: D3095, D2726, D2806, D2826, R3/R7. Lessons 1, 3, 8, 14, 17, 23b, 25, 27, 28, 32, 33.

**U19: everything at once** (D and P) [F18]
Set-up: two requests; Merlin archived; the Add form open with a callsign typed; Pilots ticked.
1. "zzqq" → the top row ("Filter · 1" lit); the form; its rule; Waiting with both requests; a rule; "Nobody matches." Nothing else.
2. "Merlin" → the form; its rule; the requests; a rule; "▾ Archived · 1" on Merlin. No People heading, no Showing line.
3. "rl" with Pilots ticked → as step 2. **No "▾ 142"**: Marlin is a WSO, so the Pilots tick hides him (corrected from F; see Corrections).
   - Untick Pilots → as step 2, then one rule and "▾ 142" on Marlin.
4. Clear the search and untick → everything is back; the form's typing kept; Archived closed.

Rulings: D3092–D3095 together, R1. Lessons 1, 27.

**U20: the full combination round** (D and P; the largest) [A10]
Signed in: Kestrel on 149; repeat the access-sensitive rows as Hunter and Saber.
- **Set up, through the app, every combination of:**
  - Filter clear / Pilots;
  - nobody waiting / two requests;
  - Merlin live / Merlin archived;
  - Add shut / Add open, every field filled;
  - no open row / an unchanged open row / an open row with an unsaved change;
  - folds open / closed before the search;
  - Archived open / closed where present.
- Re-check each set-up before the next combination.

| Search | Groups below any Add form and Waiting |
|---|---|
| empty | People; Archived if present and passing the ticks; both folds |
| `Osprey` | People with Osprey |
| `Ranger` | "▾ 142" with Ranger |
| `Merlin` | People if live; Archived if archived |
| `Hunter` | People and "▾ 142", each with Hunter |
| `Mako` | "▾ 150" with Mako |
| `er` | People and "▾ 142"; Archived too when Merlin is archived |
| `zzqq` | exactly one "Nobody matches." |

- **For `er` with Merlin archived:**
  - No ticks → People: Harrier, Heron, Hunter. Pilots → Harrier, Hunter.
  - The heading stays "People · 9". With Pilots, the line reads "Showing 2 of 3 · Clear" (the lead filed with U3; RECORD).
  - "Archived · 1" with Merlin.
  - "▾ 142 · 61 people". Pilots leaves Drifter, Hunter, Jester, Ranger, Reaper, Saber, Sidewinder.
- **At every row of the table:**
  - Waiting is there with every request, or gone while searching when empty.
  - The Add form keeps every field and date.
  - An unmatched group's heading, columns and rows are all gone.
  - Fold each matching group by hand → its heading and count stay; that alone never brings "Nobody matches."
  - Change the search, then clear → the folds reopen for the new search; clearing restores the choices made with no search (except U25's deliberate fold over an editor).
  - Clearing Filter keeps the search.
  - Hide the edited row's whole group, then clear → as U22–U24.

Rulings: D3092–D3095, R1–R7, decisions 2–3, Pass 0 answers 2–3. Lessons 1, 3, 17, 22, 27, 32.

**U21: archive, restore and delete while a search is typed** (D and P) [F19]
1. "Merlin" (People with Merlin). Open his row and press Archive → People goes; "▾ Archived · 1", open on Merlin, stands under the top row. No "Nobody matches."
2. Open his archived row, pick a Post in date, Restore → the Archived line goes; "People · 10" with Merlin.
3. Add a disposable 149 man, Walkdel, with no sign-in. Search "Walkdel"; archive him; then press Delete twice on his archived row → "Walkdel deleted"; "Nobody matches." alone.
4. Clear → "People · 10"; no Archived line.

Rulings: D3093, D322. Lessons 3, 25.

---

## C. An open row and the search

**U22: a short row's unsaved access survives its group hiding** (D and P) [A11 + F20]
Signed in: Hunter on 149; repeat as Kestrel.
1. Open "▸ 142", then Ranger's short row. Pick None without saving → the row shows the unsaved choice.
2. "zzqq" → "Nobody matches." alone. No grey note anywhere, no empty 142 heading kept, nothing saved.
3. Clear → "▾ 142" open; Ranger's row open with None picked. Cancel → he still reads "also views 149".
4. Repeat, with "Osprey" → 142 hidden; People with Osprey; no note. Clear → as step 3.
5. Repeat, but after clearing press Save → "Saved". Reopen → None. Sign in as Ranger → 149 is not available. Clean up: Kestrel gives View back.
6. Repeat with the Add form filled and a Give access open → their typing survives too.

(reading) Decision 3 as narrowed: the whole group hides with the row held. Show him.
Rulings: D2647, D2730 Q9/Q13, D3095, D2821, R7. Lessons 1, 3, 4, 17, 25, 32.

**U23: a whole row on People hidden by the search** (D and P) [A12 + F21]
Signed in: Kestrel on 149.
1. Open Osprey; change his sign-in to an unused `walk9@mail` without saving. "Ranger" → People, its columns and Osprey's editor go; "▾ 142" on Ranger. No note.
2. Clear → Osprey's row open with the typed sign-in. Cancel and reopen → `us9`.
3. Repeat step 1; open Ranger's short row while Osprey's is hidden → Ranger's opens.
   - Clear → Osprey's row closed, unchanged, no note (one opened row a page). RECORD exactly.
4. Open Hunter's short row on People; pick View without saving. "Ranger" → People and Hunter's draft hidden. Clear → the draft is back.
   - Press Hunter's copy under "▾ 142" → it opens afresh; People's editor closes; nothing saved.
5. Repeat step 1, then Escape (D) → RECORD what closes and where focus lands. It must land on something on screen (at least the search box).
6. With the row in view, close it by a row press, by Cancel and by Escape, each separately.

Rulings: D2821, R6–R7, decisions 2–3. Lessons 3, 12, 14, 17, 22, 28, 32.

**U24: an archived row's typing, through the search and its own fold** (D and P) [A13 + F22]
Set-up: Merlin archived. Open Archived, then Merlin's row; type "Walkmerlin" in Callsign/Name and pick a Post in date.
1. "Osprey", then "zzqq" → Archived hides; no note.
2. Clear → Archived and Merlin's editor are back with "Walkmerlin" and the date.
3. No search: fold Archived over the open editor and reopen → the typing stays. (The Archived fold does not cancel, unlike U25.)
4. "Merlin"; fold "▾ Archived · 1" → "▸ Archived · 1"; no "Nobody matches." Reopen → both fields kept.
5. Search the unsaved new name "Walkmerlin" → RECORD. Expect "Nobody matches.": the list still knows him as Merlin. Clear → the typing stays.
6. Press "Save name" → "Renamed Walkmerlin". "Merlin" still finds him (part of the name).
   - Rename to "Walkhawk" under the search "Merlin" → Archived goes, with no note.
   - Clear → "Walkhawk"; RECORD the chosen date.
7. Cancel and reopen → the saved name stays; the unsaved date is dropped.
8. Clean up: rename back to "Merlin" with "Save name".

Rulings: D322, D3093, R3a, R7, the coordinator's pin. Lessons 3, 16, 17, 25, 32.

**U25: folding a squadron heading over an open row cancels it** (D and P) [A14 + F20 step 5]
Signed in: Hunter on 149; repeat as Kestrel. Set-up: "▸ 142" open, Ranger's short row, None picked, not saved.
1. "Saber" → "▾ 142" open on Saber alone; Ranger's row out of sight; People and 150 hidden.
2. Press "▾ 142" → it folds; no note; Ranger's choice is cancelled.
3. Clear → "▸ 142" stays folded.
4. Reopen 142 and Ranger → View saved, not None.
5. Repeat with Ranger in view (no search) when the heading is pressed → the same cancel.
6. Repeat with nothing changed → folding the heading still closes the editor.
7. "Osprey" instead → 142 is gone, so there is no heading to press. Do not use a hidden control instead.

Rulings: D2654 E9h, R7, Pass 0's corrected case. Lessons 1, 17, 23, 27, 32.

**U26: unfinished work at navigation: RECORD only (KR not built)** (D and P) [A27 + F23]
Signed in: Hunter, then Saber.
- **Set up separately, each with the row in view and with its whole group hidden by "zzqq":**
  - a changed whole row;
  - Ranger's changed short row;
  - a changed archived row;
  - a filled Add form;
  - a changed Give access.
- **Then press, each in turn:** a squadron pick (F: Hunter, Ranger's row at None on 149, "zzqq", pick 142), the member-view switch, another page, a cross-squadron bell line, "Edit on 142 →", and Undo where offered.
- **RECORD:**
  - refused or carried on;
  - the exact note;
  - squadron and page before and after;
  - the search and ticks;
  - what work remains, and what typing was dropped.
  - Then go back to 149 and clear → RECORD.
- **Firm (U4):**
  - On the same squadron, opening another row or another request's Give access → the new one opens with no blocking question; the replaced draft is not saved.
  - Clearing without navigating → U22–U24 hold.
- RECORD an opened but unchanged row separately.

Rulings: D2821, D2825, R7–R8. Lessons 1, 3, 12, 23, 32, 33.

---

## D. Everyday tasks on the page (D1557)

**U27: add people end to end, from both doors** (D and P) [A19]
Signed in: Kestrel on 149; Saber on 150; then the new members.
- Users' "+ Add a person" and Quals' "+ Add person" → the same form, on screen before any scroll or typing.
- Add three disposables: a Pilot with a sign-in, a WSO without one, and a Personnel man → each belongs to the page's squadron; People's count goes up by one each.
- With the new callsign in the search → People with the new row.
  - With "zzqq" left typed → "Nobody matches." stays, and the note still says he was added: "<cs> added — <sign-in> can sign in now", or "<cs> added to the roster — set flight and quals on the Quals page".
- After each add, RECORD the form (clash C1). Cancel the form → the opener is back; no second man.
- Quals: seat, CAT and initials right. Leave War: he counts from the chosen Post in.
- Sign in as the one with a sign-in → the right person and home.
- The one without: RECORD the words his row shows for no sign-in, and its grey dot.
- Clean up: delete all three.

Rulings: D1557, D322, D3095. Lessons 3, 12, 14, 23, 25, 28.

**U28: whole-row tasks: sign-in, role, Suspend, Enable** (D and P) [A20]
Signed in: Kestrel and Hunter on 149; Saber for master-only controls. Keep the sole home admins intact.
1. A disposable with no sign-in → "Give sign-in": an unused sign-in, Member, submit → "<cs> can sign in now". Check by signing in.
2. Change his sign-in and a permitted access line together; Save → "Saved"; both show on reopening. Cancel and Escape variants save neither.
3. "▸ What each role allows" → open, close, reopen. The table is readable; the editor's values are kept.
4. Suspend → "<cs> suspended". RECORD the Sign-in and Roster dots. He stays searchable on People.
5. Sign in as him → access refused. Enable → "<cs> can sign in again"; he signs in. RECORD any note he sees. ("Welcome back" follows a Restore, not an Enable; see U29.)
6. Hunter opens Kestrel's row → the sign-in box is greyed with "Only 149's own admins or a master admin can change a 149 admin's sign-in."
7. Hunter opens a 149 member → Admin cannot be newly chosen. Do not assume an existing admin's Role box is wholly greyed.
8. Each person's own row → "you", not openable.

Rulings: D322, D2626, D2730 Q8, D2806, D2998. Lessons 3, 12, 14, 17, 23, 25, 33.

**U29: Archive, rename, Restore, "Restore as"** (D and P) [A21]
Signed in: Kestrel on 149, then the disposable. Set-up: a disposable with a sign-in; write down the People count.
1. Archive from his live row → People down by one, Archived up by one; his sign-in suspended.
2. His exact callsign in the search → Archived alone, open on him.
3. Open the archived row → Callsign/Name, Post in, Restore, Delete, Cancel; no Enable.
4. Rename with "Save name" → "Renamed <name>"; the search result follows.
5. Pick a Post in date and Restore → People up by one, Archived down by one; the sign-in works again; Leave War uses that date.
6. Sign in as him → "Welcome back, <cs> — check your quals and CAT." Press "Check my quals". Repeat with another restore and press "Later".
7. Archive again; add a new live man under that now-free callsign. Open the archived man → it says the callsign is taken.
8. Give him another name; "Restore as <name>" → two distinct people, the sign-in with the right one, the right lists and dates.
9. Clean up: delete the disposables.

Rulings: D322, D305, D3093. Lessons 3, 12, 16, 17, 23, 25, 33.

**U30: Delete: the first press, backing out, the result** (D and P) [A22]
Set-up: fresh disposables, one live and one archived, made through Add.
1. Press Delete once → "Tap again to delete <cs>", with "Goes: his account, his Quals row, every day still to come. Days he flew keep his puck. Can't be undone."
2. Cancel, close and reopen the row, or open another row → Delete is no longer armed.
3. Arm Delete, hide the row with the search, clear → it is not still armed (A's expectation; RECORD if it is).
4. The same on the archived row.
5. Two presses → "<cs> deleted"; he leaves Users, Quals and future roster choices.
6. His callsign left in the search → one "Nobody matches."
7. Clear → whole counts show the deletion; an emptied Archived heading goes.
8. No Restore or Undo is offered (Undo greyed and saying why, as D350 rules).

Rulings: D322, D287, D350. Lessons 3, 16, 17, 22, 25, 33.

**U31: short-row access: Save, Cancel and its limits** (D and P) [A23]
Signed in: Kestrel and Hunter on 149; Mako on 150; Saber on each.
1. Ranger's row under a foreign heading → only this squadron's access line, Save, Cancel, plus "Edit on 142 →" only for someone who may run 142.
2. None, Cancel → View stays. None, Save → "Saved"; Ranger no longer reaches it. Give View back → it returns after sign-in.
3. As the squadron's own admin, give a disposable foreign admin Plan; Save → he reaches Users there.
4. As a Plan holder, look at that line → he cannot give, lower or end another's Plan.
5. Each unsaved choice survives a search and a clear (U22).
6. Foreign rows of a member, an admin, a master admin and a no-sign-in man → no mail, status dots, posting details or whole-row actions.
7. The no-sign-in short row: RECORD its sentence; close with Cancel.

Rulings: D2625, D2626, D2635, D2652, D2730 Q9. Lessons 3, 12, 17, 23, 25, 33.

**U32: keyboard, controls inside controls, refusals** (D and P) [A28]
Signed in: Kestrel; Hunter for greyed rights.
- Over Add, both Give access modes, a whole row, a short row and an archived restore: reach every box by keyboard (D) and tap every box (P). The boxes are search, Callsign/Name, Initials, seat, CAT, sign-in, Role, the roster picker, Post in and the access lines.
- Open a Post in calendar over Add, over Give access and over Archived; close it each way offered → the form under it is intact.
- Open Filter over an edited row; Escape → Filter closes first and focus returns to its button. A second Escape closes the row unsaved.
- A press outside Filter onto the page → Filter closes and the pressed control acts once.
- Refusals: an overlong callsign, a live callsign already used, a sign-in already used, missing details → the refusal shows; nothing partial is added.
  - After each, tap away, come back and retype; then correct and submit → it succeeds, with no stale warning and no other field lost.
- Picture the focus after Cancel and after Save. The focus-return gap already filed is RECORD, not a new finding.

Rulings: D1557, D322, D3095, design guide §2–3. Lessons 3, 4, 5, 6, 12, 14, 16, 17, 19, 23b, 28, 33.

---

## E. Landings clear the search

**U33: "Edit on 142 →" clears the search and ticks** (D and P) [A24 + F26]
Signed in: Hunter on 149; Saber on 149 and 150; Kestrel for the no-link check.
1. On 149, tick Pilots, type "Ranger", open his short row under "▾ 142", press "Edit on 142 →":
   - 142's page; search empty; Filter unlit; every group of 142 shown; "People · 61".
   - Ranger's whole row open, on screen and ringed.
   - No foreign short editor carried across.
2. Close his row with Cancel, then again with Escape. Type "zzqq" on 142 → "Nobody matches." alone. Clear.
3. Go back to 149 → RECORD whether "Ranger" and the tick are still there. The page under the box must agree with what the box shows.
4. Repeat from Hunter's copy on 149's People and from his home fold (as Saber).
5. Repeat for a foreign man with no sign-in → the landing opens his whole row, where "Give sign-in" stands.
6. As Kestrel on Ranger's short row → no "Edit on 142 →".
7. With unsaved work → only as U26 (RECORD).

(reading) The ring with this landing. Show it beside an ordinary opening of a home row.
Rulings: D2652 N5, D2654 E8, decision 12, R9. Lessons 3, 5, 12, 22, 23, 28, 32.

**U34: bell landings with a search typed** (D and P) [A25 + F24 + F25]
Signed in: Kestrel and Saber, taking turns.
- **Set-up:**
  - A line about a live 149 man on Kestrel's bell, e.g. Saber gives Osprey View of 142.
  - A line about an archived 149 man, e.g. Saber archives Merlin on 149.
  - Or A's route: a due Overseas posting through Leave War's own form, at dates it allows.
  - Check each line exists first. RECORD the route used. If none can be made, say so.
1. "zzqq" in Users; tap the line about Osprey:
   - The search is empty; the whole page is back.
   - Osprey's row ringed and on screen (on P, proven on screen before any scroll).
   - Archived, if he had opened it, is shut: kept from before U4 (reading; show him).
2. "zzqq"; tap the line about Merlin → the search clears; "▾ Archived · 1" opens; Merlin ringed and brought into sight. Type "Osprey", then clear → Archived still open.
3. Tap the same line again after another no-match search → a fresh landing.
4. A Filter tick that keeps the man → the tick stays.
   - A tick that hides him (e.g. Personnel) → RECORD whether the tick stays and whether his row is truly in sight. Do not pass it only because the search cleared. Show him.
5. With Osprey's row open and typed in, search "Osprey" and tap the line about him → RECORD whether the search stays and whether the typing stays. His row must be on screen, ringed.
6. With another man's editor open → RECORD which editor stays or closes.

Rulings: R9, D1691, D3093, Pass B's doubt. Lessons 3, 5, 12, 22, 23, 28, 32.

**U35: the Plan lines' landings** (D and P) [A26 + F27]
Set-up: Kestrel gives Mako Plan of 149 through his row under "▾ 150". Later, Kestrel ends it.
- The receiver: Saber with 149's lines switched on in his bell (U3's route). RECORD whether Hunter, a Plan holder, also receives it.
1. While the Plan stands, with "zzqq" typed and "▾ 150" open by hand, tap the "given" line (RECORD its exact words):
   - 149's Users; the search cleared; People and Waiting back.
   - Mako ringed on People.
   - "▾ 150" as he left it. Mako's second copy is there under U4, but the ring marks one place.
2. After the Plan ends, tap the "ended" line → 149's Users; the search cleared; "▾ 150" open on Mako, his short row ringed. He is no longer on People.
3. Repeat from another squadron's page and from the same page with no unfinished work.
4. With an unrelated tick on → RECORD as U34 step 4.
5. The bell's home number and the row reached both name Mako.

Rulings: D2626, D2654 E6, D2730 Q4, R9, decision 2. Lessons 3, 5, 12, 22, 23, 25, 28, 32, 33.

---

## F. What one squadron's search can show of another's men (security)

**U36: a foreign sign-in never moves a heading** (D and P) [A16 + F28]
Signed in: Kestrel on 149; then Hunter and Saber on 149; Saber on 142.
1. "zzqq" → picture. "ad2" → identical in every part: no People heading, no "142", "Nobody matches." alone.
2. Pilots ticked: "zzqq", then "ad2" → identical to each other; "Filter · 1" lit.
3. The Role tick "Plans 149" (Hunter passes it): "zzqq", then "ad2" → identical. Then "hunter" → he is found, on People and under "▾ 142".
4. Hunter's editor held open in each place, with and without Pilots, then "ad2" → no heading appears for him.
5. "us" → People with Osprey only. No "142", though Ranger's sign-in is `us`.
6. Type "a", "ad", "ad2" a letter at a time; write down the headings at each:
   - "142" stands only while a 142 callsign holds the letters (Blade and Nomad at "ad").
   - People shows Kestrel at "ad".
   - At "ad2", "Nobody matches." alone.
7. Hunter, then Saber, searching "ad2" on 149 → the same as Kestrel. Being the man, or a master admin, opens nothing.
8. On 142, "ad2" → Hunter as a whole home row (the positive control).
9. Use "zzqq" for the true no-match comparison, never "ad" or "us".

Rulings: D2730 Q9, D2625, R5, D2956. Lessons 1, 22, 23, 32, 33.

**U37: the other way round, and the third squadron** (D and P) [F30]
1. Saber on 150:
   - "Osprey" → "▾ 149" open on Osprey only; no "142", no People heading.
   - "us9" → "Nobody matches."; "ad9" → "Nobody matches."
   - "ad" → "▾ 142" on Blade and Nomad only; no People, no 149. RECORD anything else.
2. Mako on 150:
   - "Ranger" → "▾ 142" on Ranger ("also views 150").
   - "us" → "Nobody matches."
   - "mako" → People with Mako.
3. Saber on 142:
   - "us9" → "Nobody matches."
   - "Osprey" → "▾ 149" on him.
   - "us" → Ranger on People only.

Rulings: R5, brief F12, D2629, D2730 Q9. Lessons 1, 25.

**U38: other squadrons' archived men stay out** (D and P) [A17 + F31 step 1]
Signed in: Saber on 142; Kestrel on 149; Mako on 150; Saber on all three.
- Set-up: Saber adds a disposable 142 man (Walkarch142) with sign-in `walkarch@mail`, then archives him.
1. On 142, his callsign → Archived open on him. His sign-in → he matches there too (his own page).
2. On 149 and 150, his callsign and his sign-in → no Archived row, no foreign live row, no changed count, no Restore or Delete. Each is identical to "zzqq", with and without ticks, requests and the Add form.
3. As Saber → being master admin brings no foreign archived man into this page's Archived.
4. Restore him on 142 → his callsign now finds him under "▾ 142" on 149 and 150; his sign-in still finds nothing there.
5. Clean up: delete him.

Rulings: D2730 Q9, R5, D322. Lessons 1, 23, 25, 33.

**U39: a distinctive sign-in, with the positive control** (D and P; last, fresh world) [A15 + F29]
Signed in: Saber on 142, then Kestrel and Hunter on 149; Saber on 149 and 150.
- Set-up: Saber changes Ranger's sign-in to `zebra.quagga@mail` on his 142 row and saves. Check that no callsign or request holds "zebra" or "quagga".
1. On 142, "zebra" → Ranger on People (the positive control). Hunter on 142, "zebra" → Ranger.
2. On 149, "Ranger" → Ranger under "▾ 142".
3. "zebra", "quagga", "zebra.quagga@mail" → each identical to "zzqq": the same groups, counts, rules and "Nobody matches."
4. Repeat with Pilots ticked, requests waiting, Merlin archived and Add filled, one at a time and together.
5. Repeat with Ranger's unsaved short row hidden by the search → neither the held editor nor its heading gives the sign-in away.
6. As Hunter (142's admin) and as Saber on 149, then on 150 → the same. The rule is the page's, not the viewer's.
7. Clean up: restore Ranger's `us` on 142.

Rulings: D2730 Q9/NQ3, D2625, R5, R7, D2955, D2956. Lessons 1, 22, 23, 25, 32, 33.

**U40: a man posted out from tomorrow: today's side only** (D; last, fresh world) [F31 steps 2–3]
- Set-up: Saber posts Osprey out to 142, dated tomorrow, through his row.
1. Kestrel on 149, "us9" → Osprey still found on People (he is 149's today). RECORD his row's posting line.
2. Saber on 142, "us9" → no Osprey by sign-in. "Osprey" → found only where today's lists put him. RECORD.
- Tomorrow's side cannot be walked: see "Set aside".

Rulings: R5 ("that day"), U3 V12. Lessons 25, 29 (in part).

---

## G. Coming and going, fit, words, drawings

**U41: leaving the page and coming back; a squadron pick** (D and P, WebKit on P) [A29 + F33]
Signed in: Saber; Kestrel; Hunter where allowed.
- Set-up: open "▸ 150" by hand, type "Ranger", fold "▾ 142"; tick a Seat.
1. Pick another squadron he runs → RECORD whether the search and ticks stay (U3: an ordinary pick keeps them). The rows, headings, counts and foreign matching are worked out afresh for that squadron.
   - "ad2" on 149 → no Hunter; pick 142 → Hunter appears by his home sign-in; back to 149 → gone again.
2. Go to Admin → Squadron config and back; to the Schedule and back; on P, the browser to the background and back:
   - RECORD the search and the folds after each.
   - The page must agree with the box: never a typed search over a whole page, never an empty box over "Nobody matches."
   - Picture the first frame on return.
3. While Users is hidden, change a disposable's callsign on Quals; wait past idle; return → the new name and search result show, with no stale row first.
4. Sign out; Hunter signs in on 149 → an empty box, every fold closed, the page whole.
5. With unfinished work → only as U26.

Rulings: R5, R7, R9, D2654 E8, D2955. Lessons 3, 10, 12, 22, 23, 25, 32.

**U42: a long list hidden and shown: height and scroll** (D and P) [F34]
Signed in: Saber on 142.
1. Scroll to the foot (past 60 rows). Scroll up and type "zzqq" → the page shrinks to one line; no blank scrolled space; the top bar whole, with nothing showing through it.
2. Clear → the list is back. "SIGN-IN" and "ROSTER" heads stand over their dots on every kind of row: his own man, a Plan holder, an archived row in its fold.
3. On P, flick to the very foot and back, with "rl" typed and with no search.
4. "Osprey" → "▾ 149" short rows; no column heads anywhere while People is hidden.
5. On D at 125%: wheel at both ends of any inner-scrolling panel, only if one exists.

Rulings: brief F7, D1518, R4. Lessons 9, 15, 24, 31.

**U43: the phone keyboard and the search's ✕** (P) [F35]
- Tap the search box → the keyboard opens; no page zoom. "zzqq" → "Nobody matches." visible above the keyboard.
- Tap ✕ → the page is back. RECORD whether the keyboard stays.
- Tap Filter with a search typed → the panel opens fully on screen; tick Pilots; close it.
- His iPhone look only: the keyboard's push of the page, and Apple's letters in the top row at 402.

Rulings: D1557. Lessons 6, 14, 28, 30.

**U44: Undo and the search** (D) [F36, corrected by D350]
1. "Merlin"; archive him (Archived opens on him). Look at Undo in the top bar → **greyed, saying why** (an archive is not taken back by Undo; Restore is the way back). RECORD its words. The page is unchanged and the search still typed.
2. "zzqq" typed → Undo is the same. Restore him from Archived → "People · 10" with Merlin.
3. One undoable change made with a search typed (e.g. a short row's View → None, saved) → Undo takes it back. The search and the page under it agree.

Rulings: D148, D350, D3093. Lesson 3.

**U45: the words, as their reader reads them** (D and P) [F37]
- In every state of U07–U19, the only words the search adds are "Nobody matches."
- Read it under two requests while typing the waiting person's own name (U13 step 3): does it read as if the requests were not people? RECORD his likely reading. Show him that one picture.
- "Nobody is waiting for access." never shows while a search is typed.
- Every heading keeps its whole count in every picture.

Rulings: D3092, D2652 N13 j, brief §4. Lesson 33.

**U46: the drawing check, movement and real-device limits** (host, D and P) [A30 + F38]
- **Compare each built screen with its drawing** as it is built and after every fix; list each difference over about 2 px with marked pictures side by side:
  - `s2-07-{d,p}-nobody` (U07)
  - `s2-06-{d,p}-search` (U08; its block and jumps are U5's and U6's, not compared)
  - `s2-10-{d,p}-waiting` (U05)
  - `j6-d-A-149`, `j6-p-149`, `j6-d-A-142`, `j6-p-142`, `j6-d-A-fold`, `j6-p-fold` (U04)
  - `s1-add2-a-{d,p}` (U05)
  - `q1-rec-{d,p}-{nobody,osprey}` (U13)
  - `q2-recA-{d,p}-{osprey,merlin,nobody}` (U15)
  - `q3-rec-{d,p}-a` (U12)
  - `q4-rec-{d,p}-{nobody,osprey}` (U18)
- **Departures to name to him:**
  - the new rule above the folds, against `s2-21-d-master-foot` and `u6-d-folded`;
  - the untuned gap under it;
  - Waiting's rule kept between the requests and "Nobody matches." (the drawer's choice, in his answered picture).
- Never ask for U5 blocks, U6 jumps or "shown once" because an older picture has them.
- **Measure:**
  - the Waiting gap only where Waiting follows the top row (opening Add must not take on that gap);
  - search and Filter alignment, paired box heights, heading and count alignment, status columns, Pilot, WSO and Personnel rows;
  - neighbours before and after ticking Filter, opening Add, and switching between no match and one or many groups.
- **On P:**
  - each form opened is pictured before scrolling;
  - each tap pictured within about 100 ms, then settled;
  - slow, normal and quick short, long and curling flicks; fold near the foot; flick to the foot and back;
  - opaque bars, covered controls, heading movement, keyboard cover.
- **On D:** real windows at 125% and at nearby heights.
- The phone keyboard, the bounce, the folding toolbar and the native date picker need his real iPhone. Emulated touch is not a pass.

Rulings: D1494, D1495, D1424, D1557, decision 5, D3092–D3095. Lessons 2–9, 15, 17, 19–24, 23b, 26–28, 30–32.

**U47: today changes while the page is open** (D and P; only at a natural midnight) [A31]
- Prepare Add, a New-person approval and an archived restore in separate runs: once with Post in untouched, once with a chosen date.
- Across midnight, return from the background:
  - an untouched Post in follows the new today; a chosen date stays;
  - a search and a clear do not reset the date;
  - reopening shows the new today;
  - submitting saves the date shown, or refuses visibly. Never yesterday silently.
- A due posting turning over: check the groups, counts and search after waking.
- With no natural midnight in the run → mark "not exercised under the no-clock-change limit". Never a stand-in pass.

Lessons 3, 10, 22, 25, 29.

---

## The §7.11 lessons → scenarios (merged)
- **1** (states table): U01–U25, U36–U39; above all U20.
- **2** (drags and swipes at ordinary speed): no drag in U4; scrolling and flicks in U42 and U46.
- **3** (what tells him it happened): U09, U14, U18, U21–U35, U44.
- **4** (a window leaving the page working): U12, U22, U32, U43, U46.
- **5** (a landed row at rest, clear of covers): U32–U35, U46.
- **6** (handed to the phone): U32, U43, U46 (his iPhone).
- **7** (frame-steered motion): cannot apply; U4 adds no steered motion.
- **8** (approved drawing compared): U04, U05, U07, U12, U13, U15, U18, U46.
- **9** (lists measured, heads over figures): U04, U10, U42, U46.
- **10** (hidden and shown again): U41, U47.
- **11** (a reading that depends on how much fits): cannot apply. The page's width is checked on every picture; U46 runs real 125% windows.
- **12** (every page a window opens from): U03, U14, U17, U23, U27–U35, U41.
- **13** (pinch): cannot apply; no pinch surface.
- **14** (keyboard walk's boxes): U18, U23, U27, U28, U32, U43.
- **15** (bars over a scrolling area): U42, U46.
- **16** (after a refusal at a box): U12 step 4, U14, U24, U29, U30, U32.
- **17** (controls that show, hide or resize): PU, U04–U09, U11, U12, U15, U16, U18, U22–U25, U28–U32, U46.
- **18** (print or download): cannot apply.
- **19** (a window over another, closed each way): U12, U14, U32, U46.
- **20, 21** (hand gestures; real phone apart from emulation): U46.
- **22** (checked by what is drawn): U07, U08, U15, U20, U33–U36, U39, U46.
- **23** (the ordinary ruled action beside the special route): U03, U25, U27–U36, U38, U39, U41.
- **23b** (side-by-side boxes): every picture; U06, U18, U32, U46.
- **24** (top bar, flicked to the foot and back): U42, U46.
- **25** (set-ups through the app's own controls): U13–U17, U21, U27–U31, U34–U40, U47.
- **26** (drag, pinch): cannot apply. U46 checks pressed headings against the finger's place.
- **27** (neighbouring controls measured): U04–U06, U09, U12–U14, U18–U20, U46.
- **28** (phone: what a press opens proved before scrolling): PU, U08, U14, U18, U27, U33–U35, U43, U46.
- **29** (reads today past midnight): U47 at a natural midnight only; U40 today's side; tomorrow's side set aside.
- **30** (phone taps pictured within 100 ms): the rules for both walkers; PU, U46.
- **31** (125% scaling, inner scrolling): U42, U46.
- **32** (a word the build had to read): U04, U10, U12, U15–U17, U20, U22, U25, U26, U33–U36, U39, U46.
- **33** (words read as their reader): U01, U03, U12–U14, U18, U28–U31, U36, U38, U39, U45.

## Readings to show him (merged)
1. Hunter shown on People and under 142 until U5: orchestrator's decision 2 (U10, U23).
2. The whole group hides while its open row is held, the row back on clearing: decision 3 as narrowed (U22, U23).
3. The Archived line's count and presence follow the Filter ticks: orchestrator's answer 2 (U16).
4. One Archived choice whatever the squadron: the builder's reading (U17).
5. A bell landing on a man on the roster shuts the Archived fold, as before U4: the builder kept it (U34).
6. The new rule above the folds, against U3's `s2-21` and `u6` drawings without it, and the untuned gap under it (U04, U46).
7. Waiting's rule kept between the requests and "Nobody matches." (U13, U46).
8. "Nobody matches." under a request bearing the very name typed (U45).
9. "People · 10" over "of 11", and the Showing line's "of" following the search: a lead filed with U3 (U12, U20).
10. With a tick and a search, Waiting's empty line and the unmatched folds hide too: the agent's reading in D3094's row, drawn in `q3-rec` (U12).
11. The grey sentence about who may make a 149 admin (U18).
12. The ring on the "Edit on 142 →" landing (U33).
13. A bell landing keeps the ticks even where a tick hides the man (U34, U35).

## Corrections
1. **F: "Your own row can't be opened"** (F01, F02, F32) is not in the app. The page's own row carries a "you" tag. Its button is disabled, and its hover hint reads "Your own account — another admin can change it" (the page's code).
2. **F36: Undo after an archive.** F expected Undo to take back the archive and Redo to redo it. His D350 rules that Undo does not take back an archive: the button is greyed and says why. U44 is rewritten to that.
3. **F18: "rl" with Pilots ticked.** Marlin is a 142 WSO, so with Pilots ticked "▾ 142" does not show. U19 step 3 is corrected and the untick case added.
4. **F24 step 3** said "the build keeps the search here". The page's code clears the search on a bell landing unless the man's row is the open one and he is hidden with no search typed (by a tick). Osprey with no tick is listed, so expect it to clear. Kept as RECORD; the claim is dropped (U34 step 5).
5. **A18: "None - personnel"** reads "None — personnel" (an em dash) in the app.
6. **A20: "the return-to-Quals prompt" after Enable.** The "Welcome back … check your quals and CAT." note follows a Restore only. Moved to U29; after Enable, RECORD any note.
7. **A26: Hunter as receiver of 149's admin line.** He is a Plan holder, not 149's admin; unverified. The receiver is Saber with 149's lines on (U3's route); Hunter is RECORD.
8. **A07's applicants "Walkrequest" / "Walksecond"** were replaced by Nova and Blaze. They were already staged by the questions' world and checked free. "Viper" is checked free too.
9. **F19's Delete of Merlin** would spoil every later "Merlin archived" set-up. Step 3 uses a disposable (Walkdel) instead. Set-up only; the EXPECTED is unchanged.
10. **F30 step 1 "ad" on 150** was RECORD. It is now an EXPECTED from the seed: Blade and Nomad under 142 only.
11. **F25's set-up:** Kestrel's own archive puts no line on his own bell. Use Saber archiving Merlin (U34), not making Osprey an admin.
12. **Checked and correct, no change:**
    - Marlin is a 142 man (WSO, CAT A).
    - "rl" matches Merlin and Marlin only, with no sign-in holding "rl".
    - "ad" matches Blade and Nomad by callsign, plus the sign-ins `ad`, `ad2`, `ad9`.
    - "us" matches the sign-ins `us` and `us9` and no callsign.
    - A's "er" lists, "Showing 6 of 11", "142 · 61 people" and "People · 9" after Merlin's archive.
    - Note for any new sign-in-only string: 142 also has seeded sign-ins `outlaw` and `hex`.

## Clashes for the host
- **C1: the Add form after a successful add while searching.**
  - A (A19): it stays open, emptied for the next man.
  - F (F17 step 5): it closes as with no search.
  - The page's code keeps it open and empties it ("the form staying open for the next man").
  - Kept as RECORD in U18 step 9 and U27. If it closes, that is a finding against the code's intent.
- **C2: folds on Saber's own 142 page with no search.**
  - A (A01): every other squadron folded.
  - F (F02 step 1) cites a ruling that a master admin's own primary may be open.
  - RECORD in U02 step 1. The host checks the ruling's full row before judging.
- **C3 (beside the lists, for the host): the "given Plan" landing.**
  - A (A26) expects Mako ringed on People while his Plan stands. The page's code agrees: the ring goes on People where he stands there.
  - U3's walk (U30 step 1) expected "▾ 150" opened with Mako ringed.
  - RECORD in U35 step 1; settle against U30's evidence.
- **C4: the Showing line's figures.** A (A10) states "Showing 2 of 3 · Clear"; F (F15 step 4) leaves them RECORD. Both match the lead filed with U3. Kept as RECORD with A's figure as the expectation.

## Set aside, with reasons
- **Tomorrow's side of a man posted out from tomorrow** (F31: callsign-only turning over at midnight): it cannot be reached through the app without a clock change. I found **no unit test** that carries it. `pastMidnight()` appears only in Leave War and state tests, none on the Users search. The host should file the test (`withThird()` with `pastMidnight()`, his sign-in matching on the new page only from that day).
- **The phone's keyboard push, bounce, folding toolbar and native date picker** (A30, F35): not reachable by emulated touch. They go to his iPhone look, named in U43 and U46.
- **KR's branch** (a pick silently dropping a row hidden with its group, F15 of the red team): KR is not built. U26 records today's behaviour. The unit test "after KR has landed only…" in `msq-s2-page.test.tsx` is written and skipped with its reason.
- **U5 and U6 parts in the older drawings** (jumps, the three folding blocks, "shown once", the phone's pinned search row): not built. Not compared in U04 or U46.
- **The focus-return gap after Cancel and Save** (A28): already filed. Recorded in U32, not a new finding.
