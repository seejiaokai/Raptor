# Chat A282's FULL check — the walk's scenarios, Astra's and Fable's lists combined (5 Dec 26)

**What this is.** The one walk plan for the two jobs joined on `claude/msq-b1-rest-282` (Job A: the sign-in line, D2952;
the `?savefail` switch, D1666 / D2205 M2. Job B: the bell's steps BL0 and BL1, D2624, D2638, D2652, D2730 Q1, D2731).
Two scenario designers, each blind to the other and neither the builder: **Astra** (GPT-6 Astra, 45 scenarios, A1–A45)
and **a fresh Fable** (claude-fable-5-2, 46 scenarios, F1–F46, its tables A–D). Combined by the walk lead's preparer (a
fresh Opus helper of chat A282), who read neither code reader's report. The sheet: `docs/handpass/2026-12-05-msq-b1-rest-282.md`.
The scripts: `scripts/handpass/a282/` (one per lot; each asserts the RIGHT behaviour, PASS = correct).

**How the two lists overlapped.** Of Astra's 45, 30 have a twin in Fable's list (merged, both numbers given); Fable's
list carried 9 the other did not (F2's control, F10, F19's column, F21's pick, F22, F24, F25–F26's colours, F29's
measure); Astra's carried 8 the other did not (A1's control run, A9's re-link, A19's "opened input", A23–A26, A29–A33's
other line kinds, A42's 125%). Each kept or merged below; set aside ones are listed last, each with its reason.

**Every EXPECTED names its source** — a ruling quoted, a contract line, "as today" with its control (the same script run
on the base build, `--dist <base build>`, into its own folder), or two places that must agree. An expectation resting on
a reading (a)–(i) of the read brief, or with no source, is **RECORD — the reading's case, shown to him**, with a case on
each side. **KNOWN before the walk** (the host's fix round): (i) a man WITH a Show row and one squadron switched on, shown
a line about him from another squadron, keeps today's grey "149" after the name (C34, C27's twin) — written to the
fixed behaviour, **expected to FAIL on the dry-run build 72408e166**; (ii) the save rule will refuse a new squadron row
with no starting slot — not reachable by a control, not walked.

**Sizes.** Every MUST at desktop 1536x864 (Chromium) unless its lot says; the phone at 402x874 in WebKit (an iPhone's
engine and letters) where marked "phone"; his PC's 125% in a Chromium STARTED at 1.25 (lot L5 "z").
**The world.** Fresh profile, real storage (never `?fresh=1`); first boot: 142 and 149, Saber `ad` (master admin, 142),
Hunter `ad2` (admin 142, no Plan of 149), Kestrel `ad9` (admin 149), Ranger `us` (member 142), Osprey `us9` (member 149);
Merlin, Harrier, Condor, Falcon, Gannet, Heron, Raven, Shrike of 149 with no sign-in. 150 and Mako made by Saber through
"+ New squadron" and "+ Add a person". Every other person, sign-in, request, input and squadron made through its control.

## The lots (each in its own fresh profile — lots can run at once, two at a time on his PC)

| Lot | Script | Scenarios | Time (dry run) |
|---|---|---|---|
| L1 the sign-in line | `lot1-signin-line.mjs` | C01–C15 | ~9 min |
| L2 `?savefail` | `lot2-savefail.mjs` | C16–C25 | ~6 min |
| L3 the bell's numbers | `lot3-bell-numbers.mjs` | C26–C40 | ~8 min |
| L4 colours and Show | `lot4-colours-show.mjs` | C41–C49 | ~1.5 min |
| L5 measured, three sizes, beside the drawings | `lot5-measure.mjs` | C50–C54 | ~5 min (d, p); ~7.5 with z |
| L6 plain-user rounds, every page, keyboard, midnight, breaks | `lot6-plain-round.mjs` | C55–C60 | ~8.5 min |
| H by hand (the host's walker) | — | C35, C61 | — |

## L1 — the sign-in line (Job A; D2952, D2251, D2319, D2730 Q8, D148, D2266)

- **C01 MUST = F1 = A2.** Kestrel, Admin → Users → Merlin (no sign-in) → `merlin@mail`, Role Admin → Give sign-in. EXPECTED:
  note "Merlin can sign in now" and Undo "Undo — giving a sign-in" (as today — the control is C03's same press as Member);
  Merlin's bell lit before pressed, ONE unread line telling him he was made an admin, naming Kestrel (D2952 *"A man already
  on the roster given a new sign-in as an admin is told on his bell"*; D2251); one squadron: no Show row, number or column
  (D2624 *"with one squadron shown, no numbers, as today"*); a tap opens nothing, page/squadron unchanged, line read (as
  today, own-account tap — D2309 *"a tap on it opens nothing"*); Kestrel's and Osprey's bells gain no line about it.
  **RECORD (reading (c)):** the line's exact words — D2952 quotes "Made an admin · <who>", the build writes "Made an admin of 149 · Kestrel".
- **C02 MUST = F2 (+ A28's Role half).** Control: Osprey made an admin by the Role box. EXPECTED: "Made an admin of 149 ·
  Kestrel" (D2319, as today); **two places that must agree:** C01's line and C02's, letter for letter but for name and day
  (D2952 *"as a Role change tells him"*).
- **C03 MUST = F3 = A4 (Give sign-in half).** Harrier given a MEMBER sign-in → his bell dark, "Nothing new" (D2952 *"as an
  admin"*; D2251 has no "given a sign-in"); then Role → Admin → exactly one line, never two.
- **C04 MUST = F4 = A3.** A stranger `falcon@mail` asks for 149 as Falcon (pass "Waiting for an admin", as today); Kestrel's
  lit bell's press goes to Admin → Users "Waiting for access" (as today); Give access → On the roster → Falcon → Admin →
  note "falcon@mail can sign in now"; Falcon lands in the app, ONE unread "Made an admin" line naming Kestrel (D2952
  *"Built with the writers (Add a sign-in, Approve a request)"*). Member twin: a second stranger approved On the roster as
  Member (Gannet) → dark, "Nothing new". **RECORD (c)** the words beside C01's. SHOULD (F4 tail, by hand): a typed callsign
  that is not the roster's spelling, the man picked by hand.
- **C05 MUST = F5 = A6.** Heron given an admin sign-in → Undo: note "Undid: giving a sign-in", row back to "no sign-in"; a
  second window of the profile: `heron@mail` meets the Request access card (two places agree); Redo → his bell EXACTLY
  one unread line (data-model §11 Notice *"an Undo takes the step's line away by its verified replay"*; D2952).
- **C06 MUST = F6 = A7 — RECORD (reading (d), shown to him).** Raven given an admin sign-in; window 2 Raven reads the line;
  window 1 Undo then Redo; window 2 reloaded: RECORD Raven's bell. Other side: Osprey's Role change read, then Kestrel's
  Undo → RECORD (contract: *"writes the opposite line inside the restore where he had read it"*). Between Undo and Redo
  Raven cannot sign in — said on the picture. Astra's limit kept: a stale second tab is not proof the first tab knows of
  the read (walk-scripts §3); a FAIL here is reproduced in one tab before it is filed.
- **C07 MUST = F7 = A6 (approval half).** Shrike approved as Admin → Undo ("Undo — giving access"): the request waits again,
  his row has no sign-in (contract *"the request waits again"*); RECORD whether Kestrel's bell lights again; RECORD the card
  `shrike@mail` meets between; Redo → the request gone, one line.
- **C08 MUST = F8 = A8 — RECORD (reading (b), shown to him).** Viper added with an admin sign-in in one step (note "Viper
  added — viper@mail can sign in now", Undo greyed with its tooltip — as today); a stranger approved as New person, Admin;
  each bell RECORD; the other side is C01 (a man already on the roster: told).
- **C09 MUST = F9 = A5.** Hunter given Plan of 149: on Condor's no-sign-in row "Admin" is greyed with "Only 149's own admins
  or a master admin can make an admin of 149." (D2730 Q8 *"only a squadron's own admins or a master admin make a man its
  admin, no Plan holder"*); Saber, 149 picked, gives Condor an admin sign-in → the line names 149 and Saber, not 142.
- **C10 MUST = F10 (+ A20).** Merlin given Plan of 142 → his foot "Show 149 142" both on (D2730 Q1); his own account's lines
  no number (D2624 *"His own account's lines … still wear none"*; D2319). **RECORD:** a list of own-account lines only — is
  a column kept (the contract draws none; unsourced in his words — builder's departure 2).
- **C11 MUST = A9 = F39(ii) — reading (a).** Typing a sign-in another man holds (`ad9`) onto a new man's row: no control moves
  Kestrel's sign-in (D2266 *"No control on Admin → Users moves a sign-in from one person to another, for now"*) — `ad9`
  still signs in as Kestrel; RECORD what the row said. A true re-link has no door on screen: NOT WALKABLE (both designers).
- **C12 MUST (phone) = F1/F4 phone = A39 phone.** C01 and C04 at 402 WebKit: one line; the panel spans the screen inside the
  app's 8px gutter (as today — the dry run's picture); no words cut or off screen.
- **C13 SHOULD = F40 = A2 tail.** A double press on Give sign-in → one line, never two (D2952).
- **C14 SHOULD = F39(iii) — RECORD.** An admin sign-in Suspended before he ever signs in, then Enabled: the lines and their
  order when he first signs in (D2251 *"a suspended man reads it once enabled again"*).
- **C15 SHOULD = F39(iv).** "Master admin" greyed on a no-sign-in row (as today).

## L2 — `?savefail` (Job A; D1666, D2205 M2, D1657/D1664)

- **C16 MUST = F11 = A10 (desktop AND phone).** A never-opened profile, `?savefail`: no band on the card before anything is
  done; the first sign-in completes, never stuck at "Signing in…" (D1666 *"so the "Not saved" band, its Retry and the
  pass's "Not sent yet" can be seen on his own iPhone"*). **RECORD (reading (e), shown to him):** 30 s idle and four pages
  with no change — does the band ever appear by itself (the other side: C17, a person's change).
- **C17 MUST = F12.** One change → "Not saved — keep this page open" with Retry (D1666; the failed-save contract); Retry
  refused again (D1666's recorded reading); the band on every page; a reload: the change gone, sign-in at once (D1666
  *"reading what is saved still works"*).
- **C18 MUST = F13 = A11.** A profile that has opened the app: a kept change still there under the switch; a new change → the band.
- **C19 MUST = F14 = A12 (fresh and opened-before).** A stranger's request under the switch: the pass "Not sent yet", never
  "Waiting for an admin" (D1657/D1664), band and Retry on that screen; a double press on Request access and Retry twice
  change nothing; a plain window: "Nobody is waiting for access.", Kestrel's bell dark (D1666 *"nobody else is touched"*).
- **C20 MUST = F15 = A13.** (a) no change, sign out, sign in → straight through. (b) a change, sign out, Ranger signs in →
  held (D2205 M2 *"a sign-in on a tab whose last person's save is still waiting is held until that save lands"*) — **RECORD
  the card's words, shown to him** (under the switch the save never lands: a dead end until the link is opened again);
  opening the link again gets him in.
- **C21 MUST = F16 = A1 = A14.** The plain address: no band at any moment, a change kept after a reload, sign-out/in at once,
  the pass "Waiting for an admin" (D1666 *"without it the app saves as always"*; the read brief *"Without the switch nothing
  may change"*). **As today:** the same lot run on the base build into its own folder, results compared (the control C of
  A1). Near misses: `?savefailx`, `?nosavefail` save (PASS); `?savefail=1`, `?x=1&savefail` RECORD.
- **C22 SHOULD = F41(i).** Sign-in pressed the instant the card appears → not stuck.
- **C23 MUST = A14 = F41(iv).** Two windows of one profile, one with the switch: only that tab refuses; the plain tab keeps
  its change after a reload (D1666 *"in the one tab opened with it"*).
- **C24 SHOULD = F41(vi) = A40 tail — RECORD.** Under the switch a Show press and Mark all read: the band?; after a reload,
  lines unread again, the switch as saved?
- **C25 SHOULD = F41(vii) — RECORD.** Give sign-in under the switch: does the screen claim "can sign in now" for a refused save.

## L3 — the bell's numbers (Job B; D2624, D2638, D2652 N1, D2730 Q1/Q4, D2202, D2198)

- **C26 MUST = F17 = A18.** Kestrel (one squadron), Saber gives Hunter Plan of 149: "Hunter / Given Plan of 149 · Saber", no
  Show row, number or column (the page's "Not drawn": *"The bell with one squadron shown: no numbers at all. It is today's
  bell"*); **RECORD (reading (h), shown to him):** no "142" after Hunter (D2638 names Hunter's home number, drawn only with
  more than one shown — other side C32); the tap opens 149's Admin → Users at Hunter's row, in sight before anything is
  pressed (D2730 Q4).
- **C27 MUST = F18 = A19.** Ranger (member): no Show row, no column, no colour; his 142 line no number; a 149 input naming
  him (made by Saber with 149 picked, if its form offers a 142 man — else NOT WALKED, recorded) wears the GREY "149"
  after its name, never coloured (D2202 *"each line shows which squadron it is from"*; as today); dot blue.
- **C28 MUST = F19 (+ A15's two-on).** Hunter, Plan of 149: foot "Show 142 149" both on (D2202, D2730 Q1); every line not
  about his account numbered (D2624), his account's lines none, one name column (D2319; the page); numbers PAINTED 142
  orange `#F28C28`, 149 gold `#D4AF37`, each = its Show button (D2638); dots the app's blue `#3BC6E8` (D2638).
- **C34 MUST = F27 = A19 (other half) — KNOWN, expected to FAIL on the dry run.** Hunter, 149 switched off, a 149 input
  naming him: the line stays (BL0's pin, *"never of a line about him"*) and keeps today's grey "149" after the name (D2202;
  the host's fix (i)). With two on, a 150 line on a bell with no 150 button: RECORD its number and colour (F27, by hand if
  no door makes it).
- **C38 MUST = F34.** Kestrel given Plan of 142 by Hunter: Show "149 142", 142 ON (D2202), his "Given Plan of 142…"
  unnumbered; ended: no Show row, no numbers, his "Plan of 142 ended · Hunter" there.
- **C29 MUST = F20 = A15/A16.** Saber 142 on → +149 → +150 → 149 off → 150 off → 142 off → back. EXPECTED: start no numbers
  (D2624, D2198); 149 on: every line numbered, 142's too (D2624); 150 on: three colours, 150 blue, no two alike (D2652 N2);
  149 off: its lines leave, the rest keep numbers; one on: no numbers; Undo's tooltip unchanged (BL0's pin, D2731 Q3d).
  **RECORD (g):** the OFF button's look (step-0 Q4: A grey as today, B dimmed); **RECORD (h):** 142's button with one on —
  orange (step-0 read) or the app's cyan (contract); all off: list, foot, light.
- **C30 MUST = F21 = A15 picks.** Pick 142 / 149 / 150 / 142: the same list, order, numbers, colours, dots, Show order, "↓ N
  more" (D2624 *"whichever squadron is picked, so nothing changes meaning at a pick"*).
- **C32 MUST = F23 = A27.** Saber three on: "[149] Kite [142] … Given Plan of 149 · Saber" and "… Plan of 149 ended ·
  Kestrel", the after-name box in 142's orange (D2638 *"Hunter's home number after his name wears 142's colour too"*; D2652
  N1); "[150] Hunter [142] … Given Plan of 150 · Mako". RECORD (F23 tail, by hand): Mako given Plan of 149 on Hunter's bell — "150"'s colour.
- **C36 MUST = F31 = A27 tap.** The 149 Plan line → 149 entered, its Admin → Users at the man's row, in sight (D2730 Q4); the
  bell reopened: the same numbers and colours.
- **C31 MUST = F22 = A21.** A read line keeps its number AND colour (the page *"Once read: each number keeps its colour"*;
  e3d2); Mark all read: bell dark, "Mark all read" gone, Show row stays.
- **C37 MUST = F33 = A21.** 149 off → Mark all read → 149 on: its lines STILL unread, the bell lights; off → dark (BL0's pins;
  the contract *"a line switched off is neither listed, counted, lighting the bell nor marked read"*).
- **C33 MUST = F24 = A17.** Kestrel "Show 149 142 150", Mako "Show 150 142 149" (D2730 Q1 *"home squadron first in every list
  of squadrons, one order everywhere"*); the Schedules menu agrees; a colour is the squadron's (D2731 Q3).
- **C39 MUST (RECORD) = A20** — carried in L1's C10 (a list of own-account lines only).
- **C40 SHOULD = F42(iii) = A22 — RECORD.** The member view with two on: Show row, numbers, lines; back to admin view: exactly as before.

## L4 — colours and Show (Job B; D2638, D2652 N2, D2731 Q3, D2952 first admin)

- **C43 MUST = A35 Cancel.** "+ New squadron" Cancel → nothing made (Squadrons, the Schedules menu).
- **C41 MUST = F25 = A35.** 150 arrives blue (D2638 *"142 orange, 149 gold, 150 blue"*), 142/149 unchanged; 145 then: Show
  "142 145 149 150", a fourth colour, 149's and 150's unmoved (D2652 N2); **RECORD** 145's colour (a picture for him);
  Kestrel (150's first admin): "Given Plan of 150 …" and NO "Made an admin" (D2952 *"+ New squadron's first admin keeps its own lines"*).
- **C42 MUST = F26 = A35 Undo.** Undo ("Undo — adding a squadron"): 150 gone from Show and the menu, others' colours kept;
  Redo: 150 back blue; Undo then 151: **RECORD (f)** 151's colour; no two alike at any step (D2652 N2). RECORD (F26 tail, by
  hand): a line that was 150's after the Undo.
- **C44 MUST = F28 = A36.** A reload keeps Saber's own Show choices and colours (BL0's pin); Hunter in a second window: the
  same colours (D2731 Q3c *"the same on every screen until someone picks his own"*); Saber's switches never move Hunter's (D2198).
- **C45 MUST — RECORD (reading (f)) = A36.** A second profile making 145 before 150: each one's colour, beside C41.
- **C46 SHOULD = F46(i) = A21 break.** Ten rapid presses on one Show button: button, list and saved choice agree after a reload.
- **C47 SHOULD = F45 = A43 — RECORD.** Eight or more squadrons, a 12-character number: every starting colour (pictures, no
  expected values — the step-0 read *"show the first eight"*); no two alike; the Show row one row (D2321).
- **C48 SHOULD = F46(vii).** Save on "+ New squadron" pressed twice → one squadron.
- **C49 SHOULD = F46(v) — RECORD.** Two windows (Saber, Hunter made a master admin) each making a squadron, the second stale:
  colours and any refusal; no two alike (D2652 N2).
- Set aside: F46(vi) (Undo in one window, make in another, Redo) — NOT REACHABLE as a two-device case in one profile without
  planting; the gate's refusal is a unit proof (the build report's `slotBreach` tests) — the host may run it by hand.

## L5 — measured, three sizes, beside the drawings (lessons 9, 11, 23b, 27, 31)

- **C50 MUST = F29 = A37.** Hunter, 142/149/150 on, a list of every row shape the doors make (Plan lines with home numbers,
  own-account lines, a long callsign), at 1536, 402 WebKit and 125% started: every bold name at one left edge (±0.5px),
  every box one width with its number centred, 7px box→name (the drawing script's measure, ±1), nothing before the box but
  the dot (BL1 exactly *"the names start in one column (as wide as the widest number shown)"*; e3d, e3h); the age kept on the
  title's row inside the list. RECORD: a wrapped title's second row.
- **C51 MUST = F32 = A23.** "↓ N more" counts down while scrolling and goes at the end (as today); a line scrolled into sight
  has its number, colour and the same edge; the page behind never scrolls (D686); the Show row one row that slides (D2321),
  Saber with six squadrons on. (The thirty-line cap: RECORD only if reached — A23's "beyond thirty" by hand.)
- **C52 MUST = F36 = A37.** The build beside e3d-d, e3h-d, e3d2-d (desktop) and e3d-p, e3h-p (phone), side by side — **NOT
  COMPARED by the drawing check** (no part list for the bell exists: a MISSING the sheet names); the host compares by eye and
  names each difference over ~2px to him (D1424, D1494); the OFF button's grey is a departure never drawn (F5).
- **C53 SHOULD = F43 = A42.** At 125% started: the column one edge, boxes not clipped, Show row one row (run as size "z").
- **C54 MUST (lesson 23b, 27).** The Show buttons one height and on one line, phone and desktop.

## L6 — plain-user rounds, every page, keyboard, midnight, breaks

- **C55 MUST = F35 = A34 (desktop AND phone).** Hunter: the bell from View-only Sched, Edit Schedule, Inputs, Quals, Logic,
  Leave War, Tracker, Help, Admin and the Scheduler Board's own bell: the same list everywhere (two places that agree); it
  hangs from the bell pressed; Escape and a press outside close it; on the board it stands on top. Astra's covering windows
  (full-screen OIL tracker, Insights): where no bell shows, RECORD "no bell available" — by hand.
- **C56 MUST = F37 = A40 (Hunter phone, Saber desktop).** Lit on arrival; 149 off/on brings back the same list; a tap on the
  Plan line opens 149's Users (proved on screen first); back; Mark all read; closes by its own button and Escape; signed out,
  Ranger on the same tab sees nothing of the last person's.
- **C57 MUST = F38 = A39 (Kestrel).** Find, open/Cancel, "What each role allows", a member sign-in, an admin sign-in, a rename,
  a Role change and back, + Add with and without a sign-in, each request door (On the roster, New person, Refuse); each
  man's bell after: what D2251 lists and nothing twice; a rename adds nothing.
- **C58 SHOULD = F40 = A3/A39 breaks.** A double press on Give access → one line; Back / Forward after the note — RECORD.
- **C59 SHOULD = A41 = F43 keyboard.** Enter opens the bell, Tab reaches a Show button, the ring PAINTED cyan (D1646; BL0's
  pin), Space toggles, Escape closes and the keys return to the bell.
- **C60 SHOULD = F44 = A38 — RECORD (reading (i)).** The clock 23:58:30 running, the bell open across midnight: no line changes
  its numbers; the ages RECORD. The man-moves half: NOT WALKABLE (Transfer to Sqn not built; F44's Post out "To squadron"
  route left to the host by hand).

## H — by hand, the host's walker (each line kind's NUMBER; things no script here makes)

- **C35 MUST = F30 = A24, A25, A26, A29, A30, A31.** One line of each kind made through its own door — an input changed or
  deleted by another admin ("That input is gone"), a holiday's OIL line, his own leave decided and taken back, Bidding open
  / closed, a man posted out and "Undo post out", a posting that could not run (only by a real sequence), SANS lines —
  with two or more on: RECORD the number each wears and its colour, against D2624's one sentence (*"every line of a
  squadron wears that squadron's number"*; his own ACCOUNT's lines none); each read as its reader (lesson 33): does a
  number in front still tell him what is his and what is his squadron's. Unsourced cells (his own leave, his SANS lines,
  bidding) are RECORD. The words and the taps of each kind are carried by BL0's pins (`msq-s3-asis.test.tsx`: *"a line of
  each kind reads as noticeWords gives it (ten kinds)"* and the tap pins) — on screen only the number is new.
- **C61 MUST = A32, A33, F42(i)(ii) — as today.** What takes the bell's press before the list: a waiting request of a squadron
  switched on (Saber's 149 off: dark; on: lit, the press to 149's Users), a bug report (RECORD with 149 on and off — BL4's,
  not built here), his own OIL question — each the control of today, unchanged by this build.

## Set aside — each with its reason (the order's §7.0)

- **A28's other families** (suspend/enable, View, master admin lines' words): their words are unchanged by this build and
  pinned (BL0 *"the words themselves"*); their NUMBER on a two-squadron bell is C10/C28's "own-account: none" — carried.
- **A45 / Fable's list C:** his real iPhone — the sheet's "what only his iPhone can show".
- **F46(vi):** see L4.
- **A7's "recipient read, original Undo aware"**: not walkable through one profile's controls (both designers); C06 records it.
- **A38's man-moves half, F44's move**: not walkable (no Transfer to Sqn); C60 records the rest.
- **Reading (a)'s true re-link**: no door (C11).
- **Fix (ii), a slotless squadron row**: no control makes one.
