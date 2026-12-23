Model: Fable 5.2 (claude-fable-5-2). Designer `fable`. I read only my copy `D:/rr/s2-218scen-fable`; changed no file, ran no build or test.

# Scenario list for the walk of D2826 — designer `fable`

## 0. Set-up every scenario shares (read once)

**World W** — a fresh browser context on real storage (never `?fresh=1`), Singapore time, the page clock installed and left RUNNING. Sign-ins: Saber `ad`/`a` (master admin, 142), Hunter `ad2`/`a2` (142's admin), Ranger `us`/`us` (142's member), Kestrel `ad9`/`a9` (149's admin), Osprey `us9`/`us9`.
- By the app's own presses: Saber makes squadron 150 (Admin → Squadrons, "+ New squadron", first admin Kestrel); Saber opens Hunter's row → "149: Plan" → Save. Assert each landed (150 in the Schedules menu; Hunter's row reads "also plans 149").
- **The move itself has no screen** (I searched: the one door that saves a move has no caller in any screen; "Transfer to Sqn" is left out). So each move is planted before the sign-in exactly as `scripts/handpass/n204/draw-q25.mjs` `writeHome` / `msq/msq-rs-lib.mjs` do: his old squadron from 1 Jan, the new one from the move day; then reload and sign in. This is a fixture, not a finding's road — but see "Missing" item M1.
- "Bandit" must be free: assert a search for Bandit finds nobody on 142, 149, 150 before each run.

**Three ways the clock reaches midnight** (name the one used in each report line):
- **T (timer):** start Wed 15 Jul 2026 23:40, run forward to 00:00:05 Thu 16 Jul; the app's own 00:00:01 timer fires. Take the picture BEFORE sending any focus event; then send focus and check nothing is said twice.
- **A (asleep):** jump the system time to 00:20 with no timers fired (a phone that slept), then fire the page's show/focus — the wake on reopening.
- **G (gap):** pause the clock at 00:00:00.3 — past midnight, before the app's 00:00:01 wake, nothing redrawn — press, then let it run.

**The note is short-lived** (about 4–5 s for one sentence, up to 12 s for three, and its fade runs on the page clock). After the wake: read the note's text and that it is drawn (opacity, its box inside the screen) and take the picture before moving the clock again.

**Devices:** desktop = Chromium 1536×864 (S1 also in a window started at 125%); phone = WebKit touch, 390×844, iPhone letters. On the phone every tap gets a picture within ~100 ms of the lift, pointer left where it pressed, beside the settled one.

**The exact words** (curly apostrophe): N1 "You are 150’s from today, so Bandit was not added to 142." (D2826) · N2 "You are 150’s from today, so no one was added to 142." (D2902) · R "Bandit’s row changed while it was open, so nothing was saved. Open it again." (D2730 Q13, reused by decision (f)).

## 1. Scenarios

### Core — his own move, the form on screen
**S1** · both · Saber · core · Move: Saber 142→150 from 16 Jul. 23:40 on 142's Admin → Users, "+ Add a person", type Bandit, BD, Pilot, CAT C; date untouched. Midnight T.
EXPECTED (D2826): top-left number 150; the page is 150's Users; the form gone, "+ Add a person" back beside Filter (phone: full width under the search); N1 once at the foot; search for Bandit finds nobody on 150, and (pick 142) nobody on 142; Quals of both: no Bandit. Then send focus, type in the search, wait 15 s: N1 never said again.
Pictures: before midnight; first frame after the wake; note close-up; 150's list; 142's list. Lessons 3, 22, 29, 8 (beside `q25-1-saber-note`).

**S2** · both · Hunter · core · Move: Hunter 142→150 from 16 Jul. Same typing on 142's Users. Midnight T.
EXPECTED (D2826, D2203): badge "HUNTER · MEMBER", 150's View-only Sched, no Admin tab; N1 once at the foot, same look and place as S1; nothing added anywhere (check as Saber afterwards in the same tab: sign out, sign in `ad`). Note any "Sync · slow" mark in his bar (seen in the draw report) — picture it.
Pictures: as S1, beside `q25-1-hunter-note`. Lessons 3, 8, 22, 29.

**S3** · desktop · Hunter · core · Hunter picks 149 (his Plan), 149's Users, Bandit typed. Move Hunter 142→150. Midnight T.
EXPECTED (D2826, brief test 3): 150's View-only Sched, "You are 150’s from today, so Bandit was not added to 149." once. Nothing on 149's roster.

**S4** · desktop · Saber · core · Saber picks 149, 149's Users, Bandit typed. Move Saber 142→150. Midnight T.
EXPECTED (decision (e), the agent's reading — picture for his look): the page stays 149's (his pick stays), form closed, "You are 150’s from today, so Bandit was not added to 149." once. Then lesson 16: press "+ Add a person" again on 149, type Bandit, Add → "Bandit added to the roster — set flight and quals on the Quals page", Bandit on 149 only.

**S5** · both · Saber · core · No callsign: only Seat WSO and CAT B set. Move, midnight T.
EXPECTED (D2902): N2 once; form closed.
**S5b** · desktop · Saber · edge · only the sign-in box typed ("newguy"), then again only a date picked in the calendar: each N2.

**S6** · both · Saber · core · Nothing typed: form opened, untouched. Move, midnight T.
EXPECTED (decision (c), D2826 "half typed"): form closes, opener back, NO note (assert the note element is empty/undrawn for 6 s). Phone: picture of the foot and top.

### Core — the press in the gap, and plain midnight
**S7** · both · Saber · core · Bandit typed; move; clock G; press "Add person" (phone: 100 ms picture).
EXPECTED (brief §3.4, §3.10): nothing added to 142 or 150; form closes; N1 once; when the clock runs on past 00:00:01 the note is NOT said a second time and the page is 150's.
**S8** · desktop · Hunter · core · Same in the gap as Hunter.
EXPECTED: N1 once, nothing added; then he lands on 150's View-only Sched, note not repeated.
**S9** · desktop · Saber · edge · Gap, NOTHING typed, Add pressed.
EXPECTED: nothing added. Brief §3.4 says a press "always says the note" → N2. Record what is said; it must not be a silent no-op and must not be "callsign needed" on 150's page.

**S10** · both · Saber, NO move planted · core · Form opened 15 Jul 23:40, Bandit typed, date untouched (box reads Wed 15 Jul 26). Midnight T.
EXPECTED (plan §8): form stays open, typing kept, box now reads Thu 16 Jul 26, nothing said. Press Add → "Bandit added to the roster…"; open Bandit's row / Leave War: posted in 16 Jul. Lesson 29.
**S11** · both · Saber, no move · core · Open the Post in calendar, tap the day already shown (15 Jul) (100 ms picture); Bandit typed. Midnight T.
EXPECTED (plan §1.2–1.3): box still 15 Jul after midnight; Add sends 15 Jul (or the door refuses a past day in its own words — record; never silently 16 Jul).
**S11b** · desktop · edge · pick 20 Jul; midnight; box stays 20 Jul; Add posts in 20 Jul.
**S12** · both · Saber, no move · core · Bandit typed, date untouched, clock G, press Add.
EXPECTED (decision (f)): nothing added, form closes, R once. Then lesson 16: "+ Add a person" again → empty form, box 16 Jul; type Bandit, Add → added, 16 Jul. **Picture R for his look: it says "Bandit’s row… Open it again." where no row exists** (see Missing M3).
**S12b** · desktop · edge · same but no callsign typed (seat only). EXPECTED: never silent — the door's own "callsign" refusal, form left as typed, nothing added. Then type Bandit and Add: goes with 16 Jul.

### Core — out of sight, other routes in
**S13** · both · Saber · core · Bandit typed; on desktop choose another Admin section (Squadrons, then repeat with Display); on phone go back to Admin's list of cards. Move, midnight T.
EXPECTED (decision (g)): N1 once, shown on the section he is looking at; back on Users (now 150's) the form is closed.
**S14** · desktop · Hunter · core · Same out of sight as Hunter. EXPECTED: N1 once on 150's View-only Sched.
**S15** · both · Saber · core · Bandit typed, then leave Admin for Sched (top nav). First run: come back before midnight — is the typing still there? Second run: stay on Sched across midnight T.
EXPECTED: the two runs agree — if the typing was kept on return, N1 is owed on Sched; if leaving dropped it, nothing is said. Either way nothing added. Report which. (Lessons 3, 12.)
**S16** · both · Saber · core · Quals → "+ Add person" (phone: 100 ms picture, and prove the form is on screen at Users' top before typing — lesson 28). Type Bandit. Move, midnight T. EXPECTED (brief test 10): N1 once.
**S17** · desktop · Saber · core · Form open with Bandit typed; go to Quals, press "+ Add person" again.
EXPECTED (decision (j)): form as left — Bandit, seat, CAT still typed, one form, one opener rule (never two add buttons, D2726).

### Core — more than one piece, and the wider page
**S18** · both · Saber · core · Need a waiting request: sign in as a stranger "newface", Request access to 142, sign out. Saber: open Ranger's row and change Role; open Newface's "Give access" and change CAT; "+ Add a person", Bandit. All three on screen. Move, midnight T.
EXPECTED (brief test 5): ONE note line, in order: "Ranger’s row changed while it was open, so nothing was saved. Open it again. · Newface’s row changed while it was open, so nothing was saved. Open it again. · You are 150’s from today, so Bandit was not added to 142." — each once. On the phone: the whole line readable inside the screen, not cut, held long enough to read (time it). Ranger's role unchanged; Newface still waiting on 142; no Bandit.
**S19** · desktop · Saber · edge · As S18 but clock G and press Ranger's row Save; again pressing Give access; again pressing Refuse (decision (i)).
EXPECTED: one line holding every owed note and the press's own words, each once, add form's sentence last; nothing written into 150; record exactly what was written to 142.
**S20** · both · Saber · core · After S1: press "+ Add a person" on 150's page.
EXPECTED: an EMPTY form (no Bandit, seat/CAT default, sign-in blank), box Thu 16 Jul; type Bandit → Add → Bandit is 150's, on 150's list only. Lessons 16, 25.
**S21** · desktop · Saber · core · Add Bandit successfully at 23:50 (stays on 142). Form stays open, empty. (a) leave it empty, move, midnight T → closes silently, Bandit still on 142, his post-in 15 Jul. (b) repeat, type "Cobra" in the fresh form → "…so Cobra was not added to 142.", Bandit still on 142.

### The note itself, and every other place
**S22** · both · Saber · core · Straight after N1 shows: bell — no new line about Bandit or the form; top bar Undo — same step as before midnight (press it once in a throwaway run: it must not add or remove any person); change history ("All changes") — no "Bandit" entry; 142's and 150's Outgoing/Incoming and Waiting lists unchanged.
**S23** · desktop · Hunter then Kestrel · core · After S2's note, also check 149's side: sign in Kestrel — her bell carries "Plan of 149 ended: he moved to 150" once (D2908), and nothing about Bandit.
**S24** · both · Saber · core (security §9) · N1 on screen → Logout within 2 s → the sign-in screen shows no note; sign in Ranger → no note, no "Bandit" anywhere he can see.
**S25** · desktop · Saber · edge · Callsign typed as `<b>Bandit</b>` (13 letters), then as fourteen W's, then lower-case "bandit", then "  Bandit  ".
EXPECTED: the note shows the letters as typed, as plain text (no bold, nothing run), trimmed of outer spaces, never cut (D226); the 14-W note stays inside a phone's width (run that one on the phone too).
**S26** · desktop · Saber · edge · "counted" boundary, one run each, move + midnight T: (a) Bandit typed then deleted to empty → silent; (b) seat changed then put back → silent; (c) callsign of spaces only → record (N2 or silent; never a sentence with a blank name); (d) "Zulu" (already taken) → "…so Zulu was not added to 142."
**S27** · phone · Saber · core · Note placement: (a) no window up → at the foot, 12 px each side, clear of the bottom of the screen; (b) with a floating window up when the wake comes (the host names one reachable beside Users on a phone — the changes window is the code's example) → at the TOP, not over the window; (c) with the "Not saved"/OIL bar absent/present if reachable. Lessons 5, 22.

### Things open over the form when midnight comes
**S28** · both · Saber · edge · Bandit typed, then leave OPEN at the wake, one run each: the Post in calendar; the Role list (sign-in typed first); the Filter panel; the squadron menu (phone: the ☰ menu); focus in the callsign box (phone: keyboard up).
EXPECTED: form closes, N1 once; nothing orphaned on screen (no calendar or list floating with no form); the page under it pressable at once; on desktop press Enter and Tab after the close — nothing is added, focus is on a real control. Name for his iPhone: where the note stands as the keyboard drops (lesson 6).
**S29** · both · Saber · core · Every way the form closes, no move: Cancel; Escape (desktop); Escape with the calendar open (calendar first, form second); a successful Add (stays open, empty). After each: opener back, search back to its width, the list where it was — measure search, Filter and first row before opening, while open, after closing (lessons 17, 19, 27). Then the same measure after the judge's close in S1: identical to "before opening".

### His own acts before midnight (must stay silent — D2825, D2821)
**S30** · both · Saber · core · Bandit typed, then before midnight, one run each: pick 149 in Schedules; tap the name badge to the member view; tap a bell line that opens another squadron. Then move + midnight T.
EXPECTED: his act closes the form with no note (D2825); at midnight NOTHING is said (no late N1). Back on Users the form is closed.
**S31** · desktop · Saber · core · Bandit typed; open Ranger's row, type in it, open another row (D2821: no refusal). EXPECTED: the add form stays as typed throughout; then move + midnight → the row's note and N1 in one line, row first.

### Timing edges
**S32** · both · Saber · core · Midnight A (asleep to 00:20, then reopen).
EXPECTED: as S1 — N1 once on reopening. Then reload the app: no note, no form, 150's page (lesson 29's "again on reopening"). WebKit on the phone (lesson 10): first frame after the show pictured — no flash of the old form with 150 in the bar.
**S33** · desktop · Saber · edge · Move planted from 17 Jul (two midnights). Bandit typed 15 Jul 23:40.
EXPECTED: midnight 15→16: form stays, box reads 16 Jul, nothing said; midnight 16→17: N1 once.
**S34** · desktop · Hunter · edge · Move Hunter 142→149 (where he holds Plan). (a) form on 142's page → "You are 149’s from today, so Bandit was not added to 142."; (b) form on 149's page by his Plan → built literally it would read "You are 149’s from today, so Bandit was not added to 149." **Picture (b) for his look — the sentence contradicts itself** (Missing M2). Same for Saber on 150's page by a pick with his move to 150: "…150’s from today, so Bandit was not added to 150." while he still may add to 150.
**S35** · desktop · Saber · edge · Add pressed at 23:59:58 (succeeds, 142, post-in 15 Jul), wake 2 s later. EXPECTED: receipt then silent close; one Bandit, on 142; no N1.

## 2. The form's states × every reading (lesson 1)

| State of the form | Before midnight, on screen | Plain midnight (no move) | His move — Saber on screen | Saber out of sight | Hunter on screen | Hunter out of sight | Press in the gap |
|---|---|---|---|---|---|---|---|
| Nothing typed | S29 (opens/closes) | stays open, box → today: S10 (first half), builder's K2b pin | silent close: S6 | silent: run S13 with nothing typed (add as S13b) | silent: run S2 untyped (S2b) | not needed — same rule as S6/S13b, builder's test 7 | S9 |
| Callsign typed | S1 before-picture | S10 | N1: S1 | N1: S13, S15 | N1: S2, S3 | N1: S14 | S7, S8; no move: S12 |
| Only other boxes (seat/CAT, sign-in, role) | S5 before-picture | stays, kept: run S10 with seat only (S10b) | N2: S5, S5b | N2: S13 with seat only (S13c) | N2: run S2 with seat only (S2c) | not needed — S14 + S5 cover the two halves | S9, S12b |
| Date picked (alone / with callsign) | S11 | kept, sent as picked: S11, S11b | N2 alone: S5b; N1 with callsign: run S1 with a picked date (S1b) | same rule as S13 — not needed | same as S2 — not needed | not needed | picked date is never "day gone": run S12 with the day picked → adds, no R (S12c) |
| Date untouched | S1 | follows the day: S10 | not counted by itself: S6 | S13b | S2b | not needed | S12 (R), S12b |

(S1b, S2b, S2c, S10b, S12c, S13b, S13c are one-line variants of the named scenario; run them in the same world.)

## 3. Every place the result must show, or must not

| Place | Must show | Must NOT show |
|---|---|---|
| The passing note | N1/N2 once, foot of the screen (desktop centred; phone full width less 12 px); phone top while a floating window is up (S27) | twice; again after focus, a search keystroke, a page change, a reload, the next midnight; to the next person signed in (S24) |
| Admin → Users (Saber, now 150's) | form closed, "+ Add a person" back, search at its width | the old typing; a form open on 150 carrying Bandit; Bandit in People, Incoming, Outgoing, Waiting, Archived |
| 142's Users (pick 142) | as before midnight | Bandit |
| 149's Users (S3, S4) | as before | Bandit |
| Quals of 142, 149, 150 | — | a Bandit row |
| Hunter's screen | 150's View-only Sched, member badge, the note | Admin tab; any form; a blank page |
| His own bell | nothing new for the form | a line about Bandit |
| 149's admins' bell (Hunter's move) | "Plan of 149 ended: he moved to 150" once (D2908) | anything about the form |
| Top bar Undo / Redo | the same step as before midnight | a step for "Bandit", or an Undo that adds/removes a person |
| Change history | — | "Bandit added" |
| Leave War (142, 150) | — | a Bandit row |
| The page under any open panel (calendar, Filter, menu) | pressable, nothing orphaned (S28) | a calendar or list left floating |

## 4. The plain-user round — Admin → Users (after the scenarios, desktop and phone, no move, then once more after Saber's move on 150's page)

1. Open Admin → Users from the top nav; on the phone from Admin's card list. Jump to each heading (left column / the four jump buttons).
2. Search a callsign, a sign-in name, nonsense ("Nobody matches."); clear it.
3. Filter: open, tick one of each group, see the count and pale-blue light, untick, close by its button, by Escape, by a tap outside.
4. "+ Add a person": open; add a person with no sign-in (receipt "… added to the roster — set flight and quals on the Quals page"); add one with a sign-in and Role Admin ("Add person and sign-in" → "… can sign in now"); try a taken callsign (refusal, form kept); Cancel; Escape. Find each new man in People, on Quals, on the Leave War from his post-in date; sign in as the new sign-in.
5. Post in box: open the calendar, pick a day, pick the shown day, close without picking.
6. Open a row: change role, Save; change 149 access line, Save; Cancel; Escape; open a second row over a typed one (first dropped, no note); his own row ("Your own row can't be opened").
7. Suspend / Enable; Archive; open Archived fold; archived row: rename, Restore, "Restore as …", Delete (tap twice, the "what goes" line), Cancel.
8. Waiting for access: Give access (link to a puck / new person), Refuse, Cancel.
9. Another squadron's man: search him, open his short row, give View, Save, Cancel.
10. Quals → "+ Add person" → lands on Users with the form open at the top.
11. Name badge → member view and back; pick another squadron and back (the number flashes twice).
12. After each save: the bell, Undo ("Undid: …"), Redo, the change history, and the roster/Quals/Leave War showing the result.

## 5. The 31 lessons

1 — the table in §2. 2 — cannot apply: no drag or swipe in this change. 3 — S1, S2, S6, S13–S15, S22 (what tells him; what is out of sight). 4 — S31, S28 (the page behind the open form and its panels). 5 — S27 (the note at its resting place against what can stand over it). 6 — S28: only his iPhone shows the note as the keyboard drops — name it on his look card. 7 — cannot apply: nothing steered frame by frame. 8 — S1, S2 beside the two q25-1 drawings (words differ by ruling; place and look must match). 9 — plain-user round only: the list's columns are not changed; measure once on 150's page after the move (S20). 10 — S32 (hidden, changed while hidden, shown again, WebKit). 11 — cannot apply: nothing depends on how much fits. 12 — S1 (Users' button), S16/S17 (Quals), phone card list (S13), S29. 13 — cannot apply: no pinch. 14 — S28: the form's boxes found in the code (callsign, initials, seat, CAT, sign-in, Post in, Role), each tapped on the phone. 15 — cannot apply: no bar over a scrolling area changed. 16 — S4, S12, S12b, S20 (after the note or refusal: open afresh, type the same again). 17 — S29. 18 — cannot apply: nothing printed. 19 — S29 (Cancel, Escape, calendar over the form), touch WebKit and desktop. 20, 21 — cannot apply: no gesture; S28 names the one iPhone-only look. 22 — every note asserted as drawn (text, opacity, box on screen), first frames in S1, S32. 23 — EXPECTED lines come from D2826, D2902, D2825, D2821, D2726, D2908 and the brief's named readings, never from the build; S9, S12, S26c, S34 marked "record" where no ruling gives the words. 23b — S29's measures: Add person / Cancel one height and line; sign-in and Post in boxes one line, phone and desktop. 24 — cannot apply: nothing placed against the top bar (the note's top place is S27). 25 — S3, S4, S20, S34: the form on 142's, 149's and 150's page, by home, by Plan, by a pick. 26 — cannot apply. 27 — S29 (search, Filter, opener measured before/after). 28 — S16, and "+ Add a person" on the phone: the callsign box proved in sight before typing. 29 — S10, S11, S32, S33. 30 — every phone tap in S1, S5, S7, S11, S16, S29. 31 — cannot apply: no inner-scrolling page changed (S1 is also run in a window at 125% for the note's place).

## 6. What I think is missing from the builder's tests (Brief 1 §7)

- **M1** No move can be pressed in the app, so every test and every walk plants or calls the move; nothing checks a move as a person would make one — say so on the sheet, and re-check any fault against the real door.
- **M2** The squadron he moves TO being the squadron the form is on (Hunter on 149 by Plan moving to 149; Saber on 150 by a pick moving to 150): the ruled sentence reads "You are 149’s from today, so Bandit was not added to 149." — no test, and it needs his word (S34).
- **M3** Decision (f) reuses "Bandit’s row changed while it was open… Open it again." for a form that has no row — a reading, not his ruling; no test shows it to him (S12).
- **M4** The wake by reopening (asleep past midnight, show/focus) rather than the timer — tests fire one wake only (S32).
- **M5** A move dated later than tomorrow: the form must survive the first midnight and close at the second (S33).
- **M6** The note said once across LATER events — focus after the timer, a keystroke, a page change, a reload, the next midnight (S1, S32).
- **M7** The note taken down at sign-out / the next sign-in while still held (S24) — §9 asks it, §7 lists no test.
- **M8** The callsign as typed: mark-up characters shown as plain text, 14 letters uncut, outer spaces trimmed, spaces-only never a blank name (S25, S26).
- **M9** "Counted" boundaries with the move: callsign typed then emptied, seat put back, date picked alone, sign-in alone (S5b, S26) — test 6 covers seat-and-CAT only.
- **M10** A calendar, list, Filter panel or menu open over the form at the wake; where the keys are afterwards (S28).
- **M11** His own act first (pick, member view, bell line), then midnight: no late note (S30).
- **M12** The form's page left for Sched or another page (not another Admin card) across midnight (S15).
- **M13** After the note: the next "+ Add a person" opens EMPTY on the new page and adds to the squadron on screen (S20, S4).
- **M14** An add finished seconds before midnight, and a second callsign typed after a successful add (S21b, S35) — test 11 covers only the empty re-taken form.
- **M15** The gap press with nothing typed, and with no callsign on a plain midnight (S9, S12b).
- **M16** Hunter in the gap (test 4 is Saber's) and Hunter out of sight (the pin is Saber's) (S8, S14).
- **M17** Three notes in one line on a phone: fits, readable, held long enough (S18) — tests read the text only.
- **M18** Nothing in the bell, Undo or change history for the closed form (S22) — no test names them.
- **M19** Decision (d) (another admin makes him a member, a suspension, a lapsed session) cannot be walked in one browser — two tabs do not sync and a sign-out drops the form — so it rests on tests alone; say so on the sheet.
- **M20** The layout after the judge's close equals the layout before the form opened (S29) — no test measures it.