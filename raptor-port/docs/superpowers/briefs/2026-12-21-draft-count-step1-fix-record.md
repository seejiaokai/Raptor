# [DRAFT-COUNT-HANDOVER] step 1, the fix round — the host's record (chat 504, 21 Dec 26)

The code: `src/engine/units.ts` and its test, commit 0efc48bbb5. Nothing calls it, so no number on screen moved. The reads word
for word: `2026-12-21-draft-count-step1-fix-reads.md`. Before it: `2026-12-20-draft-count-step1-record.md`.

## What was done
Astra (high) built the fix in two rounds: round 1 from `2026-12-20-draft-count-step1-fix1-order.md`; round 2 for his two answers (Q4 A,
Q5 A — D4308, D4309; `2026-12-21-draft-count-q4-q5-answers.md`) from `D:/raptor-work/504/order-step1d.md`. 120 tests in `units.test.ts`.
Host: 221 tests with two probes, build and code check clean, 13,099 random pairs of days the same both ways and under renamed row ids.

## What the reads found — each reproduced by the host (`D:/raptor-work/504/zzrepro504.test.ts.txt`, output `repro-out.txt`)
| # | The case | Gives | Should give | Found by |
|---|---|---|---|---|
| 1 | two notes with the same words, one removed, the other retyped | 2, the wrong note named | 1, the first note | Astra 1, Astra 2, Opus |
| 2 | a list reordered with the same placeholder twice: `[ALL, AA, ALL, Ranger]` to `[Blade, Ranger, ALL, AA]` | 2, a cell nobody touched named | 2, the cell that changed | Astra 1, Astra 2, Opus |
| 3 | two Ground rows tied on their start, swapped, both retimed alike | 2 | 3: two times, one order | Astra 1 |
| 4 | equal moves of a placeholder: which row is named hangs on an unrelated departure | right number | a stated rule | Astra 1, Astra 2 |
| 5 | an input's Ground row with no hidden id | 3 | 1 | Astra 1, Astra 2 |
| 6 | the tests let a wrong item, jump or key through on desks and sims; 32 of 102 broken copies pass, 11 of them changing the number | — | caught | all four |
| 7 | an order box for notes names an identity the later day does not hold | — | each day's own | Astra 1, Astra 2 |
| 8 | a seat whose cell is gone though its row stays is not marked as the earlier day's (not reachable in the app, Fable thinks) | no mark | marked | Fable; not reproduced by the host |
Held by all: the stored comparison and everything saved are untouched; the function changes neither day; no count of zero beside
a stored change; F1, F3 (bar row 5), F6 (bar row 3) and F7 of the brief are fixed; no existing test was loosened; the security read is clean.

**Fable disagrees in part.** It marks F1 to F7 fixed and calls the shape right: every number is a fewest-lines count, so a tie can change only which cell
or line is named. It did not meet rows 1 to 5; the host reproduced them, so they stand. Its view narrows the rethink: keep the count, mend the
naming and the special cases. Its second finding is Opus's third (the Ground rule below). The host broke copies three of its five ways (the
edit weight, the notes' order test, the arrivals' order): all 120 tests passed on each.

## The host's decisions
- **No third patch (D4128).** Rows 1, 2 and 4 are faults that came back after a fix meant to close them, and rows 3 and 5 came from the fix. A
  fresh Fable rethinks the matching; Opus builds it (Model C, D4340, live 22 Dec 26; it was to be Astra). The order for that rethink, complete and NOT started:
  `2026-12-21-draft-count-step1-rethink-brief.md`.
- **Row 3 and Opus's third finding** are one rule: with no hand order on either day, an order line stands only where two surviving rows
  changed places though their starts were equal on BOTH days. Where the starts differ on either day, the times explain it.
- **For the closing report (D4303), two tests now expect the opposite of before:** one person out of one seat and another into a different
  one on one flight was 1 and is 2 (his D4308); a person taken off a list whose row moved was named at the row's new place and is now
  named where he stood on the earlier day, marked so (design §2.2b; no ruling of his, the host's decision).

## The count of readers (D4122) — finds reproduced / found alone / tokens
Astra 1: 7 / 1 (row 3), output 17k. Astra 2: 6 / 0, output 22k. Opus: 3 / 0 as faults, and 11 number-changing breaks (Fable met two of them too;
the host has run only those two), 303k.
Fable: 4 / 1 (test gaps; alone, the arrivals' order), 344k. The host's probes: 0. Builds: Astra's output 25k and 11k.
Cause (D4123): rows 1, 2, 3 and 4 are the order's, chats 501's and 504's, which set tie rules case by case; row 5 the build's; row 6 both.
