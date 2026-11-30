# Walker B — round 3's sentences: inputs (W10–W13), the Logic page's input line (W17), W18's input part

Frozen build `dist-b652b4d25`, served inside the browser. Pictures under
`C:/Users/User/projects/Raptor-readings/raptor-port/docs/img/handpass/2026-11-29-round3-words/B/`.
Final runs cited: **run-2** (desktop, 99 pictures, `r3w-b-desk.mjs`), **run-3** (phone 390×844 with touch, 111 pictures,
`r3w-b-phone.mjs`), **run-5** (W17, 32 pictures, `r3w-b-logic.mjs`), **run-6** (W17's SANS clause, 4 pictures,
`r3w-b-sans.mjs`). Each run's `results.json` holds every line. Totals of the cited runs: **86 PASS · 1 FAIL ·
~61 RECORD · 1 NOT WALKED**.

People: the man = **Hex** (member, `hex`/`x`); the filer = **Ranger** (`us`); the outsider = **Outlaw** (`outlaw`/`x`);
the admin = **Saber** (`ad`); a second man for an input of several = **Ace** (no account — he needed none: Hex stands in
as "Ace, the man", since Hex has an account). The fixtures sit on Mon 30 Nov 2026 (tomorrow on the real clock); W17's
on Tue 14 Jul 2026, a working-copy day of Edit Schedule's week, where Hex flies VL BFM 08:40–10:05.

## 1. The table

| W (designers) | Width | What was done | What the screen said (verbatim) | Result | Pictures |
|---|---|---|---|---|---|
| W10 (F2, A18) | desktop | Outlaw opens Ranger's Meeting for Hex from the month bar, the opened day, the List row; switch on | foot `Only Hex, Ranger (who filed it) or an admin can change this.`; no Save, no Delete; button "Close" — the same from all three | PASS ×3 | run-2 02, 03, 04 |
| W10 (F2) | desktop | Hex, Ranger, Saber open it from all three openers | no foot; Save and Delete shown; button "Cancel" | PASS ×9 | run-2 06–14 |
| W10 (F2, A30) | desktop | a guest: a stranger signs in (`stranger.walkb`) | the waiting screen: `Request access … You're not on the squadron's list yet. Tell the admins who you are and they'll give you access.` — no route to the Inputs page (the guest view is removed, D2239) | RECORD | run-2 05 |
| W10 (F3, A19) | desktop | Saber unticks "Members may file duties for others" (the Inputs gear), Save; Outlaw opens from all three | `Only Hex or an admin can change this.` | PASS ×3 | run-2 39, 40–42 |
| W10 (F3, R-h) | desktop | switch off: **Ranger's own view** of the input he filed for Hex, all three openers | foot `Only Hex or an admin can change this.`; no Save, no Delete; button "Close" | RECORD (for him: he filed it and is told only Hex or an admin) | run-2 45, 46, 47 |
| W10 (F3) | desktop | switch off: Hex opens it | no foot; Save and Delete shown | PASS | run-2 (W10-hex-off-day) |
| W10 (F3, A19) | desktop | switch on again; Outlaw, Ranger reopen (no reload — sign out/in in the same tab) | Outlaw `Only Hex, Ranger (who filed it) or an admin can change this.`; Ranger Save back | PASS ×2 | run-2 (W10-outlaw-on2-day, W10-ranger-on2-day) |
| W10 | phone | Outlaw by a TAP on the month bar, the opened day's line, the List card; each tap pictured 22–39 ms after the lift and settled | `Only Hex, Ranger (who filed it) or an admin can change this.` (box 28..287 of 390 wide, inside the window); no Save/Delete | PASS ×3 | run-3 02–10 |
| W10 | phone | Hex, Ranger, Saber by a tap on the bar and the List card | no foot; Save and Delete | PASS ×6 | run-3 23–40 |
| W10 | phone | switch off: Outlaw (day, List); Ranger's own view; switch on: Outlaw | off `Only Hex or an admin can change this.`; Ranger `Only Hex or an admin can change this.`, no Save; on again names Ranger | PASS ×3, RECORD | run-3 41–53 |
| W11 (F1, A2) | desktop | Outlaw, the Inputs calendar, Mon 30 Nov opened, the Hex line focused, **Delete**, then **Backspace** | toast `Only Hex, Ranger (who filed it) or an admin can delete this input.`; no delete question; input kept | PASS ×2 | run-2 15, 16 |
| W11 (lesson 16) | desktop | tap away (the day window's heading), focus the line afresh, Delete | the same words | PASS | run-2 17 |
| W11 | desktop | switch off, Outlaw, Delete | `Only Hex or an admin can delete this input.` | PASS | run-2 (W11-off-Delete) |
| W11 | desktop | switch off, **Ranger** presses Delete on the Hex line he filed | `Only Hex or an admin can delete this input.` | RECORD | run-2 50 |
| W12 (F5, A23) | desktop | Saber: Admin → Users → Ranger → **Suspend** ("Ranger suspended"); Outlaw opens | `Only Hex or an admin can change this.` | PASS | run-2 (W12-suspended-*) |
| W12 | desktop | the same, Outlaw opens the ALL AVAIL input Ranger filed | `Only Ranger — who filed it — or an admin can change this for everyone.` (Ranger still named while suspended — the shared sentence is unchanged by this branch) | PASS vs EXPECTED; see note 5 | run-2 (W12-suspended-outlaw-allavail-day) |
| W12 | desktop | Saber **Enable** ("Ranger can sign in again"); Outlaw opens | Ranger named again | PASS | run-2 (W12-enabled-outlaw-day) |
| W12 (F7, A20) | desktop | Saber retypes Hex's 07:00 Meeting (filed by Ranger) to **OL** (the leave's "No document" question answered); Outlaw opens; Ranger opens | Outlaw `Only Hex or an admin can change this.`; Ranger: the same line, no Save/Delete | PASS ×2 | run-2 85–89 |
| W12 (F7) | desktop | Saber retypes it back to Meeting; Outlaw opens | `Only Hex, Ranger (who filed it) or an admin can change this.` | PASS | run-2 90, 91 |
| W12 (F8) | desktop | Saber changes the end of Hex's 17:00 Meeting (filed by Ranger) to 18:30; Outlaw, Ranger open | Outlaw `Only Hex, Ranger (who filed it) or an admin can change this.`; Ranger has Save — the foot agrees with who may | RECORD + PASS | run-2 93, 94 |
| W12 (F5) | desktop | Saber **Archive**s Ranger ("Ranger archived — his sign-in is suspended"); Outlaw opens; Delete key | `Only Hex or an admin can change this.`; toast `Only Hex or an admin can delete this input.` | PASS ×2 | run-2 95–98 |
| W12 | desktop | archived: Outlaw opens the ALL AVAIL input | `Only Ranger — who filed it — or an admin can change this for everyone.` | RECORD (names a filer who is archived — note 5) | run-2 99 |
| W13 (F10, A21) | desktop | Outlaw opens the ALL AVAIL Duty and the Hex + Ace Meeting (both filed by Ranger) from all three openers | `Only Ranger — who filed it — or an admin can change this for everyone.` | PASS ×6 | run-2 20–25 |
| W13 | phone | the same two, opened day and List card, by tap | the same sentence | PASS ×4 | run-3 11–22 |
| W13 | desktop | Outlaw, the calendar's **Delete key** on the Hex + Ace line | `Only Ranger — who filed it — or an admin can delete this for everyone` | PASS | run-2 19 |
| **W13 (F10, A3)** | desktop | Outlaw, the calendar's **Delete key on the ALL AVAIL line** | **`Only Ranger — who filed it — or an admin can delete this input`** — the shared shape, never the one-man line, but "delete this input", not "delete this for everyone" | **FAIL** vs the EXPECTED line | run-2 18 |
| W13 | desktop | the same with the switch off | `Only Ranger — who filed it — or an admin can delete this input` | RECORD | run-2 44 |
| W13 (A3, lesson 2) | desktop | Outlaw drags the chips of the ALL AVAIL input, the Hex + Ace input and the one-man input to 26 Nov, once slowly (40 moves), once at ordinary speed (6) | the press reached each chip (capture listener), the chip did not lift (no ghost, no day lit), no toast, no window, date still 30 Nov — the refused move offers no gesture, so no sentence is shown | PASS ×6 | run-2 26–37 |
| W13 (calibration) | desktop | Saber drags the same ALL AVAIL chip | it lifts (1 ghost); let go on its own day, nothing moved | PASS | run-2 38 |
| W13 (switch off, D731 (8)) | desktop | Ranger opens his ALL AVAIL and his Hex + Ace inputs | `Filing for other people is switched off — an admin can change this.`, no Save | RECORD | run-2 48, 49 |
| W17 (F30) | desktop | the Logic page, "An input closes its hours" | `On the working copy, an input makes the man it is for busy for the hours it covers, from the moment it is filed. It stops once a scheduler rejects it, cancels it (CX) or marks it Info only. SANS availability and upchits never make anyone busy.` | PASS | run-5 01 |
| W17 (A28) | desktop | Ranger files a Meeting for Hex 09:00–12:00 on Tue 14 Jul (nobody presses Accept); Saber's Edit Schedule, Tuesday's warning list | new at once: `Conflict — Hex — Conflict: VL BFM (T/O 08:40, landing 10:05) & MEETING 09:00–12:00` and `Overlap flight debrief — Hex — Misses VL BFM debrief 10:05–12:05: MEETING 09:00–12:00` | PASS | run-5 02, 03, 04 |
| W17 (A29) | desktop | Saber: Tuesday's Personal Inputs (folded; its heading opened), **Reject** on the Meeting | toast `Hex's Meeting taken off the programme`; both Hex lines gone | PASS | run-5 05, 06, 07 |
| W17 | desktop | fresh world; Saber, the Scheduler Board, Tuesday, the Meeting's row, **CX** (reason "walk B", "Cancel line") | toast `CX DUE walk B`; Hex's lines gone | PASS | run-5 10–14 |
| W17 | desktop | fresh world; the Board's **ⓘ Info only** on the row | toast `This item is info only: no longer checked against the rules, and earns nobody any OIL`; Hex's lines gone | PASS | run-5 17–20 |
| W17 | desktop | Saber files ATT B, then an **Upchit** for Outlaw (who flies VL BFM 08:40) on 14 Jul | the upchit adds no line; it ends the ATT B's `Downchit + planned` line; Outlaw's other line (crew rest) unchanged | PASS | run-5 21–26 |
| W17 | desktop | Saber files **SANS availability** 13:00–17:00 for Marlin (SANS, planned RU ACM T/O 14:40, none filed) | no Conflict/Overlap line added; his SANS line now `Marlin — SANS: available 13:00–17:00 only. Planned on RU ACM (T/O 14:40)` | PASS | run-6 01–04 |
| W17 (R-g) | desktop | ATT B filed (all day) for Hex | Hex's only line: `Downchit + planned: VL BFM (T/O 08:40)` — no Conflict | RECORD | run-5 29, 30 |
| W17 (R-f) | desktop | Ranger files one Meeting for Hex and Outlaw 09:00–12:00 | both get `Conflict … & MEETING 09:00–12:00` and `Overlap flight debrief … Misses VL BFM debrief 10:05–12:05: MEETING 09:00–12:00` — "the man it is for" behaves as each man in it | RECORD | run-5 31, 32 |
| W17 | — | a Meeting across a standby shift | — | NOT WALKED (B found no standby man on Tuesday without building one; walker A's W4 walks a Meeting inside an SC shift) | — |
| W18 (§7.0a) | desktop | Ranger edits the remark of the input he filed for Hex, Save; Saber files a Duty for Ace, changes its end to 11:30, Save | both saved, windows closed | PASS ×3 | run-2 51–55, 64–66 |
| W18 | desktop | each as Ranger and Saber, untouched then with a remark typed: closed by Cancel, ✕, Escape, a click outside | untouched: Cancel, ✕, Escape close it; typed: ✕ and Escape ask `This input has unsaved changes. Close it and lose them?` ("Discard and close" / "Keep editing" — Discard closes, remark not kept); **Cancel closes at once with no question, the typed remark dropped**; a click outside never closes it. The calendar behind unchanged every time | RECORD ×16 | run-2 56–63, 67–74 |
| W18 | phone | the same (Cancel, ✕, a tap outside — no Escape on a phone), each tap pictured | the same pattern as desktop | RECORD ×12 | run-3 58–109 |
| W18 | both | every place that shows them | calendar bars `Hex · Meeting`, `Ace · Duty`; List rows `Hex 30 Nov 09:00–12:00 MEETING LATE walk B edit by Ranger By Ranger now`, `Ace 30 Nov 10:00–11:30 DUTY LATE By Saber now`; phone List cards likewise; Hex's bell: `Meeting Mon 30 Nov Remark changed · Ranger now` and four `Meeting Mon 30 Nov You were added · Ranger`; Saber's bell `Nothing new`. The schedule's week: the 30 Nov inputs fall outside its weeks (Jul 6–27); W17's Meeting on 14 Jul was seen on Edit Schedule's Tuesday (a ground row and its warning lines, run-5 04/05) | RECORD | run-2 75–78; run-3 110, 111 |

## 2. Console and page errors

None in any run (desktop, phone, W17, SANS): `errors 0`.

## 3. Sign-ins and fixtures

- Signed in by the sign-in card in one tab each run, signing out and in to change person: `us`/`us` (Ranger), `outlaw`/`x`,
  `hex`/`x` (proved: both landed signed in), `ad`/`a` (Saber); `stranger.walkb`/`x` for the guest case (waiting screen).
- Every input filed through the Inputs calendar: the day opened → **+ Input** → Type, Person (several by "Several
  people" and the pucks), Custom times → **Add** (an OIL question answered No if asked; a leave's "No document" pressed).
  Ranger filed on 30 Nov: Meeting Hex 09–12, Duty ALL AVAIL 13–14, Meeting Hex + Ace 15–16, Meeting Hex 07–08 (retyped
  later), Meeting Hex 17–18 (changed by Saber). Each asserted by the new record's id and its `by`.
- The switch: Saber, Inputs page gear → "Members may file duties for others" → Save; reopened to confirm.
- Suspend / Enable / Archive: Admin → Users → Ranger's row → Suspend / Enable / Archive.
- W17: Reject — Edit Schedule, Tuesday's "Personal Inputs" heading (folded) → Reject on the Meeting; CX and Info only —
  the Scheduler Board (Tuesday) row's CX (reason box, "Cancel line") and ⓘ; upchit after an ATT B (an upchit alone is
  refused: "There is no medical-down entry to upchit — file the medical input first"); SANS availability — Inputs → SANS →
  July → 14 → + → Person Marlin, 13:00–17:00 → Add.

## 4. Runs

Cited: run-2 (99), run-3 (111), run-5 (32), run-6 (4). Earlier attempts, not cited: **run-1** (desktop, 77 — a script
fault: the calendar left in List view stopped the switch-off step; the retype met an unanswered "No document" question;
the drag's ghost read matched a button's class), **run-4** (W17, 29 — Reject looked for in a folded section; the upchit had
no downchit; the SANS calendar's arrows). Probes `probe-1` … `probe-7` were route-finding only.

## 5. Notes for the host

1. **The one FAIL (W13):** the Inputs calendar's Delete key on an input filed for ALL AVAIL says `Only Ranger — who filed
   it — or an admin can delete this input` (no "for everyone", no full stop), where the window and the several-people
   line say "… this for everyone". The code passes `'delete this input'` for the placeholder case (InputsCal.tsx, the
   `isPlaceholderInput(r) ? sharedRefusal([r], 'delete this input')` branch). Probably unchanged from main — the host to
   decide whether the EXPECTED line covers it.
2. The shared toasts (Delete key) carry no full stop, while the window's foot gets one added — RECORD.
3. With the switch off, **Ranger is told `Only Hex or an admin can change this.`** about the one-man input he filed, while
   for his shared inputs he is told `Filing for other people is switched off — an admin can change this.` (Fable's R-h) —
   for his look.
4. W18: Cancel drops typed changes without the "unsaved changes" question that ✕ and Escape ask; a click outside never
   closes the window — RECORD, not this branch's.
5. The shared sentence still names Ranger as the one who may change an ALL AVAIL input while he is suspended or archived
   (`Only Ranger — who filed it — …`). The one-man line was fixed for this (M7); the shared sentence is "unchanged" by the
   brief — outside scope, to check against his rulings.

## 6. Outside scope (one line each)

- Outside scope: Marlin's SANS line stays after availability 13:00–17:00 that covers his 14:40 take-off (`available
  13:00–17:00 only. Planned on RU ACM (T/O 14:40)`) — maybe the brief before 13:00; to check, not a finding.
- Outside scope: Hex's bell shows four separate `You were added · Ranger` lines for four Meetings on one day — as built, noted.
- Outside scope: the Delete key's AskCard and the window's foot never collide; nothing overlapped seen.
