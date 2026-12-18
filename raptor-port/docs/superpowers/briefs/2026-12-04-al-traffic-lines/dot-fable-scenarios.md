# Fable's scenarios for the walk of D3279 — a removed traffic line is a dot in the gap

**Model:** Fable 5.2 (`claude-fable-5-2`) — checked from my own session header before starting.
**Blind:** I read only the exported copy at `C:/x281` and wrote only this file. No handoff block was pasted into me; none was read. The app was not run — every scenario names the exact input to run.
**Read:** the brief; the plan's "Build state — chat 277"; `Modals.tsx` lines 120–300 (`trGoneHTML`, `trRuns`, `trPaintInPlace`, `AirPop`); `08-windows-tools.css` (`.airpop-box`, `.airrow`, the D3279 rules, `.airview`); `04-pucks-sections.css` (the palette and the `:empty::after` rules); `engine/trafficmarks.ts` whole; both tests; the drawing's pictures `dot-2-close-P`, `dot-3-close-P`; the 4 Dec walk brief's W1–W23; the evidence sheet §3, §6, §11; the full row of D3279; `[AL-MARK-GAPS]`, `[TRAFFIC-WIN-LEADS]`; the checklist's lessons 1–33.

## Two things the reading of the code predicts (the walker proves or disproves each on screen)

**P1 — the hollow ring is probably painted FILLED, in both lists.** The stylesheet's hollow rule is `#airBody .trgone > span[data-aln]{background:transparent;border:1.5px solid var(--alc)}` — it weighs one id, two classes/attributes, one element. The dot's own rules, `#airBody .airrow.trgone > span:is([data-alc],[data-aln])` (typing list) and `#airBody .airview > .trgone > span:is([data-alc],[data-aln])` (read list), each weigh one id, THREE, one element, and each sets `background:var(--alc)`. The heavier rule wins on `background`, so a waiting dot would get the border AND the fill in the same colour — a solid dot. The unit test reads the rule text only, never the cascade. This is the same shape as "the walk's fault 2" of 1 Dec 26 noted in `04-pucks-sections.css` (a waiting mark drew solid because its rule weighed less). The drawing's picture shows a true ring, so the built app would depart from it. → D1.

**P2 — a dot's place CAN still be filled.** `trafficmarks.ts` `trStep` was not changed by the D3279 build (comments only) and still says "between two kept lines a new line with no old line left to pair fills a removed line's kept place there". Add row only appends, but typing gets a new line between two kept lines: retype the line below the dot and add its old words back at the foot. The dot then vanishes. D3279 point 2: "nothing fills a dot's place". → D2.

## The common world (made through the app's own controls)

Sign in `ad` / `a`. Pick a day not yet published (call it Monday) with a wave that has a Traffic button. On Edit Schedule open the wave's Traffic window, make its list exactly four lines by typing / Add row / ✕:
`L1 = 2 X FIGHTER / EAST LOW / 5000-9000 / 0900H`, `L2 = 1 X HELO / SOUTH / 500 / 0930H`, `L3 = 1 X TANKER / AR NORTH / FL220 / 1100H`, `L4 = 2 X TRAINER / WEST LOW / 3000-6000 / 1300H`. Done. Publish (the four sign-offs, then Publish) — this is the Original. "Publish AL n" below = the four sign-offs and Publish again. Devices: **P** = iPhone-size WebKit 402×874; **D** = desktop Chromium 1536×864. "The dots" are read with `document.querySelectorAll('#airBody .trgone > span')` — each one's `getBoundingClientRect()`, `getComputedStyle().backgroundColor / borderTopWidth / borderTopColor`, and a close-up picture.

---

## The scenarios, ranked

### D1 — rank 1 — the waiting dot is a RING: hollow, on every face that shows a waiting removal (P and D)
- **Surface:** Edit Schedule's typing list (live), the working Scheduler Board's window, View-only Sched "Working draft — not issued" (read list).
- **Setup:** the common world. Edit Schedule → Traffic → press ✕ on L2. Do not publish.
- **Action:** read the one dot in each of the three places; picture each at 4× (a clip of 40×20px round the dot). Then Publish AL1, reopen each, read again.
- **EXPECTED (D3279 point 2: "a hollow ring while the removal waits, filled once that amendment is out"; the drawing `dot/dot-2-close-P.png` shows a ring with the window's dark inside):** while waiting, `backgroundColor` is `rgba(0, 0, 0, 0)`, a 1.5px border in AL1's lemon `rgb(248, 243, 55)`, and the pixel at the dot's centre is the window's own background, not lemon. After Publish AL1: `backgroundColor` lemon, the centre pixel lemon.
- **Disproves it:** the waiting dot's computed `background-color` is lemon, or the centre pixel is lemon — the ring and the filled dot look the same, so nothing tells a removal still waiting from one already out (see P1 above; I expect this to FAIL in both lists).
- **Also record:** at D with device scale 1 the 1.5px border is drawn 1px or 2px — is a hole still visible (lesson 22: pixels, not the style)?

### D2 — rank 2 — "nothing fills a dot's place": put a removed line back by retyping, and the older dot must stay (P and D)
- **Surface:** Edit Schedule typing list; then View-only issued and a look back.
- **Setup:** common world. ✕ on L2; Publish AL1 → a filled lemon dot between L1 and L3. Reopen the window (AL2 now waiting).
- **Action (what a scheduler does to put the helo back where it was, since Add row only adds at the foot):** tap L3's box, replace its words with L2's exactly; tap L4's box, replace with L3's exactly; Add row, type L4's exactly; tap away. The list reads L1, L2, L3, L4 again. Picture after each tap-away. Then Publish AL2; open the window on Edit Schedule, View-only issued (`us` / `us`), and a look back at AL1.
- **EXPECTED (D3279 point 2: "nothing fills a dot's place — Add row adds at the foot"):** AL1's lemon dot is still drawn between L1 and the line under it, in every step and after AL2 is out; the look back at AL1 shows it as that version's own.
- **Disproves it:** the lemon dot disappears from the live list or from AL2's issued face (the engine's "fills a removed line's kept place" branch — P2). Shorter input for the same branch: with the AL1 dot between L1 and L3, retype L3's box to `9 X NEW`, Add row, type L3's exact words — the list is [L1, 9 X NEW, L3, L4-moved…]; simplest of all: list [L1, L3] (remove L4 first, before the Original), dot between; retype L3 → `N`, Add row → type L3: does the dot survive?
- **If the host judges this inside the open reading** (a comparison cannot tell "inserted" from "edited and re-added"): then RECORD, pictures of both steps — "the reading's case — shown to him", because the ruling's words say the opposite of what he would see.

### D3 — rank 3 — the state table: each face × each kind of dot (lesson 1) (P and D)
- **Setup:** common world. ✕ L2, Publish AL1. ✕ L4, Publish AL2. ✕ L1, leave waiting (AL3).
- **Action:** open the window in each place and read every dot (count, order, colour, fill) — one cell each, pictured:

| Face | AL1's dot (L2's place) | AL2's dot (L4's place, the foot) | AL3's dot (L1's place, the top) |
|---|---|---|---|
| Edit Schedule, live (typing list) | lemon, filled | orange `rgb(255,149,72)`, filled | mint `rgb(79,235,200)`, ring |
| Scheduler Board, working (typing list) | the same | the same | the same |
| View-only, "Working draft — not issued" (read list, admin) | the same | the same | mint ring |
| View-only, issued (member `us`/`us`, and admin) | lemon, filled | orange, filled | **no dot — L1 still listed, plain** (D3141) |
| Edit Schedule, look back at AL2 | lemon, filled | orange, filled | none, L1 listed |
| Edit Schedule, look back at AL1 | lemon, filled | **none — L4 still listed** | none, L1 listed |
| Edit Schedule, look at the Original | none; four plain lines | | |
| Board, look back | the word, no button, no window (D3014) | | |
- **EXPECTED:** as the table (D3279 points 2, 3; D2970; D3141; D3014; "newest or older alike" = AL1's and AL2's dots differ in colour only).
- **Disproves it:** a cell with a different count, colour or fill; a dot of a later amendment on an earlier look; an issued face showing the waiting ring; two faces disagreeing on the order.
- **Colour source:** each dot's colour equals the colour of that AL on the day's own key line on the page behind (two surfaces that must agree) — read both.

### D4 — rank 4 — runs: 2, 3, 4 dots in one gap, two amendments in one gap, two gaps merging into one (P and D)
- **Setup A (two amendments, "their order" is the lines' order, not the order of removal):** common world; ✕ L3, Publish AL1; ✕ L2, leave waiting. EXPECTED: between L1 and L4, two dots side by side — first the ring in AL2's colour (L2 stood first), then lemon filled (as the drawing `dot-2-close-P`), centres 10px apart (look only). Then the mirror on another wave/day: ✕ L2 first (AL1), then ✕ L3 (waiting) → lemon first, the ring second.
- **Setup B (two gaps merge):** a wave with five lines; AL1: ✕ lines 2 and 4 (dots in two gaps). Waiting AL2: ✕ line 3 (the line between the two dots). EXPECTED: ONE run of three in the gap between lines 1 and 5: lemon, ring, lemon — at 22, 32, 42px from the row's left (typing) / 15, 25, 35px (read list); no dot left alone in a gap that no longer exists.
- **Setup C (4+ and the top / the foot):** remove the first three of six lines in one amendment (three dots above the first line left), then the last two (two below the last).
- **Action:** read each dot's `left`, `top`, and the `--trk` of its parent (`el.parentElement.style.getPropertyValue('--trk')`), in the typing list, then the same world in View-only "Working draft" and issued.
- **EXPECTED (D3279 "several removed lines in one gap stand side by side, one dot each, in their order"; look only 10px apart):** one dot per removed line, none on top of another (no two rects equal), all on one line of height, in the lines' order; typing list and read list agree on count and order.
- **Disproves it:** two dots at one place (reads as one — his "2 dots" lost); a dot of a run dropped onto the next line's words; in the read list a second dot 10px lower than the first (a `trrun` without its shared row), or the gap growing 10px per dot.

### D5 — rank 5 — the typing list: top, middle, foot, and every line removed — is each dot whole and in sight? (P and D)
- **Setup:** four separate waves or days, one case each, waiting and again after publishing: (a) ✕ L1 only; (b) ✕ L2 only; (c) ✕ L4 only; (d) ✕ all four.
- **Action:** picture the whole window; read each dot's rect against: the window head's bottom edge, `#airBody`'s rect, the box above, the box below, the Add row / Done foot, and (d) the line "No traffic booked yet — add a row.".
- **EXPECTED:** (a) the dot above the first line, wholly below the head's line and wholly inside the window (D3279 "above the first line"); (b) in the middle of the 6px gap — the space above and below it equal within 1px (look only); (c) below the last line, wholly above the foot's line (D3279 "below the last"); (d) RECORD exactly what it shows — four dots and the words under them (his open question D) — with: no dot touching or covering the words, none cut by the head.
- **Disproves it:** a dot cut off, hidden under the head, overlapping a box's border or the "No traffic booked yet" words; (a) or (c) drawn in a gap between two lines instead.
- **Then scroll:** make the list 14 lines long with a dot at the top and one at the foot; scroll the window to its foot and back (finger on P, wheel on D). EXPECTED: each dot moves with its lines, never left behind or drawn over the head or the foot.

### D6 — rank 6 — the read list: the thin row, shared by a run; top, foot, after a wrapped line, every line removed (P and D)
- **Surface:** View-only issued (member), View-only "Working draft" (admin), Edit Schedule look back.
- **Setup:** from D4's and D5's worlds, published. Make L3 long enough to wrap on P (`1 X TANKER / AR NORTH / FL220-FL260 / 1100H-1230H / CALLSIGN TEXACO`).
- **Action:** measure each line's top and height and each dot's rect.
- **EXPECTED (look only):** one removed line or a run of them adds exactly ONE 10px row between the two lines (`next.top − prev.bottom == 10`, whether 1, 2 or 3 dots); the dot 6px, 2px below the row's top, its left 15px from the list's left = the left edge of the first letter of the lines' words (compare with a `Range` rect of the next line's first letter), the next 10px along; at the top the row is above the first line, at the foot below the last; after a wrapped line the dot sits under the wrapped words, clear of them (drawing `dot-3-close-P`). Every line removed: RECORD — the row of dots, then "No traffic booked." (his open question D; drawing `dot-4-all-removed-view-*`).
- **Disproves it:** 20px for two dots; a dot overlapping the tail of a wrapped line; the dot at the bullet's column, not the words'; lines with no dot between them moved apart.

### D7 — rank 7 — what a press of ✕ now moves (lessons 27, 28, 30) (P and D)
- **Setup:** common world, published; a second, never-published day with the same four lines (no marks there — the comparison surface).
- **Action:** on each day measure every box, every ✕, Add row and Done; press ✕ on L2 (P: a real tap, pictured within 100ms of the lift, pointer left in place, and settled); measure again. Then on the published day, tap ✕ twice at ordinary double-tap speed on the same spot.
- **EXPECTED:** every row under the pressed one, Add row and Done move up by exactly one row's pitch (the box's height + 6px), the SAME figure on both days ("the list closes up when ✕ is pressed, as any list does" — D3279; two surfaces that must agree); the dot adds 0px; rows above do not move; the window's top edge and head do not move. Second tap: RECORD what it removes (the line that slid under the finger — as on `main` today) and that two dots then stand side by side.
- **Disproves it:** the published day's rows move by a different amount than the draft day's (the dot's element taking room); a row above moves; the first frame after the tap shows a 34px hole or a flash of the old row.

### D8 — rank 8 — Add row with a dot at the foot; ✕ then Add row in one amendment vs two (his open B, on the built dot) (P and D)
- **Setup 1:** common world; ✕ L4; Publish AL1 (filled dot below L3). **Action:** Add row; type `1 X UAV / NORTH / 2000 / 1500H`; tap away. **EXPECTED (D3279 "nothing fills a dot's place — Add row adds at the foot"):** the lemon dot stays, now in the gap between L3 and the new line; the new line wears AL2's waiting mark. Disproves: the dot gone, or drawn below the new line.
- **Setup 2 (B, one amendment):** common world; ✕ L4 (ring at the foot), then Add row straight away, same amendment. **RECORD exactly what it shows** — by the code: the ring goes and the new line reads as one changed line. Pictures before / after, P and D, beside Setup 1's — "shown to him".
- **Setup 3 (middle, one amendment):** ✕ L2 then Add row. EXPECTED: the ring stays between L1 and L3, the new row at the foot waiting (D3279) — this one is not open.
- **Also:** in Setup 1 type the new row's words to L4's exact old words. RECORD (a removed line typed back at the foot one amendment later: dot and an added line).

### D9 — rank 9 — Undo / Redo with the window open: a dot back into a box and back (P and D)
- **Setup:** common world, published; window open on Edit Schedule.
- **Action:** ✕ L2, ✕ L3 (two rings in one gap). Undo (the top bar) once, twice; Redo once, twice. After each press read the boxes' words in order and the dots; then close and reopen and read again (each press vs a reopen, as RW-W6). Repeat with the caret left in L4's box before each Undo (his iPhone's order — a tapped Undo takes no keys). Repeat on a day where AL1 already removed L1 (a filled dot at the top) so one dot must survive every press.
- **EXPECTED:** after Undo 1: L3 back in its own place as a box, one ring (L2's) between L1 and L3; after Undo 2: four boxes, no ring; Redo restores one then two rings in the same order; the screen after each press equals the screen after a reopen; the older filled dot never moves or doubles; no dot left where a box now stands (source: "as on `main` today" for the list, D3279 for the dots; M12).
- **Disproves it:** a stale dot beside a restored line; a ring that only appears / goes on reopen; a run that reads `--trk` 0,0 (two dots on one spot) after an in-place repaint; the caret's box losing its words.

### D10 — rank 10 — typing in the boxes beside a dot (P and D)
- **Setup:** AL1 removed L2 (filled dot between L1 and L3); then ✕ on L4, left waiting (a ring at the foot). For (c), a fresh common world.
- **Action:** (a) tap L3's box (under the dot), type six letters slowly, picture after each letter; tap away. (b) tap L1's box (above the dot), select all, type L2's old words exactly; tap away. (c) with a waiting ring made by ✕ on L2 in a fresh world (no AL1): type L1's box to L2's exact words, tap away.
- **EXPECTED:** (a) no letter lost, the caret kept, the dot not moving a pixel while typing; on tap-away the line wears the waiting mark and the dot stays where it was (M6, M9; "as on `main`" for the caret). (b) one changed line and the dot unmoved (D3279 point 1). (c) RECORD — by the code the ring jumps from the gap to above the first line and the line reads plain (the comparison sees "L1 removed, L2 kept"): the open reading's case, "shown to him", with its other side — the same typed one letter different, where the ring stays.
- **Disproves it:** the dot jumping about under the caret while he types; the keyboard dropping when the dot is re-placed (P); a box redrawn (its node replaced) on tap-away.

### D11 — rank 11 — the dot beside what can stand over it: a focus ring, the pointer, a finger (P and D)
- **Setup:** D4 Setup A's world (a ring and a filled dot in one gap).
- **Action:** Tab / tap into the box above the gap, then the box below; picture each at 4×. Hover the pointer over each dot for 2s (D). Tap each dot and the gap beside it (P). Tab from the box above the gap through to the box below, counting stops.
- **EXPECTED:** the dots stay wholly visible with either neighbour focused — RECORD what the focus ring and the dots look like together (no source says which is in front); a press on a dot does nothing and focuses nothing (look only "no box, no ✕"; the dot does not take the mouse); Tab goes box → ✕ → next box with no extra stop.
- **RECORD:** hovering shows no "Changed at ALn" / "Edited — goes out as ALn" words (the old row carried them; the dot's title cannot be reached) — is there anywhere in the window that says what a dot or its colour means? For his look, not a PASS.
- **Disproves it:** a dot hidden by the focus ring; a tap on the gap pressing the ✕ or focusing the wrong box; an extra Tab stop.

### D12 — rank 12 — beside the drawing he chose (D1424, D3271; lesson 8) (P and D)
- **Setup:** the drawing's own states: `dot-1-two-amendments`, `dot-2-after-x`, `dot-3-view-only`, `dot-4-all-removed-view` — rebuild each through the app (two amendments out plus one ✕ waiting; View-only issued; all removed).
- **Action:** picture the built app at the same size as each drawing picture (P 402 WebKit, D 1536), side by side; measure: dot 6×6; typing list left = 22px from the row's left (and against the first letter inside the box below — RECORD the difference in px between the dot's left and the letter's left); top and bottom space in the gap; 10px between dots; read list 15px / the 10px row.
- **EXPECTED:** each figure as the look-only list; nothing differs from the drawing by more than about 2px (D1494's measure), the ring a ring.
- **Disproves it:** any named size off; any difference from the drawing not named to him.

### D13 — rank 13 — the Scheduler Board's working window, phone and desktop layouts (P and D)
- **Setup:** D3's world. Open the board for Monday; open the wave's Traffic from the board (every opener the board has in each layout — lesson 12).
- **Action:** read the dots; ✕ a line there; Add row there; close by each way out (Done, ✕, a tap outside, Escape on D, a bar button) and reopen from Edit Schedule.
- **EXPECTED:** the same dots, order, colours and fills as Edit Schedule's window for the same wave (two surfaces that must agree; D3279 point 3); a ✕ pressed on the board leaves a ring that Edit Schedule also shows; the board under the window as it was left.
- **Disproves it:** the board's window drawing the removed line as a row, with no dot, or with dots of a different count.

### D14 — rank 14 — real browser at 125%, and zoom (lessons 11, 22, 31) (D only)
- **Setup:** D4 Setup A's world. Chromium STARTED at 125% scaling (`--force-device-scale-factor=1.25`, no emulated size), window 1536×864 css; then browser zoom 80%, 110%, 150%.
- **Action:** 8× pictures of the gap with its two dots, typing list and read list.
- **EXPECTED:** each dot round, whole, its edges not shaved by the boxes above / below; the ring still shows a hole; two dots still apart; the gap between the two boxes unchanged from the same list on a draft day.
- **Disproves it:** the ring closed up into a blob at 125% (then ring and filled cannot be told apart on his PC); a dot clipped to a half-moon; a dot blurred into the box's border.

### D15 — rank 15 — the swap and the equal lines, on the built dot (READING D3279, OPEN — RECORD, never PASS) (P or D, one device; pictures for him)
- **Case 1 (swap):** published [L1, L2]; type L1's box to L2's words and L2's box to L1's. RECORD — by the code: the first line plain, a ring where the other's old place was, the other line marked as added. Its other side: type both boxes to new words (two changed lines, no dot).
- **Case 2 (one of two equal lines removed):** published [L1, L1, L3]; ✕ the FIRST L1. RECORD — by the code the dot sits after the L1 left, not above it. Other side: [L1, L2, L3], ✕ L1 → the dot above the first line.
- **Case 3 (a line edited to another line's words):** published [L1, L2, L3]; type L2's box to L3's words. RECORD (one changed line, no dot). Other side: ✕ L2 (a dot).
- Each "the reading's case — shown to him", both sides pictured side by side.

### D16 — rank 16 — a line emptied by typing beside a removed line: two different marks, told apart (P and D)
- **Setup:** common world. Select all in L2's box and delete the words (leave the empty box; tap away); ✕ L3. Read; Publish AL1; read; Publish AL2 with another change elsewhere; read (now older).
- **EXPECTED (D3018 for the emptied box — its short line dotted while waiting, solid when newest, the small dot once older; D3279 for the removed line):** the emptied line keeps its row and box with its short mark INSIDE the box; the removed line has no row and a dot in the GAP. RECORD the two side by side once both are older — a 5px haloed dot inside a box and a 6px dot in the gap, same colour: can a person tell "emptied" from "removed"? For his look.
- **Disproves it:** the emptied box losing its mark; the gap dot drawn inside the box; the amendment look's short deleted line or small haloed dot drawn ON the gap dot as well (two marks for one removal).

### D17 — rank 17 — no dot where none is ruled (P and D, short)
- **Setup / action:** (a) a day never published: ✕ a line → the list closes, no dot, the same after Undo / Redo. (b) Publish it as the Original: no dot (the Original shows nothing). (c) View-only Sched, a saved plan of a day not yet published with a line removed in the plan: no dot. (d) a published day: switch a saved plan in / load an older version, RECORD the dots after (W21's cases, on the dot).
- **EXPECTED:** (a)–(c) no dot (D3279 point 4). **Disproves it:** any dot, or an empty 10px row in a read list with no dot in it.

### D18 — rank 18 — a wave taken off and brought back; waves moved (short, D)
- **Setup:** AL1 removed L2 (a dot). AL2: remove the whole wave. AL3 (waiting): bring it back (Undo is not the route — restore it by the app's own control / an older version loaded). Also: add a wave in front of this one in the working copy, then open this wave's window live and on a look back at AL1.
- **EXPECTED:** brought back: every line new, NO dots (M13); with a wave added in front, the window still shows this wave's own dots (W2's case, on the dot).
- **Disproves it:** dots from before the wave was removed; another wave's dots.

### D19 — rank 19 — the plain-user round (D1557) (P and D)
A scheduler's everyday run on a published day, end to end, pictures at each step: open Traffic from Edit Schedule → ✕ one line → look (ring) → Add row and type a new line → Done → the Traffic button's mark → the pending list / changes list names the traffic change → the four sign-offs → Publish → reopen (filled dot) → View-only as `us` / `us` (the dot, no boxes) → back as admin, Undo the publish if offered and reopen (RECORD ring or filled) → a look back at the Original (no dot). **EXPECTED:** the button, the lines, the dots and the lists agree at every step (W22's rule); every open / close control pressed.

---

## The lessons of §7.11 — which scenario covers each, or why it cannot apply
1 state table → D3. 2 drags / swipes → not applicable, nothing is dragged (the drag job is [TRAFFIC-DRAG], later). 3 what tells him a press happened → D7 (the ring after ✕, pictured), D19. 4 the page behind a window → unchanged by the dot; W13 / W14 of 4 Dec hold. 5 moved into sight against what stands over it → D5 (top / foot / scrolled), D11. 6, 7 handed to the phone / steered against its motion → nothing new handed over; "only his iPhone" items of the 4 Dec sheet §11 still stand, add: Apple's letters setting the box height the gap dot sits between, and a real finger's double tap on ✕ (D7). 8 approved drawing → D12, D1. 9 every list measured → D5, D6, D12. 10 page hidden and shown → the dot adds no state of its own; W14 holds; no new scenario. 11 depends on how much fits / zoom → D14. 12 every page the window opens from → D13, D3. 13 pinch → not applicable. 14 keyboard walk → D11 (Tab), boxes unchanged. 15 bar over a scrolling area → D5's scroll step (the head and the foot against a dot). 16 refusal at a box → none here. 17 show / hide / resize controls → the View-only "Working draft" switch pressed both ways in D3 (ring appears / goes). 18 print / download → the window is not printed or exported (the 4 Dec roll-call lists no such place); not applicable — the host should confirm the roll-call still has no print row. 19 windows over windows closed each way → D13. 20, 21 gestures → not applicable beyond the tap; D7 names what only his phone shows. 22 pixels, not styles → D1, D14. 23 what a tap opens → unchanged. 23b side-by-side boxes one height → D7's measures (box and ✕ per row unchanged). 24 top bar / scroll → D5 scroll step. 25 made through the app's controls in every place it can be put → D4, D5 (top, middle, foot, all, runs, two gaps). 26 what was under the fingers → D7. 27 every press that changes what stands beside a control → D7, D8, D9. 28 phone: what a removed part moves → D7 (named: rows below, Add row, Done move up one pitch). 29 reads today → not applicable. 30 tap pictured within 100ms → D7. 31 125% real window → D14 (the window's own scrolling is L7, older, filed). 32 a ruled word the build had to read; open readings both sides → D2, D8, D10c, D15. 33 words read as their reader → D5d / D6 ("No traffic booked." under dots — his D), D11 (no words say what a dot means).

## Explicit negatives — checked, no new scenario
- **Colour and underline of changed (not removed) lines, the emptied box's mark alone, `<` and ` · ` in a line, long words** — W9, W19, W20 of 4 Dec hold: the D3279 build changed only the removed line's element and its style rules; an unmarked or changed line's markup is untouched.
- **The Traffic button's own mark, the pending and changes lists** — W8, W22 hold; nothing new is saved (point 5) and the engine was not changed. Touched lightly in D19.
- **Every way out saving the half-typed line (F3), keyboard through the boxes, a member, a wave with no button** — W13, W23, M14 hold; the dot is no control.
- **Face / page / week / board-day switch with the window open; publish / undo of publish / unpublish with it open** — W14, W15 hold; the rows are still worked out afresh on each paint. D19 re-touches one publish.
- **A content security rule blocking the inline `--trk` (which would stack every run on one spot only on the live site):** searched the project's settings and pages — no such rule is set; no scenario.
- **A run too long for the window (about 30 dots on a phone, 45 on a desktop, would push sideways and could give the window a sideways scroll bar):** not a real list; noted, not walked. D4 goes to 4.
- **Light theme / other colour schemes:** none found in the styles read; the dot uses the same palette as every amendment mark.
- **The window never scrolling its own list at 18+ rows (L7):** older, filed; the dot makes it later, not sooner (no row kept). No scenario.
- **Data already stored reading differently (a day published under the old row):** excluded by D56 — and nothing is stored, the dots are worked out on each paint.

## Not done / limits
The app was not run and no test was executed; P1 and P2 are predictions from reading the stylesheet and the engine, to be proved on screen (D1, D2) and, if real, written as failing tests before any fix. I did not open the drawing's page `index.html` (cards A–G) beyond its pictures `dot-2-close-P` and `dot-3-close-P`, nor the full rows of D3018, D2970, D2971, D3014, D3141, D1647 — their rules are taken from the brief, the evidence sheet's roll-call and the code comments; the host should check D3's table against those rows.
