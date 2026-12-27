# [DRAFT-COUNT-HANDOVER] step 1 — the two blind challenges of the matching design, word for word (chat 510, 22 Dec 26)

They read the first version of `2026-12-22-draft-count-step1-matching-design-chosen.md` (commit 74e4a0ef14), since mended by them. The brief: `D:/raptor-work/510/challenge.md`.

# Astra

VERDICT: rethink

Chat 510. The matching machinery is worth keeping. The definition of a change needs another decision before the build. The prototype and the independent counter agree on several answers that contradict what happened.

I ran every example below **both ways**, using copies in `ch-astra`, bundled with Rolldown and run with Node. Numbers are identical backwards unless stated.

### 1. A2 invents an order and misses a real one

**`challenge.ts`, `more.ts`.** Traffic `[HELO, TANKER, TRAINER, JET]` → `[TRAINER, JET, RESCUE, VIP]`. Delete the first two and append two. Both counters give **3**, including “new order”. The actual traffic marking function shows two removals and two additions. Neither surviving line changed order. D4210 and D4309 support **4** for those operations. D4309 never approved inventing a reorder to save a line.

Conversely, I used the engine's actual Auto sort on three named formations. `[VL 06:00, RU 07:00, ST 08:00]` → `[RU 06:50, VL 07:20, ST 08:00]`. Both counters give **2**, pairing VL with RU and RU with VL. D594, D4197 and D4309 give **3** for two retimings and a reorder.

Replace A2's second half with “A shorter account alone does not establish a reorder. Establish which lines survived before counting their order.” Ask him how to identify changed survivors when the two versions permit different accounts. Simply removing the second half leaves the second failure.

### 2. The traffic explanation contradicts the approved marks

**`challenge.ts`, `alike`.** `[HELO 0800, TANKER 0900]` → `[TANKER 0910]`. Correct number **2**, false lines “HELO → TANKER” and “TANKER removed”. The actual `trStep` puts the removal above the retimed tanker, precisely his D3283 example.

Change B to “Within an unchanged gap, pair traffic lines by the existing D3283/D3336 matching, retaining the same number of pairs.” Test the actual marked lines beside the counted lines.

### 3. E loses a visible hand reorder

**`more.ts`, `tieReal`.** Ground A 08:00, H 09:00, Z 10:00. Retime A to 09:00. The engine still draws A,H,Z. I called `moveGroundRow` to produce H,A,Z. Both counters give **1** before and after Sort. The retiming alone demonstrably did not produce that order. D4165 supports **2**. Adding a fourth untimed row gives 2 instead of 3.

Replace E's explanation with “A tie preserves the existing relative order. A reversal into a tie needs an order line unless the automatic display itself produced it.” Ask him about genuine manual sorts that coincide with the new times. D109 settles putting a move back, not every such sort.

### 4. C1's set-off is only partly implemented

**`challenge.ts`, `set` and `unpaired`.** MASS[R], SODB[R] → SAFETY[R], SODB[Pike]. Both counters give **3**, today's count 4. Same with ALL and ALL AVAIL. His answer is needed for both.

Now leave SODB empty instead. Both give **3**, but the prototype says R moved from SODB to SAFETY. C1 says the removed and added copies cancel first, leaving R off SODB. Same with ALL. The search reserves replacements only.

Add “Remove the matched deleted-row/added-row copies from the move pool before C2, even where nobody replaces them.” Keep this conditional on his answer.

### 5. The tests can certify the wrong lines

**`probe.ts`.** I exchanged the jump targets and history keys between the two changes in S1 and S2. Both table checks still passed both ways. They sort boxes and metadata separately. The random checker also accepted S2.

Replace §5 with “Compare each complete unit together, without truncation, sorting whole units only.” Keep today's four-word exhaustive test. F's three-word replacement reduces 116,281 pairs to 14,641.

Seed 1's 21,654 accepted pairs repeat after just **242 distinct pairs**. Use `Math.imul` for the generator and report distinct pairs. My corrected run checked 12,545 distinct pairs without disagreement.

### 6. Step 2 needs a narrower contract

**`more.ts`, `probe.ts`.** A rowless leave `[R,Pike]` → `[Pike,R]` has identical `inpDetailKey` but `match` reports order. Add “Rowless inputs compare membership, ignoring joining order. Supply their departures and arrivals before either early return.”

An input's remark changed beside a real Ground drag gives **2**. Applying today's `groundOrderMovedOnlyBy` fold gives **1**. Add “Never fold an order surviving E again.”

### 7. Section 7 overstates agreement

Deleting A and typing B gives 1. Dragging and retiming RU on two lines gives 2 as removal/addition. Neither that note identity choice nor those line descriptions were ruled. P4 also hides Ranger crossing the untouched ALL. Put these readings to him.

**Sound:** D4308 seats, desk extras, passenger moves, Ground/Common transitions, equal-start swaps, drag-back, and two boxes distinguished by `was`. Keep the replacement search. Remove `inOrder()` using `run * keep - best[0][0]`, identical across 116,281 pairs.

**Not checked:** actual step 2 integration or `kind`, browser, full suite or typecheck. No project changes.

# A fresh Opus

VERDICT: build it with these changes

I ran the prototype, copied unchanged, from `D:/raptor-work/510/ch-opus/p/` (`c1.ts`, `steps.ts`, `g.ts`, `good.ts`, `fly.ts`, `cycle.mjs`, `mut.mjs`). Unless said otherwise, every number is the same both ways.

**1. The random-day evidence is almost empty, and it hides a break that moves a number.**
- The generator in O's `check.ts` (and so `comb/check.ts`) overflows. All six seeds I tried fall into the same 10,466-draw cycle.
- Seed 510 ran 12,784 pairs but only **324 different ones**. Seed 2212 ran 14,868, only 386 different.
- The same generator line is in O's `extra.ts` (its 40,000 days), the host's `x/y/zprobe.ts` and `zzhost.ts`. F's `check-core.mjs` uses a different one.
- Consequence: break "longest run first" and crew `[Ranger, Blade, Pike]` → `[Pike, ALL, ALL AVAIL]` goes from 2 to 3. O's table, the 120 tests and 17,793 "random" pairs all miss it. A sound generator caught it only twice in 14,458.
- The design survives a sound generator: 36,076 different pairs, 0 faults. With jets and sim passengers added: 14,946, 0 faults (number, both ways, never 0, ids; not naming).
- *Change §4:* replace the pair counts. *Add to §5:* "The random source must not overflow, and the test asserts how many different pairs it ran. Named test: that crew case = 2."

**2. Rule A2's "fewer lines" half says "new order" where nobody reordered. D4309 does not settle it.**

| Step (base `VL, RU, SP`) | Design | Without the half |
|---|---|---|
| VL removed | 1 | 1 |
| RU removed | 2 | 2 |
| BM added at the end | 3 | 3 |
| HK added at the end | **3** | 4 |

- At the last step the lines become "new order · VL→BM · RU→HK". By D4210 and D4309, two removed and two added is 4.
- The other history, SP dragged up and both others retimed, is 3 by D4309; without the half it reads 4. The two days alone cannot tell them apart, so it is his choice.
- For **notes** no ruling supports it: D4309 covers wave lines only, and D4165 counts each whole item added or removed. `A,B,C` → `C,D,E` gives 3; `units.ts` gives 4.
- Test change (c), `A,A,B` → `B,C,C` 4→3, cites D4309 for exactly this undragged case. D4303 needs a real ruling.
- *Change:* A2 to "For notes, never. For wave lines, subject to question 2." Take it out of "Settled". I recommend dropping the half: "new order" then always means two unchanged lines changed places.

**3. Question 1 is incomplete, and 3 is not clearly right.**
- A named person behaves the same: MASS `[Ranger]`, SODB `[Ranger]` → SODB `[Blade]`, new SAFETY `[Ranger]` gives 3; `units.ts` 4.
- Add SAFETY with him, 1. Swap SODB, 3. Delete MASS, **still 3**: the deleted row adds nothing. Without the set-off, 4.
- In the other order, without the set-off, the last swap adds 2. Neither answer is clean.
- D4308 gives 1 only "if neither person moves elsewhere", and D109 pairs SODB → SAFETY as a move, placeholders included.
- *Change §7:* ask it with Ranger as well as ALL, and show both sequences. I lean to **4**: today's number, D4308's proviso, and rule C1's set-off goes.

**4. The page contradicts itself on G4.**
- G 08:00, H 09:00; G is retimed to 09:00 and dragged below H by hand. Rule E and the prototype give 1.
- §3 says every case not named stands as O froze it, which is 2. §4 calls G4 a "choice above", but it is not there.
- D109 does not cover it: nothing was put back.
- *Add to §3:* "G4: O 2, F 1, chosen 1." *Move to the things told to him:* "a drag that the new times also allow adds nothing."

**5. An input row's order line names something nobody can see.**
- `rowPeopleDrawn` draws those people A to Z.
- Input `[Ranger, Blade]`; Hex takes Ranger off, puts him back and adds Pike → `[Blade, Ranger, Pike]`. Gives 2 (order, plus Pike); should be 1 (D4163, a change put back counts nothing).
- Published days are shielded by `asIssuedOrder`. Drafts are not, so "new" would be wrong.
- The separate count treats this row as an ordered list, so it shares the mistake.
- *Add to F:* "An input row has an order line only when nobody left or came." Step 3 must compare its names unordered.

**6. Step 2's rule for an input with no row is missing.**
- Simulated on `replaced`/`pairOff`: an input on both days whose row has landed since. If its people come from `iu:` on one day and `g:` on the other, two people give two false moves beside the row's own line. D114 says 1 in all.
- *Add to §6:* "An input's people are one place under the input's id on both days, row or no row; its `g:` cells are never handed in as well." Also say whether rule E replaces today's fold of the Ground order into the input's item (not run).

**7. Tests that cannot do what §5 asks.**
- Four of O's 25 breaks have no code left to break: by hand not looked at (now the rule), both tie breaks, removed rows counted.
- Rule E's "neither day drawn against its own times" is not caught by the table, the 120 tests or F's Sort case.
- *Add a named test:* by hand H 09:00 above G 08:00 → G 09:00 above H 09:00 = 2 both ways. Removing either half gives 1 in one direction.

**8. Wording a builder could misread.**
- D, "An order box holds each day's own words, never an id": row orders do hold ids (`mov:2.ground ["a","b"]`). Say "for people, lines and notes".
- A2, "A tie has no order line": `w,K,x` → `y,K,w` ties and rightly has one. Say "a tie *in this second test*".
- F: add "not a `kept` row".
- §6 takes F's §2.2a steps 5 and 6, which displaces O's new step 6 on notes. Number that 7.

**Sound:** P4; one-list replacements; D4308's seats and desk; ties, no starts, `0800`, a removed row beside a swap; ALL AVAIL leaving the Ground list; departures marked `was`. Test change (b) and "which ALL is not promised" are fairly settled. The search should stay.

**Not checked:** a typecheck, real vitest, the app, speed, F's code beside this one on a sound generator, step 2 in real code, several duty blocks. I opened neither the other reader's folder nor any file with its name, and the project folder is unchanged.
