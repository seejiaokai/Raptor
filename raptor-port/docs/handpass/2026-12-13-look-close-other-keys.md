# [LOOK-CLOSE-OTHER-KEYS] — the evidence sheet (chat 377, 13 Dec 26)

The Model B trial's second Astra build (his D3941; Astra fixes too, his D3991). The job: four older ways a day's look,
closed or refused by the keyboard, dropped the keys to the page or left them under a bar — (1) the OIL list a keyboard
load or switch opens, on its close; (2) "That plan is no longer available"; (3) "That version is no longer available";
(4) the banner's own landings (Keep editing, Load) under the folded CREW tab. Expected: the keys on the day's plans
selector on the surface pressed (the design guide §2, keyboard table, row "A window, sheet or question"), and never under a
bar that stays. Branch `claude/look-close-other-keys-377`. Work order `raptor-port/docs/superpowers/plans/2026-12-13-look-close-other-keys-work-order.md`.

## The eight answers and the tier

1. Money / OIL — NO: only where the keys land changes; the OIL list's answers and what a load earns are untouched.
2. The published record — NO: the load, switch and refusals do what they did; nothing published changes.
3. Saved data — NO: nothing stored.
4. A shared drawer — **YES**: `FloatWindow.tsx` draws every floating window, and its way back on close changes; the
   banner's landing helper serves the week and the board.
5. A new gesture or mode — NO: no control added. 6. A new surface — NO. 7. Roles — NO. 8. The warning list — NO.

**Tier: WALK.** The scenarios designed blind by a fresh Fable and a fresh Opus (Astra builds, so it cannot design); the
roll-call (a shared drawer); a walk of the week and the board at his PC's size, keyboard only, the OIL list's ways out
and the other windows' ways back; a break test per surface; this sheet.

## The roll-call

| Surface / window | SHOW | USABLE (where the keys land) | PAINTED there |
|---|---|---|---|
| Week: the OIL list after a keyboard load, closed | YES — C1 | YES — the selector, by Later, Escape, ✕, Save (C1) | the cyan ring (D3990); nothing over it |
| Board: the OIL list after a keyboard load, closed | YES — C1, C9, C11 | YES — the selector; the board stays open; at 1000×700, a phone, 125% (C1, C11) | the cyan ring (D1646); clear of the board's bar |
| Week / board: the OIL list after a keyboard Switch (banner, plans menu row, Manage plans' Select) | YES — C2 | YES — banner and menu row walked on both (C2); Manage plans' Select carried by Astra's test "D865: Switch (Manage plans)" | the cyan ring |
| Week: "That plan is no longer available" | YES — C3 | YES — the selector (the look closes); a mouse press left as it was | the cyan ring |
| Board: "That plan is no longer available" | YES — C3 | YES — the same | the cyan ring |
| Week / board: "That version is no longer available" | YES — C3 (unarmed) | YES — the selector of the look still up (`.pv`); after the armed confirm: carried by reading only, NO-because no honest fixture reaches it in a browser (a stale confirm re-arms instead) | the cyan ring |
| Week, folded crew: Keep editing / Load under the CREW tab or the arrows | YES — C4 | YES — clear of the tab, with the "Not saved" band up, under the ‹ arrow; the clear band leaves the week where it was | the cyan ring, whole |
| Every other floating window (Inputs day, input window, SANS day and settings, Inputs settings, Calendar, Every weekday, holiday form, Leave War day) | YES — C5, C10 (Inputs day, Inputs settings, Calendar, holiday form) | YES — each back on its opener; the rest NO-because `FloatWindow.tsx` is untouched by the build, so their way back is the same code as `main` | — |
| The OIL list's other doors (sign-off box, bell, holiday saved, input filed for several) | YES — the holiday saved (the fixture's own) | YES — no way back inherited (Astra's test "D865: Switch (bell)"; the reader's check of each `setOilList` caller) | — |

## The five sizing lines (§7.0)

1. **Type of change:** C and D — where the keyboard lands after a close or a refusal, on two surfaces (the week, the
   board); and the shared window (`FloatWindow.tsx`) whose way back on close is used by about ten windows, each opened
   from its own place.
2. **What only a walk could find:** the keys landing on the right copy of the selector (the week is drawn behind the
   board), in sight, with its cyan ring, after each of the OIL list's ways out (Later, Save, ✕, Escape, Close); the
   plans menu's row and Manage plans' Select, two more doors to the same switch; the refusals' redraw (is the look still
   up?); the folded CREW tab and the ‹ › arrows over a landing; every other window giving its keys back as before (not
   covered by any new test). The 12 red tests carry the four cases' main routes; the walk presses them by real keys on
   the build and covers the doors, ways out and windows the tests do not.
3. **What the ledger says:** the one walk of this type, [LOOK-CLOSE-KEYS] (12 Dec 26): host-walked, one script, real
   keys, 64 cases over five sizes, re-walked after each of three fix rounds; it found 1 fault itself (a landing under the
   top bar) and saw two the reads found first; each fix round's new fault came from the round before's change.
4. **The walk chosen:** the host walks one script (reusing chat 374's helpers, `D:/raptor-work/372/walks/walk.mjs`), real
   keys only — a button reached by Tab or Shift+Tab, never a script's focus on the pressed control — at 1536×864, plus
   1000×700 (the board's narrow desktop) and a real window started at 125% for the folded-CREW cases, and the phone once
   for the board's OIL list; the scenarios: the combined list below (a fresh Fable's and a fresh Opus's, blind);
   re-walked whole after each fix round. Carried by a test: the red block `[LOOK-CLOSE-OTHER-KEYS]` in
   `e2e/lookbanner.spec.ts` — real key presses on the app's buttons, the fixtures (a plan deleted, a version id made
   stale, the holiday through the app's own controls) set by the test.
5. **After the walk:** its row in `docs/walk-ledger.md`.

## The scenarios walked, with what the screen said

The combined list is §7 of the work order. Script `D:/raptor-work/377/walks/walk.mjs` (real keys; the OIL fixture made
once through the app's own controls and handed to each fresh page as its saved storage), against a frozen copy of the
build served at 1536×864 unless said. "Selector" = the day's plans selector on the surface pressed, holding the keys,
with the app's cyan ring, in sight and not under a bar.

**Walk 1 — build 1 (commit 69c92afb7), 13 Dec 26:**

| # | Scenario | Week | Board |
|---|---|---|---|
| C1 | OIL list after a keyboard Load, closed by Later / Escape / ✕ (by Enter) / a Yes then Save | PASS ×4: selector, at once and 1 s later | PASS ×4: selector, the board still open |
| C2 | OIL list after a keyboard Switch — the banner's Switch; the plans menu's row; closed by Escape | PASS ×2 | PASS ×2 |
| C3 | "That plan is no longer available" by the keys; by the mouse; "That version is no longer available" (unarmed) by the keys | PASS ×3 (the plan's look closes; the version's look stays up, the keys on its selector) | PASS ×3 |
| C4 | Folded crew, Thursday's Load placed under the CREW tab; with the "Not saved" band up; under the ‹ arrow (450 tall); in the clear band — Enter arms (Keep editing), Enter again (Load) | PASS ×4: each landing clear of the tab and the arrows, its ring whole; in the clear band the week did not move | — (no tab) |
| C5 | A keyboard Load that opens no list, then the Inputs gear and an Inputs calendar day by the keys, each closed by Escape | PASS: the selector, then the gear, then the day — no stale way back | — |
| C6 | Mouse Load, the list closed by a mouse Later; by Escape | — | PASS ×2: the keys not put on the selector |
| C6 | Keyboard Load, the list closed by a MOUSE ✕ | — | RECORD: the selector, no ring (the click puts the keys on the ✕, inside the list) |
| C7 | Keys moved out of the list onto ✓ Done, then Escape; a click in the board's search box, then Escape | — | PASS ×2: the keys stay on ✓ Done; the box's own Escape, the list stays |
| C8 | ✓ Done pressed with the list up, then Later by the keys | — | RECORD: the page (the board gone; `main` the same) |
| C8 | The next-day arrow by the keys with the list up, then Later | — | RECORD: the board stayed on Friday; the selector |
| C9 | Held Enter on Later; Escape in the list | — | PASS ×2: closes once, no plans menu, the board stays |
| C10 | Inputs: gear → Calendar → Add a holiday, each closed by Escape | PASS: back on Add, then Calendar, then the gear | — |
| C11 | The board at 1000×700; a phone (402×874); a real window started at 125% — the list after a keyboard Load, Escape | — | PASS ×3 |
| C12 | Plain user, all by mouse: look at the Original, Load, confirm, Yes, Save | — | PASS: "Friday is back to the Original. Viewers still see the Original. 1 input needs an OIL answer."; the Training back on the Ground Programme; the keys not moved |

**Walk 2 — fix round 1 (commit c7c607b23), 13 Dec 26:** the whole script again on a fresh frozen build, every step as
walk 1 (C1 ×8, C2 ×4, C3 ×6, C4 ×4, C5, C6 ×2, C7 ×2, C9 ×2, C10, C11 ×3, C12 all PASS, no page error), and:

| # | Scenario | Week | Board |
|---|---|---|---|
| C6w | (the reader's F1) Keyboard Load on Friday, the week scrolled back to Monday by the mouse, the list closed by a MOUSE Later | PASS: the week stayed on Monday; the keys not put on the selector | — |
| C6 | Keyboard Load, the list closed by a MOUSE ✕ | — | RECORD, changed by the fix: the page — the same as `main` and as a mouse close of any window whose opener the redraw removed; only a keyboard close brings the keys back |
| C8 | ✓ Done with the list up, then Later; the next-day arrow with the list up, then Later | — | RECORD, as walk 1 |

## The cases carried by a test

All in `e2e/lookbanner.spec.ts`, real key presses on the app's buttons:
- the red block `[LOOK-CLOSE-OTHER-KEYS]` (commit 48953173e; 9 failed on `main`): "That plan is no longer available" by the
  keys and by a mouse press, "That version is no longer available" by the keys — week and board; the OIL list a keyboard
  load opens, closed by Escape and by Later — week and board; the folded week's Keep editing and Load clear of the CREW tab;
- Astra's "D865: Switch (…)" tests: the banner, the plans menu, Manage plans on the board and on the week, a mouse switch,
  keys moved out of the list, an empty list, the bell's list inheriting nothing;
- the reader's two (commit 8c45d06dc, both failing before fix round 1): a MOUSE Later moves neither the week nor the keys
  (F1); a look opened while the list is up — Later by the keys still lands on the day's selector (F2).

## The pictures

Kept in `docs/handpass/kept/2026-12-13-look-close-other-keys/` (walk 2, each opened by the host): `c1-week-Later` and
`c1-board-Escape` — the day's plans selector with the cyan ring after the list closes; `c3-week-plan-keys` — the same
after "That plan is no longer available"; `c4-CREW-keep` — Keep editing whole, clear of the folded CREW tab;
`c11-phone` — the board on a phone; `c12-plain-user` — the plain user's round. The rest stay in the chat's folder
`D:/raptor-work/377/walks/` for two weeks past merge live (D3391).

## The break tests

C6–C9 are the break tests: a mouse close after a keyboard load (C6, C6w), the keys moved out of the list first (C7),
the board left or its day changed with the list up (C8), a held Enter and Escape (C9). None broke anything; the three
RECORD rows are as `main` behaves.

## Errors seen

None: no page error, no console error and no failed request on any step of either walk.

## What was NOT walked, and why

- "That version is no longer available" after the armed confirm: no honest set-up reaches it in a browser (a stale
  confirm re-arms instead); carried by reading only.
- The other floating windows beyond the four walked (C5, C10): `FloatWindow.tsx` is untouched, so their way back is
  `main`'s code.
- The OIL list's sign-off-box door: no way back is noted for it (only a keyboard load or switch notes one); Astra's
  "bell" test carries the same point for another door.
- A real finger on his iPhone: the phone size was walked by mouse and keys (C11); a finger press takes the mouse path.

## The gate counts

On his PC (Astra's runs, from `raptor-port/`, fix round 1): typecheck PASS; `e2e/lookbanner.spec.ts` 102 PASS;
`oil-uncancel-load` 2, `keys-windows` 15, `look-keys` 9 PASS; the unit sets 242 and 226 PASS; `lint:changed` PASS. The
host: the build PASS; the fix reader's five guard tests (a mouse ✕ and Save move nothing; ✕ and Save by the keys land on
the selector; Escape with a look up lands on the look's selector) 5 PASS. GitHub's run on the last pushed commit: the
pull request's checks (the whole set, D1086).

## What the walk found, and each disposition

- Walk 1 found no fault; its three RECORD rows (C6 mouse ✕, C8 Done then Later, C8 next day then Later) behave as `main`
  does. C8's Done-then-Later is filed under the item as his call (`OUTSTANDING.md`, "Left by chat 377", c).
- Walk 2 found no fault; C6's RECORD changed with the fix to `main`'s behaviour (a mouse close leaves the keys alone).

## The code read

- **Build 1 (69c92afb7), a fresh blind Opus reader** (`D:/raptor-work/377/read/opus-read.md`): F1 (medium, new) a mouse
  close of the OIL list moved the week and the keys — reproduced, red test, fixed in round 1, walked (C6w); F2 (low, new)
  a look opened while the list is up sent the keys to the page — reproduced, red test, fixed in round 1; F3 (older) a
  landing under the week's foot scroll bar — NOT reproduced, filed as a lead; a merge clash in `DraftsModal.tsx`'s import
  line with the batch branch — removed in round 1; tidiness — filed, not fixed.
- **Fix round 1 (c7c607b23), a fresh blind Opus reader, narrow** (`D:/raptor-work/377/read/fix1-read.md`): no findings;
  every way out of the list checked by keys and by mouse, Escape, week and board, the list's other doors; a trial merge
  with `claude/msq-b1-screens-135` clean but for `HANDOFF.md`; a note on the bell's list and a stale comment filed under
  the item ("Left by chat 377", d).
- Astra did not read its own build (D3941); no Fable code read (a low-risk job, not his call).

**Walk:** WALK tier — host-walked, one script of real key presses, about 40 steps on build 1 and again on fix round 1 (with C6w), at
1536×864, 1000×700, a phone and a 125% window; 0 faults found by the walk, 2 by the read (both fixed and re-walked); 6
pictures kept.
