# G1's second fix round — the second blind reads' findings and the full check's finds: the builder's report (chat 325, 9 Dec 26)

The brief: the coordinator's prompt (chat 325, `D:/raptor-work/325/g1-fix2-builder-prompt.md`), items 1–12 over the four second
reads (`2026-12-09-msq-guard-g1b-read-{astra,opus,fable,security}.md`), and items 13–16 the coordinator added during the
round from the full check (C-G08, C-G07(i), C-A09 / C-E08, C-E15). Built by a fresh Opus 5.5 on
`claude/msq-s1-guard-6ae5e1`, in `D:/raptor-work/chats/guard-323`, from `e99596ecd`. Nothing pushed.

## Status

**All sixteen: READY FOR INDEPENDENT REVIEW.** Every item reproduced red first; no claim was a false positive. Item 12 is
comments only. Item 7's drag (Fable F2) was NOT built, as briefed: today's behaviour is pinned and written below for his
answer. One browser case fails, not of this round (below, "One failure not of this round"). **The docs guard fails** on six
comment lines that state the builder's readings in words, as briefed — its readings check wants a `READING D<n>` tag (below,
"Stopped on: the docs guard").

## What it does now, in plain words

1. **"Default window"** closes, nothing saved and nothing asked, when the app itself moves him to another squadron (his
   midnight posting, a right lowered). Before, the editor stood over the new squadron with the old one's draft, and Save
   wrote it there (reproduced: 149's setting became 5 weeks, Sunday on).
2. **The OIL credit bar** keeps its amount, sign, date, reason and given-by when a man is added or taken off — by the mouse,
   the keys or a drag. The last picked man's own name pressed again, with two boxes, asks first, the card under the name;
   picked alone with nothing typed, it folds quietly.
3. **Enter on another OIL award or correction** asks as a click does, where an award was being edited (two boxes); before,
   the edited award was replaced with nothing asked.
4. **After Discard, a click that landed on a drawn icon** (the OIL tracker's ⚙, its Range calendar) does what it would have
   done; before, it threw and the settings never opened.
5. **A drag down the OIL tracker's names** with an award being edited no longer raises a card for the drag's own trailing
   click, and Discard no longer takes off the man the drag had just picked.
6. **The OIL tracker's own ✕, Escape and a tap outside** name each form that asks, as a door's card does: "OIL credits ·
   Cinch" for the bar alone, "OIL tracker · OIL credits · Cinch" for both; before, always "OIL tracker".
7. **The Leave War's "Selected days" (or Required panel) with two boxes typed** asks first when a bell line about the other
   war of his squadron, the Period picker or a clash line of the other war would switch the war; Keep editing leaves the
   panel and the war as they were (the bell line unread); Discard switches. One box: switched quietly, as before.
8. **The presets window opened by itself**: its "‹" asks as a ✕ does at two boxes of the add row; opened from an event, "‹"
   asks only for the add row and goes back to the event; "Done" stays quiet.
9. **A holiday sheet read in** stays when the Holidays year is turned (arrows or a finger); Cancel and Add still end it.
10. **Logout, Discard, then the Tracker's Stay**: every open form is gone, a one-box one too (it stayed before).
11. **A squadron pick his rights no longer allow** after the card's wait closes nothing (it closed every window before).
12. **Comments** that gave a builder's reading as his rule now say whose words they are.
13. **A fast double tap on Discard (or Keep editing)** is one press: the second tap no longer presses what arrives under the
    finger (it pressed 149's "Quals" in the ☰ menu). A key pressed in between ends this, so Keep editing, Escape, Keep editing
    at once still works.
14. **Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z (Cmd on a Mac)** do nothing while "Discard what you typed?" stands; before, Ctrl+Z emptied
    the boxes behind the card. After Keep editing the browser's undo works again.
15. **Escape on Admin → Squadrons' "+ New squadron"** closes it quietly at one box and asks at two, the card at the form's top
    right corner, as its siblings do; before, Escape did nothing.
16. **"Calendar…" pressed again** always moves the Calendar to the month asked for, forms kept — also for the very month it
    first opened on after its arrows moved it away (it stayed put).

## Changes, item by item (commits)

| Item | Commit | What changed | Its tests |
|---|---|---|---|
| 1 | `5dbaf1b69` | `ui/InputsPage.tsx` the editor remembers its squadron (`lookUnit`), closes during the draw when the page's squadron differs; Save refuses then (belt) | `msq-guard-discard-defwin.test.tsx` +3 (Opus's proof taken in) |
| 2 | `026c4eee4` | `leavewar/ui/OilTracker.tsx` CreditForm no longer keyed by the pick; the click-away asks for the last picked man's own name (`nameFold`); the name's keys press it as a click in that one case | `msq-guard-discard-oil.test.tsx` +10 (a real drag through `wireRowSelect`) |
| 3 | `4b3791942` | `OilTracker.tsx` `pressAsClick` — Enter on an award or a correction presses it as a click of no count | `msq-guard-discard-oil.test.tsx` +8 (Astra's proposed test among them) |
| 4 | `0c3a43856` | `leavewar/ui/sheetask.ts` `pressAgain` — one helper for the OIL tracker and `Sheet.tsx`'s grid listener | `msq-guard-discard-oil.test.tsx` +3 (Opus's proof taken in) |
| 5 | `c6343ebde` | `OilTracker.tsx` the click listener on the tracker's own window (capture), press and let-go still on the document | `msq-guard-discard-oil.test.tsx` +3 (the real drag) |
| 13 | `2ebb8960b`, `3ec91c82b` | `ui/AskCard.tsx` `eatAnswerTwin` (500 ms, 24 px, same pointer kind and button; a key ends it); `ui/DiscardCard.tsx` calls it on both answers | `e2e/msq-guard-discard.spec.ts` +3 at 402 × 874 touch; a WebKit script (below) |
| 14 | `c3736724e` | `ui/DiscardCard.tsx` while the card stands: Ctrl/Cmd + Z, Y, Shift+Z refused on the window; `beforeinput` historyUndo / historyRedo refused | `e2e/msq-guard-discard.spec.ts` +6 real keys |
| 6 | `d2e60d87a` | `ui/discard-names.ts` `sheetFormName`, the one name rule; `sheetask.ts askSheet` takes the window's count and names each part that asks; `state/guard.ts` `FormCount.sel`; `ui/guard.ts discardName` and the OIL click-away use it | `msq-guard-discard-oil.test.tsx` +9 (Opus's proof taken in) |
| 9 | `887c32142` | `ui/HolidaysPanel.tsx` a change of year no longer clears the sheet read in | `msq-guard-calendar-reasked.test.tsx` +5 |
| 7 | `0f1979fa2`, `23a57a1da` | `sheetask.ts` `askWarSwitch`; `leavewar/ui/Chrome.tsx` the Period picker and `goClash`; `leavewar/sync.ts openWarAt` | new `msq-guard-discard-warswitch.test.tsx` (12, through the real Leave War page; the drag pinned) |
| 10 | `fa83d0431` | `ui/logout.ts` after his Discard every open form closed by its own quiet closer | `msq-guard-logout.test.tsx` +2 (Astra's proposed test) |
| 8 | `69488a0b1` | `leavewar/ui/Sheet.tsx` `SheetX` takes a glyph; `leavewar/ui/EventSheet.tsx` "‹" | `msq-guard-discard-lw.test.tsx` +6; the roll-call re-pointed (23 head controls; the exception now the event's own "‹") |
| 11 | `84995185e` | `state/pick.ts closeThenPick` checks his right before the closing too | `state/msq-guard-pick-rights.test.tsx` +2 |
| 12 | `b834595f7` | comments only (below) | — |
| 15 | `c4bb33f8e` | `ui/SquadronsPanel.tsx` "+ New squadron" in the page's Escape row, its corner mark, the keys back on "+ New squadron" | `msq-guard-discard-rows.test.tsx` +4 |
| 16 | `654597133` | `ui/pops.ts` `DAYSWIN_ASK` counts each ask; `ui/DaysWindow.tsx useMonthAsked` moves at each | `msq-guard-calendar-reasked.test.tsx` +4 |
| 15, 16 | `f907a3e9f` | follow-up: the roll-call's R12 entry for the widened Escape call and R1's census for `DAYSWIN_ASK` (found by the round's last neighbour run; the per-item runs were before 15 and 16) | `msq-guard-rollcall.test.ts` |
| 8, 13 | `8d72b7f7f` | follow-up, the code check's two findings: "‹"'s handler out of the JSX (`askTypesBack`); `eatAnswerTwin`'s export kept with its reason. No behaviour change | `msq-guard-discard-lw.test.tsx`, the roll-call |
| — | this report's commit | this report; `docs/file-map.md` | — |

## Failing-first evidence

Logs in `D:/raptor-work/325/gfix2/` (`i<N>-red.txt`, `i<N>-green.txt`).
- **1** (`i1-red.txt`): 3 failed — "the new squadron's setting untouched by the old one's draft: expected '{"weeks":5,"toSunday":true}' to be '{"weeks":2,"toSunday":false}'"; the editor still drawn.
- **2** (`i2-red.txt`): 9 failed — the draft read `['1', '', '', 'false', …]` after a name by mouse, keys and a drag; "it asks: expected null"; the pin (picked alone) passed.
- **3** (`i3-red.txt`): 6 failed — "it asks: expected null"; 2 pins passed.
- **4** (`i45-red.txt`): "TypeError: t.click is not a function"; the Range picker never opened.
- **5** (`i5-red.txt`, the real drag on item 4's code): "the drag's own click asks nothing: expected <div role="alertdialog"> to be null".
- **6** (`i6-red.txt`): 6 failed — "'OIL tracker' to be 'OIL credits · Drifter'" and "to be 'OIL tracker · OIL credits · Drifter'" at the ✕, Escape and the surround.
- **7** (`i7-red.txt`): 8 failed — "it asks: expected null" at the bell line, the Period picker and the clash line; 4 pins passed (one box, a line of the war on screen, the drag).
- **8** (`i8-red.txt`): 3 failed — no card at "‹" (alone and from an event); the pins ("Done", one box) passed.
- **9** (`i9-red.txt`): 5 failed — the preview gone after ‹, › and the swipe.
- **10** (`i10-red.txt`): "closed before the Tracker's question: expected true to be false".
- **11** (`i11-red.txt`): "the Calendar not closed for a pick that never happened: expected null not to be null".
- **13** (`i1314-red.txt`, the browser at 402 × 874 touch, Chromium): "what lay under the finger for the second tap: A quals" — `{ page: 'quals', sqn: '149' }`. The host's WebKit reproduction stands as the WebKit red (2 of 2); after the fix the WebKit script `D:/raptor-work/325/gfix2/g08-webkit.mjs` (port 4391) gave Admin on 149 for one tap and both double taps (`i13-webkit-green.txt`, pictures `walks/g1-fix2/item13-webkit-fixed-*.png`).
- **14** (`i14-red.txt`, real keys): Ctrl+Z gave `['', '']`; Ctrl+Y and Ctrl+Shift+Z brought "QQ" back; Ctrl+Z with the keys in Initials gave `['Bandit', '']`. Meta+Z changes nothing on Windows either way (kept as a case for a Mac).
- **15** (`i15-red.txt`): 3 failed — "the card stands: expected null"; one box not closed.
- **16** (`i16-red.txt`): 4 failed — "'May 2026' / 'June 2026' to be 'July 2026'" through the Inputs settings, the SANS settings and a SANS day.

## Item 7's drag — NOT this round; the facts for his answer

Pinned as today in `msq-guard-discard-warswitch.test.tsx` ("OPEN QUESTION, pinned as today"): on the Leave War, "Selected days"
open over a man's two days with AM picked and remarks typed (two boxes); then a new drag across two other days. **Today: no
card; the panel is rebuilt for the new days; AM is no longer picked and the remarks are empty; the war is unchanged.** His
D642 says a new drag replaces what the panel acts on; whether that should ask first is his to decide. (Fable's F2 also read,
not run: a drag over the Required rows or an event line closes the panel the same silent way.)

## The coordinator's readings (put to him in the morning)

1. **Item 2 (b)** — the last picked man's own name pressed again on the OIL credit bar asks at two boxes, the card under the
   name, by analogy with an Admin row's own name (D3452 card 160 A). Marked so in `OilTracker.tsx` and its tests.
2. **Item 7** — the Period picker and a clash line of the other war ask, as a press that closes a sheet asks (D3364 121 A).
   (The bell line is his D3349's own words.)
3. **Item 8** — "‹" is the standalone presets window's ✕ (D3413 140 A).
4. **Item 15** — "+ New squadron" closes on Escape and asks at two boxes as its siblings do; no ruling names its Escape.

## The builder's readings (none is his rule)

1. **Item 1** — at the app's own move the editor closes with no note, as the Inputs and SANS settings windows do (D2263's note
   is not built yet).
2. **Item 2** — any other name pressed by the keys still picks or takes off at once, closing nothing (as before); only the last
   picked man's own name by the keys, with two boxes in the bar, is pressed as a click (which, like a click, also closes an
   award editor that is open).
3. **Item 3** — Enter on an entry is a click of no count, judged only by where it lands.
4. **Item 5** — a click in one of the app's pop-ups drawn on the page over the tracker no longer closes the editor or folds the
   bar (it is not the tracker's page); a click in the date calendar closes neither, as before.
5. **Item 6** — Keep editing at the window's own card goes to the named part's own place.
6. **Item 7** — Discard closes the war's windows as a door closes them; a bell line's war is read from the war loaded before
   its page door runs.
7. **Item 9** — the "Also added …" note after an Add still clears at a change of year; only the sheet read in is kept.
8. **Item 10** — only after his Discard; a Logout that asked nothing closes nothing before the Tracker's question, as before.
   The Leave War's windows close by their own close (a show-only one too).
9. **Item 11** — the refused pick stays silent, as the last step's check is (a note saying why is his call — Opus F6).
10. **Item 13** — 500 ms after the let-go, within 24 px, the same pointer kind and button; on "Discard what you typed?" only
    (every other question card is as it was); a key in between ends it.
11. **Item 14** — the keys are refused for the app's own key handlers too while the card stands, not only the browser's.
12. **Item 16** — every ask moves the month, the same date or not.

## Lesson for the walks (D1297 — a fault the walk had missed)

Items 13, 14, 15 and 16 were found by the full check's walkers, not by the unit tests. Two of them (13, 14) can only be seen
in a real browser with real touches and keys — jsdom runs neither a double tap's timing nor the browser's text undo. Filed
here for the coordinator to write into the order's §7.11 if he keeps it: **"A card a person answers: walk a double tap on each
answer, and the text-undo keys while it stands."** (Not written into the order by the builder — the order is not this
builder's file.)

## One failure not of this round

`e2e/msq-guard-discard.spec.ts` "G1-4 (e) on a desktop: Hex's row … Discard takes the step, the row closed" fails at its
last line: it expects the row's note "changed while it was open" after Discard at the top bar's Undo, and the app now shows
"Undid: Hex's sign-in name". G1-5's part (d) (`0513e4018`, merged in `4ae619cfe`, before this round) built his D3442 reading
10 — no second note after Discard at an Undo — and did not re-point this browser case; none of this round's sixteen changes
touches that note. **Not re-pointed here** (outside the brief) and **not run on the base build** (a check-out of the base code
into this working copy was refused by the permission system). Owed: re-point its last line to D3442 reading 10.

## Re-walk steps for the coordinator (each fixed item; phone = his iPhone 402 × 874, desktop = 1536 × 864)

1. *Desktop, master admin on 142*: Inputs → List → dates → "Default window", change Weeks ahead and the Sunday tick; make the
   app move him (his own posting to 149 for today, past midnight). Expected: on 149 the editor is closed, no card, 149's
   setting as it was. *Phone*: the same through the dates pop-up.
2. *Desktop*: Leave War → OIL tracker; pick a man, type amount, reason, given-by; click a second man's name, then Enter on a
   third, then drag down two more names. Expected: everything typed kept, the bar naming the men. Take everyone off but one,
   type a reason, click his own name: the card under the name; Keep editing keeps him picked; Discard folds the bar.
   *Phone*: the same by taps and a held drag.
3. *Desktop*: open an award, change reason and given-by; Tab to another award, Enter. Expected: the card at that award;
   Discard opens it once; the OIL figures unchanged.
4. *Desktop*: award editor at two boxes; click the middle of the ⚙ icon; Discard. Expected: the settings open, no error.
5. *Desktop*: award editor at two boxes; press and drag down three names. Expected: no card, the three picked, the editor as
   typed. *Phone*: a held drag.
6. *Desktop and phone*: bar alone at two boxes, press the tracker's ✕ (and Escape on the desktop, the dark surround on the
   desktop): the card reads "OIL credits · …". Both forms at two: "OIL tracker · OIL credits · …".
7. *Desktop*: Leave War, drag two days, AM and remarks typed; (a) the Period picker → the other period; (b) a bell line about
   leave in the other period; (c) a clash line of the other period if one shows. Expected: the card each time; Keep editing
   keeps panel and period (the bell line unread); Discard switches. *Phone*: (a) and (b). Then the open question: a new drag
   over other days — no card today, the remarks gone (show him).
8. *Desktop and phone*: Leave War → ⚙ → Events → Edit presets; type a name and a short form; press "‹": the card; "Done":
   closes quietly. From an event's own Edit presets: "‹" asks for the add row, Discard goes back to the event, its draft kept.
9. *Desktop*: Calendar → Holidays → read a sheet; press › and ‹. *Phone*: swipe the list. Expected: the sheet stays; Cancel
   and Add still end it.
10. *Desktop*: unsaved Tracker chart edits; "Add a person" with two boxes; "Add a holiday" with only its name; Logout →
    Discard → Stay. Expected: signed in on the Tracker, both forms gone.
11. *Desktop*: two master admins; A types two boxes of "Add a person", picks 149 — the card; B takes A's Plan of 149; A
    Discards. Expected: still 142, the Calendar (if open) still open, nothing said.
13. *Phone (his iPhone)*: Admin → Users, "Add a person" two boxes; ☰ → squadron list → 149 → the card; double tap Discard.
    Expected: on 149's Admin, not Quals. Then Keep editing, Escape on a desktop, Keep editing quickly: the card goes.
14. *Desktop*: the same card; Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z. Expected: the boxes unchanged, the card up. Keep editing, then
    Ctrl+Z in the box: the browser's undo works. *Phone with a keyboard*, if he has one: the same.
15. *Desktop*: Admin → Squadrons → "+ New squadron", number and first admin; Escape: the card at its top right corner;
    Discard closes it, no squadron made. One box: Escape closes it quietly. *Phone*: an external keyboard only (no Escape).
16. *Desktop and phone*: Inputs settings → "Calendar…" (on, say, July); the Calendar's ‹ twice; type a holiday's name and short
    form; press "Calendar…" again. Expected: July shown, the holiday form as typed, nothing asked.

## Checks, with real counts

All from `raptor-port`; logs in `D:/raptor-work/325/gfix2/`.

| Check | Result |
|---|---|
| Each item's new tests, alone | PASS (logs `i<N>-green.txt`) |
| The guard's unit files whole and the Leave War's by path filter, with the OIL, Calendar, Holidays and Inputs files, after both follow-ups (`final-neigh2.txt`) | PASS — 424 files, 7971 passed, 4 expected fail, 20 skipped, 9 to-do |
| Under the lock, after the follow-ups: `npm run build` | PASS (`final-build3.txt`) |
| The Leave War's tests by path filter, after item 7 (`i7-leavewar.txt`) | PASS — 354 files, 5605 passed, 4 expected fail, 20 skipped |
| The guard's unit files, after item 14 (`i14-neigh.txt`) | PASS — 53 files, 1850 passed, 9 to-do |
| Under the checks lock: `npm run build` | PASS (`final-build2.txt`) |
| Under the lock, port 4391 (free): `e2e/msq-guard-discard.spec.ts` and `…-rows.spec.ts` whole | 64 passed, 1 failed — the G1-4 (e) case above, not of this round |
| The WebKit script for item 13 at 402 × 874 | PASS — Admin on 149 for one tap and both double taps |
| `npm run lint:changed` | first run: 2 new findings (EventSheet's "‹" handler, AskCard's export), fixed in `8d72b7f7f`; again: no new finding |
| `npm run readings` | exit 0 — "Readings open: 23 (6 not asked)"; its five warnings are rows D2298–D2303, older than this round |
| `npm run docsize` | **FAIL — 6 problems, all "a comment this branch adds speaks of a reading … with no READING D<n>"** (below, "Stopped on: the docs guard"); its sizes only report (HANDOFF.md and OUTSTANDING.md over, deferred by D29, not this round's) |

## Stopped on: the docs guard refuses the readings as the brief asked them written

The brief asked for readings written in words, "the builder's reading" / "the coordinator's reading", not `READING D<n>`
tags. The docs guard's readings check (`scripts/readings.mjs`, run by `npm run docsize`) fails a comment this branch adds
that says **"builder's reading"** or **"his to decide"** without a `READING D<n>` tag in the same sentence — and a tag needs
the ruling's full row marked `READING, OPEN`, which is a rulings-file change this builder may not make. The six lines:

- `src/leavewar/ui/OilTracker.tsx` (item 12, the credit bar's fold on the let-go — "the builder's reading, not his words")
- `src/leavewar/ui/oiltracker.test.tsx` (item 12, the same)
- `src/ui/UsersPanel.tsx` (item 12, ~l.2890 — the keys after Keep editing, "desktop work")
- `src/ui/msq-guard-discard-oil.test.tsx` (its head, the same fold)
- `src/ui/msq-guard-discard-warswitch.test.tsx` twice (item 7's drag — "his to decide")

Not reworded to pass: each is a real reading of his words (or an open question to him), and rewording only to slip the
check would hide it. The coordinator's call: mark the rows (D2176 for the fold; D820 / D3413 142 A for the keys; D642 for
the drag) `READING, OPEN` and tag the sentences, or have them reworded. **A gap in the check, found on the way:** "the
coordinator's reading" is not one of its phrases, so the four coordinator's readings pass the guard unmarked — the same kind
of words, caught for one writer and not the other.
| The full unit suite | NOT RUN, as briefed |
