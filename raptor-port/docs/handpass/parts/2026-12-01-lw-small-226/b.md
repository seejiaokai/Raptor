## Walker B report — PART B (chat 226, PR 875), build on port 4226

**Setup.** The served bundle was `assets/index-q6Qfxm3C.js` in every run. Desktop was Chromium started at 125% (1536×864, and 2560 for B1's zoom). Phone was WebKit 402×874 with iPhone letters. The clock was set to Tue 1 Dec 2026 09:00 and left running. Every world was built on real storage. Saber filed every leave on the Inputs page as Custom with the typed hours.

**Page errors: none in any run.**

- Scripts: `raptor-port/scripts/handpass/lws226-b-*.mjs` — lib, b1, cases, phone, rest, extra, fix, b5m, b5cut, b7k, b8, and probes 1–5. They import walker A's lib.
- Pictures: `raptor-port/docs/img/handpass/2026-12-01-lw-small-226/b/<attempt>/`.
- Cited runs: `b1-run2`, `b1-wide-run1`, `cases-b2-run1`, `cases-b3-run1`, `cases-b4b5-run1`, `cases-b6b7-run1`, `phone-run1`, `rest-agree-b9-run1`, `rest-b10-b11-run1`, `rest-b12-run1`, `extra-run1`, `fix-run2`, `b5m-run1`, `b5cut-run1`, `b7k-run2`, `b8-run1`.
- Superseded attempts, not to be cited: `b1-run1` (crashed on a SANS-mode switch in my script), `fix-run1` (stuck on a window my script left open), `b7k-run1`.

### Answer to walker A's lead (B1): the three Away lines read alike
On Tue 1 Dec the day panel reads:
- **Ranger, LL 09:00–13:00:** "LL · 1 Dec · 0.5 · Approved"
- **Cutter, PRESET AM LL:** "LL · 1 Dec · 0.5 · Approved"
- **Hex, OML 09:00–13:00:** "OML · 1 Dec · 0.5 · Approved"

None of them says "(AM)", the preset included. So the missing half on that line was not made by this change. The roll-call expected "LL (AM)" there. The full row of ruling D1525 names the clash note, the credited-OIL window, the day's list, the approved-leave window and the bell — not the day panel. Whether the day panel should say "(AM)" is for the host to rule.

Ranger's person window says "LL · Tue 1 Dec, AM · 0.5 · Approved", as walker A saw.

Pictures: `b1-run2/B1-desktop-11-b1-daypanel-all-three.png` and `B1-desktop-14-b1-person-from-grid.png`. The same in the 2560 world: `b1-wide-run1/B1-wide-11…`.

### FINDING (FAIL, "figures agree"): the Away line says 1 for a set-hours leave lying wholly in one half
For these leaves, the cell, the LVE beside the name, Available P/W, Manning, Official bal and the person window all count 0.5. The Away line alone says **1**.

| Hours filed | Where (man, date) |
|---|---|
| 08:00–12:00 | Hunter 2 Dec; Ranger 2 Dec |
| 06:00–12:00 | Trident 3 Dec |
| 05:59–12:00 | Reaper 17 Dec |
| 05:30–12:00 | Anvil 18 Dec |
| 00:00–06:01 | Cinch 21 Dec |
| 12:30–19:00 | Outlaw 14 Dec; Ranger 14 Dec, phone |
| 13:00–20:00 | Diesel 15 Dec |
| 18:00–23:59 | Cobra 23 Dec; Ranger 3 Dec |
| 22:00–02:00 | Sidewinder 8 Dec |
| 20:00–04:00 | Warden 15 Dec |
| 22:00–04:01 | Ridge 15 Dec |
| 14:00–10:00 | Comet 28 Dec |
| 14:00–23:59 (the piece kept after a medical cut) | Quill 15 Dec |

Outside leave, Attach 13:00–19:30 and Other-under-Unavailable 13:00–19:30 also read 1 there, against Available −0.5.

The Away line says 0.5 correctly for every leave across noon (09:00–13:00, 10:00–14:00, 11:00–15:00 and others). It also says 0.5 for 12:00–18:00, 12:01–16:01, 12:01–18:02 and 12:00–18:01.

**Steps (Ranger):** Inputs → + Input → Ranger, LL, Custom 08:00–12:00, Wed 2 Dec → Add. Open the Leave War day panel from the 2 Dec date heading.
- Expected: Away line 0.5.
- Seen: "Ranger · IP · LL · 2 Dec · 1 · Approved".
- Also seen: person window "LL · Wed 2 Dec, AM · 0.5 · Approved"; Official bal 15 → 14.5; cell a top half; Available P −0.5.

Pictures:
- `rest-agree-b9-run1/B-agreeb9-17…21` (08:00–12:00: cell, day panel, Balances, Days taken, person window)
- `B-agreeb9-22…26` (18:00–23:59, the same set)
- `B-agreeb9-27…31` (09:00–13:00 control, which reads 0.5)
- `cases-b4b5-run1/B-b4b5-01/02` (Hunter)

I could not check whether the old build does the same; that is C10's world. It may be older than this change: 08:00–12:00 is an "unchanged half" case.

### Scenarios

**B1 — PASS, with the lead answered above.** Cells: Ranger × Tue 1 Dec, Cutter × 1 Dec, Hex × 1 Dec, Ranger × 8 Dec, Ranger × 9 Dec.
- **Grid cell:** top half, LL amber, small letters, the first frame and settled. It is identical to the preset AM box (same place, size, colour and letter size).
- **Figures:** LVE beside his name 17.5 → 17. Available P 28 → 27.5. Manning IP 16 → 15.5 and SXO 12 → 11.5 (his rows only).
  - The preset AM (Cutter): Available W, Crew sets and OPSW each −0.5.
  - The OML 09:00–13:00 (Hex): the same, −0.5, and LVE untouched.
- **Balances:** Official bal 20 → 19.5, War bal 17.5 → 17. Ranger keeps the demo's own 2.5 pending in Jan/Feb, so the sheet's "nothing pending" could not hold; every check uses the change, which is right.
- **Days taken:** LL 5 → 5.5 in JAN - DEC 26; nothing in JAN - DEC 27.
- **Next week's 09:00–13:00 (8 Dec):** Official −0.5, Days taken unchanged.
- **11:00–15:00 (9 Dec):** bottom half, every figure −0.5. Its Away line also has no "(PM)", the same as the AM case.
- **Inputs page:** list line "Ranger 1 Dec 09:00–13:00 LL"; the window still shows Custom 09:00–13:00; no "AM" put on it.
- **SANS calendar:** "No required figure" before and after. There is nothing to move: the demo has no SANS need figure.
- **Zoomed fully out (0.382) at 1536 and at 2560:** the half boxes' letters measure inside the boxes. At that zoom they are about 3px tall, so the picture cannot show them.
- **Phone, as Ranger:**
  - My leave: "LVE 16 · OIL 0 · 5 pending". The 5 pending are the demo's own lines, not this leave.
  - His window: "LL Tue 1 Dec, AM 0.5 Approved". Not shown as pending.
  - A tap on that line lands on the 1 Dec heading and his cell (ringed).
  - Pinched fully out (zoom 0.2), the "LL" letters sit inside the half boxes: `phone-run1/Bp-43-m-pinched-closeup.png`.
  - My script printed FAIL for two checks here; both were my own reads, not the app. "B1p.myleave": a pattern error — the words read right. "B1p.pinched-letters": my measure skipped boxes under 3px; the picture decides.
- Pictures: `b1-run2/B1-desktop-04…30`, `phone-run1/Bp-01…24, 42, 43`.

**B2 — PASS (desktop and phone).** Desktop cells: Reaper 2 Dec, Anvil 3 Dec, Cinch 4 Dec, Piston 7 Dec, Sidewinder 8 Dec, Warden 10 Dec. Phone: Anvil 3 Dec, Sidewinder 8 Dec.

| Hours | Count and half |
|---|---|
| 07:00–13:00 | 0.5, top |
| 07:00–13:01 | 1, whole |
| 08:00–14:00 | 0.5, top |
| 08:00–14:01 | 1, whole |
| 11:00–17:00 | 0.5, bottom |
| 11:00–17:01 | 1, whole |

- Every row: cell, LVE, Available and Away all agree.
- Piston's LVE shows "–" in the demo, so his LVE change could not be read; the cell and Available are right.
- Editing 07:00–13:01's end to 13:00 with no reload: top half, LVE +0.5. Back to 13:01: whole, −0.5.
- Pictures: `cases-b2-run1/`, `phone-run1/Bp-08…11`.

**B3 — MARKED Q36 (both sides pictured).**
- 10:00–14:00 (Drifter / Basher, 14 Dec), 09:00–15:00 (Ridge / Echo, 15 Dec) and 11:30–12:30 (Blade / Ledger, 16 Dec): the LL and the OML of the same hours read the same — 0.5, top half, Available −0.5. No difference between leave and medical.
- Other side: 10:01–14:01 (Cobra 17 Dec) and 10:02–14:00 (Comet 18 Dec) → 0.5, bottom.
- Near side: 09:59–13:59 (Forge 21 Dec) and 10:00–13:58 (Havoc 22 Dec) → 0.5, top.
- An afternoon bid on the 11:30–12:30 day (Blade 16 Dec) is refused: with PM chosen, the window draws no leave buttons at all, and gives no words why. The held line reads "LL 11:30–12:30 · change it on the Inputs page", with a whole small box.
- Pictures: `cases-b3-run1/B-b3-01…20`, `extra-run1/Bx-03` (the pair in one day panel), `Bx-05`, `Bx-06`.

**B4 — PASS, apart from the Away-line FAIL above** (08:00–12:00 and 06:00–12:00 read "1").
- 08:00–12:00 (Hunter 2 Dec) and 06:00–12:00 (Trident 3 Dec): top half.
- 12:00–18:00 (Vandal 4 Dec) and 12:01–16:01 (Ace 7 Dec): bottom half.
- 12:00–14:00 (Gambit 8 Dec): bottom half. The bid window offers only AM ("The afternoon is LL, filed on the Inputs page — change that there."). The admin's AM bid stands. The cell is two halves; LVE 17 → 16.5, so 1 in all; Available P 28 → 27.
- 12:00–18:01, Q37: LL (Nomad 9 Dec) 0.5 bottom; OML (Quill 9 Dec) 0.5 bottom.
- Pictures: `cases-b4b5-run1/B-b4b5-01…18`.

**B5 — MARKED Q37.**
- Set-hours LL, built as half a day: 12:30–19:00 (Outlaw 14 Dec), 13:00–20:00 (Diesel 15 Dec) and 12:01–18:02 (Vapor 16 Dec) → 0.5 PM. 05:59–12:00 (Reaper 17 Dec), 05:30–12:00 (Anvil 18 Dec) and 00:00–06:01 (Cinch 21 Dec) → 0.5 AM.
- Each OML of the same hours (Relay, Scope, Static, Cinder, Rune, Dash) → whole day, Available −1.
- Ranger on the phone, his 12:30–19:00 on 14 Dec:
  - His AM bid is taken as pending (window: AM only).
  - Saber approved it on Approvals.
  - The cell is then two halves.
  - LVE 12.5 → 12 after the filing → 11.5 after the approval: 1 in all.
  - Available P and IP are down 1 in all, never more.
  - His lines read "Mon 14 Dec, PM · 0.5" and "Mon 14 Dec, AM · 0.5".
  - The day panel lists him once, "0.5 Approved".
- Medical cut (Quill 15 Dec): a whole-day LL, then an OML 09:00–14:00 over it.
  - The cell shows LL on the bottom half and OML on the top.
  - Official bal 29 → 28 (the whole-day LL) → 28.5 after the OML.
  - Person window: "LL · Tue 15 Dec, PM · 0.5".
  - The Away line says "LL 15 Dec 1" and does not list the OML.
- Pictures: `cases-b4b5-run1/B-b4b5-19…`, `b5m-run1/B5m-01…18`, `b5cut-run1/B5c-01…08`.

**B6 — PASS, MARKED Q37, apart from the Away-line FAIL above.**
- 22:00–02:00, Sidewinder Tue 8 Dec → 0.5 PM on Tuesday only. Wednesday is empty and charges nothing. A Wednesday AM bid is refused with "That time is already taken by LL — clear it first."
- 08:00–02:00, Blade 22 Dec → 1, whole.
- 18:00–23:59, Cobra 23 Dec → 0.5 PM.
- Q37:
  - 20:00–04:00 (Warden 15 Dec) → 0.5 PM.
  - 22:00–04:01 (Ridge 15 Dec) → 0.5 PM.
  - 14:00–10:00 (Comet 28 Dec), the extreme case: twenty hours counted 0.5 PM. Name it to him.
- The day after Warden's 20:00–04:00:
  - LL 03:00–05:00 is refused: "Warden already has LL on 16 Dec (00:00–04:00) — LL can't overlap it".
  - LL 05:00–06:00 is taken.
  - Tuesday is not charged twice.
- Pictures: `cases-b6b7-run1/B-b6b7-01…19`, `B-b6b7-08-file-refused.png`.

**B7 — PASS, with one step NOT WALKED.**
- Hex: OML 10:00–14:00 → 0.5 AM.
- HL 07:00–13:00 → 0.5 AM; HL 07:00–13:01 → 1.
- ATT C 11:00–15:00 → 0.5 PM; ATT C 13:00–19:30 → 1.
- ATT B 09:00–11:00 → a top box "B"; Available and LVE unchanged.
- OML 09:00–14:00 → drawn as a morning. With PM chosen, the bid window draws no leave buttons (afternoon refused).
- LL 13:00–19:30 changed to OML (Vandal 11 Dec) → whole day, LVE refunded +0.5. PASS.
- **NOT WALKED: changing it back to LL, and OML 10:00–14:00 → LL.** A saved medical's window offers only HL / OML / ATT C / ATT B (`b7k-run2/B7k-03-b7k2-OML-window.png`). So a medical cannot be turned back into leave on the Inputs page, though leave can be turned into a medical. Recorded as an observation for the host, not judged.
- Pictures: `cases-b6b7-run1/B-b6b7-2x…`, `fix-run2/Bf-*`.

**B8 — PASS.**
- Custom typed 00:00–12:00 and 12:01–23:59 are stored as the AM / PM presets, and the window lights AM / PM. The Inputs list prints "00:00–12:00" for these — but it prints exactly that for a preset AM too (`b1-run2/B1-desktop-27`), so this is unchanged. My script's two FAIL lines were a wrong expectation of mine.
- Admin's bid window: Whole day 1, AM 0.5, PM 0.5 placed and charged.
- Ranger's own bids on the phone, all pending:

| Bid | Official bal | Pending | War bal |
|---|---|---|---|
| AM | unchanged | +0.5 | −0.5 |
| PM | unchanged | +0.5 | −0.5 |
| Whole day | unchanged | +1 | −1 |

- Ranger tapping Cutter's row opens nothing and places nothing (`phone-run1/Bp-41`). My script printed "undefined → undefined" for that read because the window never opened; the picture decides.
- Pictures: `b8-run1/`, `phone-run1/Bp-28…41`.

**B9 — PASS for Other under Unavailable; part NOT WALKED.**
- Other under Unavailable 10:00–14:00 (Cobra 2 Dec): whole box "OTH", out the whole day. My first run left it on Ground Programme (the form's default): no box and no count, which matches the Ground Programme rule.
- CSE and OD all day: whole.
- Attach 13:00–19:30 and Other-Unavailable 13:00–19:30: bottom half, Available −0.5. Wholly afternoon, so the "touching both halves" rule does not apply; not judged. Their Away lines read "1", as in the finding.
- **NOT WALKED: "a Training moved to Unavailable".** The Training form has no Ground Programme / Unavailable choice (probe 5). A Training 10:00–14:00 filed as the form gives it draws nothing.
- Pictures: `rest-agree-b9-run1/B-agreeb9-01…16`, `fix-run2/Bf-01…03`.

**B10 — PASS** (Ranger, 2–15 Dec).
- OL, CCL, FCL, PL, EL and CL at 09:00–13:00: each −0.5 off its own balance only. LVE moves for OL only; the carried-forward part goes first.
- OL and CCL at 07:00–13:01: −1 each.
- OIL 09:00–13:00: one line in the OIL tracker, "−0.5 · 10 Dec taken · not covered"; the person window's OIL reads −0.5; the cell is in OIL's colour.
  - Ranger started at OIL 0, not 2 — I did not set an opening figure. So the sheet's "2 becomes 1.5" was not walked.
  - My script printed FAIL for OIL; my Balances read missed the OIL button. The tracker and the person window decide.
- Pictures: `rest-b10-b11-run1/B-b10b11-01…40`.

**B11 — PASS for the words and measures; desktop only. The phone side is covered by B1 and B8's member pictures.**

Mon 21 Dec holds Cutter's whole LL, Ranger's 09:00–13:00, Hex's PM preset, Basher's OML all day, and Echo's pending AM bid (Auto-approve switched off). Lines naming Ranger's leave:

| Place | What it reads |
|---|---|
| Day panel Away line | "LL 21 Dec 0.5 Approved" — no half, as for everyone |
| Person window | "LL · Mon 21 Dec, AM · 0.5 · Approved" |
| Admin's bid window on his cell (held line) | "LL 09:00–13:00 · change it on the Inputs page" — whole box (the known two-answer case, lesson 32) |
| Inputs list | "09:00–13:00" |

- Approvals: "0.5 day" — never "½".
- Approvals columns: the LVE Bal figures all end at the same right edge (569px). The Lowest Avail figures all start at the same left edge (651px), so "27.5" sticks out past "27".
- Pictures: `B-b10b11-47…52`.

**B12 — PASS** (22 Dec, LL 09:00–13:00 each).

| Row | Result |
|---|---|
| Pilot (Ranger) | top half, −0.5; IP and SXO −0.5 |
| WSO (Cutter) | top half, −0.5; Crew sets and OPSW −0.5 |
| SANS man (Ryder, posted to SANS from 2 Dec, "+ SANS" on) | top half kept over the "PO" hatch; LVE −0.5; no manning change. SANS calendar "No required figure" before and after |
| Ground man (Ratchet) | top half, −0.5; no manning row |
| Man posted out 28 Dec (Grit) | top half, −0.5, W rows −0.5 |

Pictures: `rest-b12-run1/`.

### "Seen" for the roll-call rows Part B covers (Thing 2)

| Row | Seen |
|---|---|
| Grid cell, desktop | YES. Top half, the same as the preset, first frame too (B1: `B1-desktop-05`) |
| Grid cell, phone zoomed fully out | YES (`Bp-43`) |
| Day panel Away line | Shows Ranger once, but "LL … 0.5" with no "(AM)" — the preset is the same. **Figure 1 for leaves wholly in one half — FAIL** |
| Day panel Available P/W | YES, −0.5 |
| Grid Manning | YES, −0.5 in his rows |
| SANS calendar | No figure in the demo ("No required figure") |
| LVE beside the name | YES, 17.5 → 17 |
| Person window tiles and leave line | YES, "Tue 1 Dec, AM · 0.5 · Approved" |
| My leave | YES. LVE moved; listed as AM; the tap lands on 1 Dec |
| Balances view | YES, −0.5 |
| Days taken | YES. +0.5 for today; 0 next week; 0 in 2027 |
| The day's list (admin tap) | Opens the bid window with the held line "LL 09:00–13:00" |
| OIL tracker | YES, one 0.5 line |
| Inputs page | YES, still Custom 09:00–13:00 |

### Words pictured, read as their reader
| Words | Reads right for its reader? |
|---|---|
| "The afternoon is LL, filed on the Inputs page — change that there." | Clear |
| "That time is already taken by LL — clear it first." | Clear, though it does not say where to clear it |
| "Warden already has LL on 16 Dec (00:00–04:00) — LL can't overlap it" | Clear; shows the tail hours |
| "LL 11:30–12:30 · change it on the Inputs page" | Clear |
| "On 2 Dec: becomes SANS." | Clear |
| "−0.5 · 10 Dec taken · not covered" (OIL tracker) | Clear |
| Away lines "… 0.5 · Approved" / "· Pending" | Clear, apart from the wrong "1" and no half named |

### Surprises and leads (to check, not findings)
1. **The Away list draws one line per man.** A man away both halves shows one line, "0.5" — Gambit 8 Dec, and Ranger 14 Dec after approval — while Available drops by 1. In the medical-cut case the OML is not listed at all.
2. **Choosing PM on a day whose both halves are held** draws no leave buttons and gives no words why. The Duration buttons stay offered.
3. **A saved medical cannot be changed back to a leave kind** (kinds offered: HL / OML / ATT C / ATT B).
4. **A new input's date calendar opened on July 2026** in probes 4 and 5, with the clock at 1 Dec 2026 and the list showing "1 Dec → 15 Dec". Not checked further.
5. **The Inputs list shows only 1–15 Dec by default.** My first B7 kind-change tries on 29–30 Dec found no line to open. That was my script's world, not a fault.