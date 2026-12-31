# Fable's review of the event window's drawings (chat 699, 31 Dec 26)

On his call: "Fable can u review the mock up. I don't understand 2 tho". The page it read: version 1798693002-6476 of the artifact. Its report, word for word; what was taken and left is in the design look beside it (`2026-12-31-event-window-design-look.md`).

DESIGN REVIEW of the event window page (.page699). Read only; nothing changed, nothing run. I looked at all 13 pictures before reading the rulings, the maker's brief or the code. "Code" below means read in EventSheet.tsx, EventRows.tsx, Sheet.tsx, Matrix.tsx and store.ts, never pressed.

VERDICTS
1. Window at the side on a computer: YES, and yes to moving the window rather than the grid. Two changes: make it narrower, and settle what a click on the grid does while it is open.
2. A, not B. Better still, a third way on top of A: the buttons say what they cover.
3. Cyan mark: YES. But as drawn it is faint, and the yellow box on every picture hides that.
4. Kinds with the keyboard: YES. Put the five Kinds on one row so "This day" and "A range" stay in sight.

FINDINGS, most serious first
1. (Q2) "This day" has two jobs, and that is the root of the trouble. On a new event it means "one day long". On an event already five days long it means "which part am I changing". A fits what people expect: on an event saved with "Repeat each day" it already changes one day and leaves the rest (code). B's mistake loses four days; A's mistake loses nothing. Under B a merged Off day or public holiday would also stop being one on the other four days, which touches OIL on published days (my reading of the code, not checked further).
   Third way, recommended: on an event that already covers several days the two buttons read "Only Fri 18 Dec" and "All 5 days", and Delete reads "Delete 18 Dec" or "Delete all 5 days". Nothing to read above Save. Cost: more states to draw and test. It changes D4752's "the other days still go" (as A does) and turns its warning line into button words. I found no ruling fixing the words "This day" / "A range", but am not certain there is none.
2. (Q2) The amber line in A's own picture is a standing warning. "Delete removes the whole event, 14–18 Dec." would show every time any several-day event is opened, when Delete is doing exactly what the calendar shows picked. A warning always on stops being read. Button words cure it.
3. (Q2) A has three gaps the page does not say:
   a. "This day", nothing changed, "Save". It should leave the bar whole, not cut it into two Exercise pieces.
   b. A middle day. Tap 16 Dec, "Edit", "This day", type Recovery, "Save". Exercise is now two separate events, 14–15 and 17–18. A later rename, "Move…" or Delete acts on one piece only. He should be told.
   c. No day tapped. ⚙ Settings, Events list, tap Exercise 14–18, "This day", "Save". Today the event shrinks to 14 Dec and four days go (code). D4752 says "the day tapped", and here there is none. Either "This day" is not offered there, or the button names its date.
4. (Q1) Days in sight invite a click. Steps: click an empty Event 1 day, press "No Leave", then click the next day on the Event row to add it. Today a click beside the window closes it, or asks first if something was changed; the day is not picked (code: the event window still blocks the grid). The page says only "works as it does today". His D641 wish (the page behind still works) is parked for this window in [LW-WINDOWS-NONBLOCKING], waiting on his choice. It belongs with this design.
5. (Q1) Room. The window is 547 wide; the calendar uses about 340 and the strip beside it is empty. It hides about 22 of the 52 days in view, so about 4 opens in 10 would land at the left. At the phone's width (about 400, where everything already fits) it hides about 16 and flips less. No ruling found on its width; unsure.
6. (Q1) Hand travel. From the tapped day to the presets is about 400 to 600 at the right, and 600 to 870 at the left (measured on the pictures). Today's middle window is not tied to the tap either, so this is a little worse, not much. Typing needs no travel. Two fixed places beat a window that follows the days. Days added later going behind it is acceptable; it must not jump.
7. (Q4) Leaving the keyboard is not drawn. Steps: tap Fri 18 Dec, tap Name (window rises, Kinds up), change your mind, tap "PH". The keys close, the Kinds go, and the window drops back to the foot, so the button just pressed moves about half a screen. D4751 says a pressed button never moves. The job's own notes park this for a real iPhone; the page is silent.
8. (Q4) With the keys up, "This day" and "A range" are cut through the middle under Save. The Kinds wrap because "Note" misses the first row by about 9 points on a 402-wide iPhone. Slightly tighter chips put all five on one row.
9. (Q3) The mark is a dark teal square on an Event row that is itself tinted after a tap (the job's notes admit the tint hides the fill). He cannot judge it through a yellow box. Show one picture with no box, and draw the mark as bright as the calendar's picked date.
10. (Q3) The mark invites a tap on another day to move it. On a phone that tap closes the window, or asks, and a second tap opens the day (D1985, his to keep). With the keys up the window covers the marked day entirely. The page says neither.

FALSE, OR NOT IN ITS PICTURE
- B's picture shows the Name "Exercise"; the story says he typed "Recovery".
- A has no picture of the window with "This day" lit before Save. Its second picture shows "A range" with all five days, a different state. The new words are not drawn where the question is.
- B has no after-Save picture; A has no before.
- "On a computer the window opens ready to type, as today" is true only for a click on one empty day. A drag over several days, or an existing merged event, opens with no box active (code). The pictures in 1 show a range with the Name box edged cyan; I cannot tell if that is the active box.
- "Delete with 'This day' lit takes 18 Dec alone" has no picture.
- "It changes what you told us on 31 December": that is today. Say "this morning".
- True, checked in code: today Recovery lands on 14 Dec, because a merged bar is one cell that reports its first day; and today the Kinds appear at the first letter.

WHY 2 IS HARD
- The heading sounds like it answers itself: of course "This day" changes this day.
- "Merged event" is our word, not his.
- One sentence holds five presses.
- The Today picture adds a second fault (wrong day) that is not the decision.
- Delete is a second decision inside A.
- A's extra paragraph adds two more cases.
- "Still go" can mean "disappear" or "go ahead".
- The three pictures show three different moments.

QUESTION 2, REWRITTEN
2. Changing one day of a longer event: do the other days stay?
Example: Exercise is on the Event row as one bar, Mon 14 to Fri 18 Dec. Friday is really a recovery day. An admin taps Fri 18 Dec on the bar, then "Edit", then "This day", types "Recovery" and presses "Save".
Today: Exercise disappears from all five days, and Recovery lands on Mon 14 Dec, the wrong day. The wrong day gets fixed either way (you agreed this morning). The one thing to decide is Monday to Thursday.
A. They stay (recommended). Exercise stays on 14 to 17 Dec; Recovery is on 18 Dec.
B. They go, with a warning first. Recovery is on 18 Dec, and 14 to 17 Dec are empty. An amber line above "Save" says so before he presses.
I recommend A. "This day" then touches only that day, as it already does on an event saved with "Repeat each day". It changes your answer of this morning and is the bigger build. "Delete" follows your answer: with "This day" lit, A deletes Fri 18 Dec only; B deletes all five days.
Pictures:
- Above the boxes, one of the window as he leaves it: "This day" lit, "Recovery" typed.
- Then the same crop of the Event row three times: Today, in A's box, in B's box.
- In B's box, also the amber line, with "Recovery" in the Name box.
- Move the "A range" picture to "How I read the rest".

NOT LOOKED AT
The running app, a real iPhone, an iPad, a narrower browser window, Undo after a split, and the bid windows. I did not read the Astra review whole or the plan. All measurements are from the pictures.

FIND 1 | TODAY | an admin ; Leave War, Grid ; tap the last day of an event saved as "One merged bar" over several days, "Edit", "This day", type a name, "Save" (it lands on the first day and the other days go) | D4752: ruled, not built
FIND 2 | TODAY | an admin ; Leave War, ⚙ Settings, Events list ; tap an event saved as "One merged bar" over several days, "This day", "Save" (it shrinks to its first day; no day was tapped, and D4752 does not say which day is meant)
FIND 3 | NOT THE APP | the page .page699/index.html: B's picture shows "Exercise" not "Recovery"; A has no picture with "This day" lit; "opens ready to type, as today" holds only for a one-day click; no picture of a preset pressed with the keys up
HIS TO DECIDE: on a computer, should the event window stay open while he clicks the grid, a click on another Event-row day re-picking the day (D641's wish, [LW-WINDOWS-NONBLOCKING])?
HIS TO DECIDE: on an event several days long, should the buttons read "Only Fri 18 Dec" / "All 5 days" and Delete name what it deletes, in place of the amber line?
