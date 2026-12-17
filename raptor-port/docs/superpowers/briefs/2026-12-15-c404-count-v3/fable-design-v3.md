# A simpler "N new" count — design v3, revised to his D4047, D4048, D4049 (a fresh Fable 5.2 helper, chat 404, 15 Dec 26)

v2 (`raptor-port/docs/superpowers/briefs/2026-12-14-c401-simpler-count/fable-design-v2.md`) revised to the three
rulings of 15 Dec 26. Same structure as v2; every change from v2 is marked **(v3)**. Read-only: nothing run, nothing
edited in the repo. Beyond v2's reading I opened `ui/changesmodel.ts` whole, `state/changes.ts`, `engine/editlog.ts`
(the row type, `rowTouches`, `elogRowsForDates`, `push`, `logEdit`, `logAction`), `state/changelines.ts` (`inputLines`,
`logReversed`, the war's move lines), `ui/oilsign.ts writeSign`, the round-4 reads (Astra's whole, the others' heads),
and the titles of every draft-count test file.

**What changed from v2, plainly (v3).**
- **Nothing is marked seen by opening or reading the changes window (D4047).** Only "Mark all as seen" marks, and it
  marks what that window lists as new — a day's list, or the week's from the clock — for that person. Every "goes when
  I open" in v2 now reads "goes when I press Mark all as seen". This is how the app already works; nothing is built
  for it. v2's questions Q4–Q7 fall away.
- **v2's Q1, Q2, Q3 and Q8 are answered (D4048, D4049)** — all as v2 recommended. §5 now states the answers.
- **Three places where v2's own table gave an answer its own rule does not give — corrected here, named in §2:**
  a box signed again after a change emptied it; a row you worked on that someone else then deletes (rule 6a, kept from
  the build); a hidden warning whose man has gone (v2 had it right, the built test changes).
- **One writer more than v2 listed** must say its place: the "Sign-offs cleared" button's line (it names no box today).
- No new design idea beyond those. Rule 6a is not new: it is what the build already does for his D3954, written down
  because v2's rule 6 would have lost it.

## 1. The rule

**In one sentence he could say back (v3):** *"N new" counts what other people changed on that day that I have not
marked as seen and that is still different from what I last knew — anything put back, by Undo or by hand, counts
nothing — counted the way "N pending" counts, and it goes when I press "Mark all as seen" in a changes window that
lists it. A signature counts until I mark it seen, even if a later change emptied its box.*

**The exact rule.** A line is *known* when it is yours, nobody's, or marked seen (`isNewToMe`, unchanged); else *unseen*.

1. **A line's days** are the dates stored on it, nothing else (`rowTouches`) — one function for the window's list, the
   History bubble and the count. Fix round 4's re-listing ("D1": `elogInputDays`, the extra branch of
   `elogRowsForDates`) is taken out. **One Undo or Redo press** may write several lines (one per run of days): they are
   one press, known as soon as any one of them is known. **(v3, exact):** lines are one press when they stand next to
   each other in the history, are both `undo` or both `redo`, are by the same person and name the same steps.
2. **Each line is a change to one cell** (a few lines change several — named below). The cell, first that fits:
   - a sign-off line (`pl` `sign:<role>`): that day's box; **(v3)** the "Sign-offs cleared" line: all four boxes of its day;
   - a publish or withdrawal line: the day's issued versions (one cell a day, a running list of what stands);
   - a day note: its permanent id (`pl` `note:<rid>`); a note's public / scheduler-only switch (`isPubSwitch`) is a cell apart;
   - a keyed line with a field (`pl` `role`, `fly`, `wave`): day + key + field;
   - a man in a crowd: day + crowd + man, its value the place he holds ('' when off); a crowd line naming two men
     (a replacement) is two changes — one man off, one man on;
   - any other keyed line (a seat, a time, a typed box): day + key;
   - a keyless line with `pl`: `cx:`, `row:` (a line naming several rows changes each), `hide:` / `hide-row:` (by the
     warning's own key) — with its day; `inp:<iid>` (the input is there or not) and `inp:<iid>:<detail>` — the input's,
     no day; an input's people line is one change a man (in, or out), except one man handed to another in an input
     of one, which is one detail;
   - a Blue/Red answer (`fld` `mission-role`): day + its formation;
   - anything else: a cell of its own (not there → there).
   The before and after are `pv` where the line has it, else `from` / `to`; typed words are compared with spacing folded.
3. **An Undo or Redo press** adds, on every cell of the lines of the steps it names, the reverse change (Redo: the
   change again), at the press's place in the history, known or unseen as the press is. If none of those steps has a
   line in the kept history: the press counts nothing — unless the history is at its 2,000 limit, then it is a cell of
   its own.
4. **A publish line** also sets that day's four sign-off cells to empty, and that emptying is **not** reversed by the
   publish's Undo (the app does not give the signatures back). **(v3, exact):** that emptying and the publish count
   as one thing, so a publish taken back after you saw the signatures reads "1 new", not four.
5. **The tail rule, per cell.** In history order, the tail is the changes after the last one known to you.
   - empty → nothing; the tail's first "before" equals its last "after" → nothing (put back);
   - otherwise the cell is **new**, carried by the tail's last change (its line, or its press's lines).
   Both ends come off unseen lines themselves. The live schedule is never read; nothing saved beside the lines is read.
6. **A removed thing takes its details with it:** when a row's or an input's own cell ends "not there", the cells of
   its boxes, seats and fields count nothing — the removal itself is the change (or is known). When it is new as
   "arrived", its details fold into it.
   **6a (v3 — kept from the build, his D3954):** a change you made or marked seen to a detail of a row or an input
   also means you knew that row or input was there at that moment. So a row someone added, that you typed on, and that
   they then deleted reads "1 new" (the deletion) — not nothing. It touches only the "is it there" cell, never another
   detail (D4049: another person's unseen change to another detail stays new).
7. **One count** (as pending's units): each new cell is one, except — a man off one place and on another the same day
   is one move (no step or time test; a swap stays two; a replacement in a seat is one cell, so one); a crowd with the
   same men in another order is one; all new cells of one input's own details are one; a man into or out of an input
   is one each (and pairs into a move); the rows of one "added" or "removed" line are one.
8. **The numbers.** **(v3, exact):** a cell with a day counts on that day; a cell with no day (an input's) counts on
   each day its carrying line is stored on. A day's "N new" = the units so placed on it. The clock = the units in the
   loaded week, each once. The gold dot in the window's day picker = that day's "N new" above 0. The heading stays D3501's.
9. **The "OG" tag:** a puck in a seat (or crowd place) whose cell is new, where the carrying change is someone
   else's and put him there — an Undo or Redo included, since it carries the places it reversed.
10. **A line the rule cannot classify is a cell of its own and counts 1 while unseen.** Towards showing, never hiding.

**Tests for any sequence (v3)** (Fable's round-4 random-run tool, `…/2026-12-14-c397-fix4-reads/proofs/zz-fuzz-fable.test.tsx.txt`):
(a) a day's count above 0 ⇒ that day's window lists a line marked new; (b) after "Mark all as seen" in that day's
window, that day reads 0; (c) after "Mark all as seen" in the week's window, every day and the clock read 0; (d) the
same after a reload; (e) **(v3, D4047)** opening, reading, switching tabs or days in the window changes no count.
v1's "no other day's count rises" stays withdrawn (D3466). v2's "(c) if Q7 is confirmed" and "the open must check
`markSeen`'s result" fall away: nothing is marked on opening; a refused save leaves the count, as today.

**What must be saved.** No new field. `pl` and `pv` are kept and read; `boxes` (round 4) is dropped. Writers that must
write a value they do not write today:
- where an input is filed (`pv` of the "filed" line) as the place it shows in (automatic and chosen Unavailable the
  same) — `state/changelines.ts`, the `filed` line: `filOf(…)` on both sides, as its words already use;
- **(v3)** the "Sign-offs cleared" line (`ui/interactions.ts`) says its place and what the four boxes showed;
- a crowd line lets the place reached be read — **(v3)** read from the line's own key; if a line for "add at the end"
  turns out not to store the place reached, such a return never cancels (it over-counts, cleared by the button);
- the Leave War's own lines (moved, deleted) carry the leave's place — **(v3): not in this build**; they stay cells of
  their own (each counts 1 until marked seen, a move there and back by someone else reads "2 new"). See §7.

## 2. Why it is still simpler

Taken out, against today's count (unchanged from v2): reading the live schedule for "now"; the saved `boxes` and the
sign-off replay; per-day presence of an input; the second listing rule; "what you last knew" carried across lines.

**Rounds 3–4, case by case** — rows whose answer or wording changes are marked (v3); the rest stand as v2 gave them.

| Case | v3 |
|---|---|
| 4.1 a rejected meeting moved; a count with nothing listed | Cannot happen. **(v3)** Astra's sequence (Hunter's unseen remark on Thursday's meeting; Saber rejects it and moves it to Tuesday): Thursday "1 new" — the remark, listed on Thursday; Tuesday nothing. |
| 4.2, 4.3 stored boxes | Cannot happen — none stored. |
| 4.4 own change and put-back stop an unseen signature counting | Cannot happen — the signature's own line is the tail. |
| 4.5 overseas duty rejected, put back under Unavailable | Nothing, with the "filed" value written as shown. |
| 4.6 wrong weekday, 4.7 the bubble | Cannot happen — one listing rule, stored dates. |
| 4.8 clock loses a person | Thu 2, Fri 2, clock 2. |
| 4.9 delete + Undo of a rejected input | Nothing. |
| 4.10 remark on a Leave War leave | **(v3, D4049)** the remark is new on the day(s) it was written for, wherever the leave is now. The built test "the remark is new on Thursday only" changes to the day stored on the remark's line. The war's own move line: a cell of its own (§7). |
| 4.11 own remark on a meeting someone moved | **(v3, D4049)** settled: the move stays new on every day its line is stored on (E2). |
| R3: a count "Mark all as seen" cannot clear | Cannot happen. |
| R3: moved under Unavailable unnoticed; a remark edit erasing another day | Cannot happen. |
| R3: a box signed again as you last knew | **(v3 — v2's row was wrong.)** Where the box was cleared by a *line* (cleared by hand, an Undo of the signature) and signed again unseen: nothing. Where a *change to the day* emptied it (no line is written for that) and it is signed again: the new signature counts — E4 below. |
| R3: a hidden warning whose man or row has gone | Counts 1 until marked seen or un-hidden. The built test "puts a man on, hides his warning, takes the man off: nothing" becomes 1. |
| **(v3)** R2 "A25": a new row you typed on, deleted by someone else | "1 new" (rule 6a). v2's rule 6 alone read nothing. |

**Still imperfect, honestly** (v2's list, with v3's wording):
- A change that writes **no line** is not seen by the count: a ▲/▼ reorder; sign-off boxes emptied by a change to the
  day (settled by D4049: the unseen signature goes on counting); other men shuffling up in a crowd.
- A change counts on the day(s) stored on its line, even if its input has since moved (settled by D4049) — so a
  remark Hex added while the meeting stood in **another week** shows in that week, not on the day the meeting stands
  on now (E5).
- An Undo whose original line has left the 2,000-line history may write no line at all — a recording gap.
- Two different things judged one cell is the one way to hide a standing change; the builder's tests hold each (§7).

## 3. Disposition of every finding

Unchanged from v2's table (26 findings). One addition **(v3)**: Opus 3's "one part a limit" is now his ruling (D4049, Q3).

## 4. His rulings, clause by clause

Unchanged from v2 except these rows **(v3)**:

| Ruling, clause | v3 | |
|---|---|---|
| D170 — new to you until you press "Mark all as seen" in a window that lists it | The same — D4047 restores it in full | SAME |
| D4028 — opening marks seen | Replaced by D4047. Nothing of it is built | — |
| D4047 — opening or reading marks nothing; the button marks what that window lists as new | As built today (`ChangesWindow.tsx`, the one caller of `markSeen`) | SAME |
| D3461 — "a mixed day counts the ones that stand" (the writer's reading) | Answered by D4049: a signature counts until seen though its box was cleared | SAME as ruled |
| D3955 — a place they changed that you then change yourself is not new | Narrowed by D4049: only the detail you set; another detail of the same input stays new | SAME as ruled |
| D3954 — your own change put back by someone else: 1 | The same, a row you typed on and they deleted included (rule 6a) | SAME |
| D338 (5) — seen on one day clears all | The same; one Undo press over several days is one acknowledgement (the built A1 test and the three "C01" tests change) | SAME (built tests change) |
| D4048 — only the window's lines; never the live schedule or a saved copy of the boxes | The rule, as written | SAME |
| D4049 — the day a change was made for; a signature until seen | Rules 1, 5 and 8 | SAME |

**Every ruling now reads the same.** v2's E1, E2, E3 are his rulings (D4049), kept below as worked examples.

**E1 — a signature, then a change that empties its box (D4049, Q3).** Friday. Hex signs CUR CK, then puts Ranger on a
ground row, which empties the box. Saber saw neither. **"2 new"** — the signature's line and the man. Saber opens
Friday's changes window; both are listed; **(v3)** she presses "Mark all as seen"; the count goes.

**E2 — you change another detail of an input someone moved (D4049).** Hex moves Ranger's meeting from Wed–Thu to
Thu–Fri. Saber, without marking it seen, adds a remark to it. **Wednesday, Thursday and Friday each "1 new"** (the
move, one input; the clock 1) until she presses "Mark all as seen" on any of them. Had she changed the dates herself: nothing.

**E3 — a change, then its input moves (D4049, Q2).** Tuesday: Hex adds a remark to Ranger's meeting. Saber, without
marking it seen, moves the meeting to Thursday. **Tuesday "1 new", Thursday nothing**; tapping the line takes her to
the meeting on Thursday.

**E4 (v3) — a box signed again after a change emptied it.** Hex signs CUR CK on Friday; Saber marks it seen. Hex puts
Ranger on a ground row — the box empties — and signs CUR CK again.
- Today's build: "1 new" (the man; the box reads as Saber last knew it).
- v3: **"2 new"** — the man, and Hex's new signature. Both are listed; "Mark all as seen" clears both.
- Why: telling "the box is back as you knew it" needs a saved copy of the boxes, which D4048 rules out; and the second
  signature is one Saber has not seen, on a day that changed (D4049: a signature stays new until marked seen).
- This is the agent's reading of D4048 and D4049 together — **for his word** (§5).

**E5 (v3) — a remark made while the meeting stood in another week.** Hex moves Thursday's meeting to next Tuesday,
adds a remark there, and moves it back to Thursday; Saber saw none of it. This week: **nothing** on Thursday (the two
moves cancel; the remark was made for next Tuesday). Next week, once Saber opens it: Tuesday "1 new", the remark
listed there. Straight from D4049 (Q2, A); round 4 had built the opposite, which comes out.

## 5. "Mark all as seen", and his answers (v3 — replaces v2's §5)

**The button stays (D4047).** Opening or reading the changes window marks nothing. "Mark all as seen" marks what that
window lists as new — the day picked, or the week — for that person only. The NEW marks in the window and the "OG"
tags on the pucks stay until it is pressed. The clock's week view clears nothing by itself. Nothing is built for this.

| v2's question | His answer |
|---|---|
| Q1 Take this count? | **Yes** (D4048) — no fifth fix round of the old count. |
| Q2 A change, then its input moves: which day shows it? | **The day it was made for** (D4049) — one rule for the heading, the window and the History bubble. The agent's reading: that is the dates stored on the change's own line. |
| Q3 Someone changed an input; you then changed a different detail | **Their change is still new**; only the detail you set stops being new (D4049, narrowing D3955). |
| Q4 Does "Mark all as seen" leave? | **No — it stays** (D4047). |
| Q5, Q6 the NEW tags and "OG" tags after tapping the count | Fall away: nothing is marked on opening, so both stay until the button is pressed. |
| Q7 the clock marks the whole week on opening | Falls away: the week's window marks the week only when its button is pressed. |
| Q8 a signature whose box a later change emptied | **Counts until marked seen** (D4049). |

**Open, for his word (v3):** E4 only — a box signed again after a change to the day emptied it reads "2 new" where
today's build reads "1 new". Recommended: accept it (it can always be cleared, and nothing extra is saved).

## 6. The cases a picture must show

**Set-up (v3).** As v2, without its "what opening will do" label: for each case picture the heading, the changes
window opened from it (the count still showing — opening marks nothing), and the heading again after "✓ Mark all as
seen" is pressed.

v2's table stands with these changes **(v3)**: P6, P7, P8 are no longer "today's ruling → v2" differences — they are
ruled (D4049): P6 "2 new", P7 Wed/Thu/Fri "1 new" each, P8 Tue "1 new". P11 becomes "the open window, count still
in the heading, button lit; then pressed — count gone, NEW tags gone". P12 becomes ""OG" on Bane until the button is
pressed". Added: **P13** — E4 (the box signed again: "2 new"); **P14** — E5 (this week nothing, next week Tuesday "1 new").

## 7. Risks, and what I did not check

- **Nothing was run.** Every number is reasoned.
- **Two things judged one cell** is the only way to hide a standing change. Red-first tests hold: Opus 1, 2; Astra 1,
  2, 3 (both sequences), 4, 5, 6, 12 of the design red team — each as written in `redteam-opus.md` / `redteam-astra.md`.
- **Built tests whose expected numbers change (v3)** — each is a ruling's consequence, listed one by one in the build
  plan: the A1 test and the three C01 tests (one Undo press, one acknowledgement); round 4's D1 block (re-listing out);
  its D2 block and round 3's C1 (E4); D4 (D4049); D7 (the hidden warning); D8 (D4049).
- **Not checked in the code:** whether an "add at the end" crowd line stores the place reached; whether a wave's
  "removed" line names the rows under it (if not, a wave removed would not take its lines' details with it — the
  builder checks and reports); what a withdrawal does to the four boxes; pending's unit list against rule 7 case by
  case; how the editor folds spacing; that a tap on E3's line lands on Thursday (it is not changed here — to be walked).
- **The Leave War's own lines (v3):** v2 said they must carry the leave's place. A war move files the moved days as a
  new record, so "the same leave" has no one id to name; I could not settle a safe place for it by reading. Left out
  of this build: such a line counts 1 until marked seen, and a move there and back by someone else reads "2 new"
  where his D3462 says nothing. It can always be cleared. Filed for a later job, named to him.
- **Round 4's engine change for merged warnings (`validate.ts`, `warnhide.ts`)** is left as it is; the count now reads
  only `readHidePlace` from it.
- **History limits:** past 2,000 lines an Undo may write no line; "Clear edit history" writes one line, new to everyone else.
- **One more blind red-team round** (Astra and a fresh Opus) is due on this design before any code (the reading
  recorded with D4048). E4, rule 6a, the publish unit (rule 4) and rule 8's placing are the parts v2's readers have
  not seen.
