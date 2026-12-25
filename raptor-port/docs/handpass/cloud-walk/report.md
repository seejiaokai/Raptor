# Walk W3: "Changes" with nobody moved between squadrons

- Commit: `09f3fee3a8f98ff4c588b48f63e7c80f2f5a912a`
- Bundle: `assets/index-CXLurc9K.js`
- The app's date: Wed 15 Jul 2026, 09:00, UTC+08:00 (each world opens then and the clock runs on; the Leave War rings Wed 15 Jul, and every line reads 15/7 09:00 to 09:03)
- Browsers: the installed Chrome 159.0.8154.112 at 1536 × 864 (D); WebKit 26.5 at 402 × 874, touch, scale 3 (P)
- thinking=high
- Start 04:01 UTC, end 04:26 UTC, 25 Dec 2026
- Pictures: 1021 · Branch: `claude/cloud-walk-593-msqguard-w3`
- Steps and every line read, word for word: `steps.txt` (`[btn]` = a line that can be pressed, `[plain]` = one that cannot, `•` = new to the reader)

| Row | Verdict |
|---|---|
| W3-1 | PASS, with one thing to know: the Undo takes two presses |
| W3-2 | **FAIL on two points** (the clock's number; the words "4 decided"); the rest PASS |
| W3-3 | PASS |
| W3-4 | PASS |
| W3-5 | PASS |
| W3-6 | PASS |

None of these six rows is marked THE LISTS DIFFER, and none asks for a RECORD.

## W3-1 · the member's own change of kind · P and D · PASS

Steps 1 to 4 on both P and D; Saber and Hunter (5, 6) on D.

1. **PASS.** LL to OL, Undo, Redo: the grid turned each time, and no count stood beside any day after any of them. After the reload Saber's "All changes" read "No changes this week yet." and the grid still held OL. `s1d-011-1-OL-b`, `s1d-012-1b-OL-no-count`, `s1d-015-1c-undo-no-count`, `s1d-018-1d-redo-no-count`, `s1d-019-1e-saber-chg-Week`; P: `s1p-011-1-OL-b`, `s1p-018-1d-redo-no-count`.
2. **PASS, in two presses.** A new remark and OL in one window gave one line, "LL 22 Jul · remarks Old words → New words", nothing of the kind (`s1d-036-2b-remark-OL-chg-Wed`). That one press made **two** Undo steps. The first Undo put back only the kind (OL to LL), was not told, and left the new remark standing (`s1xd-012-undo1-chg-Wed`). The second put back the remark: "Undo — a leave request’s remarks or documents" (read by Saber, `s1y-004-0-member-undone-chg-Wed`). Redo the same: the first is told, the second (the kind) is not (`s1xd-026-redo1-chg-Wed`, `s1xd-035-redo2-chg-Wed`). The same on P (`s1xp-…`).
3. **PASS.** Whole day to AM: "No changes on Monday yet." `s1d-065-3-am-chg-Mon`.
4. **PASS.** "OL 21 Jul: bid withdrawn", then "Undo — removing Ranger’s bid", both on Tuesday. `s1d-074-4a-deleted-chg-Tue`, `s1d-081-4b-undo-chg-Tue`.
5. **PASS.** With Auto-approve off: "LL 22 Jul: kind changed OL → LL" and "Undo — Ranger’s leave" (`s1y-013-5-waiting-kind-chg-Wed`, `s1y-018-5-undo-chg-Wed`). With Auto-approve on, as it opens, the same press also approves and reads "LL approved on the Leave War · 22 Jul": the old kind, OL, is not said (`s1d-088-5a-changed-chg-Wed`).
6. **PASS.** Hunter's "New to you" held nothing of step 1. `s1d-096-6-hunter-new-chg-Week`.

The first P run was cut by my own time limit after step 5's Undo; everything asked of P was done by then.

## W3-2 · one Refuse over several days · D · FAIL on two points

THE PAIR stood as asserted: two approved LLs on Fri 24, 08:00–09:00 with `A.pdf` and 10:00–11:00 with `B.pdf`, remarks "Dentist" and "Bank" kept through the change of hours (`s2a-015-pair-asserted`).

1. **PASS.** "3 decided. 1 not changed: Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." The window stays open. `s2a-023-1-refuse-b`.
2. **PASS.** Friday: "LL (08:00–09:00) approval taken back — refused · 24 Jul". Wed and Thu: "LL (10:00–11:00) approval taken back — refused · 22 Jul–23 Jul", one line over both days. Each once on "Week"; nothing says Bank's Friday was refused. The heading carries "Ranger · LL". Undo and Redo: "Undo — a decision on a bid" and "Redo — a decision on a bid", one line each on all three days, under "The day", naming no man. `s2a-026` to `s2a-030`, `s2a-036-2b-undo-chg-Fri`, `s2a-043-2c-redo-chg-Fri`.
3. **FAIL: the clock read 9, "New to you" listed 11.** `s2a-045-3-clock`, `s2a-046-3a-new-chg-Week`. "Mark all as seen" emptied both (`s2a-052-3-seen-b`).
   - Why: the clock leaves out a change that was undone, and the Undo and Redo lines themselves; the list shows every line. The extra two are step 2's Undo and Redo.
   - In a fresh world with no Undo or Redo in between, both read 9 (`s2c-023-3-clock`, `s2c-024-3-new-chg-Week`).
   - The same difference in W3-1: Hunter's clock 1, his list 5 (`s1d-095-6-clock`, `s1d-096-6-hunter-new-chg-Week`).
   - The rulings D3461 and D3462 ask for a count that leaves out a change and its Undo, so the EXPECTED line may be what is wrong here, not the app. For the host to judge.
4. **PASS.** Saber's clock bare, "Nothing new to you this week." `s2a-058-4-clock`, `s2a-059-4-new-chg-Week`.
5. **FAIL on the words only.** With Bank at 14:00–15:00 all four were refused, nothing was left unchanged and the window closed, as expected. But **"4 decided" was never on screen**: the window goes with no words at all. Tried in two fresh worlds; in the second every word on the page was watched for 3 seconds after the press. `s2b-022-1-refuse-a`, `s2b-023-1-refuse-b`, `s2e-021-1-refuse-a`, `s2e-022-1-refuse-b`.

## W3-3 · a remark beside the decision · D · PASS

- **Same remark: PASS.** One remark line over both days, "LL 22 Jul–23 Jul · remarks Family → No cover". The decision is told once a day: "LL 22 Jul: refused", "LL 23 Jul: refused". `s3same-018-2-refused-chg-Week`, `-019-…Wed`, `-020-…Thu`.
- **Different remarks: PASS.** Two remark lines, "Family → No cover" on the 22nd and "Errand → No cover" on the 23rd. `s3diff-018-2-refused-chg-Week`.
- **Undo: PASS.** One press took back decision and remark together, told on both days as "Undo — a decision on a bid". `s3same-029`, `s3same-030`, `s3diff-029`, `s3diff-030`.

## W3-4 · a man put into and taken out of a shared input · D, taps on P too · PASS

Each line stood **once**, on "Week" and on all three days, for all three inputs: "Ranger · Sync 22 Jul–24 Jul · taken out", then "… · added"; the same with LL and OD.

| Input | "taken out" | "added" |
|---|---|---|
| Meeting | PASS. Wed: the meeting's row, Hunter's box ringed. Thu, Fri: the meeting's one row under Personal Inputs. `s4ad-015-1-out-tap-Wed-b`, `s4ad-017-1-out-tap-Thu-b`, P `s4ap-014-1-out-tap-Wed-b` | PASS. Wed: Ranger's box. Thu, Fri: the meeting's row, Ranger in it. `s4ad-055-3-in-tap-Wed-b`, P `s4ap-029-3-in-tap-Wed-b` |
| LL | PASS. Plain text, "This change has no place on this page to go to". `s4bd-015-1-out-tap-Wed-b`, P `s4bp-014-1-out-tap-Wed-b` | PASS. Ranger's own row, each day. `s4bd-057-3-in-tap-Wed-b`, P `s4bp-031-3-in-tap-Wed-b` |
| OD | PASS. The same plain text. `s4cd-015-1-out-tap-Wed-b`, P `s4cp-014-1-out-tap-Wed-b` | PASS. Ranger's own row, each day. `s4cd-057-3-in-tap-Wed-b`, P `s4cp-031-3-in-tap-Wed-b` |

- Undo and Redo (step 2, D): after the Undo the "taken out" line led to Ranger again; after the Redo it was as in step 1. `s4ad-027`, `s4ad-039`, `s4bd-027`, `s4bd-039`, `s4cd-027`, `s4cd-039`.
- On P each tap shrank the window to "History on · n changes Show ▴" with the row in sight.
- Step 4: over three days ALL AVAIL is greyed, "ALL AVAIL is for one day" (`s4ad-063-4-allavail-b`). With a one-day meeting: "ALL AVAIL · Sync 22 Jul · added", once; its tap rings ALL AVAIL. `s4x-020-4-chg-Week`, `s4x-026-4-tap-Wed-b`. **PASS.**
- Step 5: after the delete every older line is listed and none is a button, with a second meeting, "Other", standing on the same day; none led to it. `s4x-033-5-chg-Week`, `s4x-037` to `s4x-051`. **PASS.**

## W3-5 · two things in one save · D · PASS

1. **PASS.** "Sync 23 Jul · remarks Room 2 → Room 5" stands on Thu and "Week", not on Mon. "Sync · dates 20 Jul → 23 Jul" and "Sync 20 Jul · whose Hunter → Ranger" stand on both days, under "Input · Ranger · Sync". Every line that can be pressed lands on Ranger on Thu 23. The first filing, "Input · Hunter · Sync · added · 20 Jul", is plain text. `s51-013` to `s51-015`, `s51-026-1-l1-tap-Mon-b`, `s51-032-1-l1-tap-Thu-b`.
2. **PASS.** The same with Thu 23 to Fri 24; every tap lands on Fri 24. `s52-013` to `s52-015`, `s52-028-1-l2-tap-Thu-b`. In a first run one tap seemed to go nowhere: my script had pressed while the mark of the tap before was still being cleared. With a pause between taps, in a fresh world, all landed.
3. **PASS.** "Meeting 22 Jul · times 08:00–09:00 → 14:00–15:00" and "22 Jul · type LL (08:00–09:00) → Meeting", under "Input · Ranger · Meeting". "(08:00–09:00)" stands only on the LL's name. `s53-015-1-saved-chg-Wed`.

## W3-6 · the count after a press · D · PASS

Wed 22 Jul was signed and published first, with a meeting "Sync" of Hunter, Ranger and Cutter on it.

1. **PASS.** Hunter: clock 6, "New to you" 6, six lines; Wed alone dotted; "To go out" 0, "Nothing is waiting to go out." `s6-009-1-hunter-week`, `s6-010`, `s6-012`.
2. Saber refused the LL of the 21st, changed the remark on the waiting bid of the 23rd, and took Ranger out of Sync.
3. **PASS.** Hunter: clock 9, "New to you" 9 (Tue 1, Wed 7, Thu 1), and every head and every group's "· n" equal to the lines under it, by Item and by Who, on "Week" and each day; Tue, Wed and Thu dotted. The Wed heading's "1 pending" equals the one line of "To go out", "Ranger · Sync · taken out". `s6-027-3-hunter-week`, `s6-028` to `s6-041`.
   After "Mark all as seen" the dots and the clock's number go, "All changes" keeps its 9 lines, "1 pending" and its line stay. `s6-043-3-seen-b`, `s6-044` to `s6-058`.

## Leads (seen in passing, not judged)

- **A day whose only change was undone has no way in for a member.** After Ranger deleted his bid and pressed Undo, Tuesday lost its "1 change", though the list holds two lines for it; he reached them only through Wednesday's count. With no other day counted he cannot open "Changes" at all. `s1d-078-4b-undo-count-a`, `s1d-081-4b-undo-chg-Tue`, `s1xd-018-undo2-no-count`. For an admin that Tuesday read "New to you 2" with no dot on its button (`s1d-088-5a-changed-chg-Wed`). The same counting as W3-2 point 3.
- **Tapping "Ranger · Sync · taken out" rings Hunter.** The row is right; a reader may take it that the line is about Hunter. `s4ad-015-1-out-tap-Wed-b`.
- After the part refusal, the "Selected days" window shows the same line twice, "LL (AM) · Placed Saber … · Refused Saber …", with no day to tell them apart. `s2a-023-1-refuse-b`.

## Not checked

- Fit, wrapping and exact looks: NOT DONE, as ordered.
- Saved after a reload: shown only for W3-1 step 1. In the other rows the changes were read again after signing out and in, where the row has a second reader; no "saved" is claimed for the rest.
- W3-4 steps 2, 4 and 5 were walked on D only. No finger drag was used.
- The ready helpers were not used: a small helper of my own drove the same presses. A control outside the window was scrolled to first; `steps.txt` says so each time ("out of sight, scrolled to").
- No error was raised by the page in any run.

END: 6 of 6
