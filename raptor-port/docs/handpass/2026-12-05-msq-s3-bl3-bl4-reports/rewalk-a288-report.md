# Re-walk of BL3 / BL4 after the code reads' fixes — walker's report (chat A288, 5 Dec 26)

Brief: `raptor-port/docs/superpowers/briefs/2026-12-05-msq-s3-bl3-bl4-rewalk-brief.md`. Walker: a fresh Opus that wrote none of
the fixes. `raptor-port/docs/walk-scripts.md` read whole before any script.

**Builds.** Fixed: `D:/wt/a288-dist-1331cc2ef`. As it was: `D:/wt/a283-dist-2002a7f94`. Both served INSIDE the test browser
(drawcheck `serveDist`, `index.html` as the fallback) at `http://localhost:4788` — no port held; 4788 checked free first
(netstat), 4173 never touched. Which build answered is proved by behaviour: every "as it was" read below differs from the
fixed build's exactly where the fix is (R1, R2 letters, R3, R4a). (The fix `eca8e1554` is NOT in the a283 build — `git
merge-base --is-ancestor` said so — so the a283 build is also the "before" of R1.)

**World** (`a288-r-world.mjs`, desktop, page clock 13 Jul 2026 07:30 +08:00 RUNNING, all through the app's own doors):
Saber made squadron 150 by "+ New squadron" (the form offered only "Hunter · 142" and "Kestrel · 149" as first admin —
Kestrel taken); Hunter Plan of 149 and View of 150 (Saved, read back on his row); Hunter's Scheduler tick on 142's Quals
(read back on); Kestrel filed a Training for Osprey on Fri 17 Jul (a weekday: not asked), then made Fri 17 Jul a public
holiday ("Walk Day") through the Inputs gear → Days → Holidays → + Add; the OIL list opened by itself ("Walk Day is now a
public holiday. 1 to answer … Osprey Training By Kestrel") and was left by **Later** — the unanswered OIL question on a
149 non-working day. Osprey already has a sign-in in the demo (`us9`), so none was given. Saved to the scratchpad
`r/world.json` and laid into every lot's fresh profile (layWorld), the clock set again to 13 Jul 07:30 running — except the
drawing check (R2), which ran on the real date as A283's method did.

Every lot: desktop Chromium 1536x864, phone WebKit 402x874 @3x with touch; console errors, page errors and 4xx counted —
**0 in every lot**. A picture right after every press (`NN-name-0.png`) and one settled (`NN-name.png`); close-ups of
each thing judged. Every picture cited below was opened.

Pictures: `raptor-port/docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/r/<lot>/` (written `…/r/` below).
Scripts: `raptor-port/scripts/handpass/a288/` (`a288-r-lib.mjs` — a copy of A283's `a283-c-lib.mjs`, default build and
port changed, the clock default added; `a288-r-world.mjs`, `a288-r-badge.mjs`, `a288-r-badge-zoom.py`, `a288-r-draw.mjs`,
`a288-r-draw-compare.py` (A283's compare, folder and three pairs changed), `a288-r-draw-zoom.py`, `a288-r-oil.mjs`,
`a288-r-help.mjs`, `a288-r-plain.mjs`). A283's scripts not edited. Nothing committed or pushed; no app file changed.

## The table

| Item | Verdict | What the screen said | Deciding pictures (under `…/r/`) |
|---|---|---|---|
| **R1** Hunter on 150: "HUNTER · VIEW ONLY" never looks pressable | **PASS** | A `<span>`; cursor `default` at rest and under the mouse, and `default` on whatever the browser finds under the point; fill transparent, edge 1px of a colour with no opacity, no shadow — the same at rest and under the mouse. As it was (a283): cursor `pointer`, and a grey edge `rgb(57,66,77)` appeared under the mouse. | `r1-r2/01-R1-hunter-150-rest.png`, `r1-r2/02-R1-hunter-150-hover.png`; side by side, 4x: `r1-r2/R1-badge-rest-hover-zoom.png` (row 1: before shows the edge on hover, this build none); before: `r1-r2-before/02-R1-hunter-150-hover.png` |
| R1 Hunter on 150: a click and a double-click change nothing | **PASS** | Words "Hunter · View only" all three times; page View-only Sched, 150, no window, the pages offered `viewsched, help` before and after | `r1-r2/03-…click-0.png`, `04-…click.png`, `05-…dblclick-0.png`, `06-…dblclick.png` |
| R1 Ranger's own "RANGER · MEMBER" (142) the same | **PASS** | A `<span>`; cursor `default` at rest and under the mouse; its resting fill and grey edge (kept by `eca8e1554`) unchanged under the mouse; click and double-click change nothing. As it was: `pointer`, and its edge brightened to `rgb(57,66,77)` under the mouse | `r1-r2/11-R1-ranger-142-rest.png`, `12-…hover.png`, `13`–`16` (click / double-click); zoom sheet row 2 |
| R1 Hunter on 149 and on 142: "HUNTER · ADMIN" a button with the pointing hand | **PASS** | `<button>`, cursor `pointer` at rest and under the mouse; its edge goes from cyan to grey under the mouse (which also proves the hover read sees a change) | `r1-r2/07`/`08` (149), `09`/`10` (142); zoom sheet row 3 |
| **R2** one set of letters: "Hunter · View only" (150), "Ranger · Member" (142), "Hunter · Admin" (142 and 149) | **PASS** | All four: `"Inter Tight", sans-serif`, 12px, 600, spacing 0.72px, upper case. As it was: the two spans `"Inter Tight", system-ui, sans-serif`, the buttons `"Inter Tight", sans-serif` | `r1-r2/results.json` (R2 row); before: `r1-r2-before/results.json` |
| R2 drawing check `e8-d-badge-r` (Hunter on 150), A283 walker C's method | **PASS** (width) — 4 differences listed | The cut is now **474 x 74 CSS px, the drawing's own width** (A283's run: 466, 8px narrow); badge 166px wide. 290 pixels differ (0.21%), in 4 regions, each over 2px and each ONE letter: the "S" of "Sync" (8x9 at x14), the "o" of "Logout" (7x7 at x240), the "R" (9x9 at x352) and the "N" (8x9 at x422) of the badge. Enlarged 8x they are the same letter at the same place and size; only the coloured fringe pixels at the letters' edges differ (largest 55–129 colour levels on edge pixels). Two of the four are in "Sync" and "Logout", which no fix touched — so the drawing's letters and the build's are drawn alike; the fringe is the type renderer's, not a change of design | `r1-r2`-independent: `draw/e8-d-badge-r-side.png` (drawing / build / difference), `draw/e8-d-badge-r-regions-zoom.png`, `draw/compare.json` |
| R2 drawing check `e8b-d-badge-149` | **PASS** | 0 pixels differ (564 x 74, identical) | `draw/e8b-d-badge-149-side.png` |
| R2 the phone's ☰ Account line on 150 | **PASS** | "Signed in as Hunter · View only"; the squadron line "150 · View only"; only Logout, no switch; pages View-only Sched and Help. Drawing check `e8-p-menu-r`: 0 pixels differ | `r1-r2/19-R2m-hunter-150-menu-acct.png`; `draw/e8-p-menu-r-side.png` |
| **R3** desktop, Hunter on 149's Edit Schedule, Fri 17 Jul (the holiday): PLANNED BY → "Hunter · 142" | **PASS** | The OIL list opened; its held box "PLANNED BY ✦ Hunter · 142", dotted edge, "waiting for your answer"; foot "Later: Hunter · 142 signs, and the next sign-off asks again"; the box behind still "— name —" | `r3/01-R3d-plan-pick-0.png`, `02-…pick.png`, `03-R3d-plan-list.png`, `04-R3d-plan-held.png` |
| R3 desktop: Later → the closed box | **PASS** | List closed; PLANNED BY reads "Hunter · 142" (lit) | `r3/05`/`06-R3d-plan-later`, `07-R3d-plan-closed.png` |
| R3 desktop: CUR CK → "Kestrel" (a 149 man) | **PASS** | The list asked again; held box "CUR CK Kestrel"; foot "Later: Kestrel signs, and the next sign-off asks again"; Later → CUR CK "Kestrel", PLANNED BY still "Hunter · 142" | `r3/10-R3d-cur-list.png`, `11-R3d-cur-held.png`, `13-R3d-cur-later.png` |
| R3 the phone (Kestrel), the same two picks | **PASS** | Same words as the desktop, held box "PLANNED BY ✦ Hunter · 142", foot "Later: Hunter · 142 signs, and the next sign-off asks again"; then "Kestrel" plain; both Later → the boxes read the names | `r3/14-R3p-plan-pick-0.png`, `15-R3p-plan-pick.png`, `16`/`17` (list, held), `20-R3p-plan-closed.png`, `23-R3p-cur-list.png`, `26-R3p-cur-later.png` |
| R3 the Scheduler Board (Kestrel, opened from Friday's date) | **PASS** | Same held box and foot on the board; Later → "Hunter · 142"; then "Kestrel" plain; ✓ Done closed the board | `r3/28-R3b-board-open.png`, `31-R3b-plan-list.png`, `32-R3b-plan-held.png`, `38-R3b-cur-list.png`, `42-R3b-board-done.png` |
| R3 as it was (a283 build), once for the sheet | **RECORD** | Choosing "Hunter · 142" (offered there too): held box "PLANNED BY ✦ **Hunter**", foot "Later: **Hunter** signs, and the next sign-off asks again"; after Later the closed box already read "Hunter · 142" | `r3-before/03-R3o-plan-list.png`, `04-R3o-plan-held.png`, `06-R3o-plan-later.png` |
| **R4a** Saber (master admin) sends a report from Help | **PASS** | His bell was dark before (nothing to clear). Help from the bar; a category and words, Send: "Report sent — thank you"; listed under "Bug reports" ("1 report, newest first", 142, not NEW); the bell **not lit** straight after and 1.2s later | `r4/02-R4a-saber-send-0.png`, `03-…send.png`, `04-R4a-saber-bar-after.png`, `05-R4a-saber-bell-after.png`, `06-R4a-saber-bug-reports.png` |
| R4a as it was (a283) | **RECORD** | The same steps: listed, and the bell **lit** (red dot) | `r4-before/04-R4a-saber-bar-after.png`, `05-R4a-saber-bell-after.png` |
| **R4b** Osprey sends one, Logout; Saber signs in | **PASS** | Osprey: "Report sent — thank you", under "Your reports", no "Bug reports" list; Logout. Saber: bell lit; a press of it → note "1 new bug report", Help opened, Osprey's report (149) marked **NEW**, Saber's own (R4a) not NEW; the bell dark | `r4/11-R4b-osprey-send.png`, `12-R4b-osprey-your-reports.png`, `19-R4b-saber-bar-lit.png`, `20-R4b-saber-bell-lit.png`, `21`/`22-R4b-saber-bell-press`, `23-R4b-saber-help-new.png`, `24-R4b-saber-bar-dark.png` |
| **R4c** a report arriving while Saber's Help is open (two pages, one profile) | **NOT WALKED** | Page 2 opened on the sign-in card (each tab signs in for itself); Osprey filed on page 2 ("Report sent"). Page 1 (Saber on Help), read at 0.5, 1.5, 3 and 6 s and after bringing it to the front, without a reload: still 2 reports, no R4c line, bell dark — the app reads the stored records only when a page opens (walk-scripts.md §3). Held by the unit test `src/ui/msq-s3-reports.test.tsx`, "a report arriving while Help is open is his look at once…" (line 211, name checked). After a reload page 1's bell was lit (the report page 1 never showed) — consistent | `r4/27-R4c-p2-after-send.png`, `28-R4c-p1-saber-help-no-reload.png`, `29-R4c-p1-saber-bar.png`, `30-R4c-p1-after-reload.png` |
| **R4d** Kestrel (149's admin, not a master admin) | **PASS** | His bell made dark first (one press opened his list of 3 lines — the Walk Day OIL line, two access lines — "Mark all read"). After Osprey's report: bell not lit; his list holds no report line; Help shows "Report a problem" only — no "Bug reports", no "Your reports" (he sent none) | `r4/14-R4d-kestrel-bar-after-osprey.png`, `17-R4d-kestrel-bell-list.png`, `18-R4d-kestrel-help.png` |
| **R5** Help start to finish, desktop (Ranger) | **PASS** | Opened from the bar's Help; empty Send refused "Describe the problem first — a sentence is plenty", nothing filed; Send → "Report sent — thank you", box emptied, under "Your reports" with its category; no Undo step; after a reload and signing in again still there; Logout → sign-in card, no report drawn | `r5/01`–`11` |
| R5 Help start to finish, phone (Ranger) | **PASS** | ☰ opens, closes by Escape, by a tap on its shade, by the Help link (which opens Help); the same refusal words, Send, "Your reports", reload + sign in, Logout from the ☰ | `r5/12`–`27` (refusal `21-P1p-send-empty.png`, sent `24-P1p-your-reports.png`) |
| R5 sign-off boxes on 149 with Hunter (Mon 13 Jul, desktop) | **PASS** | Hunter on 149: CUR CK Kestrel, SKED CK Kestrel, PLANNED BY "Hunter · 142", APPROVED BY Kestrel — each box shows the name chosen, no OIL list (a working day). Publish day → "Monday published and approved". The Signed line "SIGNED ✓ORIG CUR CK Kestrel SKED CK Kestrel PLANNED Hunter · 142 APPROVED Kestrel" on Edit Schedule, on View-only Sched (the same words), and on the Scheduler Board (opened from Monday's date; ✓ Done closed it) | `r5/28`–`36` (picks), `37`/`38` (publish), `40-P3d-edit-signed-line-crop.png`, `41-P3d-view-signed-line.png`, `42-…crop.png`, `44-P3d-board-open.png`, `45-P3d-board-signed-line.png`, `46`/`47` (Done) |
| R5 the same day on the phone, View-only Sched (Osprey, 149's member) | **PASS** | "SIGNED ✓ORIG Kestrel Kestrel Hunter · 142 Kestrel" (names only on a phone) under Monday Jul 13 | `r5/48-P3p-osprey-view-signed-line.png`, `49-…crop.png` |

## Leads off-script (to check — none is a finding)

1. **The phone's OIL-list foot breaks "sign-off" at its hyphen.** With the longer held name, the foot on the 402-wide
   phone reads "Later: Hunter · 142 signs, and the next sign-" / "off asks again" (`r3/15-R3p-plan-pick.png`); with
   "Kestrel" the break falls after "sign-off" (`r3/23-R3p-cur-list.png`). A look matter, seen only in WebKit at 402 wide;
   not checked on his iPhone or against a drawing.
2. **The sign-off box's own list reorders once a name is signed**: PLANNED BY offered "Kestrel, Hunter · 142, Saber ·
   142" before and "Hunter · 142, Kestrel, Saber · 142" after Hunter was signed (the signed name first). Seen on both
   builds (R3 logs); likely by design — not read against a ruling.
3. **Help's sentence "The schedulers see every report."** stands on Kestrel's Help (a scheduler who sees none) and on the
   members'. Already his open question (V, card 112, per the fix's commit) — named only because R4d pictures it
   (`r4/18-R4d-kestrel-help.png`).
4. After the bell press in R4b the passing note "1 new bug report" is still up while the bell is already dark
   (`r4/23-R4b-saber-help-new.png`) — the note names what was waiting; as built, recorded only.
5. A read note, the script's: on View-only Sched the Signed-line read found two drawn `.signedln` elements with the same
   words; the picture shows one under Monday (`r5/41`) — probably the app's hidden copy; not followed up.

## The script's own mistakes (kept apart, not findings)

- `a288-r-badge.mjs` v1 failed two R1 checks on correct screens: it asserted the view-only badge's edge as "0px or none"
  (the edge is 1px of a colour with no opacity — no edge seen), and it asserted that a member's label has no fill at all
  (`eca8e1554` keeps its resting fill and edge; the brief asks only that nothing appears under the mouse). The asserts
  were corrected to read the edge's colour and to compare the hover look with the resting look (v2); the reads were then
  calibrated on the build before the fix (`r1-r2-before`: 3 FAILs exactly where the fix is — pointer, hover edge,
  letters). Attempt 1 is kept apart: `…/r/r1-r2-attempt1-script-assert/` (never cited above).

## The lots, their logs and error counts

| Lot | Script (run from `raptor-port/`) | Build | Result | Errors |
|---|---|---|---|---|
| `world` | `node scripts/handpass/a288/a288-r-world.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/r` | a288 | 6 PASS, 2 RECORD | 0 |
| `r3` | `… a288-r-oil.mjs --out …/r` | a288 | 14 PASS | 0 |
| `r3-before` | `… a288-r-oil.mjs --out …/r --dist D:/wt/a283-dist-2002a7f94` | a283 | 2 RECORD, 1 PASS (errors) | 0 |
| `r1-r2-attempt1-script-assert` | `… a288-r-badge.mjs` v1 | a288 | 7 PASS, 2 FAIL (the script's) | 0 |
| `r1-r2` (final) | `… a288-r-badge.mjs --out …/r` (v3) | a288 | 9 PASS | 0 |
| `r1-r2-before` | `… a288-r-badge.mjs --out …/r --dist D:/wt/a283-dist-2002a7f94` | a283 | 6 PASS, 3 FAIL (calibration: the "before") | 0 |
| `draw` | `… a288-r-draw.mjs --out …/r`, then `python scripts/handpass/a288/a288-r-draw-compare.py`, `python scripts/handpass/a288/a288-r-draw-zoom.py` | a288 | e8-d-badge-r 474x74 = drawing, 4 one-letter fringe regions; e8b and e8-p-menu-r 0 pixels | 0 |
| `r4` | `… a288-r-help.mjs --out …/r` | a288 | 5 PASS, 3 RECORD, 1 NOT WALKED (R4c) | 0 |
| `r4-before` | `… a288-r-help.mjs --out …/r --dist D:/wt/a283-dist-2002a7f94` | a283 | 1 RECORD (bell lit), 1 PASS (errors) | 0 |
| `r5` | `… a288-r-plain.mjs --out …/r` | a288 | 16 PASS | 0 |

Each lot's `run-log.txt` and `results.json` sit in its folder; the raw console output of each run is in the scratchpad
`C:/Users/User/AppData/Local/Temp/claude/s/551298434042/scratchpad/r/*-run.txt`. Every browser was closed by its script;
no server was started (in-browser serving); no stray browser of this session remains (the WebKit processes still listed
on the PC all date from 23 Nov – 4 Dec).

A suggested `Walk:` line for the host's sheet: Walk: re-walk of R1–R5, desktop Chromium 1536 + phone WebKit 402, 10 lots,
0 errors; R1 R2 R3 R4a/b/d R5 PASS, R4c NOT WALKED (two tabs do not share live records — unit test holds it); pictures
`raptor-port/docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/r/`.
