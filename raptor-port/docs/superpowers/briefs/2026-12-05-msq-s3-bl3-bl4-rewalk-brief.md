# Re-walk brief — the bell section's BL3/BL4 after the code reads' fixes (chat A288, 5 Dec 26)

**For:** one fresh Opus walker. You did not write these fixes. Read `raptor-port/docs/walk-scripts.md` whole before
writing any script. Walk the BUILT app only, through its own controls (never by writing to storage or calling code
from the page); a test that changes the data directly never stands in for a press.

**Build:** `D:/wt/a288-dist-1331cc2ef` (branch `claude/msq-s3-bell-next` at `1331cc2ef`). For the "as it was" side
where asked: `D:/wt/a283-dist-2002a7f94`. Serve each yourself on a free port (4173 is held by another chat — check the
port is free first; never reuse a port another preview holds). Desktop Chromium 1536x864; phone WebKit 402x874 with
touch; watch console errors, page errors and 4xx on every lot.

**The world — traps already met (A283's walkers):** the demo's week is Mon 13 Jul 2026 but the real date is 5 Dec 2026,
so a right given on Admin → Users or a Scheduler tick on Quals counts from the day given: set the page clock to
13 Jul 2026 07:30 +08:00, running, before any set-up. The demo has squadrons 142 and 149 only; Hunter (142 admin)
starts with None of 149. Make what you need through the app's own doors, as `raptor-port/scripts/handpass/a283/a283-c-world.mjs`
did (Saber `ad`/`a` is 142's master admin; Ranger `us`/`us` a 142 member; other people get a sign-in on Admin → Users,
any password): Hunter Plan of 149 and his Scheduler tick; for R1 a squadron 150 by "+ New squadron" and Hunter View
of 150. You may copy A283's scripts (`raptor-port/scripts/handpass/a283/`) into `raptor-port/scripts/handpass/a288/`
and change the copies; never edit A283's.

**Pictures:** `raptor-port/docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/r/<lot>/`. A picture right after every press as
well as the settled one; a close-up of each thing judged. Open every picture you cite before citing it.

## What to walk

**R1 — the view-only badge never looks pressable (the walk's W30, re-walked; fixed `eca8e1554`).** Hunter on 150
(View only): "HUNTER · VIEW ONLY" — at rest and under the mouse: the cursor not the pointing hand, no edge appearing;
a click and a double-click change nothing. Ranger's own "RANGER · MEMBER" the same. Hunter on 142 and 149: the badge a
button with its pointing hand. EXPECTED read from computed style AND pictured (rest and hover, cropped).

**R2 — one badge, one set of letters (fixed `b48f6aeef`).** The computed font family of "HUNTER · VIEW ONLY" (150),
"RANGER · MEMBER" (142) and "HUNTER · ADMIN" (142) is the same. Then the drawing check of A283's walker C for the badge
drawings: run its method (`a283-c-draw.mjs` + `a283-c-draw-compare.py`, copied) for `e8-d-badge-r` (Hunter on 150) and
`e8b-d-badge-149`, and report every difference over about 2px. EXPECTED: e8-d-badge-r now matches its drawing's width
(it was 8px narrower, in other letters); e8b-d-badge-149 still identical. Also the phone's ☰ account line on 150.

**R3 — the OIL question's held box wears the number (fixed `1331cc2ef`, Astra's finding 1).** On 149, a day where an
input's OIL question is unanswered (file one through the app: a non-working day — 149's Saturday or a day made a
holiday — with a Training or Duty input for a 149 man, OIL not answered). As Hunter (Plan of 149, Scheduler tick) or
Kestrel, on Edit Schedule press PLANNED BY and choose "Hunter · 142": the OIL list opens; at its top the pressed box
holding the name. EXPECTED: the held box reads "Hunter · 142", and the foot's words read "Later: Hunter · 142 signs…";
press Later → the closed box reads "Hunter · 142". Then choose a 149 man (Kestrel) in another box → plain "Kestrel" in
the held box and the foot. Desktop, and on the phone; on the Scheduler Board once. As it was (`a283` build), the held
box read plain "Hunter" — picture it once for the sheet.

**R4 — Help puts out the bell for what is on screen (fixed `1331cc2ef`, Astra 2 / Opus F1 / Fable 1).**
(a) Saber (master admin) opens Help, types and sends a report: it is listed under Bug reports, and his bell stays dark
(the bell button not lit) — picture the bar. As it was, it lit. (b) Osprey (149 member; give him a sign-in) sends one
and logs out; Saber signs in: bell lit; presses the bell → Help, the report NEW, the bell dark. (c) A report arriving
while Saber's Help is open: try it with two pages of ONE browser context (shared storage) — Osprey files on page 2
while Saber's Help stays open on page 1. If the app does not show page 2's report on page 1 without a reload, write
NOT WALKED with that reason (a unit test holds it: `src/ui/msq-s3-reports.test.tsx`, "a report arriving while Help is
open"). (d) Kestrel (149's admin, not a master admin) opens Help: no Bug reports list, only "Your reports" if he has
sent one; his bell never lit by Osprey's.

**R5 — the plain-user round (bug-check order §7.0a) over what the fixes touched:** Help start to finish on a desktop and
a phone (open from the bar / ☰, empty Send refused with its words, Send, "Your reports", reload and sign in again,
Logout); the sign-off boxes on 149 with Hunter: the four boxes chosen, Publish day, the Signed line read on Edit
Schedule, View-only Sched and the Scheduler Board (opened and closed by ✓ Done); on the phone the same day read on
View-only Sched.

## What to hand back
Write your WHOLE report to `C:/Users/User/AppData/Local/Temp/claude/s/551298434042/scratchpad/rewalk-report.md`: a
table — item, verdict (PASS / FAIL / NOT WALKED with reason / RECORD), what the screen said, deciding pictures; then
every lead off-script; the lots, their run logs and error counts. Stop every server and browser you start. Commit
nothing; do not push.
