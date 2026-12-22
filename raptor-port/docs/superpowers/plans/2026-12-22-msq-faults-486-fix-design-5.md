# Redesign 5: Save writes what the window shows

## Cause
The draft keeps parts the form is not drawing, and no rule says what such a part is worth. Picking a kind overwrites Title, half day and Availability with blanks that then look like his own change. The OIL lines, the OIL list's pick and the OIL question have the same fault: they speak for the saved input or its old people, not for what the press will write.

## Cure
Your promise needs one addition: a part not drawn is worth what is **saved**, never blank.

**1. A part its kind does not draw is the record's** (`InputWindow.tsx`; Title, "To", "Goes to", Availability).
- `draft` (the memo, l.348) puts back `base.current`'s value wherever `shows()` says no. Everything reads `draft`, so this is the one rule. `shows`, for these four, moves above it.
- The kind's `onChange` becomes `{...draft, type: t}`, plus All day for a new input. **Deleted:** its blanking of `half`, `sans` and `title`. The save already works out the half from the hours.
- `commitInputEdit` writes `sans` only for SANS Availability, as it already treats Title and "To".
- Follow step, his own Undo only: a part of the four that was his and is no longer drawn is named in the note and set to the record's, so Redo cannot return it (D4359, D4360). The note runs on `hadHis || lost.size`; `hadDates` still decides whether Dates are named. An Undo of the dates also bumps `calKey`.

**2. Dates never hide.** Where the calendar is not drawn, the window's title (`when`) reads the draft's dates; untouched, it reads as today. "To change its dates, delete it and add it again…" is left out while the draft's dates differ from the saved ones.

**3. Who it is for.** `picker` also holds where there is no person box (`!personBox`) and either Several people is on, or the people differ from the saved ones (for a new input, from the person it opened with). `heldMv` and `personBox` move above it. The people picker he used simply stays with him on the schedule. Admins and untouched pop-ups are unchanged.

**4. An OIL answer belongs to the people and answers it was asked over.**
- `OilOpen` gains `who`; a pick keeps it. `pickOn(pick, open)` gives nothing unless `samePeople`. `cutPicks` already runs after each draw, so the pick is dropped for good; `saveOilDay` checks again. A new order drops nothing.
- `holdSave` signs nothing when no answer was written (`<= 0`).
- `reviseOil` (the List) also remembers the answers. If people **or** answers changed, nothing is written: it asks again where the row still would, otherwise says the sentence below.
- The window does the same in its follow step: a changed answer closes the question over the form.

**5. OIL lines follow the draft.** New `oilAfter(rec, draft, people)` in `inputedit.tsx`, sharing `oilGate`'s image of the result and `voidedOil`. Half-typed hours use the saved ones. An unchanged window reads the record itself. "Not answered yet", the summary, "Answer…" and "Change…" all read this one result, so "Answer…" is not drawn where it would ask nothing.

## Each finding
| Finding | Verdict |
|---|---|
| zf F1 = z1-5; F2, F3, F4 | Part 1 |
| zf Q1 | Part 2 |
| z1-1 | Part 2. 24–27 is still saved: he picked it, and D2388 cuts the 23rd. Now he sees it |
| z1-2 = z2-F1 | Part 4 |
| z1-3 = z2-F3 | Part 4. Worth doing: the same check, simpler than dropping single days, and it covers "Change…" |
| zs F1 = z2-F4 | Part 3. Not zs's rule ("someone who isn't him"): it misses Hex's duty turned to himself |
| z2-F5 | Part 5 |
| zs F3 = zf Q2 | Part 4 |
| z1-4a, 4b | Refused now, below |
| z2-F2 | Refused: no press reaches it, as the question covers the bar and swallows Ctrl+Z. File for the database step; reuse "That row has changed — not added" |
| zs F2 | As built; an open reading on D4359 |
| z1-6, z2-F6 | Documents, below |

**4a, 4b: by the code, every press is drawn first** (read, not timed in a browser). The window listens through `useSyncExternalStore`, which React draws before the next browser task; nothing in `src` defers a draw. A double tap is two clicks. A drag's end, a held key, the bell and the midnight timer are each their own task. `offCaret` saves, then waits a task before the Undo. A landing runs inside its one restore. A restore that writes twice is one commit. Another tab's changes do not arrive.

**`restoresSince(mark)`, for the next job:** each step in order, its direction, and for every record it wrote, the value **before and after**. The window walks these over `base`; what still differs from the live record was not his, and gets the box. The undo-boxes design gives "changes" without both values, and its §2 lets this window take only the mark: change both. z1's two tests go there.

## Words, for the wording review
- New: "This input has changed since the question opened, so nothing was saved."
- "Your change to Title / “To” / “Goes to” was replaced." Existing words, now also said when the box went with its kind.
- The pop-up's title shows picked dates, in its present form.

Nothing new is drawn.

## Tests
I tried this cure in a throwaway copy, one file at a time. Every test under "In as they are" passes, and so do 39 existing test files. The full suite, the Leave War's tests and a browser were not run.

**In as they are:** zf's nine; z1 `restored type`, `SANS hidden end date`, `day list handed over` (2), `old Answer` (3); z2 `an unsaved Yes…`, `…Answer must leave…` (2), `the member still sees…`, `Answer either asks…`; zs 1a, 1b, 3.
**Changed:** zf's two later "B6" tests: assert the line and "Answer…" are absent.
**Not now:** z1 `two undos and redo`, `drag is not undo`; z2 `an add to a programme row…`; zs 2.
**New, passing in the copy** (not yet shown failing on today's code):
- Dates picked, then the schedule: title and save both say 22 Jul.
- A leave picked, then a duty: the saved title and the OIL line return, never a title he had typed.
- SANS changed to a duty: no Availability stored.
- "Goes to" picked, ALL AVAIL put in and taken out: it saves what it shows.
- Half-typed hours: the OIL line stands.
- An answer undone behind the window's question: the question goes.

**New, still to write:**
- A start tapped with no end, then the schedule.
- People reordered: the pick stays.
- A held name whose pick was dropped: not signed.
- A member turns Hex's duty to himself in the pop-up: the picker shows.
- The twin zf asks for, beside "also where the Undo puts its Type back".

**Existing tests that turn:** none among those run.

## How this could still go wrong
1. **A typed title is lost to a kind picked by mistake.** As today, by his own press. Guard: `inputtitle`'s "not a title a leave never had" stays green. At the database step somebody else's change of kind could do it too: file it there.
2. **Dates are saved where no calendar shows.** Guard: the title reads the same draft the save reads, tested with an end and without.
3. **A Yes is dropped, or a name signed without it.** Guard: people compared as a set; the row visibly unpicks and Save greys; `holdSave` refuses.

## For the builder
- The trial, to read, not to copy in: `patch2.mjs` and `redesign5-cases.test.tsx` in `C:/Users/User/AppData/Local/Temp/claude/s/941989785649/scratchpad/`.
- `draft` reads `base.current` while drawing. That is safe only while every change of `base` that matters also sets the draft: keep it so, or hold `base` as state.
- Correct the comments on `picker` ("The control drawn can always show whoever the Save would write"), the kind's `onChange` and `oilAnswered` ("off the SAVED row alone").
- Correct `ui-contracts.md` 7260, 12289 and 12530 (people he picked stay beside the restored ones), `file-map.md` 1001 and `feature-impact.md` 178 (`oilSignWords`), and `inputs.md` 134 ("not built").


---

# The host's decisions on Astra's check of redesign 5 (`reads/check5-astra.md`). These win over the design

**IN:**
- **C1 (its 1). An upchit has no hours of its own.** The Duration is not drawn for it, so hours typed under another kind may never be saved on it, nor make Save ask for a time he cannot enter: what is weighed, checked and saved is an all-day upchit. Red first: a saved timed Duty, hours changed, Upchit chosen, saved, reloaded; and the start cleared before the kind is changed. If today's code already does right, say so and keep the test as a guard. Look whether any OTHER kind hides the Duration, and treat it alike.
- **C2 (its 2). A part that stops being drawn is settled at that press,** whatever took it away (the kind, or the people: ALL AVAIL put in): it is the saved value from then on, also in the raw draft, and does not come back when the box comes back. One result, whether or not something else was typed in between. Test both orders; the trial's case accepted either result, yours names one.
- **C3 (its 3). Dates count as shown where the title shows them** (part 2), when the note decides what to name. Two Undos, the SANS case: the second names Dates.

**IN ONLY IF IT IS A LINE OR TWO in `oilAfter`; otherwise leave it and say so, the host files it:**
- **C4 (its 5).** An Other that a scheduler rejected, "Goes to" changed to Ground Programme: the "Not answered yet" line reads where the input WILL stand.

**OUT, and why:**
- **Its 4:** "Answer…" over a draft Save would refuse (ALL AVAIL over two days, a half-typed hour): the press or the Save says why, nothing wrong is saved, and a button that comes and goes as he types is worse. Part 5's "half-typed hours use the saved ones" stands.
- **Its 6:** a SANS range picked over 400 days long: [RUN-400-STOPS], filed.

**Timing ("every press is drawn first"):** accepted as read, for a person's presses. Write no code for it.
