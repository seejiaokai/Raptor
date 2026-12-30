Cleared: V-31bd5fb8 by helper a6cc522a6fcfdb83c, 173 lines of its files written before
Build: claude/holiday-warning-623
# The holiday warning: his answers of 28 Dec 26 built, the last small round of pull request 1092

Chat 639, 28 Dec 26. [HOLIDAY-WARNING-WORDS] with [LW-PH-EVENT-WARNS]. Branch `claude/holiday-warning-623`, pull request 1092. Nothing here is built yet. The earlier plan, `2026-12-28-holiday-warning-plan.md`, says what the branch already does and stays in force where this one does not change it. Risk: medium. No line of it moves anyone's OIL (earned leave, never pay), writes to a published day or changes what a holiday saves. It goes live only on his own "merge live", after his look.

## 1. What he answered
"All as recommended" (28 Dec 26, 21:08), to the page https://claude.ai/artifact/9DAL3JmtqDMgrsWyzR3hkA, version 3, and to one question asked in the chat beside it. Recorded as D4740 to D4743.
- **Q3 D (D4740):** one sentence true for every day, in both windows.
- **Q4 A, See 3, and "Saved" (D4741):** the Holidays form's messages stand just above its buttons, always in sight; the new refusal's sentence; "Saved: …" goes once that holiday is gone.
- **See 1, Q2 C (D4742):** the event window's line stays where it is; once it has shown, its space stays.
- **Q1 C (D4743):** Save held at the event window's foot: NOT in this round. A job of its own, drawn for him first, [EVENT-WINDOW-SAVE-FOOT].

## 2. The words (D4740)
- One day: "Thu 16 Jul is already published. Publish it again so the crew earn OIL." Several: "Wed 15 Jul and Thu 16 Jul are already published. Publish them again so the crews earn OIL." In `ui/oilday.ts`, the one place both windows read.
- Which days are named does not change: the window's own squadron's days that went out as a working day or as an Off day (D2195). Never a weekend, a day already a holiday, or a day that went out as a holiday; nothing while what is being saved is an Off day (D21); no day Save would refuse or skip.

## 3. The Holidays form's messages (D4741)
**What he sees,** as drawn (`raptor-port/docs/mock/2026-12-28-holiday-foot/`, the drawing of record):
- The green line, a refusal, the amber box of a holiday kept waiting and "Saved: …" stand just above the buttons and stay in sight wherever the form is swiped. What is said, and in which order, does not change.
- Neither the dates nor Save move when a message comes, changes or goes. The window keeps its size. A message covers the lowest dates; a swipe up brings them all out.
- With nothing said there is no box, no line and nothing over a date: on a short screen the buttons stand on the dates as they do today; on a taller phone and a computer an empty space of 52 px stands above the buttons.

**How.** The message and the buttons are one foot that sticks to the bottom of the window (`.hol-foot`). Above it, in the form, stands an empty space that gives up exactly the height the message takes, so nothing above ever moves. The space is 52 px. A taller message makes it as tall as that message, for as long as the form is open: that is what lets the last dates be swiped out from under it, and it never shrinks, so a message going cannot pull the dates down under the finger. What it takes beyond 52 px is not counted in the window's own height (the same figure off the form's bottom margin), so the window does not grow. This takes the place of the drawing's way, which froze the window's height as it opened: nothing is frozen, so a phone turned on its side and back, or the keys coming up, needs no case of its own. It must look the same as the drawing, and is laid beside it.
- **With the keys up** the box he types in rises clear of the foot as it stands, the message included: `ui/kbscroll.ts` measures a foot that sticks to the bottom of the form (D1048, D1412). A letter typed moves nothing.
- **All three together** (a waiting holiday on a published day: the green line, the red line, the amber box) is taller than anything drawn. Measured at 402 x 700 before the walk: the message, its button and Save whole and in sight, the Kind and Name boxes reachable by a swipe. If they are not, it goes back to him as a drawing; it is not squeezed.
- It differs from D706 and D997 (a window as tall as what is in it) in this one moment, told to him on the page.

**"Saved: …"** The form remembers the holiday it last saved, and says so only while that holiday is there as it was saved: same dates, same kind, same name. Undone, deleted or changed elsewhere, the words go; put back by Redo while nothing else has been touched, they come back. Any change in the form still takes them down for good.

**The new refusal.** "The leave period “Exercise” starts on 5 Jan 28, inside those dates. Add 3–4 Jan and 5–7 Jan as two holidays." In `leavewar/state/store.ts`, so an imported sheet's row says it too.
- The parts are the dates cut at every leave period's start and after every leave period's end, so each part can be a holiday of its own. A part of one day reads "4 Jan"; one across two months, "30 Jan–2 Feb".
- More than two parts (two periods inside, or one that also ends inside), a rare case: the sentence he has already seen on the page as built stays as it is, true for any number of parts: "Those dates run into 5 Jan 28, the start of the leave period “Exercise” — add each part as its own holiday."
- Its older twin ("Those dates run past …") stays as it is: filed as [EVENT-WINDOW-LEADS] (15).

## 4. The event window's space (D4742)
Before the green line has shown there is no gap. Once it has, its row stays as tall as it has been until the window closes, whatever is pressed, above the calendar or above Save alike, the line standing at the row's foot. So a date tapped that takes the line away no longer lifts the dates, even with the window swiped to its very top. The two bid windows are untouched (D4185).

## 5. Tests: each new case seen to fail first
- `holidaystatus`: the message and the buttons are one foot, and nothing else is in it; no box when nothing is said; the space gives up what the message takes, grows with a taller one and never shrinks; "Saved" goes at an Undo, a delete on the grid and a change there, and comes back at a Redo; the sentences of section 3, two parts and more.
- `holidays`: the sentence's parts: one day, across a month, across a year's end, and the older sentence for two periods inside and for a period that also ends inside.
- `eventsheet-outofdate`: no gap before the line has shown; its row stays after it goes, in both places, and is gone in a window opened afresh.
- `holidays-by-place`, `holidayspanel`: the new words, a day that went out as an Off day among them.
- A browser test at 402 x 700 and on a desktop: every message in sight, and the dates and Save on the same pixel before and after it.
- **Turned answers, told to him in the report (D4503):** the words (his D4740 for his D4215); the room of two lines, three on a phone, under the Holidays form's calendar (now the 52 px space, D4741); the event window keeping no room when silent (now only before the line has shown, D4742); "Those dates run into …" where the dates make two parts (See 3, D4741).

## 6. The order (D4692: marks in new places, so the walk comes first)
1. The pull request back to a draft; built, each test red first; the tests of what changed, the build, the new code check.
2. The pictures beside the drawing, at 402 x 700, 402 x 874 and 1536 x 864, in both of the browsers' engines.
3. `main` brought in, the pull request made ready, its full run started.
4. A short walk of this round by two fresh Opus that built none of it, on both windows, phone (402 x 700 among the sizes) and desktop; the first alone signs off, the second makes bad data, presses the last button after a switch of squadron, and reads what was saved after a reload (D4365, D4342). Scenarios by a fresh Astra and a fresh Opus, blind to each other (D4345). The seven finds of the last walk are pressed again.
5. What the walk finds, fixed red first, and what those fixes touched walked again; then one fresh Astra and one fresh Opus read the change since `d6ec08fad0`, blind to each other and to the walk (D4341). Whatever their finds cause to be fixed is read again and walked again (D4692), before step 6.
6. GitHub's full run green; his look, with the preview link and pictures; his "merge live".
- **If a message of the Holidays form is out of sight, or the dates move, again:** the row has had its redesign, so the work stops and he is told (D4597).

Files it changes: raptor-port/src/ui/HolidaysPanel.tsx, raptor-port/src/ui/oilday.ts, raptor-port/src/ui/scheduler/23-days.css, raptor-port/src/leavewar/ui/EventSheet.tsx, raptor-port/src/leavewar/ui/eventsheet.css, raptor-port/src/leavewar/state/store.ts, raptor-port/src/leavewar/sync.ts, raptor-port/src/leavewar/holidays-by-place.test.ts, raptor-port/src/leavewar/holidays.test.ts, raptor-port/src/leavewar/ui/eventsheet-outofdate.test.tsx, raptor-port/src/ui/holidayspanel.test.tsx, raptor-port/src/ui/holidaystatus.test.tsx, raptor-port/e2e/leavewar.spec.ts
