# Round 11 — the answer each of V1–V8 and R40–R46 now gets

By a fresh Fable helper for chat 438, 16 Dec 26. He has not replied to round 11 itself (chat 433: "He holds his
round-11 answers until he has read it"); his five answers of 16 Dec (D4163, D4165–D4168) and D4151 settle most of it.
"New" figures are for the comparison branch (the database test passed); the last column gives the history fallback
where it differs. Pending figures are the same on both branches.

## V1–V8

| | Case | New | Pending | By | If the test fails |
|---|---|---|---|---|---|
| V1 | Ranger into empty seat 1, moved to empty seat 2, Pike into seat 1 | **2** | 2 (as today) | D4163 — two seats differ from what you last saw; D4165 — each person put in counts once | 2 — people are counted by net result, not by joined steps (design §9.2) |
| V2 | Ranger and Pike swap inside one list | **1** | 1 (as today) | D4165 — a list reordered counts once | 1 (design §9.3) |
| V3 | Pike replaces Ranger, the only person, and the start moves | **2** | **2** (today 1) | D4166 — a replacement is one, a time change always separate; the one-person fold ends | 2 |
| V4 | Pike added to Tuesday's meeting, then the meeting moved to Thursday, both by Hex | **Tue 1, Thu 1** | Tue 1, Thu 1 | D4165 — a whole item gone, a whole item arrived, each once with everything on it; D4147 | Tue 1, Thu 1 (D4147: the move and what rode with it count once) |
| V5 | Only Thursday of a Monday–Thursday leave moved to Friday | **1 on each of Mon–Fri; 1 for the week** | 1 on each published day | D4163 — Monday to Wednesday print a different end date from what you last saw (the printed end date already counts in pending); D4165 — the times of one item, once | 1 each — needs a new history line for the changed end date (design §9.4; its words to him first) |
| V6 | "No OIL earned" switched on, then off, no Undo | **nothing** | nothing | D4163 — "switched on and off" counts nothing; both presses stay in "All changes" | 1 — one detail touched (a put-back by hand counts there) |
| V7 | A warning hidden, then the time changed so the clash is gone | **1** — the time | 1 — the time | D4163 — the hide has left no difference: there is no warning for it to hide; the hide stays in "All changes" | 2 — the hide is a line of its own until marked seen |
| V8a | SODB renamed and given a red box | **1** | 1 (as today) | D4165 — an item's words and marks count once together | 1 |
| V8b | Two written notes on the schedule swap places | **1** | **1** (today 2) | D4165 — a list reordered counts once (the build pairs notes by their own id; today they compare by position) | 1 |

All eight are **answered** — none stays open. Each matches column A at the foot of his five-decision page.

## R40–R46

| | Reading | Now | By / why |
|---|---|---|---|
| R40 | Hex rewords Monday's note and adds Pike; Saber drags it to Wednesday: "2 new" there. Reworded and dragged by Hex himself: 1 and 1. | **Answered.** Wednesday 2 (the words once, Pike once); taking someone off also once. Hex's own reword-and-drag: Wednesday 1, Monday 1. Reworded twice: 1; back to the first words: nothing. | D4165 (words together once, each person once); D4151 (M1); D4163 (put back counts nothing); D4146 (it follows the note). |
| R41 | What follows a note: its words, its people, their order, and the entries for adding, moving or removing it; Monday keeps its day remark and the order of Monday's notes. | **Count: answered** — the note is one item, so everything on it is compared where the note is now; Monday's own title and the order of Monday's notes are Monday's. **Listing: OPEN** — which day's history lists each entry is not touched by the new rulings and still waits for his "fine". Recommendation unchanged. | D4163, D4146 for the count. |
| R42 | An old demo entry that cannot be matched to a note stays on its old day with no date note. | **OPEN** — listing only; the new rulings do not touch it; no number depends on it any more on the comparison branch. Recommendation unchanged (keep). | — |
| R43 | The words under an earlier entry: "Note was on Mon 13 Jul". | **OPEN** — words only, untouched. Recommendation unchanged (keep). | — |
| R44 | Tuesday's date in Thursday's bubble: under the filing and the remark, never under the move; last three entries on a phone. | **OPEN** — the bubble's look, untouched. Recommendation unchanged (keep). | — |
| R45 | Undo, another week, deletion. | **In part answered, one part OPEN.** Saber drags the note and presses Undo: the wording is back on Monday, "1 new" there; Redo, Wednesday — **answered** (D4163: the note is compared where it is now). A move to next week: only next week counts the wording — **answered** (same). Hex's own Undo or Redo of his wording: counted by what is left different — **answered** (D4163). **If Saber deletes the note herself: OPEN** — comparison finds nothing left to compare, and counting Hex's wording there would be an exception to it (Astra's point). My design counts nothing; his page told him it "still counts where the note last was". `open.md` Q1. The listing parts (each day left lists its own move away; Undo and Redo sit beside their change) — **OPEN**, untouched, recommendation unchanged. | D4163; the exception is his to make. |
| R46 | The meeting's name after deletion: "Planning was on Tue 14 Jul" under Hex's remark, the name as it was when the entry was written. | **OPEN** — words in the history, untouched; the builder still reports how the name is kept after deletion. Recommendation unchanged (keep). | — |

## What goes back to him from round 11

- One real question: R45's own-deletion case (`open.md` Q1 — it also covers a meeting you delete).
- One "fine": the listing readings R41 (listing), R42, R43, R44, R45 (listing), R46 — none changed by his five
  answers; `open.md` asks for it in one line.
