# Walker D (desktop) — D3315 walk report (Admin → Users: a change of squadron clears the Filter's ticks and the search)

Build: bundle index-iWpHmBTd.js at http://localhost:4783/ (SC_DIST D:/wt/a278-dist-28f6d6536), SC_DEV=d. Worlds made by the host (step 1 skipped).
Runs: walk-a-d, walk-b-d, walk-c-d — one attempt each, no ONLY= re-runs needed. Pictures: raptor-port/docs/img/handpass/2026-12-05-users-switch-clears/<run>/.

Totals: 48 rows — 39 PASS, 8 RECORD, 1 FAIL (judged the script's, not the app's), 0 NOT WALKED.

## Rows

| Step | Verdict | What the picture shows | Picture |
|---|---|---|---|
| d-W1-wsoR / rWso / three / findOnly / tickOnly / nobody | PASS ×6 | 142 narrowed each way, 149 picked by the top bar: on 149 Filter plain, search empty, no Showing line, 12 rows, People lit; no narrowed frame of 149 in the frame capture (2 frames, 1 of 149); panel reopened shows no tick | walk-a-d/d-W1-*-1-narrowed, -3-149, -4-panel |
| d-W2a | PASS | 149 narrowed (Filter · 1, "a", Showing 2 of 5), then 142 picked: 142 whole, 61 rows, no Showing line | walk-a-d/d-W2-a-back-on-142.png |
| d-W2b | PASS | two quick picks 149→142: 142 whole | walk-a-d/d-W2-b-quick.png |
| d-W3-squadrons | PASS | narrowed 142, Squadrons card, 149 picked there, back to Users: 149 whole | walk-a-d/d-W3-squadrons-1..3 |
| d-W3-squadronsr | RECORD | 149's Users at the top (scroll 0): bar "149 ▾", search box empty with its placeholder, Filter plain (no count, no tint), "Waiting for access — Nobody is waiting for access.", PEOPLE · 10, Condor…Shrike (10 rows, Osprey and Raven with the amber "POSTED OUT 5 DEC · SANS" tag); left card: People 10 lit (cyan), From other squadrons 3 | walk-a-d/d-W3-squadrons-3-users.png |
| d-W3-roundtrip | PASS | 149 then 142 picked on the Squadrons card, back to Users: 142 whole | walk-a-d/d-W3-roundtrip-1..3 |
| d-W3-roundtripr | RECORD | 142's Users at the top: search empty, Filter plain, Nobody waiting, PEOPLE · 61 starting Ace, Anvil, Basher…; People 61 lit, From other squadrons 0 | walk-a-d/d-W3-roundtrip-3-users.png |
| d-W4 | PASS | 142 narrowed scrolled to its foot (y 1016), 149 picked: whole, at its top (y 0), People lit | walk-a-d/d-W4-1-foot, -3-149 |
| d-W5 | PASS | "Edit on 142 →" from 149 narrowed ("Hunt", Filter · 1): 142 whole, Hunter's row open in full and ringed on screen; still whole 7 s later | walk-a-d/d-W5-1..3 |
| d-W6 | PASS | Hunter (Plan of 149): 142→149 whole, 149→142 whole | walk-a-d/d-W6-1-149, -2-142 |
| d-W7 | PASS | after a pick's clear, search box, Filter and "+ Add a person" stand exactly where a fresh open draws them (search 336.68 wide, Filter at x 994) | walk-a-d/d-W7-after-pick.png |
| d-W8 | PASS | picker opened and shut with Escape, then 142 picked while on 142: Filter · 1, "r", Showing 12 of 32 kept | walk-a-d/d-W8-1, -2 |
| d-B1 ×6 (hunter/saber × wsoR/pilots/search) | PASS ×6 | bell line about Raven tapped from 142 narrowed: 149 whole, Raven ringed on screen (y 262) | walk-b-d/d-B1-*-1-narrowed, -3-landed |
| d-B2 | PASS | Hunter, Squadrons card showing, taps the Raven line: Users of 149 whole, Raven ringed | walk-b-d/d-B2-2-landed.png |
| d-B3a | PASS | Kestrel on 149, Pilots ticked: tick stays (Showing 5 of 10), Osprey ringed | walk-b-d/d-B3a-1, -3 |
| d-B3b | PASS | Pilots + Admin: every tick gone, Osprey ringed | walk-b-d/d-B3b-1, -3 |
| d-B3c | PASS | Pilots + "zzq": search gone, Pilots stays, Osprey ringed | walk-b-d/d-B3c-1, -3 |
| d-B3d | RECORD | Before: Kestrel on 149, search "Osp", Filter · 1 (cyan), "Showing 1 of 1 · Clear", Osprey alone. After the bell line: the search box is EMPTY (placeholder back) though "Osp" did not hide him; Filter · 1 (cyan) stays; "Showing 5 of 10 · Clear"; Condor, Harrier, Kestrel (YOU), Merlin, Osprey; Osprey in a blue ring; "From other squadrons · 3" fold open below (Hunter 142, Saber 142, View only · 1 person, 142 · 60 people) | walk-b-d/d-B3d-1-narrowed, -3-landed |
| d-B4 | PASS | 149 narrowed (Pilots, "e"): the outgoing/incoming jumps are not drawn; Others and People jumps keep Filter · 1, "e", Showing 4 of 8 | walk-b-d/d-B4-others, -people |
| d-B5a | PASS | 142 narrowed, Squadrons card, People pressed: search gone, WSOs tick stays (Showing 24 of 61) | walk-b-d/d-B5a.png |
| d-B5b | PASS | 149 picked on the card, a jump pressed: 149 whole | walk-b-d/d-B5b.png |
| d-B6a | PASS | Ranger's row open with a change, 149 picked: "Blocked: save or cancel the open row, then pick 149."; stays on 142, "Rang", row open | walk-b-d/d-B6-1, -3 |
| d-B6b | PASS | row cancelled, 149 picked: whole | walk-b-d/d-B6-4-after-cancel.png |
| d-B6c | PASS | Basher's row open unchanged, 149 picked: 149 whole, no row open | walk-b-d/d-B6-6-149.png |
| d-B7 | PASS (records "refused") | Bell list open (Osprey and Raven lines, Show 142 / 149, Mark all read); grey note under it "⊘ Blocked: save or cancel the open row, then press this line again."; page stays on 142: search "Rang", Showing 1 of 1 · Clear, Ranger's row open (sign-in "us", Member, 149 None/View/Plan, Save…Cancel). Refused, nothing cleared, row kept | walk-b-d/d-B7-2-after.png |
| d-B8 | FAIL — script's | See below. Both pictures: 149's Users, bar "149 ▾", search empty, Filter plain, no Showing line, "WAITING FOR ACCESS: nova@mail — asked as Nova · NV · Pilot · CAT OCU · 5/12 02:51" with Give access / Refuse; passing note "1 waiting for access to 149"; Users card "1 waiting for access", Admin tab badge 1 | walk-b-d/d-B8-1-bell, -2-landed |
| d-B9 | PASS | 142 narrowed at 23:59:27, left 70 s to 00:00:37 next day: Filter · 1, "r", Showing 12 of 32 unchanged | walk-b-d/d-B9-after-midnight.png |
| d-C1a | PASS | panel open with ✓WSOs and "r" on 142, 149 picked: panel shut, Filter plain, search empty, 149 whole; panel reopened by the script shows no chip ticked | walk-c-d/d-C1-1, -2, -3 |
| d-C1b | RECORD | After the pick the panel is SHUT (d-C1-2: 149 whole, no panel). d-C1-3 shows the panel the script reopened: Seat Pilots/WSOs/Personnel, CAT IP…OCU, Role Member/Admin/Plans 149/Master admin, Clear all, none ticked. Same 15 chips on both squadrons; the Plans chip reads "Plans 142" on 142, "Plans 149" on 149 | walk-c-d/d-C1-2-pick, -3-149 |
| d-C2 | PASS | typing "r" (box focused), 149 picked: box empty, list whole, focus moved to the squadron button; then "a" typed reads "a" | walk-c-d/d-C2-1..4 |
| d-C3a | PASS (records "went through") | empty add form, 142 narrowed, 149 picked: no note, form gone, 149 whole | walk-c-d/d-C3a-1, -3 |
| d-C3b | RECORD | Add form with "Bandit" typed: refused. Grey note at the top left "⊘ Blocked: add or cancel the new person, then pick 149." (it covers most of the "Admin" title); still on 142: "r", Filter · 1, ADD A PERSON form open (Bandit, Post in Sat 5 Dec 26, Add person / Cancel), "+ Add a person" button hidden while the form is open, Showing 12 of 32 · Clear | walk-c-d/d-C3b-1, -3 |
| d-C4 | RECORD | Fresh 142: "▸ 149 · 10 people" shut; tapped open (d-C4-1: "▾ 149 · 10 people" open with Condor, Falcon, Gannet…; "From other squadrons — Nobody from another squadron plans or views 142."). On 149: "View only · 1 person" and "142 · 60 people" both shut. Back on 142: the "149 · 10 people" fold is STILL OPEN (not as on a fresh open). The script found no "From other squadrons" fold to tap on 142 (log "foldTap: none From other") | walk-c-d/d-C4-1..3 |
| d-C5-149 | RECORD | Member view (d-C5-149-1): View-only Sched of 149, top bar "149 ▾", pages View-only Sched and Help only, badge SABER · MEMBER, pill "Sync · slow". Back to Admin and Users: 149 whole (empty search, Filter plain, People 10) | walk-c-d/d-C5-149-1, -2 |
| d-C5-142 | RECORD | Member view of 142 (View-only Sched, Inputs, Quals, Logic, Leave War, Tracker, Help; "Sync · slow"). Back on Users: 142 whole, "r" gone | walk-c-d/d-C5-142-1, -2 |
| d-C6 | PASS | Saber narrowed with the panel open, signs out; Hunter (142) then Kestrel (149) open Users: whole | walk-c-d/d-C6-1, -2 |
| d-C7 | PASS (records the Undo) | 150 made and picked, "r" typed (People 0, From other squadrons 2 lit; Kestrel 149, Saber 142 YOU; "142 · 60 people" fold open), no Showing line drawn for the search. Undo "adding a squadron": back on 142, whole, People 61 lit; fading note "Undid: adding a squadron" at the foot | walk-c-d/d-C7-1, -2 |
| d-C8 | PASS | plain-user round on 142: panel shut by button / Escape / outside — narrowing kept; row open and cancelled; Save then Undo restores Ranger's 149 View; add form and Escape; bell; another card and back — narrowing kept; Showing line's Clear clears the ticks only (search "r" stays, 32 rows); pick 149 and back — whole each time | walk-c-d/d-C8-1..7 |

## The one FAIL, d-B8 — the script's read, not the app

The script passes only if the request row's token matches `/Nova/` (case-sensitive). The token it reads is the row's name element, which the app draws as the sign-in, "nova@mail"; the callsign "Nova" sits in the second line ("asked as Nova"). Everything else the step checks held: bar 149, Filter plain, search empty, no Showing line. The pictures show Nova's request under "Waiting for access" on 149's Users, whole. Per walk-scripts §7 (the script's world first) this is the script's mistake: it should match /nova/i or read the "asked as" line. Not an app finding.

Caveat on B8's pictures: both are taken after the bell press (already on 149); there is no picture of 142 narrowed just before the press in this step, so the "narrowed before" side rests on the shared narrow() helper, as in the other steps.

## NOT WALKED

None.

## Errors the scripts saw

No page errors and no console errors in any of the three logs (0 lines). All three scripts exited 0.

## Pictures and times

- walk-a-d: 43 pictures, 5 min 51 s (02:41:35–02:47:26 local)
- walk-b-d: 47 pictures, 5 min 45 s (02:47:37–02:53:22)
- walk-c-d: 31 pictures, 3 min 08 s (02:53:34–02:56:42)
- Total: 121 pictures, one run each (no re-run folders).
