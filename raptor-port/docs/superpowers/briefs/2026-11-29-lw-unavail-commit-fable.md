# Should inputs under Unavailable show and count on the Leave War? (a fresh look, 29 Nov 26)

## What I checked in the app first
- Today the app counts a man away on the Leave War for any Training, Meeting, Duty, Event, Appointment, Personal, Other or Attach that stands under Unavailable. One on the Ground Programme never counts.
- These kinds (except Attach, and an Other whose filer picks "Unavailable") land on the Ground Programme. They reach the Leave War only when a scheduler presses "→ Unavail" on the schedule. So nothing arrives by itself.
- The Leave War's Available P and Available W rows and the SANS calendar's "still needed" are one and the same sum. Change one and the other changes with it.
- The schedule's own crew list uses the same rule: under Unavailable = away.
- A member can file an input on any date, months ahead. But a scheduler only moves one under Unavailable while working on that week, so in practice these sit in the next week or two, not three months out.
- One roughness: a short one counts as half a day. A one-hour Appointment under Unavailable takes him out for 0.5; one running 10:00 to 14:00 takes him out for the whole day.

## 1. What the war is for, and the risk each way
The Leave War answers one question: "if I approve this leave, will the squadron be short that day?" Mostly asked three months ahead, sometimes for a late request next week.
- Leave them out: the war says a man is available when the schedule says he is away. A late leave gets approved on a day that is really short, and the SANS calendar asks for one man too few.
- Count them: the war's near days change when a scheduler moves things. Three months ahead nothing changes, because nobody has moved anything there yet.

## 2. The options
Example for all: Ranger (pilot) has a Duty on Mon 14 Dec. Hex (scheduler) moves it under Unavailable. Before: Available P 25, SANS calendar pilots still needed 2.

**A. Leave them out. Count only leave, medical, course, overseas duty, Attach, and an Other its filer put under Unavailable.**
Hex sees: Available P stays 25, still needed stays 2, no box for Ranger. The schedule's crew list shows Ranger away. Viper asks late for leave on 14 Dec, the war shows no problem, Hex approves, and the squadron is one shorter than the war said.
Cost: a medium build (the count, the words on the input that say "counted as away on the Leave War", the rules rewritten). Goes wrong: two screens disagree about the same man on the same day.

**B. Keep today's rule. Under Unavailable = away, everywhere.**
Hex sees: Available P 25 → 24, still needed 2 → 3, Ranger's day an outlined DTY box. Viper's late request shows the true figure.
Cost: nothing to build, only your reported fault to fix. Goes wrong: a short commitment costs half a day on the war. Hex controls that by leaving short ones on the Ground Programme.

**C. Count them, but do not draw them on the grid.** The figures drop; the box appears only in the day's window.
Hex sees: 25 → 24 with nothing on Ranger's row to explain it.
Cost: medium. Goes wrong: a number that moves with nothing visible to explain it is the kind of thing that gets reported as a fault.

**D. Split by kind.** Duty, Event, Attach, Other count; Training, Meeting, Appointment, Personal never do.
Hex sees: Ranger's Duty counts, his Meeting under Unavailable does not.
Cost: medium. Goes wrong: nobody remembers which kinds count, and Training and Meeting under Unavailable then mean "away" on the schedule but not on the war.

## 3. My recommendation: B, keep today's rule
- It already plans on firm things. A commitment counts only after a scheduler has deliberately said "this man is away". That is a firm statement, not a last-minute guess. Anything left on the Ground Programme never touches the war.
- It does not make the war complicated. Three months ahead, where bidding happens, these boxes are simply not there. They appear only in the near weeks, where they are true.
- It is the only option that keeps your pilot, WSO and SANS figures right. A is simpler to look at but makes exactly the manning error you are worried about.
- One rule to remember across the app: under Unavailable means away, on the Ground Programme means here.
If the near days ever feel too busy, the answer is the scheduler leaving short items on the Ground Programme, not a new rule.

## 4. Your reported fault (a Training under Unavailable did not show)
- Under B and C it is a real fault and must be found and fixed. Reading the code, it is meant to show; I could not see the cause by reading. It needs your man, day and device to reproduce. Innocent causes to rule out first: the day is outside the war's period, the man is a SANS man hidden from the war, or the input was cancelled or marked information only.
- Under A it stops being a fault: not showing becomes the rule.
- Under D it stops being a fault for Training and Meeting, but the same check is still owed for a Duty.

## 5. The question
Which rule for inputs under Unavailable on the Leave War? **A** leave them out · **B** keep today's rule and fix the fault (recommended) · **C** count but do not draw · **D** split by kind.

Rulings it touches: D1357, D1381, D1389, D1390, D1393, D1370, D1352, D1356, D1400, D2782, D2950. Backlog: [LW-UNAVAIL-COMMIT-NOT-SHOWN]. Not run in the app: all of the above is from reading the rules and the code; the fault was not reproduced.
