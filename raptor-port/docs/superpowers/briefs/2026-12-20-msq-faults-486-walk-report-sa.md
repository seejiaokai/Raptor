<!-- Chat 488: a Sonnet walker's report, part S1 to S8, J3, 20 Dec 26, as handed back; its pictures and scripts in D:/raptor-work/488/w/sa/ -->

# Walker `sa` report: S1 to S8, with J3 inside S7 and S8

**Build:** bundle `index-CgVoaMxr.js` at http://localhost:4600/. I changed no project file and committed nothing. I started no server and no helpers. Every script ended with closeAll, closeFinger and finishWalk, and nothing of mine is still running. I printed `s.errs` at the end of every lane and it was empty each time (no page error, failed request or console error).

All my files are in `D:/raptor-work/488/w/sa/`. Run any script with `bash run.sh <script> <run-name>`, for example `bash run.sh s8x1 s8x1`. The wrapper sets the brief's env. Pictures go to `D:/raptor-work/488/w/sa/<run>/` and the text output to `<run>.txt`. Some scripts take extra env variables, given below.

## Overall: S1–S8 all PASS, no FAIL
J3 passes in all three parts. I found no fault in the build. The notes in section 4 are leads and records only.

## 1. Roll-call rows of my part
Each row gives: shows / works / what was painted, then the step and the picture.

| Row | Place | Shows | Works | Painted (picture, all opened) |
|---|---|---|---|---|
| 8, 9 | Sign-off boxes (S1), Edit Schedule and Board | CUR CK offers Lark, Wren, Swift and Gull on Fri 17 only. The three scheduler boxes offer the ticked Lark, and not unticked Wren or Swift. Thu 16 offers none of the newcomers. | Signing Lark in all four Friday boxes held. Lark could not be chosen on Thursday (no such option). | `s1a/page-fri-signed.png`, `s1a/board-fri.png` |
| 1 | Crew list, nothing picked (S2) | Heads ("N free") equal the plain pucks. Thu has no newcomers. Fri has Lark and Wren, Swift struck, Gull under Personnel. | Page and Board agree on Thu, Fri and Sat. | `s2b/S2-page-fri.png`, `s2b/S2-board-thu.png` |
| 2, 3 | Crew list with a seat picked (S3) | Same lists in every seat kind, on page and Board. | Pressing Lark's puck planted him in front, rear, programme, sim, duty and ground seats. | `s3d/S3-thu-page-3_2_0_0_p.png` |
| 4 | Available crew (S4) | Thu unchanged through all three world states. Fri 40 → 41 → 40, Sat 45 → 46 → 45. | Dragging Lark from Friday's panel into a sim seat worked. | `s4d/drag-board-after.png` |
| 6 | Free all day (S5) | Same figure for Saber (Edit Schedule and View-only), Ranger and Lark himself. | Not a count a person can edit. | `s5a/S5 +LARK-fri-4.png`, `s5a/S5 BASE-fri-4.png` and others in `s5a/`, `s5b/` |
| 15 | Postings ahead (S7) | The Friday window and the changes chip list all three postings. | Each posting works, undoes and moves. | `s7a2/S7 POSTED-Fri17.png`, `x26/changes-open.png` (opened) |
| 14, 15 | Posting waiting (S8) | The sheet warns "Kestrel is 149's last admin. The posting waits until 149 has another admin." Kestrel is struck from Friday. | Osprey made admin → the posting finishes. | `s8x1/kestrel-sheet.png`, `s8x_w8xb/S8xw8xbSat-kestrel-signin.png`, `x21/dayhead.png` |

## 2. Each step's verdict

**S1 PASS** (`s1.mjs`, run `s1a`).
- **Thu 16:** CUR CK offers 61 names with none of Lark, Wren, Swift or Gull. The three scheduler boxes offer 18 names.
- **Fri 17:** CUR CK offers 65 names including Lark, Wren, Swift and Gull. The three scheduler boxes offer 19 names. Lark is in them and Saber and Hunter are there; Wren and Swift are not, because neither is ticked.
- **Signing Lark:** holding in all four Friday boxes read "shown Lark". Thursday's CUR CK has no Lark option.

**S2 PASS** (`s2.mjs`, run `s2b`).
- **Thu:** Pilots 14 free, WSOs 7, SANS Avail 0 free, Personnel 3. None of Lark, Wren, Swift or Gull.
- **Fri:** Pilots 25 (Lark, Wren in), WSOs 17, SANS Avail 0 free with Swift struck "SANS — no availability filed for today", Personnel 4 (Gull).
- **Sat and Mon 20:** Sat has Lark, Wren, Swift and Gull. Mon 20 adds Finch.
- **Check:** every "N free" head equals the pucks that are neither struck nor busy.

**S3 PASS** (`s3.mjs`; MODE=read run `s3d`, MODE=plant runs `s3p_*`).
- **Thursday:** every kind of picked seat shows none of the four newcomers, with heads matching the free pucks (mismatch count 0).
- **Friday:** Lark and Wren are offered, and Swift is struck with the SANS words. Gull is struck "ground crew — rear seat only" on a front seat and plain on a rear seat.
- **Planting Lark** by pressing his puck worked, with toast "Lark planned" (or "Lark — OCU with no IP: this line (no times yet)" on flying seats).

**S4 PASS** (`s4.mjs`, `s4b.mjs`; runs `s4a`, `s4d`). Values are in the table above. Thu is a constant 21 all-day, 30 and 24 can fly. Page and Board agree.

**S5 PASS** (`s5.mjs` PART=A `s5a`, PART=B `s5b`).
- **Fresh world:** Thu 29 (never changes), Fri 50 → 51 (+Lark) → 51 (+Gull, ground crew not counted) → 50 (Vandal out), Sat 56 → 57 → 57 → 56.
- **On the Lark world:** Thu 29, Fri 53, Sat 59, identical for Saber, Ranger and Lark.
- **Hunter and Saber viewing 150:** Thu 2, Fri 3, Sat 3.

**S6 PASS** (`s6.mjs`, `s6b.mjs`, `s6c.mjs`).
- **142:** Thu 60, Fri 64 (Lark, Wren, Swift, Gull), Mon Jul 6 61, Mon Sep 14 65 (with Finch).
- **149:** Thu 10, Fri 11 (Piper), Jul 6 10, Sep 14 11.
- **150:** Thu 2, Fri 3 (Teal), Jul 6 0, Sep 14 3. Mako and Ruff joined "today" through the default post-in, which is correct.
- **Cold start:** the first read equals the read 2.5 s later, with no one missing. The Users counts agree.

**S7 PASS** (`s7a`–`s7d`; Vandal Overseas, Trident Delete, Sidewinder SANS, all dated Fri 17).
- **Thursday:** nothing changes.
- **Fri, Sat and Mon 20:**
  - Vandal and Trident are gone from the crew lists, CUR CK, Available crew and Free all day (Fri 53 → 51, Sat 59 → 57, Mon 39 → 37).
  - Sidewinder moves under SANS Avail, struck "SANS from Fri 17 Jul: no availability filed". He is still offered in CUR CK and SKED CK, and out of Available crew (all-day 42 → 39).
- **"Undo post out" on Vandal:** he is back everywhere (Pilots 23, avail 40, free 52).
- **Dates moved:**
  - Vandal moved earlier to Thu 16: absent from Thu.
  - Trident moved later to Mon 20: present Fri and Sat, absent Mon.
  - Sidewinder moved later to Sat 18: ordinary Thu and Fri, SANS from Sat.
- **Board:** Thu, Fri and Sat agree with the page.

**S8 PASS** (`s8x1.mjs` → `s8x1`, `s8x2.mjs` → `s8x2` and the Saturday-clock runs `s8x_w8xa` and `s8x_w8xb`; Kestrel `kes9` is the only admin of 149).
- **Base (before the posting):**
  - Fri: crew Kestrel busy, Osprey free. Pilots 2 free, WSOs 2 free. Available crew "4 can fly / all day 4".
  - Sat and Mon 20: Kestrel in everything. Available crew all-day 10.
- **The posting sheet** warns "Kestrel is 149's last admin. The posting waits until 149 has another admin." (picture `s8x1/kestrel-sheet.png`).
- **Waiting posting, Thu 16:** unchanged, Kestrel offered everywhere.
- **Waiting posting, Fri 17, Sat 18 and Mon 20:**
  - Kestrel is absent from the crew list, from CUR CK and SKED CK, and from Available crew.
  - Sat all-day goes 10 → 9, and Mon 20 goes 10 → 9.
  - Leave War day window "Available P": Fri 5 → 4, Sat 5 → 4, Mon 5 → 4. Thu stays 5, and Available W is unchanged.
  - The "Away" list is unchanged (only Heron on Fri).
- **Sign-in and Quals while waiting:** Kestrel signs in (page view-sched, badge "Kestrel · Admin"), his Quals row is kept, and Edit Schedule opens. The Users row reads "posting out 17 Jul · Overseas Sqn".
- **Osprey made admin** (Admin → Users, role Admin, Save → "Saved"):
  - On the Wed clock the posting is not yet due. The row still reads "posting out 17 Jul" and the lists did not change again.
  - At the Sat 18 clock the posting finished by itself. Kestrel moves to "Archived · 1" and signing in shows "Your access is suspended" (`s8x_w8xb/S8xw8xbSat-kestrel-signin.png`, opened).
  - His Quals row is gone from the active list at that point. The lists are identical to the waiting reading, so they do not change a second time.
- **Without an admin** (the same world at the Sat clock, no Osprey admin): Kestrel stays in the app. Users reads "Kestrel is 149's last admin. The posting waits…", he still signs in and keeps his Quals row, and the crew lists still leave him out. That is D4280, the wait as it was.

**J3 PASS, all three parts** (`j3a.mjs` → `j3a`, `j3b.mjs` → `j3b`, `j3c.mjs` → `j3c`, `j3d.mjs` → `j3d_*`; Merlin `mer9`, not an admin, and Kestrel the last admin, both with a Delete posting dated Fri 17, today Wed 15; the "has run" and "waits" cases ran with the page clock set to Sat 18 09:00).
- **A Delete still ahead refuses no leave.**
  - Merlin and Kestrel were given approved leave Mon 20–Tue 21, after the Delete date, with the Delete still ahead. Both were written with no refusal.
  - Merlin also got Thu 16, before the date.
  - Evidence is in `j3a.txt`, plus `j3a/kestrel-ahead-after.png` (opened). Kestrel and Merlin show "LL" on 20–21 after "PO".
- **One that has run refuses leave.** On the Sat clock Merlin's leave is "2 days kept pending — He posted out on 17 Jul: refuse or delete it." (`j3b/merlin-ran-after.png`, opened).
- **A last admin whose Delete waits past its date can still have leave approved.** On the Sat clock Kestrel's Tue 21–22 reads "1 written. 1 skipped: already holding leave". After Osprey became admin, his 23–24 leave was also written (`j3c.txt`).
- **Crew lists still leave each man out from his first away day.** With the Wed clock (the Sat clock gives the same):
  - Thu 16: Merlin is struck "local leave (LL)", Kestrel offered.
  - Fri 17, Sat 18 and Mon 20: both are absent from the crew list, CUR CK, SKED CK and Available crew.
  - Script cause of an earlier odd reading: before I forced the Wed clock (`L.WED`), a run showed Merlin absent on Thu. That was the script's clock, not the app.

## 3. FAILs
None.

## 4. Notes, leads and what I did not walk

**Notes and leads (not FAILs).**
- **Lead:** on the Edit Schedule week page, "+ add" on an occupied duty row or ground row arms nothing (`window.ARM` is null; a real click and `element.click()` both fail). The Board arms them fine. I did not compare with `main`.
- **Lead:** after Vandal's post-out the Friday day window title shows "1 change" on a Draft day (not investigated).
- **Pre-existing record:** Free all day counts a SANS man with no availability filed as free, while Available crew leaves him out.
- **Wording (lesson 33):** on Mon 14 Sep Swift's struck reason still reads "SANS — no availability filed for today", which is wrong for a day that is not today.
- **Wording:** the "PILOTS · 25 FREE" and "WSOS · 17 FREE" headings both wrap to two lines on the page crew panel.
- **Record:** after "Undo post out" no note is shown and the sheet just closes. Moving a Delete date raised no re-confirm.
- **Record:** a Merlin Delete does not appear on the Leave War "Away" list (only Heron is listed on Fri), while Available P counts him out.

**What I did not walk, and why.**
- **The "Who's available" window itself.** I planted the ALL AVAIL chip on the Board (`x22c/allavail-window.png`, opened). It read 5 on Friday with Kestrel out, which matches 3 pilots + 2 WSOs free. A second click did not open a window, so I did not read its words. I read the Available crew panel and the Leave War day window counts instead.
- **Midnight roll-over (R3's).** I made the Delete "run" by setting the page clock to Sat 18 09:00 on a saved world, not by letting a midnight pass. Real roll-over is for R3 and was not walked.
- **S8 "Delete has run" for a last admin.** I did not walk this on its own. In my first world Kestrel was also an admin of 150, so his Delete waited on 150 too. I rebuilt the S8 world with Hunter as 150's admin and read the Overseas wait there. For a last admin whose Delete has run, only the "waits" reading was walked.
- **Phone view.** I walked at desktop size only.
- **Not all S7 pictures were opened.** Not every `s7a2/` and `s7c/` picture was opened. The figures came from the page's own elements and the posted-Friday picture was opened.
- **Roll-call rows outside my steps** were not touched.

**Saved worlds** (for a re-run, in `sa/worlds/`): `w10` base, `w5`, `w7a` to `w7c`, `w8a`, `w8c`, `w8xa`, `w8xb`, `w9a` to `w9c`.
