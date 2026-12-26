# A simpler "N new" count — design v2 for his D4029 (a fresh Fable 5.2 helper, chat 401, 14 Dec 26)

Revision round 1, after two blind red-team reads (`D:/raptor-work/401/redteam/opus.md`, 10 findings; `astra.md`, 16).
Read-only: nothing run, nothing edited. Beyond v1's reading I opened `engine/editlog.ts logEdit` / `logAction`, the
`pl` / `pv` writers (`state/changelines.ts`, `ui/board.ts`, `ui/oilsign.ts`) and `state/changelines.ts logReversed`.
I did not re-verify each reader's code claim myself beyond those; the host confirmed Opus 1 and 8.

**What changed from v1, plainly.** v1 said "nothing stored, cells by key only, one count per action". Both readers
showed that hides standing changes. v2 keeps the core — the count is made only from the unseen lines the window
lists, and nothing is replayed — but:
- a cell is the place **and its field**, read from what the lines already carry on this branch (`pl`, `pv`);
- **every** kind of line with a place gets the put-back rule, not only pucks and typed boxes;
- an Undo or Redo is treated as the put-back it is, on the places of the action it reversed;
- one count is counted **as "N pending" counts** (a move one, a swap two), not per action.

So v2 is less new than v1 claimed: it is the 12 Dec design's "what you knew against now, per place" with the four
things that kept breaking taken out (§2). It is still much smaller than today's count.

## 1. The rule

**In one sentence he could say back:** *"N new" counts what other people changed on that day that I have not looked at
yet and that is still different from what I last knew — anything put back, by Undo or by hand, counts nothing — counted
the way "N pending" counts, and it goes when I open the day's changes window.*

**The exact rule.** A line is *known* when it is yours, nobody's, or seen (`isNewToMe`, unchanged); else *unseen*.

1. **A line's days** are the dates stored on it, nothing else (`rowTouches`) — one function for the window's list, the
   History bubble and the count. (Fix round 4's "D1" re-listing is taken out.) **One Undo or Redo press** may write
   several lines (one per run of days, one per squadron): they are one press, known as soon as any one of them is known.
2. **Each line is a change to one cell.** The cell, first that fits:
   - a day note: its permanent id (`pl` `note:<rid>`), its public / scheduler-only switch (`isPubSwitch`) a cell apart;
   - a keyed line with a field (`pl` `role`, `fly`, `wave`): day + key + field;
   - a man in a crowd: day + crowd + man, its value the position he holds ('' when off); a crowd line naming two men
     (a replacement) is two changes — one man off, one man on;
   - any other keyed line: day + key;
   - a keyless line with `pl` (`cx:`, `row:`, `hide:`, `sign:` — with its day; `inp:<iid>…` — the input's, no day):
     that place; one man into or out of an input is a crowd change (input + man);
   - anything else: a cell of its own (not there → there).
   The before and after are `pv` where the line has it (a wave's full value, an input's fields), else `from` / `to`;
   typed words are compared as the editor compares them (spacing folded).
3. **An Undo or Redo press** adds, on every cell of the lines of the steps it names, the reverse change (Redo: the
   change again), at the press's place in the history, known or unseen as the press is. If none of those steps has a
   line in the kept history: the press counts nothing — unless the history is at its 2,000 limit, then it is a cell of
   its own.
4. **A publish line** also sets that day's four sign-off cells to empty, and that emptying is **not** reversed by the
   publish's Undo (the app does not give the signatures back).
5. **The tail rule, per cell.** In history order, the tail is the changes after the last one known to you.
   - empty → nothing; the tail's first "before" equals its last "after" → nothing (put back);
   - otherwise the cell is **new**, carried by the tail's last change (its line, or its press's lines).
   Both ends come off unseen lines themselves. The live schedule is never read.
6. **A removed thing takes its details with it:** when a row's or an input's own cell ends "not there", the cells of
   its boxes, seats and fields count nothing — the removal itself is the change (or is known). When it is new as
   "arrived", its details fold into it.
7. **One count** (as pending's units): each new cell is one, except — a man off one place and on another the same day
   is one move (no step or time test; a swap stays two; a replacement in a seat is one cell, so one); all new cells
   of one input's own details are one; a man into or out of an input is one each (and pairs into a move).
8. **The numbers.** A day's "N new" = the units with a carrying line on that day. The clock = the units in the loaded
   week, each once. The gold dot in "N pending" = that day's "N new" above 0. The heading stays D3501's.
9. **The "OG" tag:** a puck in a seat (or crowd place) whose cell is new, where the carrying change is someone
   else's and put him there — an Undo or Redo included, since it carries the places it reversed.
10. **A line the rule cannot classify is a cell of its own and counts 1 while unseen.** Towards showing, never hiding.

**Tests for any sequence** (Fable's round-4 random-run tool): (a) a day's count above 0 ⇒ its window lists a line
marked new; (b) after the day's window is opened and the marking saved, that day reads 0; (c) after the week's window,
every day reads 0 (if Q7 is confirmed); (d) the same after a reload. v1's "no other day's count rises" is withdrawn:
seeing the first half of a change-and-put-back on one day can truthfully make the other day read "1 new" (D3466).
If the "seen" save is refused, the count stays — the open must check `markSeen`'s result.

**What must be saved.** No new field. `pl` and `pv`, already written on this branch, are kept and read; `boxes` (round
4) is dropped. Three writers must write a value they do not write today:
- where an input is filed (`pv` of the "filed" line) as the place it shows in (automatic and chosen Unavailable the same);
- the Leave War's own lines (approved, moved, deleted, approval taken back) carry the leave's place, as an input's do;
- a crowd line lets the position reached be read (not checked whether an "add at the end" line records it; if not,
  such a return never cancels — it over-counts, safely).

## 2. Why it is still simpler

Taken out, against today's count:
- **Reading the live schedule** for "now" (sign-off boxes shown, live cells, live inputs, warnings standing).
- **The saved `boxes`** and the sign-off replay. A sign-off is its own lines plus the publish's emptying.
- **Per-day presence of an input** (dates × filing × rejection, replayed). An input's cells are the input's; they count
  on the days stored on their own lines.
- **The second listing rule** (an input's old lines re-listed on the days it stands on now).
- **"What you last knew" carried across lines** — the comparison uses the unseen lines' own before and after.

**Rounds 3–4, case by case**

| Case | v2 |
|---|---|
| 4.1 rejected meeting moved; count with nothing listed | Cannot happen — every count is carried by a listed unseen line. Thu 1, Tue 1 (one input). |
| 4.2, 4.3 stored boxes | Cannot happen — none stored. |
| 4.4 own change and put-back stop an unseen signature counting | Cannot happen — the signature's own line is the tail. |
| 4.5 overseas duty rejected, put back under Unavailable | Nothing, once the "filed" value is written as shown (above); else "1 new", cleared on opening. |
| 4.6 wrong weekday, 4.7 the bubble | Cannot happen — one listing rule, stored dates. |
| 4.8 clock loses a person | Cannot happen — one unit list. Reads Thu 2, Fri 2, clock 2 (the reader expected Fri 1: the person's line is stored on both days). |
| 4.9 delete + Undo of a rejected input | Nothing — the Undo reverses the delete's own cell. |
| 4.10 remark on a Leave War leave | Right once the war's lines carry the leave's place (rule 6): (a) nothing; (b) 1; (d) see Q2. (c) depends on the new id a war move gives — not checked. Without that writer change: over-counts, cleared on opening. |
| 4.11 own remark on a meeting someone moved | The move is new on every day its line is stored on — Q3. |
| R3: a count "Mark all as seen" cannot clear | Cannot happen. |
| R3: moved under Unavailable unnoticed; a remark edit erasing another day | Cannot happen. |
| R3: a box signed again as you last knew, after your own change and Undo | Nothing — cleared and re-signed is a put-back in the box's cell. |
| R3: a hidden warning whose man or row has gone | Counts 1 until seen or un-hidden (already put to him). |

**Still imperfect, honestly**
- A change that writes **no line** is not seen by the count: a ▲/▼ reorder; sign-off boxes emptied by a content
  change (so an unseen signature goes on counting beside the change that emptied it — Q8); other men shuffling up in
  a crowd.
- A change counts on the day(s) stored on its line, even if its input has since moved (Q2).
- An Undo whose original line has left the 2,000-line history may write no line at all (Astra 8) — a recording gap
  the count cannot mend.
- The one way a standing change could still be hidden is two different things judged one cell. v2 closes the six
  the readers proved; the builder's tests must hold each (§7).

## 3. Disposition of every finding

| Finding | | Reason |
|---|---|---|
| Opus 1 — one key, several fields | Accepted | Cell = key + field; `pv` compared (rule 2). |
| Opus 2 — crowd line naming two men | Accepted | Split into off and on (rule 2). |
| Opus 3 — D3957 reads 5; signatures counting after boxes empty | Accepted; one part a limit | Publish empties the four cells (rule 4): four signatures + publish = 1. Emptying by a content change writes no line — Q8. |
| Opus 4 — Undo of an action with no line | Accepted | Rule 3, with the reader's own exception at the limit. |
| Opus 5 — A → B → C and ✕-then-add are one move (D109) | Changed | Not listed as different: units are now pending's, so both read 1. |
| Opus 6 — D3955 marked SAME wrongly | Accepted | Cancels, rows, inputs now have cells; what remains is marked DIFFERENT (Q3). |
| Opus 7 — puck on an input's row | Accepted | One man in or out of an input is a crowd change; pairs into a move. |
| Opus 8 — a template is one line | Accepted | E2, P7 and the "forty" withdrawn. |
| Opus 9 — questions | Accepted | §5 redone. |
| Opus 10a — one press, several lines | Accepted | Rule 1. |
| Opus 10b — follow-on changes have their own step | Accepted | Units no longer use steps. |
| Opus 10c — one input counted twice | Accepted | The Undo carries the input's cells; one input unit. |
| Astra 1 — deleted note gives another its identity | Accepted | Note cell by its permanent id. |
| Astra 2 — wave named back, still a night wave | Accepted | The wave's full value (`pv`). |
| Astra 3 — MAIN/SPARE, Flies, remarks; "public" | Accepted | Field cells; the switch a cell apart. |
| Astra 4 — back into the crowd at another position | Accepted, one part rejected | Position is the value. "Ignore empty gaps" rejected: gaps closing write no line (`setSlotVal` / `fillSlot` log only the man moved), so it cannot be read; it over-counts. |
| Astra 5 — your own Undo erases what you knew | Accepted | A known press is a known change in the cell. |
| Astra 6 — publish then Undo leaves boxes empty | Accepted | Rule 4: reads 1 when you knew the signatures; nothing when you never saw them. |
| Astra 7 — two Undo lines for one move | Accepted, with a named change | One press, one acknowledgement. The built A1 test's 1,1 → 0,1 → 0,0 becomes 1,1 → 0,0 — as D338 (5) reads for a line over several days. |
| Astra 8 — Undo with no line; "Clear edit history" writes a line | Accepted as a limit; claim corrected | The count cannot count an unwritten line; deriving its date from the book record is a recording fix, recommended, outside this design. Clearing the history writes a line dated today, which is new to everyone else. |
| Astra 9 — Redo without the OG tag | Accepted | Rule 9. |
| Astra 10 — puck between two shared inputs | Accepted | As Opus 7; one move. |
| Astra 11 — a typed box that is an input | Accepted | The input's field is a cell; your own edit ends the tail. |
| Astra 12 — spacing | Accepted | Rule 2. |
| Astra 13 — template baseline | Accepted | As Opus 8. |
| Astra 14 — picture set-up | Accepted | §6. |
| Astra 15 — the SAME tally | Accepted | §4 redone, clause by clause. |
| Astra 16 — bundled questions | Accepted | §5. |

## 4. His rulings, clause by clause

| Ruling, clause | v2 | |
|---|---|---|
| D170 — new to you until seen, your view only | The same | SAME |
| D170 — counted as a published day's pending is | Same units: a move 1, a swap 2, a replacement 1, crowd men one each, an input once. Not checked unit by unit against pending's own list | SAME |
| D118 — a move 1; moved back nothing; a new puck in a crowd counts; a button | The same; back into a crowd at another position counts, as pending counts a changed order | SAME |
| D172 — the "OG" tag | The same pucks, a Redo's included | SAME |
| D3461 — a change and its Undo, or a move put back: nothing; window lists both | The same, for every kind of line with a place | SAME |
| D3461 — "a mixed day counts the ones that stand" (the writer's reading) | A signature whose box a later content change emptied still counts until seen | **DIFFERENT** — E1 |
| D3462 — the same when someone else made both | The same | SAME |
| D3466 — seen, then put back by someone else: "1 new" | The same | SAME |
| D3466 — a change and its put-back you never saw: nothing | The same | SAME |
| D3466 — a put-back you make yourself: nothing | The same | SAME |
| D3466 — a seen sign-off cleared: 1; a Redo of a change you saw undone: 1 | The same; a publish undone after you saw the signatures: 1 | SAME |
| D3501, D3959, D3964 | Not touched | SAME |
| D338 (2), (4), (6), (7) | The same | SAME |
| D338 (5) — a leave over several days; seen on one clears all | The same; now also one Undo press over several days (the built A1 test changes) | SAME (a built test changes) |
| D3954 — your own change put back or changed by someone else: 1 | The same, after your own Undo too | SAME |
| D3955 — a place they changed that you then change yourself is not new | The same for the very detail you changed (seat, box, an input's time). Another detail of the same input stays new | **DIFFERENT** in part — E2 |
| D3955 — the place their change left still counts | The same | SAME |
| D3956 — an input edited and its row count 1 | The same | SAME |
| D3956 — the agent's reading: every unseen change to one input's details is one | Kept, as a reading; a man into or out of it counts one each (D736) | SAME |
| D3957 — a day someone else published: "1 new" | The same, the four signatures before it included | SAME |
| D3957 — the agent's reading: changes before the publish still count across it | The same | SAME |
| D4028 — opening marks seen | Built on it; its reading for the week is Q7 | SAME |
| D3465 | The same | SAME |

**Of the 16 rulings (D3465 included), 14 read the same in every clause; 2 read differently in one clause each**
(D3461's reading, D3955). One more case has no ruling of his and reads differently from the last design: where a
change is shown once its input has moved (E3).

**E1 — a signature, then a change that empties its box (D3461's reading).** Friday. Hex signs CUR CK, then puts
Ranger on a ground row, which empties the box. Saber saw neither.
- As ruled today: **"1 new"** — only the man stands.
- v2: **"2 new"** — the signature's line and the man. Saber opens Friday; both are listed; the count goes.
- Draft line: *A signature you have not seen counts until you look, even if a later change has emptied its box.*

**E2 — you change another detail of an input someone moved (D3955).** Hex moves Ranger's meeting from Wed–Thu to
Thu–Fri. Saber, without opening the changes window, adds a remark to it.
- D3955 read widely: nothing new where Saber touched it. The last design: Wednesday 1, Thursday 1, Friday 0.
- v2: **Wednesday, Thursday and Friday each "1 new"** (the move, one input) until one of them is opened. Had Saber
  changed the dates herself: nothing.
- Draft line: *…is not new to you in the detail you changed; another detail of the same input they changed still counts.*

**E3 — a change, then its input moves (no ruling; the last design's reading).** Tuesday: Hex adds a remark to
Ranger's meeting. Saber, without opening the window, moves the meeting to Thursday.
- The last design (fix round 4): Thursday "1 new". v2: **Tuesday "1 new", Thursday nothing** — the remark is listed
  on the day it was written for; a tap takes Saber to the meeting where it stands now.

## 5. "Mark all as seen", and the questions

**The button: recommend it goes.** The deciding case: Saber taps Tuesday's "3 new"; D4028 marks the three seen as
the window opens, so nothing is left for the button. A change arriving while the window is open (possible only after
the database step) is listed with its NEW tag and marked seen as it is listed — the window is showing it to her.

Not questions any more, because v2 reads as he ruled: a cancel or sign-off reversed by hand (nothing, whoever
reverses it); a swap (2); two drags making one move (1); a template (one line, "1 new", today and in v2).

**Q1. Take this count?**
*When:* every time a scheduler opens a week someone else worked on.
- **A (recommended):** yes — it reads as you ruled in all but the cases of Q2, Q3 and Q8, and a count the window
  cannot clear can no longer happen.
- B: not yet — say what should read differently, and the design is revised before any code.

**Q2. A change was made to an input; the input then moved to another day. Which day shows it?**
*When:* Hex adds a remark to Ranger's Tuesday meeting; later the meeting is moved to Thursday before you look — rare.
- **A (recommended):** the day it was made for (Tuesday). One rule for the count, the list and the History bubble.
- B: the day the input stands on now (Thursday) — the second listing rule that broke in round 4.

**Q3. Someone changed an input; before looking, you changed a different detail of it.**
*When:* Hex moves Ranger's meeting; you add a remark to it from the schedule — now and then.
- **A (recommended):** Hex's move is still new to you; only the detail you set yourself stops being new.
- B: saving an input yourself counts as having seen everything about it.

**Q4. Does "Mark all as seen" leave the changes window?**
*When:* every time the window is open.
- **A (recommended):** yes; a change that arrives while the window is open is listed as NEW and counted as seen.
- B: keep the button; a change arriving while the window is open stays new until it is pressed.

**Q5. After you tap "3 new": the NEW tags inside the window.**
- **A (recommended):** they stay, on the list the window opened with, until you close it.
- B: they go the moment it opens.

**Q6. After you tap "3 new": the "OG" tags on the pucks.**
- **A (recommended):** they stay until you close the window, so the schedule still shows what the list is about.
- B: they go the moment it opens, with the heading's count.

**Q7. To confirm a recorded reading of your D4028:** the clock at the top opens the whole week, so that one tap
marks the whole week seen and Tuesday to Friday lose their "N new".
*When:* Monday morning, taking over a week Hex planned.
- **A (recommended):** confirmed — one rule: what the window listed is seen.
- B: no — the week's list marks nothing; a day's count goes only when that day is picked.

**Q8. Someone signed a box, then a change emptied it, before you looked.**
*When:* Hex signs CUR CK on Friday, then adds a man — whenever a signed day is edited again.
- **A (recommended):** "2 new" until you look (the signature's line and the man).
- B: "1 new" — the app must then save what the four boxes show after every change, the saved field that broke twice.

## 6. The cases a picture must show

**Set-up.** A built app at `/` (not `?fresh=1`). Sign in `ad` / `a` (Saber); Admin → Users: add a second admin,
Hex. A week with no day published. **Before each case** (D4028 is not built): as Saber, open the week's changes
window, press "✓ Mark all as seen", close it, and check every day's heading shows no "N new"; sign out. Hex signs in,
does the steps (any Undo before signing out), signs out. Saber signs in; picture the heading, the window opened from
it, and — after "Mark all as seen", labelled on the picture as "what opening will do" — the heading again. Where v2's
number differs from the build's, it is drawn on the picture and marked.

| # | Shows | Steps | Reads: today's ruling → v2 |
|---|---|---|---|
| P1 | The everyday case | Hex, Tue: drag Bane from MET to SODB | "1 new" → the same |
| P2 | Undo | Hex, Tue: the same, then Undo | no count → the same; both lines listed |
| P3 | Put back by hand, a puck | Hex, Tue: the same, then drag him back | no count → the same |
| P4 | Put back by hand, not a puck | Hex, Tue: cancel the Viper formation, restore it | no count → the same |
| P5 | Publish | Hex, Mon: sign all four boxes, publish | "1 new" → the same |
| P6 | E1 | Hex, Fri: sign CUR CK, then put Ranger on a ground row | "1 new" → "2 new" |
| P7 | E2 | Hex: move Ranger's meeting Wed–Thu to Thu–Fri. Saber, window unopened: add a remark to it | widest reading of D3955: nothing where she edited → Wed, Thu, Fri "1 new" each |
| P8 | E3 (no ruling; the last design's reading) | Hex, Tue: add a remark to Ranger's meeting. Saber, window unopened: move it to Thu | Thu "1 new" → Tue "1 new" |
| P9 | A template | Hex, Wed: apply a saved template | "1 new", one line listed → the same |
| P10 | Moved twice (D109: one move) | Hex, Tue: Bane MET → SODB, then SODB → MASS BRIEF | "1 new" → the same |
| P11 | Q4, Q5 | as P1; the open window | button gone; NEW tag still on the line |
| P12 | Q6 | as P1; the schedule behind the open window | "OG" still on Bane |

## 7. Risks, and what I did not check

- **Nothing was run.** Every number is reasoned.
- **Two things judged one cell** is the only way to hide a standing change. Red-first tests must hold: Opus 1, 2;
  Astra 1, 2, 3 (both sequences), 4, 5, 6, 12 — each reader's sequence as written.
- **Not checked in the code:** how an "add at the end" of a crowd is keyed on its line; whether an input's one-man
  lines carry the man (`pv` of the "people" line is the two lists — the man is their difference); what a withdrawal
  of a published version does to the four boxes; the id a Leave War move gives the moved leave; pending's unit list
  against rule 7, case by case.
- **Three writers change what value they write** (§1); nothing else saved changes. Lines kept before are demo data (D56).
- **Taking round 4's re-listing out** undoes something built on purpose; its tests go with it, named.
- **The engine's merged-warning change (round 4's "D6")** — not checked whether anything else reads it; leave it.
- **The A1 test's expected numbers change** (Astra 7) — named to him in the closing report.
- **History limits:** past 2,000 lines an Undo may write no line (a recording gap); "Clear edit history" writes one
  line, new to everyone else.
- **The window's own words and numbers** are the next round's: a never-seen change and its put-back show no count
  in the heading and both lines tagged NEW in the window (D3462's recorded reading).
