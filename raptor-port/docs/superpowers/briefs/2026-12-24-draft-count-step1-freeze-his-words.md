# [DRAFT-COUNT-HANDOVER] step 1: his "finish and freeze" (24 Dec 26, to chat 573)

**He asked:** *"Are we over engineering the in time? Will it be so big that it slows the app with a lot of code"*

**Told:** it will not slow the app (about 400 lines of code, about 5 KB of the download beside about 730 KB for the app's four biggest files; a busy
day counted in about 2 thousandths of a second on his PC, a phone slower). But too much work is going into rare cases: a wave usually has only a few
in-time and traffic lines, each round fixes unusual edits and turns up new ones; the faults found that day only change the count by one or two, or
name the wrong line; none hides a change.

**Put to him, question 1, how far do we take this?** Example: a scheduler drags ST to the top, then changes VL's and RU's times.
- **A. Finish and freeze (recommended).** This says 3: the new order and two new times. The agent fixes the two faults found that day, plus anything
  serious from the last reader, and has only that fix checked. After that, a rare edit that counts slightly wrong goes on the backlog. A fault that
  hides a change always gets fixed.
- **B. Go back to a simple count,** lines compared only by exact words and position: this says 4; if VL and RU swap times, VL's line "became" RU's.
  Less code, but it undoes his rulings on moved and retimed lines and needs its own build and check.

**His answer:** *"finish and freeze as recommended"* (1A).
