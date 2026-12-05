# Walk report — [AL-MARK-GAPS] traffic part (D3278): each changed line inside the Traffic window marked

Walker: a fresh Opus (chat 273's walk), 4 Dec 26. Build: `raptor-port/dist` of branch claude/al-traffic-lines-268 at
4aa5760f0, served by `npx vite preview --port 4293 --strictPort`; served bundle proved equal to the local build
(index-DZhcpv98.js both; the CSS carries `.airrow.trgone{min-height:26px}` of the last commit).
Browsers: P = iPhone-size WebKit 402×874 (touch, isMobile), D = desktop Chromium 1536×864. Clock set to 15 Jul 26 09:00
and left running. Fresh browser context per world, real storage (never `?fresh=1`).
Scripts (scratchpad, not tracked): `C:/Users/User/AppData/Local/Temp/claude/s/627713571416/scratchpad/tm-*.mjs`.
Pictures: `raptor-port/docs/img/handpass/2026-12-04-traffic-marks/walk/`.

## The fixture (every step through the app's own controls)
Tuesday (day 2 of the week), WAVE 2 (the day's second wave). WAVE 1 given one never-changed line
(`1 X AWACS / NORTH / FL300 / 0800H - 1200H`). Original: T transport FL240, F fighter 0930H, K tanker, H helo —
typed into the window (Add row, type, tap away), the four sign-off boxes chosen, Publish pressed ("Tuesday published
and approved"). AL1: F's time typed to 0945H, H removed by its ✕, signed, Publish AL1 pressed ("Published AL1 · 1 item
on Tue only"). AL2: Add row, the trainer line typed, Publish AL2. Waiting: T's FL240 typed to FL260 (1 pending).
That is the drawing's state B; state A stops after AL1. Proved on both devices (desktop 25 s, phone 33 s), no error.

Marks are read from each line's own element by computed style (colour, text-decoration line and style, the ::after of
a kept place's mark) — never by attribute alone (the order's §10, anti-pattern 21).

## W1 — Fable S3 = Astra S04 = Astra S24: the drawing's states B and A beside the drawing (P at 3x, D at 2x, as the drawings)
Did: built B and A (fixture above) on each device; opened WAVE 2's window on Edit Schedule as the admin; signed out, in as
the member (`us`), View-only Sched, issued face, opened the same window. Measured every row (computed style on each
line's own element; the kept place's mark by its `::after`), and the bullets' centres in the build's pictures and the
drawing's pictures by pixel (`tm-measure-img.mjs`).

Seen, B, Edit Schedule (P and D identical):
- T `…FL260…` waiting AL3: mint rgb(79,235,200), underline DOTTED, box + ✕.
- F `…0945H…` AL1 older: lemon rgb(248,243,55), no line.
- K tanker: plain white, no line.
- kept place (the helo): bullet + 5×5 lemon round dot (AL1 older), NO box, NO ✕.
- R trainer AL2 newest: orange rgb(255,149,72), underline SOLID.
- Traffic button: mint dotted (n3) — agrees with the newest line (the waiting one).
Seen, B, View-only issued, member: T plain FL240 (no waiting words — D3141), F lemon no line, K plain, kept place the
lemon dot, R orange solid; the button orange solid (c2). Same on P and D.
Seen, A: Edit Schedule and member issued: F lemon SOLID underline (newest AL1), kept place a 34×12 short mark, SOLID
lemon 1px line (1.33px on the 3x phone), no box/✕; button lemon solid (c1). Matches `phone-A-view-proposed`.
Beside the drawing (pixel-measured bullet centres):
- read lists (View-only, phone): build gaps 122,122,123,61 vs drawing 122,122,122,62 — MATCH; state A 122,123,122 vs
  122,122,122 — MATCH. Colours, line styles, the dot's place (34.7px in from the window's edge in both) — MATCH.
- typing list, phone 3x: drawing gaps 96,96,**108,108**; build 96,96,**96,96**. Desktop 2x: drawing 64,64,**72,72**;
  build 64,64,**64,64**. So in the drawing the kept place's row is **34px** tall (8px taller than a box row); the build
  draws it **26px** (the box row's height). The last commit (4aa5760f0) set 26px on purpose ("keeps a box row's
  height"); this is a departure from the approved drawing that D1424 says is named to him with its picture.
Verdicts: colours / line styles / no box-no ✕ / read-list geometry: PASS (P, D). Typing-list kept-row height vs the
drawing: **FAIL (differs from the approved drawing — 26px built, 34px drawn; deliberate per the commit, so a difference
to put to him side by side, D1424/D1426, not a behaviour fault)**.
Pictures: W1-P-B-edit.png, W1-D-B-edit.png (beside drawing/phone-B-edit-proposed.webp, desk-B-edit-proposed.webp);
W1-P-B-view-member.png, W1-D-B-view-member.png (beside phone-B-view-proposed.webp); W1-P-A-view-member.png (beside
phone-A-view-proposed.webp); W1-P-A-edit.png, W1-D-A-edit.png, W1-D-A-view-member.png. Errors: none.

## W2 — Astra S01: a look back at AL1 with a different live wave order; View-only issued with a wave added in front
Did (D; P built on phone-size Chromium for the two drags — WebKit's driver cannot drag — then every look on P WebKit
from the saved store): Tuesday WAVE 1 `A1 …FL100`, `A2 …FL200`; WAVE 2 `B1`, `B2`. Published Original. AL1: A2 → FL210,
published. AL2: on the board WAVE 2 dragged by its grip above WAVE 1 (order now WAVE 2, WAVE 1 — read from the day),
WAVE 1's A1 → FL110, published ("2 items"). Waiting: A2 → FL230. Then a look back at AL1 and at AL2 through the plans
selector; then on the board + Wave → Flying wave, dragged to the top, one line `N1` typed; View-only Sched issued face
and "Working draft".
EXPECTED (D3163, D3141, D2970): look AL1 shows AL1's WAVE 1 with A2 FL210 SOLID (that version's own, newest), A1 FL100
plain, nothing of AL2/waiting, read only; View-only issued shows the issued waves only, never the new wave.
Seen (P and D identical):
- live WAVE 1 (now second): A1 FL110 orange solid (AL2 newest), A2 FL230 mint dotted (waiting); boxes.
- look AL1, WAVE 1 (first in AL1): A1 FL100 plain, A2 FL210 lemon SOLID; no boxes, no Add row/Done (read only);
  WAVE 2 B1/B2 plain.
- look AL2, WAVE 1 (second in AL2): A1 FL110 orange solid, A2 FL210 lemon colour only; WAVE 2 plain.
- View-only issued with N1's wave in front of the working copy: two buttons only; first = WAVE 2's B lines plain,
  second = WAVE 1 A1 FL110 orange solid, A2 FL210 lemon — never N1, never FL230.
- View-only Working draft: N1's new wave `N1` mint dotted (a wave new in the waiting amendment, its line waiting);
  WAVE 2 plain; WAVE 1 A1 orange solid, A2 FL230 mint dotted.
Verdict: **PASS** (P, D). Pictures: W2-{P,D}-live-wave1, W2-{P,D}-lookAL1-gi0, -lookAL1-gi1, -lookAL2-gi0, -lookAL2-gi1,
W2-{P,D}-view-issued-gi0/gi1, W2-{P,D}-view-working-gi0/gi1/gi2. Errors: none.

## W3 — Fable S1: a kept place in the MIDDLE; typing and ✕ below it hit the right line (P, D)
Did: Original T, F, K, H published; AL1 = ✕ on F, published. Opened the window: T box, F's kept place (AL1 newest, solid
34×12 short mark), K box, H box. (a) tapped K's box (directly below the kept place), End, typed "X", tapped the title;
closed, reopened. (b) ✕ on the last box (H); closed, reopened. (c) View-only Sched, Working draft.
EXPECTED (Fable S1): (a) only K takes the X, dotted in the waiting colour; T and H untouched; (b) only H becomes a waiting
kept place; (c) the same list and marks.
Seen (P and D the same): (a) stored list `[T, K…1100HX, H]` — the X on K alone; K orange (AL2's colour) DOTTED; T, H plain;
kept place unchanged. Reopen the same. (b) stored `[T, K…X]`; a second kept place at the foot, orange DOTTED short mark,
no box, no ✕; the first kept place still AL1's solid lemon. Reopen the same. (c) View-only Working draft: identical rows
and marks (read list).
Verdict: **PASS** (P, D). Pictures: W3-{P,D}-a0-start, -a1-typedX, -a2-reopen, -b1-xlast, -b2-reopen, -c-view-working.

## W4 — Fable S2 = Astra S12: typing a box into the words of a removed line; caret and letters kept (P, D)
Did: Original T, F, K, H published, nothing waiting. Window: ✕ on F (a waiting kept place appears between T and K). Tapped
K's box, select-all, typed F's exact words one key at a time (25 ms apart); read the focus and value mid-word and complete
BEFORE leaving; tapped the title; closed, reopened. Then (Astra S12) typed "Q" in the middle of the first line, tapped the
third box and typed "ZZ" at once with no pause, pressed Add row, typed "NEW LINE QUICK" in the new box, tapped away;
closed, reopened.
EXPECTED: the caret never leaves the box, no letter lost (plan: caret kept); marks RECORD.
Seen (P and D the same): mid-word the keys were still in box 1, value `2 X FIGHTER / EAST L`, caret 20; complete: value
equals F exactly, caret 51 (end), still box 1. No letter lost. **PASS** for caret/letters.
RECORD — the marks: while the keys are in the box the layout is held (the dotted kept place stays ABOVE the box, the box
plain — no mark while typing). On tap-away the list is re-paired from the words: F now reads PLAIN in row 2 (it equals the
issued F) and the dotted kept place moves BELOW it, now standing for K, the line that is really gone from the list
(stored `[T, F, H]`). Reopen shows the same. So typing a removed line's words back into a neighbouring box reads as
"that neighbour was removed" — Fable F2's prediction, consistent with D3278's comparison of versions.
Astra S12: stored `[1 X QTRANSPORT…, F, H…ZZ, NEW LINE QUICK]` — every character where it was typed; the three changed
lines lemon DOTTED (waiting AL1), F plain; reopen identical. **PASS**.
Pictures: W4-{P,D}-0-afterX, -1-midword, -2-complete, -3-tapaway, -4-reopen, -5-rapid, -6-rapid-reopen.

## W5 — Fable S4 = Astra S06: ✕ then Add row inside ONE amendment vs across TWO; crossed edits vs remove-and-append — RECORD for his look
Did (P, D): Original T, F, K, H published. ✕ on H (a dotted kept place at the foot) → Add row → typed the trainer line
(picture with the keys still in) → tapped away → closed, reopened → Publish AL1 → Edit Schedule and View-only issued.
Seen: after ✕ the dotted kept place shows; after Add row + typing, the kept place is GONE and row 4 is the trainer line,
lemon DOTTED (one changed line, no kept place) — already so before tap-away; after AL1 the trainer line lemon SOLID, no
kept place, on Edit Schedule and View-only issued alike; the button lemon dotted, then solid.
Beside W1 (the same two presses across TWO amendments): a kept place (AL1's lemon dot) PLUS an added trainer line (AL2).
RECORD — the same hand movements read two ways by when they were published (Fable F1). For his look side by side:
W5-P-one-5-edit-AL1.png ↔ W1-P-B-edit.png; W5-D-one-5-edit-AL1.png ↔ W1-D-B-edit.png; W5-P-one-6-view-AL1.png.
Astra S06: two days published `[A, B]`. Tuesday: box 1 typed to B, box 2 typed to A (crossed edits). Wednesday: ✕ on A,
Add row, typed A. Both days read IDENTICALLY, waiting and after AL1: row 1 `BBB…` lemon (dotted → solid), row 2 `AAA…`
plain, then a kept place at the foot (dotted → solid). So crossed edits read as "B added at the top, the old B removed"
— no line reads as edited in place. RECORD (READING D3278, OPEN — the swap / equal-lines convention, never PASS).
Pictures: W5-{P,D}-one-1-afterX, -one-2-beforeLeave, -one-3-afterLeave, -one-4-reopen, -one-5-edit-AL1, -one-6-view-AL1;
W5-{P,D}-S06-tue-crossed-waiting, -S06-wed-append-waiting, -S06-day1-AL1, -S06-day2-AL1. Errors: none.

## W6 — Fable S5 = Astra S14: Undo / Redo from the top bar with the window open (P, D)
Did: state B; window open; each step pressed through the window's own controls and the top bar's Undo / Redo by a real
tap (P) or click (D). After EVERY press: the rows read with the window left open, a picture, then closed and reopened and
read again — the two must agree (`L.check`). Steps: K edited + tapped away → Undo → Redo; ✕ K → Undo → Redo; Add row →
Undo → Redo; (Astra S14) Add row + its line typed → Undo, Undo → Redo, Redo; F edited then ✕ → Undo, Undo → Redo, Redo;
half a word typed in T's box then Undo pressed WITHOUT tapping away; then Redo. Then on an unpublished day (Thursday):
edit, ✕, Add row, Undo ×2, Redo.
EXPECTED: after each press the list and marks equal a fresh open of the same state; Undo of a ✕ brings the box back in
the same row; Redo makes it a kept place again (no box, no ✕); the window stays open; a draft day stays unmarked.
Seen: 23 of 23 checks PASS on P and on D — e.g. ✕ K → `—|n3` kept place (no box/✕), Undo → K's box back in row 3 `|n3`
(its earlier edit), Redo → kept place again; Add row's `1 X … / … / … / …` line mint dotted, Undo removes it with no
phantom kept place; Undo of "edit then ✕" restores F2's box first as `|n3` (the edit), then `|o1` (AL1's colour).
The window never closed. Half a word + a real tap on Undo: the tap took the keys off the box first (its blur committed
" HALFW" as a step), and Undo took exactly that back; Redo brought " HALFW" back. Draft day: no mark, no kept place at
any step. **PASS** (P, D) for the steps as driven by a real tap.

### W6b — the iPhone order: Undo tapped with the keys LEFT in a box (walk-scripts §4: a tapped button takes no focus on an iPhone)
Did: state B; K edited + left (one committed step); tapped T's box, End, typed " HALFW"; then Undo pressed by
`element.click()` with the keys still in T's box (no blur); read; tapped the title; read; closed, reopened.
**FAIL (P WebKit)** — stale mark with the window open: after Undo the stored list is back to K's issued words
(`…0930H - 1100H`, the EDIT taken back) and the box shows those words, but the box still wears the WAITING mint DOTTED
mark; it stays dotted after tapping away; a close-and-reopen shows K PLAIN. (On D Chromium the same order painted K plain
at once — the fault shows in WebKit only.) Also on both P and D: the half-typed " HALFW" is silently dropped (never
committed, not on the list after Undo, not offered by Redo) and the Undo took back the EARLIER step (K's edit) instead —
the typing/Undo path is not changed by this branch. **Checked on `main`'s own build** (origin/main e9c81160d, built from
`git archive` into `C:/x273m`, served on :4294, bundle index-Bnpqb3xt.js proved): the same steps on P WebKit drop " HALFW"
and undo K's edit exactly the same way — so the dropped half-word is AS ON MAIN (pre-existing, not this change); only the
stale dotted mark is this branch's.
Repro: state B → open WAVE 2's Traffic on Edit Schedule (phone) → type in K's box, tap away → tap into T's box, type a
few letters → press the top bar's Undo with the keys still in T's box (iPhone: a tapped button does not take focus) →
K's box shows its old words but stays mint-dotted; close and reopen: plain.
Pictures: W6b-P-1-undo-noblur.png, **W6b-P-2-after-leave.png** (K dotted) vs **W6b-P-3-reopen.png** (K plain);
W6b-D-1..3 (D correct). Main run: W6-{P,D}-01-start … -24-halfword-redo, W6-{P,D}-draft-1..3. Errors: none.

## W7 — Astra S02, S03 = Fable S20, S21: saved plans, issued vs working face, a draft day (P, D)
(a) Draft day (Thursday, never published) with two plans: WAVE 2 `PLAN A TRAFFIC`, `SECOND LINE`; plans selector →
"+ Alt Plan" ("Plan B is now the live day"); Plan B's list typed to `PLAN B TRAFFIC`. Edit Schedule: Plan B's line,
plain, no kept place for the removed SECOND LINE (D3278 reading 4). The Traffic button: no mark, `class="airbtn"` only,
the same before and after the plans (the draft day's button as on main — no "new to you" tag was on it in either state).
View-only: the drafts picker offers "Plan A" / "Plan B ●"; working = `PLAN B TRAFFIC` plain; picking Plan A → banner
"Viewing Plan A — read-only. Plan B is the working copy." and the window lists `PLAN A TRAFFIC`, `SECOND LINE`, plain,
read only (no boxes, no Add row) — D3172. **PASS**. Edit Schedule has no "look at a saved plan" door (its menu only
switches plans; issued versions are the only looks) — so Fable S20's "look at the saved plan on both pages" is walked on
View-only only. NOT WALKED on Edit Schedule (no such door).
(b) Astra S03, state B: View-only issued as admin: T plain FL240, F lemon, K plain, lemon dot, R orange solid, read only;
Working draft: T mint DOTTED FL260, the rest the same, read only; back to issued: T plain again. Member: issued identical
to the admin's, read only. **PASS**. Seen in passing (not ruled on here): the member is offered the "Working draft — not
issued" choice too. The member's older-version route (D3134): no door found on View-only in this build by my reads —
NOT WALKED (recorded, not made up), as Astra's brief allows.
(c) Fable S21, a plan brought out on a published day: state A; "+ Alt Plan" (Plan B live), in Plan B T typed to FL260
and K ✕'d; plans selector → Plan A ("Tuesday is now "Plan A". Nothing is pending: it matches AL1."): F lemon SOLID, H's
kept place AL1 solid, T, K plain; button lemon solid. → Plan B ("1 difference from AL1 is pending"): T orange DOTTED (waiting
AL2), F lemon solid, K's kept place orange DOTTED, H's kept place lemon solid; button orange dotted; View-only Working
draft the same. Bringing out a plan reads as plain editing (marked as any change). **PASS**.
Pictures: W7-{P,D}-a1-edit-planB, -a2-view-live, -a3-view-planA, -b1-admin-issued, -b2-admin-working,
-b3-admin-issued-again, -b4-member-issued, -c1-planA-live, -c2-planB-live, -c3-view-working. Errors: none.

## W8 — Fable S6 = Astra S10: a line typed back to its issued words; the button and the waiting list agree (P, D — identical)
Did: state B (T waiting FL260, button mint dotted, waiting list "1 change · WAVE 2 · traffic"); in T's box typed FL240 back,
tapped away — picture with the window left open; closed; read the button and the day's waiting list; reopened.
Astra S10 from the Original: K edited then typed back; Add row then ✕ on the new row. Then AL1 (F→F2, H ✕), an unrelated
AL2 (WAVE 1's line), F2 edited then typed back.
EXPECTED: the line plain at once (no repaint needed), nothing waiting, earlier issued attribution kept; the button and the
list agree; no phantom kept place for the temporary row.
Seen: T plain at once with the window open (F lemon, K plain, lemon dot, R orange solid kept); button now ORANGE SOLID (AL2,
the issued newest, agreeing with R); waiting count 0 and the day's "N pending" door gone. Reopen identical. From the
Original: K back to plain, the added-then-✕'d row left NO kept place, button plain, nothing pending. Older case: F2 back to
lemon colour-only (o1), H's dot kept, button lemon no line (o1, matching), nothing pending. **PASS**.
Pictures: W8-{P,D}-1-typedback-open, -2-button, -3-reopen, -S10-1-orig-restored, -S10-2-add-then-x, -S10-3-button,
-S10-4-older-restored.

## W9 — Fable S14 = Astra S05: a line emptied by typing; trailing space; capitals only (P, D — identical)
Did: Original published; K's box cleared to nothing by typing (select-all, Delete) and left; a trailing space added to T;
F typed in lower case; read the box, View-only Working draft, the board's window; Publish AL1; then an unrelated AL2;
then K refilled, Undo, Redo (window open), and the board's window.
EXPECTED (D3018, D3061): the emptied box's short mark PAINTED — dotted waiting, solid newest, small dot older; the same on
the read list and the board; refilling replaces it.
Seen (painted, by computed style): waiting — the empty box carries `alemp` with a DOTTED lemon short line
(repeating-linear-gradient); View-only working: an empty span with a 34×12 dotted lemon short mark; board: the same dotted
box. After AL1 (newest): a SOLID short line in the box (linear-gradient), solid on View-only issued. After the unrelated
AL2 (older): a small lemon round DOT (radial-gradient) in the box. Refill → the box mint DOTTED (waiting AL3), no short
mark; Undo → the dot back; Redo → refilled again; board the same. **PASS** (P, D).
RECORD — a trailing space alone marks T as changed (lemon dotted, then solid, the underline running past "1715H" by the
space); a change of capitals alone marks F as changed. Lines and the button agree in each case (button lemon dotted, then
solid; waiting list one "WAVE 2 · traffic" change).
Pictures: W9-{P,D}-1-emptied-waiting, -2-space-case, -3-view-working, -4-board-waiting, -5-newest, -6-view-newest,
-7-older, -8-refilled, -9-refill-undo, -10-refill-redo, -11-board. Errors: none.

## W10 — Fable S15 = Astra S07: two equal lines; the swap — RECORD (READING D3278, OPEN; never PASS) (P, D identical)
The swap of two lines' words ([A,B] typed to [B,A]) was walked in W5 (Astra S06): it reads as "B added at the top, A
plain, a kept place at the foot" — the same as removing A and appending A.
Fable S15: Original `[T, F, K, K, H]`; ✕ on the FIRST K → the dotted kept place shows in ROW 4 (after the remaining K),
not row 3 where the pressed line was; after AL1 the same (solid), on Edit Schedule and View-only alike. AL2: the remaining
K edited → K orange solid in row 3, the kept place AL1's lemon dot in row 4. Consistent on both pages and on reopen.
Astra S07: Original `[A, A]`. AL1: the FIRST A typed to X → reads `X` lemon solid, `A` plain, AND a kept place (lemon solid)
at the foot — an in-place edit of one of two equal lines reads as "X added + one A removed". AL2: X typed back to A → the
list is again `[A, A]` (the same words as the Original) but reads `A` orange solid, `A` plain, and AL1's lemon kept-place
dot at the foot — a "removed line" shows although nothing is missing from the issued list. Reopen, View-only issued and a
look back at AL1 (X lemon solid, A plain, kept place solid) all reproduce the same result for the same version (no
flicker). Fresh copies `[A, A, ZZZ]`: removing the first A and removing the second A read the same — one kept place in
row 2 (between A and ZZZ), dotted, then solid.
RECORD for his look (Astra F4 / READING D3278, OPEN): with equal lines the comparison ties earliest-first, so (i) the kept
place can sit one row away from the line pressed, and (ii) editing one of two equal lines shows a removed place that
stays after the line is put back (W10-P-S07-3-AL2-X-back.png). Pictures: W10-{P,D}-S15-1..6, W10-{P,D}-S07-1..6,
W10-{P,D}-S07-rm1-waiting/-AL1, -rm2-waiting/-AL1; the swap: W5-{P,D}-S06-*.

## W11 — Fable S16 = Astra S09: first, middle, last and every line removed (P, D identical)
Fable S16: three lines published; ✕ all three: three bullets, each a lemon DOTTED short mark, no box/✕, in order; AL1:
three SOLID; an unrelated AL2: three lemon DOTS. The button agrees each time (lemon dotted → solid → colour only). Add row
and Done stay on screen (P: Add row at y 542, 28 tall, inside the 874 screen). Add row after all were removed: the new
line goes BELOW the three kept places, mint dotted (waiting AL3).
RECORD — the words under the kept places: the typing list shows "No traffic booked yet — add a row." (sans, grey) under the
three kept places; the read list (View-only, working and issued) shows "No traffic booked." (mono, grey) under them. Both
words show together with the kept places (the plan had said the words would be dropped when a kept place shows — S16
"RECORD if they are": they are). Pictures W11-P-S16-1-all-waiting.png, W11-P-S16-4-view-AL1.png.
Astra S09: five lines; first, middle, last ✕ → kept places in rows 1, 3, 5 between L2 and L4, dotted → solid (AL1) →
dots (unrelated AL2); then L2, L4 ✕ → rows 2 and 4 become mint dotted kept places, rows 1, 3, 5 keep AL1's dots — five
places, in order, none collapsed or duplicated; View-only issued keeps L2/L4 with the three dots; Working draft the five
places + "No traffic booked.". **PASS** for order, ageing and no box/✕ (P, D).
Pictures: W11-{P,D}-S16-1..7, W11-{P,D}-S09-1..6. Errors: none.

## W13 — Fable S11 = Astra S20: every opener and every way out (lessons 12, 19) (P, D)
Did, state B: opened WAVE 2's window from Edit Schedule (live), the Scheduler Board (D; on P both its Phone layout and its
Desktop layout via ⋯ → layout), View-only issued, View-only Working draft, and a look back at AL1 on Edit Schedule; closed
each by ✕, Done (where shown), a press outside on the veil, Escape (D), and a bar control (the bell — the top bar's, or
the board's own); a picture right after each press (phone lesson 30) and settled. After each: window closed, page, board
and scroll as before. D: Enter on the Traffic button opens it, Escape closes it and the keys return to the button.
EXPECTED: the board's window = Edit Schedule's (boxes and marks); View-only both faces and a look back are read lists for
an admin too (D1647, D3163); the page under the window as it was left; a look back on the board shows the word, no button,
a tap opens nothing (D3014).
Seen: 28 of 28 PASS on D and 28 of 28 on P (P has no Escape). Board's window (desk; phone layout; phone desktop layout)
rows identical to Edit Schedule's, with boxes. View-only issued / working and the Edit Schedule look back: read lists, no
boxes, no Add row/Done; Working draft shows the waiting mint dotted T, issued does not. Every close left the page, the board
and the scroll as they were (the bell close left the keys on the bell, as a bar control should).
Board look back (W13b, re-walked with the tap proved to land — the first run's tap fell off screen, the script's fault):
on AL1's look the board draws NO Traffic button; WAVE 2 shows the word "Traffic" in lemon with a SOLID underline (AL1
newest in that look); a tap whose point `elementFromPoint` proves is on the word opens nothing — P (phone and desktop
layouts) and D. (WAVE 1, unmarked, shows no word in a look — as built before this change.) **PASS**.
Pictures: W13-{P,D}-edit-open, -board-*-open, -view-issued-open, -view-working-open, -edit-lookAL1-open, every
-close-{x,done,outside,escape,bar-bell}[-tap|-settled]; W13b-{P,D}-*-word, -word-tap, -word-settled. Errors: none.

## W12 — Fable S7 = Astra S26 (+ Fable S8): the state table, every face after every publish; AL7+ (P, D identical)
Did: one day taken through, by the app's controls: s1 Original → s2 AL1 (F→F2, H ✕) → s3 AL2 changing ONLY WAVE 1 (Fable
S8) → s4 trainer added, waiting → s5 AL3 out → s6 T's FL260 waiting → s7 AL4 out → AL5…AL9 each changing K's level → a
waiting AL10 (F edited). At each state, every face opened and read: Edit Schedule live, the board's window, View-only
issued, View-only Working draft, and a look back on Edit Schedule at every issued version (Original … ALn); the Traffic
button read on each face. (The first run's "look at the Original: not open" cells were the walker's: the button sat under
the week's foot bar; the opener now proves the press point lands — re-run whole, every cell opens.)
EXPECTED (D2618, D2970, D2971, D3018, D2975, D3061, D3141, D2982): only the version on screen's own changes solid; waiting
dotted on working faces only; older colour only; a kept place solid short mark → older dot; a look back = that version's
words, its own changes newest; the Original plain with H present; View-only issued never a dotted mark.
Seen (every row agrees across Edit / board / View-only working; issued differs only by the waiting line):
- s1: all plain, H present, button plain, everywhere.
- s2: F lemon SOLID, H's place solid short mark; button lemon solid; look AL1 the same; look Original plain with H.
- s3 (AL2 changed no traffic in this wave): F lemon colour only, H's place a lemon DOT, button lemon no line (o1) —
  "newest is the day's version, never the marks shown"; look AL1 still solid; look AL2 colour only. Fable S8 **PASS**.
- s4: trainer mint DOTTED (waiting AL3) on Edit, board, Working draft; NOT on issued (button there o1).
- s5: trainer mint SOLID (c3) everywhere; looks AL1/AL2/AL3 each show their own newest.
- s6: T lilac DOTTED (waiting AL4) on working faces; issued T plain, button c3.
- s7: T lilac SOLID (c4), trainer mint colour only (o3), F lemon (o1), H lemon dot; look AL4 = live.
- AL7/AL8/AL9 looks: K pink rgb(255,127,196) SOLID in each look (that version's own change), T lilac, trainer mint,
  F lemon colour only; live with AL10 waiting: F pink DOTTED, K pink SOLID (AL9) — two pinks told apart by dotted / solid.
Verdict **PASS** (P, D). Pictures: W12-{P,D}-s1-orig-*, -s2-AL1-*, -s3-AL2-unrelated-*, -s4-waiting-add-*, -s5-AL3-out-*,
-s6-B-like-waiting-*, -s7-AL4-out-* (each -edit, -board, -view-issued, -view-working, -look0…-look4), W12-{P,D}-AL9-look7,
-look8, -look9, -AL9-live-waiting10. Errors: none.

## W14 — Fable S12 = Astra S21, S27 (+ Astra S22's reload): face / page / week / board day switched; a hidden page back
Did, state B: View-only issued → Working draft → issued → Working draft, reopening each time; on Edit Schedule a look at AL1,
open, "← Back to live copy", open; on the board with the window open, the next-day control in the board's own bar (P: the ›
arrow; D: the next day's chip); a change on Wednesday, then Tuesday's window open and the top bar's Undo (which lands on
Wednesday); Inputs and back; (D) week "Jul 20" and back to "Jul 13"; the page hidden and shown again; a reload.
EXPECTED: each reopen shows that face's list and marks, never the previous face's; a window never stays over another day
or version; marks rebuild from the kept versions on the first open after a return or reload.
Seen: every face read exactly its own reference (issued T plain; working T mint dotted), in both orders; the look's "AL1
newest" (F, H's place solid) gone once back on the live copy (F lemon colour only, dot); the board's next-day press closed
the window and moved to Wednesday (picture right after the tap); the Undo landing on Wednesday left Tuesday's window open
showing Tuesday's own four lines (Wednesday's typing step undone underneath); back from Inputs, back from another week
(D), after hidden/visible and after a reload: the same five rows and marks. **PASS** (11 of 11 checks P, 12 of 12 D).
NOT WALKED on P: the week change (the phone shows no week buttons; its routes are the swipe and the calendar — the
desktop walked it).
Pictures: W14-{P,D}-face-*, -look1, -look1-then-live, -board-nextday-tap/-settled, -undo-otherday, -after-inputs,
-after-week (D), -after-hidden, -after-reload. Errors: none.

## W15 — Astra S15: publish, Undo of the publish, Redo, Unpublish, publish again (P, D)
Did: Original published; T → FL260 and H ✕ (waiting: T lemon dotted, H's place dotted). Publish AL1 → window: T and H's
place lemon SOLID. With the window open, the top bar's Undo ("Undid: publishing an amendment") → read open, close, reopen;
Redo → the same. Unpublish ("AL1 withdrawn. Its changes are back on the working copy as pending…") → reopen. T corrected to
FL280, Publish AL1 again → Edit Schedule and View-only issued. Wednesday: Original published, a line edited and one ✕'d
(waiting), then Unpublish of the Original ("It is a draft again").
EXPECTED (D101, D3278): withdrawn AL changes back to waiting; reissued AL1 shows its corrected contents; with the Original
withdrawn the draft has no marks and no kept places; window open = a fresh open at each step.
Seen: after Undo of the publish the open window turned back to DOTTED at once (= reopen; 0 versions, 1 pending); Redo →
SOLID again (= reopen); Unpublish → dotted, the same as before AL1; reissued AL1: T `…FL280…` lemon solid, H's place
solid, on Edit Schedule and View-only issued (W15-D-8-view-reissued.png); Wednesday after its Original was withdrawn:
`W1 LINE EDIT`, `W2 LINE` plain, no kept place for W3. **PASS** (P, D — 4 of 4 checks each).
Pictures: W15-{P,D}-0-waiting, -1-AL1-out, -2-undo-publish-open, -3-undo-publish-reopen, -4-redo-publish-open,
-5-redo-publish-reopen, -6-unpublished, -7-reissued-AL1, -8-view-reissued, -9-wed-original-withdrawn. Errors: none.

## W16 — Fable S18 = Astra S16, S17: waves moved, added, removed, restored (D; phone = phone-size Chromium for the drags, then the reads in WebKit from the saved store)
Did, state B on the board: WAVE 2 dragged by its grip above WAVE 1; both windows read; WAVE 2's window opened and the board's
Undo, then Redo, pressed with it open; Publish (AL3); View-only issued, both windows. Then + Wave → Flying wave, two lines
typed (Add row), published (AL4); "✕ Wave" on it; WAVE 2's window opened and Undo pressed with it open (the removal undone);
the restored wave's window opened and Undo pressed again.
EXPECTED: each window follows its own wave by its hidden id — WAVE 1 stays plain; a new wave's lines are that amendment's;
a window never shows another wave's list after an Undo; a vanished wave leaves nothing in another wave's window.
Seen (P and D identical): after the drag WAVE 2's window = its marks before (T dotted, F lemon, K plain, dot, R orange),
WAVE 1's AWACS plain; Undo with WAVE 2's window open: the order back to WAVE 1, WAVE 2 and the window still "Traffic ·
WAVE 2" with its own rows; Redo the same. View-only issued after AL3: WAVE 2 first — T mint SOLID (AL3 newest), R orange
colour only; WAVE 1 plain. New wave: its two lines lilac DOTTED (waiting AL4), button lilac dotted; after
AL4 lilac SOLID. ✕ Wave removed it (1 pending); WAVE 2's window unchanged; Undo of the removal with WAVE 2's window open:
the window stayed WAVE 2's; the restored wave's window: its two lines lilac solid again; Undo again (the AL4 publish taken
back): its lines lilac dotted (waiting) with the window open. WebKit reads from the saved store agree.
**PASS** (P, D). RECORD: a wave new in an amendment shows each of its lines in that amendment's colour, dotted then solid
(the wave's other words on the page were not compared).
NOT WALKED: Fable S18 (c), copying a wave — no "copy wave" door found on the board or the week; a wave template carrying
traffic was not found either (the template route is taken up in W21).
Pictures: W16-{P,D}-a0-W2, -a0-W1, -a1-W2-moved, -a1-W1-moved, -a2-undo-move-open, -a3-redo-move-open, -a4-view-W2,
-a4-view-W1, -b1-newwave-waiting, -b2-newwave-AL4, -b3-W2-after-remove, -b4-undo-remove-W2-open, -b5-restored-wave,
-b6-undo-again-open; W16-P-webkit-*. Errors: none.

## W17 — Fable S23: every kind of row measured, this build beside `main`'s (lessons 9, 23b) (P, D)
Did: state B built the same way on this build (:4293) and on main's own build (:4294); WAVE 2's typing list, then ✕ on K
(the neighbours before and after), then Undo; View-only issued read list. Measured in px from the window's corner.
EXPECTED: boxes, ✕ and bullets exactly where they are on main; the kept row's bullet in the bullets' column; nothing beside
a pressed ✕ moves; Add row / Done in place.
Seen (D; P the same pattern at 358 wide):
- box rows: bullet 7×7 at x16, its centre on the box's centre (77 = 64+13); box x31, 441.6×26 (P 279.6×26); ✕ x480.6,
  23.4×21 (P x318.6, 23.4×24); pitch 32 — **identical to main** in every figure.
- kept row (new): 26px tall, bullet in the same column at the same centre line, the mark starting at x31 (the box's left
  edge); 5×5 dot when older, 34×12 short mark when newest/waiting.
- ✕ on K: on main the rows below move up 32px and the window shrinks 32px; on this build K's row becomes a kept place of
  the same 26px — the trainer row, Add row and Done do not move. (Lesson 27: nothing beside the press moves.)
- read list: every line row 20.4 (one line) / 40.8 (two, P) — identical to main; the kept row 20.4, bullet in column.
Verdict **PASS** against main. (The kept row's height against the approved drawing — 26 built, 34 drawn — is W1's
difference.) Pictures: W17-{P,D}-branch-typing, -branch-afterX, -branch-read, W17-{P,D}-main-typing, -main-afterX,
-main-read. Errors: none.

## W18 — Fable S28: the plain-user round (D1557) (P, D; a picture right after every tap on P and settled)
Did, Tuesday published to AL2 (nothing waiting): tapped WAVE 2's Traffic; typed the tanker's time 0930H → 1000H, tapped the
title; ✕ on the fighter; Add row, typed a new tanker line, tapped the title; Done; read the button; opened the day's
"1 pending" list (closed by its ✕); reopened the window; signed, Publish AL3; signed out, in as the member, View-only,
tapped Traffic, ✕; signed in as the admin, the plans selector → AL2 (look back), tapped Traffic, ✕, back to live.
Seen: each change marked on the spot (mint dotted, waiting AL3); the fighter's ✕ left a dotted kept place; Done closed the
window; the button mint dotted; the pending list "Waiting to go out as AL3 · 1 change — WAVE 2 · traffic, 4 traffic → 4
traffic, Saber"; the reopen identical to the list at Done (check PASS); after AL3: the tanker, its kept place and the new
tanker line mint SOLID, the trainer orange colour only, the helo's dot; the member's issued window the same marks, read
only; the look back at AL2: the fighter lemon, the helo's dot, the trainer orange solid, nothing of AL3. No tint, see-through
cell or shifted box in any just-after-tap picture. **PASS** (P, D) — every place that shows the change agrees.
RECORD (for his look, the same comparison reading as W4/W10): the person pressed ✕ on the FIGHTER (row 2), but because the
tanker below it was edited in the same amendment, the window pairs the old fighter with the new tanker words: the tanker
reads "changed" in row 2 and the kept place shows in row 3 (where the tanker was) — W18-P-03-x-fighter-tap.png. A kept
place carries no words, so nothing on screen says which line went.
Pictures: W18-{P,D}-01-open-traffic … -15-look-AL2-close (each -tap and -settled), -07-button, -09-edit-AL3. Errors: none.

## W19 — Fable S26 / Astra S23: odd words (· " & <, runs of spaces, a very long line) (D first; P below)
Did: Original published with WAVE 2's lines `WEST · EAST / FL100`, `1 X "QUOTED" & AMP / FL200`, `SPACES   THREE   GAPS`,
`PLAIN LINE / FL300`, and a 160-letter line; then typed PLAIN LINE → `<090 INBOUND / FL300`, the first → `WEST · EAST ·
NORTH / FL100`, ✕ on the quoted line; read Edit (waiting), published AL1, read Edit, View-only issued, member.
EXPECTED: each line its own row, words exact (no &amp;, no split at ·), marks on the changed two and a kept place for the
quoted line, the rest plain.
Seen (D): stored words exact; waiting: the · line and the < line lemon dotted, the quoted line's place a dotted 34×12
short mark, SPACES and the long line plain; after AL1 the same, solid; View-only and the member alike; the long line
wraps to two rows in the read list (41px), plain. **PASS** (D).
RECORD (not this change): the read list shows `SPACES THREE GAPS` with single spaces (the boxes keep the three); the
read list is the page's text, which folds runs of spaces — not compared with main, nothing of this change touches it.
Pictures: W19-D-1-waiting, -2-edit-AL1, -3-view-AL1, -4-member-AL1. Errors: none.

## W20 — Fable S10: the marks are PAINTED (computed style + close-ups), boxes and wrapped lines (D first)
Did: state B plus a long waiting T line (longer than the box) and an emptied K; read every box's and line's computed style;
close-ups of each row; the long box scrolled to its end; the read list (View-only, Working draft) close-ups.
Seen (D): box T mint, underline dotted 1px, mint; F2 lemon, no line (older); emptied K: dotted mint short mark painted as
a background gradient; the kept place a 5×5 lemon dot; trainer orange, solid underline. The long box scrolled: the dotted
line runs under the words and moves with them, stopping where the words stop (W20-D-row1-scrolled-close.png). Read list:
T's two wrapped rows both underlined dotted, the line under the words only, the bullet blue and never underlined; the
wrapped row starts at the window's left edge as in the approved drawing (phone-B-view: its wrapped lines do the same).
**PASS** (D). Pictures: W20-D-1-typing-all-kinds, -2-read-working, -rowN-close, -row1-scrolled-close, -read-rowN-close.

## W9b — Fable S9: the mark at the moment of typing and of tapping away (D first)
Did: Original only; clicked the tanker box's end, typed one letter (picture at ~50 ms and settled), three more; then
clicked a different box (the transport) straight, no click outside.
Seen (D): while typing, no mark at all (plain after 1 and after 4 letters); the moment the keys moved to the other box the
tanker went lemon dotted (waiting AL1); keys on the transport box; the box and its ✕ did not move by a pixel (441.6×26 at
the same place before, during, after). EXPECTED's "after tap-away dotted" **PASS**; RECORD: the mark comes only when the
box is left, not from the first letter. Pictures: W9b-D-S9-1-one-letter-fast … -4-other-box-settled. Errors: none.

## S13 — Fable S13 / Astra S11: a line changed, changed again, changed back to its Original words; look backs (D first)
Did: state A (AL1: the fighter edited, the helo removed); AL2 the fighter → 1000H; AL3 the fighter back to the Original's
words exactly; looked back at AL1; AL4 the transport edited; looked back at AL3.
Seen (D): AL2: the fighter orange solid, the helo's place a lemon dot; AL3: the fighter MINT solid (changed by AL3, even
though its words now equal the Original's — compared with AL2's words), the helo's dot; look AL1: the fighter lemon solid,
the helo's place lemon solid short mark; AL4 waiting: the transport lilac dotted; after AL4: the transport lilac solid, the
fighter mint colour only (older), the helo's dot; look AL3: as AL3 was. Edit and View-only agree at each step. **PASS**
(D). RECORD for his look: a line put back to its Original words still reads "changed by AL3" — it compares with the
version before, not the Original (the plan's rule). Pictures: S13-D-1 … -7. Errors: none.

## S08 — Astra S08: five lines, two changed in the middle (D first)
Did: Original `AA…EE`; edited BB and DD; published AL1. Seen: only BB and DD lemon solid; AA, CC, EE plain; no kept place.
**PASS** (D). Picture: S08-D-1-edit-AL1.

## S19 — Fable S19: two waves with the same words, one changed (D first)
Did: WAVE 1 and WAVE 2 both given the same four lines, published; WAVE 2 taken to state B; opened WAVE 1's window, then
WAVE 2's, then WAVE 1's again, on Edit Schedule and on the board.
Seen: WAVE 1 entirely plain every time; WAVE 2's marks unchanged by opening WAVE 1 between; the same on the board.
**PASS** (D, Edit and board).

### The phone (P, WebKit 402) for W19, W20, W9b/S9, S13/S11, S08, S19 — run 19:03–19:09, old bundle
Every reading the same as D: W19 marks, words exact (· < " & kept), the long line wrapping in the read list; W20 painted
style identical (T mint dotted underline painted in the WebKit box — the known risk did not show; F2 lemon, no line; the
emptied box's dotted gradient; the kept place's dot; trainer orange solid) — W20-P-1-typing-all-kinds.png opened; S9 no mark
while typing, lemon dotted the moment the keys moved to another box, box 279.6×26 and ✕ fixed; S13 AL2 orange / AL3 mint
(back to the Original's words) / look AL1 lemon / AL4 lilac waiting then solid, fighter mint colour only; S08 only BB and
DD; S19 WAVE 1 plain on Edit and board. **PASS** (P) for all six; the same two RECORDs (mark only on leaving the box; a
line put back to its Original words reads changed by the newest amendment).

## W21 — Astra S18: "Load onto working copy" (an older version, then the current issue) (P, D) — run before 19:12, old bundle
Did: state AL2 (Original, AL1, AL2); plans selector → look at AL1 → Load onto working copy; read the window and the day's
waiting list; signed, Publish AL3; typed a waiting change to T; look at AL3 (the current issue) → Load onto working copy →
confirm; read the window.
Seen: AL1 loaded: "Tuesday is back to AL1. Viewers still see AL2." — the trainer AL2 had added shows as a dotted kept place
(waiting AL3), the fighter's and helo's AL1 marks as older; waiting list "Waiting to go out as AL3 · 1 change — WAVE 2 ·
traffic, 4 → 3". After AL3: that place mint solid. With T waiting (lilac dotted), loading the current issue: "Tuesday is
back to AL3. Viewers still see AL3.", nothing pending, T plain, every waiting mark gone (D98). **PASS** (P, D).
Pictures: W21-{P,D}-1-AL1-loaded, -2-correction-AL3, -3-waiting-before-discard, -4-current-loaded.

## W21b — Astra S19: a whole-day replacement (plan switch) with Undo / Redo; the day template door (D) — after 19:12, NEW bundle
Did: state A; "+ Alt Plan" (Plan B live); in Plan B T edited, K ✕; plans selector → Plan A; Undo; Redo; then Templates →
"+ Save this day as a template"; reopened Templates.
Seen: Plan B: T orange dotted, K's place orange dotted, F lemon solid, H's place lemon solid, button orange dotted. Plan A
("Nothing is pending: it matches AL1"): T and K plain, button lemon solid. Undo ("Undid: a change to the schedule"): Plan B's
rows and marks exactly back; Redo: Plan A's exactly back; no mark left over from the other plan. **PASS** (D).
The template route: saving works ("Saved as Template 1"), but applying a template to a published day is refused by design —
the choice is greyed: "Tuesday is published — a template can't be applied to a published day. Edit the working copy, or
Unpublish it first." So a template cannot replace a published day's traffic: **NOT WALKED** (no door on a published day; on
a draft day there are no marks to test). Pictures: W21b-D-1-planB … -4-after-redo, -5-template-menu, W21-D-5-templates-menu.

## W22 — Fable S22: the button, the lines, the waiting list and the View-only faces agree, wave by wave (P, D) — old bundle
State B on WAVE 2, WAVE 1 untouched. WAVE 1: button plain cyan, its line plain, on Edit, board, View issued and Working.
WAVE 2: button mint dotted (waiting AL3) = the newest mark in its lines (T mint dotted) on Edit, board and View-only Working
draft; View-only issued: button orange solid = AL2, the newest issued; the waiting list "Waiting to go out as AL3 · 1 change
— WAVE 2 · traffic". **PASS** (P, D). Pictures: W22-{P,D}-edit-gi0, -edit-gi1.

## W23 — Fable S24, S25 = Astra S25 (keys, taps, Escape, a wave with no button) (P, D) — old bundle
D: Tab from the first box: box0 → its ✕ → box1 → ✕ … → box3 → ✕ → Add row → Done; Shift+Tab the exact reverse; the kept
place is never a stop. Escape while typing " ESC" at the end of the tanker: the window closed, the line saved with the
letters, the tanker mint dotted on reopen. **PASS**. P: each of the four boxes takes the keys when tapped. **PASS**.
A standalone wave (no Traffic button): + Wave on the board → the menu's "SC" made a wave that is not standalone in this
data (no Traffic button on either page, as on main) — I did not find a standalone kind to add through the menu, so
"a standalone wave has no button" is **NOT WALKED** (no door found by my reads). Pictures: W23-D-after-escape,
W23-P-last-box-focused.

## S17 — Fable S17: Add row's placeholder ✕'d leaves no place (P, D) — old bundle
State B; Add row: a new empty box at the foot, mint dotted at once ("1 X … / … / … / …" as its hint); ✕ on it: the row goes,
no kept place, the list as before; Add row + "REAL WORDS LINE": mint dotted. **PASS** (P, D). Pictures: S17-{P,D}-1-add,
-2-x-added, -3-real.

## A13 — Astra S13: editing and removing below kept places (P, D) — D old bundle; P ran 19:12–19:14 (bundle uncertain)
Original R1–R4; AL1 removed R3 and R1 (two kept places, lemon solid); then the bottom line edited (lemon→orange dotted, stored
words right), removed (its place orange dotted), Add row + "R5 ADDED" (fills that same row as a changed line — the same
"✕ + Add row in one amendment = one changed line" convention as point (b)). Every gesture hit the live line pressed; kept
places are never boxes; stored list exact at each step. **PASS** (P, D). Pictures: A13-{P,D}-end.

## S27 — Fable S27 / Astra S25: a long list; desktop Chromium STARTED at 125% (1920×1080 window, not emulated), and P
(a) As specified, 12 lines, 5 removed over two amendments (12 rows): the window fits (D 508 tall in 1080; P 368 in 874),
Add row and Done in sight, the list needs no scrolling; the lowest box edited normally. Marks right (AL1 places lemon
solid, AL2 ones orange dotted). **PASS** for the fit. RECORD (the "known wheel-scrolling lead" Astra asked to be recorded
separately): with the mouse wheel over the open window, the PAGE behind scrolls (560 → 2934) while the window stays —
S27-D-2-scrolled-foot.png; main does exactly the same (checked on main's build: same figures). Not this change.
(b) Pushed further (S27b/c), Add row pressed until the list overflows: **FAIL — pre-existing on main, reached sooner here.**
The window never scrolls its list inside: on the phone from 18 rows the window stops growing (top 112, bottom 811) and
Add row and Done are cut off below its frame — at 19 rows they cannot be seen or pressed, and a tap where Add row would be
closes the window (it counts as a tap outside). Desktop at 125%: the same from 24 rows. Main does exactly the same at the
same row counts (S27c-P-main-19-rows.png vs S27c-P-branch-19-rows.png; S27c-D-branch-24-rows.png). Why it matters for
this change: removed lines now keep a row, so a wave reaches 18 rows with fewer live lines than before (e.g. 12 live + 6
removed over the day). Repro: phone, Edit Schedule, any wave's Traffic, press Add row 19 times → Add row and Done are gone.
Pictures: S27-{P,D}-1-long-list, -2-scrolled-foot, -3-lowest-edited, S27c-P-branch-19-rows, S27c-P-main-19-rows,
S27c-D-branch-24-rows. Errors: none.

## Re-walk after the fixes (bundle index-DSYlSO10.js / index-W1-o4EFY.css, served from 19:13; confirmed by fetching 4293)
**RW W6b (P WebKit and D), exactly as before** — K edited and left, keys into T's box, " HALFW" typed, Undo by
element.click() with no blur; then tap away; close and reopen; then tap into the trainer's box, type "Z", tap away.
Seen (both): K PLAIN at once after Undo (computed colour plain white, no line) — RW-W6b-P-1-undo-noblur.png; plain after
tapping away (-2-after-leave), on reopen (-3-reopen), while typing in the other box (-4-typing-other-box) and after leaving
it (-5-after-leave-other: K plain, the trainer now mint dotted as it should be, stored "…1530HZ"). The half word is dropped
by Undo, as on main. **PASS** (P, D) — W6b's FAIL is closed. (The keys leave the box at Undo on both builds — as before.)
**RW W1 (states A and B, P at 3x, D at 2x)** — bullet gaps measured from the pictures: P B 96,96,108,108 and A 96,96,108;
D B 64,64,72,72 and A 64,64,72 — the drawing: P 96,96,108,108, D 64,64,72,72. Exact match; the kept row is 34px.
**PASS** — W1's FAIL is closed. Pictures: RW-W1-{P,D}-{A,B}-edit, -view-member.
**RW W6 (Undo / Redo, all 23 checks, P and D)** — 23/23 PASS on each; no errors. Pictures: RW-W6-*.
**RW W17 (the rows measured, a line ✕'d) — FAIL, introduced by fix 2.** Typing list, state B, ✕ on K: before the fix the
kept row was the box row's height and nothing moved; now the kept row is 34px against a box row's 26 (pitch 40 vs 32), so
when K becomes a kept place the trainer's row, its ✕, Add row and Done all move DOWN 8px and the window grows 8px (P: trainer
row 203→211, Add row 258→266; D: 200→208, 255→263). Fable S23 lists exactly this as a disproof ("the list shifting when
a line becomes a place; Add row / Done moving"; lesson 27). The drawing (34px) and "nothing beside the press moves" now
pull against each other — a choice for the host / him. Repro: state B, open WAVE 2's Traffic, press ✕ on the tanker:
the trainer row and the foot buttons step down. Pictures: RW-W17-P-branch-typing.png vs RW-W17-P-branch-afterX.png (and
-D-). Read list unchanged (kept row 20.4, as main).

## Which bundle each part ran on
The host rebuilt `dist` at 19:13 (fix 1, fix 2). Old bundle (index-DZhcpv98.js, kept row 26px): W1–W23, S9, S13/S11, S08,
S19, S17, W21, W22, W23 and the desktop S27/A13 — every run that ended by 19:12. Straddling (19:09–19:14, phone): A13-P and
S27-P (no reading in them depends on either fix). New bundle (index-DSYlSO10.js): W21b, S27c's phone and later runs, and the
whole re-walk. Any row-height figure of 26px for a kept place in W1/W12/W17 is the old bundle's; the new one is 34px.

## Totals
- PASS: 34 entries — W1 (colours, styles, no box / ✕, read list), W2, W3, W4, S12, W6, W7, W8, W9, W11, W12, W13, W13b,
  W14, W15, W16, W17 (old bundle), W18, W19, W20, W9b/S9, S13/S11, S08, S19, W21, W21b, W22, W23, S17, A13, S27 (12-row fit),
  RW-W6b, RW-W1, RW-W6 (23/23 on each device).
- FAIL: 4 — W1 kept-row height vs the drawing (CLOSED by fix 2, RW-W1); W6b stale mark after a no-blur Undo (CLOSED by
  fix 1, RW-W6b); S27b/c the window's foot cut off from 18 rows on the phone / 24 at 125% (OPEN, pre-existing, the same on
  main, reached sooner here); RW-W17 the 34px kept row makes the rows below and Add row / Done step down 8px when a line is
  ✕'d (OPEN, introduced by fix 2).
- RECORD: 11 — W4 (re-pairing while typing), W5 (one AL vs two), W9 (trailing space; capitals), W10 (equal lines / swap,
  READING D3278), W11 ("No traffic booked" under kept places), W16, W18 (✕ on one line, the kept place shown under the
  edited neighbour), W19 (runs of spaces folded in the read list), W9b (mark only on leaving the box), S13 (a line put back
  to its Original words reads changed by the newest AL), S27 (wheel scrolls the page behind, as on main).
- NOT WALKED: 6 — Edit Schedule look at a saved plan (no door); the member's older-version route (no door found); the
  phone's week change in W14; copy a wave in W16; a template applied to a published day (refused by design); a standalone
  wave added through the menu (no such kind found).

## Errors seen
None: no console error, page error or failed request in any run, on either bundle, either device (every script logged
`errs []`).

## What only his iPhone can show
The keyboard's rise and fall around the boxes (and whether Undo dropping the keys from the box closes his keyboard); the
page's bounce under the window; Apple's font drawing the dotted and solid lines inside the boxes; a real finger's tap on
Undo with no blur (the fix's case, walked here with element.click()); the window's foot at 18+ rows on his real screen
height.

## The host's re-walk of the code reads' three fixes (chat 273, 4 Dec 26 — bundle index-NtMb4x6d.js on 4174; script `tm-rw2.mjs`)
Wednesday's second wave, through the app's own controls, on P (402 WebKit touch) and D (1536 Chromium):
- **F1** Add row twice, published, the FIRST line typed over: one changed line, no removed place — waiting (`n1`) and
  after AL1 (`c1`). PASS P, D.
- **F3** a line typed and the window closed with the keys still in its box (Done, then ✕, each by `element.click()` —
  the iPhone's order): the button and the line both waiting AL1; one Undo takes back the line closed by ✕ (a step of its
  own). PASS P, D.
- **F2** the wave taken off by ✕ Wave on the board, AL1 published, the Original loaded back (look back → Load onto
  working copy — "Wednesday is back to the Original. Viewers still see AL1."): the wave back, both lines waiting AL2, no
  removed place, the button `n2`. PASS P, D.
**12 of 12 PASS**, no console error, page error or failed request. Pictures RW2-F1-*, RW2-F2-*, RW2-F3-* (the host opened
RW2-F1-P-2-after-AL1 and RW2-F2-P-1-wave-back).

<!-- END -->

