<!-- saved by chat 226 (1 Dec 26) as returned: Astra (gpt-6-astra, codex exec, read-only), a blind code read of PR 875 at 58a80fb (brief: 2026-12-01-lw-small-226-read-brief.md) -->

Read-only review of the exported `claude/lw-small-226` at **58a80fb8d96b7470bbefa47a17686493951c8430**, compared with the exported base **37a6ea3be3eb24a1d9a4102f4b4c3bc257d2f89f**.

**Three confirmed findings: two NEW, one OLD.** These are code-confirmed; the app and tests were not run. No files were changed. I did not read another reader’s report or a handoff block.

**1. Approved timed leave offers a “free” half that it still occupies — Medium / P2 — NEW**

Exact host reproduction:

1. As admin, place and approve Ranger’s LL on **8 December 2026**.
2. On Inputs, edit that leave to **09:00–13:00**, with no AM/PM preset.
3. Return to the Leave War and open Ranger’s day.
4. With AM lit, press OL.
5. Follow the instruction to pick PM, then press OL again.

Expected: the window recognises that the typed hours occupy parts of both halves. It must not tell the admin that PM can take another leave.

Actual: it says **“Pick PM to place the afternoon”**, then refuses the PM leave because LL runs until 13:00. The refusal is correct; the preceding instruction is false.

Cause:

- `raptor-port/src/leavewar/ui/BidPicker.tsx:266–271` derives the held half and suggested alternative from the **counted** portion.
- Lines **608–610** display that instruction.
- Line **899** disables Whole day but leaves the occupied opposite half offered.
- `state/store.ts:3507–3510` correctly checks the real hours.
- An admin’s Inputs edit preserves war approval: `src/ui/inputedit.tsx:1457`.

Base comparison: those UI readers are unchanged, but on `main` 09:00–13:00 counted as a whole day. This change newly sends it through the half-day instruction.

Exact fix:

1. Keep AM/PM’s initial indication based on the counted portion.
2. Separately obtain the genuinely free half from the current day view, using `freeHalfBeside`, which reads real hours.
3. Issue “Pick PM/AM” only when that half is actually free.
4. When neither half can take leave, use the existing real-hours refusal instead. Preserve the ability to add non-clashing courses, duties and awards.
5. Add rendered-window checks for **09:00–13:00**, **11:00–15:00**, and the control case **08:00–10:00**, where PM really is free.

**2. A later leave wins the main box and appears first in the day list — Low / P3 — NEW**

Exact host reproduction:

1. File Ranger’s **LL 08:00–09:00** on **8 December 2026**.
2. File his **OL 09:00–13:00** on the same date.
3. Inspect the main grid box and open the day’s list.
4. Repeat with the two filings entered in reverse order.

Expected: both now count as AM. The agreed same-half tie-break gives the main box to the earlier start: **LL**. The chronological list should show **08:00–09:00 before 09:00–13:00**.

Actual: OL wins the main box and appears first. Its new counted window starts at midnight, which sorts before LL’s real 08:00 start.

Cause:

- `raptor-port/src/leavewar/engine/dayview.ts:187` compares counted starts **before** line 188’s new real-start tie-break. The latter cannot correct this case.
- `raptor-port/src/leavewar/ui/DayList.tsx:190–191` independently sorts by counted windows.
- The agreed earlier-start rule is in `docs/superpowers/specs/2026-09-20-arch-stack-4-clash-check.md:116–117`.

Base comparison: the base list correctly sorts 08:00 before 09:00. Its grid gives OL priority legitimately because OL then counts as a whole day. After this change both are halves, so that justification no longer applies.

Exact fix:

1. Preserve the existing priority ladder and whole-day priority.
2. When comparing two leaves in the **same counted half**, compare their real starts before their counted starts.
3. For the day list, sort a timed leave using its real window, sharing the window selection already used to print its hours.
4. Test both filing orders, asserting the main code and list order separately.
5. Leave the charging rule unchanged: the longer qualifying leave still pays for the shared half.

**3. The day panel reports a timed half-day leave as one day — Medium / P2 — OLD**

Exact host reproduction:

1. File Ranger’s LL on **8 December 2026, 08:00–10:00**.
2. Press that date’s heading to open the day panel.
3. Compare its Away line with the grid and balance.
4. Repeat with **14:00–16:00**.

Expected: **0.5**, with AM or PM respectively.

Actual: the Away line reports **1**, without the half, while the grid and balance use 0.5.

Cause: `raptor-port/src/leavewar/state/daypanel.ts:51` recognises AM only as exactly `[0,720]`, and PM only when the start is exactly `721`. Ordinary typed windows match neither. Lines **63–65** then total them as whole days; line **89** passes that result to the displayed line.

Base comparison: this reader is unchanged, and these wholly-within-half windows have the same values on `main`. This affects newly filed data, so it is not excluded as an old-data-only problem.

Exact fix:

1. Import the shared `portionOf`.
2. Build the notation from `portionOf(c.win)` instead of exact endpoint comparisons.
3. Retain the existing run calculation, now receiving the correct notation.
4. Test both time ranges for one date, and **8–9 December** as one input: expected **0.5** and **1** respectively.
5. Include a rendered Away-line assertion, not only a reader assertion.

**Coverage and explicit negatives**

The objects traced were all eight leave kinds—LL, OL, OIL, CCL, FCL, PL, EL and CL—with whole-day, AM, PM and typed-hour forms; single dates, ranges and individual people within shared inputs. I also checked the medical and commitment paths that share these readers.

“Nothing further found” below means a static read, not a browser pass.

| Area / production door | Visible result and working action checked | Result |
|---|---|---|
| Approved leave: day window, day list and selected range | Approve again returns it to pending; Refuse removes its charge; Move preserves the input’s hours and checks the destination | No further change-related defect found |
| Inputs filing and editing | New and edited hours reach the absence projection; admin/member ownership treatment remains distinct | No further defect found |
| Medical cuts | Real overlap decides whether to cut; surviving hours remain clear of the medical | No further defect found |
| Undo/Redo and permission gates | Recompute counted portions; `warLeaveAdds` and `replaysApproval` use `takenWindow` for actual time added | No further defect found |
| Grid cells and joined bars | Counted half controls placement; shared-input identity controls joining; additional entries retain their marks | Finding 2; nothing further found |
| Away count, Manning and Available rows | Shared `DayView.away` supplies the 0.5/1 reduction, including downstream flying-plan need | Nothing found |
| War bal, Official bal, LVE taken and Days taken | Shared charges feed balances, year calculations and the Balances page | Nothing found |
| Continuous whole-day leave run | A newly counted half breaks the run through `annualFull` | Nothing found |
| Day panel’s Away line | Date-heading opener and run wording | Finding 3 |
| Person window and My leave | Counted portions and shared balance readers; My leave opens the person window | Nothing found |
| Day list’s hours and actions | Typed hours remain printed beside the counted box; actions retain record identity | Finding 2; nothing further found |
| Bid window’s Duration and held-day line | Inputs-filed occupied days retain their typed-hours line; war-approved half-day addition path inspected separately | Finding 1 |
| Free half | Real hours, not the drawn half, determine whether a complete half is free | Helper correct; missing use in Finding 1 |
| HO default half | Uses the displayed half-box rule; this is separate from leave-clash occupancy | Nothing found |
| Clash note and its links | Real-hour overlap determines clashes; displayed codes use counted portions; links retain their target records | Nothing found |
| Insights and exports | No additional reader of this Leave War portion was found in Insights or schedule CSV; they retain their schedule-based inputs | No missing conversion found |
| Period selection | One shared picker supplies phone and desktop navigation; the admin-only creation option precedes all periods | Nothing found |
| Period creation and overlays | Existing creation window, cancel/create routes, overlap refusal and selection of the created period remain wired | Nothing found |
| Roles | Admin creation; member cannot create; own-row restrictions remain. Guest/no-sign-in gain no new creation door | Nothing found |

**Ranked remaining host cases**

Run these on fresh data, with Ranger posted in before the tested dates and no other entries unless specified. Each expected result is also the failure criterion if the app differs.

1. **War-approved custom hours:** run Finding 1 first. This is the specialised path the existing free-half helper does not cover.
2. **Return, refuse and move:** approve Ranger’s LL, edit it to **09:00–13:00 on 8 December**, then return it to pending, approve it, refuse it, and Undo/Redo each action. Check 0.5 while held, zero while refused. Separately move a fresh approved 09:00–13:00 leave to **9 December**: hours must remain unchanged; an existing **12:30–14:30 medical** there must block the move.
3. **Permission-window comparison:** for the same person/date, compare war-approved **09:00–13:00 → 09:00–13:30**, and **09:00–13:00 → 09:30–12:30**. Both count as AM, but only the first adds time. Exercise the relevant command/restore guards with these exact before/after inputs.
4. **Boundary matrix:** file separate leaves at **08:00–14:00 → AM/0.5**, **08:00–14:01 → whole/1**, **11:00–17:00 → PM/0.5**. Compare grid, person window, balances, Manning and day panel. Set the test clock to **8 December 2026** when checking “taken” totals for that date.
5. **Medical order:** file LL **10:00–14:00**, then ATT C **13:00–15:00**: the surviving LL should be **10:00–12:00**. Repeat with ATT C **15:00–16:00**: LL must remain unchanged. Undo and Redo the medical filing.
6. **Mixed entries:** run Finding 2, then add a hand-granted HO. Check list order, box placement, documents/actions and the unchanged shared-half charge.
7. **Whole-day run:** for pilot Ranger, place LL **1–15 December 2026**, with no holidays or Off days. Change **8 December** to **09:00–13:00**. The continuous run must break; the total should become **10.5 chargeable days**, rather than 15.
8. **Period picker:** on desktop and phone, use Grid, Approvals and Balances. As admin, open View and select the first option by pointer and keyboard. Cancel, reopen, then create **1–31 July 2028**. Verify the current period survives cancellation, the new period becomes selected after creation, and “+ New period” remains first. Repeat as member: no creation option. Verify Escape closes nested calendar choices before the creation window.

**Open readings**

- **Midpoint exactly 12:00: the owner’s to decide.** The medical implementation and Q12’s 10:00–14:00 example support AM. The separate rule assigning a noon start to the afternoon does not conclusively settle a midpoint. The code currently chooses AM.
- **Long leave wholly within one half: the owner’s to decide.** Keeping 14:00–23:59 as PM is supported for the medical-cut remainder by the named September test. That does not establish a general exception for manually entered **12:30–19:00** or **20:00–04:00**. The code deliberately retains the previous behaviour.
- **Two short leaves charged once within one half:** preserved, as the brief requires; not reported as a defect.

Tidiness: the shared duration calculation avoids duplication; the specialised real-hours branch belongs in the absence reader. The outstanding structural issue is the separate sorting logic described in Finding 2. No cleanup was performed.

**Walk: NOT DONE — exported-copy review; host execution required.**  
**Rulings: none this session.**