# D3004–D3007 walk — walker P (phone 402, WebKit, touch, port 4762), 1 Dec 26

Model: Opus 5.5 (claude-opus-5-5).

Build served: `raptor-port/dist`, bundle `index-Cf90xx2_.js` (each world checked the bundle name on load), served by
`npx vite preview --port 4762 --strictPort` from the worktree's `raptor-port/`, stopped by its port at the end.
Every context: WebKit, 402×874 (390 / 430 for S14.3), `isMobile`, `hasTouch`, scale 3, Singapore time, real clock, real
storage (never `?fresh=1`). No storage written by hand, no developer tools on data, no clock change. Console errors, page
errors, 4xx: **none** in any run (every log's `errs []`).

Pictures: `raptor-port/docs/img/handpass/2026-12-01-msq-s2-d3004/p/` (252 files). Logs and worlds: `raptor-port/.tmp/n227-p/`.
Every phone press of a scenario has two pictures: `<name>-tap.png` (~40 ms after the lift, nothing scrolled by the script) and
`<name>.png` (settled). A bell landing's pictures are `<name>-a-bell-tap`, `<name>-a-bell` (the bell opened), `<name>-tap`,
`<name>` (the line tapped). Set-up ticks and typing were done by presses without their own pictures.

## The worlds (every step a press in the app; desktop Chromium for set-up, saved storage reopened in WebKit)

- **world** (`p-world.mjs`): 150 made; Mako (Pilot, CAT B, sign-in mako, Admin) on 150; Kestrel's Plan of 150 taken off;
  Hunter Plan of 149 + View of 150; Ranger View of 149 and 150.
- **A** (`p-stage.mjs`): + Saber on 149's Leave War posts **Osprey** out today, **SANS** (line O); **Merlin** today,
  **Overseas Sqn** → archived (line M); adds **Walkdel** (WSO, CAT C, no sign-in, post-in 24 Nov on the form's own calendar)
  and posts him out today, **Delete** (line D); on 142 ends Hunter's Plan of 149 and gives it again (H-ended, H-given);
  gives Kestrel Plan of 142 (line K); gives Mako Plan of 149.
- **E**: A + Hunter's Plan of 149 ended again (Hunter only under "▾ 142").
- **AW**: A + Nova (nova@mail, Pilot) asks 149 through "Request access" on the sign-in screen.
- **H** (`p-stage2.mjs`): world + Kestrel Plan of 142 + Osprey's SANS posting (for S11 — see lead L2).

Cast read off the rows: Osprey **Pilot, CAT A, Member** (not a WSO — so WSOs is "the tick that hides him", Pilots "the tick
that keeps him"); Kestrel Pilot CAT IP Admin; Hunter Pilot CAT IP admin; Mako Pilot **CAT B** (not C) admin; Merlin Pilot
CAT B; Falcon WSO CAT IW, no sign-in; Ranger Pilot CAT IP Member.

Route notes for the host: a man posted in today cannot be posted out today (the sheet says "Posted in on 1 Dec 26 — the
post-out has to be after that day"), so Walkdel was added with an earlier post-in date. The Overseas Sqn chip is already on
when the sheet opens; pressing it turns it OFF (the posting then reads "off the manpower, nothing else"). Saber pressing
the postings gives the line to Kestrel and Hunter, not to Saber himself.

## Results, in the walking order

### S11 — the tap from another squadron / card / page (world H, Hunter) — PASS
1. On 142, Personnel ticked ("Filter · 1", "Showing 3 of 62"), tap 149's Osprey line → 149 in view, search empty, "Filter"
   unlit, no tick in the panel, no Showing line, "People · 10", Osprey ringed on People, whole ring in sight. PASS
   (`S11-1-before-142-personnel`, `S11-1-osprey-line-from-142*`).
2. On 149, WSOs ticked (Kestrel hidden), tap line K → 142, ticks gone, Kestrel ringed on 142's People. PASS (`S11-2-*`).
3. On 142, Pilots ticked (keeps Osprey), tap the Osprey line → 149, "Filter · 1" lit, Pilots still ticked, "Showing 6 of 11",
   Osprey ringed. PASS (`S11-3-*`).
4. WSOs ticked, back to Admin's list of cards, tap the line → Users drilled straight in, ticks gone, Osprey ringed. PASS
   (`S11-4-*`).
5. Control (RECORD): a WSOs tick set, then View-only Sched and back with no bell tap → the tick is **gone** (Filter unlit,
   no Showing; the three agree) (`S11-5-control-back-on-users`). Then from View-only Sched with a hiding tick, tap the line →
   Admin → Users, Osprey ringed and in view, button/panel/Showing all say no tick. PASS (`S11-5-osprey-line-from-viewsched*`).

### S12 — second tap, own tick back, Undo of nothing (world A, Kestrel) — PASS, step 6 NOT WALKED
1. Fresh sign-in: Undo and Redo greyed ("Undo"/"Redo"). WSOs ticked, tap line O → ticks gone, ringed; Undo/Redo exactly as
   before. PASS (`S12-1-landing*`).
2. WSOs ticked again by hand 2.3 s after the landing → Osprey hidden at once and still hidden 1.5 s later, "Filter · 1",
   no ring. PASS (`S12-2-tick-back`, `S12-2-tick-back-1500ms-on`).
3. Back to the cards and into Users (5.8 s after the landing) → tick as he left it, Osprey hidden, no ring, no fold
   opened. PASS (`S12-3-a/b`). View-only Sched and back (14.7 s) → no ring, no fold opened; RECORD the tick is gone, as the
   S11.5 control says for any page trip (`S12-3-c`). Fast trip inside the six seconds (landing, ☰ → View-only Sched, ☰ →
   Admin → Users, back 1.1 s after the landing) → no ring, no fold opened: the landing did not run again. PASS
   (`S12-3-d-landing-again*`, `S12-3-e-fast-page-trip`).
4. Past six seconds, WSOs ticked again, same line → ticks gone, Osprey ringed again; the new ring there at 3 s after the tap
   and gone by 7 s. PASS (`S12-4-second-tap*`).
5. Two quick taps on the line (130 ms apart) → one ringed row (Osprey), ticks gone, "Nobody matches." in none of 103
   watched frames, never two rings. PASS (`S12-5-two-taps-tap`, `S12-5-two-taps`). RECORD: the bell shuts on the first
   tap, so the second tap lands on the page under the finger — here Mako's row name, which opened Mako's row.
6. NOT WALKED as a press: after a fresh sign-in Undo is greyed (the posting was made in Saber's session and Undo clears at
   sign-out); the landing left Undo and Redo as they were.

### S14 — the gap on the phone (S13's states measured at 402) — PASS; step 2 keyboard a look for him; step 4 NOT WALKED
Gap = first thing's box top − foot of the top row's last control ("+ Add a person", foot at 215 px); "ink" = the top of the
drawn letters (canvas measure in the same font); "line box" = the text's own box top.

| State | First under the top row | Box | Ink (line box) | Verdict, picture |
|---|---|---|---|---|
| a "zzqq", no request | "Nobody matches." (margin 18px) | 18 | 22.3 (20.3) | PASS `S14-a-zzqq-no-request` |
| b request, no search | "Waiting for access" | 18 | 22 (18) | PASS — same y (233) and left (37) as (a); top-row controls identical `S14-b-request-no-search` |
| c request + "zzqq" | Waiting at 18; request; rule; line | Waiting 18; line 14 px under the rule, margin 8px | — | PASS — the new 18 does not reach it `S14-c-request-zzqq` |
| d Add open + "zzqq" | the Add form (10 px) | line under the form's rule, margin 8px | — | PASS `S14-d-add-open-zzqq` |
| e Personnel, no search | Waiting; People heading, "Showing 0 of 11", column heads, People's own line (margin 8px) | — | — | PASS `S14-e-personnel-no-search` |
| f Personnel + "zzqq" | "Nobody matches.", "Filter · 1" lit | 18 | 22.3 | PASS `S14-f-personnel-zzqq` |
| g (f) + panel open, then shut | same line, does not move | 18 / 18 | 22.3 | PASS `S14-g-1..3` — but see finding F1 |
| h (a), Add opened and Cancelled | the line | 18 | 22.3 | PASS `S14-h-1..3` |
| i (c), Refuse pressed ("Refused nova@mail", no question) | the line moves up | 18 | 22.3 | PASS `S14-i-1-refuse*`, `S14-i-3-after-refuse` |
| j Saber 142, Mako 150 | the line | 18 | 22.3 | PASS `S14-j-ad-142-zzqq`, `S14-j-mako-150-zzqq` |

The top row's three controls kept their places and sizes in every state (Filter widens to "Filter · 1" when lit, the search
narrows by the same; Add unmoved). The ruled phone figure is about 23 to the words (D3006): measured 22.3 to the ink, 20.3
to the text's line box — the 29 of s2-07 is not there.
(c), (d): "where it stood before this change" was not compared against a build of `main` (I built nothing); the line's
own margin there is 8px, the same as under the Add form and inside People, so the new rule does not reach it.
- S14.2: the search tapped and "zzqq" typed by keys → the line at 18 / 22.3, in sight. PASS (`S14-2-*`). This WebKit has no
  on-screen keyboard (the visible height stayed 874): the line above his iPhone's keyboard is **a look for him**.
- S14.3: 390 and 430 wide → 18 to the box at both. PASS (`S14-3-390-zzqq`, `S14-3-430-zzqq`).
- S14.4: NOT WALKED — the drawing check after the walk's last fix is the host's.
- S14.5: from (f), tap line O → "Nobody matches." gone, whole page back, ticks and search gone, Osprey ringed and in view.
  PASS (`S14-5-line-from-f*`).

### S5 — a man under another squadron's fold (world E, Kestrel) — PASS
1. Member ticked (hides Hunter), "Showing 1 of 10"; tap "Hunter · Plan of 149 ended · Saber" → ticks gone, "▾ 142" open
   with all 61, Hunter ringed inside it, whole ring in sight. PASS (`S5-1-*`).
2. Fold shut by hand, Admin ticked (keeps Hunter) → tick stays "Filter · 1", "▾ 142" opens showing only Hunter, ringed (A5:
   a shut fold alone is not a hiding tick). PASS (`S5-2-*`).
3. Fold shut, "Plans" ticked (Hunter no longer plans 149) → the tick goes, "▾ 142" open with all 61, Hunter ringed. PASS
   (`S5-3-*`). Step 4 is the phone itself.

### S6 — a man in two places (world A, Kestrel) — PASS + RECORD
1. Member ticked → Hunter gone from People and from "▾ 142" (fold opened to check, `S6-1-before-member-fold-open`); tap
   "Hunter · Given Plan of 149 · Saber" → ticks gone, Hunter ringed on People, in view. PASS (`S6-1-given-line-member-tick*`).
   RECORD: "▸ 142" left shut; one ring only, on People.
2. "Plans" ticked → tick stays "Filter · 1", "Showing 2 of 11" (Hunter, Mako), Hunter ringed. PASS (`S6-2-*`).

### S10 — a line that opens nothing; "Edit on 142 →" (world A) — PASS + RECORD
1. Kestrel, Pilots + Member ("Filter · 2"), "Osprey" typed; tap "Walkdel · Posted out · deleted" → no ring, no row, both
   ticks still on, "Filter · 2" lit. PASS (`S10-1-before`, `S10-1-deleted-line*`). RECORD: the page did not move, the
   search kept "Osprey", and the bell **stays open** with the line greyed as read. Tapped a second time (A8): the same; the
   line stays on the bell. PASS (`S10-1b-*`, `S10-1c-bell-line-still-there`).
2. Hunter on 149, Pilots + CAT IP (both keep Ranger), "▾ 142" opened, Ranger's short row → "Edit on 142 →" → 142, every
   tick gone, search empty, Ranger's row open and ringed. PASS (`S10-2-edit-on-142*`). A10: Cancel, Pilots ticked, an
   ordinary pick of 149 → no row opened, no ring, the tick kept. PASS (`S10-2b-ordinary-pick-149`).

### S1 — the plain case (world A, Kestrel) — PASS
1. WSOs ticked ("Showing 5 of 11"); tap line O → search empty, "Filter" unlit, no Showing line, "People · 9" (full),
   Osprey ringed, whole ring in sight, no note. PASS (`S1-1-wsos-hides*`). 2. Panel: no box ticked. PASS.
3. Past six seconds: ring gone, ticks not back. PASS (`S1-3-after-six-seconds`).
4. WSOs ticked, "▸ 142" opened by hand so the page is long, page at its foot (key End, 1105 px) → his row brought in,
   ringed in the middle of the screen (437 of 874), not under the bar, no sideways scroll. PASS (`S1-4-a-scrolled-to-foot`,
   `S1-4-from-the-foot*`).

### S2 — PASS
1. Pilots (keeps) + Admin (hides) → both gone, Pilots NOT left ticked, Osprey ringed (`S2-1-*`). 2. Pilots + CAT A + Admin →
   all three gone (`S2-2-*`). 3. Pilots + WSOs → both stay, "Filter · 2", "Showing 11 of 11" unchanged, ringed (`S2-3-*`).
- A2: Pilots + WSOs + CAT A + Member (all keep him) with "zzqq", with nothing, with "Osprey" → search cleared each time,
  all four ticks stay ("Filter · 4"), Osprey ringed. PASS (`A2-zzqq*`, `A2-empty*`, `A2-osprey*`).

### S3 — PASS + RECORD
1. Pilots → tick stays, "Showing 6 of 11" same figures, ringed (`S3-1-*`). 2. Pilots + "zzqq" (page "TOP | Nobody matches.")
   → search emptied, tick stays, People back with its Showing line, ringed (`S3-2-*`). 3. Pilots + "osp" → ringed, tick
   stays (`S3-3-*`); RECORD: the search was **emptied** ("osp" → "").

### S4 — PASS
1. WSOs + "zzqq" → search empty, ticks gone, "People · 9", no Showing line, both fold headings, Osprey ringed, no "Nobody
   matches." (`S4-1-*`). 2. WSOs + "osp" → the same (`S4-2-*`).
3. First try (`S4-3-wsos-ranger*`) was the script's world: "▾ 142" had been opened by hand in S1.4, and WSOs hides Ranger
   (a Pilot) too, so the search showed nobody. Walked again on a fresh world (`p-s4b.mjs`) with CAT IP (hides Osprey, keeps
   Ranger): "Ranger" opened "▾ 142" on him; tap line O → search empty, ticks gone, "▸ 142" folded again as before the
   search, Osprey ringed. PASS (`S4-3b-before-ip-ranger`, `S4-3b-ip-ranger*`).

### S7 — an archived man (Merlin, line M) — PASS + RECORD
1. WSOs, Archived shut, tap the Merlin line → ticks gone, "▾ Archived · 1" open, Merlin ringed in it, in view, People full.
   (`S7-1-*`). 2. Archived shut by hand, Pilots → tick stays, Archived opens, Merlin ringed (`S7-2-*`); RECORD: under Pilots
   the Archived fold lists Merlin. 3. WSOs + "Merli" ("Nobody matches.") → search empty, ticks gone, Archived open, ringed
   (`S7-3-*`). 4. "zz" typed then cleared → Archived stays open, Merlin there (`S7-4-zz-then-cleared`). A7: his archived row
   opens with its own controls — post-in date, Restore, Delete, Cancel; no live editor (`S7-A7-archived-row-open`).

### S8 — an open row with typing (world A) — PASS + RECORD
1. Osprey's row open, sign-in typed "walk9@mail", WSOs ticked (row hidden); tap line O → ticks gone, his row back STILL OPEN,
   "walk9@mail" as typed, ringed, no note (`S8-1-own-row-typed*`). RECORD: row top at 296, Save (562–590) and Cancel
   (596–624) on screen.
- A3: the same with "zzqq" too → search and tick clear, typing survives (`S8-A3-own-row-typed-zzqq*`); Cancel, reopen →
  sign-in still "us9": the landing saved nothing (`S8-A3-reopened-after-cancel`).
2. Landing, then Save → "Saved", row closed, Osprey's row now reads walk9@mail, Filter unlit (`S8-2-*`).
3. Falcon's row open, "falcon9@mail" typed in its sign-in box, WSOs ticked (keeps Falcon); tap line O → ticks gone, Osprey
   ringed (`S8-3-falcon-row-open*`). RECORD: Falcon's row **closed silently, its typing dropped**, no note (as the rule
   before this change). A4: Falcon reopened → box empty, no ring on him (`S8-A4-falcon-reopened`).

### S9 — the Add form, Give access, the panel (world AW) — PASS + RECORD
1. Add form open ("Walkadd", "WA"), WSOs → ticks gone, Osprey ringed; form still open with its typing; Waiting and Nova's
   request untouched (`S9-1-*`). 2. Give access open on Nova, WSOs → ticks gone, ringed (`S9-2-*`); RECORD: the Give access
   form is **left open**. 3. Panel left open with WSOs ticked (`S9-3-a-panel-left-open`); the bell pressed → the bell
   opened and the panel shut in the same press (`S9-3-b-*`); the line tapped → reopened panel shows no tick, Filter unlit,
   Osprey ringed (`S9-3-c-*`, `S9-3-d-after`).

### A1 — PASS
Mako hidden by Pilots + CAT B + Member ("Filter · 3", People "Showing 0 of 11"); tap "Mako · Given Plan of 149 · Saber" →
all three ticks gone, Mako ringed on People (`A1-mako-three-ticks*`).

### A9 — PASS
Mako on 150, "Mako" typed, Pilots ticked; tap his own "Given Plan of 149: full access to 149 · Saber" → nothing opens, no
ring; 150, "Mako" and Pilots all stay; the bell stays open (`A9-own-line*`). The admin line about the same grant: A1.

### A11 — PASS
Saber on 142: "zzqq" at 18 / 22.3; cleared, page to its foot (key End, 2624 px) and back (key Home), "zzqq" again → 18 /
22.3, the line hit-tested in sight, no blank scrolled area (page height = screen) (`A11-1-at-the-foot`, `A11-2-back-and-zzqq`).

### A12 — PASS
AW, "zzqq": Give access opened (line pushed down to 474) and shut → Waiting at 18, the line back exactly where it stood
(157 px under the top row, 14 under the rule, margin 8px) (`A12-1-*`, `A12-2-*`).

### A13 — PASS
Add form open with "Walkadd", "WA", "walkadd@mail"; "zzqq" typed → form open, values intact, form unmoved; paired fields
each 40 px tall, aligned at x 37 / 206 (`A13-1-add-form`, `A13-2-add-form-zzqq`).

### Not walked by P
S13 (D's; its states a–j measured on the phone under S14); S12.6 (Undo greyed); S14.4 (the host's drawing check).

## FAIL — finding F1: on the phone, the Filter panel is cut off at the page card's foot when the page is short

Seen in S14(g)'s picture, reproduced on its own (`p-x1.mjs`).
- Presses: Kestrel, 149, Admin → Users on the phone; type "zzqq" in the search (page shows only the top row and "Nobody
  matches."); tap Filter.
- Showed: the panel (about 300 px tall) is cut at the card's bottom edge — only "Seat" and the "CAT" heading show; the CAT
  and Role ticks are hidden. A tap where the Member tick is drawn lands outside (on the page body), shuts the panel and
  changes nothing. With Member ticked and "zzqq" typed, the Member tick cannot be let go from the panel (clearing the search
  first still works).
- Measured: the Admin pane clips its contents (its overflow hidden) at 267 px; the panel runs 177–476. With no search the
  pane runs to 1056 and the whole panel shows (control).
- Expected: the whole panel shows and every tick can be pressed, whatever the page holds (D2994's state — "Nobody matches."
  under a lit "Filter · 1" — is exactly when a person reaches for a tick).
- Pictures: `S14-g-1-panel-opened-tap`, `S14-g-1-panel-opened`, `S14-g-2-panel-open-top`, `X1-1-panel-zzqq-tap`,
  `X1-1-panel-zzqq`, `X1-2-member-tick-pressed-where-drawn`, `X1-3-panel-zzqq-member-ticked*`; control `X1-0-panel-no-search*`.
- Very likely older than this change (the change only makes the card 6 px taller); not checked on a build of `main`.
  Desktop not checked by P.

## Leads (to check, not findings)
- L1 (S12.5): two quick taps on a bell line — the second lands on the page under the finger and can open a row (here Mako's).
- L2 (set-up): in world A, Hunter's bell no longer carried the three 149 posting lines (Osprey, Merlin, Walkdel) after his
  Plan of 149 was ended and given again, while Kestrel kept them (in an earlier world Hunter did have the Osprey line). May be
  as ruled (a man who loses a squadron loses its lines); S11 was walked on world H, where his Plan was never ended.
- L3 (S10.1, A9): a line that opens nothing leaves the bell open (marked read).

## Walk:
252 pictures (in `raptor-port/docs/img/handpass/2026-12-01-msq-s2-d3004/p/`; 8 are set-up pictures — `e0-*`, `stage-A-149`,
`world-check`; `S4-3-wsos-ranger*` is the script-world first try of S4.3; later runs overwrote earlier pictures of the same
names, so each file is from the cited run) · 19 scenarios walked (S1–S12, S14; A1, A2, A9, A11, A12, A13; the folded A3–A8,
A10, A14 inside them) — S13 left to walker D · 1 open finding (F1).

## Scripts (all in `raptor-port/scripts/handpass/n227/p/`)
- `p-lib.mjs`, `p-more.mjs` (copied from n226/p, port and folders changed), `p-wlib.mjs` (the six reads, the bell, the gap
  measure on boxes and ink, the foot scroll).
- Set-up: `p-world.mjs`, `p-stage.mjs` (A, E, AW), `p-stage2.mjs` (H). Probes (pictures to `.tmp`): `p-e0.mjs`, `p-e1.mjs`,
  `p-e2.mjs`, `p-probe.mjs`, `p-probe2.mjs`.
- Walk: `p-s11.mjs` (S11, S12), `p-s14.mjs` (S14, A11–A13), `p-s5.mjs` (S5, S6, S10), `p-s1.mjs` (S1–S4, A1, A2, A9),
  `p-s4b.mjs` (S4.3 again), `p-s7.mjs` (S7, S8, S9), `p-x1.mjs` (finding F1).
Nothing committed or pushed; no app, test, HANDOFF or other walker's file touched.
