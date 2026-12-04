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
| D3315 | Every change of the squadron in view on Admin → Users clears the Filter's ticks and the search: the picker, a bell line or "Edit on 142 →" bringing another squadron, his own move at midnight, a pick made while another Admin card shows | PASS — every opener walked (W1–W7, B1, B2, B8, C1–C3a), both devices; the move at midnight by the unit test (no door yet) |
| D3316 | Every other page's filter and search clear too — each drawn first | not built; out of this check |
| D3293 | (replaced by D3315, which states it whole — archived) | — |
| D3007 / D3005 | A bell tap on a man of the squadron in view: ticks that hide him all go, ticks that leave him stay; the search goes where it hides him | PASS — B3a–c both devices; B3d RECORD |
| D3305 / D3289 / D3169 | Jumps: on Users itself never touch the ticks; from another Admin card the search goes, the ticks go only when they hide everyone in the group | PASS — B4 both devices, B5a/b desktop |
| D2652 N5 | "Edit on 142 →" opens his row on his squadron, ticks and search let go | PASS — W5 both devices |
| D3222 / D3103 | A picked squadron opens Users at its top, People lit; the lit jump follows what is in view | PASS — W4 both devices; W3r RECORD |
| D2654 | The "All squadrons" tick retired; the squadron picked open, the rest folded | PASS — W1: the squadron picked open, the rest folded; C4 RECORD (a fold opened by hand) |
| D3092 | The waiting requests are never filtered | PASS — B8 both devices: Nova waiting on 149, unfiltered |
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
| R1 | Users, desktop: the top row (search, Filter, "+ Add a person"), the Showing line, every group (Waiting, People, Outgoing, Incoming, From other squadrons, View only, other squadrons' folds, Archived) | has it — the whole list after any change | has it — W1 ×6, W2a/b, W3, W4, W6, B1 ×6, B2 (desktop), the drawing check's d2 | yes — every later press worked (C8) | the top row where a fresh open draws it (W7: search 336.68 wide, Filter at x 994); nothing over it; the page at its top (W4) |
| R2 | Users, phone: the same, and the four jumps under the search | has it | has it — W1 ×6 (re-walk 2), W2–W7, B1 ×6, B2, B8, the drawing check's p2 | yes | the top row where a fresh open draws it (W7: Filter 77 wide); the tapped picture alone shows the passing "Saving…" chip over "Filter" for a moment after a bell tap (walker P; it goes) |
| R3 | The Filter panel itself, open at the change | has it — no tick on the new squadron; open/shut a reading | has it — C1a, both devices: no tick on 149 | yes — reopened, every chip usable | shut by the pick (C1b, RECORD — reading R-a) |
| R4 | Users kept under another Admin card (desktop), and the phone's list of Admin cards | has it — whole when Users shows again | has it — W3 (Squadrons card, round trip; the phone's card list), B2 | yes | coming back: the page at its top, People lit (W3r, RECORD — reading R-d) |
| R5 | The desktop's jumps under Users in Admin's left column | must not change their rule (D3289/D3305) — they read the cleared ticks | as ruled — B5a (the search goes, the WSOs tick stays, 24 of 61), B5b (149 picked on the card, a jump: whole) | yes | — |
| O1 | The top bar's squadron picker (desktop) | has it | has it — W1 ×6, W2, W4, W6, W7, C1–C3a | yes | — |
| O2 | The ☰ menu's squadron picker (phone) | has it | has it — W1 (☰ ×3, the top bar's button ×3, re-walk 2), W2–W7, C1–C3a | yes | — |
| O3 | A bell posting line about another squadron's man (Hunter, Plan of 149; Saber, his bell showing 149) | has it — even where the ticks did not hide him | has it — B1 ×6 each device (WSOs, Pilots, the search; Hunter and Saber), B2 | yes — Raven ringed in sight | — |
| O4 | The bell's waiting-for-access line for another squadron | has it | has it — B8, both devices (re-walk 2; the first run's FAIL was the script's case-sensitive match) | yes — Give access / Refuse | Nova's request under Waiting for access; the note "1 waiting for access to 149" |
| O5 | "Edit on 142 →" | has it (already so by D2652 N5) | has it — W5, both devices, still whole 7 s later | yes — Hunter's row open whole, ringed | — |
| O6 | His own move at midnight | has it — **no door yet** (Transfer not built, D2659): carried by the unit test, not walked | test | — | — |
| O7 | A Plan of his ended while on that squadron (`maybeReenter`) | has it — not reachable by presses in one tab (set aside, combined list) | — | — | — |
| O8 | The member view and back | RECORD — Admin is left, the page opens afresh | RECORD — C5 (149 and 142, both devices): Users opens whole | yes | — |
| O9 | Undo of a squadron in view (150) | RECORD — where the squadron changes, whole | RECORD — C7 (desktop): Undo "adding a squadron" lands on 142 whole, People 61 lit (reading R-f) | yes | the note "Undid: adding a squadron" |
| O10 | Sign-out and in | whole for the next person — Admin is left (as built) | has it — C6, both devices (Hunter, then Kestrel) | yes | — |
| N1 | Jumps on Users itself | must not clear — within one squadron (D3289) | kept — B4, both devices (Pilots + "e", Showing 4 of 8 through Others and People) | yes | — |
| N2 | Jumps from another Admin card | must not clear the ticks unless they hide the whole group (D3305) | kept — B5a (desktop; the jumps under Admin's left column are desktop-only) | yes | — |
| N3 | A bell line about a man of the squadron in view | must not change — D3007's cells | kept — B3a (tick stays), B3b (every tick goes, Admin hid him), B3c (the search goes, Pilots stays); B3d RECORD (reading R-g) | yes — Osprey ringed | — |
| N4 | Midnight with no move | must not clear — within one squadron | kept — B9, both devices (the phone's in re-walk 2): Filter · 1, "r", Showing 12 of 32 past 00:00 | yes | — |
| N5 | The picker opened and shut, the squadron in view picked | must not clear — no change | kept — W8, both devices | yes | — |
| N6 | A pick refused (a row open) | must not clear — no change happened | kept — B6a ("Blocked: save or cancel the open row, then pick 149."), B7 (the bell's line refused alike), C3b (the add form) | yes — cancelled, the pick goes through whole (B6b) | the grey "Blocked:" note; on a desktop C3b's covers most of the "Admin" title (as built, not this change) |
| N7 | Save, Undo, Redo of a change on one squadron | must not clear — within one squadron | kept — C8, both devices (Save then Undo of Ranger's View of 149; the panel shut three ways; a row cancelled; the add form; another card and back) | yes | — |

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
5. **After the walk:** its row in the ledger — written 5 Dec 26 (`walk-ledger.md`).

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
Run 5 Dec 26 on the frozen build (`28f6d6536`, bundle `index-iWpHmBTd.js`): `SW_AFTER=1 SW_ORIGIN=<frozen> SW_BUNDLE=<bundle> P_OUT=<walk folder>/draw node docs/mock/2026-12-04-users-switch-clears/sw-draw.mjs both`
— its own pictures go to the walk's folder, never over the drawing's. **BUILT OK on both devices:** 142 narrowed ("r", Filter · 1,
Showing 12 of 32), 149 picked: People · 10 whole, the search empty, Filter plain, no Showing line. The host opened
`draw/d2-149-built.png` beside the drawing's `d3-149-proposed.png` and `draw/p2-149-built.png` beside `p3-149-proposed.png`:
the same, part for part. The drawing was made on the change's own build, so no difference over 2px is possible but a
drift since; none.

## 8. The walk
Scripts: `scripts/handpass/n278/` — `sc-lib.mjs` (the driver), `sc-common.mjs`, `sc-world.mjs` (the worlds:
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

**The walk's results (5 Dec 26, the frozen build `28f6d6536`, bundle `index-iWpHmBTd.js`, served at :4783 under the
checks lock, 02:38–03:28 MPST).** Two Opus walkers, one per device, each in its own browser world (desktop: Chromium at
125%; phone: WebKit 402×874, touch), on worlds the host made by presses (`sc-world.mjs`); the walkers' reports
are kept whole in `docs/superpowers/briefs/2026-12-05-users-switch-clears-walk-{desktop,phone}.md`.
- **Desktop:** 48 rows — 39 PASS, 8 RECORD, 1 FAIL (B8, the script's: it matched the request row's "Nova" case by case,
  and the row's first line is the sign-in, "nova@mail"); 121 pictures; no page or console error.
- **Phone:** 38 rows walked — 29 PASS, 8 RECORD, 1 FAIL (B8, the same script fault); W1's other five narrowings and B9
  not walked at first (below); 121 pictures; no page or console error.
- **Re-walk 2 (the host, the same build and lock):** the phone's W1 ×6 (three by the ☰ menu, three by the top bar's
  squadron button) PASS, B8 PASS on both devices (the script reading /nova/i), the phone's B9 PASS — so every step of
  the combined list is walked on both devices, save the desktop-only B5, C7 (the left column's jumps; a squadron made
  for Undo).
- **The phone's "Your access is suspended":** walker P's lead, reproduced by the host (`sc-susp.mjs`): the test browser,
  not the app — Playwright's WebKit lays a saved world into the first context of a fresh browser cut short (240 of 384
  records, the accounts among those lost), so Saber's sign-in found no account. The driver now lays the world by an
  init script and checks the count (`sc-lib.mjs` `mk`, as `scripts/drawcheck/lib.mjs` `layWorld` does); every opening
  since landed whole. The trap is written in `walk-scripts.md` §3.
- **RECORD rows, read by the host:** W3r (coming back to Users from another card: its top, People lit), C1b (the panel
  shut by the pick), C3b (a typed add form refuses the pick: "Blocked: add or cancel the new person, then pick 149."),
  C4 (a fold opened by hand on 142 is still open after 142 → 149 → 142), C5 (the member view and back: whole), C7 (an
  Undo that takes 150 away lands on 142 whole), and B3d (a bell line about a man of the squadron in view empties a search
  that did not hide him, the tick staying — as D3005's own words have it, "as the tap already clears a typed search", and
  as on the build before the change: settled, not a reading).
- **The host opened** the deciding pictures: the drawing pair on both devices (§7), the phone's W1 re-walk (`findOnly`:
  narrowed with "r", then 149 whole), B8's landing (Nova waiting on 149, the search empty, Filter plain) and B9 after
  midnight (Filter · 1, "r", Showing 12 of 32 kept).

## 9. The re-walk after any fixes
No fix touched what the app does: the reads' one finding was four stale sentences (two code comments, a test's head
note and the behaviour register — §15). Nothing to re-walk; no new build. The re-walk above (re-walk 2) was of the
steps the test browser's trap had left unwalked, on the same build.

## 10. The cases carried by a test
| Case | Test | What it proves | Through the controls? |
|---|---|---|---|
| His own move at midnight | `src/ui/msq-users-switch-clears.test.tsx` "a change not by his hand…" | the page clears when its squadron changes by an entry no press made | no — calls `enterSquadron` directly; the route has no door yet (O6) |
| A Plan of his ended while on that squadron | none — the same clear runs at any change of `pageUnit('own')`, which this route changes (the code reads, §14) | — | no — not reachable by presses in one tab (O7, set aside) |
| No frame of the new squadron drawn narrowed | the blind Opus read's proof 1 (a frame recorder in the unit world, the picker and a bell line with its ring): none narrowed | and W1's frame recorder on both devices | W1 yes; the proof no |

## 11. The break tests
- `msq-users-switch-clears.test.tsx`: 5 cases red before the change (`a007bdeaf`'s message), green after; its 2
  within-one-squadron cases green before and after.
- The walk's own: every step whose EXPECTED is D3315's clear FAILED on the build before the change (`c9bfd9e7e`, §8's
  calibration), and PASSES on this one — so a PASS is the change, not the script.

## 12. Errors seen
- No page error, console error or failed request in any run, either device.
- The full unit suite on `28f6d6536`: 1 file failed — `msq-guard-rollcall.test.ts`, which counts the two-squadron test
  files by name and expected eight; the change's new `msq-users-switch-clears.test.tsx` is the ninth. Fixed: the count
  and its words to nine, naming the new file (that file 49 of 49 green). Not a weakening: the guard still checks each
  of the nine is left out of its three prefixes.
- The phone's "suspended" sign-ins — the test browser's trap above, not the app.
- Seen in passing, not this change: on a desktop the grey "Blocked:" note of C3b sits over most of the page's "Admin"
  title while it shows (as built).

## 13. What was NOT walked, and why
- His own move at midnight (O6): no door — "Transfer to Sqn" is not built (D2659); carried by the unit test (§10).
- A Plan of his ended while on that squadron (O7), the View holder, the Tracker's Stay, a failed save, three squadrons,
  wide screens, members, bell lines that open nobody: set aside in the combined list, each with its reason.
- B5 and C7 on the phone: desktop-only by their nature (the left column's jumps; C7 made a squadron for the Undo).
**The readings, to put to him at his look with pictures (each as built now; the recommendation is to keep it):**
- R-a The Filter panel, open when the squadron changes, is shut on the new squadron (C1b).
- R-b A group folded or opened by hand stays as he left it across a change (C4: 149's fold, opened on 142, still open
  after 142 → 149 → 142); the search's own presses on the groups go with the search. A fold hides nobody — its count
  shows — so the list is still whole.
- R-c An add form with something typed refuses the pick ("Blocked: add or cancel the new person, then pick 149."); an
  empty one closes and the pick goes through (C3a, C3b).
- R-d After a pick made under another Admin card, Users shows at its top with People lit (W3r).
- R-e 142 → 149 → 142 made on another card clears 142's narrowing though he never saw 149's Users (W3 round trip) — as
  D3315's "every change" says.
- R-f An Undo that takes the squadron in view away (150 undone) lands on 142 whole (C7).

## 14. The model reads
On an exported copy of `28f6d6536` (`docs/codex-guide.md`, "Reading a commit that is not the branch head"), the
branch's handoff block, this sheet, the scenario and walk briefs and the walk scripts taken out; the same brief, with
the finder wording and the demo-data exclusion verbatim (§4); each reader blind to the walk and to the other.
- **GPT-6 Astra** (read-only): ran. No defect; seven ranked scenarios, sixteen explicit negatives (the access-request
  bell, cross-squadron bell lines, "Edit on …", both pickers, Users hidden under a card, Admin unmounted, Plan holders,
  members and View holders, refused picks, every group, the Showing line, same-squadron bells and jumps, the landing's
  folds, Undo / Redo, the turned older tests).
- **A fresh, blind Opus** (ran tests in the copy): ran. No fault in behaviour — the new test 7 of 7; proof 1 (a frame
  recorder: no frame of the new squadron narrowed, after the picker or a bell line with its ring) and proof 2 (through
  the real controls: a pick under Squadrons, the access-request bell, 142 → 149 → 142 on another card) both green. One
  finding, low, records: four places still said the rule D3315 replaced (§15). One question: groups shut by hand stay
  shut across a change (reading R-b).
- The reports: `docs/superpowers/briefs/2026-12-05-users-switch-clears-read-{brief,astra,opus}.md`; the proofs
  `…-read-opus-proofs.md`.

## 15. What the walk and the reads found, and each disposition
| # | Found by | What | Disposition |
|---|---|---|---|
| 1 | the walk (both B8) | the script matched "Nova" case by case | the script's; fixed (/nova/i); re-walked PASS both devices |
| 2 | walker P | "Your access is suspended" at some phone sign-ins | the test browser's trap, reproduced (240 of 384 records); the driver fixed; re-walked; written in `walk-scripts.md` §3 |
| 3 | the full unit suite | the roll-call test's count of two-squadron files (eight, now nine) | fixed — the count and its words to nine; that file 49/49 green |
| 4 | the blind Opus read | four places still said "a pick keeps the ticks and the search": `ui-contracts.md` (the Users filter line), two comments in `UsersPanel.tsx`, the head note of `msq-s2-u3-edit.test.tsx` (D201 step 1) | reproduced (the reader's proof: 4 of 4 failing), fixed in the reader's words, the proof green (not kept — a check of wording); no behaviour touched, no re-walk |
| 5 | the blind Opus read | groups shut by hand stay shut across a change | reading R-b, put to him |
| — | the readers' tidiness notes | the clear of the search's presses on the groups can never be seen (that layer is read only while a search is typed); the squadron read twice in one draw; the within-one-squadron bell case types no search | filed, not fixed (the tidiness note's rule) — in the reports |

## 16. The gate counts
- Unit, the full suite on `28f6d6536` under the checks lock: 1266 of 1267 files, 20331 tests passed, 1 failed (#3
  above), 5 expected fails, 21 skipped, 14 to do (1225 s). After the fix: `msq-guard-rollcall.test.ts` 49/49; with the
  records fix `msq-users-switch-clears`, `msq-s2-u3-edit` 25/25.
- Build (`npm run build`, typecheck and bundle): clean, the frozen bundle walked.
- The code check of the changed lines (`npm run lint:changed`): NOT RUN — it could not compare against `main` (its lint
  timed out over 177 files); this round changed in `src` only comments and a test's count; the change itself was
  checked against the batch at its build (no new finding, `a007bdeaf`'s message).
- GitHub's run: the branch has no pull request (the batch's work) — not run here.
- The document check, 5 Dec 26 (copied; its list of new rulings against `main` — the batch's — left out):
  `Docs: OUTSTANDING 273 items (+44 −1, −1 all in ARCHIVE) · DECISIONS D1–D3322 · homes OK`
  `docsize: OVER by 1361, deferred (D29)` — `HANDOFF.md` and `OUTSTANDING.md`, the batch's, not this check's.

## 17. His look, and the Walk line
**His look card:**
1. On Admin → Users, tick a Filter (WSOs, say) and type in the search, then pick 149 at TALON: 149 opens with its whole
   list — Filter plain, the search empty.
2. Do the same, then tap a bell line about a 149 man: the same, his row ringed.
3. Within one squadron nothing changed: a tick and a search stay through People, Outgoing, Incoming and a bell line
   about one of 142's own.
4. Six small points, each as built now, with pictures, on the look page (R-a … R-f) — keep them as they are?
The look page draft: `docs/mock/2026-12-05-users-switch-look/index.html`.

`Walk: docs/handpass/2026-12-05-users-switch-clears.md · 286 pictures · 5 surfaces · 26 orders, both devices · MISSING: none (his own move at midnight carried by a test — no door yet)`

**Tests changed by the build, checked not weakened (Part A, 5 Dec 26):** case (j) of `msq-users-filter.test.tsx` turned
round (asserts every tick gone and the whole count, stronger than before); the seven older cases in
`msq-s2-rejudge.test.tsx`, `msq-s2-rejudge3.test.tsx`, `msq-s2-row.test.tsx` type the search again after a pick to find
the same man, and keep every assertion they made about him (rejudge3 adds one: the pick cleared the search) — none
weakened.
