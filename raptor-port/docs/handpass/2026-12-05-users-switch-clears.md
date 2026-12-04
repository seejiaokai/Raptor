# Evidence sheet — his D3315: on Admin → Users every change of the squadron in view clears the Filter's ticks and the search (chat A278's helper, 5 Dec 26)

Branch `claude/squadron-switch-filter-clear-0b5a3c`, at `6ebc77c51` when the check began (the change itself: `a007bdeaf`,
`raptor-port/src/ui/UsersPanel.tsx`, search `D3315`). Backlog: `[USERS-SWITCH-CLEARS-FILTER]`. The drawing of record:
`docs/mock/2026-12-04-users-switch-clears/` (pictures 3 and 6). Part A (no checks lock) laid down this sheet, the
scenarios, the roll-call, the sizing and the scripts; Part B (the lock) builds, runs the suite and walks.
**Not in this check:** D3316's other pages (Inputs, Quals, Logic, the Leave War's Balances, the week's searches) —
not built; their own check comes with their build.

## 1. The tier (§5) — WALK
1. Money / who counts as present — NO: the ticks and the search narrow a list on screen; no count of who is present,
   no OIL, nothing owed is read from them.
2. The published record — NO: nothing published, signed or amended is touched.
3. Saved data — NO: the ticks and the search live only in the open page (`useState` in `UsersPanel`), never stored;
   the change adds no write.
4. A shared drawer — YES (the host's answer, kept): no drawing routine changed, but the clear must hold at every
   route that changes the page's squadron — the picker, the ☰ menu, the bell's landings, "Edit on 142 →", a hidden
   Users under another card — several openers into one page, and it cannot be answered NO with a written reason.
5. A new gesture or mode — NO new control; an existing control's outcome changes (the pick now also clears).
6. A new surface — NO.
7. Roles — NO: who may see or change whom is unchanged (`perms.ts` untouched).
8. The warning list — NO.
→ **WALK.** Nothing new he will see (D1625): the drawing he answered (pictures 3, 6) is the look; no new box, mark or
button. No security read (D1411): sign-in and who may see what are untouched.

## 2. The rulings that apply, in the app's words
| Ruling | What it says | Checked on the running build |
|---|---|---|
| D3315 | Every change of the squadron in view on Admin → Users clears the Filter's ticks and the search: the picker, a bell line or "Edit on 142 →" bringing another squadron, his own move at midnight, a pick made while another Admin card shows | (Part B) |
| D3316 | Every other page's filter and search clear too — each drawn first | not built; out of this check |
| D3293 | (replaced by D3315, which states it whole — archived) | — |
| D3007 / D3005 | A bell tap on a man of the squadron in view: ticks that hide him all go, ticks that leave him stay; the search goes where it hides him | (Part B, B3) |
| D3305 / D3289 / D3169 | Jumps: on Users itself never touch the ticks; from another Admin card the search goes, the ticks go only when they hide everyone in the group | (Part B, B4, B5) |
| D2652 N5 | "Edit on 142 →" opens his row on his squadron, ticks and search let go | (Part B, W5) |
| D3222 / D3103 | A picked squadron opens Users at its top, People lit; the lit jump follows what is in view | (Part B, W4) |
| D2654 | The "All squadrons" tick retired; the squadron picked open, the rest folded | (Part B, W1 — the fold) |
| D3092 | The waiting requests are never filtered | (Part B, B8) |
| D3084–D3086, D3093–D3095, D2647 | The search's own behaviour inside one squadron | unchanged; seen in passing |
**Clashes:** none. D3315 replaced D3293 (archived in its recording commit); D3315 narrows nothing of D3007, D3305,
D3289 — they are its "within one squadron" half, as its row says. **Readings open (`npm run readings`, 5 Dec 26):**
none on D3315 or D3316; the readings this check finds are §13's, put to him at his look.

## 3. The scenarios
Designed by GPT-6 Astra (A1–A24) and a fresh, blind Fable (F1–F42), each blind to the other, on one brief (D2443):
`docs/superpowers/briefs/2026-12-05-users-switch-clears-scenarios-{brief,astra,fable}.md`. Combined by the host into 26
walked steps and a set-aside list, each with its reason: `…-scenarios-combined.md`. Neither designer is the builder.
Look-only rows for the item: none (`grep -h 'Look only: \[USERS-SWITCH' .claude/decisions-full/*.md`, empty).

## 4. The roll-call (§6, §2a) — the Filter's ticks and the search at a change of the squadron in view
The thing: the Users page's own narrowing (the Filter button's count and light, the panel's ticks, the search box, the
Showing line, "Nobody matches."). One row per place it is drawn and per opener of a squadron change (§6: a navigating
action gets one row per opener). Columns: SHOW — the new squadron drawn whole; USABLE — the opener works and the page
is usable after; PAINTED — what else stands there. The last three filled during the walk.

| # | Place / opener | Expected (has it / must not, because…) | SHOW | USABLE | PAINTED |
|---|---|---|---|---|---|
| R1 | Users, desktop: the top row (search, Filter, "+ Add a person"), the Showing line, every group (Waiting, People, Outgoing, Incoming, From other squadrons, View only, other squadrons' folds, Archived) | has it — the whole list after any change | | | |
| R2 | Users, phone: the same, and the four jumps under the search | has it | | | |
| R3 | The Filter panel itself, open at the change | has it — no tick on the new squadron; open/shut a reading | | | |
| R4 | Users kept under another Admin card (desktop), and the phone's list of Admin cards | has it — whole when Users shows again | | | |
| R5 | The desktop's jumps under Users in Admin's left column | must not change their rule (D3289/D3305) — they read the cleared ticks | | | |
| O1 | The top bar's squadron picker (desktop) | has it | | | |
| O2 | The ☰ menu's squadron picker (phone) | has it | | | |
| O3 | A bell posting line about another squadron's man (Hunter, Plan of 149; Saber, his bell showing 149) | has it — even where the ticks did not hide him | | | |
| O4 | The bell's waiting-for-access line for another squadron | has it | | | |
| O5 | "Edit on 142 →" | has it (already so by D2652 N5) | | | |
| O6 | His own move at midnight | has it — **no door yet** (Transfer not built, D2659): carried by the unit test, not walked | test | — | — |
| O7 | A Plan of his ended while on that squadron (`maybeReenter`) | has it — not reachable by presses in one tab (set aside, combined list) | — | — | — |
| O8 | The member view and back | RECORD — Admin is left, the page opens afresh | | | |
| O9 | Undo of a squadron in view (150) | RECORD — where the squadron changes, whole | | | |
| O10 | Sign-out and in | whole for the next person — Admin is left (as built) | | | |
| N1 | Jumps on Users itself | must not clear — within one squadron (D3289) | | | |
| N2 | Jumps from another Admin card | must not clear the ticks unless they hide the whole group (D3305) | | | |
| N3 | A bell line about a man of the squadron in view | must not change — D3007's cells | | | |
| N4 | Midnight with no move | must not clear — within one squadron | | | |
| N5 | The picker opened and shut, the squadron in view picked | must not clear — no change | | | |
| N6 | A pick refused (a row open) | must not clear — no change happened | | | |
| N7 | Save, Undo, Redo of a change on one squadron | must not clear — within one squadron | | | |

**Rows by kind of change (§6), each run:** a navigating action — one row per opener (O1–O10 above, each "is he still
on the page he started from": the Admin page, Users or the card he was on — recorded in the walk); a changed
quantity — the clear is read by the bell's landing in the same draw (`findIn`/`filtIn`, `useRingLanding`'s
`listed`/`found`): the landing's early exits (a man the ticks hide; a search that hides him) must read the cleared
values — B1's three sides walk each; a component's second home — none (Users is drawn once; its jumps under Admin's
left column are UsersJumps, reading the same ticks — R5); a listener above its own component — none added; a storage
writer — none. No other kind applies: nothing removed, renamed or moved, no new record kind, no input or setting read.

## 5. The door check (§3) — not applicable
No new gesture or mode: every opener above already existed; the change adds an outcome to each, walked per opener.

## 6. The sizing lines (§7.0, `walk-ledger.md`)
1. **Type:** C (an existing control's changed outcome — the pick) with D's shape (one state, several openers into it).
2. **What only a walk could find:** an opener the clear does not reach in the real app (the unit test drives each
   entry directly and the bell's ring and entry in two draws, where the app does them in one); a frame of the new
   squadron drawn narrowed; the phone's ☰ picker and its keys; the page's place after the pick; the hidden Users under
   another card; the within-one-squadron routes left as they were.
3. **The ledger:** type C walks found faults in about half (8 of 15), the large finds on wide jobs with many doors;
   type D every time — here the D part (several openers) is what the walk is sized on. The nearest walks: D3004–D3007
   (the bell's landing, chat 227: two walkers, 87 + 252 pictures) and D3305 (the jumps, chats 253–270).
4. **The walk chosen:** three scripts on one frozen build, phone and desktop each — W1–W8 (the picker's routes), B1–B9
   (the bell and within one squadron), C1–C8 (open work, readings, the plain-user round) — 26 steps, about 70 worlds;
   and the drawing check (`sw-draw.mjs`, `SW_AFTER=1`). Walkers: two Opus helpers in their own browser worlds (one per
   device), on one served build; the host opens every deciding picture and reproduces every finding. No size beyond
   the two required: the change reads one value of the page and changes no layout (the drawing check and W7 measure
   the top row). Carried by a test, not walked: his own move at midnight (`msq-users-switch-clears.test.tsx`, "a change
   not by his hand" — it calls the squadron's entry directly, not a press; no door exists yet). The routes the scripts
   start from were driven first on the build before the change (`sc-probe.mjs`, `sc-probe2.mjs`), and every new read was
   calibrated there: on that build each D3315 step FAILS (the carried ticks), each within-one-squadron step PASSES.
5. **After the walk:** its row in the ledger (Part B).

**The §7.11 lessons, one by one** (scenario or reason): 1 state table — W1 (six narrowings) × the openers; 2 drags —
none in this change; 3 what tells him — the whole list, pictured after each press; 4 a window leaving the page
working — the ☰ menu, the panel (W1 p, C1); 5 a row moved into sight — the ring in sight (B1, W5); 6 the phone's
keys — C2, his iPhone look; 7 frame-by-frame motion — none; 8 the drawing — step 26; 9 lists measured — the list is
unchanged; W7 measures the top row; 10 hidden and shown — W3, B2; 11 how much fits — no reading depends on it; 12
every page a window opens from — the picker from Users, another card, the card list (W1, W3), the bell from Users and
another card (B1, B2); 13 pinch — none; 14 keyboard boxes — `#accFind` only (C2); 15 bars over a scroll — the pinned
top row after W4's pick from the foot; 16 after a refusal — B6 (cancel, pick again); 17 show/hide — the panel shut three
ways (C8), the add form (C3, C8); 18 print — none; 19 windows closed each way — C8 on WebKit touch and desktop; 20, 21,
26 gestures — taps only; the phone-only keys named for his look; 22 drawn pixels, first frames — W1's frame recorder;
23 what a tap opens — B1/B3 expect the ruled landing (D1691, D3007); 23b side-by-side boxes — W7; 24 flicked to the
foot — W4; 25 every place — the bell's man in People (B1), on another card (B2), within one squadron (B3); 27
neighbours moved — W7; 28 on a phone what opens proved first — the scripts picture the ☰ menu open before the row is
pressed (W8); 29 midnight — B9 (no move); the move has no door (O6); 30 a picture within 100ms of each phone tap —
`press()` on every deciding tap; 31 a page that scrolls inside itself — the Users page scrolls the window, the panel is
short; none; 32 readings shown both sides — §13; 33 words read as their reader — the refusal's words (B6) recorded.

## 7. The drawing check
(Part B) `SW_AFTER=1 SW_ORIGIN=<frozen> SW_BUNDLE=<bundle> P_OUT=<walk folder>/draw node docs/mock/2026-12-04-users-switch-clears/sw-draw.mjs both`
— its own pictures go to the walk's folder, never over the drawing's.

## 8. The walk
(Part B.) Scripts: `scripts/handpass/n278/` — `sc-lib.mjs` (the driver), `sc-common.mjs`, `sc-world.mjs` (the worlds:
`plan`, `lines`, made by presses), `sc-walk-a.mjs`, `sc-walk-b.mjs`, `sc-walk-c.mjs`; the probes `sc-probe.mjs`,
`sc-probe2.mjs`. Pictures: `docs/img/handpass/2026-12-05-users-switch-clears/<run>/`.

**Calibration (Part A, 5 Dec 26, on the frozen build before the change, `c9bfd9e7e`, served at :4785; rows and pictures
kept outside the checkout, in the helper's scratchpad):** every step whose EXPECTED is D3315's clear FAILED there, by the
carried ticks or search — W1 (all six narrowings, desktop and phone, the ☰ menu and the top bar's button), W2, W3, W4,
W6, W7, B1 (the WSOs side — the question's own example), B2, B5b, B6b, B6c, B8, C1a, C2, C7, C8's picks; every step whose
EXPECTED is "within one squadron nothing changes" or a refusal PASSED — W8, B3a–c, B4, B5a, B6a, B7, C6, and C8's
within-one-squadron steps (the panel shut three ways, a row cancelled, Save and Undo, the add form, the bell, the ☰ menu,
another card and back); W5 PASSED ("Edit on 142 →" already let go of both, D2652 N5), and B1's Pilots and search sides
PASSED (D3007/D3005 already let go of what hides him) — so on the new build a PASS of W1/B1-WSOs/B2/W3 is the change
itself, not the script. Fixed in the scripts by the calibration: the phone's top row has no box of its own (`display:
contents`); a jump greyed for an empty group is not pressed (B4 moved to 149, where "From other squadrons" has people);
an unchanged open row lets the pick through, a changed one refuses it (B6a/B6c, B7 use a changed row); the bell's own
press is the landing when a request waits (B8); the phone picks by the ☰ menu, W1 alternating with the top bar's button.
Facts it showed, for §13: "Showing … · Clear" takes the ticks away and leaves the search (C8, as built); a pick moves the
keys to the picker's button on a desktop and to nothing on the phone (C2).

## 9. The re-walk after any fixes
(Part B.)

## 10. The cases carried by a test
| Case | Test | What it proves | Through the controls? |
|---|---|---|---|
| His own move at midnight | `src/ui/msq-users-switch-clears.test.tsx` "a change not by his hand…" | the page clears when its squadron changes by an entry no press made | no — calls `enterSquadron` directly; the route has no door yet (O6) |
| (others: Part B) | | | |

## 11. The break tests
(Part B.)

## 12. Errors seen
(Part B.)

## 13. What was NOT walked, and why
See the combined list's set-aside rows (his own move at midnight; a Plan ended; the View holder; the Tracker's Stay;
a failed save; three squadrons and wide screens; members; bell lines that open nobody). Readings to put to him with
pictures (from both designers): R-a the Filter panel open across a change; R-b folds tapped with no search, carried or
reset; R-c an add form open at a pick; R-d where Users stands after a pick made under another card; R-e 142→149→142
unseen clears; R-f an Undo that takes the squadron away.

## 14. The model reads
(Part B: GPT-6 Astra and a fresh, blind Opus, the same brief, after the walk.)

## 15. What the walk and the reads found, and each disposition
(Part B.)

## 16. The gate counts
(Part B.)

## 17. His look, and the Walk line
(Part B.)

**Tests changed by the build, checked not weakened (Part A, 5 Dec 26):** case (j) of `msq-users-filter.test.tsx` turned
round (asserts every tick gone and the whole count, stronger than before); the seven older cases in
`msq-s2-rejudge.test.tsx`, `msq-s2-rejudge3.test.tsx`, `msq-s2-row.test.tsx` type the search again after a pick to find
the same man, and keep every assertion they made about him (rejudge3 adds one: the pick cleared the search) — none
weakened.
