Opus 5.5 (claude-opus-5-5)

# Walker G's report — S2 card answers + the posting guard (chat 244's FULL check, 4 Dec 26)

His PC: Chromium started at 1.25, window 1536×730, nothing emulated. Frozen build `D:/wt/u6c-dist-3b1e19143` (bundle
`index-BSYqDXQl.js`, checked on every load); the OLD build `D:/wt/u6-dist-04d3d97a1` (`index-BiAznLCM.js`) only to write
the old store. Both served inside the browser. Scripts `raptor-port/scripts/handpass/n244/g/`; pictures
`raptor-port/docs/img/handpass/2026-12-04-msq-s2-u6c/g/`; logs `raptor-port/.tmp/n244-g/`.

(Written as the walk goes.)

## G0 — the old store, made on the OLD build (done)
On `index-BiAznLCM.js`, world `cards`, Saber, the Leave War's one-day sheet (⋯ → Post out): it opened on "✓ Overseas Sqn";
tapping the lit chip un-picked it (all three grey, line "On <date>: off the manpower, nothing else."), then Post out.
Four men: **Outlaw** (142 pilot, has a sign-in) 20 Jan 27; **Comet** (142 pilot, no sign-in) 1 Dec 26 — a date already
passed; **Widget** (142 ground crew — the "Personnel" group, no sign-in; 142's other ground crew are Cotter and Ratchet)
22 Jan 27; **Falcon** (149 WSO, no sign-in) 25 Jan 27. The saved records each read `poOutcome: "none"`. The store was read
out by the page's own storage (no write) and saved as `.tmp/n244-g/worlds/oldnone2.json` (441 keys); every later G step
lays it into the NEW build. (The first try at Comet pressed his cell with the page scrolled and opened nothing — a script
miss; redone in `g-g0-comet.mjs`.) Pictures: `G0-1-old-outlaw-none.png` (the old sheet, none lit), `G0-2-…`, `G0-3-…`,
`G0-4-…`.

## Results so far (each on the old store `oldnone2` laid into the NEW build, Saber, a fresh browser context per part)

- **G1 · F16 — PASS.** No console error, page error or failed request on any page. Admin → Users 142: Outlaw "posting out
  20 Jan", Widget "posting out 22 Jan" under Outgoing; Comet in People tagged "posted out 1 Dec"; the Leave War draws all
  three rows; Quals, Edit Schedule and View-only Sched draw their names; Admin → Squadrons reads; after a reload the same.
  No blank tag, no "undefined". `G1-1-users142-top.png`, `G1-2-users142-outgoing.png`, `G1-3-squadrons.png`,
  `G1-4-lw-142.png`, `G1-5-quals.png`, `G1-5-editsched.png`, `G1-5-viewsched.png`.
- **G9 · F47 — PASS.** From 142, "▾ 149 · 9 people" opens on People · 8 / Outgoing · 1 (Falcon "posting out 25 Jan") /
  Incoming · 1 (Heron "posting in 14 Dec"); 149's own page tags Falcon the same words. `G9-1-fold149-from142.png`,
  `G9-2-users149-own-outgoing.png`.
- **G2 · F17, F18, A7 (its first part) — PASS, with two RECORDs.** Outlaw's posted-out day (20 Jan 27) opens his sheet with
  three chips, none lit (the brief), line "On 20 Jan: off the manpower, nothing else.", "Undo post out" at the foot.
  PO from moved to 27 Jan → "Pick Overseas Sqn, Delete or SANS first." in amber, the box back on Wed 20 Jan 27, nothing
  saved (his Users tag still "posting out 20 Jan"). The same refused date again → the same sentence, once (L16). Then
  Overseas Sqn tapped → the sentence gone, "✓ Overseas Sqn" lit, line "On 20 Jan: archived, account suspended.", saved on
  the STANDING date; tapped again → stays lit; ✕ and reopen → Overseas lit; after a reload his tag reads "posting out
  20 Jan · Overseas Sqn" and the sheet opens on Overseas. No tap brings him back to none.
  RECORD (L16): with the sentence up, picking the standing date (20 Jan) leaves the sentence showing — still true advice,
  nothing saved. RECORD (L33, F38's sibling line — walker D's): a stored none's sheet still reads "off the manpower,
  nothing else." — the honest description of what is saved; shown to him with the picture. Keys on the lit chip (Space,
  Enter) changed nothing (the focus itself not proved — S6 is walker D's). Pictures `G2-1-outlaw-sheet-none.png` …
  `G2-8-after-reload.png`.
- **G3 · F19, A8 (old part) — PASS.** Widget (ground crew, no sign-in): two chips (no SANS), none lit; date moved →
  "Pick Overseas Sqn or Delete first." (no SANS named), box back on 22 Jan; Overseas tapped → lit, line "On 22 Jan:
  archived." (no account words — he has none); tapped three more times → stays lit; the date retried (29 Jan) → saved,
  tag "posting out 29 Jan · Overseas Sqn"; Delete → card "Delete Widget? On 29 Jan the app deletes him automatically…" →
  Cancel → Overseas lit again. `G3-1…G3-5`.
- **G4 · F20 — the stored-none part PASS; the "date passed" part FAIL (it is the same on the OLD build).** Outlaw: Delete →
  card "Delete Outlaw? On 20 Jan the app deletes him automatically, with his account. Days he flew keep his puck." →
  Cancel → back to none lit, no sentence, nothing saved (tag "posting out 20 Jan"). Delete → card → Delete → saved,
  tag "posting out 20 Jan · auto delete". `G4-1…G4-3`.
  Comet (1 Dec, passed): Delete → the card reads **"Delete Comet? On 1 Dec the app deletes him automatically. Days he flew
  keep his puck."** → Delete → he is deleted at once (gone from Users, People 57 → 56). F20 EXPECTED "deletes him now —
  the card's line said so first" (D1102, D287): the card speaks of a past date as if it were to come and never says
  "now". **Reproduced on NEW data, no old store:** world `cards`, Saber, Leave War, Ridge's 4 Dec → ⋯ → Post out → SANS,
  PO from Thu 3 Dec 26 → Post out (runs at once, "becomes SANS"); tap his 3 Dec → Delete → the card "Delete Ridge? On 3 Dec
  the app deletes him automatically…" → Delete → Ridge deleted at once. **The same presses on the OLD build give the same
  card** — so it predates this change. `G4-5-comet-delete-card.png`, `L1-1-ridge-sans-yesterday.png`,
  `L1-2-ridge-delete-card.png`, `L1-old-2-ridge-delete-card.png`.
  A lead, not a finding (to check against D287/D290): after the delete Ridge's row still stands on the Leave War grid with
  its PO hatch (`L1-3-ridge-on-war-after-delete.png`; Comet the same, `G4-6-comet-after-delete.png`).
- **G5 · F21 — PASS.** Outlaw's sheet → "Undo post out" → the sheet closes, he is back in People (58, Outgoing 3 → 2, no
  tag); then his 10 Dec → ⋯ → Post out opens on "✓ Overseas Sqn". `G5-1…G5-2`.
- **G6 · F22 — PASS.** Outlaw's 10 Dec (before his date) → ⋯ → Post out opens on "✓ Overseas Sqn"; PO from 15 Jan → Post
  out → his tag "posting out 15 Jan · Overseas Sqn" (the none replaced). Widget's 10–12 Dec dragged (mouse, ordinary
  speed) → the drag window → ⋯ → Post out opens on "✓ Overseas Sqn", two chips; PO from 10 Jan → Post out → tag "posting
  out 10 Jan · Overseas Sqn". Neither door opened with none lit or re-saved none. `G6-1…G6-5`.
- **G8 · F24 — PASS.** An LL leave placed on Ridge's 15 Dec, then Outlaw's none fixed to Overseas. Top-bar Undo → "Undid:
  placing and approving leave — the later posting stays; it isn't undone here." — the leave gone, the posting still
  Overseas; the second Undo is greyed (its title: postings "aren't undone here — use … the posting sheet's own Undo");
  Redo → "Redid: placing and approving leave". Outlaw's sheet at the end: Overseas lit. `G8-1…G8-2`.
- **G7 · F23 — PASS, Quals not read.** Comet (1 Dec, passed): his sheet opens none lit; PO from moved to 20 Dec → "Pick
  Overseas Sqn, Delete or SANS first.", box back on 1 Dec. SANS tapped → "On 1 Dec: becomes SANS." saved; the war's row
  reads "Comet SANS"; Users "posted out 1 Dec · SANS"; the bell one line "Posted out · now SANS", the same once after a
  reload. In a fresh context Overseas tapped → "On 1 Dec: archived." (no sign-in, so no account words); Users "Archived ·
  1", People 56; bell one line "Posted out · archived", once after a reload. His Quals row was not read properly by the
  script (only his name) — NOT WALKED for Quals. `G7-1…G7-8`.
- **G10 · F99 — FAIL on the scenario's EXPECTED; for the host to judge against D163.** A fresh browser (no world laid —
  the seed): 142 People · 61, "▸ 149 · 10 people", the only posted-out man is **Torch**, tagged "posted out 13 Jan" with
  no outcome; his saved posting (read from the store) holds `to: 2026-01-12` and **no outcome at all** — a seeded posting
  with no choice. No sheet of his can be opened: the Leave War draws no row for him in either period, so no person can
  touch it through a posting door. D163 (OIL page, "Settled") keeps "a demo man still flying after his posting out" as
  demo data — this may be that man. `G10-1-seed-users.png`, `G10-3-seed-lw-top.png`.
- **G11 · F34, F45, A13, A14, H1 — the day passing, DATE PAST MIDNIGHT by the test browser's clock** (Playwright's clock
  installed at the real now and moved with the page left open — a stand-in; world `cards`, Saber). Script `g-d.mjs`.
  - **F45 / A13 / S3 — PASS, boundary RECORD.** On 4 Dec, through the one-day sheet in 149: Harrier Overseas 5 Dec, Condor
    SANS 5 Dec, Merlin Delete 5 Dec (card "Delete Merlin? On 5 Dec…" → Delete), Raven Overseas **4 Dec (today)**. Raven ran
    at once (Archived · 1). From 142 "▾ 149 · 8 people": People · 5 / Outgoing · 3 (Condor "posting out 5 Dec · SANS",
    Harrier "… · Overseas Sqn", Merlin "… · auto delete") / Incoming · 1 (Heron); 149's own page and Admin → Squadrons
    ("149 · 8") agree. RECORD (S3): the boundary is "today runs now, tomorrow is a date to come" — all three places agree.
    Day moved to 5 Dec 00:01 **with Users on screen and the fold open, no reload**: the fold turned by itself to "149 · 6
    people", People · 6 (Condor kept, as SANS), no Outgoing, Incoming · 1; Squadrons "149 · 6"; 149's own page People · 6,
    Archived · 2, Merlin gone. Day moved to 14 Dec **with the Leave War on screen (Users hidden)**, then back: "▾ 149 · 7
    people" one list (Heron in, no headings — D3166's "one list where nobody is"); 142 People · 60 with Basher in;
    Squadrons 142 · 60, 149 · 7. Day moved to 5 Jan 27 with Users on screen: Cinch archived (Archived · 1).
    `G11-1…G11-6` (the fold pictures show the fold's top; the parts are in the run's record `.tmp/n244-g/g-d.json`).
  - **H1 — PASS on the sum; RECORD / SHOW HIM on what the fold leaves out.** At 5 Jan 27 Mako (150's only admin, Overseas
    4 Jan) is held: 150's own page "People · 1" with the amber line "Mako is 150's last admin. The posting waits until 150
    has another admin."; Squadrons "150 · 1 person"; from 142 "▾ 150 · 1 person", one list, Mako "Pilot · CAT B · admin" —
    the sum adds up (1 = 1). But the fold draws **no hold line and no posting tag** for him, where his own page draws the
    amber line (`H1-1-j5-142-fold150.png` beside `H1-3-j5-150-own.png`). The same shape for Condor after his SANS date:
    his own page tags him "posted out 5 Dec · SANS", the fold's People row shows no tag (`G11-4-d5-149-own.png` beside
    `G11-3-d5-fold149-no-reload.png`). D3166 names the tags under Outgoing/Incoming only — a case of his words no ruling
    settles; shown to him.
    And the H1 shape seen on the old store (not a fault — explained on screen): 142's own page and its fold read People · 57
    + Outgoing · 3 = 60 while the heading and Squadrons say "142 · 58": the two men still in People with a passed date
    (Torch "posted out 13 Jan", Comet "posted out 1 Dec") are counted in "People · 57" but not "as of today"; each wears his
    "posted out" tag, so the gap is visible (`H1-0-oldstore-142-squadrons-vs-users.png`). RECORD.
  - **A14 — PASS (partial).** The three 149 postings saved on 4 Dec; the store read out; the app closed; reopened in a new
    browser on 5 Dec 08:30 laid from that store. Saber, landing on 142 first: "▾ 149 · 7 people" (People · 7, Condor kept;
    Harrier archived, Merlin deleted), Squadrons "149 · 7", 149's own page the same, Condor "posted out 5 Dec · SANS".
    Saber's bell: nothing new (his home is 142). Signed out, in as Kestrel (149's admin): his bell holds "Posted out · now
    SANS", "Posted out · archived", "Posted out · deleted" — once each; back as Saber, nothing added. Not done: a reload as
    Kestrel to prove the bell lines stay single. `G11-7…G11-9`.
  - **F34 part 1 — RECORD.** Merlin's Delete posting (5 Dec) with his sheet left open across midnight: when the day turned,
    the posting ran (Merlin deleted, 149 People 9 → 8) and **the sheet closed by itself** — no sheet with chips left on a
    deleted man, so no chip could be tapped (`F34-1…F34-2`).
  - **F34 part 2 — FAIL on the scenario's EXPECTED; the same on the OLD build (predates this change).** Raven's one-day sheet
    on 5 Dec with Delete picked and PO from 6 Dec, left open across midnight to 6 Dec: the line still reads "On 6 Dec the
    app deletes him automatically…"; Post out → the card **"Delete Raven? On 6 Dec the app deletes him automatically. Days
    he flew keep his puck."** — never "now" (EXPECTED: "the card must say it deletes NOW", F34). Cancelled, nothing saved.
    Opened fresh (no clock move) with today's date the card says the same "On 4 Dec the app deletes him automatically…", on
    the NEW build and on the OLD (`F34-6-NEW-…`, `F34-6-OLD-…`). It is the same fault as G4's: **the Delete card never says
    the man goes now when the date is today or already past.** Presses: world `cards`, Saber, pick 149, Leave War, Raven's
    4 Dec → ⋯ → Post out → Delete → Post out → read the card. (`F34-4…F34-5`.)
- **G12 · F35, A10 — PASS.** Ranger (142 member; View of 149 and 150): his own day, another man's day and Cinch's posted-out
  day open nothing — no posting sheet, no ⋯ (bidding is closed); picking 149 (View) leaves only View-only Sched and Help.
  Hunter (142 admin, Plan of 149): 149's Falcon → ⋯ → Post out opens on "✓ Overseas Sqn"; posted 1 Feb → tag "posting out
  1 Feb · Overseas Sqn"; picking 150 (View) leaves only View-only Sched and Help. Saber posts everywhere (all runs above).
  `G12-1…G12-3`, `G12-5…G12-6`.
- **G13 · F15, A11 — PASS.** Mako, 150's only admin (Saber, pick 150). One-day sheet, PO from today: the amber "Mako is 150's
  last admin. The posting waits until 150 has another admin." shows before Post out, "✓ Overseas Sqn" still lit
  (`G13-1`). His existing posting moved to today: held whole — the same amber line on the sheet, as a passing note and on
  his Users row; nothing archived (`G13-3`, `G13-4`). Delete → card "Delete Mako? On 4 Dec the app deletes him
  automatically, with his account…" with amber "He is not deleted until 150 has another admin." → Delete → he stays, Delete
  lit, nothing deleted (`G13-5`, `G13-6`). Kestrel's row on 150 offers none / view / plan only — no admin line; so a second
  150 admin was made by "+ Add a person" on 150 (disposable "Walkadm", sign-in "wkadm@mail", role admin — "Walkadm added —
  wkadm@mail can sign in now"): Mako's held posting then ran — he is archived (Archived · 1), People · 1 is Walkadm — and
  after a reload still Archived · 1 (ran once). Saber's bell on 142 said "Nothing new"; 150's bell lines not read.
  `G13-9…G13-11`.
- **G14 · A38 — posting part PASS; access part FAIL (the same on the OLD build).** `?savefail` (his D1666 switch — a stand-in).
  Kestrel posts Harrier Overseas 1 Feb: the band "Not saved — keep this page open · Retry" shows under the top bar, no
  "saved" note; Users' search row sits below the band (band 56–92, search row 105–141 — nothing covered). Picking 150:
  "Blocked: press Retry to save your changes, then pick 150." Retry in that tab fails again (the switch refuses every save
  in the tab, so "Retry once storage can succeed" is NOT WALKED). `G14-1…G14-3`. **Saber gives Outlaw View of 149 on Users
  → Save: the band says "Not saved" and at the same moment the passing note says "Saved"** (`G14-4-access-save-savefail.png`,
  the "Saved" note by Ratchet's row; A38 EXPECTED "the app does not imply the change is durably saved"). The OLD build does
  the same (`G14-5-OLD-access-save-note.png`) — it predates this change. Presses: `cards`, open with `?savefail`, Saber,
  Admin → Users, Outlaw's row → Access to 149 "view" → Save.
- **F98 (if time) — RECORD.** Users and the Leave War in Chromium's print look (print media emulated, a PDF made by the
  browser, `.tmp/n244-g/F98-*.pdf`) with stored nones, Overseas, SANS (Ridge) and Delete (Ranger) postings: drawn as on
  screen, tags as on screen (`F98-1…F98-2`). WebKit's print is not drivable here — his look.

## Findings (each the host reproduces)
1. **FAIL, predates this change — the Delete card never says "now".** On a Delete with PO from today or already past, the
   card (and the line) read "On <date> the app deletes him automatically…", and pressing Delete deletes him at once.
   Seen on the existing sheet (Comet, stored none; Ridge, new data SANS 3 Dec) and the one-day sheet (Raven, today; and
   across midnight). Same words on the OLD build. Source of the EXPECTED: F20, F34 (D1102, D287). Pictures
   `G4-5-comet-delete-card.png`, `L1-2-ridge-delete-card.png`, `L1-old-2-ridge-delete-card.png`, `F34-5-…`, `F34-6-NEW-…`,
   `F34-6-OLD-…`.
2. **FAIL, predates this change — "Saved" while "Not saved".** An access Save on Admin → Users under `?savefail` raises the
   "Saved" passing note under the "Not saved" band (A38). `G14-4`, `G14-5-NEW-…`, `G14-5-OLD-…`.
3. **FAIL on F99's EXPECTED, for the host against D163 — the seed's Torch** has a posting with no outcome stored; no sheet
   of his can be opened (no row on the Leave War). `G10-1`, `G10-3`.
- RECORD / SHOW HIM: the fold leaves out the posted-out tag and the last-admin hold line his own page draws (Condor, Mako);
  the stored none's sheet still reads "off the manpower, nothing else."; the refusal sentence stays when the standing date
  is picked again; the boundary "today runs now".
- Leads, not findings (to check): a deleted man's row stays on the Leave War grid with its PO hatch (Ridge, Comet, Merlin) —
  read against D287/D290 first.

## What was NOT walked
- Quals for Comet after SANS (G7) — the script read only his name; G13's 150 bell lines; a reload as Kestrel in A14;
  A38's "Retry once storage can succeed" (the switch refuses every save in its tab); WebKit print (F98).
- Nothing on G's run was cut for time.

## The lessons the scenarios name
- L1 (state × reading): the stored none met on all three doors and every outcome after it (G2–G8) — each reading pictured.
- L10 / L29 (the day turned with the page open; hidden and shown): F45, A13 — the fold, own page and Squadrons followed
  without a reload; once with Users on screen, once with it hidden. Chromium only (G is the PC).
- L16 (refusal then retry): the same refused date gives the same sentence once; the standing date leaves it up (RECORD).
- L18 (print): Chromium's print look only.
- L23 / L32 (each place's rule side by side; readings): the fold against the own page — tags differ for held and SANS-run
  men (RECORD / SHOW HIM).
- L33 (words read as their reader): the Delete card's "On <date> … automatically" for a date already come — finding 1;
  "Saved" under "Not saved" — finding 2.
- L48 (counts a day past each kind of posting date): no outcome (Comet, Torch), SANS (Condor), held (Mako), Overseas and
  Delete — every count agreed with what is on screen; the gaps are explained by visible tags.
- L3, L5, L15, L47 (A38): the band moves the page down, covers neither the search row nor a choice; L47 not applicable on
  the PC.

## Scripts (all under `raptor-port/scripts/handpass/n244/g/`)
`g-lib.mjs`, `g-probe.mjs`, `g-g0-make.mjs`, `g-g0-comet.mjs`, `g-a.mjs`, `g-probe2.mjs`, `g-probe3.mjs`, `g-b.mjs`,
`g-c.mjs`, `g-probe4.mjs`, `g-d.mjs`, `g-probe5.mjs`, `g-e.mjs`, `g-f.mjs`, `g-probe6.mjs`, `g-g.mjs`. Worlds:
`.tmp/n244-g/worlds/oldnone2.json` (the old store), `closed-d4.json` (A14). Every browser was closed at each script's end;
no server was started (served inside the browser).

Walk: 103 pictures (3 of them probe pictures, names starting "_") · 34 scenarios walked (G0–G14 with F15–F24, F34, F35,
F45, F47, F98, F99, A7, A8, A10, A11, A13, A14, A38, H1) · 3 open findings (two predate this change; one for the host
against D163).
