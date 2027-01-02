# "Save and move": the redesign, by a fresh Fable, 2 Jan 27 ([FAILED-FIX-TRIAL] 23)

Its order: `2027-01-02-save-and-move-fable.md` beside this. Its words whole, unchanged:

REDESIGN 735-23

Thinking level: high. Nothing of the app changed, nothing committed or pushed, no helper started. Added only `D:/raptor-work/735/copies/routes/raptor-port/src/zz-735-fable/rule.test.tsx` (50 cases, all green) and its printout `D:/raptor-work/735/copies/routes/raptor-port/src/zz-735-fable/print.txt`. Runs made: `zz-735-opus/save-and-move.test.tsx` once (4 failed, 2 passed, as the order says) and my own file. The astra files were read, not run.

## 1. The cause

"Save and move" never knows which event it saved: after the save it picks up whatever stands on the first day picked (`EventSheet.tsx` `apply`: `bandAt(after, landing.line, firstDay)`, else that day), taking it for the event the window was opened on. But by D4950 a save onto days that already hold the very same event writes nothing there or folds that event into one with his, so what stands there is wholly or partly an event nobody opened. The first fix looked for this in the window's boxes (`onlyDays`) instead of in what the save does, so every road through another box passed it.

## 2. The design

**The one rule.** "Save and move" goes through only where, on every day picked other than those of the event opened, the save puts a new event: the day was free, or the save changes the event on it. Where any such day would carry after the save the same event it carried before, the days are taken: nothing is saved, nothing moves, the window stays and says the existing words "Those days already carry an event on this line." (`DAYS_TAKEN`).

- "The event opened" is the bar opened, else the one day tapped. It is not the whole run of a repeated word (D4920's reading: a repeated word tapped on the grid is that day).
- "The same event" is judged as shown: name by `defKey`, kind as shown, letters as shown. Whether it stands on its own is deliberately left out: a bar can gain kind and letters from two different days it takes in, and would then pass as "another" event.
- It is read from the write itself (what stood before against what the save would leave), not from the planner's branches or the window's boxes, so it cannot part from Save.

**A second answer from the same dry run, for case 13.** Where Save would go through and change nothing at all, and no day is taken, "Move…" asks nothing and moves the event as it stands. After that, every "Save and move" that goes through has saved something, so Undo is always two presses, as he was told.

**Where it lives: `src/leavewar/state/store.ts`**

- `EventLanding` gains `taken: string[]` (the days picked that already carry this same event, none of them the event opened) and `idle: boolean` (a Save would go through and change nothing).
- `eventPlan`:
  1. Lift the body of `run`'s `updateCurrent` callback into a pure `const written = (per: Period): Period => ({ ...per, bands: …, days: … })`, same code reading `per`. `run` becomes `updateCurrent(w => ({ ...w, period: written(w.period) }))`. Then `const next = written(p)`.
  2. A helper beside it, `standsOn(per, line, iso): EventStored | null`: the bar over that day of that row (`bandAt`), else the day's word (`dayStored`), else null.
  3. `const looks = (s: EventStored) => [defKey(s.text), shownKind(s), shownShort(s)].join('\u0000')`, using the `shownKind` and `shownShort` already in `eventPlan`.
  4. `const openedOn = (iso: string) => (ownBand ? ownBand.from <= iso && iso <= ownBand.to : iso === e.date && ownDay(iso))`.
  5. `const taken = !text ? [] : range.filter(iso => { if (openedOn(iso)) return false; const a = standsOn(p, line, iso), b = standsOn(next, line, iso); return !!a && !!b && looks(a) === looks(b) })`. Note `line` is the landing row: on another Event row the days are free, so nothing is taken there.
  6. `idle`: the save changes nothing and no box is still to be put right. `const changes = next.bands.length !== p.bands.length || next.bands.some((b, i) => !sameBar(b, p.bands[i]!)) || next.days.some((d, i) => d !== p.days[i])`, where `sameBar` compares line, from, to, text, `kind ?? null` and `normShort(short)`. `writeDayEvent` already returns the day itself when nothing changes. Then `idle = !changes && !badShort(e.short) && !noShort`, with `noShort` the condition of today's 'noshort' refusal worked out once and read by both. Under `placeOnly` those two refusals are passed over, so they must count as "not idle". `eventsSig` is the reference for a test: `idle` must agree with it.
  7. Return `{ line, days, holidays, moves, inWay, taken, idle, run }`.
- `eventLanding` hands `taken` and `idle` through. `saveEvent` is unchanged.

**Where it lives: `src/leavewar/ui/EventSheet.tsx`**

- **The first fix is taken out whole:** the block `if (move && landing && firstDay && lastDay) { const onlyDays…; if (!landing.days.length || …) return setProblem(DAYS_TAKEN) }`, and the `eventNameAt` import. Everything it refused the new rule refuses (05a to 05d, B2, B3, E1, F1, G1 in the printout).
- `apply`: move its six pre-store checks ("Pick a preset, or type a name." down to "Pick the dates first.") into `const unready = (): string => …`, returning the sentence or `''`. `apply` starts `const why = unready(); if (why) return setProblem(why)`, then the one new line `if (move && landing?.taken.length) return setProblem(DAYS_TAKEN)`, then `saveEvent(draft)` and the rest as today.
- `const nothingToSave = !!landing && landing.idle && !landing.taken.length && !unready()`.
- The "Move…" button: `onClick={e => { if (changed && !nothingToSave) setMoveAt(e.currentTarget); else moveAsSaved() }}`. Idle with nothing taken means every day picked is the event opened, unchanged, so `moveAsSaved()` starts from the right place.

**Not touched:** plain Save and `saveEvent`; `Matrix.tsx` (`eventMoveSel`, `eventPickedStands`, `moveEvent`); `MoveCard`; `eventmovewords.ts`; the `repeats` rule; the ✕'s "Discard what you typed?" (D4992 still counts by boxes); the Events list; D4920's buttons and amber line. Nothing new is drawn.

**The reader's proposal, judged.** Right place (the planner), wrong set, twice:
- "Not the opened event's own" is the whole run of a repeated word in the planner, so another untouched day of that run passes it (05b, G1) and the first fix's second clause would have to stay.
- A count of `stays` and `takenIn` misses day words a bar takes in, which no branch records (case 4).

## 3. Every case

Each was pressed in the real window in my file. "Rule" is the design's answer, worked out from before and after a plain Save exactly as the planner is to do it. "Today" is what "Save and move" does now.

| Case | Rule | Today |
|---|---|---|
| 1. Off day 14, PH 16; PH pressed, 16th picked | refused (16 taken) | saved, the PH of the 16th moves |
| 2. Camp 14, Visit 16; named Visit, 16th | refused | saved, that Visit moves |
| 3. Camp 14, Camp XY 16; letters XY, 16th | refused | saved, that Camp moves |
| 4. Camp 14, Camp repeated 16–18; 16–18 one bar | refused (16, 17, 18) | saved, the bar moves |
| 5. Bar 15–17 or a Camp on 15; the 15th alone, the bar's very days, or its middle | refused | refused (stays) |
| 6. A free day, with or without another preset | saved, it waits | same |
| 7. Camp repeated 14–16, 14th opened, named Visit, 16th | saved, it waits (the save changes the 16th) | same |
| 8. Own bar longer, shorter, one day of it; a day given its neighbours' name; middle day's letters | saved, it waits | same |
| 9. Another event in the way: Event 2 row | saved, waits there | same |
| 10a. 14 made 14–17 over a bar 15–17 | refused (15–17 taken) | saved, the whole bar moves |
| 10b. 16–18 over a Camp on the 17th | refused (17) | saved, bar 16–18 moves |
| 11. Plain Save in 1 to 4 | untouched | goes through, no word |
| 12. Visit 14, bar Camp 16–17; named Camp, 16–17 | refused | nothing saved, the bar moves |
| 13. Camp (Off day by kind); preset "Off day", or "Repeat each day" over the 14th, or both | no card, it moves, one Undo | card, "Save and move", nothing saved, one Undo step |
| 14. Bar Camp 14–15, Visit 16–17 (bar or repeated); named Visit, 16–17 | refused, Camp stays on 14–15 | saved, Camp gone, the Visit moves |

Why each is right:
- 1–4, 12, 14: the day picked would carry after the save what it carried before. Nothing of his lands as an event of its own, so there is nothing of his to pick up.
- 14 answers "the save writes nothing of his is not the whole test". The test is not whether the save writes, but whether a day picked still carries the event that already stood there.
- 10: settled as refused. One rule with no "partly his" exception: "Save and move" never carries away anything that was already there. The other way is in section 6.
- 11: the cure does not need to touch it. It is D4950's "stays one event there".
- 14's plain Save: it is what D4950 means (one event there), and the missing word is D4920's amber line "Save takes this event off 14–15", ruled and not built. The cure is to build D4920, not a patch here.

Cases I added:

| Case | Rule | Today |
|---|---|---|
| A1. The same Camp on the 16th of the Event 2 row; 16th picked on row 1 | saved, it waits (row 1's 16th was free) | same |
| A2. Camp 16 and X 17 in the way; 16–18 one bar | saved on Event 2, waits there; Camp 16 untouched | same |
| B1. A PH that follows its preset on 14, an old PH on its own on 16 (D4971); 16th | another event: Event 2 row, waits there | same |
| B2, B3. Two that both stand on their own, or both follow the preset; 16th | refused | refused |
| C1. 16th picked, then "This day" again, named Visit | saved on the 14th, it waits | same |
| C2. Camp repeated 14–16, 15th opened, "This day", kind made Work | saved, that day waits | same |
| D1. Bar 14–18 opened at the 16th, made the 16th alone | saved, it waits | same |
| D2. Bar 14–16 opened at 15, Camp on 18; made 15–18 | refused (18) | saved, the bar with the 18th's Camp moves |
| E1. Camp 14, "camp" 16; 16th | refused | refused |
| E2. Camp 14, Camp 16; named CAMP, 16th | refused (capitals are the same event) | saved, the 16th moves |
| E3. Camp repeated 14–16; named CAMP, 16th | refused | saved, the 16th moves |
| F1. Two notes "Brief" (no kind), 14 and 16; 16th | refused | refused |
| F2. A note Camp 14, an Off day Camp 16; 16th | another event: Event 2 row, waits | same |
| F3. …and its kind made Off day too | refused | saved, the 16th moves |
| G1. Camp repeated 14–16, 14th opened; 16th, nothing else | refused | refused |
| G2. Camp repeated 14–16, 14th opened; 14–16 one bar | refused (15, 16) | saved, bar 14–16 moves |
| G3. …letters XY, 16th | saved, it waits (the save changes the 16th) | same |
| H1. Camp (Work by kind); preset SC (Work) pressed | no card | card, nothing saved |
| H2. A PH that follows its preset; "Other…" pressed | card, saved (its kind is now written on it), waits | same |
| H3. Bar 14–16, "One merged bar" pressed again | no card | no card |

G1 to G3 against 5 and 10 show the property to hold on to: whether the other Camp stands next door to the day opened (one run) or apart changes nothing.

## 4. How it could still fail

1. **`idle` drifts from Save.** If `written` and `run` part, or a refusal is added to `apply` and not to `unready()`, "Move…" skips the card and drops something Save would have saved or refused. Test: over every row, `idle` is true exactly where a plain Save closes the window and the events are unchanged. The two existing rows "letters that are none" (On grid "!") and a PH with "Other…" then "Note" must still bring the card and Save's own sentence.
2. **"As shown" judged by the presets of the moment.** "Edit presets" in the same window can make two events look alike or apart between opening and Save. The rule then refuses on the safe side. Test: PH 14 and "Holiday" 16; rename the preset so they meet; 16th picked.
3. **D4920, when built.** With "Fri 18" lit on a bar, "the event opened" becomes the lit part, and `openedOn` must follow or the rest of the bar is wrongly spared. Test for that job: bar 14–18, "Fri 18" lit, 16th picked.
4. **A step with no record change.** If a save ever goes through as "changed" yet records no Undo step, the two-press promise breaks again. Test: on every row where "Save and move" goes through, the timeline grows by exactly two.
5. **What the move picks up.** It is still read after the save (`bandAt` at the first day). With nothing taken it can only be the bar just written or the day just written, but a later change to the planner could break that. The invariant test (T1 below) would show it.
6. **A stale landing.** `apply` reads the landing of the last drawing. Any store change redraws the window, so they agree today. If that ever stops, call `eventLanding(draft)` afresh inside `apply`.
7. **Not run by me:** the whole app, Undo counts, a phone, and the other `eventwindow-move*` suites. Only my one file, in the window alone.

## 5. The tests to write first

Harness trap: a test outside `src/leavewar/` runs in the other project; the window-alone harness then needs `import '../leavewar/test-setup'` or every `saveEvent` is refused as outside the leave war.

- **T1, the invariant (whole app, `src/ui/eventwindow-move-walk.test.tsx`).** For each row: set up, open, press, "Move…", "Save and move", and if a move waits tap a free day. Then every event that stood on a day other than the event opened stands where it was. Rows: the four of `zz-735-opus`, 10a, 10b, 12, 14a, 14b, D2, E2, E3, F3, G2. Today: each prints the other event gone from its days (opus rows: `[null, null, null]` where `['PH', null, null]` and the like were expected).
- **T2, the refusal itself.** Same rows: window still open, red line "Those days already carry an event on this line.", steps unchanged, events unchanged, then "Discard and move" still takes the event opened. Today: the window closes and a move waits. (`zz-735-astra2` A1 and `zz-735-astra1` "range 01", both, are this for 12 and 14.)
- **T3, the planner (`src/leavewar/state/`).** `eventLanding(draft).taken` and `.idle` for the rows of my table. Today: both undefined.
- **T4, nothing to save (`src/leavewar/ui/eventwindow-move.test.tsx`).** 13a, 13b, 13c, H1: "Move…" brings no card, closes once, moves `{14, 14}`. Today: the card with three buttons. This flips two rows of the card's table, "a preset of the kind it had" and "one day, 'Repeat each day' over that day". They now expect the opposite, so they need his word first (D4503).
- **T5, two Undo presses (whole app).** `zz-735-astra2` A4.1 to A4.3 and `zz-735-astra1` "input 04". Today: one step where two are expected, and the second Undo takes Camp itself away.
- **T6, stays as it is.** Every row of the three existing tables, plus 6, 7, 8, 9, A1, A2, B1, C1, C2, D1, F2, G3, H2: saved, and what was saved waits. Today: pass.
- **T7, next door or apart.** The pairs 05b/G1 against B3, and G2 against 10a: the same answer. Today: G2 and 10a save and move.
- **T8, `idle` is exact.** As in 4.1. Today: passes, and guards the `unready()` move.

## 6. For him

Nothing new is drawn. Two things a person would see differently that he has not been asked.

**Question 1: the refusal, and how far it reaches (cases 1–4, 10, 12, 14).**
- A, recommended: "Save and move" is refused whenever a day picked, other than the event he opened, already holds that same event. Nothing is saved, the red line says the days are taken.
- B: as A, except where the days picked also take in the event he opened as one bar (the 14th made 14 to 17 over a Camp on 15 to 17). There it goes through, the two become one bar and the whole bar moves.
- What A costs him: where he really wants two of the same event joined and moved, he presses Save, opens the joined event and presses "Move…" (about three presses more), and the red line shows in more cases than today.
- What B costs him: an event he never opened can still leave its days through "Save and move", and with a public holiday people's leave and OIL follow it. It is also a second rule to build and test.
- For the builder if he picks B: `taken` is emptied where `e.scope === 'merge' && range.some(openedOn)`. 10a, G2 and D2 then go through; everything else is as A.

**Question 2: "Move…" where Save would change nothing (case 13: Camp is already an Off day and he presses the preset "Off day").**
- A, recommended: no question, the event is picked up at once, and one Undo takes the move back.
- B: as today. The card asks and offers "Save and move", which saves nothing, so Undo is one press and not the two he was told.
- What A costs him: the ✕ still asks "Discard what you typed?" in that same state, so the two buttons differ there. Two rows of an existing test flip, which needs his yes.

## Finds

FIND 1 | TODAY | an admin (hunter) ; the Leave War ; with an Off day on the 14th and a PH on the 16th of one Event row: tap the 14th's event, Edit, press the preset PH, "A range", tap the 16th twice, "Move…", "Save and move", tap the 22nd: the PH of the 16th, never opened, leaves its day (also cases 2–4, 10, 12, 14, D2, E2, E3, F3, G2; designed above, not built)
FIND 2 | TODAY | an admin (hunter) ; the Leave War ; Camp, an Off day by its Kind, on the 14th: tap it, Edit, press the preset "Off day", "Move…", "Save and move", tap the 21st, Undo twice: the second Undo takes back the making of Camp (designed above, not built) | D4993: breaks it
FIND 3 | TODAY | an admin (hunter) ; the Leave War ; a bar Camp on 14–15 and a bar Visit on 16–17 on one Event row: tap Camp's bar, Edit, type the name "Visit", tap the 16th then the 17th, Save: Camp leaves 14–15 and is one event with that Visit, and no line said it would | D4920: ruled, not built | D4950: means it so
HIS TO DECIDE: "Save and move" onto days that already hold the same event: refused always (recommended), or let through where the days picked take in the event he opened, the joined bar then moving whole.
HIS TO DECIDE: "Move…" where Save would change nothing: no question and it moves (recommended), or the card as today with one Undo press, not the two he was told.

END 735-23
