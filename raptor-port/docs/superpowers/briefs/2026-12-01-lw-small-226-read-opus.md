<!-- saved by chat 226 (1 Dec 26) as returned: a fresh Opus, a blind code read of PR 875 at 58a80fb (brief: 2026-12-01-lw-small-226-read-brief.md) -->

Code read of pull request 875 (branch claude/lw-small-226, head 58a80fb, against main 37a6ea3)

How I read it: I compared main and the branch inside the exported copy only. I did not open the copy's HANDOFF.md or any other folder. No handoff block was pasted into me. I ran no tests: the copy has no installed packages and the brief does not allow installing, so every claim below comes from reading the code. Each one is shaped so it can be written as a failing test, and I wrote none. I changed no file.

What the change does: a leave whose set hours cross noon and run six hours or less now counts as one half. Its counted window becomes that half (morning or afternoon), and its typed hours ride alongside for clash checks. That holds for the box, the charge and the manning count. Every other leave keeps its old reading, and so do medicals. The two permission gates now read the leave's typed hours through a new helper. For every kind of row that helper gives the same answer the old call gave: whole day, half, typed hours, or an overnight leave cut at midnight. So Undo, Redo and the delete gate behave as before.

## Findings, ranked

### 1. The bid window offers the afternoon beside a war-approved 10:00–14:00 leave, then the door refuses it
- **Severity:** low to medium. Nothing wrong is saved, but the window invites a press that fails, which is the same kind of fault as the 26 Sep fix W5-F4.
- **NEW:** on main the same leave drew "LL" (whole day), so no half was offered.
- **Setup:** Ranger (member) has an LL on Tue 8 Dec approved on the war. An admin edits its hours on the Inputs page to 10:00–14:00. An admin's edit keeps the war approval: `ui/inputedit.tsx` ~1457 only drops it for a non-scheduler.
- **Action:** the admin taps Ranger's 8 Dec cell on the grid.
- **Expected:** no half offered, because the doors judge on typed hours and 12:01–14:00 is taken.
- **What the code does:**
  - The grid code is now "*LL". `Matrix.tsx` 4804 passes it as `current`.
  - In `BidPicker.tsx` ~248–268, `leaveOn` gives the morning, so the held half is the morning. The window lights PM and says "The morning is LL. Pick PM to place the afternoon."
  - Pressing PM goes through `store.ts` ~3504–3531, where the clash rule compares the PM window with the leave's typed hours [600,840]. The bid is refused: "That time is already taken by LL — clear it first."
  - The other two ways of offering a free half already read typed hours (`freeHalfBeside` and `inputsFilledDay` in `matrixrowparts.ts`). They do not apply here, because a war-approved leave does not lock the day.
- **What would disprove it:** after the tap, the window opens on "Whole day" with no "Pick PM" sentence.
- **Fix:**
  1. In `Matrix.tsx`, next to `openFreeHalf`, add: `const openApprovedSpans = !!openView?.all.some(c => c.kind === 'absence' && !!c.lw && isLeaveCode(c.code) && winsOf(c).some(touchesAM) && winsOf(c).some(touchesPM))`. Import `winsOf`, `touchesAM` and `touchesPM` from `../engine/dayview`.
  2. Pass it to `BidPicker` as a new prop `approvedWhole={openApprovedSpans}`.
  3. In `BidPicker.tsx`, add `approvedWhole?: boolean` to the props. Change `dayLeave` to `approvedWhole && d ? { ...d, portion: 'full' } : d`, where `d` is today's `leaveOn(...)`. The held half is then null, as on main.
  4. Add a component test: war-approved LL 10:00–14:00, admin opens the cell. Expect no `heldHalfSay` text, and Whole day lit.

### 2. Splitting a long absence into two set-hours leaves now costs half a day, and manning shows him free all afternoon
- **Severity:** medium. It touches the open item "two short leaves in one half are charged one half day in all", but reaches it in a new way.
- **NEW:** on main a leave that crossed noon always counted as the whole day, so this pair charged 1.
- **Scenario:** Ranger files on the Inputs page an OL 07:00–09:00 and an LL 09:00–14:00 on 8 Dec. They sit back to back, so they do not clash.
  - The LL runs 300 minutes and its middle is at 11:30, so it counts as the morning (its window becomes the whole morning).
  - In `dayview.ts` `payerFor`, both leaves qualify for the morning. The LL pays it (181 minutes in the morning against 121).
  - No leave's counted window touches the afternoon, so nothing pays it. The day charges 0.5, LL only, and the OL charges nothing.
  - The away count is 0.5 (lines 357–358 read the counted windows), and the 15-day run breaks.
- **Comparison:** one LL 07:00–14:00 is 420 minutes, so it is a whole day (charge 1, away 1). By his medical rule's spirit, 7 hours away is a whole day. Taken further, 06:00–09:00 plus 09:00–15:00 is 9 hours away for 0.5.
- **Expected:** his to rule. His words "a leave with set hours counts…" are per leave. Charging a half once (20 Sep 26) is his too.
- **What would disprove it:** the pair above charging 1.
- **Fix, if he rules the day's leaves count together:** in `dayView`, after `payers`:
  1. Take the union of `winsOf(c)` over the payers. If it touches both halves and its length is over 360 minutes, find the half with no payer.
  2. Fill that half with `payerFor` run on the typed hours instead of the counted window: `cs.filter(c => realIn(c, half) > 0)`.
  3. Set `amAway` and `pmAway` the same way.
- Put it to him as part of the open question, with this pair as the worked example.

### 3. The medical's cut message now says leave "goes back to the balance" when nothing goes back
- **Severity:** low. These are words people read, so Fable reviews any rewording (D2441).
- **NEW.**
- **Scenario:** LL 10:00–14:00 on 8 Dec counts as the morning, 0.5. Then an ATT C 08:00–11:00 is filed.
  - `inputgate.ts` `sickCutsLeave` (~117–170) cuts the leave to 12:01–14:00, which counts as the afternoon, 0.5.
  - The message reads "Ranger's LL on 8 Dec is cut for the ATT C — that leave goes back to the balance".
  - The charge was 0.5 before and is 0.5 after.
- **Same case the other way:** ATT C 13:00–15:00 leaves 10:00–12:00, the morning, 0.5 again.
- **On main** the leave was 1 and became 0.5, so the words were true.
- **Fix:** in `sickCutsLeave`, before splicing:
  1. Note the man's leave charge on the cut days (`dayView(contribs).charges`, summed).
  2. After splicing, compare. Add "— that leave goes back to the balance" only when the charge fell.
  3. Otherwise say only "…is cut for the ATT C", in Fable-reviewed words.

### 4. The holder is named as a morning while it refuses an afternoon bid
- **Severity:** low, wording.
- **NEW** for leave. On main it already happened for a medical with set hours.
- **First place:** `sync.ts` `heldWhy` (~589–593) builds its sentence from the counted window.
  - A refused PM bid on 8 Dec beside an LL 10:00–14:00: the greyed Approve's title reads "LL (AM) holds 8 Dec, so the bid can't be approved".
  - Refused bids are not replaced when a leave is filed (`replaceClashingBids` skips them).
- **Second place:** the clash note (`clashCodeShown`, ~1118). Leave 10:00–14:00 beside the app's own HO for 13:00–17:00 work flags the day and pairs "LL (AM)" with a work "HO (PM)". On their counted halves the two do not meet.
- **Fix:**
  1. In both places, when the record is a leave whose `wins[0]` differs from its `win`, name its typed hours.
  2. For example "LL 10:00–14:00 holds 8 Dec…", matching `store.ts` ~3516–3520, which already does this for a medical.
  3. Fable rewords.

### 5. The day's list now puts a 10:00–14:00 leave above an earlier-starting leave
- **Severity:** low.
- **NEW.**
- **Scenario:** OL 07:00–09:00 and LL 10:00–14:00 on 8 Dec; open the day's list.
  - `DayList.tsx` 190–191 sorts by the counted window's start. The LL's is now 0 (the morning), so it is listed above the 07:00 OL, against the list's rule of "the day's own order — the morning before the afternoon".
  - On main it sorted at 600, below the 07:00 OL.
- **Fix:**
  1. Move the `typed` expression (line 199) into a helper: `const typedOf = (c: Contrib): Win => (c.kind === 'absence' && isLeaveCode(c.code) && c.wins?.length === 1 ? c.wins[0]! : c.win)`.
  2. Sort on `typedOf(a.c)[0]` and `typedOf(b.c)[1]` in place of `a.c.win?.[0]` and `b.c.win?.[1]`.
  3. Use the helper at line 199 too.
- **Also:** the comment at `dayview.ts` `compareContrib` claims two leaves in one half keep their typed order. That is not true when one of them is a converted cross-noon leave, because the counted-window start compares first. The box's top record is unchanged from main, though: there the cross-noon leave ranked first as a whole day. Fix the comment.

### 6. OLD: two places read a set-hours leave inside one half as a whole day
- **Severity:** low to medium.
- **OLD:** neither `state/daypanel.ts` nor `DayList.tsx` `placeOfWin` is touched by the diff, and they are identical on main.
- **Day panel's Away line:** `notation` at `daypanel.ts` 51 marks a half only for exact 00:00–12:00 or a start at 12:01. An LL 08:00–11:00 filed on the Inputs page, or 12:30–19:00, shows as "LL … 1 Approved", while the grid draws "*LL" and charges 0.5.
- **Day's list box:** `placeOfWin` (`DayList.tsx` 68) draws the same leave's box whole.
- **The change makes it more noticeable:** a cross-noon half now reads right there, while an in-half leave does not.
- **Fix:**
  1. In `daypanel.ts`, use the half from `portionOf(c.win)` for the marks, keeping the bare code for kinds that `dayview.ts` `notation` leaves bare (CSE, OD). Better, export `notation` from `dayview.ts` and call it.
  2. In `DayList.tsx`, write `const placeOfWin = (w: Win) => { const p = portionOf(w); return p === 'am' ? 'top' : p === 'pm' ? 'bot' : 'whole' }`.

## Areas checked and found clean
- **Grid cell and joined bars:** `notation`, `placeOf`, `dayBoxes`, `pairPlaces` all read the counted window, so 10:00–14:00 is a top box joining on its row.
- **Day's away count, manning and Available rows:** `away`, `availability.ts`. Consistent.
- **Balance charge:** War bal, LVE taken, Days taken, MED, the Balances page and the snapshot all go through `dayView` charges and `chargedDays`. The run of whole days (`annualFull`) breaks for a morning-counted leave, as D2968 foresaw.
- **Day panel:** a cross-noon half now reads "*LL", 0.5.
- **Person window and My leave:** `personleave.ts`, `myleave.ts`.
- **Day's list words:** the typed hours are printed, including the 12:00 start.
- **Bid window's what-if day line:** `fillRow` and `withWhatIf` replace only requests.
- **Free half offered and the day filled from the Inputs page:** both read typed hours.
- **Put an approved leave back to a bid, and refuse:** the put-back now writes a morning bid ("*LL") where main wrote a whole-day one. That matches the new count, and the blocking test matches the half written.
- **Move:** the clash test reads typed hours, the live-bid test the counted half, and the refiled piece keeps its hours.
- **HO default half:** the afternoon beside a morning-counted leave, as for a medical.
- **Clashes:** `forbiddenPair`, the input gate's check, leave over recorded work, `replaceClashingBids`, the bid door, the restore blocker, the medical's cut (which uses typed hours).
- **The two permission gates:** the new helper gives the same answer as before for every kind.
- **Others:** the bell's "war leave now" lines, `leaveInputAt`, Insights and exports (they do not read the Leave War's portions), and the merge cache (the absence signature already includes the hours).
- **Period list:** the only place it is drawn or chosen from is `Chrome.tsx`. "+ New period" is first and an admin's only. The list's value stays the period's id, so the period in view is unchanged. With no periods the picker is not drawn. Keyboard note, not a fault: on a closed list, ArrowUp or Home from the first period now opens the new-period window, where before ArrowDown from the last did. It can be closed and moves nothing.

## The two open readings
**(a) A middle at exactly 12:00 counts as the morning: his to decide.**
- For it: the code is the medical's own (`<= 720`). In the app's own minutes such a window, e.g. 09:00–15:00, holds 181 morning minutes against 180 afternoon ones, because the morning includes minute 720.
- Against it: his 20 Sep 26 words "12:00 — afternoon" (the note at `absences.ts` `realWin`) lean the other way.
- Neither ruling settles a tie.

**(b) A leave inside one half keeps that half whatever its length: the ruling's wording contradicts it; his to decide.**
- Against it: D3031 says six hours or less a half, more a whole, "as a medical already does", and a medical of 12:30–19:00 is a whole day (`portionByLength`). So the same hours now count differently for a leave and a medical.
- For it: only the 20 Sep test ("keep leave from 2pm"). The medical's cut leaves a long one-half piece, e.g. 14:00–23:59, which by length would charge a whole day beside the medical's morning.
- Simply marking that piece as the afternoon would not work: its counted window would then cover the medical's real hours and be refused by the gate.
- Put both cases to him: 12:30–19:00, and overnight 20:00–04:00.

Rulings: none this session (a read-only review).
Context: not measured in this run.