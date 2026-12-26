# Walker A — BL3/BL4 FULL walk, Groups 1 and 2 (W1–W12), desktop and phone — chat A283, 5 Dec 26

Build walked: `D:/wt/a283-dist-2002a7f94` (BL3 at 2002a7f94), served inside the test browser. "Before" build for one lead:
`D:/wt/a282-dist-7897f97c8`. Pictures root (P below):
`C:\Users\User\projects\Raptor\.claude\worktrees\msq-s3-bell-next-cfd085\raptor-port\docs\img\handpass\2026-12-05-msq-s3-bl3-bl4\a\`
Scripts: `raptor-port/scripts/handpass/a283/a283-a-*.mjs` (lib `a283-a-lib.mjs` over the untouched `a283-lib.mjs`).
Run logs: `C:\Users\User\AppData\Local\Temp\claude\s\215878684019\scratchpad\walk-a\` (g1-run3, g1b-run2, g2p2-run1, g2p3-run1).

## Cited runs (the final ones)

| Lot (folder under P) | Script | Device / world | Result |
|---|---|---|---|
| `g1-desk/` (110 pictures) | a283-a-g1 v3 | Chromium 1536x864, fresh world, clock 13 Jul 2026 07:30 running | 24 PASS · 0 FAIL · 3 RECORD |
| `g1b-desk/` | a283-a-g1b v2 | Chromium 1536x864, fresh world, same clock | 3 PASS · 0 FAIL · 4 RECORD |
| `g2-phone-own/` | a283-a-g2p2 v1 | WebKit 402x874 @3x, touch, world made ON the phone, same clock | 5 PASS · 0 FAIL · 3 RECORD |
| `g2-phone-long/` | a283-a-g2p3 v1 | WebKit 402 then the same page set to 375x812, world made on the phone | 4 PASS · 0 FAIL · 1 RECORD |
| `g3-desk/` | a283-a-g3 v1 | Chromium, fresh world — two box pictures taken again + one lead | 3 PASS · 1 RECORD |
| `g3-before-a282/` | a283-a-g3 v1 `--dist a282` | the build before BL3 — the lead only | 1 RECORD |

Every lot: 0 console errors, 0 page errors, 0 4xx responses (the ERRORS row PASS in each).

## The table

| Walk item | Scenarios | Verdict | What the screen said | Deciding pictures (under P) |
|---|---|---|---|---|
| W1 | F-S1, A-S3 (before any move) | PASS | 149 Monday signed by Saber (142 master admin): "SIGNED ORIG · CUR CK Kestrel · SKED CK Saber · 142 · PLANNED Saber · 142 · APPROVED Saber · 142" — identical on the edit week, the board and View-only Sched | g1-desk/30-W1-mon-orig-edit-line, 32-…-board-line, 34-…-view-line |
| W1 | F-S1, A-S3 (after the move; the plain local name after its signer moves away) | NOT WALKED | no screen moves a man between squadrons (below) | g1-desk/… none; probe/03-hunter-row |
| W2 | F-S2 | NOT WALKED | needs a move | — |
| W3 | F-S3 | PASS | AL1 of 149 Monday re-signed by the same men reads "Saber · 142" ×3, chip AL1, on all three screens. Note: the boxes empty themselves at every publish, so "publish AL1 without touching the boxes" cannot be done — AL1 had to be signed again | g1-desk/40-W3-mon-al1-edit-line, 42-…-board-line, 44-…-view-line |
| W3 | F-S5 | PASS | AL2 re-signed by Kestrel (149's admin) in SKED/PLANNED/APPROVED: "Kestrel" ×4, no "· 142" anywhere, chip AL2, three screens; the Original still "Saber · 142" (board look, W9) | g1-desk/48-, 50-, 52-W3-mon-al2-*-line, 55-W9-board-look-ORIG-line |
| W3 | A-S4 | PASS | Hunter (142 admin, Plan of 149, Scheduler tick) publishes 149 Tuesday's Original with local signers (Osprey, Kestrel ×3), then AL1 with PLANNED BY "Hunter · 142": the closed box and the AL1 line read "Hunter · 142" on the three screens; the board's look at the Original still reads Osprey/Kestrel/Kestrel/Kestrel, plain | g1-desk/70-, 72-, 74-W3-AS4-tue-al1-*-line, 75-W3-AS4-tue-board-look-orig-line |
| W4 | F-S4, F-S6, F-S42 (RECORD) | NOT WALKED | all three need a move between squadrons (below) | — |
| W5 | F-S7 desktop, A-S9 | PASS | the outsider's name is the callsign, a space, U+00B7, a space, "142" (char codes read); same grey as the local name (rgb 182,192,203 — not the bell's 142 orange), no box behind it; role word before each name ("CUR CK / SKED CK / PLANNED / APPROVED") on all three desktop screens | g1-desk/30-, 32-, 34-W1-mon-orig-*-line |
| W5 | A-S9 | PASS | after the week of Jul 20 and back, 142 and back to 149, a reload, Logout and a new sign-in: 149 Wednesday still "Merlin · Kestrel · Saber · 142 · Kestrel" on the three screens | g1-desk/104-W5-AS9-next-week, 106-W5-AS9-wed-after-edit-line, 108-…-board-line, 110-…-view-line |
| W5 | F-S7 phone | PASS | Osprey (149 member) View-only Sched on the phone: "SIGNED ORIG Kestrel Saber · 142 Saber · 142 Saber · 142" — names only (role words hidden), one grey, no box, each name on one row; Kestrel's phone edit week and board say the same (the board wraps the last "Saber · 142" to a second row, whole) | g2-phone-own/05-W5-FS7-osprey-phone-mon-view-line, 07-W5-kestrel-phone-edit-mon-line, 09-W5-kestrel-phone-board-mon-line |
| W6 | F-S8, A-S2 desktop | PASS | 149 Friday: CUR CK Merlin, SKED CK Sidewinder · 142, PLANNED Talisman · 142, APPROVED Wildcard · 142 — closed boxes and line agree; edit week and View-only wrap to a second row with "APPROVED Wildcard · 142" whole; every name one row; page not widened | g1b-desk/02-W6-fri-boxes-chosen, 06-, 08-, 10-W6-fri-*-line |
| W6 | F-S8, A-S2 phone 402 and 375 | PASS | "Merlin Sidewinder · 142 Talisman · 142 / Wildcard · 142" — wraps to two rows, each name with its number on one row, line inside the screen (right edge 377 of 402; 350 of 375) | g2-phone-long/05-W6-phone-kestrel-edit-fri-line, 07-W6-osprey-phone402-fri-view-line, 09-W6-osprey-phone375-fri-view-line |
| W7 | F-S9 | PASS | Kestrel signs 149 Wednesday CUR CK Merlin, SKED CK Kestrel, PLANNED Saber, APPROVED Kestrel: only "Saber · 142" numbered; 149's own plain on the three screens | g1-desk/22-, 24-, 26-W7-wed-*-line |
| W7 | F-S10 | PASS | Saber gives Kestrel Plan of 142 (Admin → Users; Kestrel already holds the Scheduler tick on 149); on 142 Monday Kestrel's SKED CK list ends "Kestrel · 149", the closed box reads "Kestrel · 149"; the line reads "Ace · Kestrel · 149 · Saber · Hunter" — Saber and Hunter plain — on the three screens; Ranger (142 member) on the phone reads "Ace Kestrel · 149 Saber Anvil" (the phone world's own signing) | g3-desk/05-FS10-kestrel-142-sked-chosen, g1b-desk/19-, 21-, 23-W7-FS10-142-mon-*-line, g2-phone-own/29-W7-FS10-ranger-phone-142-mon-view-line |
| W8 | F-S11 (box) | PASS | PLANNED BY "Saber · 142" → Undo ("Undo — a sign-off") empties it → Redo gives back "Saber · 142" | g1-desk/76-W8-FS11-thu-plan-picked, 77/78-W8-FS11-undo-pick, 79/80-W8-FS11-redo-pick, 81-W8-FS11-thu-plan-after-redo |
| W8 | F-S11 (publish) | PASS | line after the publish "Kestrel · Kestrel · Saber · 142 · Kestrel"; Undo ("Undo — publishing a day") removes the line (day back to "4 to sign"); Redo brings the same line back; same after a reload | g1-desk/88-W8-FS11-thu-line-after-redo, 89-W8-FS11-thu-line-after-reload |
| W8 | A-S10 | PASS | on the working copy SKED CK Kestrel → "Saber · 142"; Undo → Kestrel; Redo → "Saber · 142"; the issued line (ORIG, "… PLANNED Saber · 142 …") unchanged throughout, edit week and board | g1-desk/90-…-96-W8-AS10-*, 97-W8-AS10-board-line |
| W8 | A-S5 | PASS | Monday published by Saber, then a change waiting and all four boxes set to Kestrel: the line still reads the Original's "Saber · 142" ×3 (ORIG) on the edit week and the board | g1-desk/35-W8-AS5-mon-edit-working-boxes, 36-W8-AS5-mon-board-working-boxes |
| W9 | A-S1 | PASS | the board's plans menu lists "Original / AL1 / AL2 — read-only"; the look at the Original reads "Saber · 142" ×3 (ORIG), AL1 the same (AL1), AL2 "Kestrel" ×4 (AL2); back on the live copy the latest, AL2 | g1-desk/53-W9-plan-menu-ORIG, 55-…ORIG-line, 58-…AL1-line, 61-…AL2-line, 64-…live-line |
| W9 | F-S12 | PASS | Saber (142 master admin), Hunter (142 admin, Plan of 149) and Osprey (149 member) each read 149 Wednesday's line "Merlin · Kestrel · Saber · 142 · Kestrel" | g1-desk/99-W9-FS12-ad-wed-view-line, 101-…-ad2-…, 103-…-us9-… |
| W10 | F-S39, A-S6 desktop | PASS | Kestrel, 149 Friday: SKED CK / PLANNED BY / APPROVED BY list "Kestrel, Hunter · 142, Saber · 142" (own first); CUR CK 149's ten only, no numbers; each a browser `<select>` drawn see-through over the pill; in each of the three, local → "Kestrel", Plan holder → "Hunter · 142", master admin → "Saber · 142" — the closed box reads the option's words every time, one colour (rgb 223,246,231), no box behind | g1-desk/09-W10-kestrel-fri-boxes-empty, 10/11/12 (sked), 13/14/15 (plan), 16/17/18 (appr) |
| W10 | F-S39, A-S8 phone | PASS | Kestrel's phone, 149 Saturday: "Saber · 142" and local names; each closed box reads the option's words; a finger on the box again then the list closed without a choice (Escape/blur — the test browser draws no native picker) keeps the choice and its value | g2-phone-own/10-W10-phone-sat-boxes, 11-…sked-chosen, 13-…sked-after-cancel, 14/16 plan, 17/19 appr, 20/22 cur |
| W11 | F-S40, A-S7 | PASS | Hunter holds Plan of 149 with no Scheduler tick: not offered; Ranger (member) not offered; CUR CK 149's own only. After Saber ticks Scheduler for Hunter on Quals: only "Hunter · 142" is added to SKED/PLANNED/APPROVED, after the day's own, nothing gone, CUR CK unchanged | g1-desk/03-W11-kestrel-149-before-tick, 04-setup-quals-hunter-tick, 05-W11-kestrel-149-after-tick (the lists are read from the boxes; a native list cannot be pictured headless) |
| W11 | F-S40/A-S7 — a day before Hunter's Plan | PASS | the week of Jul 06 (before the day the Plan was given): Hunter in no box | g1-desk/06-W11-kestrel-jul06-before-plan |
| W11 | F-S40 — Mako (150's admin) | NOT WALKED | this demo has no squadron 150 (picker lists 142, 149; "From other squadrons 0") | probe/02-users-142 |
| W11 | A-S7 — an outside master admin without the tick | NOT WALKED | Saber already carries the tick in the demo; untick not tried (would change W1–W10's signer) | — |
| W12 | F-S41 | PASS | Hunter on 142's Monday: SKED CK / PLANNED BY offer Hunter and Saber plain, no "·" anywhere in 142's lists; the closed PLANNED BY reads "Hunter" | g1-desk/07-W12-hunter-142-boxes, g3-desk/04-W12-hunter-142-plan-chosen |

RECORD rows written (set-ups, no verdict): Hunter's Plan of 149 given on Admin → Users; Hunter's Scheduler tick on Quals; the
three long-callsign men given sign-ins as admins + Plan of 149 + tick (desktop and phone); W10's full option lists;
F-S10's 142 lists as Kestrel sees them.

## NOT WALKED, with reasons

- **Every move part (W1 after-move, W2, W4's F-S4 / F-S6 / F-S42, A-S3's move, A-S3's "plain local name after its signer moves away"):**
  no screen moves a man from one squadron to another. Doors tried: Admin → Users, a man's open row (Saber on Hunter's row):
  sign-in, Role, "142 Home squadron", "149 None / View / Plan", Save / Suspend / Archive / Delete — nothing else
  (`probe/03-hunter-row.png`); the app's move write has no caller in any screen; the backlog says the same ("no screen
  saves a squadron move", [ROW-NOTE-OPEN-AGAIN]). Never done by script.
- **F-S40's Mako** — no squadron 150 in this demo.
- **A-S7's outside master admin without the tick** — not set up (see the table).
- **F-S3 "without touching the boxes"** — walked with the boxes signed again, since a publish empties them (see W3).

## Off-script — for the host

1. **WORLD TRAP (all walkers): the page clock.** The demo's week is Mon 13 Jul 2026, marked "Today", but the real date is
   5 Dec 2026. A right given on Admin → Users ("from" the day given) and a Scheduler tick on Quals (counted from the day
   given) therefore NEVER cover the July week on screen: with the real clock, Hunter given Plan of 149 + the tick is
   offered in no box on 149 — and not even on his own 142 (my v2 run's W10 / W11 / W12 / A-S4 "FAILs" were exactly this;
   `walk-a/g1-run2.txt`). Set the clock to 13 Jul 2026 (I used 07:30 +08:00, running): then everything lands. Walkers B
   and C may meet the same in any scenario that gives a right or a tick during the walk.
2. **The brief's world is not the demo's:** the demo has two squadrons (142, 149), no 150 and no Mako; Hunter starts with
   **None** of 149 (not Plan of 149 / View of 150). I gave him Plan of 149 through Admin → Users.
3. **Lead, to check (not BL3's): Undo of a publish leaves the four boxes empty.** Before a publish: four names, "Signed —
   this day can be published"; after Undo of the publish: "— name —" ×4 and "4 to sign" — the signatures are not put back.
   Identical on the build before BL3 (`g3-before-a282/`), so not this change's; whether a ruling settles it I did not
   check. Pictures: `g3-desk/03-lead-thu-after-undo-publish.png`, `g3-before-a282/03-lead-thu-after-undo-publish.png`.
4. **Not a finding — my world:** a phone world opened from a copy of a desktop run's browser storage (g2p v1, attempts in
   `g2-phone/` and scratch `walk-a/g2-phone-attempt1`, `-attempt2`) showed "Your access is suspended" to Osprey, Ranger and
   Kestrel, and once a 149 Monday as DRAFT. The same storage opened cleanly in a separate debug run, and nothing of it
   showed in the worlds made on the phone through the app's own doors (g2p2, g2p3). Written off as the copied world; not
   cited. (Same day: the phone top bar shows "Sync · slow" — likely the loaded test machine.)
5. The amendment day's line is followed by a slim "CHANGED IN AL1" key line on View-only Sched (seen in the AL pictures) —
   as built, noted only.

## Not cited (attempts and dry runs, kept apart)

`probe/`, `explore/` (route proof), `g2-phone/` (copied-world attempt, run 3), scratch `walk-a/dbg/` (tick and storage
debugging). The v2 g1 run's pictures were overwritten by v3 (the world was wrong, not the app); its log is
`walk-a/g1-run2.txt`.

All scripts and browsers I started are stopped. The checks lock was beaten (`gatelock.mjs beat`) before each run; it is the
host's to release.
