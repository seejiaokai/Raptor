# Walker wa — KR FULL check (build f3fd5255c, 6 Dec 26) — W1, W3, W4, W5, W42, W43

Scripts: `raptor-port/scripts/handpass/n300/wa/wa-*.mjs`. Pictures: `raptor-port/docs/img/handpass/2026-12-06-msq-s1-kr/wa/` (names below are prefixes). Logs: `raptor-port/.tmp/n300-wa/run-*.txt`.

## Finding that shapes every row: the self-saving boxes' windows cover the bar, so "one press picks 149" is not reachable

- Desktop: Duty templates (reached by Admin → Squadron config → "Duty templates…"; Edit Schedule has no such control, its "+ Block" menu was not found), Manage plans, and the calendar note's "Add people" picker are `.modal` overlays. Whatever lies under the top bar's squadron button or the phone's ☰ is the overlay (`elementFromPoint` = `DIV#tplModal.modal`). Tab is trapped inside (40 Tab presses never left the window).
- A press on the bar's squadron button therefore closes the window (outside press) and does NOT open the picker; a second press opens it, a third picks. The typed value is saved on close, into 142.
- The calendar note's day window on a desktop leaves the bar reachable: a one-press pick works there (W5 run A).
- Phone: the Input window's title bar and the Inputs day sheet cover the ☰ (`DIV.win-bar` under it); a tap on ☰ did nothing, keyboard stayed up, no note.

## Table (D = desktop 1536x960 Chromium, P = phone 402x874 WebKit)

| Scn | Size | What I did | EXPECTED | What I saw | Verdict | Pictures |
|---|---|---|---|---|---|---|
| W1 | D | Admin → Squadron config → Duty templates…; 142 SDO Start typed 0730, box focused; pressed the bar's squadron button once | one press goes through; 07:30 on 142 only | window closed by that press (no picker), 142 stayed, page Admin, focus on the "Duty templates…" button, no note. Then pick 149 (second press): 149 in view, Admin page, focus on squadron button, no note. 149's template Start: empty (placeholder 07:00). Back on 142: 07:30 once. 150: Hunter has no Admin there (lands on View-only Sched) so not checkable | PASS for data (07:30 on 142 once, never 149); the "one press picks 149" part NOT REACHABLE (window covers the bar) | w1d-1-typed, w1d-2-after-one-press, w1d-3-on149, w1d-read-149, w1d-read-142, w1d-4-on150 |
| W1 | P | same through ☰ | same | tap on ☰ under the window = window closed, no drawer; pick 149 next: 149 Admin, focus BODY (no stale box, no keyboard). 149 empty, 142 07:30 | PASS data; one-tap part NOT REACHABLE | w1p-1-typed, w1p-2-burger(-tap), w1p-3-on149, w1p-read-142 |
| W1 repeat with Flying waves / Day templates box | D/P | not walked (same overlay type, time short) | | | NOT WALKED | |
| W3 run 1 | D | + Alt Plan (Plan B), Manage plans, name box "Wet weather W23" focused; bar press, then pick 149 | through in one press; name on 142 once; none on 149 | first press closed the window; name saved. Pick 149: 149 Edit Schedule, no plan at all there (no Manage plans entry). Back on 142: "Plan A", "Wet weather W23" once | PASS data; one-press part NOT REACHABLE | w3d-valid... (w3d-142-after, w3d-149) |
| W3 run 1 | P | same, name "Night wave B" (tapped burger, then ☰ pick) | same | same; 142 shows "Night wave B" once, 149 no plans, focus BODY, no note | PASS data | w3p-valid-1-typed, -2-burger, -3-on149, 142-after-valid |
| W3 run 2 (bell line) | D | Kestrel (149 admin) filed a Training; Osprey (149 member) filed a LATE Training on 15 Jul (shown LATE); signed out/in as Hunter; opened bell, and pressed its "149" chip | a 149 line in Hunter's bell | Hunter's bell holds only two lines (View of 150, Plan of 149 given by Saber). No 149 input line. Also the bell is covered by the plan window anyway | NOT WALKED (roads: Kestrel own filing, Osprey late filing, bell chip 149) | x11-filed, x11-bell2, x11-bell3 |
| W4 empty / dup | D | plan name cleared / typed "Plan A" (existing); bar press; pick 149 | switch completes, no name warning, old name kept | the OUTSIDE press that closes the window shows the plan's usual grey-amber note ("A plan needs a name" / "Another plan on this day already has that name") — it is the ordinary window close, not the door. The following pick 149 completed with no note visible. 142 keeps "Plan B"; 149 nothing | RECORD (door with the refused name still focused is not reachable; no warning at the door) | w3d-empty-2-press1, w3d-empty-3-on149, w3d-dup-* |
| W4 | P | same both names (phone) | same | same: note only at the first tap (window closing), none at the pick; old name kept | RECORD | w3p-empty-*, w3p-dup-* |
| W5 run A | D | Inputs → Calendar → Fri 11 Dec → "+ Note" → typed "Runway works D5a", box focused; picked 149 | through in one press; note on 142 once, none on 149 | one press: 149 in view, Inputs, day window gone, no note, focus on squadron button. 149 same date: no note. Back on 142: note once with no people. 150: Hunter has no Inputs there | PASS | w5dA-1-typed, w5dA-3-on149, w5dA-look-149, w5dA-look-142-after |
| W5 run B | D | as A plus "+ people" picker opened and one person ticked ("1 picked"); one bar press, then pick | picker + window gone, note kept, no people | the picker is a modal covering the bar: the first bar press closed only the picker; note words kept ("Runway works D5b", no people ticked), day window still open; focus BODY; then pick 149 went through, window gone, 149 nothing, 142 note once without the person | PASS data (matches O7); one-press NOT REACHABLE | w5dB-1-picked, w5dB-2-press1, w5dB-3-on149 |
| W5 | P | typed the note in the phone day sheet; ☰ tapped | | the sheet covers ☰: tapping it did nothing (picker never opened, keyboard stayed); the note is saved on 142 only when the sheet is closed with its ✕ (seen on 142, none on 149 — via the later look) | NOT REACHABLE (door); data landing PASS | w5pA-1-typed, w5pA-3-on149 (still 142) |
| W42 case a | D | note box focused; pressed picker, row 149, picker, row 150 within about 340 ms | one squadron, last pressed; time on 142 only | ended on 150 (View only, View-only Sched), no window, no note; 149 no note; 142 note "Fast fingers a" once. Flashes not measured | PASS | w42da-1-typed, w42da-2-after |
| W42 case b | D | pick 149 then at once the badge | one squadron, one view | ended 149, member view ("Hunter · View only"), no window, no note; badge back = admin; note on 142 once, 149 none | PASS | w42db-2-after |
| W42 | P | no focused box could be set up (all covers ☰). Instead, no open work: double tap on row 149; tap 149 then tap where 150 stood | one squadron | double tap: 149, Edit Schedule, drawer closed. 149 then tap at 150's old place: 149 in view on View-only Sched (the second tap landed on a page entry) — one squadron, one view, no mixing | RECORD (reading of the unmixed outcome) | w42pdbl-*, w42ptwo-* |
| W42 hang | | a save in flight cannot be made by presses | | | test-carried | |
| W43 | D | Inputs → List → + Input, typed "W43 marker" in remarks. Opened Schedules, Escape; opened, pressed blank bar; chose 142 (same); then picked 149 | menu cancels and same-squadron pick discard nothing; real pick drops | Escape: focus back on squadron button, window and marker kept. Blank press: marker kept (focus BODY). Same 142: marker kept. Pick 149: window gone, marker gone; back on 142 and on 149 marker stored nowhere | PASS (the "after an earlier refused door" repeat not walked) | w43d-0-typed ... w43d-4-on149 |
| W43 | P | same | | Input window's title bar covers ☰: tap does nothing, marker kept; no menu to cancel | NOT REACHABLE | w43p-0-typed, w43p-1-burger |

Not measured: "one flash" of the number (W42); a stale toast element text keeps old words in the page (`toastEl`) — I judged notes only by what was drawn.

## Errors seen
None in any run (no console, page or 4xx errors).

## Not walked
W1 repeat with Flying waves/Day templates; W3 run 2 (no 149 line reached Hunter's bell); W42 save-in-flight (test-carried); W43 refused-door repeat; real 150 checks of typed values (Hunter has no Inputs/Admin on 150).
