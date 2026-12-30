# The Holidays form's status row: two designs, blind to each other (chat 623, 28 Dec 26)

For [HOLIDAY-WARNING-WORDS], pull request 1092. By his D4597: the same fault (the green line hidden behind a refusal that is true no more) came back after a Fable's redesign. Not built.

**To build: the Opus's (RD4-O).** Both came to one rule by themselves: remember only what the last press came to, ask the writer everything else afresh. RD4-O is exact to the line, keeps one remembered word instead of a state of six kinds, and was tried on a copy: its eight cases pass (six fail today), the form's 11, the event window's 45 and 58 of the panel's 59, the last one changing for the reason it gives. From Astra's (RD4-A) take one thing to weigh: a Create refused is said inside the amber box.
To check before building: the blank row on an Off day and the space the amber box leaves are new to see, so they are shown to him with their pictures.

## RD4-O, a fresh Opus

RD4-O

**Cause.** The form remembers a verdict or sentence from his last press, and every control wipes it, even one that changed nothing. It never asks whether the writer still gives that verdict, so an untrue refusal can outrank the green line.

**Rule.** The form remembers only the reason it was last given, and says it while the writer still gives that reason for what the form holds; otherwise it names the days.

**Design**

`store.ts`, `holidayPlan`: with `replacing`, do the "gone" check before the name and On grid checks. Delete and Save then get the same answer.

`HolidayForm`:
- Remove `err`, `pressed`, `asked`, `edit`, and `createWhy` here (the list keeps it).
- Add `const [told, setTold] = useState<HolidayFail | ''>('')`.
- `now = ans.ok ? '' : ans.reason`; `waiting = told === 'noperiod' && now === told`; `why = told && now === told && !ans.ok ? ans.message : ''`.
- `put(to)` merges `to` into `{kind,name,short,range}`. If the JSON is the same, return. Otherwise set all four, `setTold('')`, `setSaved('')`, `setTouched(true)`. All four controls use it; On grid also calls `setShortTouched(true)` first.
- `save` refused: `setSaved(''); setTold(r.reason)`. Success: `setTold('')`.
- `remove` refused: `setTold(r.reason)`.
- Wait effect `[told, now]`: return unless `told === 'noperiod' && now !== 'noperiod'`; then `now ? setTold(now) : save(false)`.
- `createYear` only calls `createOilPeriodFor`.
- Status row: same order; the blank `<p className="hol-saved kept" />` is unconditional.
- Wrap the second red line and amber box in `<div className="hol-room" ref={room}>` (`display:flow-root`). A layout effect on every paint sets its `minHeight` to its `offsetHeight`, so it never shrinks.

**Table** ("days" = green line if any day is due, else blank)

| | Eligible | Not yet | Never |
|---|---|---|---|
| Nothing pressed | days | days | blank |
| Refused, still true | why | why | why |
| Refused, no longer true | days | days | blank |
| Kept | saves, closes | days, red line, amber box | why; wait over |
| Kept, then impossible | days; never saves itself | days, no box | why |
| Saved, going on | "Saved" (nothing picked) | – | – |
| Delete refused | "no longer there" while gone, then days | same | same, then blank |
| Create refused | – | box stands | – |

Create cannot be refused by pressing: its button shows only while no period touches that year.

**Tests**
1. 4 Jan 2028, Save, lit kind, same day again: still kept. Create year: saved once.
2. Lit kind on an untouched form: not counted as typed.
3. Kept, name typed then cleared, Create year: not saved.
4. Case c: green, no box. Then a covering period: not saved. Separately, Save again: kept, then saved.
5. Case b: after Undo, green; Save goes through.
6. Case b with "#" in On grid: Delete says "no longer there".
7. Kept, another day tapped: `hol-room` keeps its height (stub `offsetHeight`).
8. Phone walk: a date's place before and after 7.

**Trialled on a copy, now removed.** Tests 1–7 (8 cases): 6 fail today, all pass with the design. `holidaystatus` 11/11, `eventsheet-outofdate` 45/45, `holidayspanel` 58/59. I imitated the `store.ts` change inside the form. Not run: `holidays.test.ts`, the `msq-guard` tests, any browser.

**Existing test that changes.** One assertion in `holidayspanel.test.tsx`: "an Off day has none" becomes "has it too". Switching kind moved the dates (D2030; the 2 Sep 26 rule). Update the Holidays paragraph in `ui-contracts.md`.

**What he would newly see.** Two or three blank lines on an Off day, and a blank space where the amber box stood after he changes a kept holiday. No new words.

**Risk left.** A sentence longer than three phone lines (many published days, a long period name) still moves the dates. After case c's Undo he must press Save again.

FIND 1 | TODAY | an admin ; Calendar → Holidays ; + Add, 4 Jan 2028, Save, tap the lit "Public holiday", "Create it" on the list: never saved (brief's a, reproduced)
FIND 2 | TODAY | an admin ; Leave War with Calendar → Holidays open ; Off day on published Wed 15 Jul opened, Public holiday, its event deleted on the grid, Delete, Undo: refusal stays, green line hidden (brief's b, reproduced)
FIND 3 | TODAY | an admin ; Calendar → Holidays ; + Add, 3–7 Jan 2028 (published), Save, make a period of 5 Jan alone, Undo: days not named (brief's c, reproduced)
FIND 4 | TODAY | an admin on a phone ; Calendar → Holidays ; + Add, 4 Jan 2028, Save (kept), tap another date: the amber box goes, so the dates should move under the finger (movement read from the stylesheet, not measured) | D2030: breaks it
FIND 5 | TODAY | an admin ; Calendar → Holidays ; + Add, 30 Dec 2028 then 2 Jan 2029, Save (kept), "Create the 2028 leave period": the offered button itself makes the holiday impossible ("Those dates run past 31 Dec 28…") and ends the wait. Pressed in a test; outside this design

## RD4-A, a fresh Astra

RD4-A · 623

**Cause.** The form confuses a press with a change, so an unchanged choice cancels a promise. It also mixes remembered refusal sentences, the writer’s current answer and a second check that ignores what was typed.

**Rule.** Remember what the person asked for, ask the writer what is possible now, and let only an outstanding promise authorise an automatic Save.

#### Design

- Replace `err`, `asked`, `saved` and `pressed` with one state — idle, Save refused, Delete refused, kept, kept with Create refused, or saved with its receipt.
- `draft()` feeds **one** `holidayCheck(draft,line)` on every redraw. Remove the dates-only check. Classify the answer as ready, uncovered or blocked. Only ready and uncovered qualify for `holidayOutOfDate`, and only for Public holiday.
- `edit()` compares the proposed values first, including both date endpoints and the displayed capitalised short form. Equal means return before touching anything. A real edit cancels a promise or receipt. An outstanding refusal survives while its cause remains.
- `save()` alone starts a wait on `noperiod`. On coverage, consume that wait once before calling the writer. On any hard refusal retire it permanently. Undo never reinstates it. Closing drops it.
- Extract the existing `holidayRemove` checks into a shared, non-writing check. Recheck Delete independently of unsaved typing. Recheck Create with `createOilPeriodProblem`. Retire resolved refusals immediately.
- Give the status row permanent room, two lines, three on phones, scrolling longer messages. Put the missing-period explanation and any Create refusal inside the existing amber box. Retain its measured space after dismissal until the next submission, so picking another date cannot shift the calendar.

#### What shows

G means qualifying green days, otherwise blank. R and D mean current Save and Delete refusals. W means the amber promise and remedy. C means the current Create refusal.

| Last outcome | Ready | Uncovered | Blocked |
|---|---|---|---|
| Nothing | G | G | — |
| Save refused | G | G | R |
| Kept | G → save once | G + W | R |
| Kept then impossible | G | G | R |
| Saved, continuing | G | G | Receipt until edited |
| Delete refused | G | G | D while true |
| Create refused | G → save once | G + W + C while true | R |

A receipt starts with no dates picked. A fresh selection removes it.

#### Tests

1. Save 4 January, retap kind or date, create period. Exactly one holiday.
2. Change Off to PH, delete behind, Delete, Undo. Green returns before Save.
3. Save 3–7 January, create 5 January, Undo. Green returns without amber. Cover all five. Nothing saves.
4. Refuse Create, correct coverage. Promise survives until fulfilled or blocked.
5. Enter `#`, Save, change dates, correct `#`. Refusal persists until corrected.
6. Save and add another, retap kind. Receipt stays.

Change the existing Holidays `#` expectations to require a genuinely saveable draft, and the Off-day spacing expectation to reserve room. Leave the Event sheet unchanged. These are visible changes.

**Checks:** Ten temporary trials, seven failures reproduced and three controls passed. Removed all trials.

**Not checked:** Phone positioning, Create refusal and the proposed implementation. Extra empty space after cancellation is the remaining design cost.

**Rulings:** None recorded.

## The event window's keyboard fault, a fresh Fable (D4340), 28 Dec 26 — built

**Two faults in one.** (a) A stale place: Save's kept place was last read at a drawing, a scroll or a press, and the keys shorten the window by style alone. (b) The wrong thing held: even from a fresh place a letter must not hold Save, as the Kind row it brings would push the box being typed in up by its own height.
**The cure:** a letter typed scrolls nothing; the place is only read again. Every press still reads the place and holds Save. The event window alone (`across`); the two bid windows are untouched. `src/leavewar/ui/keepbelow.ts`, tests `src/leavewar/ui/eventsheet-keys.test.tsx`. The last reader's own cure had a hole: letters typed in Edit presets, then Done, left Save not put back.
**What it saw in WebKit (402 × 760, the keys a stand-in):** with a real key the browser undid the jump before a frame was drawn; a name put in with no key (as a paste is) went 424 px above the window and stayed; at a plain date tap the first letter lifted the Name box 12 px. All three still now. Pictures and script: `D:/raptor-work/633/fable-keys/`.
**Left, known:** e. (swiped to the very top, a date that takes the green line away lifts the dates by up to 38 px): the only cure is a kept gap, which D4185 forbids. After a name typed under "Other…" with the calendar up, Save ends about 100 px under the foot until a swipe, as before; to be shown to him, leaving it recommended.
**Not a finding today, read and not tried:** the bid windows' part has no reading at the press; the press listener for all three would cure it.
**Only his iPhone can show:** whether Safari undoes the jump for its own keyboard, paste, dictation and the suggestion bar, whether a press drops the keys first, the real heights.
