<!-- [DRAFT-COUNT-HANDOVER] step 2, the first fix round read, seat 2 (a fresh Opus in Astra's place): every line's words and its tap, 24 Dec 26, word for word. -->

Model: Opus 5.6 (claude-opus-5-6), high thinking. Copy: D:/raptor-work/581/read2-seat2, an export of 68f660636f (its own commit is cf8da15). Brief's first heading: "Read brief: [DRAFT-COUNT-HANDOVER] step 2, the first FIX ROUND alone"; last: "Your copy". I saw nothing withheld.

**A to G**
- A: holds, but his line can carry the wrong name (find 2).
- B: broken (finds 1 and 3).
- C: holds.
- D: broken for list places (find 4). It holds on inputs, seats and Unavailable.
- E: holds.
- F: holds.
- G: holds by reading; I made no build.

**4a to 4j**
- a, c, d, e, f, h: hold.
- b and i: hold by the project's own switch tests. I did not compare the frozen body line by line.
- g: holds.
- j: holds but for finds 1 to 4.

**R1 to R8**
- R1 right.
- R2 right, but see find 2.
- R3 right for people with a part of their own; wrong for people who left or joined before the input was taken off (find 1; D114, D45).
- R4 right.
- R5 right.
- R6 right.
- R7 right.
- R8 right.

**Findings.** None shows with the switch OFF. All were run and fail as tests in `src/ui/zz-find.test.tsx`. The numbers are right in every one; the words or the tap are wrong.

1. **An input taken off the programme names the people in it now, not those on the published day. A person's going is said nowhere.** A scheduler would do this: change who is in it, then ✕. Sure.
   - "Dentist" went out with Ranger. Bolt replaces him, then it is taken off. ON, 1: "Bolt · Dentist — on the programme → taken off". Bolt was never on that day and Ranger is not named. The older words said "Ranger → Bolt".
   - Safety brief for Nomad, Hex and Vandal: Nomad out, then ✕. ON, 1: "Safety brief · 2 people, Hex, Vandal". Nomad is hidden; the older words said "Nomad · taken out".
   - Bolt put in, then ✕: "Dentist · 2 people, Bolt, Ranger".
   - Random days `ownPartDay` 330, 443 and 471 hide a man the same way, where his own part is rejected and the shared input too.
   - Asked for: 1 line naming who was on the published day, as "deleted" already does (D114, D45; your B: a line says what changed).
   - Cause: `penditems.ts inputItem`, `idsOf(c.now || c.was)`; a rejected record is still `now`.
   - Fix: `idsOf(!off(c.was) && off(c.now) ? c.was : c.now || c.was)`, still less those with a part of their own.
   - The test "one person out, then the input taken off the programme" checks only "taken off", so it passes over this.

2. **A person's own part takes the shared input's later kind or name.** Plausible act. Sure.
   - Rebel gets 08:00–12:00 of a shared LL; the shared leave is then changed to OL. ON, 2: "OL · 2 people — LL → OL" (right) and "Rebel · OL — his own now — 08:00–12:00". Rebel is still on LL, so the line is false.
   - The same with ATT C → ATT B (his part is still ATT C), and with a title: "Nomad · Review" for a part still called Safety brief.
   - Asked for: "Rebel · LL — his own now" (D736; your A).
   - Cause: `pendlist.ts ofPerson`, `inpLabel(it.now || it.was)`.
   - Fix: `inpLabel(had ?? it.now ?? it.was)`, moving `had` above it. What differs in his own record is already listed after.

3. **A leave moved off the day and changed in kind is called by its new kind.** Rarer act. Sure.
   - Bolt's LL is moved to Thursday and made OL. ON: "Bolt · OL — moved off this day". The day printed LL, and the older words say LL. A lone person's leave now says less than before.
   - Cause: `ofInput`, `rec = now || live || was`.
   - Fix: `now || was || live`. This also corrects a retitled meeting moved off the day, which OFF gets wrong today too.

4. **The tap on someone put into, or replacing someone in, a list goes to another man.** Common act. The addresses were run. Where they land is read from `jumpToChange`, not pressed.
   - Mass brief has Forge and Cinder; Ranger is added. The tap goes first to `a:2.0.0`, Forge's puck; his is `a:2.0.2`.
   - The same for a replacement there, a desk's extras (`x0`, not `x1`), and someone carried from an input into that list. A sim's extras and passengers use the same code; not run.
   - The older count does this today too, so it is not new. Your D asks for him.
   - Cause: `units.ts people`, `jumpTo` returns `placeJump(place)`, which is the list's first cell.
   - Fix: for an arrival, put `posKey(x.key, after)` first, then `placeJump`. Any unit test holding the old jump must be re-pointed.

**There before, neither worse nor newly reached**
- An input re-timed by Hex, then reworded by Saber, is two lines ON, and both say Saber and his time (`editRowOf` takes the input's newest line).
- A red box put on in the same act as a filing change is not said (Dentist flagged and put under Unavailable), OFF as well.
- A shared leave deleted and a fresh one filed for its first man reads 3, with the others "taken out" (`frozenInputMatch` step 4), OFF as well.
- His own part on a day that earns reads 2: his line and "What this day earns — changed".
- A flight's area cleared where only its jets had one says "Area · changed" (OFF names the box and nothing else). I found only seeded data that stores a jet's own area.

**Checked and found sound**
- About 160 days by hand, OFF and ON side by side: every act in your list, carries between every pair of places, three-way swaps, two and three acts together, and acts put back (0).
- About 1,800 random days ON for words, taps and people: no throw, no 0 beside a stored change, no line unnamed. No line said only "changed", or named a box that did not hold the arrival. The only "X → X" lines were the known class.
- About 2,400 random days comparing what the older and new words name. Of the days I looked through, only find 1's three hid a person.
- Day head, list and amendment counts agree on 15 acts, both ways. "Discard N edits" equals the head for acts a load puts back in full, and is lower where a member's input stays. I did not open the publish message or the details panel; both read the same list.
- `engine/unitswitch.test.ts`: 119 of 120 pass. The one failure is my helper `zz-h.ts` being seen by its "who names the setter" check.
- OFF: by reading, no changed line runs without a `unit` or `own`, which only the new count makes.

**Tidiness (changed lines only)**
- `ofPerson` works out `inputOf(box.addr)` apart from `place`; one lookup would do.
- "On the day" is written twice: `off` in `penditems.ts` and `onDay` in `pendlist.ts`.

My throwaway files are left: `src/ui/zz-*` and `scratch-seat2/`. Delete `zz-*` before running the switch tests here. Nothing is left running, no existing file was changed, and nothing was committed.
