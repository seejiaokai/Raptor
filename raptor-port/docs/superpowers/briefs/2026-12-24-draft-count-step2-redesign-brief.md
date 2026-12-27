# Redesign brief: how "N pending" knows a person's own part of an input (chat 581, 24 Dec 26; a fresh Fable, effort high)

You DESIGN; a fresh Opus builds. You wrote none of this. Keep it small: Fable's weekly allowance is nearly spent, so read only what is named, aim to finish within about 100,000 tokens, and give the design as soon as you hold it.
Copy to work in: `D:/raptor-work/581/read2-seat1/raptor-port` (the code as it is; earlier readers' `zz-*` files lie in it). Change no existing file; your own throwaways are `src/**/zz-fable-*`. Open nothing else under `D:/raptor-work`. Commit nothing, start no other agents, leave nothing running.

## What it is
A published day shows "N pending", its working copy against the last issued version, one line a change. `engine/unitswitch.ts` turns a new way of counting on; OFF, as every build ships, is frozen to the byte. All below is ON.
When a person of a shared input is given hours of his own (`engine/inputown.ts ownInputOf`), the shared record loses him and a copy of it is cut for him, carrying the shared record's `by` and `at`. The rulings: that is ONE change, his line, "his own now — 08:00–12:00", whatever else became of the shared input (D736, D4165; a replacement 1, D4166); each other act of the day counts beside it; nothing is hidden (D45, D114).

## Why it comes to you
The build missed cases, a fix round mended those, and three blind readers found the cases next to them still wrong. So no third patch: find the one cause and say what shape makes the class right.
Today: `engine/inputs.ts frozenInputMatch` pairs the issued records with the live ones (steps 1 to 5; 3b finds a part beside a record that goes on; 4 pairs a gone record with another of the same first person). It also feeds OFF, what is stored and what a signature binds to, so IT MAY NOT CHANGE. `engine/penditems.ts partsOfGone` then tries to undo its pairing for parts of a record that is gone. `engine/publish.ts dayPendingItemsByUnit` folds the day's OIL line by record id.

## The failing cases
`src/ui/unitswitch-lines.test.tsx`, its last describe, "a person's own part is one act …" (8 tests), each with its days:
1. On a day that earns, his part moves what the day earns: gives 2, asked 1 with "what the day earns changes with it" on his line. The OIL fold does not know a part's id.
2. The shared leave deleted and filed again by hand (for the others, or shorter; or its first person has the part and files another): step 4 has already paired the gone record with the hand-filed one. Gives one too many, and the number depends on the order of the list.
3. The shared leave carried on under a new record (`leavewar/…/sync.ts sliceInput`; or the other person re-filed as ATT B, which today's pairing rightly reads as one edit of the ATT C: asked 2): the same cause.
4. His part, or the shared input, made another kind: the same-kind test misses it. The asked number, 1 and 2, is the host's reading of D736 and D4165: judge it.
5. His part put on the programme from Unavailable: 1, right, but no word says so.
One reader's try, not judged: `src/engine/zz-fixpenditems.ts`.

## What I want back (your last message, at most about 600 words, plain text)
1. The cause, in two sentences.
2. The design: where a part is recognised, from what (the moment of filing `at`, which each save stamps once and no cut moves; what where there is none), once, before anything else pairs either end; how what is left of `frozenInputMatch`'s pairs is then re-read without changing that function; how the OIL fold knows a part. The steps in order, near enough to code that the builder guesses nothing, and what is deleted by it. Prefer one rule that needs no list of cases.
3. What could be taken for a part and is not (a leave filed by hand the same day; two inputs filed in one save; a part whose person has since changed), and what the design does with each.
4. The numbers for the cases above, and three more next to them that nobody named.
5. What `testing/pendcount.ts`, the separate count, must do to stay apart from the code, and which made-up days are missing.
6. Anything here you hold to be wrong by the rulings (full rows: `grep -h '^| D736 |' ../.claude/decisions-full/*.md ../DECISIONS-ARCHIVE.md`).
