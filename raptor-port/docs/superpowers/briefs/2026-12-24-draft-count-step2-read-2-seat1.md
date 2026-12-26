<!-- [DRAFT-COUNT-HANDOVER] step 2, the first fix round read, seat 1 (a fresh Opus in Astra's place): the numbers, the saved record, off unchanged, 24 Dec 26, word for word. -->

Model: Claude Opus 5.6, high thinking. Copy: D:/raptor-work/581/read2-seat1 (its commit 14e394c, an export of 68f660636f). Brief headings: first "Read brief: [DRAFT-COUNT-HANDOVER] step 2, the first FIX ROUND alone", last "Your copy". Withheld: I opened no job block, order or earlier read. My loaded context showed recent commit titles (one says the first blind read had "eight finds", no detail). "To put right" comments in the code and tests mention earlier reads.

VERDICT: OFF is unchanged. ON has two wrong numbers in the area this round set out to mend (1 and 2), and one next-door case (3).

A. Broken: findings 1, 2, 3.
B. Holds, but a move between two inputs of the same name says nothing: "Rebel | LL → LL".
C. Holds where the OIL line folds. It wrongly does not fold for a person's own part (1).
D. Holds where I looked.
E. Holds. I changed nearly every box; each was named, areas included.
F. Holds.
G. Holds by reading and its test. I made no build.
4a, 4b, 4d, 4g: hold. 4c: holds; the doors agree, on the wrong number in 1 and 2. 4e: see 1. 4f: holds. 4h: holds. 4i: holds by its tests (the state/inputcount one not run). 4j: holds, but B.

R1: right, but not reached when a hand-filed leave stands in for the deleted one (2).
R2: right, but a changed kind is recognised only between downchits (3).
R3 to R6 and R8: right. R7: right; ✕ then put back gave 0.

FINDINGS

1. A person's own part on a day that earns OIL counts 2, not 1. ON; sure; ran it.
Days: "Unav meet" for Ledger, Static and Basher under Unavailable, published on an earning day. 08:00–12:00 is then typed on Static's row.
Gives 2: "Static · Unav meet, his own now — 08:00–12:00" and "What this day earns, changed".
Asked: 1, with "what the day earns changes with it" on his line (D109/D114 one act; D45).
- Same for an overseas duty, with or without a row, and for a person beside ALL AVAIL. Re-timing the whole meeting, or taking a man out, correctly gives 1. If the shared input is also deleted, it folds.
- On the project's own `ownPartDay` seeds 0–1499, 235 days had a part and a separate OIL line. On all 235 only the day's changed inputs had moved the OIL.
- Cause: publish.ts `dayPendingItemsByUnit`. `oilMovedInputsOnly` names both the shared input and the part. `frozenInputMatch` has dropped the part as a piece, so `changes.get(partId)` is empty and `fold` is false.
- Fix (not run): map each `ax.changed[].cut` record id to its shared input's id. Use it in the `fold` test and in `crowdOK`'s `changes.has(...)`. Prefer the item whose `own.iid` is among `moved.iids` as the line that carries the words.
- Tests miss it because `unitswitch.test.ts` filters OIL lines out before comparing, and `pendcount.ts` leaves OIL out.
- OFF: the extra line is live today too, so this is not new. 4e ("fold as today") and item A/D114 differ here. I read the ruling as winning ON. An ordinary weekend act.

2. His own part is missed when the shared leave is deleted and filed again by hand. ON; sure; ran it.
Days: LL for Blade, Rebel and Torch, published. Rebel gets 08:00–12:00. The shared leave is deleted and the same leave filed again for Blade and Torch.
Gives 2: "Rebel · LL, filed" and "Rebel, LL → LL". Asked: 1, "his own now" (D736). `countApart` also says 1.
- Filed again a day shorter: gives 3, asked 2. Only Blade filed again, at other times: gives 4, asked 3.
- Mirror case: Blade has the part, the shared leave is deleted, and he files another. `commitNewInput` puts new inputs FIRST in the list, which gives 4: his part reads "filed", the others "taken out", and nothing says deleted. With the new one last in the list it gives the right 3. The number depends on list order, and the made-up days only ever add last.
- Cause: penditems.ts `partsOfGone`. `frozenInputMatch` step 4 pairs the gone record with the hand-filed one, so `x.now` is neither empty nor a part.
- Fix, tried in `src/engine/zz-fixpenditems.ts`: accept a `c` whose `now` is another record (`recordId(c.now) !== c.id`), and keep that `now` beside `cut`. Where the first person has both a part and a stand-in, swap them first. It gives 3, 1, 2 and 3, and changes none of the 1,500 `ownPartDay` days.
- OFF gives the same numbers today. Occasional, but plausible.

3. A part whose kind is changed is missed. ON; sure of the behaviour, fairly sure of the ruling; ran it.
- Rebel's part re-typed LL → OL gives 2 ("filed"; "LL → OL"). Asked: 1, "his own now", with LL → OL on it (D736, R2).
- A meeting part re-typed Training: "Unav meet → Unav meet" plus "not on the programme → under Unavailable".
- The shared leave re-typed OL, then his part cut: 3, asked 2.
- Cause: the same-kind test in `frozenInputMatch` 3b and `partOf`. `pendcount.ts` repeats that test, so it cannot see this.
- Fix (not run): in `partsOfGone`, where the moment is known, drop the kind test and also pair with a record that goes on without him. Leave `frozenInputMatch` alone, since stored data and OFF read it.
- OFF counts the same. Seldom done.

THERE BEFORE, NOT WORSENED
- Two leaves with the very same moment, both holding the same man: a part can go to the wrong one. This was the one mismatch in 3,000 random days, from a collision I planted; each save has its own moment.
- A man taken out and given a fresh leave by hand: right number (2), but "LL → LL".

IS pendcount.ts RIGHT AND APART?
It imports nothing, and it was right in finding 2, where the code is wrong. It shares the kind-and-moment test (3), ignores OIL (1), and its made-up days never delete and refile (2).

CHECKED AND SOUND
- OFF: on 2,800 made-up days (13,501 items), the list's HTML, each line's words and the Unavailable marks equal those of the pre-fix code, run side by side. No item had a `unit` or `own` key, and amendments sampled had no `uv`. The counting, split, discard and `dayDelta` code is untouched by the patch, shown by comparing the files. The new `till` rule is reached only when ON.
- ON: 3,000 random days against a count that knows which records were truly cut: 2,999 agree. These covered leaves, meetings and duties, several people, seats, rejects, deletes, moves off the day, swaps and hand filings.
- About 40 days by hand.
- `unitswitch.test.ts` 120 and `unitswitch-lines` 14 passed.
- NOT run: `unitswitch-words` and `inputcount` (the PC was busy).

My cases print results; they are not failing `expect`s. See `src/ui/zz-two.test.tsx` and `zz-try.test.tsx`, output in `scratch-seat1/two.txt` and `try.txt`. Nothing of mine is left running, and no existing file was changed.

TIDINESS
- The `partsOfGone` comment covers only a record that is "gone", not one with a stand-in.
- One comment line in `pendcount.ts` runs far past the others.
