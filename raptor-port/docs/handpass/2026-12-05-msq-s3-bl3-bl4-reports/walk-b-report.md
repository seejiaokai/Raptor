# Walker B — Group 3 (W13–W28, bug reports), desktop and phone — chat A283's FULL walk, 5 Dec 26

Build: `D:/wt/a283-dist-2002a7f94` (BL3 at 2002a7f94), served inside the test browser by a283-lib (no port held).
Desktop Chromium 1536x864; phone WebKit 402x874 at scale 3, touch. Every lot a fresh profile on real storage (never
`?fresh=1`); the clock real and running. Pictures root (all paths below are under it):
`C:\Users\User\projects\Raptor\.claude\worktrees\msq-s3-bell-next-cfd085\raptor-port\docs\img\handpass\2026-12-05-msq-s3-bl3-bl4\b\`
Scripts (mine only): `raptor-port/scripts/handpass/a283/a283-b-lib.mjs` (extends a283-lib, never edits it) and
`a283-b-probe.mjs`, `a283-b-lot1.mjs` … `a283-b-lot8.mjs`, `a283-b-repro1.mjs`. Each run's verdicts: `<lot>/results.json`,
its log `<lot>/run-log.txt`. Console errors, page errors and 4xx: **0 in every lot** (the ERRORS row PASS in all 9).

**Final runs cited:** b-lot1-desk (v3, 34 pictures), b-lot2-desk (v3, 35), b-lot3-desk (v1, 57), b-lot6-desk-rewalk (v1,
18), b-lot7-desk-filer (v1, 6), b-lot4-phone (v1, 52), b-lot8-phone-rewalk (v1, 21), b-lot5-phone-savefail (v1, 11),
b-repro1 (v1, 28). b-probe is the dry run (not cited). Earlier attempts of lot1 and lot2 were overwritten by their
final runs (one run, one folder).

## The world, through the app's own doors (every lot but 5, 6, 7, repro1)
The fresh demo has only 142 and 149. Each lot first, as Saber on Admin: **+ New squadron 150** (its first admin from the
form's list — only Hunter and Kestrel offered; Kestrel taken), Hunter Plan 149 + View 150, Ranger View 149 + 150 — read
back on their rows (PASS every lot). The second master admin (W15, W21): **Mako**, added on 142 by "+ Add a person"
(sign-in `mk`, Admin), then Role → "Master admin" → Save (lot2). See off-script note 1 for why not Kestrel.

## Results

| Walk item | Scenarios | Verdict | What the screen said | Deciding pictures |
|---|---|---|---|---|
| W13 | F-S13, A-S15 | PASS | Osprey (149's member) sends: "Report sent — thank you"; his own row under "Your reports", no number, no Bug reports list. Sign-in page reloaded. | b-lot1-desk/09-w13-osprey-send.png, 10-w13-osprey-your-reports.png |
| W13 | F-S13, A-S19 | PASS | Kestrel (149's admin) and Hunter (142's admin; on 142, on 149 by Plan, on 150 by View): bell dark, no "Bug reports" on Help, his bell's press opens the ordinary list (no "bug report" note). Their bells' own lines (access given) were marked read first — baseline row. | b-lot1-desk/11-w13-Kestrel-bar.png, 12-w13-Kestrel-help.png, 15-w13-Hunter-bar.png, 16-w13-Hunter-help.png, 20-w13-Hunter-bell-press.png |
| W13 / W14 | F-S13, F-S14, A-S12 | PASS | Saber (142's master admin), Show left at 142 only (149, 150 off): bell lit before he opens anything; lit again after a reload (reload asks for sign-in again). | b-lot1-desk/07-w14-show-142-only.png, 21-w13-saber-bar-lit.png, 22-w14-saber-after-reload.png |
| W13 | F-S13 | PASS | Saber's Help: "1 report, newest first.", the row's grey "149" (rgb 182,192,203 — not 142's orange, 149's gold or 150's blue), "Schedule board", "Osprey", NEW; bell out after. | b-lot1-desk/26-w25-board-bell-help.png |
| W13 phone | A-S15 | PASS | Saber on the phone: Osprey's report word for word, 149, Osprey. | b-lot4-phone/38-w24p-saber-list-top.png |
| W14 | F-S14 | RECORD | The lit bell's press, with only 142 on, goes straight to Help with the note "1 new bug report" — no bell line for it; after his look the bell's list holds no line about reports; Show unchanged (142 on, 149, 150 off). | b-lot1-desk/25-w25-board-bell-press.png, 29-w14-bell-list-after-crop.png |
| W15 | F-S15 | PASS | After Saber's look, Mako's bell press still says "2 new bug reports" and opens Help, the reports NEW to him; after his look no report ring. Saber's next sign-in: bell out. | b-lot2-desk/09-w15-mako-bell-press.png, 10-w15-mako-help.png, 12-w15-mako-bell-after.png |
| W15 | A-S13 | PASS | Reversed order: Mako looks first (bell: "1 new bug report", only R2 NEW); Saber still rung after. | b-lot2-desk/14-w15-mako-bell-press-2.png, 17-w15-saber-lit-after-mako.png |
| W15 | A-S14 | PASS | A later report rings Saber again; "3 reports, newest first.", 142, 150, 149 from the top, only the newest NEW. | b-lot2-desk/18-w15-saber-help-3.png |
| W15 | F-S16 | PASS | "Seen" kept: bell out after a reload (sign-in asked again), on Inputs, at a new sign-in; the list still there, no NEW. | b-lot2-desk/07-w15-saber-bell-after-sign-in.png |
| W16 | A-S16 | PASS | Saber signs in on 142, never picks 150: Help lists Ranger's 150 report (NEW) with the 149 one, one list. | b-lot2-desk/06-w16-saber-help-from-142.png |
| W17 desktop | F-S18, A-S25 | PASS (re-walk) | Saber files an input (Undo reads "Undo — Saber's Training"), opens Help (bell out), Undo: the input's bar gone, Redo offers "Saber's Training"; Redo puts it back; bell out throughout; report still listed. lot3's FAIL was the script's: it read the day cell, which holds no words. | b-lot6-desk-rewalk/09-w17b-saber-input.png, 10-w17b-saber-help-seen.png, 12-w17b-saber-undo.png, 14-w17b-saber-redo.png |
| W17 phone | F-S17, A-S24 | PASS (re-walk) | Osprey's own input (Undo "Undo — Osprey's Training"), then a report; Undo takes back the input, "Your reports" still shows the report once; Redo puts the input back, the report still once. lot4's FAIL was the script's: its helper picked the person by an id a member's form does not offer, so no input was filed. | b-lot8-phone-rewalk/07-w17p-input-filed.png, 09-w17p-send.png, 11-w17p-undo.png, 12-w17p-help-after-undo.png, 14-w17p-redo.png |
| W17 phone | F-S17 | PASS | Fresh sign-in, only a report sent: Undo stays greyed ("Undo", disabled). Help itself has no Undo button. | b-lot4-phone/09-w17-osprey-send-alone.png, 10-w17-osprey-undo-after-report-only.png |
| W18 | F-S19, A-S17 | PASS | Saber sends from 150, 149, 142: rows 142, 149, 150 from the top, no squadron headings; after back to 142 and a reload the 150 one still 150, Saber. | b-lot3-desk/07-w18-saber-three.png |
| W18 | F-S20 | RECORD | Help IS offered on a squadron he only views: Hunter on 150 (badge "Hunter · View only", plain words) and Ranger on 149 ("Ranger · View only"). | b-lot3-desk/08-w18-ad2-150-bar.png, 14-w18-us-149-bar.png |
| W18 | F-S20, A-S18 | PASS | Hunter (150 View, 149 Plan) and Ranger (149 View) each: "Report sent — thank you", no list, only own under "Your reports". Saber's list: Hunter 150, Hunter 149, Ranger 149, each with its filer. Phone: both reach Help by the ☰ menu and send; Saber's phone list reads them right. | b-lot3-desk/17-w24-saber-six.png; b-lot4-phone/23-w18p-ad2-menu.png, 25-w18p-ad2-send.png, 29-w18p-us-send.png, 38-w24p-saber-list-top.png |
| W19 | F-S21, A-S22 | PASS (ruled part) + RECORD | Kestrel: no Bug reports list; after sending, "Your reports" shows his own K-1 (no number) — after leaving and coming back and after Logout/sign-in too. | b-lot3-desk/47-w19-kestrel-help-before.png, 50-w19-kestrel-help-after.png, 51-w19-kestrel-help-new-sign-in.png |
| W19 | F-S21 | RECORD | The sentence under "Report a problem", word for word: "Spotted something wrong, or something that could work better? The schedulers see every report." (known word question). | b-lot3-desk/47-w19-kestrel-help-before.png |
| W19 | F-S22, A-S21 | PASS | Osprey and Ranger, desktop and phone: each only his own under "Your reports", no number, the same after Logout and sign-in; no list; no report ring. | b-lot3-desk/52-w19-us9-your-reports.png, 55-w19-us-your-reports.png; b-lot4-phone/47-w19p-us9-your-reports.png, 50-w19p-us-your-reports.png |
| W20 | F-S23, A-S23 | RECORD | Member view (bar badge on desktop, "Switch to the member view" in the ☰ menu on the phone): bell dark; Help shows only "Your reports" (his own), no list. | b-lot6-desk-rewalk/03-w20b-member-help.png; b-lot8-phone-rewalk/17-w20p2-member-help.png |
| W20 | F-S23 (ruled part) | PASS (re-walk) | Leaving Help, then back to the admin view: bell lit again; his look in the admin view then lists it NEW and puts it out. Desktop and phone. lot3/lot4's FAIL was the script's: they switched back WHILE ON Help, so the admin view drew the list there (picture shows the list, the row NEW) — that is his look. | b-lot6-desk-rewalk/06-w20b-back-admin-bar.png, 07-w20b-admin-help.png; b-lot8-phone-rewalk/20-w20p2-back-bar.png, 21-w20p2-admin-help.png; the script's case: b-lot3-desk/24-w20-saber-back-admin.png |
| W21 | F-S24, A-S20 | PASS | Mako made master: list, rung. Role back to Admin: no list, no report ring. Master again: only R4 (filed while he was not one) NEW; R0–R3 stay seen. | b-lot2-desk/27-w21-mako-master-off.png, 30-w21-mako-off-help.png, 35-w21-mako-on-again-help.png |
| W21 | F-S24 | RECORD | R0, filed before Mako was made a master admin, IS new to him (rung, NEW at his first look). | b-lot2-desk/10-w15-mako-help.png |
| W21 | F-S24 | RECORD | Mako switched off: Help shows only "Report a problem" — no "Your reports" (he had filed none). | b-lot2-desk/30-w21-mako-off-help.png |
| W21 | F-S25 | PASS | Saber's own report (R3, 149 in view) rings Mako; Mako's list shows Saber, 149. | b-lot2-desk/24-w21-mako-bell-saber-report.png, 25-w21-mako-sees-saber-report.png |
| W21 | F-S25, F-S30 | RECORD | Saber's own report: his bell lights at once while he stays on Help and stays lit on another page; out after he opens Help again. No "Your reports" for a master admin. | b-lot2-desk/21-w21-saber-own-on-help.png, 22-w21-saber-bell-after-leaving.png |
| W21/W25 | F-S30 | PASS | Help already open: Saber's own new row appears at the top at once with 149, no reload. | b-lot2-desk/21-w21-saber-own-on-help.png |
| W22 | F-S26 | PASS | Osprey renamed "Ospry" on 149's Quals ("Osprey is now Ospry — every puck follows"): the row keeps 149 and reads "Ospry"; Ospry still sees it under "Your reports". After Archive ("Ospry archived — his sign-in is suspended") the row stays, 149. | b-lot7-desk-filer/01-w22-renamed-on-quals.png, 02-w22-help-after-rename.png, 03-w22-osprey-your-reports.png, 06-w22-help-after-archive.png |
| W22 | F-S26 | RECORD | After the archive the row's name reads "Ospry" (his callsign as it now is). | b-lot7-desk-filer/06-w22-help-after-archive.png |
| W23 | F-S27, A-S28 | PASS | Empty and spaces-only: "Describe the problem first — a sentence is plenty", nothing filed. | b-lot4-phone/12-w23-empty.png, 14-w23-spaces.png |
| W23 | F-S27, A-S29 | PASS + RECORD | A 1,500-character paste: the box keeps 1,000, 1,000 filed; exactly 1,000 filed whole; typing 1,010 key by key: the box stops at 1,000, 1,000 filed. Saber's list: nothing over 1,000, no blank row. | b-lot4-phone/16-w23-paste-1500.png, 18-w23-exact-1000.png, 20-w23-typed-1010.png |
| W23 | A-S28 | PASS | All 8 categories send, and each reaches Saber under its own chip with its own words. | b-lot4-phone/38-w24p-saber-list-top.png |
| W24 | F-S28, A-S26 | PASS | One list, newest first by time, squadrons interleaved (149, 149, 150, 142, 149, 150), "6 reports, newest first.", numbers grey; the same six in the same order with 149, 150 and 142 in view. | b-lot3-desk/17-w24-saber-six.png |
| W24 phone | F-S29, A-S26 | PASS | 15 rows: every number grey, on its category's line, never pushed off; no sideways scroll. | b-lot4-phone/38-w24p-saber-list-top.png, 39-w24p-saber-warnings-row.png, 40-w24p-saber-long-row.png |
| W25 | A-S27 | PASS | Desktop: Edit Schedule, Inputs, Quals, Admin leave the bell lit; the Help link and the bell both put it out (each lists the new one NEW). Phone: opening and closing the ☰ menu and other pages leave it lit. | b-lot1-desk/34-w25-help-link.png; b-lot4-phone/32-w25p-menu-open.png, 33-w25p-after-menu-pages.png |
| W25 | A-S11 | PASS | The Scheduler Board's own bell, desktop and phone: lit; press → "1 new bug report" / "15 new bug reports", Help with the list; out after. | b-lot1-desk/23-w25-board-bell-lit.png, 25-w25-board-bell-press.png, 26-w25-board-bell-help.png; b-lot4-phone/34-w25p-board.png, 36-w25p-board-bell-press.png |
| W26 | F-S31 | PASS (part) + RECORD | 149 switched off and on under Show before the report did not stop it ringing; it went out only at Help. RECORD: with a report waiting, the bell's press goes straight to Help — "Mark all read" and Show cannot be reached before his look. "Mark all read" itself was NOT pressed: Saber had no unread line, so it was not offered. | b-lot1-desk/04-w26-show-149-off.png, 33-w26-saber-bell-press.png |
| W27 | F-S32 | PASS | A person who asked for access ("Waiting for an admin", Waitman) has no Help link and files nothing; Saber's list gains no row. | b-lot3-desk/45-w27-waiting-pass.png, 46-w27-waiting-screen.png |
| W27 | F-S33 | PASS + RECORD | Admin → Data: "Clear old clutter…" and "Clear edit history…" (Period, dates, button). Clear edit history over 1–5 Dec: "Tap again to clear 3 entries" → "Cleared 3 entries"; Help still 9 reports, bell stays out. No export/import or reset control there. | b-lot3-desk/34-w27-admin-data.png, 36-w27-clear-arm.png, 38-w27-clear-done.png, 39-w27-help-after-clear.png |
| W27 | F-S33 (change history) | PASS (read by eye) | Edit Schedule's changes window after a filing and a look: "New to you 0 · Nothing new to you this week", "All changes 0 · No changes this week yet." — no line for either. The script's own read of the window found nothing to read twice (its heading match missed), so the verdict rests on the pictures, opened. Caveat: the window covers the week's schedule changes only. | b-lot6-desk-rewalk/16-w27b-history-open.png, 18-w27b-history-all.png; b-lot3-desk/43-w27-history-all.png |
| W27 | A-S30 | PASS | A report with quotes, &, <b> tags, a dash, % and three lines reads exactly as filed after reading, squadron switches, another account and a reload; 142, "Something else"; rows carry no control (no edit, no delete); Ranger sees the same words. | b-lot3-desk/33-w27-odd-report.png |
| W28 | A-S31 | RECORD | Under `?savefail` (phone, Osprey): "Report sent — thank you" shows while the band reads "Not saved — keep this page open" with Retry; "Your reports" lists it in the page. | b-lot5-phone-savefail/02-w28-send-under-switch.png, 03-w28-after-send.png |
| W28 | A-S31 | PASS | The band shows; Retry tries again and the band stays while the switch is on. | b-lot5-phone-savefail/03-w28-after-send.png, 05-w28-retry.png |
| W28 | A-S31 | **FAIL** | **Logout with the report unsaved asks nothing**: no question, no note — straight to the sign-in card (the band still across its top). D2594 rules "Logout asking" ("This change isn't saved. Log out and lose it?", a draft). Those words are not in this build anywhere, so this looks unbuilt rather than BL4's doing — but BL4 makes a report a saved record, so a member can now lose a report this way; the host to judge. A plain window of the same browser then shows Saber "No reports yet." (the switch refuses every write in its tab — expected). | b-lot5-phone-savefail/08-w28-logout-press-0.png, 09-w28-logout-press.png, 10-w28-after-logout-press.png, 11-w28-saber-plain-window.png |

Counts over the final cited runs (re-walked FAILs counted once, as re-walked): **1 FAIL (W28 Logout), the rest PASS or
RECORD.** The raw results.json of lot3 and lot4 still carry their original FAIL rows (the script's own, see below).

## The script's own FAILs — read and re-walked (walk-scripts.md §7)
1. lot2 v2, W15 F-S15 / A-S13: "a second press still says N new bug reports" — the note recorder re-recorded the FIRST
   press's note, still standing, after the second press. Shown by `a283-b-repro1` (Saber too, only on the bell door, never
   once the note had gone; after 2 s, another page and a reload: no ring). Fixed in lot2 v3 (waits for no note) → PASS.
2. lot3 / lot4, W20: switched back to the admin view while on Help, so the admin view drew the list — his look (picture
   b-lot3-desk/24-w20-saber-back-admin.png). Re-walked leaving Help first (lot6, lot8) → PASS.
3. lot3, W17 desktop: the day cell holds no words; re-walked counting the input's bars and the Undo/Redo titles (lot6) → PASS.
4. lot4, W17 phone: the helper chose the person by id; a member's form has no person box ("+ Input" for himself). Re-walked
   by the form itself (lot8) → PASS.
5. lot3 / lot6, W27 change history: the read found no window text; the pictures, opened, show it empty → PASS by eye.
6. lot1 v1/v2, W13 Kestrel/Hunter: their bells were lit by the world's own access lines; v3 marks those read first.

## NOT WALKED, with reasons
- **W22 F-S26, the move between squadrons** (Osprey moved to 142, the row keeping 149): the move goes through a posting
  with dates (Leave War / Admin "Post in"), not a control I could prove in the time; never done by script. Rename and
  archive were walked.
- **W26 "Mark all read" press**: never offered — Saber had no unread line at that moment, and with a report waiting the
  bell's press goes straight to Help (RECORD above).
- **F-S33 the demo reset, export and import**: Admin → Data offers none of them in this build (only the two Clear
  controls) — nothing to press.
- **A-S12 on the phone** (Show off, phone) — walked on the desktop only. **A-S19 on the phone** — Hunter's phone filing
  showed no list, but his phone bell was not read. **A-S24 / A-S29 as Ranger** — walked with Osprey (the same member
  form). **F-S28 "a minute apart"** — seconds apart; the order is by time and held.
- Kestrel as a second master admin (Astra's A-S13 / A-S20 set-up): refused by the app (note 1) — walked with Mako.

## Off-script — seen in passing (leads, not findings)
1. **Kestrel cannot be made a master admin.** Saber → Kestrel's row → Role "Master admin" → Save: "Kestrel is 150's last
   admin. Make another admin of 150 first." (he was 150's first admin in this world; in the plain demo he is 149's only
   admin, so the same would follow). The lock counts a master admin as not his squadron's own admin, so a squadron's only
   admin can never be made a master admin until another admin exists. Likely as ruled (D2184 Q10, the lock's own comment
   says "the agent's reading, put to him") — for the host to check; it also makes Astra's set-up unreachable.
   Picture: none kept (lot2 v1 overwritten); the words are in b-lot2-desk's v1 log line, quoted here exactly.
2. **"Report sent — thank you" with the "Not saved" band up** (W28): the thank-you is said even though the save failed;
   with the band beside it this is honest enough, but the note alone claims it was sent. RECORDed for the host.
3. **Phone list, the longest category with NEW**: "WARNINGS & CHECKS" + NEW pushes the date · name line onto its own
   line, right-aligned, under the chip — the number stays on the title line (b-lot4-phone/38-w24p-saber-list-top.png).
   Looks deliberate; noted.
4. A master admin's own report lights his own bell while he is still on Help (W21 RECORD) — the brief's reading says so.
5. A reload asks for the sign-in again (every desktop reload in lot2/lot3) — as the app is built (sign-in not kept).

All scripts and browsers I started have stopped. The checks lock was beaten between runs; I did not take or release it.
