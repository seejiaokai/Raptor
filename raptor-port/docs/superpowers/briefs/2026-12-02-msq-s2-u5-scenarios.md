Model: Opus 5.5 (claude-opus-5-5). I read, whole: the designers' brief; Astra's list (A01–A39) and Fable's list (F01–F44); U4's combined list (for its form); U5's build brief's head sections ("Red team folded", "Drawn on the running app", "Waits for him", "Orchestrator's decisions" C1–C8, and the cast under them); Pass 0's §6 and Pass B1's "What a person sees", "What B2 must know" and "Fix after"; Pass B2's Escape notes; the contract `ui-contracts.md` "The groups above the squadron headings"; the full rows of D3081–D3086, D3004–D3007, D306, D2311, D2631, D2641, D2650, D2654; the People & accounts page's Admin → Users lines; the kit `docs/mock/2026-12-01-msq-s2-u5-questions/` (`u5-world.mjs`, `u5-stage.mjs`) and the drawing check's presses `scripts/drawcheck/specs/msq-s2-u5.mjs`; the §7.11 lessons. I checked every name, sign-in, search string and word kept here against `test-support/msq-world.ts withThird()`, `state/accounts.ts` (the seeded sign-ins), `state/demoseed.ts` (149's men), `engine/people.ts` (142's 61), the Leave War's posting sheet (`leavewar/ui/BidPicker.tsx`, `OutcomeChips.tsx`, `outcomewords.ts`), the posting reader and tag (`leavewar/sync.ts`), the page (`ui/UsersPanel.tsx`, `ui/usersfilter-model.ts`, `ui/useraccess-model.ts`) and the bell's words (`state/notices.ts`). I did not open `HANDOFF.md`, any `*u5-read*` or `*u5-redteam*` file, or the evidence sheet. I changed no file but this one.

**Note for the host (reads owed):** Astra's list opens with *"My reading filter failed and exposed part of the excluded handoff block, so I cannot claim the requested handoff blindness."* Its scenarios are kept here on their merits; whether Astra's design counts as blind is the host's to record.

# U5 walk: one combined list (Astra = A, Fable = F)

## Rules for the walkers

- **Who's who**, by callsign as the app shows it (checked in `withThird()`, the seed's accounts and the kit):
  - Saber: master admin, home 142, sign-in `ad`.
  - Hunter: 142's admin, Plan of 149, View of 150, sign-in `ad2`.
  - Ranger: 142's member, View of 149 and of 150, sign-in `us`.
  - Kestrel: 149's own admin, sign-in `ad9`.
  - Osprey: 149's member, sign-in `us9`.
  - Mako: 150's own admin, sign-in `mako` (made by the world's presses; an admin-added account takes any password).
  - Passwords are in the seed's list (`state/accounts.ts`) and the kit; they are not repeated here.
  - 142 also has seeded sign-ins `outlaw` (Outlaw) and `hex` (Hex), with no password: never signed in.
- **The rosters:**
  - 149 (10): pilots Condor (OCU), Harrier (C), Kestrel (IP), Merlin (B), Osprey (A); WSOs Falcon (IW), Gannet (OCU), Heron (A), Raven (B), Shrike (C). Only Kestrel and Osprey have sign-ins. No Personnel.
  - 142 (61): Hunter, Saber and Ranger are pilots, CAT IP. Cotter, Ratchet and Widget are Personnel. Torch's posting out (13 Jan 26) is past: he stands on People with a "posted out" tag, never under Outgoing.
  - 150 (1): Mako, Pilot, CAT B (the kit's add; the unit tests' world has CAT C — never read his CAT from them).
- **The walk's day, T:** the PC's real day (about 2–3 Dec 26), in the app's time zone (Singapore). The unit tests' 15 Jul 26 is never the walk's day. Far dates, as the kit and the drawings use them: Harrier 20 Dec 26, Raven 4 Jan 27, Shrike 11 Jan 27, Merlin 18 Jan 27, Heron's post-in 14 Dec 26. **If T is 14 Dec 26 or later, the host moves every far date on by the same number of weeks before the run.** "Tomorrow" is T+1.
- **A day passing** ("midnight by the page's clock"): the test browser's clock is moved to 00:00:01 of T+1 and the page brought to the front — the app's own wake. A stand-in for a day passing, never a person's road; named so in the evidence sheet. Every day-passing set-up posts its man from T+1.
- **The base world, built through the app** (the kit's `u5-world.mjs` presses, with U5's one change):
  1. Saber: Admin → Squadrons → "+ New squadron" 150, first admin Kestrel (the form needs one; it gives him Plan of 150).
  2. Pick 150 → Admin → Users → "+ Add a person": Mako, initials MK, Pilot, CAT B, sign-in `mako`, Role Admin → "Add person".
  3. **Changed for U5:** on 150's page Kestrel now stands in "From other squadrons" (a Plan holder), not on People. Press his row there → "150 · None" → Save. RECORD the block before and after (before: Kestrel and Saber named, "· 2"; after: Saber only).
  4. Pick 142: Hunter → Plan of 149, View of 150, Save; Ranger → View of 149 and of 150, Save.
  - The host's saved copies made by these presses may be reused (never `?fresh=1`). Each run starts from a fresh copy.
- **Set-ups used below** (each made through the app; the words are the app's):
  - **base2** (the drawings' world): Kestrel on 149 opens "▸ 150", presses Mako, picks View, Save → "From other squadrons · 4", "▸ View only · 2 people" (Mako, Ranger).
  - **A posting out:** the Leave War → the man's cell for today → the day sheet's "⋯" (more) → "Post out" → under "Posting", the chips "Overseas Sqn" (chosen at first), "Delete", "SANS"; a chosen chip pressed again is un-chosen (no outcome) → "PO from" box → its calendar → the day → "Post out". A Delete asks again on a card "Delete Merlin?" → "Delete". The sheet's line under the box says what happens ("On 4 Jan: archived." / "…: becomes SANS." / "…: off the manpower, nothing else." / "On 18 Jan the app deletes him automatically…"); write it down each time.
  - **A man arriving** (three roads): (a) Admin → Users → his row → Archive (confirm if asked) → "▸ Archived" → his row → "Post in" box → a day ahead → Restore; (b) "+ Add a person" → the form's "Post in" box → a day ahead → "Add person"; (c) a request's "Give access" → "New person" → its "Post in" box → a day ahead.
  - **four-out** (U20 and after): base world, then by Kestrel: Harrier no outcome 20 Dec 26, Raven Overseas Sqn 4 Jan 27, Shrike SANS 11 Jan 27, Merlin Delete 18 Jan 27; Heron archived and restored with Post in 14 Dec 26. → "People · 5", "▾ Outgoing · 4", "▾ Incoming · 1", "▾ From other squadrons · 3".
  - **out3 / out2** (the drawings'): base2, then Raven, Shrike, Merlin (and Heron) as above (out3); Raven and Shrike only (out2).
  - **A request waiting:** on the sign-in screen an unused sign-in (`nova@mail`, Nova, NV, Pilot) → "Request access", asking 149 → signs out.
  - **A disposable man:** a callsign starting "Walk" (Walkone, Walkalpha, Walkdelta, Walkbeta, Walknova, Walkboss, Walkboth), sign-ins `wk…@mail`. None of these holds any search string used beside it (checked: no "ad", "us", "er", "nt", "hun", "rav").
  - **Cleaning up:** each set-up is undone through the app (None, Restore, Delete, the posting's own sheet) or the counts re-checked before the next scenario. A scenario that archives Kestrel or deletes a seeded man runs last in its world.
- **Headings with no search and no tick (base world).** Walkers re-read them before every scenario; a drawing's example numbers are never the expected ones.

| Page (viewer) | Top to bottom under the top row |
|---|---|
| 142 (Saber, Hunter) | "Waiting for access" + "Nobody is waiting for access."; rule; "People · 61"; "▾ From other squadrons" (no count) + "Nobody from another squadron plans or views 142."; rule; "▸ 149 · 10 people", "▸ 150 · 1 person". No Archived, Outgoing, Incoming or "View only". |
| 149 (Kestrel, Hunter, Saber) | Waiting; rule; "People · 10" (10 rows); "▾ From other squadrons · 3": Hunter, Saber, then "▸ View only · 1 person" (Ranger); rule; "▸ 142 · 61 people", "▸ 150 · 1 person". |
| 150 (Mako, Saber) | Waiting; rule; "People · 1" (Mako); "▾ From other squadrons · 3": Saber, then "▸ View only · 2 people" (Hunter, Ranger); rule; "▸ 142 · 61 people", "▸ 149 · 10 people" (RECORD the fold order). |

  - The order, when present (the contract): People, "▸ Archived · n", Outgoing, Incoming, "From other squadrons" with "View only" inside it, a rule, the squadron headings. Outgoing and Incoming are on the page only while a man stands in them.
  - Block rows wear their squadron's grey number ("142"); a row under its own squadron's heading does not.
- **Search strings, checked** (a page matches its own men by callsign or sign-in, other squadrons' men by callsign only; "shown once": a man in the block is not also under his home heading while a search is typed):

| String | 149's page (base world) | 142's page | 150's page |
|---|---|---|---|
| `hun` | Hunter in the block only | Hunter on People | Hunter in "View only" only |
| `rang`, `range` | Ranger in "View only" only | Ranger on People | Ranger in "View only" only |
| `sab` | Saber in the block only | Saber on People | Saber in the block only |
| `nt` | Hunter in the block; "▾ 142" on Saint, Trident | Hunter, Saint, Trident | Hunter in "View only"; "▾ 142" on Saint, Trident |
| `ger` | Ranger in "View only"; "▾ 142" on Ledger | Ranger, Ledger | Ranger in "View only"; "▾ 142" on Ledger |
| `er` | People: Harrier, Heron, Merlin; block: Hunter, Saber, "View only" Ranger; "▾ 142": Basher, Cinder, Cotter, Cutter, Drifter, Jester, Ledger, Otter, Reaper, Ryder, Sidewinder | 14 men on People | — |
| `outlaw` | "▾ 142" on Outlaw | Outlaw on People | "▾ 142" on Outlaw |
| `mako` | "▾ 150" on Mako | "▾ 150" on Mako | Mako on People |
| `osprey`, `us9` | Osprey on People (`us9` by sign-in) | `osprey`: "▾ 149"; `us9`: nobody | `osprey`: "▾ 149"; `us9`: nobody |
| `us` | Osprey only | Ranger only | nobody |
| `ad` | Kestrel (`ad9`); "▾ 142" on Blade, Nomad | Saber, Hunter, Blade, Nomad | "▾ 142" on Blade, Nomad |
| `ad2` | nobody | Hunter | nobody |
| `rav`, `heron`, `condor` | that one man of 149 (where he stands) | "▾ 149" on him | "▾ 149" on him |
| `zzqq` | nobody | nobody | nobody |

  - Never `her` (it finds 142's Basher). Re-check a string after any man or request is added.
- **Not allowed:** the browser's developer tools (D2955), changing stored data by hand, the PC's own clock (only the test browser's, as above). People take turns in one tab, signing out and in (U50 is the host's call).
- **Not in scope:** step KR (D2825) — what KR would change is **RECORD**; "Transfer to Sqn" (C5) — Outgoing and Incoming hold only the page's own men, no man arriving from another squadron; U6's jumps; a fault only in data already stored (D56); a scheduler who is not an admin (D785).
- **Marks:** **RECORD** — write exactly what the screen says, with a picture; not pass or fail. **SHOW HIM** — built on the orchestrator's, the host's or the builder's reading, or one of the build's two deliberate changes (a press after another admin's unseen change refused with the note, writing nothing; Escape from a row in the block to the block's heading): checked as built, pictured, put to him — never a silent pass.
- **Sizes and pictures:**
  - **D** = desktop: Chromium, 1536 wide, browser started at 125% Windows scaling. A settled picture after each press.
  - **P** = phone: WebKit, 402 wide, touch. Every tap: one picture within about 100 ms of the finger's lift, pointer left in place, then the settled one. What a press opens is pictured before any scroll (lessons 28, 30).
  - Crop every picture to what matters. On every picture: side-by-side boxes one height and one line (23b); the page never wider than the window.
- **Drawings:** `raptor-port/docs/mock/2026-11-25-msq-pick-guard-q3/drawn/` (`s2-*`, `j6-*`) and `raptor-port/docs/mock/2026-12-01-msq-s2-u5-questions/` (`q57-rec1`, `q59-rec`, `q59-rec2`, `q60-rec1`, `q61-rec1`, `q00-empty-fold`). Their look, never their numbers.

## Run order — see "The split" at the end.

---

## PU-D / PU-P: the plain-user round on 149 [F01, A05, A22, D1557]
Signed in: Kestrel on 149. Set-up: base world; Raven posted out Overseas Sqn 4 Jan 27; Heron archived and restored with Post in 14 Dec 26; Merlin archived.
1. Admin → Users. Top to bottom:
   - the top row (search · Filter · "+ Add a person"; on P the Add button full width under the search);
   - "Waiting for access", "Nobody is waiting for access."; a rule;
   - "People · 7" (Condor, Falcon, Gannet, Harrier, Kestrel, Osprey, Shrike), column heads;
   - "▸ Archived · 1"; "▾ Outgoing · 1" with Raven's full row (tag "posting out 4 Jan · Overseas Sqn"); "▾ Incoming · 1" with Heron's full row ("posting in 14 Dec");
   - "▾ From other squadrons · 3": Hunter, Saber, "▸ View only · 1 person"; a rule; "▸ 142 · 61 people", "▸ 150 · 1 person".
   - No rule between People, Archived, Outgoing, Incoming and the block. No column heads inside Outgoing, Incoming or the block.
2. Press "People · 7" (its words and where an arrow would stand) → nothing folds.
3. Press "▾ Outgoing · 1", "▾ Incoming · 1", "▾ From other squadrons · 3", each once → "▸ … · n", count kept, nothing under it; the headings below move up. Press again → as before. Measure the neighbouring headings' boxes before and after each.
4. "▸ View only · 1 person" → "▾ …", Ranger with grey "142", "Pilot · CAT IP · also views 149". Again → folded.
5. Open and fold "▸ Archived · 1", "▸ 142", "▸ 150" → each opens and closes; no other fold changes.
6. Press Raven under Outgoing → his whole row opens there. Open Gannet on People → Raven's closes; compare the two rows' controls (the same set). Cancel.
7. Press Heron under Incoming → opens there, the same controls. Cancel.
8. Press Hunter in the block → "149 · None · View · Plan", Plan lit, Save, Cancel; no "Edit on 142 →". Cancel.
9. Press Kestrel's own row → nothing opens; it wears "you"; on D its hover reads "Your own account — another admin can change it".
10. Filter: open and close it by its button, by a press outside and by Escape (focus back on Filter). Tick Pilots → "Filter · 1" lit; "Showing 4 of 7 · Clear" (Condor, Harrier, Kestrel, Osprey); "▾ Outgoing · 1" with "Nobody matches." under it; "▾ Incoming · 1" with "Nobody matches."; the block keeps Hunter and Saber. Press "Clear" → all back.
11. Type `rav` → only the top row and "▾ Outgoing · 1" with Raven. Clear with the box's ✕ (P) and by deleting (D) → step 1's page whole.
12. "+ Add a person" → the form opens in place, its opener leaves the top row; Cancel → the button is back, the page as it was.
13. Fold Outgoing; go to the Leave War and back to Admin → Users → RECORD whether the fold is kept.
- EXPECTED throughout: every control that opens also closes; nothing opens out of sight; no sideways scroll; the top bar never shows the page through it.
- Source: F01, A05 (round shape), A22; rests on D1557, D2650, D2652 N13 e/h/k, D3081, D3082, D3085, the contract.
- Lessons: 1, 3, 17, 27, 28, 30.

---

## A. The world, who reaches the page, what each page shows

**U01: the world and its starting counts** (D and P)
Signed in: Saber, then each of the six. Set-up: build the base world (Rules).
- RECORD the step 3 block on 150 before and after Kestrel's None (Rules).
- Pick 142, 149, 150 in turn → the headings table in the Rules, exactly.
- Sign in as each of the six → the right person and home squadron.
- Before each later set-up, write the counts down; every man added, archived, restored, posted or deleted accounts for the change.
- Source: A01, F rules. Rests on the brief's cast; the contract's order. Lessons 1, 25.

**U02: who reaches each squadron's Users page** (D and P) [A02 + F03]
Signed in: all six in turn. Set-up: base world.

| Person | 142 | 149 | 150 |
|---|---|---|---|
| Saber | Users | Users | Users |
| Hunter | Users | Users (Plan) | no Users (View only) |
| Ranger | no Users | no Users | no Users |
| Kestrel | not in his Schedules menu | Users | not in his Schedules menu |
| Osprey | not offered | no Users | not offered |
| Mako | not offered | not offered | Users |

- Where there is no Users: RECORD what Admin shows. Ordinary navigation shows no Users list, folds or editing controls.
- After signing out of an admin and in as a member: nothing of the admin's groups, counts, search or open row remains.
- Source: A02, F03. Rests on D2625, D2629, D2635, D2730. Lessons 10, 22, 23, 33.

**U03: the three pages read before touching anything** (D and P) [A03 + F02 + F04]
Signed in: Saber on 142 and 150; Hunter on 142; Kestrel on 149; Mako on 150. Set-up: base world, no search, no tick.
1. 142 (Saber, then Hunter) → the table's row. No Outgoing (Torch's posting is past; RECORD his tag's words on his People row). No "View only".
2. Fold "▾ From other squadrons" on 142 → "▸ From other squadrons", no count, its grey line hidden (compare `q00-empty-fold`). Unfold.
3. Tick Pilots on 142 → the empty block keeps its grey line, never "Nobody matches.". Clear.
4. 149 (Kestrel) and 150 (Mako) → the table's rows. Open "View only" on 150 → Hunter ("Pilot · CAT IP · admin · also views 150") then Ranger ("… · also views 150"), A to Z, each grey "142".
5. On each page, open and fold every fold once. Nobody of the block stands on People.
6. Mako presses his own row → nothing opens.
- Source: A03, F02, F04. Rests on D2641, D2650, D2652 N3 b–e/N4/N13 e; s2-08, s2-13, s2-21. Lessons 1, 9, 17, 25.

**U04: the block, page × viewer** (D and P) [F04 + A04 + A03]
Set-up: base world. One picture per cell, the block cropped.

| Page | Viewer | Named rows | "View only" | Heading | His own row |
|---|---|---|---|---|---|
| 149 | Kestrel | Hunter, Saber | Ranger, "1 person" | "· 3" | none in the block |
| 149 | Hunter (149 picked) | Hunter ("you", cannot open), Saber | Ranger | "· 3" | Hunter |
| 149 | Saber (149 picked) | Hunter, Saber ("you", cannot open) | Ranger | "· 3" | Saber |
| 150 | Mako | Saber | Hunter, Ranger, "2 people" | "· 3" | none |
| 150 | Saber (150 picked) | Saber ("you") | Hunter, Ranger | "· 3" | Saber |
| 142 | Saber / Hunter | — the grey line | none | no count | none |

- EXPECTED in every cell: named rows A to Z; each grey "142"; no sign-in name, dots, role badge or posting tag on any block row; nobody of the page's own; nobody missing who holds a right there.
- Hunter on 149: his copy under "▸ 142" (opened) also wears "you" and cannot be opened.
- Source: F04, A03, A04. Rests on D2625, D2641, D2652 N3/N4; s2-37. Lessons 1, 9, 25.

**U05: what an opened block row holds, per viewer** (D; P for Kestrel's rows) [F05 + A04]
Set-up: base world.
1. Kestrel opens Hunter → "149 · None · View · Plan", Plan lit, the grey line "Full access to 149, every page: its schedule and publishing, its settings, its people and their sign-ins.", Save, Cancel; no "Edit on 142 →"; the opened row keeps its grey "142" (q59-rec). No sign-in box, Role, Suspend, Enable, Archive or Delete.
2. Kestrel opens Saber → "149" with "Full access", nothing to pick. **SHOW HIM:** Save offered with nothing to save (lead 7 of the U3 leads, now in plain sight in the block) — press it, RECORD.
3. Kestrel opens Ranger in "View only" → View lit; Plan greyed with "Plan is for admins only.".
4. Hunter (149 picked) opens Ranger in "View only" → the same line, and "Edit on 142 →". Opens Saber → "Edit on 142 →" too.
5. Saber (149 picked) opens Hunter in the block → the access line and "Edit on 142 →".
- Source: F05 (step 2's line corrected, see Corrections), A04. Rests on D2625, D2652 N5, D2730; s2-14. Lessons 1, 12, 32, 33.

**U06: what a Plan holder may not do on 149** (D and P) [A08 + F05 step 5 + F26 step 5]
Signed in: Kestrel, then Hunter, then Saber, on 149. Set-up: base world; Kestrel (149's own admin) opens "▸ 150", presses Mako, picks Plan, Save → Mako named in the block.
1. Hunter opens Mako in the block → he cannot lower or end the Plan; the line reads "Only 149's own admins or a master admin can give or end Plan of 149.".
2. Hunter opens Ranger in "View only" → he may end the View (do not save); Plan greyed, "Plan is for admins only.".
3. Hunter opens Osprey (People) → Role: "Admin" greyed with "Only 149's own admins or a master admin can make an admin of 149."; the same in "+ Add a person"'s Role. Cancel each.
4. Hunter opens Kestrel's row and tries Member → refused: "Kestrel is 149's last admin. Only 149's own admins or a master admin can make another."; nothing saved.
5. Saber tries the same on Kestrel → "Kestrel is 149's last admin. Make another admin of 149 first."; nothing saved.
6. Kestrel and Saber end Mako's Plan (base world back).
- Source: A08, F05, F26. Rests on D2730 Q8/Q10, D2806, D2816, D306. Lessons 16, 23, 32, 33.

---

## B. "From other squadrons" — changes, and men whose right ends elsewhere

**U07: giving, lowering and ending a right through the block, from either copy** (D and P) [F06 + A09]
Signed in: Kestrel on 149. Set-up: base world. Run once pressing in the block, once pressing the man's copy under his home heading; put the start back between runs.
1. Open "▸ 150", Mako, View, Save → the note "Saved"; "From other squadrons · 4"; "▸ View only · 2 people"; Mako still under "▾ 150". RECORD whether "View only" stays folded and, if so, what in sight tells Kestrel where Mako went (picture).
2. Open "View only" → Mako, Ranger. Mako → Plan → Save → named rows Hunter, Mako, Saber ("also plans 149"); "View only · 1 person"; heading "· 4".
3. Mako (named) → View → Save → back in "View only"; RECORD whether "View only", open since step 2, stays open on him.
4. Fold "View only". Hunter → View → Save → Hunter leaves the named rows; "▸ View only · 3 people"; heading "· 4". RECORD what in sight tells Kestrel. Open "View only" → Hunter, Mako, Ranger.
5. Ranger → None → Save → "View only · 2 people", "· 3"; Ranger only under "▸ 142", his row there without "also views 149".
6. Hunter and Mako to None → "View only" gone, pill and all; "▾ From other squadrons · 1", Saber alone.
7. Re-open each saved row → the saved choice is lit, never a discarded pick.
8. Put the base world back (Saber gives Hunter Plan of 149; Kestrel gives Ranger View).
- After each Save: the row closes; no heading folds or opens by itself; "People · 10" never changes; on P the settled screen shows where the finger was.
- Source: F06, A09. Rests on D2641, D2652 N13 j, the contract (count = named + View only). Lessons 1, 3, 25, 27, 28.

**U08: a man whose right ends away from this page** (D and P) [F07 + A10]
Signed in: Saber on 142, Kestrel on 149, Mako on 150, in turn. Set-up: base world; each branch from it.
1. Saber suspends Ranger on 142 → on 149 Ranger still in "View only · 1 person", on 150 still in "View only · 2 people"; nothing of the suspension on his block rows. Saber suspends Hunter → still named on 149, still in 150's "View only". Enable both.
2. Saber archives Ranger → 149: no "View only"; "· 2"; "▸ 142 · 60 people"; `rang` → "Nobody matches.". 150: "View only · 1 person".
3. Saber restores Ranger (Post in today) → his View of 149 and of 150 do not come back (Restore does not put them back).
4. Saber makes Hunter a Member (Role → Member → Save) → 149: Hunter gone from the named rows, "· 2"; Kestrel's bell has "Plan of 149 ended: made a member" (RECORD its whole line, and what its tap opens). 150: Hunter still in "View only".
5. Saber makes Hunter an Admin again → RECORD whether his Plan of 149 is back (expected: not, until given). Put the base world back.
- Source: F07, A10. Rests on D2311 (Restore does not put rights back; a hand Suspend leaves them), D2641, D2808. Lessons 25, 32, 33.

**U09: a second master admin** (D) [F08 + A10]
Signed in: Saber, Kestrel, Mako. Set-up: base world.
1. Saber makes Hunter a master admin → Kestrel's bell: "Plan of 149 ended: made a master admin" (RECORD). On 149 Hunter still named, his row "Pilot · CAT IP · master admin, full access", no "also plans 149"; "· 3".
2. Kestrel opens Hunter → "149" "Full access", nothing to pick.
3. Kestrel ticks Role → "Plans 149" → RECORD whether Hunter and Saber are kept; then "Master admin" alone → Hunter and Saber kept.
4. Mako on 150 → Hunter named beside Saber (Hunter, Saber); "▸ View only · 1 person" (Ranger); "· 3".
5. Saber on 142 → still the empty block (both masters are 142's own).
6. Saber suspends Hunter (with Saber still a master, no last-master lock) → **SHOW HIM:** a suspended master of another squadron stays named in 149's block (the builder's reading of the suspended-holder rule). Enable.
7. Saber makes Hunter an Admin again → RECORD whether his Plan of 149 and View of 150 came back.
- Source: F08, A10. Rests on D2652 N3 d, D2990, D2311, the contract. Lessons 1, 25, 32.

---

## C. "View only"

**U10: "View only" opened, folded over an open row, the block folded over it** (D and P) [F09 + A15]
Signed in: Kestrel on 149. Set-up: base world.
1. Open "View only", Ranger, None (not saved). Press "▾ View only · 1 person" → it folds and Ranger's row closes as Cancel does: no note, nothing saved. Re-open → Ranger closed, View his.
2. Ranger again, None. Press "▾ From other squadrons · 3" → the block folds; unfold → Ranger's row closed, nothing saved, no note; "View only" still open, as he left it.
3. Ranger, nothing changed; fold "View only" → closes, no note.
4. Hunter in the block, View (not saved); fold the block → closed, nothing saved.
5. Hunter under "▾ 142" (open it), View; fold "▾ 142" → closed, nothing saved. Only the row inside the pressed fold closes.
6. Search `rang` with Ranger open and None picked; fold "View only" during the search; clear → "View only" stays folded (his press), the row closed, nothing saved.
- Source: F09, A15. Rests on D2654 E9h, the contract (a heading folded over a changed row closes it as Cancel does; his press kept). Lessons 3, 17, 19, 27.

**U11: one opened row a page, across copies and groups** (D and P) [A16 + F09 steps 4–5 + F19 step 7]
Signed in: Kestrel on 149. Set-up: four-out; Condor archived; "View only" and "▾ 142" open.
1. Hunter in the block, View (not saved); press Hunter under "▾ 142" → only that one is open, showing Plan (the saved one). Reverse → the same.
2. Ranger in "View only", None; press Osprey on People → only Osprey's open; re-open Ranger → View.
3. Press, in turn: Heron (Incoming) → Raven (Outgoing) → Hunter (block) → Outlaw (under 142) → each closes the one before.
4. Open "▸ Archived", press Condor → RECORD (the Archived fold keeps its own rule).
5. With Hunter's row changed, open a request's "Give access" (add a request first) → RECORD what closes and what it says; re-open Hunter → nothing saved.
6. With a row changed, open "+ Add a person" → RECORD exactly what stays open and what it says.
- Source: A16, F09, F19. Rests on D2730 Q6, D2821, the contract. Lessons 4, 17, 23, 32.

**U12: "View only" under a search** (D and P) [F10 + A14 part]
Signed in: Kestrel on 149. Set-up: base world, "View only" folded.
1. `rang` → only "▾ From other squadrons · 3" and in it "▾ View only · 1 person" with Ranger; no Hunter, Saber, People, "▸ 142" or rule; the block's heading 18px under the top row.
2. Fold "View only" during the search → the block's heading with only the folded pill. Again → open. Clear → "View only" folded as before the search; "▸ 142" folded.
3. Open "View only" by hand; `hun` → the block with Hunter; "View only" not drawn. Clear → "View only" open again.
4. Fold the block; `rang` → the block and "View only" open on Ranger. Clear → the block folded again.
5. `ger` → "View only" open on Ranger; "▾ 142" open on Ledger alone; a rule above the 142 fold.
6. With `rang` typed, change it to `range` after folding "View only" → RECORD whether it opens on the new match (his press during a search wins over the match).
- Source: F10, A14. Rests on D2647, D2652 N13 d/j, D3086, the contract; s2-06. Lessons 1, 17, 22.

---

## D. Shown once while searching, and the open row that follows

**U13: shown once, each kind of man** (D and P; step 6 Mako) [F11 + A11]
Signed in: Kestrel on 149. Set-up: base world.
1. `hun` → the block with Hunter alone; "· 3" kept; no "▸ 142"; no rule; never "Nobody matches.".
2. `sab` → the block with Saber alone.
3. `nt` → the block with Hunter; a rule; "▾ 142 · 61 people" open on Saint and Trident only.
4. `er` → the table's row (count the 142 rows: 11; none of Hunter, Saber, Ranger under it).
5. `HUN` and ` hun ` → as step 1. Clear → Hunter, Saber, Ranger again under "▸ 142" when it is opened (no search: both places).
6. Mako on 150, `hun` → Hunter in "View only" alone; no 142.
7. Kestrel gives Mako Plan of 149; `mako` → Mako in the block alone, no "▸ 150". Take it back. Saber on 142, `hun` → Hunter on People.
- Every heading keeps its whole count while searching.
- Source: F11, A11. Rests on D2647, D2652 N13 d/j, N4, the contract. Lessons 1, 22, 25.

**U14: Hunter's open row follows him into the block and back** (D and P) [F12 + A12]
Signed in: Kestrel on 149. Set-up: base world; the block folded by hand; "▸ 142" open, Hunter's row there, View picked, not saved ("the start").
1. `hun` → his row open in the block (the block opened), grey "142", View lit, Save, Cancel; no "▸ 142"; no note. His line still says Plan until Save.
2. Clear → open again under "▾ 142", View lit; the block folded again as he left it. P: picture the screen as it lands, before any scroll (his row some twenty rows down).
3. The start; `nt` → his row in the block; "▾ 142" on Saint and Trident, no Hunter.
4. The start; `hun`; Save in the block → "Saved", View written, Hunter in "View only"; clear → no row open. Put Plan back.
5. The start; `hun`; Cancel → closed; clear → no row open under 142.
6. The start; `hun`; press his row's own top line → RECORD (expected: closes, as a second press on an open row does); clear → not back.
7. The start; `hun`; fold the block → closes as Cancel; clear → not back.
8. The start; type on to `hunz` → "Nobody matches." alone; delete the "z" → his row open in the block, View lit (held, not closed); clear → open under "▾ 142".
9. Open Hunter in the block itself, View; `hun` → stays there; clear → still in the block.
- Source: F12, A12. Rests on D3084, the contract; q59-rec, q59-rec2. Lessons 3, 5, 8, 25, 28, 30.

**U15: the same for "View only", and a home heading with other matches** (D and P) [F12 step 9 + A13]
Signed in: Kestrel on 149. Set-up: base world; "View only" folded; "▸ 142" open, Ranger's row there, None picked.
1. `rang` → the block and "View only" open on his row, None lit; clear → back under "▾ 142", None lit; "View only" folded as he left it.
2. `ger` → his row in "View only"; "▾ 142" open on Ledger, no second Ranger.
3. Hunter's start (U14), `nt` → Hunter in the block; "▾ 142" open on Saint and Trident.
4. Whole counts unchanged throughout. Clear, Cancel → no right changed.
- Source: A13, F12. Rests on D3084, D2652 N13 d/j. Lessons 1, 9, 17, 25.

**U16: a row his search or a tick hides, and his standing changed while hidden** (D) [F13 + A29]
Signed in: Kestrel on 149. Set-up: base world; Kestrel's own last change gives Hunter Plan (Saber lowers to View, Kestrel saves Plan back).
1. Hunter in the block, View; `osprey` → only "People · 10" with Osprey; the block not drawn; no note. Clear → his row open, View lit.
2. Same; tick WSOs → the block: "▾ From other squadrons · 3", "Nobody matches.", "▸ View only · 1 person"; RECORD whether his open row shows or is held; untick → open, View lit.
3. With his row held by `osprey`, press Osprey's row → Osprey's opens; clear → Hunter's closed, nothing saved, no note.
4. Hunter in the block, View; `zzqq`; press Undo (takes Kestrel's Plan back to View) → clear → **SHOW HIM:** the old row stays closed, silently, nothing saved (a row put away by his own search and found changed comes back closed, as since U3). Repeat hiding him with a WSO tick, and by leaving for another Admin section before the Undo (the leaving case is KR's: RECORD).
5. Control: hide and show him with no change between → the row and pick return.
- Source: F13, A29. Rests on U4 decision 3, D2821, the contract's guard paragraph, D2825. Lessons 3, 10, 17, 32.

**U17: a regrouping he can see — his own Undo and Redo** (D) [F15 + A28]
Signed in: Kestrel on 149. Set-up: base world; Kestrel gives Mako View of 149, Save, then Plan, Save.
1. Mako in the named rows, None (not saved). Undo (Plan back to View) → his row open in "View only", the block and "View only" open on it, None lit; no note; one copy.
2. Undo again (View back to nothing) → his row open under "▾ 150", None lit; RECORD whether Save is offered and what it does.
3. Redo twice → back in "View only", then in the named rows, the pick kept each time.
4. Again from Mako's copy under "▾ 150" → RECORD where the open row is after each Undo: open, pick kept, exactly one place.
5. Repeat with an untouched row, and with a pick equal to the restored right → the row shows the current right; Redo never brings back an old pick. **SHOW HIM** the regroupings, before and after.
6. Cancel; take Mako's right away.
- Source: F15, A28. Rests on the contract ("a regrouping by no act of his takes the row to where he now stands"), D148. Lessons 1, 3, 25, 32.

---

## E. The Filter

**U18: a tick that empties the block; an empty block is not an emptied one** (D and P) [A17 + F02 step 3]
Signed in: Kestrel on 149, Mako on 150, Saber on 142. Set-up: base world.
1. 149, tick WSOs → "People · 10", "Showing 5 of 10 · Clear"; "▾ From other squadrons · 3" with "Nobody matches." under its heading; "▸ View only · 1 person" stays; opened → nothing under it, no second "Nobody matches." (RECORD the open, empty look).
2. 150, WSOs → "People · 1", "Showing 0 of 1 · Clear" and People's "Nobody matches." under its column heads; the block's own "Nobody matches."; "View only · 2 people".
3. 142, any tick → the block keeps its grey line, no count, never "Nobody matches.".
4. "Filter · 1" lit throughout; measure each "Nobody matches." line's place and grey (RECORD; no drawing gives the figure).
- Source: A17, F23. Rests on D3085, D2652 N13 e; q60-rec1. Lessons 1, 9, 17, 33.

**U19: tick combinations and the figures that count People alone** (D and P) [A18]
Signed in: Kestrel on 149. Set-up: base world.
1. Pilots → "Showing 5 of 10 · Clear". Add WSOs → "Showing 10 of 10".
2. Add Role "Admin" → People: Kestrel only; the block: Hunter (an admin) kept, Saber (shows under "Master admin" only) and Ranger (member) hidden.
3. Clear; "Plans 149" → "Showing 0 of 10 · Clear" and People's "Nobody matches."; Hunter the block's one named row, never counted in People.
4. Clear; Pilots and `osprey` → "People · 10", "Showing 1 of 1 · Clear". **SHOW HIM** the search-narrowed "of" (lead 3 of the U3 leads, as built).
5. Open every Seat, CAT and Role choice: a CAT held only inside a folded squadron is still offered.
6. "Clear" on the Showing line and "Clear all" in the panel, each alone → every group whole.
- Source: A18. Rests on D3081, D3085, Pass 0 D8, the filter's rules. Lessons 1, 4, 9, 17, 32.

---

## F. Outgoing and Incoming

**U20: the four postings out and a man arriving, one place each** (D and P) [F17 + A20]
Signed in: Kestrel on 149. Set-up: four-out (write the sheet's line each time).
1. Admin → Users → "People · 5": Condor, Falcon, Gannet, Kestrel, Osprey. "▾ Outgoing · 4": Harrier ("posting out 20 Dec"), Raven ("posting out 4 Jan · Overseas Sqn"), Shrike ("posting out 11 Jan · SANS"), Merlin ("posting out 18 Jan · auto delete"), in that order. "▾ Incoming · 1": Heron ("posting in 14 Dec"). None on People. 5 + 4 + 1 = 10. No Archived line. The block "· 3", unchanged.
2. Each Outgoing / Incoming row is the man's full People row: "no sign-in", seat and CAT, the amber tag, both dots; no grey number; no column heads over them. Measure the two dots straight under People's "Sign-in" and "Roster" heads, D and P.
3. P: the tag takes its own line where the row is full; the longest is not cut; the page never wider than the screen.
4. Saber on 142 → "▸ 149 · 10 people" (whole); opened, Raven's short row has no tag; 142 has no Outgoing.
5. **SHOW HIM** People's count leaving the five out, beside "149 · 10 people" on 142's page (the agent's technical call in D3081).
6. The Leave War's manning for today and ALL AVAIL still count all ten → RECORD one reading each.
- Source: F17, A20, A24. Rests on D3081, D3083, D303, D2730 Q5; q57-rec1; s2-23 (headings and rows). Lessons 1, 8, 9, 25, 32.

**U21: by date, A to Z within a date, a date changed, the year's turn** (D) [F18 + A21]
Signed in: Kestrel on 149. Set-up: four-out.
1. Post Falcon out SANS from 4 Jan 27 (Raven's day) → Outgoing: Harrier, Falcon, Raven, Shrike, Merlin. "People · 4".
2. On the Leave War open Merlin's posting again (his greyed day; RECORD the control) and change its date to 4 Jan 27 → Harrier, Falcon, Merlin, Raven, Shrike (A to Z within 4 Jan). Then to a day before 20 Dec → Merlin first.
3. Archive Gannet, restore with Post in 13 Dec 26 → Incoming: Gannet, Heron. Add Walkdelta and Walkalpha (no sign-in) with Post in 13 Dec 26 → Incoming: Gannet, Walkalpha, Walkdelta, Heron.
4. Dates across the year's turn sort by date, never by day-and-month (January after December).
5. `er` → Outgoing keeps date order among its matches (Merlin before Harrier if step 2 put him first), never A to Z.
- Source: F18, A21. Rests on D3083. Lessons 1, 11, 25.

**U22: a man arriving and leaving at once; a posting for today** (D) [F22 + A21 part]
Signed in: Kestrel on 149. Set-up: base world.
1. Add Walkboth with Post in 14 Dec 26; on the Leave War post him out from 18 Jan 27 (RECORD if the sheet refuses) → he stands in exactly one place. **SHOW HIM:** built, Incoming with "posting in 14 Dec" (the reader reads a post-in first — the builder's reading); People + Outgoing + Incoming still add up.
2. Post Condor out from today, no outcome → he stays on People reading "posted out <today>", not under Outgoing.
3. Post Falcon out Overseas Sqn from today → archived at once: "▸ Archived · 1", not Outgoing.
- Source: F22, A21. Rests on D3081 ("never in neither place nor in both"), the contract (a posting whose day has come is not to come). Lessons 25, 29, 32.

**U23: an Outgoing or Incoming row opens with every control** (D and P) [F19 + A22]
Signed in: Kestrel on 149. Set-up: base world; before it, picture Osprey's opened row on People. Then Raven out Overseas Sqn 4 Jan 27; Osprey out SANS 11 Jan 27; Heron arriving 14 Dec 26.
1. Open Gannet on People; list every control. Raven under Outgoing → the same list; Gannet's closed.
2. Osprey under Outgoing → `us9`, Role, Suspend, Archive, Delete, Save, Cancel, "What each role allows" — as his People row had.
3. Suspend → his Sign-in dot turns red in place; he stays under Outgoing; counts unchanged. Enable.
4. Role → Admin → Save → "Saved", stays under Outgoing with the Admin badge; back to Member.
5. Raven → "Give sign-in" (`wkraven@mail`, Member) → stays under Outgoing, the sign-in name and a green dot. RECORD each step's words.
6. Heron under Incoming → his whole row; the same controls as Gannet's. Give him a sign-in and back to none if offered → RECORD.
7. Search for each between actions → one full row, in his group.
- Source: F19, A22. Rests on D3081, D3082, D2730 Q6. Lessons 1, 3, 12, 25, 27.

**U24: acts that move a man out of Outgoing or Incoming** (D and P) [F20 + A22 + A07 part]
Signed in: Kestrel on 149. Set-up: Raven out SANS 4 Jan 27 and nobody else; Heron arriving 14 Dec 26.
1. Raven → Archive → he leaves; "Outgoing" gone, heading and all; "▸ Archived · 1"; "People · 8". RECORD what tells Kestrel where he went.
2. "▸ Archived" → Raven → Post in today → Restore → on People; RECORD whether his old posting came back (on People or under Outgoing). **SHOW HIM** whichever.
3. Archive him again; restore with Post in 13 Dec 26 → under Incoming, above Heron.
4. Heron → Delete (one press arms; Cancel; re-open, not armed; then the two presses) → gone; "Incoming · 1" (Raven).
5. Gannet's row open on People (nothing picked); go to the Leave War, post him out (no outcome, 20 Dec 26); come back → under Outgoing; RECORD whether his row is still open there.
6. On Admin → Users with Gannet's row open under Outgoing, Undo (takes the posting back) → on People, "People" up by one, Outgoing down or gone; his row open on People, no note. Redo → under Outgoing again.
- Source: F20, A22, A07. Rests on D3081, D323, the contract. Lessons 3, 25, 32.

**U25: a man added with a Post in ahead** (D and P) [F21 + A06 part]
Signed in: Kestrel on 149. Set-up: base world.
1. "+ Add a person": Walknova, initials, Pilot, a CAT, no sign-in, Post in 14 Dec 26 → "Add person" → "People · 10" unchanged; "▾ Incoming · 1" with Walknova, "no sign-in", "posting in 14 Dec". P: RECORD what is in sight right after the press (the form at the top, Incoming below People) — picture before any scroll.
2. Add Walkboss, sign-in `wkboss@mail`, Role Admin, Post in 15 Dec 26 → under Incoming after Walknova, his sign-in, green dot, Admin badge.
3. Open Walkboss → his whole row.
4. Sign out; sign in as `wkboss@mail` → RECORD whether he can sign in before 15 Dec and, if so, his own Admin → Users: his row under Incoming wearing "you", not openable.
5. Fold Incoming; add a third (Walkbeta, Post in 16 Dec 26) → RECORD whether Incoming opens for him or stays folded at "· 3".
6. Delete the three.
- Source: F21, A06. Rests on D3081, D3082, D308. Lessons 3, 5, 25, 28.

**U26: a tick that empties Outgoing or Incoming** (D and P) [F23 + A23]
Signed in: Kestrel on 149. Set-up: four-out.
1. Pilots → "Filter · 1"; "People · 5", "Showing 3 of 5 · Clear" (Condor, Kestrel, Osprey); "▾ Outgoing · 4" with Harrier and Merlin; "▾ Incoming · 1" with "Nobody matches."; the block keeps Hunter, Saber.
2. WSOs instead → People: Falcon, Gannet ("Showing 2 of 5"); Outgoing: Raven, Shrike; Incoming: Heron; the block "· 3" with "Nobody matches." and "▸ View only · 1 person".
3. Personnel alone → People "Showing 0 of 5" and its "Nobody matches."; "Outgoing · 4", "Incoming · 1", "From other squadrons · 3" each with its own "Nobody matches."; open "▸ 142" → Cotter, Ratchet, Widget.
4. Fold "▾ Outgoing · 4" while emptied → "▸ Outgoing · 4", its line hidden. Unfold.
5. Role → Member → People: Osprey only; Outgoing and Incoming "Nobody matches."; the block: no named row, "▸ View only · 1 person" (Ranger) under the heading, no "Nobody matches.". **SHOW HIM** (not drawn).
6. With Pilots ticked type `heron` → "Nobody matches." alone under the top row, "Filter · 1" still lit. Clear the search, then "Clear all" → every group whole.
- Source: F23, A23. Rests on D3085, D3081, Pass 0 D8; q60-rec1 (use out2 for the drawing's own state). Lessons 1, 8, 17, 23b, 27.

**U27: a heading he folded opens on a match, and folds again** (D and P) [F24 + A14]
Signed in: Kestrel on 149. Set-up: four-out; Condor archived.
1. Fold Outgoing, Incoming, the block, "▸ Archived" by hand. `rav` → only "▾ Outgoing · 4" open on Raven, first under the top row at 18px. Clear → all folded again.
2. `heron` → "▾ Incoming · 1" on Heron; clear → folded. `hun` → the block on Hunter; clear → folded. `condor` → "▾ Archived · 1" on Condor; clear → folded.
3. `rav`; fold "▾ Outgoing · 4" during it → the heading alone, count kept. Change to `rave` → RECORD whether it opens again. Clear → folded.
4. All open; `zzqq` → none drawn, "Nobody matches."; clear → all open.
5. `osprey` → none of the groups drawn; clear → each as he left it.
6. No fold press or search saves anything.
- Source: F24, A14. Rests on D3086, D2647, the contract; q61-rec1 (out3). Lessons 1, 17, 22, 27.

**U28: a search finds a coming or going man once; other squadrons see nothing of it** (D and P) [F25 + A24]
Signed in: Kestrel on 149, then Saber on 142. Set-up: Raven out Overseas Sqn 4 Jan 27; Osprey out SANS 11 Jan 27; Heron arriving 14 Dec 26.
1. `rav` → Raven under Outgoing only; no People heading. `us9` → Osprey under Outgoing only. `heron` → Heron under Incoming only.
2. `er` → "People · 7" with Harrier and Merlin; Outgoing not drawn; "▾ Incoming · 1" with Heron; the block and 142 as U13 step 4.
3. Osprey's row open under Outgoing, Role changed (not saved); `rav` → only Raven drawn, Osprey's row held; clear → Osprey's row open, the change kept. With it held, `us9` → open under Outgoing, the change kept.
4. Saber on 142: `rav`, `heron` → their short rows under "▾ 149 · 10 people" only, no tag, no sign-in, no Outgoing or Incoming on 142.
- Source: F25, A24. Rests on D3081, D2647, U4 decision 3, D2625. Lessons 3, 22, 23.

**U29: a fold pressed over a changed row, in each group; Archived keeps its own rule** (D and P) [A15]
Signed in: Kestrel on 149. Set-up: four-out; Osprey given a posting out too (SANS 11 Jan 27); Condor archived.
1. Osprey under Outgoing, Role changed; fold Outgoing → closes as Cancel, no note; re-open → unchanged.
2. Heron under Incoming, Give sign-in typed; fold Incoming → the same.
3. In "▸ Archived", type Walkrename in Condor's callsign box; fold Archived, re-open → his typing returns (the Archived fold's own rule). Cancel it.
- Source: A15. Rests on D2654 E9h, the contract, red team A2. Lessons 17, 27, 32.

---

## G. The day a posting lands (clock stand-in)

**U30: the page left open across the day** (D and P) [F28 + A26]
Signed in: Kestrel on 149. Set-up: from T+1 — Harrier no outcome, Raven Overseas Sqn, Merlin Delete, Shrike SANS; Heron restored with Post in T+1. Admin → Users open: "People · 5", "▾ Outgoing · 4", "▾ Incoming · 1".
1. Midnight by the page's clock; bring the page to the front, no reload → no Outgoing, no Incoming, heading and all; "People · 8": Harrier ("posted out <T+1>"), Shrike (RECORD the exact tag), Heron with no tag, the five others; "▸ Archived · 1" (Raven); Merlin nowhere. The block moved up; no gap left.
2. Reload → the same page. Sign out and in as Hunter on 149 → the same.
3. Fresh world, same set-up, the app left on the Leave War over midnight; open Admin → Users after → as step 1.
4. Fresh world, Outgoing folded by hand before midnight → after it, no leftover heading; post Condor out for a later day → RECORD whether the new Outgoing comes up folded or open.
- Source: F28, A26. Rests on the contract ("The day a posting lands"), V34. Lessons 10, 29.

**U31: the day lands with his row open** (D; step 1 also P) [F29 + A25 + A26]
Signed in: Kestrel on 149. Set-up per step: the man posted from T+1 (give a sign-in first where the step needs one).
1. Osprey, no outcome; his row open under Outgoing, Role changed; midnight; page to the front → his row open on People, the change kept, no note; Outgoing gone. Cancel, re-open → nothing saved.
2. Shrike, SANS; sign-in typed in his row; midnight → open on People, typing kept; RECORD his tag.
3. Raven (given a sign-in), Overseas Sqn; row open with a change; midnight → the row closes with "Raven’s row changed while it was open, so nothing was saved. Open it again."; Raven under "▸ Archived · 1", his account suspended; nothing saved. **SHOW HIM** the note.
4. Walkone (a sign-in), Delete; row open; midnight → the row closes with no note; he is gone from every list; his sign-in gives no access. **SHOW HIM** the silent closing (the builder's reading: the note's "Open it again" is untrue of a man who is gone).
5. Heron arriving T+1; row open under Incoming; midnight → open on People, no tag, no note; Incoming gone.
6. Osprey again (none), row open with a change; midnight; without bringing anything else to the front, press Save at once → RECORD: either the page had redrawn (then step 1's result and the Save writes) or the Save is refused with the note and nothing written. A Save that writes while the screen still shows him under Outgoing is a finding.
7. Hunter's row open in 149's block; Saber has posted Hunter out of 142, Overseas Sqn, from T+1 → midnight → on Kestrel's page the row closes with the note; Hunter gone from the block; "· 2"; "▸ 142 · 60 people"; Kestrel's bell: "Plan of 149 ended: posted out overseas" (RECORD).
8. Repeat step 1 with the row closed, and with `osprey` left typed.
- Source: F29, A25, A26. Rests on the contract, D2730 Q13, s2-36. Lessons 3, 10, 29, 32.

---

## H. Kestrel, 149's last admin

**U32: Kestrel posts himself out** (D and P) [F26 + A27]
Signed in: Kestrel, then Hunter, then Saber. Set-up: base world.
1. The Leave War: Kestrel's cell → Post out → no outcome → 18 Jan 27 → RECORD the sheet's line before "Post out" (expected "On 18 Jan: off the manpower, nothing else.", no warning).
2. Admin → Users → "People · 9" without him; "▾ Outgoing · 1": his full row, `ad9`, Admin badge, "you", his tag; a press opens nothing; D hover "Your own account — another admin can change it".
3. Undo. Again with Overseas Sqn → before the press the sheet says "Kestrel is 149's last admin. The posting waits until 149 has another admin."; saving is allowed; his Outgoing row: RECORD any line.
4. Undo. Again with Delete → RECORD the sheet's warning and the "Delete Kestrel?" card.
5. Hunter (149 picked) opens Kestrel's row under Outgoing → every control; the Role's last-admin words "Kestrel is 149's last admin. Only 149's own admins or a master admin can make another.".
6. Saber on 149 opens it → "Kestrel is 149's last admin. Make another admin of 149 first.".
- Source: F26, A27. Rests on D306, D2806, D2816, D3081; "Drawn on the running app"; C7. Lessons 23, 32, 33.

**U33: the last admin's day comes** (D; clock stand-in; last in its world) [F27 + A27]
Signed in: Kestrel, then Saber. Set-up: Kestrel posted out Overseas Sqn from T+1; Admin → Users left open.
1. Midnight; page to the front → Kestrel not archived, still signed in; not under Outgoing (the heading gone); on People with "you" and "Kestrel is 149's last admin. The posting waits until 149 has another admin." **SHOW HIM** the held posting returning him to People.
2. Saber makes Osprey a 149 admin → RECORD what happens to Kestrel and when (the posting runs by itself once the reason goes): archived, "▸ Archived · 1", "People · 9", his account suspended.
3. Fresh world, the same with Delete → after Osprey is made admin RECORD: Kestrel gone, no Archived row.
4. Fresh world, no outcome → past midnight Kestrel on People reading "posted out <T+1>", still signed in, still an admin.
- Source: F27, A27. Rests on D306, the contract (a posting held on its date is not Outgoing). Lessons 29, 32.

---

## I. Another squadron's man who is himself leaving

**U34: Hunter posting out of 142, seen from 142 and from 149** (D and P) [F30 + A24]
Signed in: Saber, Hunter, Kestrel. Set-up: Saber posts Hunter out of 142, Overseas Sqn, 4 Jan 27.
1. Saber on 142 → "▾ Outgoing · 1": Hunter's full row, `ad2`, Admin badge, his tag; "People · 60".
2. Hunter on 142 → his own row under Outgoing wears "you", cannot be opened.
3. Kestrel on 149 → Hunter still in the block, the same short row: no tag, no date, nothing of his leaving; under "▾ 142" (opened) the same; "▸ 142 · 61 people" whole; 149 has no Outgoing.
4. Kestrel `hun` → the block alone. Opens Hunter → the access line only.
- Source: F30, A24. Rests on D2625, C5 (no short row wears a tag), D3081. Lessons 23, 25, 33.

---

## J. Landings

**U35: a bell line's tap lands where the man stands now** (D and P) [F31 + A31]
Signed in: Saber to make changes; Kestrel and Hunter to read their bells. Set-up: base world; Saber on 149 ends then gives Hunter Plan of 149 → Kestrel's bell "Given Plan of 149" (and Hunter's? RECORD who gets it).
1. Kestrel folds "View only" and the block, types `zzqq`, ticks Personnel; taps the line → Admin → Users of 149; the search and every tick gone; the block open; Hunter ringed in the named rows, the ring clear of the block's edges and of the top bar; not opened (RECORD). After the ring fades the block stays open; a later search and clear keep it open.
2. Saber lowers Hunter to View → Kestrel's bell "Plan of 149 ended" (RECORD the words); Kestrel folds both; taps it → the block and "View only" open, Hunter ringed in "View only", in sight.
3. Saber ends Hunter's right → tap the same line → the block "· 2"; "▾ 142 · 61 people" opens, Hunter ringed there.
4. P: the ringed row in sight once the page settles, not under the top row nor below the screen — picture before any scroll.
5. Saber gives Mako Plan of 149; Hunter (142 picked) taps that line on his bell → 149's page, Mako ringed in the block. KR is not built: RECORD what happens to anything Hunter had open.
- Source: F31, A31. Rests on D2730 Q4, D3005, D3007, D2654 E6, the contract (R9); s2-34. Lessons 3, 5, 10, 12, 22, 23, 28.

**U36: a landing on a man under Outgoing or Incoming** (D and P) [F32]
Signed in: Kestrel on 149. Set-up: Raven out 4 Jan 27; Heron arriving 14 Dec 26; Outgoing and Incoming folded by hand.
1. Find any bell line naming Raven or Heron (RECORD which exist). Tap it → his group unfolded, him ringed there, never on People; the group stays open.
2. If none exists, RECORD it, and use any other link to his row (Quals, the Leave War) if one exists (RECORD which).
- Source: F32. Rests on the contract (R9), D3081. Lessons 5, 23.

**U37: "Edit on 142 →"** (D and P) [F33 + A32 + F30 step 6]
Signed in: Saber and Hunter on 149; Kestrel as the control. Set-up: base world.
1. Saber opens Hunter in the block, nothing picked, "Edit on 142 →" → the picker on 142; search and ticks gone; Hunter's whole row open and ringed on People. RECORD with an unsaved pick first (today the pick's door refuses an unsaved row: RECORD its words; KR will change this).
2. Saber, Ranger in "View only" → 142's page at Ranger's row. Hunter, the same → Hunter can change him there.
3. Hunter opens Saber in the block → the link → 142's page at Saber's row; RECORD what Hunter can do.
4. With Hunter posted out of 142 (U34's set-up): Saber's link → Hunter's row under "▾ Outgoing · 1" on 142, never on People; again with 142's Outgoing folded first → opened for him.
5. With Ranger archived and restored on 142 with Post in 14 Dec 26, then given View of 149 again (RECORD if refused) → the link lands under "▾ Incoming · 1".
6. A man of 142 with no sign-in holding a right is impossible (a right needs a sign-in) — skip. Kestrel sees no "Edit on 142 →" on any block row.
7. P: the link whole or wrapped cleanly; the landed row in sight.
- Source: F33, A32, F30. Rests on D2652 N5, D2821, D2825, D3081, the contract. Lessons 3, 5, 12, 23, 28, 32.

---

## K. Keys, gaps, drawings, rows, the phone's foot

**U38: the keys** (D only) [F38 + A33]
Signed in: Kestrel on 149. Set-up: four-out.
1. Tab from the search box down the page → Outgoing, Incoming, "From other squadrons", "View only" each take the keys in page order with a visible ring; Enter and Space fold and unfold each; the accessibility tree reads expanded / collapsed.
2. Hunter in the block by Enter, a pick, Escape → closed, nothing saved; RECORD where the keys go. **SHOW HIM:** the build sends them to his row where it still stands, else to the block's heading (a deliberate change).
3. The fallback: fold the block and "View only"; `rang`; open Ranger; clear while his row holds the folds open; Escape → the row closes, the folds fall back, the keys on the block's heading. **SHOW HIM.** With the block open first → the keys on the "View only" pill.
4. Raven under Outgoing; Escape → the keys on Raven's row.
5. Filter open over an open row: the first Escape closes Filter (keys on Filter), the second the row.
6. Fold a heading by the keys over a changed row → closes as Cancel.
7. After U14's travel (block ↔ 142): Escape → RECORD where the keys go.
- Source: F38, A33. Rests on the brief's second deliberate change, the keyboard contract. Lessons 14, 19, 32.

**U39: the first line 18px under the top row** (D and P) [F34 + A34]
Signed in: Kestrel on 149; Saber on 142; Mako on 150. Measure from the top row's foot (on P the Add button's foot) to the first line's box.

| State | First line | Expected |
|---|---|---|
| no search, nobody waiting | "Waiting for access" | 18px |
| `osprey` (149) / an own man (142, 150) | "People · n" | 18px |
| `hun` on 149 | "▾ From other squadrons · 3" | 18px |
| `rang` on 149 | the block's heading, "View only" open under it | 18px |
| `rav` (Raven out) | "▾ Outgoing · 1" | 18px |
| `heron` (Heron arriving) | "▾ Incoming · 1" | 18px |
| an archived man's callsign | "▾ Archived · 1" | 18px |
| `outlaw` on 149 | "▾ 142 · 61 people" | RECORD; SHOW HIM if not 18 (clash 2) |
| `zzqq` | "Nobody matches." | 18px |
| a request waiting + `hun` | Waiting first; RECORD the gap between its rule and the block | RECORD |
| the Add form open + `hun` | the form; RECORD what stands under it and its gap | RECORD |
| Pilots ticked + `hun` | the block | 18px |

- No search: each of Outgoing, Incoming and the block stands its group gap (24px) below what is above it (the kit's drawing build); a folded heading the height of `j6-*-fold`'s.
- Compare the heading's box apart from its letters. No hidden group adds a second gap.
- Source: F34, A34. Rests on D3004, D3006, the contract's first-line paragraph. Lessons 8, 9, 22, 23b, 27.

**U40: every picture the drawings are compared with** (D and P) [F35 + A35]
The walker makes each state through the app and hands the host a full-page picture and its crop; the host runs the drawing check (`scripts/drawcheck/specs/msq-s2-u5.mjs`) for the five scripted states and looks by eye at the rest.
- Scripted (its worlds are base2 / out3 / out2, so the counts match the drawings): `q57-rec1-{d,p}` (out3: People · 6, Outgoing · 3, Incoming · 1, block · 4); `q59-rec-{d,p}` (out3, Hunter open under "▾ 142", View, then "Hun"); `q59-rec2-{d,p}` (the search cleared); `q60-rec1-{d,p}` (out2, Pilots ticked); `q61-rec1-{d,p}` (out3, Outgoing folded, "Rav").
- By eye: `s2-23-{d,p}` (Outgoing's and Incoming's headings and rows only); `s2-08-{d,p}` and `q00-empty-fold` (142's empty block, open and folded); `s2-13` ("View only" opened); `s2-14` (a block row opened); `s2-37` (Hunter's own row in the block, "you"); `s2-06` (a search opening "View only", at the 18px gap); `s2-09` (its page half); `s2-34-{d,p}-lands` (the Plan line's landing); `j6-d-A-149`, `j6-p-149`, `j6-d-A-142`, `j6-p-142`, `j6-d-A-fold`, `j6-p-fold` (order and headings' look only).
- EXPECTED: every part within about 2px in place, size, colour and text line; each difference listed and marked. Not differences: no jumps (U6); no man of another squadron under Incoming, Raven's "· to 150", Osprey's ADMIN badge (the Transfer step's, `j6`); s2-23's People list (set aside by D3081); the kit's teal ring. **SHOW HIM** any departure, the landing ring among them.
- Source: F35, A35. Rests on C6, decision 9, D1494, D1495, D1424. Lessons 8, 22, 32.

**U41: rows measured in every group** (D and P) [F36]
Signed in: Kestrel on 149. Set-up: four-out; Osprey also posted out (SANS 11 Jan 27); "View only" and "▾ 142" open.
- On each kind of row — People's; Outgoing's with no sign-in and with a sign-in and badge (Osprey); Incoming's; the block's named; "View only"'s; a 142 fold's — measure: the callsign's left edge, the second line's left edge, the dots' centres against People's column heads, the badge's right edge, the row's height, the rule under it.
- EXPECTED: one left edge for every list; dots in one column down the page; Outgoing's and Incoming's rows the height of People's rows of the same kind; the grey "142" on the callsign's line; "you" and the tag never over the dots. P with an iPhone's letters: the tag on its own line; the "View only" pill and the squadron pills one height; no row wider than the screen.
- Source: F36. Rests on D3081 ("his full People row"), s2-23. Lessons 9, 23b.

**U42: a phone tap near the page's foot** (P only) [F37 + A36]
Signed in: Kestrel on 149. Set-up: four-out; "▸ 142" open to lengthen the page.
1. Scroll to the very foot; tap "▸ View only · 1 person" → RECORD whether Ranger is in sight (picture before scrolling).
2. Tap Hunter's block row when it is the last thing on screen → RECORD whether the opened line, Save and Cancel are in sight.
3. Tap "▾ From other squadrons · 3", "▾ Outgoing", "▾ Incoming", "▸ 150 · 1 person" near the foot → RECORD whether each heading stays under the finger; measure the heading and its neighbours before and after. Fold and unfold slowly, quickly, and again before it settles.
4. Scroll to 142's last row; tap it → RECORD where the opened row is.
5. Flick to the foot and back → the top row and every heading where they were; the top bar opaque.
- All RECORD for his look: known leads (U3 leads 1; U4 leads 2), not new questions. The real iPhone's bounce and folding toolbar go to his look.
- Source: F37, A36. Lessons 3, 5, 17, 21, 24, 26, 27, 28, 30.

---

## L. Everyday tasks, with the rest of the page (D1557)

**U43: requests waiting, the Add form, and "Nobody matches."** (D and P) [F39 + A19]
Signed in: Kestrel on 149. Set-up: four-out; first no request, then a request waiting (Nova).
1. No request: `zzqq` → every heading gone, one "Nobody matches." under the top row. Open "+ Add a person" → the form, and "Nobody matches." below it, never a second empty list. Cancel.
2. Nova waiting, no search → Waiting shows her; the rest as U20.
3. `rav` → Waiting whole with Nova, a rule, then "▾ Outgoing · 4" with Raven.
4. `zzqq` → Waiting, then one "Nobody matches."; no Outgoing, Incoming or block. `nova` → Waiting and "Nobody matches." (a request is never a search result).
5. "+ Add a person", type a callsign, then `hun` in the search → the form keeps its typing; under it the block with Hunter.
6. Cancel the form; Refuse Nova → her request goes, nobody added.
- Source: F39, A19. Rests on D2647, D2992, D2995, the contract. Lessons 1, 3, 17, 23b.

**U44: add, give a sign-in, change, suspend and enable — on each page** (D and P) [A05]
Signed in: Hunter on 142, Kestrel on 149, Mako on 150; again as Saber. Set-up: base world, each page alone.
1. "+ Add a person": Walkone, initials, Pilot, CAT C, no sign-in → Cancel → re-open: nothing kept. Fill again → "Add person" → People up by one (62, 11 or 2); Walkone "no sign-in", grey Sign-in dot, green Roster dot.
2. Open him; open and close "What each role allows"; sign-in `wkone@mail`, Member → "Give sign-in". Re-open: saved.
3. Change the sign-in, Cancel, re-open → the saved one. Change it, Save → saved.
4. Suspend → his old access does not work (sign in as him: RECORD the screen); Enable → it works again. Counts and groups unchanged by Suspend and Enable.
5. RECORD each receipt's words. Delete him (two presses).
- Source: A05. Rests on the one-door contract, D2625, D2730. Lessons 3, 12, 14, 17, 23b, 25, 33.

**U45: requests answered on each page** (D and P) [A06]
Signed in: applicants, then each page's own admin. Set-up: "+ Add a person" Walkroster (no sign-in); on the sign-in screen three unused sign-ins press "Request access" to that squadron: as Walkroster, as Walknew, as Walkrefuse; each signs out.
1. `zzqq` and Personnel ticked → Waiting still shows all three with their sign-ins, Give access and Refuse; one "Nobody matches." below.
2. Give access → switch "On the roster" → "New person" → back; open and close its picker; Cancel. Re-open; link the first to Walkroster → one man gains the sign-in, no second row.
3. Give access to Walknew as "New person" with a "Post in" day ahead → one row under Incoming, not on People.
4. Refuse the third → gone, nobody added. Another squadron's requests never show here.
5. RECORD each receipt's words.
- Source: A06. Rests on D2647, D2652 N13, D3081, the waiting list's contract. Lessons 3, 12, 14, 16, 19, 25.

**U46: archive, rename, restore and delete — on each page** (D and P) [A07]
Signed in: Hunter on 142, Kestrel on 149, Mako on 150. Set-up: a Walkone with a member sign-in on each page.
1. Archive him → People back to its start; "▸ Archived · 1". Open it and his row.
2. Callsign → Walkreturn → "Save name" → still archived.
3. Walkback typed, a "Post in" day ahead → "Restore as Walkback" → Archived gone; "▾ Incoming · 1" with his full row; People unchanged. His sign-in works before the date (RECORD what his row says about when the Leave War counts him).
4. Delete once, Cancel → still there. Re-open, the two-press delete → Incoming gone; no Archived row; the sign-in gives no access.
5. RECORD each receipt's words.
- Source: A07. Rests on the one-door contract, D3081, D3082, D308. Lessons 3, 14, 16, 17, 19, 25, 33.

**U47: every box, calendar, picker and way out** (D and P) [A37]
Signed in: Kestrel on 149; the same controls on 142 and 150 by their admins. Set-up: U44–U46 and U23 give the forms.
- Tap each field: search; callsign; initials; Pilot / WSO / Personnel; CAT; sign-in; Role; "Post in"; each access line.
- Open the date calendar, its month and year lists; close the inner one before the form.
- Open the person picker and "What each role allows" from every place they occur.
- Cancel, Escape and a press outside, each alone: an inner close never closes the row under it or saves typing.
- After a warning at a box: tap away, tap it afresh, type the value it shows, then a valid one → RECORD the warning's words and whether it clears.
- Side-by-side boxes at desktop width and with iPhone letters, the long seat label included.
- The phone's native date picker and keyboard push go to his look.
- Source: A37. Lessons 4, 5, 12, 14, 16, 19, 23b, 28, 30.

**U48: the page hidden and shown again, by every road** (D and P WebKit) [F41 + A38]
Signed in: Kestrel on 149. Set-up: base world, Admin → Users open.
1. To the Leave War; post Raven out 4 Jan 27; back by the Admin tab → "People · 9", "▾ Outgoing · 1" on the first frame (picture it).
2. To the Leave War; take the posting back (its sheet, or Undo); back by the browser's Back (P: the phone's back) → Outgoing gone, "People · 10".
3. Another Admin section and back; another top page and back.
4. The browser in the background past the app's idle time; back → the page as left, folds as left.
5. With a posting due T+1 and Users hidden: midnight by the page's clock, then return → the first frame already the new day's.
6. Sign out, sign in as Osprey → nothing of the admin's page shows.
- Source: F41, A38. Lessons 10, 22, 29.

**U49: open work when he leaves the page or the squadron (RECORD — KR is not built)** (D) [F40 + A38 part]
Signed in: Saber on 149. Set-up: base world.
1. Hunter in the block, View; pick 142 in the Schedules menu → RECORD what happens to the row and any note. Back on 149 → RECORD.
2. The same, then tap a bell line of another squadron → RECORD.
3. The same with the row followed into the block by `hun` → RECORD.
4. Raven under Outgoing (posted 4 Jan 27) with a change; Quals and back → RECORD.
- Nothing here is pass or fail.
- Source: F40, A38. Rests on D2825. Lessons 3, 10.

---

## M. A press after another admin's unseen change (clash 1)

**U50: Save or a line press after another admin's unseen change** (D only) [A30 + F16]
Signed in: Kestrel (the row) and Saber (the change).
- **Under the brief's one-tab rule (default):** first establish whether signing out and in keeps Kestrel's open row. If it does not (expected), mark every case below "NOT EXERCISED under the one-tab rule — held by the unit tests of R8a (Pass B1)", never a pass, and list it in the evidence sheet.
- **Only if the host allows a second tab as a stand-in for a second admin's device** (named so in the evidence sheet): first RECORD whether tab 1 stays signed in as Kestrel when tab 2 signs in as Saber; if not, stop as above. Then:
  1. Tab 1: Hunter in the block, View. Tab 2: Saber sets Hunter to None, Save. Tab 1: Save → refused: the row closes, the note "Hunter’s row changed while it was open, so nothing was saved. Open it again.", nothing written (check in tab 2, reloaded). **SHOW HIM** (a deliberate change: it used to save in two cases).
  2. The same from Hunter's copy under "▾ 142".
  3. Plan lowered to View unseen; Kestrel's pick None; Save from the block, then from "▾ 142" → each refused with the note.
  4. Mako holds nothing; his row open under "▾ 150" with Plan picked; Saber gives Mako View unseen; Save → refused, Mako's View stands.
  5. Ranger View → None unseen, from "View only" and from "▾ 142".
  6. A line pressed (None, View or Plan) instead of Save after the unseen change → refused the same way. **SHOW HIM.**
  7. After each refusal press the row again → opens afresh on what he holds now.
- Source: A30, F16. Rests on the contract's guard paragraph (R8a), D2730 Q13, D2955. Lessons 3, 16, 32.

---

## N. What one squadron's admin can learn of another's man (security)

**U51: a sign-in never finds another squadron's man; headings and counts tell nothing** (D and P) [F14 + F43 + A39]
Signed in: Saber, then Kestrel on 149, then Mako on 150. Set-up: base world; Saber on 142 changes Ranger's sign-in to `qview7@mail` (checked free), Save.
1. Kestrel `zzqq` → picture the whole page: the top row and "Nobody matches." alone.
2. `qview7`, `ad2` → the same page as step 1, but the box's letters: no block, no "View only", no count, no fold, no rule.
3. `ad` → Kestrel on People; "▾ 142" on Blade and Nomad only; no block. `us` → Osprey alone.
4. `outlaw` → "▾ 142" on Outlaw only; the block not drawn. `rang` → the block "· 3", "View only · 1 person". The block's heading shows only for `rang`; its counts whenever shown are "· 3" and "· 1 person".
5. Repeat 1–4 with Pilots ticked, with the block and "View only" folded and open.
6. Mako on 150: `hun`, `ad2`, `zzqq` → only `hun` shows anything of Hunter.
7. Saber on 142: `qview7` → Ranger on People. Put Ranger's sign-in back to `us`.
8. Repeat after Saber suspends Ranger, and with Hunter posted out of 142 (U34) → nothing changes on 149.
- No developer-tools road counts.
- Source: F14, F43, A39. Rests on D2730 Q9, D2625, D2955, D2956, the contract (R5). Lessons 1, 10, 22, 33.

**U52: the sweep — everything 149's page says about Hunter, Saber and Ranger** (D and P) [F42 + A39]
Signed in: Kestrel on 149. Set-up, in turn by Saber on 142: Ranger suspended; Ranger's sign-in removed and given again (RECORD if offered); Hunter posted out of 142; Hunter's CAT changed on Quals.
- For each state, picture Hunter's, Saber's and Ranger's rows in the block, in "View only", under "▾ 142", opened and closed, and with `hun` / `rang` typed. EXPECTED: only callsign, grey "142", seat, CAT (the new CAT after Quals), the role in words ("admin", "master admin, full access", nothing for a member), "also plans 149" / "also views 149", and the 149 access line when opened. Never a sign-in name, a dot, a badge, "no sign-in", a posting tag or a held note.
- "From other squadrons · 3", "View only · 1 person", "▸ 142 · 61 people" do not change when Ranger is suspended or his sign-in changed.
- Filter → Role on 149 with "▾ 142" open: tick Member, Admin, Master admin, "Plans 149" one at a time → RECORD which 142 men each keeps. **SHOW HIM** what the Role ticks tell Kestrel about which 142 men have a sign-in (a known lead, U4 leads 6), apart from any sign-in itself.
- Source: F42, A39. Rests on D2625, D2652 N3, D2730 Q9, D2956. Lessons 22, 32, 33.

**U53: every new line of words, read as its reader** (D and P) [F44]
Read each where it stands, pictured: "From other squadrons · 3"; "From other squadrons" (no count); "Nobody from another squadron plans or views 142." (read by Hunter, 142's own admin, and by Saber); "▸ View only · 1 person" / "· 2 people"; "Outgoing · n"; "Incoming · n"; "Nobody matches." under each of the three headings; the note after a refused press; the tags (posting out / posting in / posted out); "Kestrel is 149's last admin. The posting waits until 149 has another admin." on his row.
- For each: who reads it; is it true for him; is the number its page's own; does it ask him for what is not his to do. The sibling lines left as they were ("Nobody matches." of People and of the page; "Nobody is waiting for access.") pictured beside them.
- Source: F44. Rests on the build brief §4 (the exact words), D2441. Lessons 33.

---

## The §7.11 lessons → scenarios (merged)
- **1** (state × reading table): U01, U03, U04, U07, U12–U15, U18–U21, U26, U27, U51; the Rules' heading and search tables.
- **2** (drags and swipes at ordinary speed): cannot apply — U5 adds no drag or swipe; the flick to the foot is in U42.
- **3** (what tells him; what is out of sight): PU, U07, U08, U10, U14, U16, U17, U23–U25, U31, U35, U37, U42, U43.
- **4** (a window leaving the page working): U11 (Give access and the Add form beside an open row), U19 (Filter), U47.
- **5** (a row brought into sight, at rest): U14, U25, U35–U37, U42, U47.
- **6** (handed to the phone): U42, U47 — the bounce, folding toolbar, keyboard and date picker go to his iPhone look.
- **7** (frame-steered motion): cannot apply — no steered motion added.
- **8** (approved drawing compared): U14, U20, U26, U27, U39, U40.
- **9** (lists measured, heads over figures): U03, U04, U15, U18–U20, U39, U41.
- **10** (hidden and shown again): U02, U16, U31, U35, U37, U48, U49, U51.
- **11** (a reading that depends on how much fits; the year's ends): no count or group depends on how much fits; the year's turn in U21.
- **12** (every page a window opens from): U05, U23, U35, U37, U44, U45, U47.
- **13** (pinch): cannot apply — no pinch surface.
- **14** (keyboard walk's boxes from the code): U38 (the new headings' buttons found by `data-group`), U44–U47.
- **15** (bars over a scrolling area): U42 step 5 (the top bar opaque); no new bar.
- **16** (after a refusal at a box): U06, U45–U47, U50 step 7.
- **17** (controls that show, hide or resize): PU, U03, U10–U16, U18, U19, U26, U27, U29, U42–U44, U46.
- **18** (print or download): cannot apply.
- **19** (each way a window closes): U10, U38, U45–U47.
- **20** (a gesture the ways a hand makes it): cannot apply — no gesture; quick and repeated fold taps in U42.
- **21** (what only his phone shows): U42.
- **22** (checked by what is drawn, first frames): U02, U12, U13, U27, U28, U35, U39, U40, U48, U51, U52.
- **23** (the ruled answer beside the build's): U02, U06, U11, U28, U32, U34–U37.
- **23b** (side-by-side boxes): every picture; U26, U39, U41, U43, U44, U47.
- **24** (top bar, flicked to the foot): U42.
- **25** (made through the app's own controls everywhere): U01, U04, U07, U08, U13, U15, U17, U20–U25, U34, U44–U46.
- **26** (what was under the finger stays): U42 step 3 (the heading under the finger).
- **27** (neighbouring controls measured): PU, U07, U10, U23, U26, U27, U29, U39, U42.
- **28** (phone: what a press opens, before scrolling): PU, U07, U14, U25, U35, U37, U42, U47.
- **29** (reads today past midnight): U22, U30, U31, U33, U48.
- **30** (phone taps pictured within 100 ms): the Rules; PU, U14, U42, U47.
- **31** (fitted inner scrolling at 125%): cannot apply — Admin → Users scrolls as the outer page; D runs a real 125% window throughout.
- **32** (a word the build had to read): U05, U06, U08, U09, U16, U17, U19, U20, U22, U24, U26, U31–U33, U37, U38, U40, U50, U52.
- **33** (words read as their reader): U02, U03, U05, U06, U08, U32, U34, U44, U46, U51–U53.

## Readings to show him (merged)
1. Saber's block row offering Save with nothing to save (U05).
2. A suspended master of another squadron staying named in the block (U09).
3. A row put away by his search, his standing changed meanwhile, coming back closed and silent (U16).
4. The regroupings his own Undo makes of an open row (U17).
5. The search-narrowed "of" in "Showing n of m" (U19).
6. People's count leaving the coming and going out, beside the whole count on another page (U20).
7. A man both arriving and leaving standing in Incoming (U22).
8. Restore after an archive from Outgoing: where his old posting goes (U24).
9. The block's heading over a folded "View only" with no "Nobody matches." under a Member tick (U26).
10. The row-changed note at a day that archives him; the silent closing where he is deleted (U31).
11. Kestrel's held posting returning him to People on its day (U33).
12. Escape's keys: his row where it stands, else the block's heading (U38).
13. Any drawing departure, the landing ring among them (U40).
14. A press after an unseen change refused with the note, a line press too (U50, if walked).
15. What the Role ticks tell one squadron's admin about another's sign-ins (U52).
16. A squadron heading standing first under the top row, if not 18px (U39, clash 2).

## Corrections
1. **A01, A20, A21, A25, A27: the walk's day.** Astra dated the browser walk by the unit tests' clock (15 Jul 26; postings 20 Jul 26, Heron 14 Dec 26 as an earlier date). The browser runs on the PC's real day (about 2 Dec 26, Singapore time — the kit's `today()`), so July dates are in the past. Every date is re-set: the kit's far dates, and T+1 for each midnight case.
2. **A01: Mako's CAT.** Astra wrote CAT C (the unit tests' `withThird()`); the walk's world is the kit's presses, CAT B. His CAT shows only on his row; nothing else changes.
3. **The world's step 3:** Kestrel's Plan of 150 is now ended from his row in 150's "From other squadrons", not from People (the drawing check's changed press). U01 records the block before and after.
4. **F05 step 2:** the line "Full access to 149, every page: its schedule and publishing, its settings, its people and their sign-ins." is the grey line under a picked Plan (Hunter's row), not Saber's; Saber's row reads "149" and "Full access", nothing to pick (`useraccess-model.ts`, `UserAccess.tsx`). Moved to U05 step 1.
5. **F07 step 3 (RECORD) and A10:** Restore does not put a View or Plan back — his D2311, built in `accounts.ts endRightsOfArchived` ("Restore does not put them back"). Now EXPECTED (U08 step 3). Making a member an admin again likewise gives back nothing: RECORD kept.
6. **F02 step 1 (RECORD whether a 142 man is under Outgoing):** Torch's seeded posting out is 13 Jan 26, past, so 142 has no Outgoing; his "posted out" tag on People is RECORD. Now EXPECTED.
7. **F31 step 2 ("find a bell line that names a View holder"):** a Plan lowered to View gives 149's admins "Plan of 149 ended" (`acctlines.ts`, `notices.ts`); its tap lands where Hunter stands now — "View only". That is the road; U35 step 2.
8. **F09 step 6 and F38 step 2 against the brief's "Escape to the block's heading":** the build sends the keys to his row where it is still drawn, else to his place's heading (`escRowAt`, the B1 and B2 reports). Both kept in U38, the heading case SHOW HIM.
9. **A31: "A plain bell landing does not itself open an untouched editor".** Kept as RECORD: the app's landing rings (the "Edit on 142 →" landing opens and rings); D3005's "open and ringed" is not explicit.
10. **F21's "Walkadm":** its sign-in would match the search `ad`. Renamed Walkboss, `wkboss@mail`. Astra's "Ufive…" men became "Walk…" men (U4's convention), each checked against the strings searched beside them.
11. **A32: "a foreign person without a sign-in" in the block:** impossible — a right needs a sign-in. Step dropped (U37 step 6).
12. **A22 and A06: approve "UfiveNew" with a future Post in:** checked — the Give access form's "New person" has its own "Post in" box (`UsersPanel.tsx`). Kept (U45 step 3).
13. **F23 step 1, "each Nobody matches. line 6px under its heading":** no ruling, contract line or drawing gives the figure. RECORD (U18 step 4).
14. **A27's "Before confirming, the sheet explains":** true for Overseas Sqn only ("Kestrel is 149's last admin. The posting waits until 149 has another admin.", `poHeldReason`); no outcome gives no warning; Delete's warning is another reader's — RECORD (U32 steps 1, 4).
15. **Checked and correct, no change:** every search string in both lists (the Rules' table); 149's ten men and their seats and CATs (F); "People · 10/61/1"; "Showing 5 of 10" for Pilots and for WSOs; Cotter, Ratchet and Widget as 142's Personnel; the last-admin words for Hunter and for Saber (F26); the refused-press note's words; the posting sheet's chips and their default (Overseas Sqn chosen; pressed again, none).

## Clashes for the host
- **Clash 1 — a press after another admin's unseen change (U50).** A30 keeps to the brief's one-tab rule and marks the cases NOT EXERCISED if signing out loses the open row; F16 walks them with a second tab of the same browser as a stand-in for a second device. The brief says people take turns in one tab. The host decides; the default written in U50 is the one-tab rule.
- **Clash 2 — a squadron heading standing first under the top row (U39, F34's `outlaw` row).** His D3004 says "one gap for the page's first line, whichever line it is" and D3006 "either first line … 18px"; the contract's first-line paragraph names only People, Archived, Outgoing, Incoming and the block. RECORD the gap; the host judges which governs before calling it a fault.
- **Beside the lists — Astra's blindness.** Astra reports its reading filter showed it part of the excluded handoff block. Not a disagreement about the screen; the host records whether Astra's scenario design stands as blind (the reads-owed list).

## Set aside, with reasons
- **A man arriving in or leaving by a move between squadrons; `q56t-rec-*`; foreign Incoming rows in `j6-*`** — Transfer to Sqn is not built (C5).
- **U6's jumps** in every drawing — not built.
- **KR's outcomes** — not built; U49 and the KR steps elsewhere are RECORD only.
- **The real iPhone's keyboard push, bounce, folding toolbar and native date picker** (A36, A37, F37) — not reachable by emulated touch; his iPhone look.
- **A30/F16's cases**, if the host keeps the one-tab rule — held by Pass B1's R8a unit tests, listed NOT EXERCISED.
- **A32's foreign man with no sign-in** — impossible by the app's rules (Correction 11).
- **Lessons 2, 7, 13, 18, 20, 31** — cannot apply (the lessons map says why).
- **Duplicates merged:** A01+F rules → U01; A02+F03 → U02; A03+F02+F04 → U03/U04; A04+F05 → U05; A08+F05/F26 → U06; A09+F06 → U07; A10+F07/F08 → U08/U09; A15+F09 → U10/U29; A16+F09/F19 → U11; A14+F10/F24 → U12/U27; A11+F11 → U13; A12+F12 → U14; A13+F12 → U15; A29+F13 → U16; A28+F15 → U17; A20+F17 → U20; A21+F18/F22 → U21/U22; A22+F19/F20 → U23/U24; A06+F21 → U25/U45; A23+F23 → U26; A24+F25 → U28; A25/A26+F28/F29 → U30/U31; A27+F26/F27 → U32/U33; A31+F31 → U35; A32+F33/F30 → U37; A33+F38 → U38; A34+F34 → U39; A35+F35 → U40; A36+F37 → U42; A19+F39 → U43; A38+F40/F41 → U48/U49; A30+F16 → U50; A39+F14/F42/F43 → U51/U52.

## The split — four walker runs on one frozen build
Each run starts from its own fresh copy of the base world, builds U01 itself, and makes its own set-ups. A run that archives Kestrel or deletes a seeded man does it last, or in a fresh copy.

- **Walker D (desktop, the U5 behaviour)** — U01 → U03 U04 U05 U06 U07 U08 U09 U10 U11 U12 U13 U14 U15 U16 U17 U18 U19 → U20 U21 U22 U26 U27 U28 U29 → U34 U35 U36 U37 U38 → U51 U52 → U50 (default: one-tab check only). About 3 hours.
- **Walker P (phone, the U5 behaviour)** — U01 → U03 U04 U05 U06 U07 U08 U10 U11 U12 U13 U14 U15 U18 U19 → U20 U26 U27 U28 U29 → U34 U35 U36 U37 → U51 U52. Desktop only, left out: U09, U16, U17, U21, U22, U38, U50. About 3 hours.
- **Walker E (desktop, the plain-user round, the everyday tasks, the posting day and the look)** — PU-D → U01 U02 → U23 U24 U25 → U43 U44 U45 U46 U47 → U39 U40 (desktop half) U41 U53 → U48 U49 → last, each in a fresh copy: U30 U31 U32 U33. About 3 hours.
- **Walker Q (phone, the same as E)** — PU-P → U01 U02 → U23 U24 U25 → U43 U44 U45 U46 U47 → U39 U40 (phone half) U41 U42 U53 → U48 → last, fresh copies: U30 U31 (step 1 only) U32. Phone only: U42. Desktop only, left out: U31 steps 2–8, U33, U49. About 3 hours.
- If a run is long: D and P may cut U13 step 4's row count and U52's Quals state, named as cuts in the evidence sheet; E may hand U47 to Q's spare time. U14 and U20 stay whole.
