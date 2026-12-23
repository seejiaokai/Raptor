# Walker C — A283 FULL walk, Groups 4 and 5 (W29–W33), the plain-user round, the drawing check

Build walked: `D:/wt/a283-dist-2002a7f94` (BL3 at 2002a7f94), served inside the test browser; "as it was" runs on
`D:/wt/a282-dist-7897f97c8`. Desktop Chromium 1536x864 @1 (drawing check @2); phone WebKit 402x874 @3 (drawing check's
q3 cuts @2, as the drawings were made). Every lot: 0 console errors, 0 page errors, 0 4xx.
Pictures: `raptor-port/docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/c/<lot>/` (below, paths are relative to that folder).
Scripts: `raptor-port/scripts/handpass/a283/a283-c-*.mjs` / `.py` (my own lib copy `a283-c-lib.mjs`; a283-lib untouched).

## The world (through the app's own doors — `a283-c-world.mjs`, lot `world/`, 5 PASS)
The build's demo has only 142 and 149, and Hunter no access to 149 (probe, lot `probe/`). So Saber (142's master
admin), on the desktop: "+ New squadron" 150 (its first admin from the form's list: "Kestrel · 149" — the list offered
only Hunter and Kestrel, so Kestrel holds Plan of 150; no Mako); Hunter Plan of 149 and View of 150; Ranger View of 149
and 150; Hunter's Scheduler tick on 142's Quals; Kestrel View of 142 (on 149's Users). Each read back on its row before
use. The saved storage is laid into every later profile (drawcheck's `layWorld`).

## Results

Totals over the final runs: badge 43 PASS · 1 FAIL · 8 RECORD; badge2 3 PASS · 1 FAIL · 1 RECORD; bell 11 PASS · 2 RECORD ·
3 NOT WALKED; plain (P1/P2 run + P3 re-run) 19 PASS · 4 RECORD; draw 5 PASS (+ the comparison below).

| Walk item | Scenarios | Verdict | What the screen said | Deciding pictures |
|---|---|---|---|---|
| W29 Hunter desktop 142 / 149 / 150 | F-S35, A-S33 | PASS ×3 | "Hunter · Admin" (button) on 142 and 149; on 150 "Hunter · View only", a SPAN (not a button, not focusable), pages offered View-only Sched + Help only | badge/01-, 02-, 03-W29-ad2-d-*-bar.png |
| W29 Hunter phone, ☰ on each, and back to 142 | F-S35, A-S33 | PASS ×4 | ☰ "Signed in as Hunter · Admin" + "Switch to the member view" on 142 / 149; on 150 "Signed in as Hunter · View only", buttons: Logout only; back on 142 the Admin line and switch return (no word left over) | badge/06-, 09-, 12-, 15-W29-ad2-p-*-menu-acct.png |
| W29 Ranger phone + desktop (142 / 149 / 150, reload) | F-S35, A-S34 | PASS ×8 | 142 "Ranger · Member", 149 and 150 "Ranger · View only", never a switch; after a reload home 142 "Ranger · Member" | badge/18-, 21-, 24-, 30-…-menu-acct.png; 31–34-W29-us-d-*-bar.png |
| W29 Saber desktop | F-S35 | PASS ×3 | "Saber · Admin" (button) on 142, 149, 150 | badge/35–37-W29-ad-d-*-bar.png |
| W29 Kestrel desktop | F-S35 | PASS ×3 | 149 "Kestrel · Admin"; 142 "Kestrel · View only" (span); 150 "Kestrel · Admin" (he is 150's first admin in this world) | badge/38–40-W29-ad9-d-*-bar.png |
| W30 click + double-click on "Hunter · View only" (150) | F-S36, A-S32 | PASS | Words, page, pages offered and windows all unchanged after a click and a double-click | badge/41-, 42-W30-150-badge-click(-0).png, 43-W30-150-badge-dblclick.png |
| **W30 hover on "Hunter · View only" (150)** | F-S36 (EXPECTED "no pointer hand"), A-S32 | **FAIL** | Under the mouse the cursor is the pointer hand (it is the pointer at rest too), and a grey edge appears round the words (edge rgba transparent at rest → rgb(57,66,77) under the mouse) — it looks and acts pressable on hover, against the approved drawing ("no button edge or fill") and D2655 D10's "plain words". Reproduced twice (badge and badge2 lots). The member's own "Ranger · Member" label has the same pointer + hover edge on this build AND on the build before (badge2-before) — so the plain label always had it; the View-only badge inherits it. Lead for the host (not a code review): the stylesheet's `.abtn{cursor:pointer}` and `.abtn:hover{border-color}` stand after `.rolechip`/`.rolechip.viewonly` with equal weight, so they win | badge2/03-hunter-150-viewonly-hover.png (edge shows), badge2/04-hunter-150-viewonly-rest.png; badge2-before/01-ranger-142-member-hover.png |
| W30 Tab key across the bar on 150 | F-S36, A-S32 | PASS | Calibrated: on 142 the same walk stops on "Hunter · Admin"; on 150 it runs 150 TALON → View-only Sched → Help → Sync → bell → Insights → Logout → out to the page, never on the badge. (The first run's Tab walk started after the badge and proved nothing — replaced by badge2's) | badge2/05-tab-walk-142-calibration.png, 06-tab-walk-150.png |
| W30 149 and 142: the badge is a button and switches | F-S36, A-S32 | PASS ×2 | 142: Admin → "Hunter · Member" → Admin with Edit Schedule back. 149: Admin → "Hunter · View only" (still a button) → Admin | badge/47-, 49-, 51-, 53-*.png |
| W30 a press on 150, then 142 | F-S36 disproof | PASS | 142 still "Hunter · Admin" with Edit Schedule | badge/54-W30-142-after-150-press.png |
| W30 Ranger on 149 | A-S34 | PASS | "Ranger · View only", span, a press changes nothing | badge/55-, 56-W30-ranger-149-badge-click*.png |
| W31 member view on 142, then 150 (desktop, phone) | F-S34 | PASS ×2 | On 150: "Hunter · View only", no switch, View-only Sched + Help only | badge/60-W31d-150-after-member-bar.png; 80-W31p-150-after-member-menu-acct.png |
| W31 RECORD "Back to the admin view" on 150 | F-S34 (F12), A-S35 | RECORD | Not offered on 150 in either view: desktop badge a span titled "Signed in as Hunter"; phone ☰ buttons: Logout only | badge/60-, 68-*-bar.png; 80-, 96-*-menu-acct.png |
| W31 back on 142 | F-S34 | PASS ×2 | Back on 142 he is in the member view ("Hunter · Member"), "Back to the admin view" offered (badge title / ☰ button), and it returns "Hunter · Admin" with Edit Schedule | badge/61-, 64-W31d-*.png; 83-, 88-W31p-*-menu-acct.png |
| W31 RECORD member view on 149 (Plan) | A-S35 / the brief's reading | RECORD | Reads "Hunter · View only" but KEEPS the switch: desktop badge stays a button titled "Back to the admin view"; phone ☰ line "Signed in as Hunter · View only" (name not bold) + "Back to the admin view"; pages View-only Sched + Help — as the brief's built reading says | badge/67-W31d-149-member-bar.png; 93-W31p-149-member-menu-acct.png |
| W31 150 from 149's member view, then home | A-S35 | PASS ×4 | 150 View only, no switch, View-only Sched + Help; home 142 reads "Hunter · Member", and the offered control restores "Hunter · Admin" | badge/68-, 72-*.png; 96-, 99-, 104-*-menu-acct.png |
| W32 Plan ended while looking, then given back | F-S37, A-S36 | PASS ×4 | Kestrel (149's own admin) set Hunter's 149 to View ("Saved"); Hunter's window reloaded: 149 "Hunter · View only", span, no switch; same after a fresh sign-in; Saber gave Plan back: "Hunter · Admin", a button, a press switches | badge/105-, 107-, 108-, 109-, 111-, 112-, 114-W32-*.png |
| W32 phone on 150: reload; Logout and sign in | F-S38 | PASS ×2 + RECORD | Before: 150 "Hunter · View only". A reload lands on the sign-in card; signing in opens 142 "Hunter · Admin" (line and number agree). Logout from 150 and sign in: opens 142, "Hunter · Admin". RECORD: the squadron that opens is his home 142 | badge/117-, 120-, 123-W32p-*-menu-acct.png |
| W33 Show three / two / one on — desktop and phone | A-S37, D3327 | PASS ×6 | Three on: every line numbered, 142 orange rgb(242,140,40), 149 gold rgb(212,175,55), 150 the approved blue rgb(59,130,246) (on its Show button — no 150 line could be made, see off-script). Two on: numbers stay, the off button plain grey (rgb(182,192,203) on the panel colour, grey edge). One on: no line wears a number, 142's button the app's light blue rgb(59,198,232), the others plain grey | bell/28-A37d-three-on-list.png, 31-A37d-two-on-list.png, 34-A37d-one-on-list.png; 37-, 40-, 43-A37p-*-list.png |
| W33 must not move — the whole reading against the build before | A-S37, A-S38 | PASS | The same doors on the same laid world on both builds; 245 readings (every line's words, number, number colour, home-number box, column, unread; every Show button's state, colour, fill, edge; Merlin's, Osprey's, Ranger's and Saber's desktop and phone bells): 0 differences (`a283-c-bell-compare.mjs`) | bell/ and bell-before/ |
| W33 "Made an admin of 149 · Kestrel"; sign-in undone then redone | A-S38, D3327 | PASS ×2 | Osprey's line "Made an admin of 149 · Kestrel". Kestrel gave Merlin a sign-in as Admin, Undo ("Undo — giving a sign-in"), Redo: Merlin's bell holds ONE "Made an admin of 149 · Kestrel" line | bell/19-A38-merlin-bell-list.png, 22-A38-osprey-bell-list.png |
| W33 a member's grey number | A-S38 | PASS (vacuous) + RECORD | Ranger's bell (View of 149 and 150) has no Show row and no numbered line ("Given View of 150/149 · Saber", unnumbered). 149's input form did not offer Ranger, so no 149 line about him could be made: the grey number was not actually exercised | bell/25-A38-ranger-bell-list.png |
| W33 a posting line; a "moved to" line | A-S38 | NOT WALKED | see below | — |
| Plain round P1 — Ranger: ☰ menu (phone) | §7.0a | PASS | Opens; closes by Escape, by a tap on its shade, and by a page link (Help opens) | plain/ P1p-menu-*.png |
| Plain round P1 — Help: Send empty; Send; reload; Logout (desktop, phone) | §7.0a, BL4 | PASS ×8 | Empty: "Describe the problem first — a sentence is plenty", nothing filed. Category + words: "Report sent — thank you", box emptied, "Your reports" shows category, time and words; Undo unchanged (no step). Kept after a reload + sign-in. Logout (☰ on the phone) to the sign-in card | plain/ P1d-send*.png, P1d-your-reports.png, P1d-after-reload.png; P1p-* |
| Plain round — Help's lead sentence | brief: RECORD | RECORD | "Spotted something wrong, or something that could work better? The schedulers see every report." (both sizes) | plain/ P1d-help-open.png |
| Plain round P2 — Saber after the report (desktop, phone) | §7.0a, BL4 | PASS ×2 + RECORD | Bell lit; a press goes straight to Help; "Bug reports": "1 report, newest first.", the row "142 · Inputs & calendar · NEW · 5/12 11:21 · Ranger" + words; the number 142 grey; the bell dark after | plain/ P2d-bell-press(-0).png, P2d-help-list.png; P2p-* |
| Plain round P3 — sign + publish, the Signed line in every place (desktop) | §7.0a, BL3 | PASS ×4 | Kestrel, 149's Mon 7 Dec: CUR CK, SKED CK, APPROVED BY Kestrel, PLANNED BY "Hunter · 142" each shown in its box; Publish day; Signed line "CUR CK Kestrel · SKED CK Kestrel · PLANNED Hunter · 142 · APPROVED Kestrel" on Edit Schedule, View-only Sched and the Scheduler Board (opened from the day head, closed by ✓ Done) | plain/only-P3/01- to 09-P3d-*.png |
| Plain round P3 — phone | §7.0a, BL3 | PASS ×2 | Osprey's View-only Sched (names only): "Kestrel Kestrel Hunter · 142 Kestrel". Kestrel signed and published Tue 8 Dec on the phone: note "Tuesday published and approved", Signed line names "Hunter · 142" | plain/only-P3/10-, 11-, 13-, 14-P3p-*.png |

First attempt of P3 (pictures plain/31- to 44-, results in plain/results.json) is the SCRIPT's error, not the app's:
it signed the demo week's Mon 13 Jul, where Hunter's Plan of 149 (given today, 5 Dec) does not yet run, so PLANNED BY
rightly did not offer him (offered: Kestrel, Saber · 142); the re-run on the week of 7 Dec (only-P3/) is the cited one.

## The drawing check (walk-scripts.md §10) — `a283-c-draw.mjs` + `a283-c-draw-compare.py`, lot `draw/`
Each drawing's state reached on the build through the app's doors, at the drawing's pixel density, cut by the drawing
script's own arithmetic (n176/draw-r5b-misc.mjs, draw-r6-misc-d12.mjs, s3-signed/draw.mjs + cut.py). Side by side:
`draw/<name>-side.png` (drawing on top, build in the middle, differences magenta below, each region boxed amber);
numbers in `draw/compare.json`. Tolerance 24 colour levels; regions under 2 CSS px skipped. "Before" cuts in `draw-before/`.

| Drawing | Result | Every difference over ~2px |
|---|---|---|
| e8b-d-badge-149 (Hunter on 149, "HUNTER · ADMIN") | identical (0 pixels differ) | none |
| e8-p-menu-r (phone ☰ Account on 150) | identical (0 pixels differ) | none (the build before had the switch line — its cut 124 tall vs 96) |
| **e8-d-badge-r (Hunter on 150, "HUNTER · VIEW ONLY")** | **DIFFERS** | (1) the badge is 158 wide against the drawing's 166 — its words 130 px of ink against 137.5, starting 8 px further right; (2) a different typeface: the drawing was the button's letters (font list "Inter Tight, sans-serif" → Arial on this PC), the build is a span whose list is "Inter Tight, system-ui, sans-serif" → Segoe UI here (on his iPhone SF instead of Helvetica) — same size 12 px, weight 600, spacing 0.72 px, colour (rgb ≈178,191,199 vs 175,190,196 — the same grey); (3) the words sit 1 px lower; (4) knock-on: Logout, Insights, the bell and the Sync pill all stand 8 px further right because the badge is narrower. Not shown in the drawing at all: the hover edge and pointer (W30 FAIL). Zoom: draw/e8-d-badge-r-zoom.png |
| e11b-d-chosen (desktop PLANNED BY "Hunter · 142") | differs — by the drawing's method, not by BL3 | The drawing wrote the words into an UNSIGNED box ("4 to sign", no Clear); choosing in the build signs for real, so a dashed "Clear" stands at the row's end and the four boxes narrow to make room (the cut 706 wide vs 737; PLANNED BY's right edge 31 px further left; "3 to sign"). The build before BL3, signed the same way, shows the same Clear and widths (draw-before/e11b-d-chosen-build.png, "Hunter" there). The box's own look — green "on" pill, "PLANNED BY ✦", "Hunter · 142" in white — matches |
| m6-p-plannedby-chosen (phone, same) | differs — same cause | APPROVED BY narrows for the "Clear" chip; "3 to sign" vs "4"; the strip above (page bar) and the next day's edge at the right differ by scroll/world. PLANNED BY row matches |
| t2-phone-view-drawn (phone View-only Sched Signed line) | matches but for his marker | the only region is the drawing's amber marking ring round "Saber · 142" (walk-scripts §10: his marker is left out) |
| t4-desk-edit-drawn (desktop Edit Schedule Signed line) | matches but for his marker + world | the amber marking ring; "6 changes" in the drawing vs "5 changes" in the build (the drawing script re-chose Saber once more — a world difference) |

## NOT WALKED, with reasons
- W33 / A-S38 a posting line "wears no home number": no posting line was on any bell walked; the posting door is the
  Leave War's posting sheet, not driven in this walk (no recipe in the brief, time spent on the in-scope items).
- W33 / A-S38 a "moved to" line: no move control reachable by the app's own doors (Transfer to Sqn not built; a
  posting "To squadron" not driven) — A-S38 itself names this NOT WALKED.
- W33 a line from 150 on Saber's bell: Kestrel's press of "Plan" for Hunter on 150 (Kestrel holds Plan of 150 as its
  first admin) saved nothing and showed no note, so no 150 line exists; 150's approved blue was checked on its Show button only.
- W33 a member's grey number: no numbered line on a member's bell could be made (149's form does not offer Ranger).

## Off-script — leads, to check (not findings)
1. Kestrel, 150's first admin by "+ New squadron" (so a Plan holder of 150), pressed Plan for Hunter on 150's Users
   and Save: no "Saved", no refusal note, nothing changed (bell run, the line `k150: []`). Rulings say a Plan holder
   never passes Plan on — the refusal may be right, but a press that does nothing and says nothing is worth the host's
   look (no picture taken of that press).
2. After a reload on the phone the app returns to the sign-in card (the session is not kept) and signing in opens home
   142 — so F-S38's "after the reload still View only on 150" cannot happen; recorded, not judged.
3. On Saber's one-squadron-on bell, Kestrel's line shows no "149" after his name — that is D3326 (ruled 5 Dec, "not yet
   built"); not this build's scope. Picture: bell/34-A37d-one-on-list.png.
4. After Publish day, the day's sign-off boxes go back to "— name —" / "4 to sign" (for the next amendment) and its
   head shows "5 changes" — as before, by my reading; noted only.
5. The bug report's squadron number in Help's list is grey (rgb 182,192,203), not 142's orange — recorded (no
   EXPECTED for its colour in my scenarios).

All scripts and browsers I started are stopped; no file outside my own (`a283-c-*`, `c/` pictures, `walk-c/` scratch)
was written. The checks lock was beaten between runs.
