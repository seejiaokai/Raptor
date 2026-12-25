# Walk W2b: the one-day window over several days, and the roads that do replace a refused bid

- Commit: `09f3fee3a8f98ff4c588b48f63e7c80f2f5a912a`, checked before the build.
- Bundle: `assets/index-CXLurc9K.js`, `assets/index-C18fKb5H.css`.
- The app's date: Wed 15 Jul 2026 09:00, UTC+08:00 (`Etc/GMT-8`), left running. The Leave War marks Wed 15 Jul as today.
- Browsers: D = installed Chrome 159.0.8154.112 at 1536 × 864. P = WebKit 26.5 at 402 × 874, touch, scale 3.
- `thinking=high`
- Start 04:01 UTC, end 04:21 UTC, 25 Dec 2026.
- Every world is a new browser context on real storage. Ranger's 20 to 24 Jul were empty in each one, so he is the man throughout.
- Pictures are named `<row>-<number>-<what>.png`; `…-now` is the one taken straight after the press. Every press and every word read is in `steps.txt`.

| Row | Size | Result |
|---|---|---|
| W2b-1 | D and P | PASS |
| W2b-2 | D, worlds A and B | PASS |
| W2b-3 | D | PASS |
| W2b-4 | D, (a) to (e) | PASS, with one RECORD for (b) and (c) |

No row of this order was marked THE LISTS DIFFER.

## W2b-1: PASS on D and P

World: the pair on Fri 24 Jul, Bank stretched to 21–24 Jul still 10:00–11:00, then Dentist refused (`W2b1-D-07-world`, `W2b1-P-06-world`). +LVE 10.5.

1. Wed 22 opens a window titled "Ranger 21–24 Jul" with "All 4 days" picked (`W2b1-D-09-s1-tap22`, `W2b1-P-08-s1-tap22`).
2. "Refuse" says: "Nothing was decided. Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." The window stays, "Approved" stays lit, all four days and +LVE are unchanged, and Undo and Redo offer what they offered before. A second press says the same (`W2b1-D-11-s2-refuse-all4`, `W2b1-D-13-s2-refuse-again`, `W2b1-D-14-s2-day24`; `W2b1-P-10-s2-refuse-all4`).
3. The lit "Approved" says: "Nothing was decided. Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can go back to pending." Nothing changed (`W2b1-D-16-s3-lit-approved`, `W2b1-P-15-s3-lit-approved`).
4. With "Wed 22" picked the title becomes "Wed 22 Jul" and "Refuse" closes the window. Wed alone is refused, with the remark "Bank" kept (and the file, on D); Tue, Thu and Fri stay approved. +LVE goes from 10.5 to 11 (`W2b1-D-18-s4-pick-wed`, `W2b1-D-21` to `W2b1-D-24`; `W2b1-P-20` to `W2b1-P-23`).
5. "Changes" has one line for it, on Wed: "LL (10:00–11:00) approval taken back — refused · 22 Jul". It is on Week and Wed, by Item and by Who, and not on Tue, Thu or Fri (`W2b1-D-25` to `W2b1-D-34`; `W2b1-P-24` to `W2b1-P-27`). Wed's other line is the earlier change of dates made in the set-up. Undo put Wed back to approved, Redo refused it again; each adds its own line under "The day" (`W2b1-D-36-s5-undo`, `W2b1-D-38-s5-redo`, `W2b1-D-39`).
6. Following the words works. "Delete" on the refused one left Bank alone, and the list turned into the leave's own window. "Refuse" from Wed on "All 4 days" then refused all four; +LVE 12.5. The same after a reload (`W2b1-D-46-s6-delete`, `W2b1-D-51-s6-refuse-all4`, `W2b1-D-54-s6-reload-day21`; `W2b1-P-39-s6-delete`, `W2b1-P-44-s6-refuse-all4`, `W2b1-P-47-s6-reload-day21`).

On P the files were left out (the phone engine keeps none), and "Changes" was read on Week and Wed only.

## W2b-2: PASS

**World A.** "Pick a range" 22 to 24, "Refuse" says: "2 not changed: Open his 23 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused. Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused. 1 skipped (no bid, or filed on the Inputs page)." Both days are named, one full stop each. The window stays, nothing changed, no line was added to "Changes", and the same after a reload (`W2b2-A-09-range24`, `W2b2-A-11-refuse`, `W2b2-A-13-refuse-again`, `W2b2-A-17`, `W2b2-A-19` to `W2b2-A-21`).

**World B.** The same press says: "1 decided. 2 not changed: Open his 23 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused. Open his 24 Jul and delete the refused LL (AM). Then the LL 10:00–11:00 can be refused." Errand is refused, the 23rd and 24th are unchanged, "Changes" has one line for Wed. One Undo brought Errand back, Redo refused it again, and it held after a reload (`W2b2-B-11-refuse`, `W2b2-B-14-day22`, `W2b2-B-17`, `W2b2-B-20-undo`, `W2b2-B-22-redo`, `W2b2-B-23-reload-day22`).

## W2b-3: PASS

1. Bank's remark alone ("Bank" to "Bank loan"), then its "till" tick alone: both were saved, and the refused Dentist kept its remark, tick, file and refusal, also after a reload (`W2b3-10-s1-remark-saved`, `W2b3-13-s1-tick-saved`, `W2b3-16-s1-reload`).
2. On 22 Jul the note is there as soon as the window opens, above "Whole day" and before AM is tapped: "Placing leave replaces Ranger's refused LL (AM). Its remarks and Document won't carry over." With AM picked it reads "Placing AM leave replaces …". The new Remarks box is empty; the old words stand apart as "Refused bid's remarks: “Old plan”" (`W2b3-18-s2-open22`, `W2b3-20-s2-am`).
3. After OL only "OL (AM)" is there, approved, with no remark and no file (`W2b3-24-s3-day22`).
4. One Undo brought the refused LL (AM) back with "Old plan" and its one file; Redo put the clean OL (AM) back (`W2b3-32-s4-undone22`, `W2b3-36-s4-redone22`). It held after a reload (`W2b3-39-s5-reload22`).
5. On Wed there is one line for the replaced bid: "LL (AM) 22 Jul: refused bid replaced by new leave". The new leave has its own, "OL (AM) approved on the Leave War · 22 Jul" (`W2b3-26`, `W2b3-28`; after Undo and Redo `W2b3-37`, `W2b3-38`).

## W2b-4: PASS

- **(a) PASS.** Bank to 10:00–12:00 on Inputs: Dentist's refused bid goes. "Changes" on Fri: "LL (AM) 24 Jul: refused bid replaced by new leave", once. One Undo brought it back with "Dentist" and A.pdf, and Bank back to 10:00–11:00; Redo and a reload held (`W2b4-a-07-after-day24`, `W2b4-a-09`, `W2b4-a-14-undone-day24`, `W2b4-a-17-redone-day24`, `W2b4-a-20-reload-day24`).
- **(b) PASS.** The approved one lands approved on Mon 20, "moved from 21 Jul 26". "Changes" on Mon: "LL (AM) 20 Jul: refused bid replaced by new leave", once, beside "LL (AM) moved on the Leave War · 21 Jul → 20 Jul". One Undo brought the old bid back with "Old plan" and its one file (`W2b4-b-10-after-day20`, `W2b4-b-12`, `W2b4-b-17-undone-day20`, `W2b4-b-20-redone-day20`, `W2b4-b-23-reload-day20`).
- **(c) PASS.** The moved refused one lands **waiting** (no lit button, a dashed box), with its own remark and file. The same one line for the replaced bid; one Undo brought the old bid back with both (`W2b4-c-10-after-day20`, `W2b4-c-12`, `W2b4-c-17-undone-day20`, `W2b4-c-23-reload-day20`).
- **(d) PASS.** Ranger's window shows "Refused bid's remarks: “Old plan”", its one file, and the amber note "A new bid replaces Ranger's refused LL (AM). Its remarks and Document won't carry over." before he presses anything. His OL (AM) lands waiting and clean. One Undo of his brought the refused bid back with both. "Changes" on Wed, read by Saber: "LL (AM) 22 Jul: refused bid replaced by new leave", under Ranger's name, once. Ranger reads the same line from the count beside Wednesday, under "All changes" (`W2b4-d-07-ranger-opens`, `W2b4-d-09-ranger-am`, `W2b4-d-12-after-day22`, `W2b4-d-15-undone-day22`, `W2b4-d-23-ranger-all`, `W2b4-d-25`, `W2b4-d-28-reload-day22`).
- **(e) PASS.** Neither save replaced Dentist's refused bid: not the remark alone, not the stretch to 24–26 Jul. "Changes" has no "replaced" line; the same after Undo, Redo and a reload (`W2b4-e-04-after-remark-day24`, `W2b4-e-08-after-stretch-day24`, `W2b4-e-11`, `W2b4-e-20-reload-day24`).

**No replaced bid was told as "deleted" in any of them.**

**RECORD, (b) and (c): does anything on screen say the older refused bid, its remark and its file will go?** No. In move mode the foot reads only "Tap a day to move 1 entry", and the bubble at the pointer only "Move 1 entry". The 20th, which holds the refused bid, gets the same amber outline as the empty 22nd (`W2b4-b-06-move-resting-on-empty-22` beside `W2b4-b-07-move-resting-on-20`; the same in `W2b4-c-06`, `W2b4-c-07`). At and after the press nothing is said either; the old bid is simply gone (`W2b4-b-08-moved-now`, `W2b4-b-09-moved`, `W2b4-c-08-moved-now`, `W2b4-c-09-moved`). The only words are the line in "Changes" afterwards.

## Leads, seen in passing (not findings, not judged)

1. **The same silence on Inputs, row (a).** Neither the input's window before "Save" nor the message after it ("Input updated") says that Dentist's refused bid, its remark and its file go with the change of hours (`W2b4-a-04-typed-1200`, `W2b4-a-06-save`). It is the same open question as the RECORD.
2. **A reason that is not quite true.** World B, "Refuse" pressed a second time on the range: Errand, by then refused, is counted under "1 skipped (no bid, or filed on the Inputs page)" (`W2b2-B-13-refuse-again`). It is close to the known untrue reason over days already refused, in other words.
3. **The one-day window does not say the leave's hours.** Its line reads "LL · Placed Saber …" for the LL 10:00–11:00, while the refusal just under it names it by its hours (`W2b1-D-11-s2-refuse-all4`).

## What was not done, and what went wrong in the scripts

- Fit, wrapping and exact looks: NOT DONE, as the order says.
- A file was judged by its name, or by the count "1" beside a refused bid. It was not opened.
- The first phone run stopped in the set-up, because the script pressed the wrong part of an input's card. It was corrected and run again whole in a fresh world.
- The first run of W2b-3 read "Changes" on the wrong week after a reload, so it was run again whole in a fresh world. (b), (c) and (d) were run a second time for more pictures, with the same results. The pictures and `steps.txt` are of the last run of each.
- Some presses were on a control outside the screen; `steps.txt` says "out of sight, scrolled to" at each. They were Blade's row, one day of Ranger's on the phone, and rows of the Inputs list, in the set-up and at the opening of Bank's row in (a) and (e).

Pictures: 302. Branch: `claude/cloud-walk-593-msqguard-w2b`.

END: 4 of 4
