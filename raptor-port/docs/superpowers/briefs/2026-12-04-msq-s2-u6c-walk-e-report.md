Opus 5.5 (claude-opus-5-5)

# Walker E's report — S2's card answers: another squadron's fold (D3166) and the rows inside it (chat 244, 4 Dec 26)

**Where:** his PC — Chromium started at 1.25 (`--force-device-scale-factor=1.25`), window 1536×730, nothing emulated
(innerWidth 1536, height 730, density 1.25 read on every load). Frozen build `D:/wt/u6c-dist-3b1e19143`, bundle
`index-BSYqDXQl.js` checked on every load, served inside the browser at `http://localhost:4861` (no server). Worlds copied
to `raptor-port/.tmp/n244-e/worlds/`, laid by `layWorld` into fresh contexts, never written after. The walk's day: 4 Dec 26
(the PC's real day, Singapore); **no clock was moved anywhere in my run.** Every font Arial — his iPhone's letters are
wider; every fit below is Arial's. Console errors, page errors, failed requests and 4xx were watched on every page:
**none in any run.** Walking time ≈ 85 minutes.

**Worlds I made by presses (each saved by a read of the store after the presses, then laid fresh):**
- `harrier` — `cards`, Kestrel posts Harrier out of 149 on 16 Jul 27 by the Leave War's one-day sheet (a day → ⋯ → Post
  out), the sheet opening on Overseas Sqn and left so ("On 16 Jul: archived.").
- `mix` — `harrier`, then Kestrel by the same sheet: Falcon 20 Dec 26 (posted first), Condor 20 Dec 26, Merlin 4 Jan 27,
  Shrike 16 Jul 27 (all as the sheet opened, Overseas Sqn), Gannet 1 Mar 27 with SANS, Raven 1 Feb 27 with Delete (Post
  out raised the card; its "Delete" pressed). 149 then reads People Kestrel, Osprey; Outgoing 7; Incoming Heron.
- `mix2` — `mix` after E5's changes and Walkin (a disposable WSO) added to 150 by "+ Add a person", post-in date 20 Jan 27.
- e-06 and e-07 each also posted Osprey (149's member, a sign-in) out by the one-day sheet inside their own run.

**Cast used:** Saber `ad`, Hunter `ad2`, Kestrel `ad9`, Mako `mako`, Ranger `us`. **A ground crewman:** Cotter (142,
"Personnel"), measured inside 142's fold (E13). **A man with no sign-in:** Heron (149, joining) and Harrier (149, leaving).

## Results, scenario by scenario

### E1 — the ruled example + the drawing check (F40, A15, F95, S1)
- **F40 / A15 — PASS.** Hunter on 142, "▸ 149 · 9 people" opened: "People · 8" (Condor, Falcon, Gannet, Kestrel, Merlin,
  Osprey, Raven, Shrike — A–Z), "▾ Outgoing · 1" Harrier "posting out 16 Jul · Overseas Sqn", "▾ Incoming · 1" Heron
  "posting in 14 Dec". 8 + 1 = the heading's 9; Heron not counted. 149's own page (Kestrel): People · 8, Outgoing · 1,
  Incoming · 1. Admin → Squadrons (Saber): "149 · Home base · 9 people". All three agree.
  Pictures: `E1-1-harrier-sheet.png` (the sheet: Overseas lit, 16 Jul), `E1-2-own149-outgoing-incoming.png`,
  `E1-3-fold149-hunter-142.png`, `E1-4-squadrons-saber.png`, `E1-drawcheck/c84-build-d.png`, `…/c84-build-p.png`.
- **S1 (the tag) — RECORD, as the settlement says.** The fold's tag and 149's own tag read alike, word for word: "posting
  out 16 Jul · Overseas Sqn" in both (`E1-2`, `E1-3`). The drawing's shorter "posting out 16 Jul" is because its Harrier
  had no choice.
- **F95 (the drawing check re-run) — RECORD.** My copy of the build's script (`e-b242.mjs` + `e-klib.mjs`, outputs into my
  folders; its own sizes kept so the comparison is like for like: Chromium at 2.5 = his 125% at twice the pixels, and
  WebKit 402×874 ×3), `built` on the frozen build then `compare` against the drawing's measure copied from the build's
  folder: **6 differences, all the S1 tag** — on the PC and the phone each: Harrier's row words, his tag's width
  (118.1 → 203.1 PC; 121.8 → 213.2 phone) and its words ("posting out 16 Jul" → "… · Overseas Sqn"). No heading, row or
  spacing difference over 2px. The four kept spacings of D3170 are not among them: this check's drawn side was re-made
  on the U6 build, which has the same spacings, so it cannot report them either way (say so beside F95).
  Facts: `.tmp/n244-e/drawcheck.json`, `.tmp/n244-e/measure-built.json`.

### E2 — nobody moving; each mix; small and empty squadrons (F41, F42, A16)
- **F41 — PASS.** `world` (nobody moving), Hunter on 142: "▸ 149 · 10 people" opens as one list of ten, no small headings,
  no "Outgoing · 0"; "▸ 150 · 1 person" one list (Mako). `E2-1-world-149-one-list.png`, `E2-2-world-150-one-list-foot.png`.
- **F42 — each mix:** only Incoming (`cards`, 149 from 142): People · 9, Incoming · 1 (Heron) — PASS. Only Outgoing
  (`cards`, 150 from 142): "People · 0" with nothing under it, then Outgoing · 1 (Mako); heading "150 · 1 person" — the
  **empty-People case is Fable's [READING] → SHOW HIM** (`E5-9-fold150-incoming-walkin.png`, lower half; also
  `E14` reads). Both moving: E1. Two leaving on one date + others on different dates: E3. Outgoing and Incoming with
  People · 0 (150 after Walkin was added): People · 0, Outgoing · 1 Mako, Incoming · 1 Walkin "posting in 20 Jan",
  heading "150 · 1 person", Squadrons "1 person" — PASS (`E5-9`). "1 person" singular everywhere it reads 1 — PASS.
  **A squadron whose ONLY man is arriving: NOT WALKED** — no such squadron can be made by presses in these worlds (150's
  Mako stays until 4 Jan; a new squadron was not made, for time).
- **A16 — PASS (partly).** A taken-back posting (Condor's, by its sheet's "Undo post out") puts him back under People,
  Outgoing one fewer, heading unchanged (E5). "Remove the LAST future posting": not walked as the last one (149 kept
  others) — the case "one list again" is F41's, read on `world`.

### E3 — date order, not A–Z (F43, A17) — PASS
`mix`, Hunter, "▸ 149" opened: Outgoing · 7 reads Condor (20 Dec), Falcon (20 Dec — posted first, still second: A–Z within
a date), Merlin (4 Jan, across the year's end), Raven (1 Feb · auto delete), Gannet (1 Mar · SANS), Harrier (16 Jul),
Shrike (16 Jul) — by real date, not by the text ("16 Jul" would sort before "20 Dec"). People A–Z (Kestrel, Osprey).
Search (E8) left the order and whole counts as they were. `E3-1-fold149-order-top.png`, `E3-2-fold149-outgoing-order.png`,
`E3-3-fold149-incoming.png`.

### E4 — side by side with the squadron's own page (F44, S1) — PASS
Saber: 149 picked, Users — Outgoing 7 and Incoming 1; 142 picked, "▸ 149" opened — the same men under the same headings,
the same counts, the same order and the same tag words and capitals, including "posting out 1 Feb · auto delete" and
"posting out 1 Mar · SANS" (both pages carry the tail). Squadrons: "9 people". `E4-1-saber-149-own-outgoing.png`,
`E4-2-saber-149-own-incoming.png`, `E4-3-saber-142-fold149-outgoing.png`, `E4-4-saber-142-fold149-incoming.png`; the sheets
that made the SANS and Delete postings: `E4-0-gannet-sans-sheet.png`, `E4-0-raven-delete-armed.png`,
`E4-0-raven-after-press.png` (the card "Delete" raised by Post out), `E4-0-raven-after-go.png`.

### E5 — the fold follows a posting made, changed, taken back (F46, A18)
- **Made:** E1/E3 — PASS. **Date changed** on Falcon's existing sheet (20 Dec → 10 Jan, `E5-1`, `E5-2`): back on 142's
  fold by the Admin tab, Falcon now between Merlin (4 Jan) and Raven (1 Feb), tag "posting out 10 Jan · Overseas Sqn" —
  PASS (`E5-3-back-by-tab-fold.png`). **Outcome changed** on Condor's sheet to SANS ("On 20 Dec: becomes SANS.", `E5-4`):
  back by a jump from Admin → Squadrons ("People" pressed), his tag reads "posting out 20 Dec · SANS" — PASS
  (`E5-5-back-by-jump.png`). **"Undo post out"** on Condor's sheet: back on the fold, Condor under People (People · 3),
  Outgoing · 6, heading still 9 — PASS (`E5-6`, `E5-7-back-after-undo.png`). **A future arrival** (A18): Walkin added to
  150 with 20 Jan 27 stands under 150's Incoming, not counted (`E5-9`) — PASS.
- **RECORD — the fold comes back shut.** Each time (by the Admin tab and by a jump), the "▾ 149" fold Saber had left open
  on 142's Users came back shut ("▸") after he picked 149, used the Leave War and picked 142 again; opened, it was right
  at once. Within Users itself (pick 149 → pick 142 without leaving the page, E10) it stayed open. No ruling found on
  whether a fold stays open across leaving the page.
- **By the bell: NOT WALKED** — no bell line is raised by these postings for the admin in this world, and time.

### E6 — a man with rights in several who is also leaving (F48) — SHOW HIM (Fable's [READING])
Osprey (149's member) posted out of 149 on 28 Dec, then given View of 142 by Hunter: he shows **twice** — under "From
other squadrons → ▸ View only · 2 people" (with his "149" badge and "also views 142", no tag) and under 149's fold's
Outgoing (with "also views 142" and his tag). Counts: From other squadrons · 2 (Kestrel, Osprey); the fold's People · 1
+ Outgoing · 8 = its heading's 9. Kestrel (149's admin, View then Plan of 142) does the same — under View only / "From
other squadrons" and under the fold's People — as he already did on the U6 build (the world table's "From other
squadrons · 1 (Kestrel)" beside "▸ 149 · 10"). While searching he shows once, in "From other squadrons" (E8 "kes").
Both sides pictured: `E6-1-osprey-in-others-and-fold.png` (View only opened; the fold below), `E7-2-osprey-after-view-saved.png`.
The arriving man given access ahead: NOT WALKED (Heron has no sign-in, so his short row offers no access — `E7-3`).

### E7 — rows opened inside the parts; the short row; access saves; D3167/D3168 (F49, A19, A22, F93, F94, A34, A35)
- **F49 / A19 — PASS.** Hunter opens Osprey's row under the fold's Outgoing: the short row in place, one row open — "142
  None · View · Plan", Plan greyed "Plan is for admins only.", Save · Cancel · "Edit on 149 →"; no sign-in, Suspend,
  Archive or Delete (`E7-1-hunter-osprey-short-row-outgoing.png`). View saved ("Saved"): he stays once in the fold's
  Outgoing, now "also views 142", and joins "From other squadrons" (E6); counts still add up. Heron under Incoming (no
  sign-in): "No sign-in. Ask 149's admin to give him one first." · Cancel · "Edit on 149 →" (`E7-3`). Kestrel's row
  (People): View lit, Plan free (`E7-4`). Kestrel (View of 142 only) pressing a 142 row in his fold: the note and Cancel,
  no "Edit on 142 →" (E14). Hunter's own row pressed: nothing opens, no note (`E7-8-own-row-pressed.png`).
- **A22 — PASS.** Kestrel's row open with an unsaved Plan: search "kes" → his row, still open with Plan lit, under "From
  other squadrons → View only" (`E7-5-a22-search-kes.png`); cleared → back open under the fold's People, Plan still lit;
  search "heron" → he is hidden, the fold shows only Incoming; cleared → back open, Plan lit (`E7-6`). Cancel → nothing
  changed. (Save of Plan: E7's D3167 step, "Saved", "also plans 142".)
- **A34 / F93 / A35 (D3167 by own Undo) — PASS.** Saber, on a store with no access save before it (A35's first save):
  Kestrel's Plan of 142 saved; reopened, None picked; top-bar Undo ("Undid: Plan of 142 given · Kestrel") with the row
  open → Save: **"Kestrel’s row changed while it was open, so nothing was saved. Open it again."**, nothing written
  (`E7-16-d3167-undo-under-open-row.png`, `E7-17-d3167-save-refused-note.png`). **Undo then Redo** (change and put back,
  L42) under Osprey's open row with a pick → Save: "Osprey’s row changed while it was open, so nothing was saved. Open it
  again." (`E7-13-d3167-undo-redo-save.png`).
- **F94 / D3168 — NOT EXERCISED.** The one-tab road does not exist: after Saber's own change of Osprey's posting date on
  the Leave War (28 → 29 Dec), the top bar's Undo on Users was greyed (it does not take back a posting change), and
  leaving Users closes the row — so no posting change or rename can be made under an open row in one tab. Two tabs never
  sync (trap 8). `E7-14`, `E7-15` show the press of the greyed Undo changing nothing and the Save going through.
- (Superseded pictures, a script mistake, not evidence: `E7-9` to `E7-12` — e-06's first D3167 try pressed the line
  Osprey already held, so its "first save" saved nothing; `E7-18` — its note was the previous step's, still showing.)

### E8 — search with the fold (F50, A20, A21, S2) — PASS
`mix`, Hunter, "▸ 149" open: "heron" → only "▾ 149 · 9 people" and "▾ Incoming · 1" with Heron; People and Outgoing
hidden; the count whole (1) — same for "HeRoN" and "  heron  " (`E8-heron-search.png`, `E8-heron-fold.png`). "kes" → once,
in "From other squadrons" (`E8-kes-search.png`). "mako" → "▾ 150 · 1 person", "▾ Outgoing · 1" Mako. "ad9" (Kestrel's
sign-in) → nobody (`E8-ad9-search.png`) — another squadron's man is never found by his sign-in. "zzqq" → nothing, no
orphan heading (`E8-zzqq-search.png`). "harr" → "▾ Outgoing · 7" with Harrier only (whole count). Cleared → every heading
and count back. While searching, every jump is greyed except the lit one (as U6).

### E9 — Filter ticks with the fold (F51, A21, S2) — PASS
"Pilots" (Filter · 1): fold People {Kestrel, Osprey}, Outgoing · 7 {Condor, Merlin, Harrier}, **"▾ Incoming · 1" kept with
"Nobody matches."** (`E9-2-filter-pilot-incoming-emptied.png`). "WSOs": **"People · 2" kept with "Nobody matches."**,
Outgoing {Falcon, Raven, Gannet, Shrike}, Incoming {Heron} (`E9-3-filter-wso-people-emptied.png`). Role ticks Member,
Admin, "Plans 142", Master admin: emptied parts keep their headings and whole counts with "Nobody matches."; the page's
own heads keep theirs too. Pilots + search "heron" → nothing shown (search hides groups with no match). "Clear all" →
"Filter", everything back. The panel: `E9-1-filter-pilot-panel.png`. (The role tick "Plans 149" Fable names does not
exist on 142's page — its ticks are Member, Admin, Plans 142, Master admin.)

### E10 — the small headings as controls (F52, H2)
- **F52 — PASS** for the control itself: "▾ Outgoing · 7" folds to "▸ Outgoing · 7" and back (▸/▾ drawn), pointer hand;
  "People · n" is no control (no ▾, no pointer, not in the Tab order); the part's fold state was kept across a squadron
  pick and back (149 → 142 on Users); Tab order: Kestrel, Osprey, "▸ Outgoing · 7", "▾ Incoming · 1", Heron, "▸ 150 · 1
  person". `E10-1-outgoing-folded.png`, `E10-6-keys-after-tabs.png`. A reload not walked (time).
- **RECORD (lesson 27) — the pressed heading moved under the pointer:** folding Outgoing near the page's foot, the page
  shortened and the heading went from 225 to 394 px down the screen (the page's end pulled it down, 169 px). The same
  happens to the folds built before this change: "▾ 150" shut at the foot moved 151 px; the page's own "▾ From other
  squadrons" 37 px (`E12-2`, `E12-4`). Opening at the foot moves nothing (`E12-1`). A press that moves the control is a
  fault unless ruled (lesson 27); here it is the page running out below — the host to judge.
- **H2: search into a folded part — PASS.** Outgoing folded, search "harr" → the part opens on Harrier; cleared → folded
  again, as left (`E10-4`, `E10-5`).
- **H2: a row open inside a part, then the part folded — FAIL candidate (see Findings, E-1).** With no pick, the row simply
  closed (`E10-2`, `E10-3`). With an unsaved pick, the pick was dropped with no word.

### E11 — the jumps never take the fold's headings for the page's own (F53, A26) — PASS
`mix`, Hunter, "▸ 149" open: from the page's foot, "Outgoing" → 142's own Outgoing heading at 126 px (the stopping
line), flashing white (`data-jumpwhite` on `#accOutHead`), the fold's Outgoing 644 px down; "Incoming", "From other
squadrons", "People" the same, each on the page's own heading (`E11-3-hunter-outgoing-jump-with-149-open.png`). Jump
counts stayed 142's (59 / 1 / 1 / 1) with folds open. `cards`, Kestrel on 149 (no Outgoing of its own) with 142's and
150's folds open (both carrying Outgoing): no Outgoing jump appears; the fold's "Outgoing · 1" set at the stopping line
lights "From other squadrons" (D3103) (`E11-1`, `E11-2-fold-outgoing-at-stopping-line.png`).

### E12 — a fold opened and shut at the page's end (F54) — PASS, one RECORD
At the very foot, "▸ 150" opened: the button stayed exactly where it was pressed (546.9 → 546.9), the list grew
downward, the page no wider than the window (`E12-1`). Shut at the foot: the page lands on its new foot — no blank
screen, no jump to the top, the pinned row solid — but the button moves down 151 px (RECORD, as E10; `E12-2`). H2's
baseline: the squadron fold "▾ 149" shut with an unsaved pick in Kestrel's row: the row closed, no note
(`E12-5-h2-baseline-fold-shut-with-unsaved-pick.png`). (`E12-3` is a script mistake — the part's heading was under the
pinned rows and the press missed it; not evidence.)

### E13 — every kind of row in the fold measured (F55 PC, A40 PC) — PASS (Arial)
Every row, the page's own and the folds' alike: 52.4 px tall, one line, name and sub-line flush with the row's left,
right edge flush with the list; every tag 14.8 px tall with its middle on the sub-line's middle (0.0 px). Kinds: pilots,
WSOs, ground crew (142's three "Personnel", e.g. Cotter), Overseas / SANS / auto-delete / posting-in tags, a no-sign-in
man, the held Torch. `E13-1-fold149-rows-measured.png`; facts `.tmp/n244-e/e-09.json`. Long callsigns and the phone are
P's; his iPhone's wider letters not judged here.

### E14 — who sees which folds (F56, A19 roles) — PASS
Kestrel (149): folds 142 and 150. Mako (150): folds 142 and 149. Hunter (142): 149 and 150. Saber picking 142, 149, 150 in
turn: the picked one is the page, the other two fold. Nobody sees a fold for the squadron picked. Ranger (member): no
Admin tab. A row pressed in another squadron's fold offers only access to the page's squadron, or the no-sign-in note.

### E15 — archived, deleted, already-run men never under Outgoing (F58)
- **Torch (142, posted out 13 Jan with nothing picked — stored demo data, D56; the case of a man past his date who
  stays):** in 142's fold seen from 149 he is under **People with no tag** ("Pilot · CAT C"), while 142's own page tags him
  "posted out 13 Jan" — Fable's [READING] → **SHOW HIM**, both sides: `E15-1-torch-in-142-fold-on-149.png` and E1-5 /
  the own page read (`.tmp/n244-e/e-02.json`). See Findings E-2 for the count.
- Archived / deleted men: none in these worlds' 142 or 149 (no Archived fold on 142's page) — NOT WALKED. A SANS man whose
  date has passed: needs the clock — NOT WALKED (G's G11).

### If time — F57 (830, 2560, PC zoomed to 67%) — NOT WALKED (time).

## Findings (each to be reproduced by the host)

**E-1 — an unsaved access pick is dropped without a word when the part (or the squadron fold) it sits in is folded
(H2: "the row closes first, nothing lost silently") — FAIL candidate.**
Presses: lay `mix` (or `cards`, then as Kestrel post Osprey out by a day → ⋯ → Post out, date ahead, Post out). Sign in as
Hunter → Admin → Users → press "▸ 149 · 9 people" → under its "▾ Outgoing" press Osprey's row → press "View" (unsaved; it
was None) → press the "▾ Outgoing · 8" heading. Seen: the part folds, the row is gone, **no note**; pressing "▸ Outgoing"
again shows Osprey's row closed, the pick gone (`E7-7-h2-folded-with-unsaved-pick.png`). The same with the squadron fold
built before this change: Kestrel's row in the fold's People, None picked (he holds View), "▾ 149" pressed → closed, no
note (`E12-5`). Expected (H2, the host's): nothing lost silently. The new part headings are a new door to the same drop.

**E-2 — a fold whose heading and parts do not add up, with nothing on the fold saying why (H1's shape) — RECORD, a lead
for H1 (walker G).** `cards` as laid, any viewer of 142's fold (Kestrel on 149, Mako on 150): "▾ 142 · 59 people" opens on
"People · 59" + "Outgoing · 1" (Cinch) = 60. The one man behind it is Torch (posted out 13 Jan, no outcome, still listed):
People counts him, the heading (as of today) does not, and in the fold he wears **no tag** — on 142's own page he is tagged
"posted out 13 Jan". Admin → Squadrons reads "142 · 59 people". Torch's posting is stored old data (D56); the same shape
going forward is the last admin held past his date (D306) — H1, G's run. Pictures: `E1-5-fold142-on149-saber.png`,
`E15-1-torch-in-142-fold-on-149.png`; facts `.tmp/n244-e/e-02.json`.

**RECORD (no finding claimed):** the pressed heading moving at the page's foot (E10/E12, as every fold before this change);
the squadron fold coming back shut after the Leave War (E5); the drawing check's six tag differences (E1/S1).

## SHOW HIM (readings, both sides pictured)
- F42 — an empty "People · 0" heading in a fold (`E5-9`).
- F48 — a man leaving who also holds access shows in "From other squadrons" and in the fold (`E6-1`, `E7-2`).
- F58 — the held/past-date man in a fold: under People, untagged (`E15-1`) against his own page's tag.
- S1 — the fold's tag carries "· Overseas Sqn" where the drawing did not (`E1-3`, `E1-drawcheck/c84-build-d.png`).

## What was NOT walked, and why
F94 / D3168 and F49's other-admin part (no one-tab road; two tabs never sync); an arriving man given access ahead (Heron
has no sign-in); a squadron whose only man is arriving; the bell route back (E5); a reload keeping a part's fold state
(E10); archived / deleted men (none in the worlds); a SANS man past his date and every count a day past a posting date
(L48 — needs the clock; G's); F57's sizes and zoom (time); lesson 41's focus ring at the column's scroll edge (time).

## The lessons my scenarios name
- **L1** (state × reading): fold parts × search, filter ticks, a row open, a part folded, a squadron pick — every cell read
  (E8–E10); one drop found (E-1).
- **L3** (what tells him it happened): a folded part shows ▸ and its count; a dropped pick shows nothing (E-1).
- **L8** (the drawing): re-run, six tag differences only (E1).
- **L9** (every list measured): all rows one height, tags centred (E13).
- **L10 / L46** (hidden and shown again): the fold comes back shut after the Leave War, its contents right at once (E5).
- **L17 / L27** (shows, hides — neighbours measured): opening at the foot holds the button; folding at the foot moves it
  (E10, E12 — RECORD).
- **L23** (each place's rule side by side): the fold and 149's own page identical (E4); Torch differs (E15, E-2).
- **L25** (every place the thing can be put): postings by Overseas, SANS, Delete, a date changed, taken back, a man added
  ahead — each read in the fold (E3–E5).
- **L32** (readings): the four SHOW HIM above.
- **L39** (search and filter mid-list): walked from the list's top and with the fold open; mid-list at each pinned look
  and zoom not walked (time).
- **L40** (the jumps): never land on a fold's heading (E11).
- **L42** (change and put back): Undo then Redo under an open row is refused (E7).
- **L48** (counts a day past a date): not walked — no clock moved in my run.

## Scripts (all in `raptor-port/scripts/handpass/n244/e/`, run from `raptor-port/`)
`e-lib.mjs` (my kit, from the cards kit), `e-klib.mjs` + `e-b242.mjs` (the build's drawing-check script, copied, outputs
into my folders), `e-01.mjs` (E1, world `harrier`), `e-02.mjs` (142's count), `e-03.mjs` v2 (world `mix`), `e-04.mjs` v3
(E3, E4, E8, E9, E10), `e-05.mjs` v3 (E5, world `mix2`), `e-06.mjs` (E7, E6), `e-07.mjs` (E7's second road, H2 baseline,
F48), `e-08.mjs` (E2, E11, E12, E14, E15), `e-09.mjs` (E13). Logs and facts: `raptor-port/.tmp/n244-e/`. Every script and
browser I started has exited.

**Walk: 74 pictures · 15 groups walked (E1–E15; F57 not walked) covering 33 scenarios, 6 of them in part · 1 open finding
(E-1), 1 lead for H1 (E-2), 4 SHOW HIM.**
