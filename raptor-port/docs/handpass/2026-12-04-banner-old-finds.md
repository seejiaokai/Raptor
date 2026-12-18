# `[BANNER-OLD-FINDS]` — the look banner's older faults: L1, L5, L8 fixed; L2, L3, L4, L6 and six drawing differences put to him; L7 for his iPhone — FULL, 4 Dec 26 (chat 271)

Branch `claude/banner-old-finds-271`, pull request 895. Builder: Opus (chat 271). Scenario designers: Astra and a fresh
Fable, blind to each other (`docs/superpowers/briefs/2026-12-04-bof271-scenario-brief.md`, `…-scenarios-astra.md`,
`…-scenarios-fable.md`).

## The eight answers and the tier

1. Money — NO: no OIL, no count of who is present; the changes are where the keys land, when a plan's new name is
   written, and where a window sits.
2. The published record — NO: Load's two presses and what it loads are unchanged; only the keys' place after a press.
3. Saved data — **YES**: the plans rename window now writes a new name as a button's press ENDS, from the button, where
   the box's blur wrote it as the press began (Astra's design report argued FULL on this; the host agrees — no written
   reason makes it NO).
4. A shared drawer — YES: `useFloatWin` places both the ALL AVAIL and the changes window.
5. A new gesture or mode — NO new control; the keyboard's existing presses keep their place.
6. A new surface — NO.
7. Roles — NO: the banner's buttons and the rename window are the admin's as before; nothing decides who sees what.
8. The warning list — NO.

**Tier: FULL** (first told to him as WALK; raised on Astra's point 3 before the walk — told in the chat).

## Roll-call — every place the app draws the things touched

| Thing / place | SHOW | USABLE | PAINTED there too |
|---|---|---|---|
| Look banner, Edit Schedule week (each day), PC | has it — L1's keys, D3295's ring | has it — Enter / Space / Shift+Tab (walk K1–K10, re-walk R3) | has it — the cyan ring under the keys, none after a click (R3) |
| Look banner, Edit Schedule week, iPhone | has it — the same banner | has it — finger presses as before (K8) | must not show a ring, because a finger is not the keys (D1646) — none seen (K8) |
| Look banner, the board's side column, PC | has it — L1, D3295, and L8's windows clear of it | has it — on the board's own copy, never the week behind (K1, K3) | has it (R3 board) |
| Look banner, the board, iPhone | has it | has it — finger (K8) | must not ring, because a finger (K8) |
| Look banner, View-only Sched | must not carry L1 or D3295, because its banner has no buttons (D3228; the existing View-only banner test) | — | D3297's drop-down instead: has it, both kinds (R4, the fix read's F1) |
| View-only's day drop-down (issued / working, and plans), PC | has it — D3297 | has it — keys stay after a pick by the keys; a mouse pick left as it was (R4; tests) | has it — cyan ring under the keys (R4); a mouse press shows it too — filed, [BANNER-271-LEADS] (8) |
| The phone week's room after Sunday (D3296) | has it on ≤820 | has it — swipes, the calendar jump, next week and back (R1, R1W) | must not on a desktop, because the rule sits in the phone block — the narrow-desktop guard test, no hop |
| Plans rename window from the week's pencil, PC / iPhone | has it — L5 | has it — 18 of 18 one-press closes each size (R1/R3), refusals said with Select's and Delete's notes (R5) | has it — the refusal note said in full (R5PC, R5PH) |
| Plans rename window from the board's plans selector, PC / iPhone | has it — L5 | has it — among the walk's doors (R1, R3) | has it |
| ALL AVAIL window over the board's look, PC | has it — L8 | has it — grip by keys and drag, armed, scrolled back, resized by its corner (W1–W10, W6 re-walked) | has it — 8px under the banner at every stop |
| Changes window over the board's look, PC | has it — L8 | has it — as ALL AVAIL (W1–W10) | has it |
| Both windows on the phone (bottom panel) | must not follow the banner, because the phone's window is the bottom panel (D1106's phone form) | has it — kept his dragged place (W12) | — |

## Sizing (the walk ledger, D607)

1. **Type:** C (where the keys land after a press — both orders, every state), E (a window's place over the board's
   banner), G (when a plan's new name is saved, and Undo of it).
2. **What only a walk could find:** the keys on the week's copy of a banner behind the open board; a window placed
   wrong after the banner is replaced then resized, or scrolled; the rename window on a real touch at ordinary speed;
   Delete or Select acting on the wrong plan after a rename in the same press; the phone's bottom panel disturbed.
3. **The ledger:** the D3272 walk of the same banner (types C and E, two Opus walkers, 4 Dec 26) found all eight of
   this item's faults in passing — by real touch at 402, a keyboard walk and a counted run of renames; the code read
   found L8. Walks of this type find by real input and order, not by measuring a still screen.
4. **The walk chosen:** one Opus walker (D2256 — Opus walks), the union of the two designers' must-walk scenarios with
   the host's changes (brief `docs/superpowers/briefs/2026-12-04-bof271-walk-brief.md`), plus the plain-user round;
   sizes his PC (Chromium, 1536×864 at a real 1.25 scale) and his iPhone (WebKit 402×874, touch). Carried by a test, not
   walked again: the job's tests at the end of `e2e/lookbanner.spec.ts` (Chromium, real controls — the grip by keys and by drag, Enter, Space,
   Shift+Tab, a mouse, a touch tap) — L8 for both windows, plain and armed, and the Live Checks scroll-back at 1536; L1
   on the week and the board; L5's Done, ✕ and the other tab at 1536 and 402. None of them changes the data directly
   except the fixture's set-up (publish, the unpublished edit, the two plans), each named "bridge" there.
5. **After the walk:** 35 rows, 1 FAIL (W6, a window only resized — found only by the walk, the tests had placed windows
   by the app), its fix re-walked; then a re-walk of his D3295–D3297 and of Astra's finding (R1–R5, plain-user round):
   all PASS. The ledger's lesson held: the one fault was a real-input ORDER (corner resize, then the grip) no test had.

## The rulings that apply (checked against the running build)

- The look banner as version E (D3271, D3272, D3228, D3224): its words, rows and buttons — unchanged by this job; the
  drawing check's banner parts matched (its run of 4 Dec 26); re-checked by the walk's pictures.
- A window the app placed opens 8px below the board's bars and the preview bar (D1106, `[AVAILWIN-PREVIEW-BAR]`); a
  window only resized keeps his size and left edge, its top the app's (D1523); one he dragged keeps his place —
  `e2e/availwin.spec.ts`, `changeswin.spec.ts` and the new spec, green.
- The design guide's keyboard table (§2, his D544, D545, D550–D555, D597, D732, D807): a dangerous question starts on
  the SAFE answer — the armed pair's Keep editing; "when it closes, the keyboard goes back to the button that opened it"
  — Keep editing back to Load. **The backlog item's plan (keys on the confirm) was a builder's reading that clashed with
  this row; the guide's row is followed** (Fable's scenario design, H1; told to him in the closing report).
- The cyan ring shows for the keys only, never after a click (D1646) — the fix moves the keys only after a keyboard
  press; the ring's colour on the banner is question B2.
- The plans' name rules (empty and duplicate refused, Escape drops a half-typed name, 24 letters, one rename one undo
  step — `DraftsModal.tsx`'s own account, 15 Aug and 15 Sep 26) — unchanged; walked.

## Scenarios — the two designers' lists combined

Astra (`…-scenarios-astra.md`, its ★ rows) and a fresh, blind Fable (`…-scenarios-fable.md`, its M rows), each blind to
the other; the host merged duplicates and changed four expectations (the walk brief: keys on Keep editing, not the
confirm; H4 / K1 / K9 and K14 recorded; W9 expected clear; ✕ and the surround save a typed name). The combined table,
each row named by both designers' numbers, is the walk report's: `2026-12-04-banner-old-finds-walk.md` — 35 rows. The
re-walk's R1–R5 (`…-rewalk-brief.md`) cover his D3295–D3297 and Astra's code-read finding.

## Orders walked

Board-then-week and week-then-board (K3); armed on one day then another (K10); armed, idle, another version, another
day and back (A-14); a window opened, the banner replaced, resized only, dragged, closed and reopened, both together
(W3–W7, A-24); a refused name then Select or Delete (R5); a good name then Select, Undo twice, Redo twice (R5c).

## Pictures

548 in `docs/img/handpass/2026-12-04-banner-old-finds/` — the walk's 448 (`walk/`), the re-walks (`rewalk/`), the
drawing check (`drawcheck/`) and the reproduction before the fix (`before-L8-availwin-keys-armed.png`). The host opened
the deciding ones: before-L8; the W6 fault (`walk/probe-w6/PC-004`, `walk/PC-W/PC-014`) and its re-walk
(`rewalk/PC-W/only-W6/PC-005`); Sunday clear of AIRCREW (`rewalk/R1W/001`); the refusal said with Select's note
(`rewalk/R5PC/003`); the cyan ring on the confirm (`rewalk/R34/005`).

## Break tests

No break test of its own: the change adds no saved state that a break test could corrupt beyond the rename, whose
refusals (empty, spaces only, a duplicate, 26 letters, Escape, Enter then Done) and Undo / Redo were walked (R6, R7)
and are held by browser tests.

## Errors seen

None — no page error, console error or "ResizeObserver loop" in any cited run, the walk's or the re-walk's.

## Not walked, and why

- F-K14 (Unpublish's own armed confirm): needs a day whose OIL has landed in the Leave War and been bid against — no
  door to it in a walk; filed, [BANNER-271-LEADS] (6).
- A-25's desktop → phone → desktop round trip for a moved window: time; the phone on its side was walked.
- The on-screen keyboard dropping as Done is tapped, and L7's serif letters: his iPhone look only.
- A-28 (version E beside its drawing): by the drawing check instead — the banner's eight parts match (below).

## The code reads

- **The job's code** (commit 2bede20d1, an exported copy, brief `…-read-brief.md`): Astra (`…-read-astra.md`) — one
  finding, medium: a refused name then one press of Select or Delete plan lost its note. Reproduced red (four browser
  tests), fixed (both handlers inside the press's one-line note), re-walked (R5). The fresh, blind Opus read
  (`…-read-opus.md`) — no finding; F1 and F2 filed.
- **The fixes** (W6, D3295–D3297, Astra's fix — brief `…-fixread-brief.md`, a fresh, blind Opus): no finding in W6, the
  ring or the refusal note; F1 (View-only's plans drop-down lost the keys after a pick by keys) and F2 (a mouse pick
  got the keys back, against D3297) reproduced red and fixed; F3 (Sunday hopping in a narrow desktop window) NOT
  reproduced with real scroll bars shown — its test kept as a guard. Report `…-fixread-opus.md`.
- **That last fix** (how a pick by the keys is told from a mouse pick): a narrow fresh Opus read, `…-fixread2-*`.
- Tidiness notes from all three: filed, [BANNER-271-LEADS] (7); untrue comments corrected.

## Gates

On his PC: the job's browser tests (the end of `e2e/lookbanner.spec.ts`) with the banner, keys-windows and week-swipe
files — 66 green; the plans and View-only unit files — green; type check and code check clean; the drawing check
(`sched-marks.mjs`, its report `docs/img/handpass/2026-12-04-banner-old-finds/drawcheck/report.md`): 0 unexplained, 6
kept as built by his D3298–D3300, the version E banner parts matching; 3 screens not checked as before this job (the
unreadable week cannot be made — filed, (9)). GitHub's run: the last line of this section.

## Findings and dispositions

| Finding | By | Disposition |
|---|---|---|
| W6 — a window only resized by its corner jumped over the banner on the first narrowing | the walk | fixed red first, re-walked PASS |
| A refused name's note lost to Select's or Delete's | Astra's read | fixed red first, re-walked PASS |
| View-only's plans drop-down lost the keys after a pick by keys | the fix read F1 | fixed red first |
| A mouse pick on View-only's drop-down got the keys back | the fix read F2 | fixed red first |
| Sunday hop in a narrow desktop window | the fix read F3 | not reproduced; guard test kept |
| Keys fall to the page when a look closes by keys | the first read F1, the walk H4 | filed, [LOOK-CLOSE-KEYS] |
| The OIL day list placed without the board's bars; other walk leads | the first read F2, the walk | filed, [BANNER-271-LEADS] |

## Questions put to him

B1–B7 (the questions page, https://claude.ai/artifact/CBwmunfn6HjeTwzagjqCmy): answered "B1 B" and "B2-B7 as
recommended" — D3294–D3300, look only, in the backlog item. At his iPhone look: L7, Done tapped with the keyboard up,
D3296's Sunday, the tap just below the rename window.

## Walk line

Walk: docs/handpass/2026-12-04-banner-old-finds-walk.md + …-rewalk.md · 548 pictures · 6 surfaces (Edit Schedule's week, the Scheduler Board, View-only Sched, the plans rename window, ALL AVAIL, the changes window) · 9 orders · MISSING: none unruled — K14 and A-25's round trip filed, the iPhone-only checks on his look card
