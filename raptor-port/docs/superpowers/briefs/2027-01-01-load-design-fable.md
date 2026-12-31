# A fresh Fable on his design for a load (1 Jan 27, asked by him: "Fable what do u think")

For [ASTRA-LOOK-BACK-FAULTS], Question 8. Blind to the recommendation and to Astra. Kept as given.

I am Fable 5.2. Thinking level high. Read only; nothing changed or run.

**1. Is his design right?** Yes, and I would choose it. Whether an input is accepted or rejected is one fact shared by every day it covers, and a load is about one day. Any load that sets that fact must leak onto other days, which is what each earlier design tripped on. It is also the rule he already gave for picking another plan (D4781, D4783), so both now follow one rule. Cost: it ends D98's promise that a load leaves "nothing pending", and D363. About 85% sure.

**2. Biggest weakness.** A load can no longer take back a mistake made to an input. Saber (142's master admin) rejects REVIEW by a wrong tap on published Friday and signs out. Hunter (142's second admin) loads the Original to put Friday right. Today REVIEW returns. Under the design it stays off: Hunter must press Accept, and REVIEW comes back at its time, not its old place (D4882). If he closes the box and four people sign, AL1 goes out without REVIEW. A deleted input cannot be got back at all. I accept this cost.

**3. The box.** Place, words and when it goes are right. Not saving it is right too: nothing stored can go stale. One change: it lists only inputs that are off. If Saber types 10:00 over REVIEW's 09:00 on its line and then loads the Original, REVIEW stays 10:00, because typing on an input's line changes the input (read in the code). The note says "back to the Original" and the box says nothing. Today's note has a sentence for this ("1 change to a member's input stays pending"). Keep it, or add a "Changed since" line.

**4. The three additions.**
- **Unavailable or moved to another day, left out and listed:** yes. Otherwise a man is on the programme while listed unavailable, or one meeting is on two days.
- **The new note:** yes. It is true and short.
- **The button stops counting inputs:** yes. The load discards none, so counting them promises what it does not do.

**5. Does it end it?** The leak across days, yes: the load stops writing the shared fact. The new load is not built in the copy I read, so these are traps for the build, read in today's code:
1. **The drawing's own example.** Saber rejects REVIEW on published Friday, makes no other change, opens the Original and presses Load. Today the app answers "Friday is already at the Original" and runs no load, so there would be no box.
2. **An overseas duty moved onto the Ground Programme since.** After any whole-day swap the app quietly un-accepts an accepted input whose line the incoming day lacks, then puts it on again if it can. An overseas duty cannot be put on again, so it goes off, on its other days too. "Inputs accepted since stay" must be built by carrying the line across.
3. **The same tidy-up elsewhere.** It also runs at a plan switch, a template and Undo. It is the last thing that sets an input's state without a press, and is worth its own test.

**Skipped:** the full rules for working out a day, the plan-switch code, the tests, and all rulings but the seven named.

Files read: D:/raptor-work/680/pub/left/left-out.png, D:/raptor-work/680/pub/try/raptor-port/src/engine/drafts.ts, D:/raptor-work/680/pub/try/raptor-port/src/ui/interactions.ts, and parts of publish.ts, slots.ts and overlay.ts in D:/raptor-work/680/pub/try/raptor-port/src/engine.

FIND 1 | NOT THE APP | the load design for D4882 (left-out.png): with only input changes pending on the current version, ui/interactions.ts near line 1856 answers "already at" and runs no load, so no box | D4882: ruled, not built
FIND 2 | NOT THE APP | the load design for D4882: reconcileDayFiling (engine/slots.ts 654) un-files an accepted input whose row the incoming day lacks; an overseas duty on the Ground Programme does not land again (drafts.ts 799-801) | D4882: ruled, not built
FIND 3 | NOT THE APP | the load design for D4882 (left-out.png and the new note): an input still on but changed since publishing has no line in the box and no sentence in the new note
HIS TO DECIDE: whether an input still on but changed since publishing gets a "Changed since" line in the box or keeps today's sentence in the note (I did not check whether he has been asked)
