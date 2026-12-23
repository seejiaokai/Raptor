# [INTIME-BOX-HEIGHTS] — his words (22 Dec 26, to chat 521)

**The question, as chat 519 put it to him (Q2):** "Should a height typed in a wave's In-time line stay a height? This comes up when a scheduler types one there." Shown to him: `FL100-250` becomes `FL100-02:50`, `FL 240` becomes `FL 02:40`, `500 FT` becomes `05:00 FT`; "If no real time comes first in that line, the app also takes the height as that formation's in-time, which crew rest uses." Told: not tried on screen; the Traffic box is fine.
- "A. Yes, fix it. (Recommended: your ruling says a height is never a time.) It would be a job of its own, because crew rest reads these lines."
- "B. Leave it, as heights are hardly ever typed there."

**His answer:** *"For Q2 A is my answer. Fix it"*

# The callsign question (22 Dec 26, to chat 527)

**The question:** "is any formation ever called FT or FL?" Told: in a wave with a formation called FT, `VL 500 FT IN TIME 0900` shows 09:00 while crew rest and OIL use 05:00 for VL.
- "A: never (recommended if true). I remove the special case, and VL reads 09:00."
- "B: yes, sometimes. The special case stays, and so does the wrong 05:00 in a wave like that."

**He asked:** *"Q1 is it for in time only?"* Told: yes, only the typed In-time lines above a wave, whose reading also decides that line's in-time for crew rest, OIL and work hours; with A, `1200 FT IN TIME` in a wave with a formation FT would lose its time, the red note showing.

**His answer:** *"In time we usually never put altitudes inside. So they are only timings. FT or FL Maybe a formation callsign"*

**Taken as B:** the exception for a formation called FT or FL stays.

# Whether heights and frequencies are ever typed there (22 Dec 26, to chat 532)

**He asked first:** *"these examples are for in time?"* Told: yes, all typed in the In-time line above a wave (its picture sent), and most of them rare.

**The question:** "Is a radio frequency ever typed in your In-time lines: A (no, heights only) or B (yes, keep both)?" Told: protecting frequencies was the agents' own addition, not his ask.

**His answer:** *"actually no one would type frequencies and height there. Do u know why these 2 questions popped up in the first place? i rmb u asked me. is it on traffic?"*

**What the records say (chat 532):** yes, it began with Traffic. Chat 519's work on the "pending" and "new" counts asked him how altitudes are typed (D4314, "altitudes of the airspace or traffic"); reading the code for it, that chat saw the In-time box would turn "500 FT" into "05:00 FT", never seen on screen nor reported by anyone, and put it to him as Q2, recommending the fix. The frequencies were the agents' own reading in the design.

**Not yet a ruling:** he has not said to stop the job. Asked next: stop it, or carry on.

# The job stopped, and a time typed against IN TIME (22 Dec 26, to chat 532)

**The question:** "Shall I stop the In-time heights job and close it without putting it live?" Told: the live app stays as it is, so `500 FT` typed there would still become `05:00 FT`; the Traffic rule (D4314) stays; the faults met with ordinary lines stay in the backlog; and one more, that pasting `VL IN TIME` and `0900` from two table cells joins them into `VL IN TIME0900`, so the time is lost without a warning, "a small separate fix".

**His answer:** *"yeah stop the job. But yeah if VL IN TIME0900. it should still count 0900 timing"*

**He added at once:** *"or VL IN TIME09:00"*

**The rule from both:** D4317, which replaces D4315 and D4316.

# Two lines typed in one box (22 Dec 26, to chat 532, after the small fix was built)

**Told:** with the fix, `VL IN TIME 0900` and `RU IN TIME 1000` on two lines of one box (Shift+Enter) become one line, both in at 09:00. **He asked:** *"why no VL 0900 and RU 1000"*

**The question (Q2):** "Should two lines typed in one box become two In-time lines?" A (recommended): yes, on leaving the box it splits in two, VL in at 09:00 and RU at 10:00, only where each part has its own time, so `VL IN TIME` over `0900` stays one line, VL in at 09:00; B: no, one line, both in at 09:00.

**His answer:** *"A. i thought the last time we built to have the capability to understand 2 diifferent formation in time?"* Told: yes, built, as two separate In-time lines (D500, D1034), one time to a line (his D501, "1. yes", 2 Oct 26).

**Still open (Q1), asked just before:** should a time straight BEFORE the words count too, `0900IN TIME` and `09:00IN TIME` as 09:00? A (recommended) yes; B no. His "A" is taken as Q2's alone (the agent's reading).

# A time straight before the words (22 Dec 26, to chat 533)

**The question (Q1), as chat 532 last put it to him:** "Should a time typed straight before the words, such as `09:00IN TIME`, also count as 09:00: A (yes, recommended) or B (no)?" Told before: `0900IN TIME` gets the red note today, `09:00IN TIME` is lost with no note.

**His answer:** *"go, Q1 A"*

**The rules:** his Q2 "A" (two lines typed in one box) is D4318; his Q1 "A" (a time straight before the words) is D4319.

# A second line that is not an in-time (22 Dec 26, to chat 533)

**The question (Q3), its picture sent (Edit Schedule, `BRIEF 10:20` as a line of its own):** "Say you type `VL IN TIME 0900` and, under it in the same box, `BRIEF 1020`." A (recommended, and how it is built): `BRIEF 10:20` becomes its own In-time line; it names no formation, so any formation in that wave without its own line is in at 10:20, as the app already does when it is typed as a separate line. B: only a line that names a formation or says IN TIME stands alone; `BRIEF 1020` stays in VL's line and sets nobody's in-time. "Should a second line like `BRIEF 1020` become its own In-time line: A or B?"

**His answer:** *"A"* (D4353).

# Whether the time the app counts should show it (23 Dec 26, to chat 538)

**His words:** *"perhaps if the app registers the timing. Should It change colour?"* His idea, ruled the same night: D4400 (restated as D4421 once he approved the drawing). **Put to him (Q4), with a picture of today's lines (Edit Schedule, `VL IN TIME 09:00` plain, `10:40H: FIRST WAVE` bold):** A (recommended): the time that counts goes bold wherever it stands in the line, the look the app already gives a time that opens a line; B: a colour of its own; C: leave it. A drawing comes before any build (D1625).

**His answer:** *"q4 A"* (23 Dec 26, to chat 538): D4400. Told with A, in the same message: bold and slightly brighter, the look `10:40H` has now; it turns bold when the box is left, not while typing; of two times in one line only the one the app uses (`VL IN TIME 0900 BRIEF 1020`: 09:00); a time it cannot read (`VL IN TIME 2590`) stays plain and keeps its red note; only the look changes, not crew rest, OIL or what is saved; and a drawing on the real app, phone and desktop, comes before anything is built.
