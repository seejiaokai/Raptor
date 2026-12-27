# Walker P (phone) — the D3315 walk (Admin → Users: a change of squadron clears the Filter and the search)

Build at http://localhost:4783 (bundle index-iWpHmBTd.js, folder D:/wt/a278-dist-28f6d6536). Phone: WebKit 402x874 at 3x,
touch. The worlds were already made; I did not make them again. Pictures are under
`raptor-port/docs/img/handpass/2026-12-05-users-switch-clears/`. Rows are in `raptor-port/.tmp/n278/rows-walk-*-p*.json`.

## Summary

- 38 rows walked: 29 PASS, 8 RECORD, 1 FAIL (B8 — the script's FAIL, not the app's; see below).
- NOT WALKED: W1 for five of its six narrowings, and B9. All six crashed at the world's opening, before the step: Saber's
  sign-in on the phone sometimes lands on **"Your access is suspended"** (see "A lead for the host").
- B5 and C7 are desktop-only by the script (`dev === 'd'`), so the phone gives no row for them.
- No page error, console error or failed request in any phone run.
- 121 pictures in the final runs.

## The table

| Step | Verdict | What the picture shows | Picture(s) |
|---|---|---|---|
| p-W1-wsoR (☰ menu) | PASS | 149 opens whole: Filter plain, search empty, no Showing line, People · 10, 12 rows; the panel opened afterwards shows no tick; one frame of 149, none narrowed | walk-a-p/only-W1-W2-W3-W4-W5-W6-W7-W8/p-W1-wsoR-1-narrowed, -3-149, -4-panel (the tap picture -2-pick-tap is the same, pixel for pixel, as -2-pick) |
| p-W1-rWso, -three, -findOnly, -tickOnly, -nobody | NOT WALKED | — (each crashed at its world's opening; see the list below) | — |
| p-W2a | PASS | Back on 142 whole (61 rows), nothing of either narrowing | walk-a-p/only-W2/p-W2-a-back-on-142 |
| p-W2b | PASS | Two quick picks, 149 then 142: 142 whole | walk-a-p/only-W2/p-W2-b-quick |
| p-W3-cardlist | PASS | 149 whole after a pick from the phone's list of Admin cards | walk-a-p/only-W3/p-W3-cardlist-1..3 |
| p-W3-cardlistr | RECORD | Coming back: the page at its top (y 0), People 10 lit, Others 3, Filter plain, the search empty, "Nobody is waiting for access", People · 10 starting at Condor | p-W3-cardlist-3-users |
| p-W3-squadrons | PASS | 149 whole after a pick on the Squadrons card | p-W3-squadrons-1..3 |
| p-W3-squadronsr | RECORD | The same as above: the top, People lit, 149 whole | p-W3-squadrons-3-users |
| p-W3-roundtrip | PASS | 142 whole after 149 then 142 on the Squadrons card | p-W3-roundtrip-1..3 |
| p-W3-roundtripr | RECORD | 142 at its top, People 61 lit, Others 0, Filter plain, the search empty, the list starting at Ace | p-W3-roundtrip-3-users |
| p-W4 | PASS | From 142 narrowed and scrolled to its foot: 149 at its top, whole, People lit (the tap picture is the same as the settled one) | walk-a-p/only-W4/p-W4-1-foot, -3-149 |
| p-W5 | PASS | "Edit on 142 →" from 149 narrowed ("Hunt", Filter · 1): 142 whole, Hunter's row open in full and ringed on screen, still whole 7 s later (the tap picture is the same as the settled one) | walk-a-p/only-W5/p-W5-1..3 |
| p-W6 | PASS | Hunter (Plan of 149): 142 narrowed → 149 whole; 149 narrowed → 142 whole | walk-a-p/only-W6/p-W6-1-149, -2-142 |
| p-W7 | PASS | After the pick's clear, the search, Filter, the jumps and "+ Add a person" stand where a fresh open draws them (Filter 77 wide; 95 while narrowed) | walk-a-p/only-W7/p-W7-after-pick |
| p-W8 | PASS | The picker opened and shut with Escape, then 142 picked while on 142: Filter · 1 and "r" stay, "Showing 12 of 32 · Clear" | walk-a-p/only-W8/p-W8-1, -2 |
| p-B1 ×6 (Hunter and Saber × WSOs+"r", Pilots, search) | PASS ×6 | Tapping the bell line "Raven 149 … Posted out · now SANS": 149 whole, Filter plain, the search empty, Raven ringed on screen | walk-b-p/p-B1-*-1-narrowed, -3-landed |
| p-B2 | PASS | Hunter on the Squadrons card taps the Raven line: Users of 149, whole, Raven ringed | walk-b-p/p-B2-2-landed |
| p-B3a | PASS | Kestrel, Pilots ticked: the tick stays, Osprey ringed | walk-b-p/p-B3a-1, -3 |
| p-B3b | PASS | Pilots + Admin (hides him): every tick goes, Osprey ringed | p-B3b-1, -3 |
| p-B3c | PASS | Pilots + "zzq": the search goes, Pilots stays, Osprey ringed | p-B3c-1, -3 |
| p-B3d | RECORD | Before: "Osp" typed, Filter · 1 lit, the Others jump greyed, "Showing 1 of 1 · Clear", only Osprey. After the tap: **the search is emptied** though nothing hid him, Filter · 1 stays, "Showing 5 of 10 · Clear", the page scrolled a little, Osprey in a blue ring box; "From other squadrons · 3" lists Hunter (142, also plans 149) and Saber (142, master admin) | walk-b-p/p-B3d-1-narrowed, -3-landed |
| p-B4 | PASS | 149 narrowed (Pilots, "e"): pressing Others then People keeps Filter · 1, "e" and "Showing 4 of 8"; the incoming and outgoing jumps are not drawn in this world | walk-b-p/p-B4-others, -people |
| p-B6a | PASS | Ranger's row open with a change, 149 picked: refused with "Blocked: save or cancel the open row, then pick 149." — 142 and "Rang" stay, the row stays open | walk-b-p/p-B6-1, -3 |
| p-B6b | PASS | The row cancelled, 149 picked: 149 whole | p-B6-4-after-cancel |
| p-B6c | PASS | Basher's row open and unchanged, 149 picked: 149 whole, no row open | p-B6-6-149 |
| p-B7 | PASS | Saber, Ranger's row open with a change, taps the Raven line: refused, "Blocked: save or cancel the open row, then press this line again." — Filter · 1, "Rang", "Showing 1 of 1" and the open row all kept | walk-b-p/p-B7-2-after |
| **p-B8** | **FAIL (the script's)** | After the bell press: the top bar reads 149, Filter plain, the search empty ("Find a callsign or sign-in"), no Showing line, People 10 lit. Under WAITING FOR ACCESS: "nova@mail — asked as Nova · NV · Pilot · CAT OCU · 5/12 03:07", with Give access and Refuse. The passing note says "1 waiting for access to 149". **Everything the step expects is on screen.** The script reads the request row by its sign-in, "nova@mail", and looks for "Nova" with a capital N, so it can never match. Judged against §7: the script's mistake, not the app's | walk-b-p/p-B8-1-bell-tap, -1-bell, -2-landed |
| p-B9 | NOT WALKED | — (crashed at the world's opening, 1 + 3 tries) | — |
| p-C1a | PASS | The panel open with WSOs ticked, 149 picked: no tick on 149, Filter plain | walk-c-p/p-C1-1-panel-open, -3-149 |
| p-C1b | RECORD | After the pick **the panel was shut** (the script read it so). The picture shows it opened again by the script to read the chips: no chip lit; Seat Pilots / WSOs / Personnel; CAT IP IW IR A B C D OCU; Role Member / Admin / Plans 149 / Master admin; Clear all. The chip list read on 142 and on 149 is the same | p-C1-3-149 |
| p-C2 | PASS | "r" being typed, 149 picked: the box is emptied and the keyboard leaves it; "a" typed after reads "a" | p-C2-1, -3, -4 |
| p-C3a | PASS | The add form open and empty: the pick went through, 149 whole, the form gone | p-C3a-1, -3 |
| p-C3b | RECORD | The add form open with "Bandit" typed, 142, "r", Filter · 1, "Showing 12 of 32": the pick is refused with "Blocked: add or cancel the new person, then pick 149." at the foot. 142, "r", Filter · 1, the Showing line and the form with "Bandit" all stay | p-C3b-1-form, -3-after |
| p-C4 | RECORD | On 142 the fold "▸ 149 · 10 people" is tapped open: Condor, Falcon, Gannet under it, and above it "From other squadrons: Nobody from another squadron plans or views 142." On 149 the script read both folds shut ("View only · 1 person", "142 · 60 people"). Back on 142 the script read the 149 fold **still open**, where a fresh open draws it shut. The -2 and -3 pictures show only the page's top (149 whole, then 142 whole); the folds are below the screen there | p-C4-1-folds-tapped, -2-149, -3-back-142 |
| p-C5-149 | RECORD | The member view (149's week, "Monday Jul 13 DRAFT", the badge "Saber · Member"), then back to Admin: Users of 149 opens afresh, whole — Filter plain, the search empty, no Showing line | p-C5-149-1-member, -2-users |
| p-C5-142 | RECORD | The same on 142: the member view (142's week, "Monday Jul 13 · Today", 17 issues, 6 warnings), then Users of 142, whole | p-C5-142-1-member, -2-users |
| p-C6 | PASS | Saber narrowed with the panel open, signs out; Hunter opens Users on 142 whole, Kestrel on 149 whole | p-C6-1-hunter, -2-kestrel |
| p-C8 | PASS | The plain-user round on 142: the panel shut 3 ways, a row opened and cancelled, the add form, the bell, the ☰ menu, another card and back — Filter · 1 and "r" kept each time. Save then Undo puts Ranger's View of 149 back ("Undid: View of 149 ended · Ranger"). Clear in the Showing line clears the ticks only. 149, then 142, picked: each whole | p-C8-1..7 |

### Tapped against settled pictures (D1281)

I compared all 22 pairs pixel by pixel, then looked at the areas that differ:
- **Same pixel for pixel:** W1, W4 and W5's picks; B6's second pick; C1, C2 and C3a's picks.
- **B1 ×6, B2 and B3a–d (bell lines), and B8 (the bell):** the tapped picture alone shows the passing **"Saving…" chip**
  at the top right. It sits over the left part of the Filter button, so "Filter" / "Filter · 1" reads only "Fil…" for
  that moment. It is gone in the settled picture. I judge nothing.
- **B6, B7, B8, C3b:** the passing note at the foot ("Blocked: …", "1 waiting for access to 149") is a few dots lower in
  the tapped picture: it is still sliding in.
- No tint, no see-through cell and no other box moved, in any pair.

## NOT WALKED, with reasons

| Step | Reason |
|---|---|
| p-W1-rWso, p-W1-three, p-W1-findOnly, p-W1-tickOnly, p-W1-nobody | The first run of walk A, and re-run 1 (all steps), crashed at a world's opening. Re-run 2 (W1 alone) crashed at its first world. That made two re-runs, so the rest of W1 is not walked. The error each time was a tap timing out after 8 seconds, waiting for the ☰ menu's Admin link. The cause is the suspended screen below. **Note:** three of these five (rWso, findOnly, nobody) were the phone's picks **by the top bar's squadron button**. So that route was never walked on the phone in W1. W8 and every other phone pick went by the ☰ menu. |
| p-B9 | Midnight with no move. Walk B's run crashed here, the same way. I then ran it alone three times, and all three crashed the same way. **That is one re-run more than the brief allows** — my retry script's mistake. |

### A lead for the host: on the phone, Saber's sign-in sometimes lands on "Your access is suspended"

Not a finding until you reproduce it. What I saw, on this build and this world ("lines"):
- After the tap on Sign in, the screen reads "Your access is suspended / Signed in as ad / Ask an admin to enable it
  when you're back / Sign out". There is no ☰ menu, so the walk's next press times out. My picture:
  `C:\Users\User\AppData\Local\Temp\claude\s\547171971385\scratchpad\diag\diag-0-1-signedin.png`.
- **With the real clock, through the walk's own sign-in:** about 4 of some 14 world openings in walk A, plus 3 of 3 in my
  first check.
- **With the clock run to 23:59:20 tonight (B9's world):** 4 of 4 walk tries, plus 1 of 1 in my check.
- **A tap on Sign in, watched closely:** 1 of 3 suspended. Each time only one tap went in: one click, one submit, and
  nothing stopped or refused.
- **A click on Sign in, not a tap:** 0 of 3 on the phone (2 of them with B9's clock); the desktop 0 of 2 with the walk's
  sign-in and 0 of 2 by click.
- The world's stored data loads whole on the phone: 384 stored records, Saber's person present, no account rows (the
  accounts are the demo's own).
- The app turns a session off when the signed-in account is suspended, or its person archived or deleted. That check
  lives in the accounts code, "what the signed-in session should now be".

To check: whether a sign-in by touch on WebKit can find Saber's account or person missing for a moment. That would be a
race, and it could matter on his iPhone. The other explanation is something in the test browser alone. Desktop walker
D's run was going at the same time (load).

My checks were five small scripts in the scratchpad. They only signed in and read the screen; they changed no project
file.

## Errors the scripts saw

- No page errors, no console errors, no failed requests (none logged in any phone run).
- Crashes: the 8-second timeout on the ☰ menu's Admin link, from the suspended screen above (walk A ×3, walk B's B9 ×4).
- No dialogs. No "did not land", "no picker" or "CURPAGE never" lines.

## Pictures

121 in the final runs:
- walk-a-p: 29 (only-W1-W2-…-W8: 5, only-W2: 2, only-W3: 9, only-W4: 4, only-W5: 4, only-W6: 2, only-W7: 1, only-W8: 2)
- walk-b-p: 59
- walk-c-p: 33

Folders from the crashed attempts hold no pictures: walk-a-p/ itself, walk-a-p/only-W1, walk-b-p/only-B9,
walk-b-p-try2/only-B9, walk-b-p-try3/only-B9.

## Times

| Run | Time | Ending |
|---|---|---|
| walk A, first run | 86 s | crashed at the first world |
| walk A, re-run 1 (W1–W8) | 125 s | W1-wsoR walked, then crashed |
| walk A, re-run 2 (W1 alone) | 81 s | crashed |
| W2 | 70 s | ok |
| W3 | 127 s | ok |
| W4 | 16 s | ok |
| W5 | 26 s | ok |
| W6 | 35 s | ok |
| W7 | 29 s | ok |
| W8 | 17 s | ok |
| walk B | 399 s | 17 rows, then B9 crashed |
| B9 alone ×3 | 71 s each | each crashed |
| walk C | 215 s | 10 rows, ok |
