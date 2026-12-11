# Evidence sheet — the guard rail's step KR (KR-3 and KR-4, his D2825) — FULL check (chat A300's night, 6 Dec 26)

Branch `claude/msq-s1-guard-6ae5e1`, KR-3 `99a9606a2`, KR-4 `f3fd5255c` (the walked build; the diff read: `85cd421ee..f3fd5255c`,
`raptor-port/src`). Plan: `docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md` §0–§5, §13, §14. Builder reports:
`docs/superpowers/briefs/2026-12-05-msq-s1-kr3-report.md`, `…-kr4-report.md`. Scenarios: `scenarios-combined.md` (W1–W50,
Astra and a fresh Fable, each blind), settled against his rulings in `open-points-settled.md` (which wins over a scenario's
own EXPECTED line). Run by a fresh Opus 5.5 helper for chat A300, unattended (he is asleep). The walkers' own reports:
`walk-wa.md` … `walk-wh.md` beside this sheet; their common brief `walker-brief.md`; the readers' reports `read-*.md`.

**Walk:** this sheet · 1269 pictures (`docs/img/handpass/2026-12-06-msq-s1-kr/`) · every converted door on the roll-call ·
desktop 1536 (and 1280) and phone 402 · 8 Sonnet walkers on `f3fd5255c`'s production build, then 11 scripted re-walk
runs on the fixed build `dcef54612` · MISSING: none of the change left open — 4 fixed red first (FX1–FX4), 4 older or
outside matters filed (W22a, W35/W44, W19, W27) · the host (A300) opened FX2's re-walk picture `rewalk/w53-pick/w53-pick-5-question.png`:
the Tracker's question stands above the Calendar, its three answers in reach.

## 1. The eight answers and the tier

| # | Question | Answer |
|---|---|---|
| 1 | Money, OIL, who counts as present | **YES** — a door now closes the OIL list's picks and the OIL question with nothing stored; the bell's OIL tap and the OIL list's card are doors. |
| 2 | The published record | NO — no door publishes, signs or changes an issued copy; the sign-off waiting on the OIL list is dropped, never signed (walked W30). |
| 3 | Saved data | **YES** — what a door keeps (a self-saving box into its own squadron, D2838) and drops; typed work landing in the wrong squadron is the risk. |
| 4 | A shared drawer | **YES** — the guard's one table and closer (`ui/guard.ts`, `state/guard.ts closeOpen`) serve every door. |
| 5 | A new gesture or mode | **YES** — every door that refused now goes through. |
| 6 | A new surface | NO — no new screen, window or kind of row. |
| 7 | Roles | NO — `state/perms.ts` and `docs/data-model.md` §11 untouched by the diff; who may pick, switch or open is unchanged. No security read: nothing changes sign-in, who may do what, or what one person sees of another. |
| 8 | The warning list | NO — no warning or rule reading. |

**Tier: FULL** (YES to 1 and 3).

## 2. The rulings that apply

D2825 (the promise; two READING, OPEN marks of 6 Dec on its row — §11), D2594 (Not saved still refuses), D2627 A4, A9, A11,
A13–A16, A19, A20; D2838 (a self-saving box into its own squadron); D2836, D2837/D2900, D2621, D2835, D2593, D2596/D2597,
D2827 A (B is KR-6's), D2630, D2381, D2384, D2620, D2592 (Logout — not built, §10), D2955, D56, D3349/D3613 (G1, not built).
No clash between them met on the walk. `npm run readings`: 25 open, 9 not asked (the two D2825 readings among the open ones).

## 3. The roll-call

Each converted door: does it SHOW where it should, is the press USABLE with open work (it goes through, the work closed),
and what else is PAINTED there (the "Blocked:" note under "Not saved"). Walker and scenario in brackets.

| Surface (door) | SHOW | USABLE with open work | PAINTED (under "Not saved") |
|---|---|---|---|
| Top bar Schedules list (desktop pick) | YES (wa W1, we W9) | YES — through, work closed, self-saving box kept on 142 only (wa W1, W3, W5; we W9 A–F; wf W6) | YES — "…then pick 149." under the control (wb W2, W34) |
| ☰ squadron list (phone pick) | YES (we W10) | YES — menu stays open after the pick (D2384) (we W10). NO-because an open Input window, day sheet, Duty templates or Events sheet covers ☰ on the phone (wa, wb, we, wf): the first tap closes the window, as within one squadron | YES — at the foot, two lines, menu closed after the refusal (wb W2, W34, W51) |
| Admin → Users "Edit on 142 →" | YES (wd W11) | YES — 142's row opened, the 149 form gone (wd W11 desktop + phone) | YES — "…then pick 142." (wb W34) |
| Name badge (desktop view switch) | YES (we W12) | YES both ways (we W12 A–F; wa W42) | YES — "…switch to the member view." both ways (wb W34) |
| ☰ "Switch to the member view" / "Back to the admin view" | YES (we W13) | YES both ways (we W13 B, F, E, Tracker) | YES — "…switch back to the admin view." (wb W36) |
| The Input window's chip | NO-because no ordinary press draws it (O4) — NOT REACHABLE (we W14) | NO-because not reachable | NO-because not reachable |
| A bell line of another squadron | YES (wc W15) | YES — its input open on its squadron, the line read, opens once (lesson 46) (wc W15 both sizes; wh W44) | YES — "…then press this line again.", line unread, list open (wb W34) |
| A bell line that opens nothing (a deleted input) | YES (wc W52) | **NO before the fix** — entered 142 and dropped the 149 window's words for "That input is gone" (FX1); re-walked §7 | NO-because it is read and opens nothing |
| The lit bell (an access request) | YES (wc W16) | YES — 149's Users, the request in sight, old row closed unchanged (wc W16 both sizes) | NOT WALKED under Not saved (wb: no request line in the ?savefail world) |
| The bell's OIL tap | YES (wc W18, Ranger) | YES — 142, the input's window with its OIL question, nothing answered (wc W18) | NOT WALKED (wb: no OIL line in its world) |
| The SANS reminder | YES on 142's bell only (wh W19) | YES from 142 — Inputs → SANS at the day, no note (wh W19); from another squadron NOT REACHABLE — the reminder is not on 149's bell (§10, R-W19) | NOT WALKED |
| A holiday's line | YES (wc W17) | YES — 149's OIL list for that day, Calendar windows gone (wc W17; wf W30) | NOT WALKED |
| The board's own bell and Undo pair | YES (wh W44 board drag) | NO-because the board covers the top bar and is no window (D2627): its bell is the bell's door, walked from the week (wc); not separately pressed with open work under the board — named, carried by the bell's tests | NOT WALKED |
| The page door (a bell line of his own input from 150; "Check my quals") | YES (wd W20, wh W44) | YES — 142 Inputs, his input open, no note (wd W20 both sizes) | YES-by-line — under Not saved on 150 the own line refuses WITH the line's note (wb W34e); the page door's own silent refusal NOT REACHABLE (150 offers no own-page tab, no Undo/Redo) — KR-Q1 stays held |
| Undo / Redo, top bar (row 13 landing, row 21) | YES (wd W22, W23) | YES — row 21: 151 gone, 142 on Admin, Logic edit ended, "Undid: adding a squadron", Redo once (wd W23 both sizes); row 13 NOT WALKED: no Undo on 150's View-only Sched (wd W22b) | NO-because Undo of a 142 change from another squadron cannot be set up under Not saved by presses (wb) |
| The Events list's Undo in a Leave War sheet | NO-because the sheet's own Undo stays inside one squadron; not a squadron door — named | — | — |
| The OIL list's card (same squadron) | YES (wd W24) | YES — the list stays open behind the opened input (wd W24 both sizes) | NOT WALKED |
| The OIL list's card (another squadron) | NO-because no app road reaches one (moves have no Admin door yet; Post out offers no squadron) — NOT WALKED, roads in `walk-wd.md` | — | — |
| The Tracker's question at a door, Tracker in view, a floating window over it | YES (wg W53) | **NO before the fix** — drawn UNDER the Calendar, its three answers covered (FX2); re-walked §7 | — |

## 4. The roll-call's rows by kind of change

- **A removed refusal (a way out widened):** every former refusal row (window, row, form) — walked as "goes through" at
  each reachable door above; the one refusal left, Not saved, walked at each reachable door (wb).
- **A writer's "nothing happened":** each "stored nowhere" check reopened the record and looked on 142, 149 and 150 (wa,
  wf, we, wh).
- **A listener above its own component / a floating surface:** the Calendar left open across a page change (D1623) meeting
  the Tracker's question — FX2.
- **A storage writer:** the self-saving boxes (template time, plan name, calendar note, Leave War remarks, Logic value)
  saved into their own squadron at the door (wa W1, W3, W5; wf W6; we W28a).
- **A skipped call:** a bell line that opens nothing — FX1; the Undo landing's order — FX3 (reader, test only).
- **A navigating action, one row per opener:** the doors above, each its own row.

## 5. The door check

Every action the data allows → its control, in each state: open work (each of Astra's A–F kinds, we W9, W12, W13),
"Not saved" (wb), nothing open (wh W44, the plain round), a Tracker edit pending (wg W37, W38), a second press (wa W42,
W43). The orders: pick then pick, pick then badge, double tap (wa W42); Stay then the door again (wg W37); Discard, Save
(wg W38); a door under a standing question (wg W41 — the keys cannot reach a second door; a press on the shade answers
Stay).

## 6. The sizing lines (§7.0)

1. **Type of change:** C (every door a changed gesture: refusal → through) and G (saved data: what a door keeps and drops,
   into which squadron); a shared drawer (the guard's table).
2. **What only a walk could find:** focus in a real browser (a box still being typed in when the door is pressed —
   lesson 36), what covers the bar or ☰ on each size, the note's place against the band, the destination's first frame,
   the KR-4 doors new on screen (bell, page door, card, Undo).
3. **What the ledger says:** the guard rail's earlier walks (K4–K8, the msq night checks) each found one to three faults
   only a walk or a read showed (layering, a door's landing); unit tests had passed.
4. **The walk chosen:** eight Sonnet 5.5 walkers (his D3362), each its own browser world on the frozen build
   `D:/wt/kr-dist-f3fd5255c`, served inside the browser; both sizes for the wrong-squadron risks (W1, W3, W5, W6), every
   KR-4 door (W15–W24) and "Not saved" (W2, W34); desktop once where both designers say the unit tests carry it; W14 not
   reachable by presses (never a pass); W22 re-pointed to an Undo from 150 (D2593). The readers' findings added as
   W51–W53. Carried by tests: §8.
5. **After the walk:** the ledger row (`docs/walk-ledger.md`).

## 7. The walk — scenarios walked, by walker

Pictures: `docs/img/handpass/2026-12-06-msq-s1-kr/<walker>/` (1182 pictures). The host opened every picture behind each
FAIL and the deciding ones of the findings (W52 `wc/w52d-5-after-line.png`, W53 `wg/w53-pick-5-question.png`, W22a
`wd/w22a-4-after-undo.png`, W35 `wb/w35-2-logout-ask.png`).

| Walker | Scenarios | PASS | FAIL | RECORD | NOT WALKED / REACHABLE |
|---|---|---|---|---|---|
| wa | W1, W3, W4, W5, W42, W43 | 9 | 0 | 3 | 4 |
| wb | W2, W34, W35, W36, W40, W51 | 12 | 1 (W35, §10) | 1 | 4 |
| wc | W15–W19, W21, W25, W52 | 8 | 0 (W52 RECORD = FX1) | 3 | 2 |
| wd | W11, W20, W22, W23, W24 | 9 | 1 (W22a, §10) | 0 | 5 |
| we | W9, W10, W12, W13, W14, W26, W28, W49 | 18 | 0 | 1 | 4 |
| wf | W6, W7, W8, W27, W29, W30, W33 | 20 | 0 | 0 | 7 |
| wg | W31, W37, W38, W39, W41, W53 | 6 | 3 (W53 ×3 sizes/doors = FX2) | 0 | 11 |
| wh | W44, W46, W19, W32 (W45 partly) | 12 | 1 (W44 Logout, §10) | 1 | 4 |

**The re-walk of the fixes** (§10): the walkers' own scripts re-run unchanged on the fixed build (`dcef54612`,
bundle `index-CIKnMWqx.js`), pictures in `rewalk/<run>/`, 11 runs, 6 Dec 06:23–06:37. The host opened the two deciding
pictures.
- W53 (FX2), pick and badge at 1536×960, pick at 1280×900: the question now stands above the Calendar (layer 700/701
  against the window's 411); each of Stay, Discard them and Save them is the top element at its own centre; Stay
  leaves him on 142's Tracker with the edit kept and the Calendar still open — **PASS** ×3
  (`rewalk/w53-pick/w53-pick-5-question.png`).
- W52 (FX1), desktop and phone: the 142 "Deleted" line pressed from 149 with a window typed — he stays on 149, the
  window and "W52 keep me" kept, the line read, "That input is gone" — **PASS** ×2 (`rewalk/w52d/w52d-5-after-line.png`).
- Beside the fixes, unchanged: W15 desktop and phone (a line that opens an input still enters 142, the typed window
  closed, nothing of it kept — the run on the phone timed out only while closing its browser, after its last step);
  W20b and W23a, their scripted parts only (the bell list on 150; "+ New squadron" 151 and its Logic page in edit —
  the Undo itself was the walker's own press, not in the script, and FX3 is not reachable by presses); W10 phone (☰ pick of 149 with a box typed
  goes through and the menu closes; with an Input window open ☰ cannot be reached, as before); W37 (the Tracker's
  question Stay, again, Discard) — all as the first walk, **PASS**. No console or page error in any run.

## 8. Cases carried by a test

| Case | Test | What it proves |
|---|---|---|
| A save in flight waited for; a save that never answers; a pointer-down during the wait | `ui/msq-guard-drops.test.tsx`, `state/doorwait` tests | the wait and its drop, at the doors (not by presses: a local save never hangs) |
| The chip's held window (W14) | `ui/msq-guard-doors-switch.test.tsx` | the chip's `skip` (no press reaches it, O4) |
| Row 13's landing under "Not saved" / a save going | `ui/msq-kr-fullcheck.test.tsx` FX3 | the order: refused or waited for before anything closes (calls the Undo engine) |
| The ☰ menu after a late refusal | `ui/msq-kr-fullcheck.test.tsx` FX4 | the menu closes (the real ☰ controls pressed) |
| The own midnight move (W33) | the midnight tests named in `open-points-settled.md` O15 | D2836 |
| The cross-squadron OIL card (W24) | `ui/msq-guard-doors-bell.test.tsx` card cases | the kept list re-keyed (a planted list — not a walk) |

## 9. The code reads

Three readers, each fresh and blind to the others, to the walk, to the builder reports and to the scenario lists, given
the same brief (`read-brief.md`), reading an exported copy of `f3fd5255c` (`D:/rr/a300-read`, the branch's handoff, this
round's briefs and this folder replaced by one line each). Run BESIDE the walk, not after it — a departure from §5's
order, for time (the night's clock); the walk found two of the same faults independently (W52 = Fable F1/Opus F3; W53 =
Astra P2). Reports whole: `read-astra.md`, `read-opus.md`, `read-fable.md`.

| Reader | Findings | Reproduced by the host |
|---|---|---|
| GPT-6 Astra (Codex, high, read-only) | P2 the Tracker's question under the Calendar | YES — the walk's W53 (3 sizes/doors), red test FX2 |
| Fresh Opus 5.5 | F3 a line that opens nothing enters; F1 ☰ open after a late refusal; F2 the entry checker blind to whole families | F3 YES (W52 + FX1); F1 YES as a failing test (FX4) — on screen not reached (every focused box on the phone sits in a window covering ☰); F2 YES (its proof fails) — a test-tool gap, filed |
| Fresh Fable | F1 = Opus F3; F2 row 13's landing order; F3 the silent endings (KR-Q1, known) | F1 YES; F2 YES as failing tests (FX3) — on screen not reachable (a browser save lands at once); F3 known, held |

Readings ruled by all three: the "Undid: …" bubble showing, and a stopped landing staying where he was — both supported
by the code, the owner's to decide (§11). Tidiness notes (filed, not fixed — D489): untrue comments ("No door calls it
yet" in `state/doorwait.ts`, `state/guard.ts`, `ui/guard.ts`, `ui/guardnote.ts`, `tracker/role.js`, `tracker/app/core.js`;
`ui/guard.ts`'s head; `ui/Drawer.tsx`'s refused-pick comment; `state/undo-wire.ts` row 13's; `ui/topstate.ts` l.309 the
blur-before-Undo order; two test titles "is refused" in `ui/msq-guard-doors-bell.test.tsx` B6, B25); duplicated
close-wait-enter tails in `doorwait.ts`, `belltap.ts`, `store.ts`; `store.ts viewSwitchAsks` and `pick.ts askBeforeEntering`
read by nothing (KR-5's list).

**The fix round's read:** a fresh Opus 5.5, blind to the walk and to the other reports, given only the fix diff and the
findings it answers (`read-fixround-opus.md`): no finding; three small notes (FX2's test reads one stylesheet for the
windows' top layer; FX4 leaves the keys on the closed menu, as the refusal-at-once road already did; FX3 puts the page
back twice) — filed with the tidiness notes. It asked the host to confirm row 21's Undo road (an Undo that takes the
squadron in view away) was looked at: it closes and steps without waiting for a save its closing started — the plan's
§14 risk 7, accepted in KR-4 and written at the hook; not reachable on screen (a browser save lands at once); not a finding.

## 10. Findings and dispositions

FX1–FX4 are one commit, `dcef54612` ("A300 KR full check: four faults …"), each with its test seen failing first.

| # | What he would see | Cause | Disposition |
|---|---|---|---|
| FX1 | Hunter on 149 typing in an Input window taps a 142 bell line about an input since deleted: the app jumps to 142, his window and words gone, "That input is gone" | `ui/topstate.ts openNotice` entered the line's squadron before learning it opens nothing (only the Plan line asked first) | **Fixed** red first, `ui/msq-kr-fullcheck.test.tsx` FX1 (an input line gone; a posting line of a deleted man). New on KR-4 (before it the tap was refused). The rule "a line that opens nothing enters nothing" extends the Plan line's (the host's, U2) — put to him as a reading, §11 |
| FX2 | On the Tracker with an unsaved chart edit and the Calendar window left open over it, a pick or the badge: the "Save them before switching?" question is drawn under the Calendar — invisible; Stay, Discard and Save cannot be pressed | the question's layer (100/101) inside the Tracker, below floating windows (410/411); reachable since KR-3 (an open Calendar used to refuse) | **Fixed** red first, `tracker/msq-trk-ask-keys.test.tsx` FX2 (`trk-askup` lifts it to 700/701, as the asked-from-another-page form already stands); re-walked §7 |
| FX3 | (database era) Ranger presses Undo from 149 with a window open; the Undo's own save is still going or fails: his window closed and words dropped, or 142 entered under "Not saved" | `state/store.ts landOwn` closed first and looked at the save after, on the Undo's road | **Fixed** red first, FX3 (two reds, one control). Not reachable on screen today (a browser save lands at once) |
| FX4 | ☰ → 149 with a box still being typed in (his iPhone: a tap does not leave the box), the closing's save fails: refused with the Retry note, but the ☰ menu stays open over the band and Retry | `ui/Drawer.tsx pick` decided once, before the door | **Fixed** red first, FX4 (plus a control). On the walk every such box sat in a window covering ☰, so not seen on screen |
| W22a | Hunter on 149 (Plan of 149) presses Undo: his own 142 leave is undone while 149 stays in view (D2593: a step of another squadron waits) | `undo/timeline.ts ownStepInView` takes a step of his own pages' squadron (142) from 149 — `ownUnit` reads 142 though 149's Inputs is on screen | **Filed** for A300 (outside KR's diff — `undo/timeline.ts` and its hooks are untouched by KR-3/KR-4); against D2593's full row it is a fault; the settled point O5 expected it greyed |
| W35/W44 | Logout with an Input window open, or under "Not saved", signs out at once — no question | D2592 (Logout asks the window's own question, then the Tracker's) is not built — the guard build's Part C | **Filed** for A300: confirm Part C is on the guard's list; not KR's |
| R-W19 | The SANS reminder shows only on 142's bell; with 149 picked it is not in the bell, so its cross-squadron press (a door the plan lists) cannot be made | the bell's per-squadron list | **Filed** as a question for A300 (whether the reminder should follow him), not KR's |
| R-W27 | 149's Tracker shows the same course and students (26ABSG, Student A/B) as 142 | most likely each squadron's demo seed (D56) | **Recorded**, not KR's; A300 to confirm D2167 (each squadron its own Tracker) holds |
| Opus F2 | (tests only) the entry checker cannot see show-only windows or unchanged Admin rows, so a door that forgot to close them would pass | `testing/entry-checker.ts` asks the refusal question (`whatIsOpen`) | **Filed** for A300 — a test-tool change; not fixed tonight (many test files would trip) |

## 11. Readings met (never faults)

- D2825 reading 1 — the Undo's "Undid: …" bubble shows after an Undo that closed work: SEEN (wd W23 "Undid: adding a
  squadron"). His to decide.
- D2825 reading 2 — a landing stopped after its closing leaves him where he was: not reached on screen (a browser save lands
  at once); held by the code (all three readers).
- O6/O9 (an import or Add event's question cancelled for good after Stay), O8 (a refused value dropped silently at a door),
  O10 (a second press), R3 (any press drops a waiting landing): walked where reachable (wa W42, wg W41), none contradicted.
- New, from FX1: "a line that opens nothing enters nothing" — worked example: Hunter on 149 typing; a 142 "Deleted" line;
  recommended: he stays on 149 with his words, the line read, "That input is gone".
- KR-Q1 (the page door, the card and Redo silent under "Not saved"): **not reached** by any walker — stays held.

## 12. What was NOT walked, and why

W14 (chip — not reachable); W33 (no real midnight); W24 cross-squadron card (no app road); W22b row 13 from 150 (no Undo on
150's View-only Sched); W25 (no move door yet); W39 desktop (Chromium cannot drive the file picker; the phone's door is
covered); W40 run 1 (the Tracker raises "Not saved" on opening in a ?savefail tab); W34's lit bell, OIL tap, SANS reminder,
holiday line, card, Undo/Redo under Not saved (no such line in the ?savefail world, or not settable); W3 run 2 (no 149
line reached Hunter); W45, W47, W48, W50 (time — the plain round W44 and W46 cover their routes in part); phone runs of
W8, W27, W37, W38 (the window covers ☰). Each with its roads tried in its walker's report.

## 13. Errors seen

None — no console error, page error or 4xx in any walker's run, either size.

## 14. Gates and documents

On the fixed commit `dcef54612`, on his PC:
- Unit suite, whole, under the checks lock (6 Dec 06:37–06:54): 1292 files passed, 20941 tests passed, 5 expected
  fails, 21 skipped, 16 to-do — **PASS**. (The first run, before the roll-call's scanner was re-pointed at the new
  ask, had 4 fails in that one file; re-pointed, its 3 files 63/63.)
- Build (typecheck and bundle), under the lock: **PASS** (the bundle the re-walk drove). `tsc -b`: 0.
- The original app's assertions: 728 passed, 0 failed — **PASS** (no engine file touched).
- `lint:changed`: no new finding.
- Browser tests (`test:e2e`) and the Tracker smoke: **NOT RUN** here — the branch has no pull request, so GitHub's run
  has not checked it; A300's, at the pull request.
- `Docs: OUTSTANDING 288 items · DECISIONS D1–D3614 · homes OK · Readings open: 25 (9 not asked)` (this check changes
  no ruling or backlog item).
- `docsize: OVER by 1486, deferred (D29)` — `docsize OK — every record accounted for.` (the size line is the branch's
  own, deferred because the change touches `src`.)

## 15. The §7.11 lessons

1 W34/W43/W49 (each door with open work, Not saved, nothing open) · 2, 20 W42 · 3 every phone tap pictured · 4, 19 W29, W32,
W37, W44 · 5 W2/W34 the note against the band · 6, 7, 21 named for his iPhone (§17) · 8 no approved drawing changed —
not applicable · 9 not applicable (no list measured changed) · 10 W27 (a page left behind and returned to) · 11, 15, 24,
31 not applicable (no fit-to-screen or pinned change) · 12 W15, W20, W24 · 13 not applicable (no pinch) · 14 W1, W3, W5
(boxes found on the running page) · 16 W2 (Retry, then the door again) · 17 not applicable · 18 not applicable (no print)
· 22 W53 (elementFromPoint at each button) · 23 W18 (C1, what the bell's OIL tap opens) · 23b no new side-by-side boxes —
not applicable · 25 W29, W30 (the thing made through the app) · 26 not applicable · 27 not applicable (nothing moves
beside a control) · 28 phone runs pictured before pressing inside · 29 W33 not walked (no midnight) · 30 the phone's
first-frame pictures (D1281) · 32 §11 (each reading's case shown) · 33 the Retry note's words read as their reader.

## 16. §12's boxes

- [x] The eight questions answered and the tier chosen, in writing (§1: FULL).
- [x] Applicable rulings listed; no clash (§2).
- [x] Readings: D2825's two marked readings met or held (§11); one new one from FX1, put to him through A300.
- [x] Roll-call complete, no blanks (§3, §4).
- [x] The exact production build driven, at both sizes (f3fd5255c's; the fixes re-walked on dcef54612's).
- [x] Fixtures made through the app's own controls (worlds laid by the walkers and the host through the screens; §7).
- [x] Every required surface seen and operated, or named in §12 with why not.
- [x] The walk sized in writing before it started (§6); every order walked or carried by a test §7.0 allows (§8).
- [x] The real downstream result observed — the squadron landed in, the words kept or dropped, the bell line read.
- [x] Tests use production routes (FX1–FX4 press the real doors and controls; FX3 calls the Undo engine).
- [x] One red break test per fix (FX1–FX4).
- [x] Gates (§14).
- [x] Three model reads done, reconciled, every finding dispositioned (§9, §10).
- [x] The sheet with its pictures, naming what was not walked (§12).
- [ ] His look — §17, owed.

## 17. His look

Owed, on his iPhone, once A300 asks for it:
1. **The Tracker's question over a window** (FX2): on the Tracker, change a chart, open the Calendar from the gear and
   leave it open, then pick 149 — the question "Save them before switching to 149?" stands above the Calendar, its three
   answers pressable (`rewalk/w53-pick/w53-pick-5-question.png`).
2. **A 142 bell line that opens nothing** (FX1): on 149 with an Input window half typed, tap a 142 "Deleted" line — he
   stays on 149, his words kept, "That input is gone" (`rewalk/w52d/w52d-5-after-line.png`).
3. Two things only a real iPhone shows: a tap on a door while a box still has the keys (Safari does not leave the box),
   and the ☰ menu over the keyboard after a refused pick under `?savefail` (FX4 — not reached on the walk).
