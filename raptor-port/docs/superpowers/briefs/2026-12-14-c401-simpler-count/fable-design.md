# A simpler "N new" count — design for his D4029 (a fresh Fable 5.2 helper, chat 401, 14 Dec 26)

Read-only work: nothing run, nothing edited, no test written. Read: the scheduler page §History and undo; the full rows
of D170, D118, D172, D3461, D3462, D3465, D3466, D3501, D338, D3954–D3957, D3959, D3964, D4028, D4029; the 12 Dec
design; round 4's three reads whole and round 3's findings; `state/changes.ts` whole, and `engine/editlog.ts` and
`ui/changesmodel.ts` as far as the line shape, the step ids, the listing and the item grouping.

## 1. The rule

**In one sentence he could say back:** *"N new" is how many things other people did on that day that I have not looked
at yet and that still stand — something they took back again counts nothing — and it goes the moment I open the day's
changes window.*

**Why this shape.** Every one of the 19 faults of rounds 3 and 4 came from one cause: the count kept its own private
picture of the day ("what you last knew, place by place", rebuilt by replaying the history), and that picture drifted
from the lines the changes window lists. The new count has no picture of the day. It is worked out **from the same
lines the window lists as new**, by throwing away the ones that were taken back. So it can never count something the
window does not list, and opening the window (D4028) always clears it.

**The exact rule (for the builder and the red team).**

Words: a *line* is one change-history line. A line is *known* to you when it is yours, or no person made it, or you
have seen it (a changes window that listed it was opened, or it is from before your account began) — exactly today's
`isNewToMe`, unchanged. Otherwise it is *unseen*. An *action* is one step as Undo knows it (the line's `step`; a line
with none is its own action).

1. **Which day a line is on:** the dates stored on the line, nothing else (`rowTouches`). An Undo's or Redo's line is
   on every day of the lines of the action it took back or brought back. One function answers this for the window's
   list, the History bubble and the count. (Fix round 4's "D1" — listing an input's old lines on the days the input
   stands on now — is taken back out.)
2. **Taken back by Undo (any kind of change).** For an action S, "stands now" is read from its Undo and Redo lines
   (undone or not — `undoneSteps`, already built).
   - S's own unseen lines count only while S stands now.
   - The newest Undo or Redo line of S counts only if it is unseen, at least one line of S's chain is known to you, and
     S's state after the last line you know differs from its state now (you saw the change, then it was undone: 1;
     you saw it undone, then it was redone: 1).
   - Everything else in the chain is dead. An Undo whose action is no longer in the kept history is an ordinary line.
3. **Taken back by hand (a puck or a typed box only).** Take the lines that carry a place and a before/after value of
   their own (`key`, `from`, `to` — a seat, a duty or ground or sim place, a time, a remark, a note), minus those dead
   by 2. Group them by cell: the day and the place (a man in a crowd: the crowd and the man, as `personPlace` does
   today). In history order, the *tail* is the lines after the last one known to you.
   - tail empty → nothing (this is D3955: you set the place last);
   - the tail's first "before" equals its last "after" → all dead (moved and moved back; typed and typed back);
   - otherwise only the tail's **last** line is live (earlier ones no longer stand).
4. **Every other unseen line** not dead by 2 is live: an input filed, changed, rejected, accepted or deleted; a row
   added or removed; a formation cancelled or restored; a sign-off signed or cleared; a publish or a withdrawal; a
   warning hidden; a Leave War or Quals line. No put-back by hand is looked for here.
5. **What one count is.** Each live line belongs to one unit: the input it is about (its group, else its own id) when
   its action is about an input; otherwise its action. All live lines of one Undo chain are that action's unit.
6. **The numbers.** A day's "N new" = the units with a live line on that day. The admin's clock number = the units
   with a live line in the loaded week, each once. The gold dot inside "N pending" = that day's "N new" is above 0.
   The heading stays D3501's: "N pending", else "N new", else the History button.
7. **The "OG" corner tag:** a puck wears it when the live line of its cell is someone else's and put that man there.
8. **When it stops counting:** when its lines are seen (D4028: a changes window that lists them is opened), when it is
   undone, when the cell is put back, or when you change that same cell yourself.
9. **If the rule cannot classify a line, the line counts 1 while unseen.** It fails towards showing, never hiding.

Tests that must hold for any sequence of actions (Fable's round-4 random-run tool can check them):
(a) a day's count above 0 ⇒ its window lists a line marked new; (b) after that day's window is opened, the day reads
0, and no other day's count rises; (c) after the week's window is opened every day reads 0; (d) the same after a reload.
(b) is true by construction: a live line is always unseen, and opening the day's window marks every line on that day.

## 2. Why it is simpler

**What it no longer needs**
- The three saved fields added on this branch — `pl` (a line's place), `pv` (its value), `boxes` (the four sign-off
  boxes after every line): not written, not read. Nothing new is saved; the "seen" row is unchanged.
- The replay of an input: whether it stands on a day, its dates, where it is filed, its people.
- The replay of the sign-off boxes, and the memo keyed on what the boxes show.
- Whether a hidden warning still stands (and the engine's merged-warning fields added for it, if nothing else reads them).
- Pairing a lone "off" with a lone "on" into a move, and the 1.5-second pairing rule for the count: a move is one
  action, so it is one.
- The second list of "which days an input's lines belong to" (the cause of four findings by itself).

**Rounds 3–4, case by case** (round 4's numbering from the brief)

| Case | Under the new rule |
|---|---|
| 4.1 a rejected meeting moved to another day counts there with nothing listed to clear | **Cannot happen** — the count is made from listed lines. Tuesday reads "1 new" (the move), listed, cleared on opening. |
| 4.2 sign-off boxes stored only for the loaded week | **Cannot happen** — no boxes stored. A new signature is an unseen line: 1. |
| 4.3 a known line whose stored box equals the replay | **Cannot happen** — same. |
| 4.4 my own change and its put-back stop an unseen signature counting | **Cannot happen** — the signature's line is unseen, so it counts. |
| 4.5 overseas duty rejected, then put back under Unavailable | **Still reads differently, by rule:** "1 new" (two actions on one input, one count); ideal is nothing. Listed; clears. |
| 4.6 a line from another week filed under the wrong weekday | **Cannot happen** — a line is listed only on its own stored days. |
| 4.7 History's bubble does not show a line the window lists | **Cannot happen** — one rule for bubble, window and count. |
| 4.8 the week's clock loses a person added while a meeting gains a day | **Cannot happen** — one save of one input is one count: Thu 1, Fri 1, clock 1, the same unit. |
| 4.9 delete + Undo of a rejected input reads "1 new" | **Cannot happen** — Undo cancels by the action's own id, no values compared. |
| 4.10 a remark on a leave approved on the Leave War, four ways | **No wrong day possible; the number can still differ from the ideal.** The remark counts on the day it was written. (a) Saber deletes the leave herself: Tuesday still "1 new" until opened. (b) Hex deletes it: "1 new" (one input). (c) Hex moves it: Tuesday 1 or 2, Thursday 1 (a war move files the leave under a new id — not checked which). (d) Saber moves it: Tuesday "1 new", Thursday nothing. |
| 4.11 his own remark on a two-day meeting someone moved | **Settled by rule:** the move is on every day it left or reached, each "1 new", until one of those days' windows is opened — which clears all of them (D338 (5)). |
| R3: "Mark all as seen" leaves an empty list with "1 new" (three readers) | **Cannot happen.** |
| R3: a meeting moved under Unavailable goes unnoticed | **Cannot happen** — unseen line, counts. |
| R3: editing a remark again erases the change on the day left behind | **Cannot happen** — nothing is remembered per input. |
| R3: a hidden warning counts on after its man or row goes | **Cannot mis-net** — a hide is a line: 1 until seen. |
| R3: an earlier Undo makes the same signature count again | **Cannot happen.** |
| R3: a box signed again as you last knew it, after your own change and Undo | **Reads differently, by rule:** cleared and re-signed by hand, unseen: "2 new"; ideal nothing. |
| R3: an input someone moved, which you then change yourself | **Reads differently, by rule:** their move stays "1 new" until opened (rule 3 is for pucks and typed boxes only). |

**What can still be "wrong", honestly**
- A put-back **by hand** of anything that is not a puck or a typed box is not noticed (rule 4): it reads as the
  actions that happened. An Undo of the same thing is always noticed.
- A change counts on the day it was **made on**, even if its input has since moved to another day.
- The number counts **actions**, not differences: a swap is 1, a template applied is 1 (the window lists all its lines).
- Hex moves a man A → B → C, unseen: "2 new" (two actions that both left a mark); the 12 Dec design read 1.
- You saw a change; Hex undid it, then made the same change again by hand: "2 new"; ideal nothing.
- A change that writes no history line (a ▲/▼ reorder, sign-offs emptied by a content change) is not counted by
  itself — as today; the content change that emptied the boxes is.
- In every one of these the day is listed, and opening its window clears it. None can strand a count or hide a
  standing change you have not seen.

**Considered and not recommended**
- *Unseen lines with only Undo cancelling* (the smallest possible rule): a puck dragged and dragged back reads
  "2 new" — against three of his rulings (D118, D3461, D3462). Rule 3 costs little: it reads values off the lines
  themselves, and moves, crowds, swaps and replacements are the one area where rounds 3 and 4 found nothing.
- *Counting the window's bold item headings marked NEW*: a move is two headings (the place left and the place
  reached), against D118's "a move 1".
- *A saved copy of each day per person*: not drafted — he answered "B" alone (D4029's reading).

## 3. His rulings, one by one

| Ruling | Under the new rule | |
|---|---|---|
| D170 — new to you until seen, your own view only | The same | SAME |
| D170 — "counted as a published day's pending is" | Counts actions that stand, not the net difference | **DIFFERENT** — E1, E2 |
| D118 — a move 1; moved back nothing; a new puck in a crowd counts; the count is a button | The same | SAME |
| D172 — the "OG" corner tag on a changed puck | The same pucks; the tag goes when the change is seen | SAME |
| D3461 — a change and its Undo, or a move put back by hand: no count; the window lists both lines; three changes, one undone: 2 | The same | SAME |
| D3462 — the same when someone else made both: no "N new", no gold dot | The same | SAME |
| D3466 — a change you had seen, put back by someone else by Undo or by hand: "1 new" | The same, for every kind of change | SAME |
| D3466 — "a change and its put-back you never saw show nothing" | Undo: nothing. By hand: nothing for a puck or a typed box; otherwise it counts | **DIFFERENT** — E3 |
| D3466 — "a put-back you make yourself shows nothing new" | Nothing for a puck or a typed box; otherwise their change stays new until you open the window | **DIFFERENT** — E4 |
| D3466 — a seen sign-off then cleared: 1; a Redo of a change you saw undone: 1; members too | The same | SAME |
| D3501 — one place: "N pending", else "N new", else the History button | The same | SAME |
| D338 (2) one count a day, gold dot when something pending is new | The same | SAME |
| D338 (4) a move put back reads as two lines in the window | The same | SAME |
| D338 (5) a leave over several days lights each; seen on one clears all | The same | SAME |
| D338 (6) someone given access later starts with nothing new | The same | SAME |
| D338 (7) a Quals change is on the day it was made | The same | SAME |
| D338 (1), (3), (8)–(11) | Not touched by the count | SAME |
| D3954 — your own change that someone else puts back (or changes further): "1 new" | The same — their line is unseen | SAME |
| D3955 — a place they changed that you then change yourself is not new; the place their change left still counts | The same for a seat or a typed box (his card's case). For an input they changed and you then change: still "1 new" until opened | SAME (note) |
| D3956 — one changed input counts once | The same, and further: every unseen change to one input is one count | SAME |
| D3957 — a day someone else published, not looked at since: "1 new" | The same — the publish is one unseen action | SAME |
| D3959 — the History button on View-only Sched's issued face | Not touched | SAME |
| D3964 — "N new" in "N pending"'s colours | Not touched | SAME |
| D4028 — opening the changes window marks as seen | The rule is built on it | SAME |
| D3465 — see what changed since you last saw it, and what the previous scheduler did | The same; every line stays in the window | SAME |

**Of the 15 rulings, 13 read the same in full; 2 read differently in part** — D170 (one clause) and D3466 (two
clauses), three clauses in all, one family: bulk actions, and what is not a puck or a typed box.

### The worked examples (Saber reads; Hex is the other scheduler; Ranger a member)

**E1 — a swap (D170's "counted as pending is").** Tuesday, not yet published. Hex drags Viper onto Bane's seat in the
0800 wave; the two swap. Saber has not looked.
- As ruled today: Tuesday's heading reads **"2 new"** (a swap is two, as "2 pending" would be).
- The new way: **"1 new"** — one thing Hex did. The changes window lists both men's lines, as now.

**E2 — a template (the same clause).** Hex applies a saved template to Wednesday; forty boxes fill.
- As ruled today: one for each box changed — **many**. The new way: **"1 new"**; the window lists every line.

**E3 — a put-back by hand of something that is not a puck (D3466's second clause).** Tuesday. Hex cancels the Viper
formation, thinks again, and restores it with the same button — no Undo. Saber saw neither.
- As ruled today: Tuesday shows **no count**, only the History button.
- The new way: **"2 new"**. Saber taps it, the window lists "cancelled" and "restored", and the count is gone.
- Had Hex pressed Undo instead: no count, both ways.
- The same reading for: a row added then deleted by hand; a sign-off signed then cleared (2); a warning hidden then
  shown. An input filed then deleted, or rejected then accepted, reads **"1 new"** (one input, one count).

**E4 — you put it back yourself (D3466's third clause).** Tuesday. Hex cancels the Viper formation; Saber has not
opened the changes window; Saber restores it herself.
- As ruled today: **no count**. The new way: **"1 new"** (Hex's cancel is still unseen) until Saber opens the window.
- A puck is unchanged: Hex moves Bane from MET to SODB, Saber drags him back herself — no count, both ways.

**Draft of the ruling lines as they would have to read** (a draft only; Astra writes the rule words):
- For the page's count line (now citing D170, D118, D3461, D3462, D3466, D3954): *A day not yet published shows the
  "N new" of what other people did on it that you have not seen and that still stands: one action one, a move one, a
  swap one; all unseen changes to one input, one. A change and its Undo count nothing, whoever made them; a puck moved
  back, or a box typed back, to what you last knew counts nothing, whoever put it back; the changes window still lists
  every line.*
- For D3466's second and third clauses: *A change put back by hand that is not a puck or a typed box — a formation
  cancelled and restored, a row added and deleted, a sign-off signed and cleared — counts as the actions made, until
  you open the changes window.*
- D3954, D3955, D3956, D3957 stand as written.

## 4. "Mark all as seen"

**Recommend: the button goes.** The case that decides it: Saber taps Tuesday's "3 new". Under D4028 the three are
marked seen as the window opens, so the button is grey every time anyone could reach it. It could only ever light for
a change that arrives while the window is already open — and the same rule covers that: what the window lists as new
is seen.

Two things the build of D4028 must then get right (put to him as questions 5 and 6):
- the NEW tags inside the window must not vanish in the instant it opens, or he cannot tell which lines brought him;
- the clock opens the whole week, so one tap clears every day's "N new".

## 5. Questions for him

**Q1. Take the simpler count?**
*When:* every time a scheduler opens a week someone else has worked on — daily.
- **A (recommended):** yes — "N new" is what others did on the day that you have not looked at and that still stands;
  a change and its Undo, or a puck moved back, counts nothing. Three readings change (Q2, Q3). It cannot show a count
  the window cannot clear, which is what four fix rounds could not stop.
- B: no — a fifth fix round of today's count.

**Q2. Something that is not a puck, put back by hand.**
*When:* Hex cancels a formation (or adds a row, or signs a box) and then reverses it with the same control instead of
Undo, before you look — now and then, not daily.
- **A (recommended):** it reads as what happened — "2 new" — and clears when you look. The app does not guess.
- B: it reads nothing, as a puck does. The app must then work out a put-back for every kind of thing — the part that
  kept breaking.

**Q3. One action that changes several things.**
*When:* Hex swaps two men with one drag, or applies a template to a day — a swap several times a day, a template weekly.
- **A (recommended):** one action, "1 new"; the window lists every line of it.
- B: one for each thing changed (a swap "2 new", a template about "40 new"), as "N pending" counts.

**Q4. Does "Mark all as seen" leave the changes window?**
*When:* every time the window is open.
- **A (recommended):** yes — opening already marks them seen, so it would always be grey.
- B: keep it, grey, for a later use.

**Q5. When you tap "3 new", when do the NEW tags in the window and the "OG" tags on the pucks go?**
*When:* every time you open a day's changes.
- **A (recommended):** the heading's count goes at once; the tags stay as they were until you close the window, so
  you can see what brought you.
- B: everything goes the moment the window opens.

**Q6. The clock at the top opens the whole week. Does that mark the whole week seen?**
*When:* Monday morning, Saber takes over a week Hex planned, taps the clock, reads Monday's lines and closes.
- **A (recommended):** yes — one rule: what the window listed is seen. Tuesday to Friday then show no "N new".
- B: no — the week's list marks nothing; a day's "N new" goes only when that day is picked.

## 6. The cases a picture must show

Set-up for all: a built app opened at `/` (not `?fresh=1` — signing out reloads and that flag loses the world). Sign
in `ad` / `a` (Saber). Admin → Users: add a second admin, callsign Hex, any password. Use a week with no day
published. Each case: Saber first opens the week's changes window (so nothing is new), signs out; Hex signs in, does
the steps, signs out (an Undo must be pressed before Hex signs out — the Undo list clears at sign-out); Saber signs
in; picture the day's heading, then the window opened from it, then the heading again.

Today's app cannot draw the new way's numbers — those are drawn on the picture, the place marked.

| # | Shows | Hex's steps | Heading: as ruled today → new way |
|---|---|---|---|
| P1 | The everyday case, unchanged | Tue: drag Bane from MET to SODB | "1 new" → "1 new"; after opening: History button |
| P2 | Undo, unchanged | Tue: drag Bane to SODB, press Undo | no count → no count; window lists both lines |
| P3 | Puck by hand, unchanged | Tue: drag Bane to SODB, drag him back | no count → no count |
| P4 | E3 — the different one | Tue: cancel the Viper formation, restore it with the same button | no count → "2 new" |
| P5 | E4 | Tue: cancel the Viper formation. Then Saber, without opening the window, restores it | no count → "1 new" |
| P6 | E1 | Tue: drag Viper onto Bane's seat so they swap | "2 new" → "1 new" |
| P7 | E2 | Wed: apply a saved template | many → "1 new"; window lists all lines |
| P8 | Sign and clear by hand | Thu: sign CUR CK, clear it | no count → "2 new" |
| P9 | One input, two saves (D3956, unchanged) | Tue: change Ranger's dentist time; then add a remark to it | "1 new" → "1 new" |
| P10 | A change stays on the day it was made | Tue: add a remark to Ranger's meeting. Then Saber moves the meeting to Thu without opening the window | Thu "1 new" → Tue "1 new", Thu nothing |
| P11 | Moved twice (no ruling of his; the 12 Dec design read 1) | Tue: drag Bane MET → SODB, then SODB → MASS BRIEF | "1 new" → "2 new" |
| P12 | The button going (Q4) and the tags (Q5) | as P1; picture the open window | button grey; NEW tag still on the line |

## 7. Risks, and what I did not check

- **Nothing was run.** Every number above is reasoned from the rule and the code read, not seen on screen.
- **One action = one step** rests on the history's `step` id: lines kept inside one command share it (read in
  `engine/editlog.ts push`). Not checked: that a swap, a template, an input's save with its re-landed row, and a
  Leave War or Quals change are each one command. Where one is two, it reads 2 — P6, P7, P9 will show it.
- **The cell rule (rule 3) is the one place a count can be wrongly hidden**: it cancels when two lines are judged the
  same cell. It leans on what exists and held through four rounds (crowd identity, the history's keys being re-pointed
  when rows renumber) — the red team should attack exactly this: rows deleted or reordered between a move and its
  move-back; a man off and back into a crowd; a box typed back with different spacing.
- **A war move files the leave under a new id**; whether its lines fold into one count with the old id's is not checked.
- **Taking fix round 4's "D1" back out** means an input's older lines are listed only on the days they were written
  for. That is the design, but it undoes something round 4 built on purpose; the tests of that round that hold it
  must go with it, named.
- **The engine's merged-warning change (round 4's "D6")** was made for the count; whether anything else now reads it
  was not checked — leave it unless proven unused.
- **A first sign-in on a seeded account** reads every other person's standing action as new (large numbers once), as
  today; one opening clears it.
- **History limits, as today:** past 2,000 lines the oldest leave; an Undo whose change has left counts 1 until seen
  (the old design read nothing). "Clear edit history" leaves nothing new.
- **Between devices** nothing changes: until the database, another device never sees these lines.
- **D172's tag going on opening** (Q5) is a consequence of D4028, not of this count; it needs his look either way.
- The window's own words and numbers ("entries", the NEW tags on a cancelled pair) are the next round's, as before:
  a never-seen change and its Undo show no count in the heading and both lines still tagged NEW in the window —
  D3462's recorded reading, unchanged.
- Not opened: `ChangesWindow.tsx`, `docs/ui-contracts.md`, `docs/data-schema.md`, the round-3 proofs' test bodies.
