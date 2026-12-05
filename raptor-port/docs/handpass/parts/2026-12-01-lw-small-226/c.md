Walker C report: PART C of `raptor-port/docs/handpass/2026-12-01-lw-small-226.md`, plus the host's extra item

**Build.** The new build on 4226 serves `assets/index-q6Qfxm3C.js` and the old build on 4227 serves `assets/index-DqXSy5nh.js`. Every run checked the bundle first. Both are desktop Chromium started at 125% at 1536×864, and phone WebKit at 402×874 with wide letters. The clock was Tue 1 Dec 2026 09:00 (+08:00), left running.

**Scripts:** `raptor-port/scripts/handpass/lws226-c-{lib,extra,probe,probe2,probe3,c1,c23,c4,c56,c7,c8,c8b,c9,c10,c12b,c13}.mjs`.
**Pictures:** `raptor-port/docs/img/handpass/2026-12-01-lw-small-226/c/<attempt>/`. Each attempt folder has its own `log.txt`. The cited runs are named below. Earlier attempts (`c23-run1`, `c23-phone-run1`, `c12b-run1`–`run3`) are superseded.

People: Ranger = `bane` (signs in `us`/`us`), Cutter = `psy`, Hex = `rocky`.

## Extra item — the Away line for LL 08:00–12:00, Ranger, Wed 2 Dec (desktop)
- **New build** (`c/extra-new-run1/X4226-06-x-ranger-0800-1200-day.png`): "Ranger · IP · LL · 2 Dec · **1** · Approved". Everything else counts 0.5:
  - LVE 17.5 → 17
  - Official bal 20 → 19.5
  - Available P 28 → 27.5, IP 16 → 15.5, SXO 12 → 11.5
  - the person window's line "LL · Wed 2 Dec, AM · 0.5 · Approved"
  - the cell is a top half.
- **Old build** (`c/extra-old-run1/X4227-06-x-ranger-0800-1200-day.png`, which I opened): the same "**1**", and the same 0.5 in every other place. **So this fault is older than tonight's change.**
- Related lead (not filed): the Away line seems to add up the man's entries raw, not what is charged. These were all seen on the new build only; I did not run them on the old build.
  - Two short leaves in one morning: Cutter 08–09 + 10–11 on 14 Dec shows "1" while LVE and Available W move 0.5 (`c/c23-run2/C23d-24-c3a-OPEN-day.png`). Ranger 08–10 + 10–11 on 16 Dec shows the same "1".
  - A run over a weekend: Fri 4–Mon 7 Dec at 09:00–13:00 shows "4 – 7 Dec · 2", but LVE −1.
  - A run over a public holiday: 24–28 Dec shows "2.5", but LVE −1 (`c/c6-run1`).
  - But 09:00–13:00 alone shows 0.5, and 08–10 + 10–14 shows 0.5.

## Scenarios

**C1 — what a tap opens.** Saber on desktop (`c/c1-run1`, `C1d-*`) and Ranger as member on the phone (`C1p-*`). Ranger on 9/10/11 Dec (desktop) and 16/17/18 Dec (phone).
- (a) 09:00–13:00: the bid window opens with one line "LL 09:00–13:00 · change it on the Inputs page" and no leave buttons. Pressing PM still draws no leave buttons, and nothing is placed. PASS on those parts.
  - **FAIL against the sheet:** Duration lights **Whole day**, not AM — the same as the whole-day reference day (`C1d-01-d-a-window-and-cell.png`, `C1p-02`).
  - The held line's box is WHOLE (30×28) while the cell is a top half. This is the second answer the sheet expected; both are in the same picture (`C1d-01`).
- (b) 08:00–10:00: the window opens on PM only, with the line "The morning is LL, filed on the Inputs page — change that there." A PM half LL is then taken: the cell shows two halves (`C1d-07`), LVE −0.5 more, IP manning 15.5 → 15, and the day's Away line reads "1". PASS.
  - Phone, as Ranger the member: his PM bid is drawn dashed (pending), yet the day panel says "1 · Approved", and Available P was already down 1 (`C1p-12`, `C1p-13`). Lead, to check.
- (c) Pick a range over 8–11 Dec, Whole day LL (`c/c23-run2/C23d-02-c1c-whole-after-LL.png`): 8 Dec is placed, the held days are left as they were. PASS.
  - Words: "3 days not written: already holding leave or a medical." This does **not name the leave**, which the sheet expected.

**C2 — clashes judged on typed hours.**
- (a) Ranger 7 Dec 09:00–13:00, then two PM ranges (3–7 and 2–7) on both sizes: 7 Dec is refused both times. Words: "1 day not written: already holding leave or a medical" (and "5 days…" the second time). PASS on the refusal. The words do not say "LL (AM)".
- (b) Phone, Ranger 15 Dec: LL 10:00–14:00 counts the morning, 0.5 (Q36 side as built). OL 13:00–15:00 is refused with "Ranger already has LL on 15 Dec (10:00–14:00) — OL can't overlap it" (`c/c23-phone-run2/C23p-20-…refused.png`). PASS.
  - The desktop 15 Dec attempt clashed with my own earlier fixture — a script mistake, not counted.
  - Desktop, 22 Dec: LL 10–14 then OL 14–16 → both taken, top and bottom halves, LVE −1, Available P −1. PASS.
- (c) 08–10 then 10–11 (16 Dec), and the reverse order (17 Dec): both taken each time, LVE −0.5 each time. PASS.
- (d) a day on the published schedule: **NOT WALKED** — no published schedule was set up (budget).

**C3 — two short leaves (OPEN).** Cutter, desktop (`c/c23-run2`, `C23d-23…38`). LVE and Available W change by the same amount:

| Case | Date | Charged | Cell |
|---|---|---|---|
| (a) OPEN — 08–09 + 10–11 | 14 Dec | 0.5 | TOP |
| (b) 08–09 + 14–15 | 15 Dec | 1 | TOP+BOTTOM |
| (c) OPEN — 08–10 + 10–14 | 16 Dec | 0.5 | TOP |
| (c) OPEN + Q36 — 09–10 + 11–13 | 17 Dec | 0.5 | TOP |
| (d) 08–09 + 10–17 | 18 Dec | 1 | WHOLE+TOP |
| (e) LL 08–10 + OL 13–15 | 21 Dec | 1 | TOP+BOTTOM |

- (a): a tap opens the day's list with both entries (`C23d-25`). Deleting 08–09 leaves the half charged by the other (LVE 29.5). Undo ("Undo — Cutter's LL") leaves LVE 29.5 and the cell TOP. Whether both entries came back was not proved: my entry count was broken in that run.
- (b), (d), (e): PASS.

**C4 — edits through presets, Undo/Redo, reload.** Ranger, Tue 1 Dec, desktop (`c/c4-run1`). PASS.
- Each save (10–14, Whole day, 10–14, PM, 08–15, AM, 13–15) charged 0.5 / 1 / 0.5 / 0.5 / 1 / 0.5 / 0.5. Each was drawn TOP (Q36) / WHOLE / TOP (Q36) / BOTTOM / WHOLE / TOP / BOTTOM.
- Official, War, LVE, Days taken (5 → 5.5 / 6), IP manning and the person window agreed at every step, with no drift.
- Undo nine times walked back exactly to nothing, then the typed balance. Redo walked forward exactly to 13–15 BOTTOM 0.5. My check line said FAIL, but its index was wrong — the readings retrace exactly.
- Unchanged open and close, then unchanged save, then reload: one entry, still Custom 13:00–15:00, remark kept.
- After the Inputs page and back, and signed in as Ranger: the same figures. His line reads "LL · Tue 1 Dec, PM · 0.5 · Approved · changed by Saber · today 09:02".
- Document kept: NOT WALKED.
- Phone, Ranger on his own leave on 3 Dec: 10–14 gives TOP, −0.5; Whole day gives WHOLE, −0.5 more. PASS.

**C5 — day combinations.** Ranger, desktop (`c/c5-run1`); cases 1–2 also on the phone (`c/c5-phone-run1`).
- 09–13 + HO: the HO takes the afternoon (bottom). PASS.
- 11–15 + HO: the HO takes the morning. PASS.
- 08–15 + FO: two full-height boxes side by side, LVE −1. PASS.
- 09–13 + OML PM: the leave is cut to 09:00–12:00 (stored 540–720), LVE −0.5, Available P −1. PASS.
- 10–14 + ATT C 13–15: the leave is cut to 10:00–12:00. PASS.
- 09–13 + ATT B: Available P only −0.5 (ATT B lowers nobody). PASS.
- Three entries (LL 08–09, LL 10–11, OL 14–15, 11 Dec): LVE −1 and Available P −1, but **the cell draws only a top "LL" box with a stacked edge; the afternoon OL half is not drawn** (`c/c5-run1/C5d-25-c5-7-cell.png`). FAIL to check. A tap opens the day's list with all three.
- 09–13 + Other 14–16: **not valid** — I did not set the Other to "goes under Unavailable", and it was neither drawn nor counted.
- Letters overflow their boxes (TEXT-OUT) on the desktop half boxes at 7.5–9px — walker B's area. Lead only.

**C6 — several days.** Cutter, desktop (`c/c6-run1`).
- (a) Mon 14–Wed 16: one joined top bar, LVE −1.5; a tap on 16 Dec opens it whole, "14–16 Dec … All 3 days". PASS. My manning read took the wrong row; C3 shows Available W −0.5 per day.
- (b) Fri 4–Mon 7: LVE −1, the weekend not charged. PASS.
- (c) 24–28 Dec over the public holiday on the 25th: LVE −1. PASS.
- (d) post-in, (e) group leave, (f) posted out: **NOT WALKED** (budget).

**C7 — the 15-day run.** Desktop (`c/c7-run1`). PASS.
- 7–21 Dec with 14 Dec at 08:00–15:00: charged 15, cells all WHOLE.
- 14 Dec edited to 09:00–15:00: charged 10.5, so the balance moves 4.5. 14 Dec turns TOP; the line reads "Mon 14 Dec, AM · 0.5". Before and after stretch pictures are in that folder.

**C8 — war leave given hours, put back, refused, approved again, moved, Approve all, the bell.** Desktop (`c/c8-run1`, `c/c8b-run1`).
- An AM placed on the war can be given 09:00–13:00 on the Inputs page; it still counts 0.5.
- Second tap on lit Approve: a pending morning bid, Official 20, pending +0.5. The cell is a waiting half, and the person line says "AM · 0.5 · Pending". PASS.
- Refuse brings it back to 20. Approve again gives 19.5. PASS.
- **After approving again, the typed hours do not return: it is an AM preset (00:00–12:00).**
- Approve all (two taps, "Approve 12 — tap again"): the 16 Dec bid is approved. PASS. The first run's FAIL was my script missing the second tap.
- Moving the approved 09:00–13:00 from 9 to 16 Dec keeps its hours (stored 540–780) and its 0.5. IP manning goes 15.5 → 16 on 9 Dec and 16 → 15.5 on 16 Dec. PASS.
- Ranger's bell (`c/c8-run1/C8-43-c8-8-bell.png`): every line says "LL (AM)" — added and approved / put back to a bid / refused / approved / bid moved to Wed 16 Dec. Plus "LL Wed 9 Dec Now 09:00–13:00". No doubled line. A tap on a bell line was NOT WALKED.

**C9 — a member's own filing; below zero.** Ranger, phone (`c/c9-run1`).
- (a) With "Bidding closed", his own 09:00–13:00 on 2 Dec lands approved: TOP, LVE −0.5, nothing on Approvals. PASS.
- (b) With 0.5 left, 09:00–13:00 fits and leaves 0, with no ask. PASS.
  - 07:00–13:01 (a whole day) is then **filed on the Inputs page with no ask, taking LVE to −1**. Recorded.
- The war AM bid then asks: "That takes Ranger to −1.5 LVE. Tap the same leave again to go ahead." The figure is right for the state (it is −1.5 rather than −0.5 because of the step before). The line sits just above the leave buttons (bottom 742, buttons start 748, D2031).
- After tapping away and again, the same ask. Cancel changes nothing. PASS (`C9-11-c9c-ask.png`).
- Words: the member reads his own name in the third person ("takes Ranger to…").

**C10 — leave saved by the old build.** PASS.
- Old build, Official 20, 09:00–13:00 on 1 Dec: WHOLE, Official 19, Days taken 5 → 6, Away "1", line "Tue 1 Dec · 1" (`c/c10-old-run1`, the before pictures).
- How it was carried over: the browser's saved data was moved from port 4227 to 4226 (only its port changed), and nothing was touched before reading. The old build was never stopped and the new one never started on the same port, as the sheet describes.
- New build, untouched: TOP, Official 19.5, War 17, Days taken 5.5, Away 0.5, line "Tue 1 Dec, AM · 0.5" — all agree (`c/c10-new-run1`).
- Retyping 20 and filing a second 09:00–13:00 takes 0.5. PASS.
- The "world fact" FAIL in the log is my script (it looked for "09:00" in a record stored in minutes, 540/780). The remark and one-minute edits did not run for the same reason; they were only needed if a figure stayed at 1, and none did.

**C11 — the schedule side.** **NOT WALKED.** Edit Schedule opens on a July week; budget ran out before driving it to 1 Dec.

**C12.**
- (a) The war-approved AM given 09:00–13:00, then Undo and Redo: both are allowed on the new build (Official 19.5 throughout) and on the old build (19 after hours). PASS — the same answer.
  - New: `c/c8b-run1`. Old: `c/c12a-old-run1`.
- (b) Cutter (LL 09:00–13:00 on 2 Dec) deleted from Admin → Users (Delete, then "Tap again to delete Cutter"): his leave is gone and his row shows "PO". No page error.
  - Undo is lit as "Undo — Cutter's LL"; pressing it does nothing visible and shows no note. Redo is lit as "Redo" and also does nothing. The leave does not come back.
  - **The old build behaves the same** (`c/c12b-old-run1`), so this is older than tonight.
  - The sheet expected the leave to return, but the rulings (D350) say Undo does not take back a delete. An Undo that is lit and silently does nothing is a lead for the host.
  - Pictures: `c/c12b-run4`.

**C13 — a hidden page.** PASS on both sizes (`c/c13-run2`).
- Saber on desktop, and Ranger on phone WebKit, change his 1 Dec leave from 09:00–13:00 to 08:00–14:01 and back.
- On returning to the Leave War after more than 2 s, it opens on Grid (Balances is not remembered). The LVE beside his name is right at once: 16.5 / 17. The first frame of Balances: Official 19 / War 16.5, then 19.5 / 17.
- My leave opens correctly. Ranger's period list has no "+ New period" ("JAN - DEC 26", "JAN - DEC 27"). The bell route: NOT WALKED.

## "Seen" for the roll-call rows I covered
- Bid window, Duration lit: **Whole day, not AM** (C1).
- The held-day line: **whole box with the hours** beside a half cell (C1, `C1d-01`).
- Free half offered: none over 09–13; PM offered over 08–10 (C1).
- Pick a range: the day is skipped, but the reason is generic (C1c, C2a).
- Clash doors on typed hours: yes (C2).
- A medical over it cuts by typed hours: yes (C5).
- Put back / Refuse: a morning bid, 0.5 (C8).
- Move: hours, half and charge kept (C8).
- HO default half: the opposite half (C5).
- Bell lines: "LL (AM)" (C8).
- The 15-day run: broken by the half (C7).
- Below-zero ask: its figure follows the state, and its line sits above the leave buttons (C9).
- Joined bar: top half, code once, "All 3 days" (C6).
- Days taken, Official bal, War bal: agree (C4, C10).
- War-approved-hours gate: same as the old build (C12a).
- Deleted-man gate: no error, same as the old build (C12b).
- Inputs page: still Custom with its hours, through edits (C4).
- Edit Schedule and the Scheduler Board: not walked (C11).

## Page errors
None on any run, either build.

## Pictures that decide what goes to the owner
- Extra item: `c/extra-new-run1/X4226-06-…-day.png` and `c/extra-old-run1/X4227-06-…-day.png`
- C1 Duration and held line: `c/c1-run1/C1d-01-d-a-window-and-cell.png`, `C1p-02-p-a-window-and-cell.png`
- C3 OPEN: `c/c23-run2/C23d-23…25` and `C23d-31…34` (marked OPEN / OPEN-Q36)
- C5 three entries: `c/c5-run1/C5d-25-c5-7-cell.png`
- C9 ask: `c/c9-run1/C9-11-c9c-ask.png`
- C10: `c/c10-old-run1/*` and `c/c10-new-run1/*`
- Q36 cases are pictured in C4 steps 0 and 2 (10–14 drawn TOP) and C2b on the phone (10–14 TOP). I did not judge them.

## Script mistakes, so they are not mistaken for app faults
- C2b desktop on 15 Dec clashed with my own C1c fixture.
- The C4 Redo check used the wrong index.
- C8's first Approve all missed the second tap.
- The C10 record lookup searched for "09:00" in records stored in minutes.
- The C1b "held AM" check read only the held-line elements; the morning is stated in a sentence.

All browsers and scripts are closed.
