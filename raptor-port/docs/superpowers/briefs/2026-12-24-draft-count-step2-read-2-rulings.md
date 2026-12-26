<!-- [DRAFT-COUNT-HANDOVER] step 2, the first fix round read, the Opus: rulings, safety, tests, 24 Dec 26, word for word. -->

Opus 5.6 (claude-opus-5-6), high thinking. Copy D:/raptor-work/581/read2-opus, export of 68f660636f. Brief's first heading "Read brief: [DRAFT-COUNT-HANDOVER] step 2, the first FIX ROUND alone", last "Your copy". Withheld: I opened none of it. My session's opening text showed recent commit titles, one saying the first read had eight finds; nothing more seen.

**VERDICT**
OFF is sound. ON has one wrong number and three lines that name the wrong thing or leave a change out. All four were run and shown in failing tests, and none is new harm with the switch OFF.

**A to G**
- A: broken (finds 1, 4).
- B: broken (finds 2, 3).
- C, D, E, F: hold.
- G: holds. I ran Vite's own config: MODE, VITE_MODE or PROD in an .env file or the environment do nothing. Only `--mode units-v2` works. The dev server also turns on if given that mode AND NODE_ENV=production, so the comment's "off in the dev server" is not strictly true.

**4a to 4j**
- a, b, c, e, f, g, h, i: hold.
- d: holds but find 1.
- j: holds but finds 2 to 4.
- Where two differ: A's "never added" against B's "says it is on the programme" (find 2).

**R1 to R8**
- R1: right, but too narrow (find 1).
- R2: right, but leaves out where his part stands (find 2).
- R3: right.
- R4: right (the 3 Nov rule, D114).
- R5: right.
- R6: right.
- R7: right only where the record changed too. A replaced row with its record unmoved still gives 2, as OFF. Rejecting then accepting gives 0, so I found no everyday way to reach it.
- R8: right.

**FINDINGS** (all ON only, all run)

1. **His own part counts 2 when the shared leave's record is replaced by another (D736, D109).**
   - Case: LL for Blade, Rebel and Torch. Rebel gets 08:00–12:00, then the leave carries on under a new record id.
   - Gives 2: "Rebel: LL → LL" and "Rebel · LL — filed". Asked: 1, "his own now — 08:00–12:00".
   - Everyday twin: ATT C for Forge and Cinder. Cinder gets his own part, the sick is deleted, and Forge is filed ATT B. Cinder has two lines, "ATT C → ATT C" and "filed"; total 4, asked 3.
   - Reach: the twin needs only the Inputs page. For the first, I used the Leave War's own cutting function (`sync.ts sliceInput`), which gives a later piece a new id; I did not drive that screen.
   - Cause: `penditems.ts partsOfGone` looks for parts only where `now` is empty or itself a part. `frozenInputMatch` step 4 has already paired the gone record with the new one.
   - Fix: in the second loop also accept `recordId(x.now) !== x.id && !people(x.now).includes(him)`. Set `now: null` only where `c.now` is itself a part.
   - Certain. A scheduler would do it.

2. **His part moved from Unavailable onto the programme is not said (B, D114).**
   - Case: Static's part of "Unav meet", same time, accepted onto the Ground Programme.
   - ON: 1, "his own now — 14:00–15:00". OFF says "on the programme". So what goes out is a new row that no words mention. The reverse move is silent too.
   - The number is right.
   - Cause: `pendlist.ts ofPerson`, the `it.own` branch, never compares `acc`.
   - Fix: add a line `FIL[had.acc] → FIL[own.acc]` where they differ. One round test, "that lands on the programme: 1, his alone", must then expect it.
   - Certain; plausible use.

3. **"Taken off" names the people in the input now, not those the published day showed (D4165, "one line naming everyone").**
   - Ranger replaced by Bolt, then taken off: "Bolt · Dentist — on the programme → taken off". Ranger is named nowhere, and Bolt was never on the published day.
   - Nomad taken out first: "2 people", Nomad unnamed. Bolt put in first: "4 people". Deleting instead names the right three.
   - The number (1) is right.
   - Cause: `penditems.ts inputItem`, `idsOf(c.now || c.was)`.
   - Fix: use `c.was` where `off(c.now)`.
   - Certain; plausible use.

4. **His own line carries the shared input's new name.**
   - Case: Vandal gets his part of "Safety brief", then the shared one is retitled "Review". His line reads "Vandal · Review — his own now", but his is still "Safety brief".
   - With sick leave it names the wrong category: "Cinder · ATT B" when he holds ATT C.
   - OFF words it this way today too; the new wording keeps it.
   - Cause: `ofPerson`, `inpLabel(it.now || it.was)`. Fix: `inpLabel(had || it.own)`.
   - Certain; seldom.

I built all four fixes in throwaway copies. The finds' tests pass. So do the round's line, word and count tests, apart from the one named in find 2 and the naming check, which my own throwaway file trips. The OFF comparison still passes to the byte.

**SECURITY**
- Members can open "To go out" read-only, but D211 and D169 give every member medical inputs in full, so nothing new is exposed.
- Escaping holds in every part of a line.
- What a signature binds to does not move.

**TESTS**
- None weakened or skipped. The second counter (`pendcount.ts`) was changed in this round to D736's rule, rightly. It never makes find 1's case.
- 83 breaks planted in `penditems`, `units` and `pendlist`: 54 caught, 29 missed. I ran them against `unitswitch`, `-lines` and `-words` only, not the doors or `state/` tests. I planted none in `publish.ts`.

Missed, by effect:
- **Moves a number:** dropping "more than one person" in `partOf`. A one-man leave re-filed and stretched goes from 1 to 2.
- **Changes words:**
  - `partOf`: any kind accepted; two downchits not one kind; filer ignored where there is no moment; filer always asked (D759).
  - `pp.from` taken from the live record ("New → Dentist").
  - An Attach's destination unsaid, which leaves "changed" alone.
  - The last day always quoted with the remark.
  - His line's label (find 4).
- **Changes who and when (by reading):** his own record not asked first in `editRowOf`; the row's keys left off his line.
- **Could hide a row's own difference (by reading):** R7's filter dropping every unit of a replaced row.
- **No difference on any day I made (17):**
  - `partOf`: a rejected part; a shared input already off.
  - `penditems`: dead row on the issued day; only the issued row need stand; rejected kept in `cutFrom` and in `parted`; last own row only; `entry` order.
  - `units`: the id always in `mine`; own lines first.
  - `pendlist`: alike boxes; "filed under Unavailable"; `had` whatever its filing; a removed line's day; the red-box guard; both `inputOf` fallbacks.

**CHECKED AND SOUND**
- About 65 hand-made days, both ways: parts with seats, swaps, other inputs, rejection, OIL; whole inputs under each filing; single-ship areas; cancels; moves between inputs.
- `unitswitch.test.ts` on the untouched code: 119 of 120, the one failure caused by my throwaway file.
- A load's discard count cannot trip `partsOfGone`.

There before, not worsened: a man taken out of an input and filed another reads as a move plus "filed", 2.

**TIDINESS**
- `ofInput`'s "filed under Unavailable" branch looks unreachable, since a filing entry is always there.
- `(c.cut || []).filter(r => !off(r))` is written three times in `penditems.ts`.

My throwaway `zz-` files remain in the copy's `src`; nothing of mine is running.
