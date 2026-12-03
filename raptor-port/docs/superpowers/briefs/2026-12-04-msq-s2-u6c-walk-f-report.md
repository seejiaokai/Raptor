Opus 5.5 (claude-opus-5-5)

# Walker F's report — S2 card answers + the posting guard (chat 244, 4 Dec 26)

**Run:** group F of `2026-12-04-msq-s2-u6c-scenarios.md` — D3169's jumps from the other Admin pages, D3163's pick and
slide. **Build:** `D:/wt/u6c-dist-3b1e19143`, bundle `index-BSYqDXQl.js`, checked on every load (served inside the test
browser at localhost:4794, nothing bound). **Worlds:** copies of `cards` and `world` in `raptor-port/.tmp/n244-f/worlds/`,
laid by `layWorld` into fresh contexts, the world asserted whole after each load ("People · 59" + four jumps on `cards`,
"People · 61" + two on `world`). **Sizes:** his PC = Chromium started at 1.25, window 1536×730, nothing emulated; "if
time" PC67 (started 0.8375, 2293×1090), W2560 (started 1, 2560×1300), N830 (started 1.25, 830×730), and the real window
resized through CDP's window bounds. Every test browser draws Arial. **Walking time:** about 32 minutes of script runs
(00:31–01:02 by the shell's clock) plus reading; inside the 90-minute cap — the whole run walked, "if time" included.
**Clock:** the PC's real day (4 Dec 26, Singapore); no clock moved. **Console errors, page errors, failed requests:**
none on any page of any run (every script's `ERRS []`).

The ruled example (Harrier posted out of 149 on 16 Jul 27, Overseas left lit as it opened) was made by a press on the
Leave War's one-day sheet (Hunter, holding Plan of 149, picking 149) in `f-s5`; the sheet opened with "Overseas Sqn" lit
and its line read "On 16 Jul: archived." (Harrier has no sign-in).

## Findings (FAIL candidates — each reproduced in its own small script; the host reproduces)

### F-1. With a row open, a jump's landing and its lit mark disagree with what is on screen (F64, F70's keys, F86)

**Shape (a) — the page goes to the open row, but the pressed jump is lit and its heading turned white off screen.**
Presses (`f-j70.mjs`, A and C; first met in `f-s3` F70's keys): Hunter, `cards`, Admin → Users → open Cinch's row
(Outgoing) → type `cinc` in the search → press "Data" in the column → press the jump "From other squadrons" (or
"People") at its middle.
- Showed: Users opens with the search emptied, but the page goes in one step to scroll 3081 — Cinch's open row in view
  — and stops. "From other squadrons" is lit and its heading wears the white mark, yet that heading stands at 862, below
  the screen's foot (730). Pressing "People" the same way: "People" lit, its heading 2817 px above the screen.
- Control B, the same with no search typed: the page glides to the foot, "From other squadrons" on screen, lit — right.
- Expected: D3169 — the press opens Users at that group with the search cleared; D3103/D3163 — the lit jump is the
  group in view. Fable's F64 marks *which wins* (the jump or the open row, D3098) as a [READING] — both sides pictured
  for him below — but in neither reading may the lit jump and the white name a group that is not on screen.
- Pictures: `F70-j-A-others-rest.png` (the decisive one), `F70-j-C-people-rest.png`, `F70-j-B-others-rest.png` (control),
  `F70-3-keys-data-Enter.png` (the same by Enter).

**Shape (b) — the page lands at the pressed group, but the lit jump drifts to another.** Presses (`f-s2b.mjs` V2/V3,
`f-j64.mjs`): Hunter, `cards`, Users → open Rune's row (optionally type a sign-in name, unsaved) → type `run` → press
"Squadron config" → press "Incoming".
- Showed (frame by frame, `f-j64`): at 91 ms the page jumps to 1926 (the open row) with Incoming lit; at 155 ms the lit
  mark drops to "People" and then follows the glide — People → Outgoing → Incoming → From other squadrons; at rest the
  page is at its foot with the Incoming heading on screen (301) but **"From other squadrons" lit**, while the white was
  on Incoming. Rune's row stays open, his unsaved sign-in name kept (never lost — good); no guard note on leaving.
- Controls: row open with no search → Incoming lit (V1); search with no row → Incoming lit (V4).
- Pictures: `F64-j-1-row-open-run-typed.png`, `F64-j-2-at-150ms.png`, `F64-j-2-at-450ms.png`, `F64-j-3-rest.png`,
  `F64-V2-incoming-stop.png`, `F64-V3-incoming-stop.png`, `F64-V1-incoming-stop.png` (control), `F64-V4-incoming-stop.png`
  (control).

**Shape (c) — on Users itself, a row pressed open and a jump at once (F86's third case).** Presses (`f-s6` F86 c): Hunter,
Outlaw's row put half under the band by the wheel, pressed open at its shown part, "Incoming" pressed straight after.
Showed: the page glides to its foot, Incoming on screen, lit "From other squadrons" at rest (Incoming lit for one frame,
then the lit mark ran People → … → From other squadrons). Expected (F86): the jump wins. Picture `F86-3-jump-mid-slide.png`.

### F-2. A squadron picked while a jump's glide is running opens part-way down, its People heading under the band (F77)

Presses (`f-j77.mjs` case 1; first met in `f-s4` F77): Saber, `cards`, 142's Users at its top → press "From other
squadrons" → about 120 ms later open the squadron button and press 149's row.
- Showed: 149 opens at scroll 212, not its top; "People" lit but the People heading stands at 51 — under the pinned
  band (its foot 118) — and the first row is cut by the band.
- Controls: the same pick with no jump before it, and after the jump has settled, both open 149 at its top (scroll 0),
  People heading at 263, People lit.
- Expected: F77 — "no glide still running from an earlier pick, no hold left from a jump pressed just before the pick";
  S5 / D3163's builder's call — the picked squadron opens at its top.
- Pictures: `F77-j-1-rest.png` (decisive), `F77-2-jump-then-pick-midglide.png`, `F77-j-2-rest.png`, `F77-j-3-rest.png`.

## Every scenario on the run

| Scenario | Mark | What the screen showed at each EXPECTED | Pictures |
|---|---|---|---|
| **F-1** F59 + A23 (`cinc`, Hunter) | PASS | The column read off the screen: Users, Squadrons, Squadron config, Data — three other pages (no Display or Logic entry). On each, all four jumps pressable (no grey), with "cinc" typed on Users (where three were grey). 12 of 12 presses: Users opened, search box empty, whole list back ("People · 59", 61 rows), that jump lit, the white painted (heading colour 182.192.203 → 241.244.247 → back over about 1 s), no two lit. People's heading landed at 126.5 against the stopping line 126.2; Outgoing, Incoming, From other squadrons land with the page at its end (headings at 194/301/408, page 3229 of 3229 — they cannot reach the line). | `F59-cinc-<page>-0-column.png`, `F59-cinc-<page>-<jump>-first.png` / `-stop.png` (24) |
| A23 (a foreign-fold man: `heron`) | PASS | On Users all four jumps grey (the match is inside ▸149), on the other pages all pressable; 12 of 12 presses as above; ▸149 shut again after the clear. | `F59-heron-*` |
| **F-2** F60 (`zzzz`, spaces only) | PASS | 24 of 24 as above; no "Nobody matches." left on return. Spaces only: Users treats it as no search (no jump greyed). | `F59-zzzz-*`, `F59-spaces-*` |
| **F-3** F61 (`world`, 142 nobody moving) | PASS | Users no search: People 61, From other squadrons 0 — no Outgoing/Incoming jump; the same on Squadrons with or without a search ("From other squadrons 0" grey on Users under `outlaw`, pressable on Squadrons — as Users with no search). Then Outlaw posted out (Overseas, 1 Mar 27) on the Leave War; Admin always opens on Users (so "without visiting Users" cannot be done on the PC — RECORD); straight to Squadrons: "Outgoing 1" there, pressed: lands, lit, People · 60. | `F61-1-world-squadrons-search.png`, `F61-2-world-squadrons-nosearch.png`, `F61-5-after-post-squadrons-column.png`, `F61-6-outgoing-stop.png` |
| **F-4** F62 (on Users, `cinc`) | PASS | Grey People/Incoming/From other squadrons pressed at their middles: no scroll (0), search still "cinc", the keys left on the page (a typed x went nowhere). The lit Outgoing pressed on Users keeps the search (calibration of the read: it reports NOT ok, as it must). | `F62-1-users-cinc-column.png`, `F62-2-after-grey-presses.png`, `F62-3-users-lit-outgoing-stop.png` |
| **F-5** F63 (S4: a Filter tick, then a jump) | SHOW HIM | Tick "Pilots" (Filter · 1, "Showing 33 of 59"), no search → Squadrons → each jump: the tick is **kept** ("Filter · 1"), the group shown with "Nobody matches." where the tick empties it (Incoming — Basher is a WSO), heading counts whole. Tick + "cinc": the search cleared, the tick kept. The other side of the reading (cleared like a bell landing) is what A33's landing does — `A33-3-landed.png`. | `F63-1-users-pilots-tick.png`, `F63-2-tick-outgoing-stop.png`, `F63-2-tick-incoming-stop.png`, `F63-3-users-tick-and-cinc.png`, `F63-4-tick-cinc-incoming-stop.png` |
| **F-6** F64 (S4: open row + unsaved pick + search, away, jump) | SHOW HIM + **FAIL F-1** | Rune's row: no access choice could be picked by Hunter (149's and 150's choices not offered to him), so the unsaved change was a typed sign-in name. Search cleared; Rune's row still open with "wkrune@mail" kept; no guard note on leaving Users. Where the page stands: the pressed group (Incoming) on screen at the foot — but see F-1 (b): lit "From other squadrons". The reading's other side (page at the open row) is shape (a). | `F64-1-row-open-unsaved.png`, `F64-2-searched.png`, `F64-3-away-on-squadron-config.png`, `F64-V3-incoming-stop.png`, `F70-j-A-others-rest.png` |
| **F-7** F65 (+ Add a person half typed + search, away, jump) | RECORD | The form stays open with "Walkf" in it; on this build the list is NOT hidden under the open form; the search could be typed; from Data, Outgoing pressed: lands at the foot, lit, search empty, the form still as typed above. No blank page. | `F65-1-add-half-typed.png`, `F65-2-add-plus-search.png`, `F65-3-outgoing-first.png`, `F65-3-outgoing-stop.png` |
| F66 (Waiting for access + search, jump) | NOT WALKED | No world holds a waiting request, and making one needs a stranger's request door from the sign-in screen, which this run's kit has not got. Named cut. | — |
| F67 (S4: the "Users" entry, not a jump) | SHOW HIM | With "cinc" typed, Squadrons → the Users entry: the search **kept** ("cinc"), the list filtered, the jumps grey again by it. Beside F59 this reads as two behaviours from one column — shown to him. | `F67-1-users-entry-after-cinc.png` |
| **F-8** F68 + A30 (quick presses) | PASS | Outgoing then From other squadrons 200 ms apart: the last wins, one white (From other squadrons), search empty. People twice: People lit, one white. People pressed when Users had been left near its top: moved to the line, white shown. A30 People → Incoming → Outgoing 120 ms apart: Outgoing lit and white, search empty. | `F68-1-two-presses-200ms.png`, `F68-2-people-twice.png`, `F68-3-people-no-move.png`, `F68-5-A30-three-quick.png` |
| F68 (a wheel during a jump's glide) | RECORD | From Squadrons, "From other squadrons", a wheel of −300 at 120 ms (the page then at about 33 — the wheel could move it only ~33 px, lesson 45): the lit mark fell to People at once and followed the glide, the glide ran on to the foot, and **the white never showed**; at rest "From other squadrons" lit (the foot's own). | `F68-4-wheel-mid-glide.png`, `F68-j-wheel-mid-glide-rest.png` (frames in `.tmp/n244-f/f-j70.out`) |
| **F-9** F69 (a squadron picked on another page, then a jump) | PASS | Hunter, "cinc" typed on 142, Squadrons, pick 149: Admin stays on Squadrons; the jumps are 149's before any press (People 9 · Incoming 1 · From other squadrons 3, no Outgoing); Incoming pressed: 149's Users at Incoming (Heron), search empty, People · 9. Saber on 150 (no Incoming): People 0 · Outgoing 1 · From other squadrons 4 — Incoming absent, as on Users; each pressed lands. | `F69-1-picked-149-on-squadrons.png`, `F69-2-149-incoming-stop.png`, `F69-3-saber-150-on-squadrons.png` |
| **F-10** F70 (the column steady; hover) | PASS | The four jumps' boxes identical on Users, Users+search, Squadrons, Squadron config and Data (x 380.4, y 168/198/228/258, 182×28). On the other pages the pointer is a hand; no hover tint (background stays clear, colour unchanged) — as on Users. | `F70-1-hover-incoming-on-squadrons.png` |
| A24 (keys: Tab, Enter, Space) | PASS (with F-1) | From each other page, Shift+Tab from the page's entry reached the jump (2–4 presses); the app's cyan ring on it (1.6 px); Enter (Squadrons), Space (Squadron config), Enter (Data) each pressed it, search emptied, the jump lit. After the press the keys sit on the group's heading. The Data case met F-1 (a row the previous Space had opened). The column does not scroll at 730 high (432 of 432), so "both scroll edges" (lesson 41) has nothing to reach at this size. | `F70-2-focus-ring-incoming.png`, `F70-3-keys-squadrons-Enter.png`, `F70-3-keys-squadronconfig-Space.png`, `F70-3-keys-data-Enter.png` |
| A31 (a mouse jump, then Space) | PASS | After a mouse press on Outgoing from Squadrons the keys are on the page (body); Space scrolled the page (3080 → 3595), Space again at the foot moved nothing, PageDown nothing, ↑ 40 px; the Outgoing group never folded ("▾ Outgoing · 1"), no jump re-ran. | `F70-4-A31-mouse-then-space.png` |
| **F-11** F71 (reduced motion) | PASS | People, Outgoing, From other squadrons from Squadrons: the page lands in one step (two scroll values: start and end), right place, jump lit, the white shown steady then gone (three colour states, no fade). | `F71-1-reduced-outgoing.png` |
| **F-12** F75 (S5: picked from Users' foot) | SHOW HIM | Saber at 142's foot ("From other squadrons" lit) picks 149: the first frame already shows 149 at its top; at rest scroll 0, People lit, People heading at 263 under the pinned row, no white. | `F75-1-142-at-foot.png`, `F75-2-pick-149-first.png`, `F75-2-pick-149-rest.png` |
| F76 | RECORD | From the middle (142 at 300 → 142 again): top, People lit. From the top 142 → 149: top, People lit. 150 (page can scroll 142 px only; every group in view): People lit before and after the pick. | `F76-1-from-middle-pick-142-rest.png`, `F76-2-from-top-pick-149-rest.png`, `F76-3-pick-150-first.png`, `F76-3-pick-150-rest.png` |
| F77 | **FAIL F-2** (and RECORD) | 142 deep → 149 → 150 → 142 in 1.2 s: settles on 142 at its top, People lit, nothing still gliding (RECORD, fine). A jump pressed then a pick mid-glide: F-2 above. | `F77-1-round-three-fast.png`, `F77-j-1-rest.png` |
| F78 (the squadron already picked) | PASS | 150 picked again: nothing moved (scroll 0 → 0), People still lit, no white. | — (read in `f-s4.out`) |
| F80 (picked on the Leave War) | PASS | Saber picks 149 on the Leave War, then Admin: Users of 149 at its top, People lit. | `F80-1-admin-after-leavewar-pick.png` |
| A25 | RECORD | Saber at 142's Incoming with Basher's row open picks 149: 149 at its top, People lit, no row open (Basher's not carried). Hunter's menu: "142 Your squadron · 149 Full access · 150 View only"; picking 150 takes him to View-only Sched (Admin not among his pages there). | `A25-1-basher-open.png`, `A25-2-pick-149-first.png`, `A25-2-pick-149-rest.png`, `A25-3-hunter-menu.png`, `A25-4-hunter-pick-150-rest.png` |
| **F-13** F79 (picked with things in hand) | SHOW HIM | (a) "heron" typed on 142, pick 149: the search is **kept**; 149's jumps grey by it except Incoming (lit), the list shows Heron under Incoming — jumps match the list. (b) NOT WALKED: 142's Filter for Saber has no tick naming 149 (ticks: Pilots, WSOs, Personnel, IP, IW, IR, A, B, C, D, OCU, Member, Admin, "Plans 142", Master admin). (c) Rune's row open with an unsaved sign-in name: the pick is refused — "Blocked: save or cancel the open row, then pick 149." — 142 stays, the row and its typing kept. (d) "+ Add a person" half typed: "Blocked: add or cancel the new person, then pick 149.", the form kept. (e) ▸149 open at 142's foot, pick 149: on 149's page the folds (▸142, ▸150) are shut; back at 142, ▾149 is open as left. (f) Harrier's short row open in 142's 149 fold, pick 149: on 149 no row is open — not a short row on his own page. | `F79-a-search-heron-pick-149-rest.png`, `F79-b-1-tick-on-142.png`, `F79-c-1-pick-with-unsaved-row.png`, `F79-c-2-after.png`, `F79-d-add-half-typed-pick-149-rest.png`, `F79-e-1-fold-149-open-pick-149-rest.png`, `F79-e-2-back-to-142-rest.png`, `F79-f-1-harrier-short-row.png`, `F79-f-2-pick-149-rest.png` |
| **F-14** F82 PC + A27 (a row half under the band, every list) | PASS for every list a row could be put there | Each row put with its name half under the band by the wheel (row top ≈104, band foot 118.2), pressed at its shown part: People (Outlaw), Outgoing (Cinch), Incoming (Basher), From other squadrons → View only (Kestrel, a short row), 149's fold People (Merlin, short) — each opened and the page moved 6–7 px in one step so the name's top stands at 118.1–119.3 (the band's foot ±1 px): just enough. **Not cut-able:** 149's fold Outgoing (Harrier), Incoming (Heron) and ▸150 (Mako) sit within the page's last screenful — even with Mako's row opened first the page ends before they reach the band; each opened in place with its name showing. Archived fold and "Waiting for access": none in the world — NOT WALKED. | `F82-<man>-1-cut.png`, `F82-<man>-2-opened.png` (Outlaw, Cinch, Basher, Kestrel, Merlin, Harrier, Heron, Mako) |
| F83 (another row open above) | PASS | Anvil open near the top (editor 299 px), Outlaw cut by the band, pressed: Anvil shut, the page moved −311 in one step and Outlaw's name sits at 118.1 — not shot off, not half under, one move. A row open below (Zulu) closing as Outlaw opens: moved 6 px only (the slide). | `F83-1-anvil-open-outlaw-cut.png`, `F83-2-outlaw-opened.png`, `F83-3-zulu-below-closed.png` |
| F84 | PASS / RECORD | A row fully in view (Anvil) opened: nothing moved (0 → 0). A row cut by the screen's FOOT (Outlaw, 30 px showing) opened: nothing moved; its Save stands below the screen (1018 on a 730 screen) — reachable by scrolling — RECORD (what it did before U6c not known here). The page's last row (Mako) cannot be put under the band at the page's end — not reachable. | `F84-1-anvil-in-view-opened.png`, `F84-4-row-cut-by-screen-foot-opened.png` |
| F85 (the band takes the press) | PASS | A press on the band 6 px above its foot, over a row lying under it: the press lands on the band (`accTop`), nothing opens, no move. 2 px below the band's foot on the row's sliver: it opens, name at 118.9. | `F85-1-press-on-band.png`, `F85-2-press-2px-below-foot.png` |
| F86 | RECORD + **FAIL F-1 (c)** | Double press on the cut row: opens then shuts, the page left where the first press slid it (7 px), nothing still moving. A wheel down right after opening: the wheel wins (465 → 459 slide → 659), the row stays open. A jump at once after opening: F-1 (c). | `F86-1-double-press.png`, `F86-3-jump-mid-slide.png` |
| F87 (keys) | PASS | Tab from the pinned search goes Filter → + Add a person → the first row (Ace), and the page goes to its top to show it (from 1500 to 0) — RECORD. Shift+Tab onto Outlaw cut under the band: the page moves 6 px, Outlaw's button top at 118 (clear of the band), a visible ring; Enter opens it, name at 118.9; Tab into its first box: at 119. Note in passing (a lead, outside this change): the row's keyboard ring is the browser's own white ring, not the app's cyan (D1646) — to check. | `F87-1-tab-into-list.png`, `F87-2-enter-then-tab.png`, `F87-3-shift-tab-onto-cut-row.png`, `F87-4-enter-tab.png` |
| F89 (first Outgoing row cut) | PASS | Cinch opened from under the band: lit stays Outgoing throughout, no white. | `F82-cinch-2-opened.png` |
| F90 / H3 (rows that open by themselves) | PASS | A bell landing on Kestrel (below) brings his row to the screen's middle in one step (row middle 23 px from the visible middle), and nothing moves afterwards (no slide). A cleared search bringing back an open row (A28): Outlaw's name at 380, clear of the band. A row pressed open by hand while cut slides (7 px). | `A33-3-landed.png`, `A28-2-cleared-open-row-in-sight.png`, `H3-1-by-hand-slides.png` |
| A28 (typing and filtering while scrolled) | PASS / RECORD / part NOT WALKED | At 1600 the pinned search pressed: no move. Typing "c": page to 819, "i": to 0 — the list shrinks under the page, the browser's own clamp (RECORD; no jump to an old hidden row). Cleared: stays at 0. Outlaw open, "zzqq", cleared: the page brings Outlaw back (name at 380). The Filter tick/untick part did not run (the script's chip press missed — not drawn at that moment) — NOT WALKED. | `A28-1-typed-then-cleared.png`, `A28-2-cleared-open-row-in-sight.png` |
| **F-15** A33 (the bell's landing, not replayed) | PASS | Line made by presses: Saber gave Kestrel Plan of 142 ("Saved"); Hunter's bell: "Kestrel · Fri 4 Dec · Given Plan of 142 · Saber · now". With "zzqq" typed and a WSOs tick hiding him, the tap: search emptied, the tick cleared ("Filter"), Kestrel's row ringed (the app's 2 px blue inset ring) mid-screen, "From other squadrons" lit. Away to Squadrons and back inside the ring's life: Users at its top, People lit — the landing not taken again (the ring still on his row, out of view). After 8 s on Data, and after picking 149 and back: no ring, top, People lit. | `A33-1-search-and-tick-hide-him.png`, `A33-2-bell-open.png`, `A33-3-landed.png`, `A33-4-back-within-ring.png` |
| **F-16** F73 (reload on another page) | PASS | "cinc" typed, Squadron config, reload: the sign-in is asked again (as built until the database step), Admin opens on Users, nothing remembered greys a jump; from Squadron config, Incoming lands right. | `F73-1-after-reload-incoming-stop.png` |
| F74 (roles) | PASS | Hunter (Plan 149, View 150) picks 150: View-only Sched, his pages "View-only Sched · Help" — no Admin. Kestrel (149's admin, Plan 150, View 142): on 149 the column and jumps are 149's; picks 150: Admin stays, 150's jumps (People 0 · Outgoing 1 · From other squadrons 4), "From other squadrons" pressed lands; picks 142: View-only Sched, no Admin. | `F74-1-hunter-picks-150.png`, `F74-2-kestrel-150-others-stop.png`, `F74-3-kestrel-picks-142.png` |
| *If time* F91 (PC67, W2560, N830) | PASS | At each size: from Squadrons with "cinc", Incoming lands (page at its end, lit, white, search empty); Outlaw cut by the band opens with his name at the band's foot (PC67 119.6/119.3, W2560 118.5/118, N830 119.7/119.8); Saber's pick of 149 from the foot opens at its top, People lit. N830 keeps the desktop layout (the column at x 16). | `F91-PC67-*`, `F91-W2560-*`, `F91-N830-*` (0-users, 1-incoming-first/stop, 2-outlaw-opened, 3-picked-149) |
| *If time* A32 + F72's PC part | PASS | On Squadrons with "cinc" typed, the real window 1536 → 900 → 700 → 600 → 700 → 900 → 1536 wide (nothing pressed): at 700/600 the phone's layout (Squadrons alone, ‹ back); at 900 and 1536 again all four jumps pressable; no sideways spill; the search still "cinc" hidden behind; Incoming pressed after: lands right. | `A32-1-w1536.png` … `A32-7-w1536.png`, `A32-8-after-resize-incoming-stop.png` |

## What only his PC's real wheel (or his own eyes) can show
- Every wheel here is Playwright's mouse wheel through the browser's input (headless Chromium); a real wheel's
  momentum and Windows' smooth scrolling may run longer — F-1 (b) and F-2 both turn on what the page does while a glide
  is running, so a real wheel or a second press during it is worth his look.
- Fonts: Arial in every test browser.
- The slide's "smoothly, once": on his PC the slide is a 6–7 px step in one frame (not a visible glide) — whether that
  reads as a jump to his eye is his look.

## Lessons of §7.11 the run's scenarios name — what showed
- **L3** (what tells him a press happened): the white on the landed heading, painted, every press; missing only in F68's
  wheel-mid-glide case (RECORD) and wrongly placed in F-1 (a) (white on an off-screen heading).
- **L5** (a row moved into sight, checked against what stands over it): every slide's name measured against the band's
  foot; the bell landing and the cleared search too — all clear; F-2 leaves People's heading under the band.
- **L10** (a page shown again): F61 (a posting made on the Leave War, Squadrons read without a reload — count right);
  A33 (back within the ring).
- **L11** (zoomed out, 2560): F91 — same results at PC67 and W2560.
- **L12** (every page a thing opens from): three other Admin pages × four jumps × four searches.
- **L17** (shows/hides/resizes): A32's window both ways.
- **L20 / L45 / L49 / L51 / L52** (quick, interrupted, holds): F68, A30, F77, F86 — F-1 (b)/(c) and F-2 are exactly a
  hold (or a glide) interrupted by a second thing; F68's wheel that could barely move the page ended the hold.
- **L22** (what is drawn): the white read as painted colour on every frame (241.244.247 peak).
- **L25** (every place): every list a row opens in on 142's Users, inside both folds.
- **L26** (where the row ends): name top against band foot, each case.
- **L27** (neighbours): the jumps' boxes identical on every page.
- **L31** (real 125% windows): every run in a browser started at 1.25 (0.8375 at PC67).
- **L34 / L35 / L36 / L38** (pinned part, keys where the app leaves them): F62, F87, A24, A31 — the keys after a mouse jump
  sit on the page; after a key jump on the group heading; Shift+Tab onto a cut row brings it clear.
- **L37** (a measure against the ruling's words): People lands at the stopping line exactly; the other groups land with
  the page at its end, short of the line — "at that group" read as the group's heading on screen.
- **L39** (scroll anchoring with pinned rows): F83 — one move, name clear; A28 — no throw.
- **L40** (width changed with nothing pressed): A32 — the jumps come back pressable.
- **L41** (rings at the column's scroll edges): the column does not scroll at 730 (432 of 432) — nothing to reach.
- **L46** (leave and re-enter within a one-off signal): A33 — the landing not taken again.
- **L47** (visible-screen measure): PC only here; the phone's is walker P's.

## What was NOT walked (named)
- F66 (no "Waiting for access" request in any world; making one needs the sign-in screen's request door).
- F79 (b) (no Filter tick naming 149 on 142's page — the ticks listed above).
- A28's Filter tick/untick mid-list (the script's chip press missed).
- F82 in the Archived fold and on a "Waiting for access" request (none in the world); F82 for Harrier, Heron and Mako
  inside the folds and F84's last row (the page ends before they reach the band — opened in place instead).
- A24 at the column's scroll edges (the column does not scroll at this size); A30's "long page whose travel starts late".
- The phone parts of F82/F88/F81/F72 (walker P's).

## Scripts (all under `raptor-port/scripts/handpass/n244/f/`, run from `raptor-port/`)
`f-lib.mjs` (copied from n235 e-lib, retargeted), `f-jump.mjs` (v2), `f-slide.mjs` (v2), `f-post.mjs` (the kit's
postOut), `f-probe.mjs`, `f-s1.mjs` (v1 ran the 48 presses then stopped on a missing semicolon before writing its JSON;
v2 `ONLY=f62`), `f-rejudge1.mjs` (v2 — the 48 re-judged from v1's printed lines with the near-white judge),
`f-s2.mjs`, `f-s2b.mjs`, `f-j64.mjs`, `f-s3.mjs`, `f-j70.mjs`, `f-s4.mjs`, `f-j77.mjs`, `f-s5.mjs` (v2 is the cited
run; v1's pictures were overwritten by v2's under the same names), `f-s6.mjs` (v1 ran F83; v2 `ONLY=f86,f87,f84b,a28,bell`),
`f-s7.mjs`, `f-s8.mjs`. Logs: `raptor-port/.tmp/n244-f/*.out`, `run-log.txt`, `*-rows.json`. Every browser each script
opened was closed by the script; no server was started.

**Walk: 230 pictures · 44 scenarios walked (5 with parts not walked, named; F66 not walked) · 2 open findings (F-1 in three shapes, F-2)**

Rulings: none this session (a walker; nothing ruled).
