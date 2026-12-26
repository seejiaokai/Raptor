# "N new" as A by detail — the design, revised (his D4073, D4074, D4076, D4077, D4079, D4130–D4139, D4141–D4143, D4144, D4146–D4150)

Revised 15 Dec 26 by a fresh Fable helper (Fable 5.2) for chat 414, from the brief `D:/raptor-work/414/design/brief.md`.
It replaces the first design in `raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design/design.md`. Read
only; nothing in the repo was changed or run. Branch read: `claude/draft-count-handover-360` (pull request 965). Astra
builds from this and from `build-plan.md` beside it (D4070). What I did with each finding of the three reads is in
`findings.md`.

**Revised again the same day** after a fresh Opus read this revision blind (`read-opus.md` in this folder; verdict
"build with the listed fixes"). Its eight findings and two notes are taken — the last table of `findings.md` says
where. For it I also opened `engine/publish.ts currentBindNow` (its comment on the OIL part of a signature) and the
"alternating" test in `changes-fresh.test.ts`, and searched the Logic page's files for a history line (none found).

**Revised a third time, 15 Dec 26, for his D4076** (a fresh Fable helper, for chat 414). His answer to Q2 was "D": a
publish, and the signatures it used, count nothing in "N new" — the white ORIG tag says the day is out — even when you
publish the day yourself; other unseen changes still count; an Unpublish before you look reads "1 new". It replaces
D3957 and narrows D4049 and D4074. Changed for it: §1, §2 row 6, §3.1, §3.5 (a publish undone), §3.6's note, **§3.7
(rewritten)**, §5.4, §6.1, §6.2, §7, §10, §11 (cases 22 and 49–55), §12 (Q2 and Q6 answered, kept for the record) and
a new **§13** — what D4076 leaves open, each marked as Fable's reading or as a new question. Opened for it: the full
rows of D4076, D4073, D4074, D4049 and D3957; the scheduler page §History and undo; `changelines.ts boundaryLines`
(**checked:** an amendment going out writes the same "Published — …" line as the Original, and "AL n withdrawn" the
same kind of line as "The Original withdrawn"); the comment at `sched-commit.ts schedPostRestore` (**checked:** an
undone publish empties the boxes of every saved plan of the day, "the same as the Unpublish button"). Nothing was run.

**Revised a fourth time, 15 Dec 26, for his D4077** (a fresh Fable helper, for chat 418). His answer to K1 was "B": the
publish and the signatures it used are never marked NEW and never sit in "New to you"; they are listed under "All
changes" only. He asked why anyone would need to see who signed when the day's four sign-off boxes already show it,
and called "New to you 0" above five lines marked NEW weird. It narrows D170 and D4047 (someone else's change stays
new to you until "Mark all as seen" — not these lines) and replaces this design's reading R5. Changed for it: §1,
§3.5 (a publish undone), §3.7 (its examples, R4, R5 and a new part, "Spent lines"), §6.1, §6.2, §6.3, §7.1, §7.2,
§7.3, §9, §10, §11 (cases 22, 23, 49–55 and the new 56–58), §12 (its opening, Q1's note, the closing line) and §13
(R4, R5, R6; K1 answered, kept for the record; K2 and K3; and a new part — what D4077 leaves open, R7 to R11). Opened
for it: D4077's full row (its rule cell was still being written); `state/changes.ts` whole (**checked:** `isNewToMe`
is the one test of a line being new, and `markSeen` moves the bookmark forward only until it meets a line of someone
else's that is not marked); `ui/ChangesWindow.tsx` lines 240–330 (**checked:** the tab's number is the number of its
lines, an empty tab reads "Nothing new to you on ‹day›.", and the button is greyed when the tab lists nothing);
`ui/oilsign.ts` line 61 and `state/changelines.ts` line 628 (**checked:** neither a signature's line nor the publish
line carries a key). **Not checked:** which tab the window opens on. Nothing was run.

**Revised a fifth time, 16 Dec 26, for his D4079** (a fresh Fable helper, for chat 418). His answer to P2 (this
design's Q4 case) was "B": Hex adds a remark to Ranger's Tuesday meeting; Saber, before seeing it, moves the meeting to
Thursday herself. **The new count follows the meeting — Thursday "1 new", Tuesday nothing.** His reason: Thursday is
where the meeting now is. It replaces the "day it was made for" part of D4049 (15 Dec), whose signature part stands as
D4076 narrowed it. Still worked out from the history lines alone, nothing saved, never the live schedule (D4073).
Changed for it: §1, §2 (the line on days), **§3.1 (rewritten, with a new part "Where an input is now")**, §3.2, §3.4,
§3.5, §4, §6.1, **§6.3 (rewritten)**, §7.1, §7.2, §7.3, §9, §10, §11 (cases 19 and 35, and the new 59–67), §12 (Q4
answered, kept for the record; the opening and closing lines) and §13 (a new part — what D4079 leaves open, R12 to R24
and two questions, J1 and J2). Opened for it: D4079's full row (its rule cell was still being written);
`state/changelines.ts inputLines` (**checked:** every change of an input's days through the envelope writes one
"dates" line, `pl: inp:<iid>:dates`, carrying the days after as `date`–`end` and the days before as `wdate`–`wend`;
every other line of the input carries the days it covered when the line was written as `date`–`end`; a delete's line
carries the days it had) and its Leave War writer (**checked:** a move on the war writes one line marked
`fld: 'moved'` with the new record's id first in `iids`, the days reached as `date`–`end` / `days` and the days left
as `wdate`–`wend` / `wdays`; a move there can re-file the leave under a new id); `engine/editlog.ts rowTouches`,
`elogInputDays`, `elogRowsForDates` (**checked:** the window's list reads the live inputs to list an input's detail
lines on the days it covers now); `ui/histbubble.ts storyOf`, `seatInputLines`, `refreshHistDots` (**checked:** an
input's row shows, and is dotted by, only the lines whose own dates touch the row's day, found by the input's present
id). **Not checked:** whether any door changes an input's days without going through that envelope; the planning
calendar's request lines. Nothing was run.

**Revised a sixth time, 16 Dec 26, for his D4130 to D4139** (a fresh Fable helper, Fable 5.2, for chat 419). He
answered his questions page "all as recommended". In short, and where each landed:
- **D4130** (Q1 "A"; replaces D3958) — the window's "New to you" tab shows the day's "N new", never a count of its
  lines. §6.2.
- **D4131** (K2 "A") — published, unpublished, a start changed and published again before you look: "2 new"; "The
  Original withdrawn" and the changed start both stay NEW. §3.7, case 68.
- **D4132** (K3 "B"; narrows D170, D4047) — "Sign-offs cleared" before a publish counts nothing and is never NEW,
  as the signatures a publish used. §3.7 step 3. Settles R3.
- **D4133** (K4 "B"; narrows D3462, D170, D4047) — someone else's change and its Undo, both before you look, are
  never NEW and sit only under "All changes"; the same for a publish undone and redone before you look. §3.5 "Which
  lines wear NEW". Settles R8, R10 (b) and P5's lines.
- **D4134** (Q7 "B") — an OIL setting change that clears signatures: "1 new" on each day it touches, one history line
  naming who changed the setting and why the boxes cleared, written the next time the week is opened if nobody had
  it open; its words go to him first. §8.4 (rewritten), §5 W18.
- **D4135** (look only) — the eight new history lines L1–L3 and L5–L9 keep the words of `words/final.md`. §5.1.
- **D4136** (P1; this design's Q3 "A"), **D4137** (P3; Q5 "A"), **D4138** (P5; Q8 "A") — §3.5.
- **D4139** — the smaller points: readings R1, R2, R4, R6, R9 and readings 2, 4, 5, 6, 11, 12, 13 and 18 of §10 are
  his rule now. §10 says each.
Changed for it: §1, §2 (rows 5b, 5c, 21 and the readings under the table), §3.1 (Step A), §3.3, §3.5 (rewritten in
part, with a new part "Which lines wear NEW"), §3.7, §4, §5 (W18), §5.1, §5.2, §5.4, §6.1, **§6.2 (rewritten)**, §6.3,
§7.1, §7.2, §7.3, **§8.4 (rewritten)**, §9, §10, §11 (cases 1, 6, 9, 23, 36, 46, 47, 52–55, 57, 58 and the new 68–78),
§12 (Q1, Q3, Q5, Q7, Q8 answered, kept for the record), §13 (R1–R11 and K2, K3 marked; a new part — what D4130 to
D4139 leave open, R25 to R32). **Not touched: R12 to R24, J1 and J2 — still open; he sees them next round.** Opened
for it: the full rows of D4130–D4139, D3958, D3462, D170, D4047, D4073, D148, D4077–D4079; the scheduler page §History
and undo as it now states them; `ui/interactions.ts` 1935 (**checked:** "Sign-offs cleared" is written with no mark
at all); `ui/oilsign.ts writeSign` (**checked:** a box's line carries `pl: sign:<role>`); `engine/publish.ts`
`signShown`, `signBoundOk`, `signClear` (**checked:** a signature is never emptied by an edit — the box shows empty
while what it was signed for no longer matches, and shows the name again if it matches again); `ui/html.ts` 1955 and
1972 (**checked:** a day's count opens the window on "New to you", its History button on "All changes");
`ui/ChangesWindow.tsx` (**checked:** the tab's number is `fresh.length`, and the button is greyed on `!fresh.length`).
**Not checked:** how the Logic page saves a value and whether that record says who changed it and when; which
settings a signature's promise reads besides the OIL values. Nothing was run.

**Revised a seventh time, 16 Dec 26, for his D4141** (a fresh Fable helper, Fable 5.2, for chat 419). It is his own
answer to J1 — neither its A nor its B. Hex adds a remark to Ranger's Tuesday meeting; Saber moves the meeting to
Thursday before seeing it. **Thursday lists the remark, NEW, with a quiet note under it saying where the meeting was.
Tuesday's history lists only the move away — not the remark.** The note stays after NEW goes. His reason: shown on
Tuesday the remark sits there "silently", and a copy on both days would list it twice in the week and could look
dealt with on Tuesday while still NEW on Thursday. It replaces reading R21, and it ends this design's "the window's
list is widened, never cut": **an input's line is now listed by the same day test the count uses (§3.1) — on the day
the input is on now, and no longer on a day it left.** The move's own line stays on both days. The note's words are
not settled ("Meeting was on Tue 14/7" is a working placeholder): they are drafted, reviewed and shown to him as a
picture before they are built (D1625, D2441). Changed for it: §1 (points 5 and 9), §3.1 (its opening, rules 3 and 7
— **rule 3 is now a walk through the moves, so a leave moved in part keeps its lines on the days that stayed**; the
worked examples), §3.5 (R20's paragraph), §4, **§5.1 (the note, a new piece of on-screen words)**, §6.1, §6.2,
**§6.3 (rewritten)**, **§7.1 (a new part — a followed line is always listed on some day)**, §7.2, §7.3, §9, §10, §11
(cases 19, 59–67 and the new 79–86), §12 (its opening, Q4's note) and §13 (R18 and R21 marked; J1 answered, kept for
the record; a new part — what D4141 leaves open, R34 to R39). Opened for it: the full rows of D4141 and D4079;
Astra's view, which he heard (`D:/raptor-work/419/j1/report.md`); `engine/editlog.ts elogRowsForDates` (**checked:**
today a day's list takes an input's line when the live input covers the day, and any line whose own dates touch the
day); `state/changelines.ts warInputLines` (**checked:** a Leave War move's line carries the days that left and the
days the moved piece landed on, and never names the days of a split's piece that stayed — "a split's surviving piece
covers days it covered before, so it says nothing"). **Not checked:** what the changes window draws under a line
today, and whether the History bubble can carry a second, quieter line. Nothing was run.

**And, in the same revision, his two follow-ups to D4141 of 16 Dec 26 ("A A"), which a fresh reader found it left
open.** **D4142** — the remark moves **for everyone**: the history is one record for the squadron and everyone sees
the same lists; Tuesday shows only the move whoever looks; NEW is only for those who have not seen it. **D4143** —
the meeting's **whole history** moves with it: Thursday lists the filing and the remark, each with the note of
where the meeting was; Tuesday shows only the move away. Told to him with D4143, for R14: when Hex himself moves the
meeting, the move's line is listed and counts on both days — Tuesday "1 new" for the move away, Thursday "1 new" —
and a remark and a move by Hex count once on Thursday. Both are what this revision already built (the list asks the
lines, the same for every reader; every line of the input follows); they are named beside what they rule in §1,
§5.1, §6.3, §7.1, §10 and §11 (cases 64, 66, 86 and the new 87 and 88), and they settle the first half of my reading
R36, which is dropped to what is left of it. Opened for it: the full rows of D4142 and D4143.

**Revised an eighth time, 16 Dec 26, for his D4144 and D4146 to D4150** (a fresh Fable helper, Fable 5.2, for chat
419). He answered round 10 of his questions page "all as recommended". In short, and where each landed:
- **D4144** (card N "A"; look only) — the note's words are `‹name› was on ‹days›`: "Planning was on Tue 14 Jul",
  "LL was on Thu 16 Jul", "LL was on Tue 14 Jul–Thu 16 Jul". The words are approved, so the note's drawing no longer
  waits for his look. §5.1.
- **D4146** (J2 "B"; narrows R24) — a calendar note's change follows the note as an input's does: Wednesday "1 new",
  each earlier line with "Note was on Mon 13 Jul" under it, Monday only the move away. A note's lines first carry
  the note's own id — a mark, no new words. §2 row 15b, §3.1 "A calendar note follows its moves", §5.4, §6.3.
- **D4147** (R14) — Hex's own move counts on the day the meeting left and the day it is on now; his remark and his
  move count once, together. §3.1, cases 88 and 91.
- **D4148** (R22; R38 not taken) — the History bubble on the moved input's row shows its whole history, with the
  same note under the filing and the remark; the gold dot as before. §5.1, §6.1.
- **D4149** (R35) — a leave moved in part: the remark stays on the days that stayed and appears on the day reached;
  the day left lists only the move away; once for the week. §3.1 rule 3.
- **D4150** — every folded reading accepted as worded on his page: R7, R12, R13, R15–R20, R23–R34, R36, R37, R39.
  R38 is not taken (D4148); R21 was replaced by D4141.
Changed for it: the title, §1 (point 4, point 9), §2 (the line on days, the new row 15b, row 21, the readings under
the table), **§3.1 (a new part — "A calendar note follows its moves")**, §3.5, §3.7, §4, **§5.1 (the note: its
words, the bubble, a calendar note)**, §5.4, §6.1, §6.2, §6.3, §7.1, §7.3, §8.4, §9, §10, §11 (cases 62, 77, 78, 81,
85 and the new 89–93), §12 and §13 (every reading and J2 marked; a new part — what round 10 leaves open, R40 to
R46). **Wherever an older passage of this design still says "Fable's reading" or "as read" beside one of R7 or R12
to R39, §13 is the record: each is his rule, replaced or not taken, by the ruling named there.** Opened for it: the
full rows of D4144 and D4146 to D4150 (their rule cells were still being written; no row D4145 was found);
`words/note-review.md`; `state/changelines.ts noteLines` (**checked:** a calendar note's six kinds of line — added,
taken away, words, moved, a man taken off, a man added — are written with no key, no `iid` and no `pl`, filed under
"The day" on the note's `date`; a note has one day; a change of date inside one record writes the "moved" line, so
the record keeps its id through it); `ui/histbubble.ts storyOf`, `seatInputLines`, `paint` (**checked:** an input's
row tells every line that names the input and touches the row's day by its own dates; the bubble draws one list item
a line — the change, then who and when — and on a phone shows the last three until expanded). **Not checked:**
whether every door that moves a calendar note changes its date in place; how the bubble's height at the phone's
width takes a second line under an item. Nothing was run.

**What changed against the first design, in short**
- His D4074: your own later change never settles someone else's. §3.6 is gone whole, and with it every settle key,
  every "set by you" test, the input's start-and-end split (§5.3) and the plan wall.
- Undo and Redo are judged line by line (§3.5), and an Undo then a Redo of a change you had seen now counts.
- The count pairs a move itself, by the man and the day (§3.2). It no longer borrows the window's pairing.
- The window's list stays as built for every line that is not an input's. **An input's line is listed by the count's
  own day test — on the day the input is on now, not on a day it left (§6.3, D4141; it was "as built, save one
  widening").** Its NEW mark follows the same test (D4079).
- Nothing is built ahead of his open answers. §3.7 was one of them, settled by D4076; the tab's number (§6.2) and
  the OIL setting's line (§8.4) were the other two, settled by D4130 and D4134. J1 is answered by D4141. What is
  open now: only Fable's new readings R40 to R46 (§13) and the OIL-setting line's words (D4134). J2 is answered by
  D4146, the note's words by D4144, and every reading from R7 to R39 is his rule, replaced or not taken
  (D4147–D4150).
- **Not yet taken in — D4161–D4168 (16 Dec 26):** The next design helper switches "new" to comparison (D4163) once the shared record and personal bookmarks pass the database test (D4161). Use history if it fails. If saving or opening slows, tell him before building so he can decide whether to keep "new" (D4162).
  Both counts group changes by who, when and what (D4165), count one replacement once (D4166) and each difference on a plan switch (D4167). Count changed sign-off boxes only in "new" (D4168) and include the low-priority OIL cause line if it costs no more than expected (D4164).
- **Not yet taken in — D4151 (M1 "A", 16 Dec 26):** a calendar note reworded and dragged by the same person counts
  once on the day it is on now, and the day it left counts the move away — the same as a meeting (D4147); it narrows
  R40 (a note's wording and its move are no longer two counts when one person does both). The next designer takes it
  into §2 row 15b, §3.1, §13 and the build plan (chat 419's handoff, OWED (c)).
- The build order is new: every step ends building and green (`build-plan.md`).

**What I opened for this revision:** the first design, its plan and brief; the three reads and their brief; the three
`q-settle` files; the full rows of D4074, D4073, D4049, D3466, D3954–D3958, D3461, D3462, D118, D4047, D172, D338, D109,
D113, D736, D3501, D148 and D3955 (replaced); the scheduler page §History and undo; the look-only rows and the backlog
item of [DRAFT-COUNT-HANDOVER] and [DRAFT-COUNT-PREEXISTING]. In the code: `engine/editlog.ts` and `state/changes.ts`
whole; `state/changelines.ts` lines 100–849; `ui/changesmodel.ts` 1–340 and 960–1112 and its uses of a line's place;
`ui/board.ts` (the move, sort, red box and "Info only" branches, `logRow`, the plan and template lines);
`ui/rowdrag.ts` (the drop); `engine/reorder.ts` (how a move marks its change); `engine/canonical.ts placeOf`, `isList`;
`engine/rowids.ts rowIdsOfKey`; `state/sched-commit.ts schedPostRestore`; `ui/DraftsModal.tsx` (rename and delete);
`ui/ChangesWindow.tsx` (the counting lines); `ui/histbubble.ts` (its day test); the titles of every `draft-count-*` test
and of `changes-fresh.test.ts`. **Not opened:** the old count's middle (`changesmodel.ts` 340–960, to be deleted),
`undo/timeline.ts`, `ui/drag.ts`, `ui/interactions.ts`, the old tests' bodies. A claim I checked in code says
**(checked)**; one I did not says **(not checked)**.

---

## 1. The rule, in plain words

On a day's heading, "N new" answers one question: **since you last pressed "Mark all as seen", how many details of this
day has someone else touched?**

1. Take the lines of the change history that are on this day, made by someone else, that you have not marked seen.
2. File each under the detail it is about: SODB's start, SODB's remark, Ranger on SODB, the CUR CK box.
3. Several lines on one detail count once. Count the details.
4. Fixed points:
   - a new or deleted item counts once, with everything typed on it (D4073);
   - a move counts once, a swap twice (D109);
   - one changed input counts once, however many of its details changed, and each man added or taken off counts once
     more (D3956, D736);
   - each sign-off box counts once and stays new until marked seen or used by a publish (D4049, D4076);
   - **a publish counts nothing, and neither do the signatures it used — whoever published, you included. The white
     ORIG tag says the day is out. Other unseen changes still count. An Unpublish counts once (D4076) — and goes on
     counting if the day is published again before you look (D4131);**
   - **"Sign-offs cleared" before a publish goes with it: it counts nothing once the day is out (D4132). With no
     publish after it, it counts once;**
   - **an amendment going out is a publish: it and the signatures it used count nothing; "AL n withdrawn" counts
     once (D4139);**
   - **an OIL setting change that clears a day's signatures counts once on that day, through one history line of its
     own (D4134);**
   - a line that names no detail counts once, by itself (D4073);
   - a change and its own Undo count nothing only when you saw neither; an Undo or a Redo of something you had seen
     counts (D4073, D3466) — an Undo and then a Redo of a move you had seen count once, "1 new" (D4136);
   - a detail put back by hand counts (D4073);
   - **nothing you do yourself stops someone else's change counting — not changing the same detail, not putting it
     back. Only "Mark all as seen" does (D4074) — save a publish, which stops the signatures it used counting
     (D4076);**
   - your own changes never count for you;
   - **a change to an input — a meeting, a leave — counts on the day the input is on now: it follows the input
     through every later move, whoever moved it, you included (D4079). The move is read from the history's own lines.
     Any other change counts on the day written on its own line.**
   - **a change to a calendar note follows the note the same way: Hex rewords Monday's note, Saber drags it to
     Wednesday — Wednesday "1 new", Monday lists only the move away (D4146);**
   - **when someone else moves the input himself, his move counts on the day it left and on the day the input is
     on now; his remark and his move count once, together (D4147);**
5. The changes window lists every line the count rests on as new, so "Mark all as seen" always brings the count to
   nothing (D4047, D4073). **A change to an input is listed where it counts: on the day the input is on now, and no
   longer on a day the input left (D4141) — for everyone, whether they had seen it or not (D4142), and for every
   line of the input, its filing included (D4143).**
6. **The publish and the signatures it used are never new to anyone: never marked NEW, never under "New to you",
   listed under "All changes" only — the day's four sign-off boxes already show who signed (D4077). The same for
   "Sign-offs cleared" before a publish (D4132) and for an amendment going out (D4139).**
7. **A line is marked NEW only where the count rests on it. Someone else's change and its Undo, both before you
   look, count nothing — so neither is NEW; both sit under "All changes" only. The same for a publish undone and
   redone before you look (D4133), and for a change whose Undo you marked while missing the change itself (D4138).**
8. **The "New to you" tab shows the day's "N new" — the same number as the heading, never a count of the lines it
   lists (D4130). It reads 0 exactly when it lists nothing.**
9. **A change to an input that was made while the input stood on another day carries a quiet note under it saying
   where the input was — "Planning was on Tue 14 Jul", his words (D4144). The note stays after NEW goes. The day the input
   left lists only the move away (D4141) — whoever looks (D4142); the filing and every other line of the input
   carry the note too (D4143). The History bubble on the input's row shows the same whole history with the same
   note (D4148). A calendar note's lines carry it too — "Note was on Mon 13 Jul" (D4146).**

Nothing is saved for the count, nor for the note. It never reads the schedule as it stands, and never a copy of the sign-off boxes.

---

## 2. How a line becomes a detail — its address

Every address is worked out **from the line's own stored fields only** (`key`, `pl`, `pv`, `iid`, `iids`, `sub`, `fld`,
`one`, `sect`, `date`, `step`, `rv`, `steps`, `from`, `to`), with three string helpers that already exist and read no
schedule: `isPersonKey` (editlog), `rowIdsOfKey` (rowids — the hidden row ids inside a key, parent first) and `placeOf`
with `isList` (canonical — whether a person's place is a fixed seat or a place in a list of people). `placeOf` is always
called with the key alone, never with its second argument (the live input rows).

A line gives:
- **addresses** — one or more strings; lines sharing an address are one detail;
- a **chain** — the hidden ids of the rows it sits on, parent first (wave, formation, jet), used only for folding into
  a new or deleted item (§3.3);
- an **input** it belongs to, if any (§3.4);
- **legs** — "this man left this place" or "this man reached this place", used only to pair a move (§3.2).

There is no settle key any more (D4074).

All addresses are per calendar day: the count for a day uses the lines that are on that day by §3.1's test — the
line's own dates (`rowTouches`), for an input's line the days the input is on now (D4079), and for a calendar
note's line the day the note is on now (D4146).

The table is read **top to bottom, the first row that fits wins**. The order matters and is part of the design: the
marked kinds come before the plain typed box, so a note made public is never read as its words (Astra 4), and "whose"
comes before a man added (Opus 11).

| # | Kind of line (who writes it) | Recognised by | Address(es) | Chain | Legs |
|---|---|---|---|---|---|
| 1 | An Undo's or a Redo's own line | `rv` set | none of its own — §3.5 | — | — |
| 2 | A row added or removed: line, jet, wave, note, programme item, duty block or row, sim row, AMT block, ground item (`logRow`) | `pl` starts `row:` | `row:<last id of each chain>` — the row itself | the chain(s) in `pl` | — |
| 3 | A line, item, duty, sim or ground row cancelled or restored | `pl` starts `cx:` | `cx:<key>` | `rowIdsOfKey` of that key | — |
| 4 | A warning hidden or flagged again | `pl` starts `hide:` or `hide-row:` | the `pl` | `[rid]` for `hide-row:` | — |
| 5 | A sign-off box signed or cleared (`writeSign`) | `pl` starts `sign:` | `sign:<role>` | — | — |
| 5b | "Sign-offs cleared" — all four boxes at once (D4132) | **new mark** `pl` is `clr:signs` (§5.4) | none — the line is its own detail and counts once (D4073), **until a publish uses it: then it counts nothing (D4132, §3.7)** | — | — |
| 5c | **New line:** an OIL setting change cleared this day's signatures (D4134, §8.4) | `pl` is `clr:oil` | `clr:oil` — one detail a day, however many such lines | — | — |
| 6 | Published; withdrawn (`boundaryLines`) | **new mark** `pl` is `ver:pub` or `ver:wd` (§5.4) | A withdrawal: `ver` — the day's issued version. A publish: **none while it stands — it counts nothing (D4076, §3.7)**; `ver` only once it has been undone (§3.5) | — | — |
| 7 | **New:** a row moved by ▲▼ or by dragging; a section's Auto sort; a day's calendar notes, or one note's people, reordered; and a day's remark (`pl` exactly `dayrmk` → address `dayrmk`) (§5) | `pl` starts `order:` | the `pl` — one detail per list, however many moves | the list's own row id, where the list is a wave or a duty block | — |
| 8 | A wholesale change: a saved plan created or switched in, a day template applied, a version loaded onto the working copy | **new mark** `pl` starts `whole:` (§5.4) | none — the line is its own detail; other lines of the same step fold into it (§3.3) | — | — |
| 9 | A day note's words | `pl` starts `note:` | `note:<rid>` (never the key — a note's key renumbers) | `[rid]` | — |
| 10 | An input of one handed to another man ("whose") | `fld === 'whose'` | `inp:<iid>\|whose` | — | — |
| 11 | A Blue/Red answer | `fld === 'mission-role'` | `role:<sub>` (the formation's hidden id) | from the **new mark** `pl: role:<wave id>.<formation id>` where the writer could find the wave (§5.4); else `[sub]` | — |
| 12 | One man added to or taken out of an input | the line's `one` mark, `pl` is `inp:<iid>:people` | `inp:<iid>\|man:<sub>` | — | one leg: on if `sub` is in the membership after (`pv[1]`) and not before (`pv[0]`), off the other way |
| 13 | An input added or deleted; approved or taken back on the Leave War | `pl` is exactly `inp:<iid>` | input `<iid>`, as new or gone (§3.4) | — | — |
| 14 | An input's own detail: type, dates, times, title, to, remarks, till date, filed, OIL, documents, CX, red box, information only, LATE mark, F/O/A | `pl` is `inp:<iid>:<f>` | input `<iid>` (§3.4) | — | — |
| 15 | A Leave War line that names an input but has no `pl` (moved or approved on the war: `iid`, `iids`) | no `pl`, `iid` set | input `<iid>` (each of `iids`) | — | — |
| 15b | **A calendar note's own line (D4146):** added, taken away, its words, moved, a man added or taken off (`noteLines`) | **new mark** `pl` is `calnote:<the note's id>`; on its moved line `calnote:<the note's id>:moved` (§5.4) | none — the line is its own detail and counts once, as it did under row 21 (Fable's reading, R40). The mark says which note the line belongs to, so the line can follow the note (§3.1) | — | — |
| 16 | A Quals detail of one man | `sect === 'quals'`, `sub`, `fld` | `q:<sub>\|<fld>` | — | — |
| 17 | A man put on, taken off or replaced in a **fixed seat** — a cockpit seat, a sim's FCP/RCP, a desk's holder, a ground row's name (`placeOf(key)` is not a list) | person key | `k:<key>` (the seat) and `m:<key>\|<man>` for each man the line names, joined as one detail | `rowIdsOfKey(key)` | a plain put-on or a plain take-off gives one leg; a replacement (a man on both sides) gives none |
| 18 | A man put on, taken off or replaced in a **list of people** — a programme crowd, a row's extra places, a sim's passengers (`isList(placeOf(key))`) | person key | `m:<list>\|<man>` for each man the line names, **each its own detail**; the place number is never used | `rowIdsOfKey(key)` | one leg for each man the line names |
| 19 | A typed box with a mark: a standby row's MAIN/SPARE flip (`role`), its Flies tick (`fly`), a wave's label or kind (`wave`), **new:** a note made public or scheduler-only (`pub`), **new:** the red box (`flag`), "Info only" (`info`) | `key` set, not a person key, `pl` is one of those words | `k:<key>\|<pl>` | `rowIdsOfKey(key)` | — |
| 20 | A typed box: time, callsign, mission, remark, area, stores, traffic, role text, in-time lines (`noteChange` / `markEdit` → `logEdit`) | `key` set, not a person key, no `pl` | `k:<key>` | `rowIdsOfKey(key)` | — |
| 21 | **Everything else: a line that names no detail.** Found: "Every section … sorted"; the day's "no OIL earned" switch; one man switched on or off earning; an item "earns nobody any OIL" / "earns OIL again"; a calendar note's line kept before its mark existed (row 15b; D56); Leave War lines about a man with no input id (a decision, an OIL award, a balance, a grade, a posting); "Leave grades", "Balances locked"; "Cleared N items of old clutter"; the history-cleared line; a roster add; **new:** a saved plan renamed or deleted (§5); any line kept before its mark existed (demo data, D56) | none of the above | **none — the line is its own detail and counts once** (`line:<lineId>`) | — | — |

**The man in an address is the person's stored id** — the line's own `from` / `to`, which the history keeps as the id,
never the callsign **(checked:** `editlog.ts say`, `elogVal`**)**. A rename cannot split or join details (Opus 11).

**Every line has a person.** Both writers stamp `pid` from the signed-in person **(checked:** `logEdit`, `logAction`**)**,
"Cleared N items of old clutter" included. A line with no person is only one written with nobody signed in; it is never
new to anyone, as today (Opus 11).

Rows 5b, 5c, 6, 7, 8, 11 (its chain), 15b, 19 (`pub`, `flag`, `info`) and 21 (the plan lines) rest on marks or lines this
build adds (§5). Row 21 is the ruling's "a line naming no detail counts once … never dropped": the last branch is "its
own detail", so a kind of line nobody thought of still counts. A "Sign-offs cleared" line kept before its mark
existed is row 21 — demo data (D56): it counts once and no publish uses it.

**Readings in this table** — two are his rule since 16 Dec 26; two stay the agent's:
- Row 18 against row 17 — **his rule now (D4139):** one person dropped onto another in a row of several people
  counts twice. A replacement in a fixed seat is one detail (one line, D113's "one").
- Row 19 — **his rule now (D4139):** renaming a wave and making it a night wave counts once. (How: every line on the
  label box carries the one mark `wave` — **checked:** `logEdit`.)
- Row 16 (the agent's): a Quals change is counted on the day it was made (D338 (7)) — see §8.
- Row 21 for the OIL switches (the agent's): an item or a man switched off and on again reads 2 (two lines, no
  address).
- Row 5c — **his rule since D4150 (it was R31):** two OIL setting changes that each clear the day's boxes are one
  detail — "1 new".
- Row 15b (Fable's, R40 of §13): a calendar note's mark is for following it, not an address — each of its lines
  still counts once by itself, as before D4146.

---

## 3. The counting steps

One pass over the loaded lines (at most 2,000), oldest first, for the seven days of the loaded week; the answer is kept
until the history, the bookmark, the week, the squadron or the person changes (§9).

Words used below: a line is **yours** if you made it; **unseen** if someone else made it and you have not marked it
seen; **seen** if someone else made it and you have. A line made by no person is never counted, as today.

### 3.1 Which lines are in play on a day

**One test says whether a line is on day D. The heading counts by it, the window marks a line NEW by it, an
input's row is dotted and its bubble filled by it (§6.1, §6.3) — and since D4141 the window lists an input's line by
it too, so the five always agree.**

- **A line that is not an input's** (every row of §2 but 10, 12–15 and 15b): on D when `rowTouches(line, D)` — the dates
  stored on the line itself, both spans of a line that moved. This is the old reading of D4049 ("the dates stored on
  the change's own line"), and it stands for these lines (§10, reading 16).
- **An input's line** (rows 10, 12, 13, 14, 15 — its remark, times, title, a man added or taken off, "whose", its own
  "added" line): on D when the input is on D **now** — his D4079. "Now" is worked out from the lines, below.
- **A calendar note's line** (row 15b, and the note's people-order line of row 7): on D when the note is on D
  **now** — his D4146. Worked out the same way; "A calendar note follows its moves", below.
- A line spanning several days is in play on each.

#### Where an input is now — from the lines alone (D4079)

No input is read from the schedule or the Inputs list. The pass reads the history's own lines:

1. **Which lines show a move — a "move line".** Two kinds, and no other:
   - the input's **dates line** — `pl` is `inp:<iid>:dates`. It carries the days the input covers after the change
     (`date`–`end`) and the days it covered before (`wdate`–`wend`) **(checked:** `changelines.ts inputLines`**)**;
   - the Leave War's **moved line** — `fld` is `moved` with `iid` set. It carries the days reached (`days`, else
     `date`–`end`) and the days left (`wdays`, else `wdate`–`wend`) **(checked)**.
   A move line is read **whoever made it — you included — seen or not.** It is a marker here, as a publish line is in
   §3.7; your own lines are still never in E.
2. **A move line counts as a move only while its step stands** — it has no Undo line, or the latest Undo or Redo line
   naming its step is a Redo. An undone move puts the input back, so it is skipped; redone, it is read again.
3. **Where a line L of the input is now — a walk through the moves (rewritten for D4141; his rule since D4149 — it was Fable's reading R35).**
   Start with L's own `date`–`end` — the days the input covered when L was written **(checked:** every input line
   carries them**)**. Then take each **standing move line of that input that comes after L**, in the history's
   order, and for each one: **take away the days that move left, and add the days it reached.** What is left at the
   end is where L is now. With no move after it, L is on its own days.
   - For a meeting moved whole this gives what the last standing move says, as before: Tuesday, moved to Thursday,
     moved to Friday → Friday.
   - It is a walk, not one look-up, for one reason: **a Leave War move can move part of a leave and leave the rest
     standing**, and its line names only the days that left and the days the moved piece landed on, never the days
     that stayed **(checked:** `warInputLines`**)**. Taking away and adding keeps the days that stayed. A leave of
     Monday to Thursday whose Thursday is moved to Friday is then on Monday, Tuesday, Wednesday and Friday — so a
     remark on it is still listed, and still counts, on the three days where that leave stands unchanged. (Before
     D4141 this design read "Friday only" there and called it a known low; with the list now cut to this test, that
     would have taken the remark out of the history of three days the leave never left.)
   - The set can never be empty: L starts with at least one day, and every move line reaches at least one
     **(checked** for both writers: a dates line always carries `date`; the war writes a moved line only when days
     are both gone and new**)**. §7.1 rests on this.
4. **A move line's own two halves.** The days it **reached** follow the input like any other line of it (rule 3). The
   days it **left** stay where they are — that day did lose the input. So when someone else moves a meeting from
   Tuesday to Thursday, Tuesday and Thursday each read 1, as before (case 40); if it is then moved on to Friday, the
   move reads on Tuesday and Friday.
5. **Across weeks.** The loaded history holds every week's lines (the newest 2,000), so a move to another week is
   followed the same way. The change counts in the week the input is in now and shows nothing in the week it left.
6. **The input deleted after the change.** A delete is not a move and names no new day. The line stays where rule 3
   puts it: **the day the input was last on.** (If someone else deleted it and you have not seen that, everything of
   the input folds into the one "gone" detail on that same day — §3.4.)
7. **A Leave War move that re-files the leave under a new id.** The moved line names the new record first and the old
   ones after it (`iids`). All the ids one such line names are read as **one input from then on**, and rule 3's
   walk goes on over the moves of any of them. So a remark on the old record follows the leave to its new days, and
   stays on the days of the piece that did not move.
8. **A line's "written for" days** are L's own `date`–`end`, untouched by the walk. They are kept apart because the
   note of §5.1 names them (D4141).

Worked through (Hex's line unseen by Saber each time):
- Hex adds a remark to Ranger's Tuesday meeting; Saber moves it to Thursday → Thursday 1, Tuesday nothing (his P2).
- …Saber then moves it on to Friday → Friday 1; Tuesday and Thursday nothing.
- …the meeting is moved to next Monday → this week nothing for it; next week's Monday 1.
- …Saber then deletes the meeting on Thursday → Thursday 1 (D4074: her delete settles nothing).
- Hex adds the remark and moves the meeting to Thursday himself → Thursday 1 (the meeting, once — its remark and its
  arrival), Tuesday 1 (it left), the week 1.
- Saber moves it to Thursday and presses Undo → Tuesday 1 again, Thursday nothing.
- Saber had pressed "Mark all as seen" on Tuesday before moving it → nothing anywhere: a seen line stays seen
  wherever the input goes.
- Hex changes a remark on Ranger's leave of Monday to Thursday; on the Leave War Saber moves the Thursday to Friday
  → Monday, Tuesday, Wednesday and Friday 1 each, the week 1; Thursday nothing for the remark (D4149).
- Hex adds the remark and moves the meeting to Thursday himself; Saber then moves it on to Friday → Friday 1 (his
  remark and his move, one input, once), Tuesday 1 (his move away), Thursday nothing (D4147).
- Hex rewords Monday's calendar note; Saber drags it to Wednesday → Wednesday 1, Monday nothing (D4146).

**Where each of these is listed (D4141):** the same days, by the same test — §6.3.

#### A calendar note follows its moves the same way (his D4146)

His J2, answered "B". Hex changes Monday's calendar note from "Meet in Room 1" to "Meet in Room 2"; Saber drags it
to Wednesday before checking. **Wednesday shows "1 new", where the note is now. The note's whole history goes with
it, as a meeting's does (D4141–D4143); under each earlier line, "Note was on Mon 13 Jul"; Monday lists only the move
away.** It narrows R24: a calendar note follows; a planning request, a typed row and a man dragged across days still
stay on their own day (D4150).

1. **The mark.** Every line the app writes for a calendar note carries `pl: 'calnote:<the note's id>'`; its moved
   line carries `pl: 'calnote:<the note's id>:moved'`, with the day it reached as `date` and the day it left as
   `wdate` (W11). No words change (§5.4). **(checked:** today these lines carry no id, no key and no `pl`, and a
   change of date inside one record writes the "moved" line — `changelines.ts noteLines`; **not checked:** that
   every door moves a note by changing its date, never by taking it away and adding it again — the builder proves
   it first, T-D25**)**.
2. **The move line** is the note's moved line — anyone's, the looker's too, seen or not — and it counts as a move
   only while its step stands (rule 2 above). A note is on one day, so a move leaves one day and reaches one.
3. **Where a line of the note is now:** rule 3's walk, unchanged — the line's own day, then each later standing move
   of that note. Rules 4 (a move line's two halves), 5 (another week), 6 (the note taken away afterwards: the day
   it was last on) and 8 (the "written for" day, which the note of §5.1 names) hold as written. Rule 7 has no case:
   a note is never filed again under a new id.
4. **Which lines are the note's** (Fable's reading, R41): the six kinds `noteLines` writes, and the line for the
   note's people put in another order (W16, `order:calnote:<id>` — it names the note already). **Not** the line for
   a day's notes put in another order (W17) nor a day's remark (W15): those are about the day.
5. **What the mark is not** (Fable's reading, R40): an address. Each of a note's lines still counts once by itself,
   as before D4146 — so Hex rewording a note and adding a man to it reads 2, on the day the note is on now.
6. **A line written before the mark existed** names no note and stays on its own day, with no note under it (demo
   data, D56; Fable's reading, R42).

**Readings in this part — each his rule since 16 Dec 26, round 10 (§13): R12, R13 and R15 to R19 by D4150, R14 by
D4147, R35 by D4149. What they are:** which lines are move lines (1); an
undone move (2); every line of the input follows, its "added" line too (3); the two halves of a move line (4); a change
of dates that is not a move — a meeting made longer or shorter — follows the same way (3); the deleted input (6); the
Leave War's new id (7); a leave moved in part keeps its lines on the days that stayed (3, R35 — it replaces the second
half of R18). D4079's own case is one remark and one move by the person looking.

Step A works out, per day, the set **E** of lines that count:
- your own lines: never in E;
- someone else's line whose step has no Undo or Redo line on D: in E when unseen, out when seen;
- someone else's line whose step has an Undo or Redo line on D: decided by §3.5;
- an Undo's or Redo's own line: never in E, save the one case at the end of §3.5.

Then three kinds of line leave E (§3.7): a publish that stands, every signature line a publish used (D4076), and
every "Sign-offs cleared" line a publish used (D4132). Nothing else ever leaves E.

Then the lines in E are filed, paired, folded and joined (§3.2–3.4). "N new" is the number of groups left.

### 3.2 Details, and a move counting once

Each line in E contributes its addresses. Lines sharing an address are one detail. A fixed-seat line (row 17) joins its
seat and its men into one. This is a small union-find over address strings.

**A move is paired by the count itself, by the man and the day** — not by the window's "two neighbouring lines within a
second and a half". The window's pairing is for how the list reads; it misses a man moved between two meetings and
both halves of a swap between two crowds (Astra 7 — **checked:** `linesOf` pairs only two person-key lines next to each
other). The count's rule:

1. Take the **legs** in E on day D (§2's last column): each is one man leaving or reaching one place.
2. For each man, in the history's order: his first "left" pairs with his first "reached", his second with his second,
   and so on. A pair whose two places differ is a move: its two addresses are joined into one detail.
3. A fixed-seat line that is a leg of a move does **not** carry the seat's own address (`k:<key>`) — only
   `m:<key>|<man>`.

Pairing is always **by the man and the day** — for the week's number too. A man moved from Tuesday to Thursday is one
on each day and two in the week, never paired across the two days (D109).

Worked through:
- Bane moved from MET to SODB → his two legs pair → 1 (D109).
- Bane put on seat 1, then moved to seat 2 → the put-on (`k:s1`, `m:s1|Bane`) and the move (`m:s1|Bane`,
  `m:s2|Bane`) join → 1. Pending says 1.
- Bane moved from seat 1 to seat 2, then Ace put on seat 1 → the move, and Ace on `k:s1` → 2. D109's own example.
- Bane put on seat 1, moved to seat 2, then Ace put on seat 1 → Bane's put-on and Ace's share the seat `k:s1`, and
  Bane's put-on shares `m:s1|Bane` with his move → one group → **1, where pending reads 2**. One low, never nothing;
  listed in §7.3. The first draft of this revision gave each seat a running number so this read 2; the blind read of
  the revision called that more than the case is worth, and it is dropped.
- Rune taken off seat 1, then Tally put on it → Rune has only a "left", Tally only a "reached": no move; both lines
  carry `k:s1` → 1 (D113: a replacement is one).
- A swap of two cockpit seats is two replacement lines on two seats; a replacement gives no legs → 2 (D109).
- A swap of Bane and Viper between two programme crowds: Bane left MET and reached SODB (a move), Viper left SODB and
  reached MET (a move) → 2 (D109). The first design read 4 (Astra 7).
- Pike dragged from one meeting to another on Tuesday: taken out of one input, added to the other — two legs of one man
  on one day → 1 (D109; his D4139: one person moved between two items on the same day counts once). The first
  design read 2 (Astra 7).
- A move dragged back by hand → both moves carry the same two addresses → 1 (D4073).
- A man moved A → B → C → the two moves share `m:B|man` → 1.
- A man taken off MET, and five minutes later put on SODB → paired, 1, as pending reads it. The window lists two lines.
- A man moved to another day: his lines are on two days, so nothing pairs — one on each day (D109).
- A leg from an input's people line is paired on the day that line is on now (§3.1, D4079): Hex puts Pike into
  Ranger's Tuesday meeting and Saber moves the meeting to Thursday → Pike's leg is Thursday's.

**This closes gap 7:** the window lists a move under both items, and the count reads 1.

### 3.3 A new or deleted item counts once

Let S be the hidden ids named by the `row:` lines in E for the day (rows added or removed by someone else). For every
line in E with a chain: if any id of its chain is in S, the line is **folded** — it counts under `row:<the first such
id, parent first>` and contributes no address of its own.

- A new programme line with start, end, one pilot and a remark → all five lines fold → 1 (measured pending: 1).
- An existing line's start, one pilot added, remark → no row line in E → 3 (measured pending: 3).
- A wave removed with changes typed on its lines earlier, unseen → 1.
- A row added and then deleted, both unseen → both lines are `row:<same id>` → 1 (D4073: put back by hand counts).
- A row **you** added, then filled in by someone else → your row line is not in E, nothing folds → one per detail.
  **His rule since D4139:** a row you add whose start and end Hex fills reads "2 new". (D4073's "a new item counts
  once" is an item new **to you**.)
- A new wave to which lines are then added one by one, all unseen → every line's chain holds the wave's id → 1.
  **His rule since D4139:** a new wave counts once however many lines it has.
- A jet taken off an existing formation, and the formation's start changed → the jet's row line folds only that jet's
  seats and remarks → 2.
- A Blue/Red answer on a line whose wave is then removed → the answer's chain now holds the wave's id (§5.4) → 1. The
  first design read 2 (Astra 8).
- A row order changed inside a wave that is then removed → 1.

**A wholesale change takes its own step's lines with it.** A line with a `whole:` mark (row 8) is its own detail. Every
other line in E of **the same step** folds into it. So a day template that copies three Blue/Red answers reads 1, not 4
(Fable 11). **His rule since D4139:** a plan switch, a template or a version loaded counts once — with whatever else
it writes in its own step, such as an input it puts back.

### 3.4 One input counts once

For each input `<iid>` with lines in E on the day (rows 13, 14, 15):
- if E holds a row-13 line for it (added, deleted, approved, taken back) — the input is new or gone: **every** line
  of that input in E, its people lines (rows 10, 12) included, folds into one detail `inp:<iid>`;
- otherwise its row-14 and row-15 lines are one detail `inp:<iid>` (D3956), and each row-10 or row-12 line is one more
  (D736).

So a meeting re-timed and re-worded is 1; with one man added, 2; a meeting filed for four, 1. Its row on the schedule is
the input itself (a time or remark typed on the row writes the input's own line — D739), so it is counted with it.

An input covering several days counts 1 on each day it covers **now** (§3.1, D4079) and once in the week's number. A
day it no longer covers shows nothing for it, unless a move line of someone else's left that day (§3.1, rule 4).

A puck put on or taken off an input's row writes the input's own people line (row 12), not a line on the row's place
(D755) — **(not checked in the write path;** the plan has the builder prove it with a test, Opus 7**)**. If one such line
did carry a place, it would be filed as a fixed seat or a list by its key alone. With no settling left, the worst that
does is join or split a count; it can never hide one.

### 3.5 Undo and Redo across the bookmark (gap 1)

The built rule — "every undone step counts nothing" — goes. An Undo only ever takes back its own maker's change (D148),
so a step and all its Undo and Redo lines are one person's.

For one line L of someone else's step, on day D, its **events** are L itself and every Undo or Redo line that names L's
step (`steps`) **and is on D**, in the history's order. Each event is seen or unseen. Then:

- **You saw none of them.** L counts only if the change stands now — the last event is L itself or a Redo. A change and
  its Undo you never saw: nothing (D3462, D4073) — **and neither line is NEW (D4133; below)**. Change, Undo and Redo
  all unseen: it counts, a plain unseen change.
- **You saw at least one.** Take the latest event you saw. L counts if any event after it is unseen. Seen change, unseen
  Undo: counts (D3466). Seen change and Undo, unseen Redo: counts. **Seen change, then an Undo and a Redo you saw
  neither of: counts once — his D4136 (16 Dec 26; his page's P1, this design's Q3 "A").** Hex moves Ranger to SODB,
  Saber marks it seen, Hex presses Undo and then Redo before she looks again: Friday "1 new", both entries stay, as
  if Hex had dragged Ranger away and back (Opus 2; the first design read nothing here).
- The Undo and Redo lines add nothing of their own.

**If the only event you saw is the Undo, and nothing came after it, the line does not count — his D4138 (16 Dec 26;
his page's P5, this design's Q8 "A"; it was reading 17).** Hex moves Ranger from Tuesday's SODB to Monday's, then
presses Undo; Saber marks the Undo seen from Monday's window and misses Tuesday's change. Tuesday shows no count —
Ranger is back where he started — and neither line is NEW there (D4133). (With D4133, when she had seen nothing of
the move, Monday's window lists nothing new either and her press there has nothing to mark; the Undo alone comes to
be marked only when she had already marked Monday's half of the move before the Undo. Both give Tuesday nothing —
§13, "For the host to confirm".)

#### Which lines wear NEW (D4133, D4138, D4077)

His rulings of 16 Dec say, case by case, that a line the count does not rest on is not shown as new: a publish and
the signatures it used (D4077), "Sign-offs cleared" before a publish (D4132), someone else's change and its Undo
both before you look, a publish's Undo and Redo both before you look (D4133), and a change whose Undo alone you
marked (D4138). One test gives all of them, and it is the count's own:

> **A line wears NEW on day D only when it is unseen, is on D (§3.1), is not a spent line (§3.7), and the day's
> count rests on it:**
> - it is a change line in E for D; or
> - it is an Undo's or a Redo's own line, and it is an event of a line that is in E for D; or
> - it is an unseen line of an Undo-or-Redo group that counts (the last rule of this section).

So, for someone else's lines:

| What happened, none of it marked unless said | Counts | NEW |
|---|---|---|
| A change that stands | 1 | the change |
| A change and its Undo (his K4: Hex moves Ranger from Tuesday's SODB to Wednesday's, then Undo) | nothing | **neither — under "All changes" only (D4133)** |
| A change you had marked, then its Undo | 1 (D3466) | the Undo |
| A change you had marked, then Undo and Redo | 1 (D4136) | the Undo and the Redo — "both entries stay" |
| A change, its Undo and its Redo, none marked | 1 — it stands | all three (his rule since D4150 — it was R25: D4133 speaks of the pair before any Redo) |
| The Undo marked, the change missed (D4138) | nothing | neither |
| A publish and its Undo | 1 (D4139) | the Undo only — the publish is spent |
| A publish, its Undo and its Redo (D4133) | nothing | **neither the Undo nor the Redo** |
| A publish whose Undo you had marked, then its Redo | nothing (D4139: "a Redo after it no count") | the Redo is not NEW either (his rule since D4150 — it was R26) |

A line that is unseen and not NEW is called **quiet** below. It is listed under "All changes" as every line is; "New
to you" does not list it; "Mark all as seen" does not mark it for being listed (§9 says how it stops holding the
bookmark). Nothing is saved for this: it is worked out in the count's own pass, from the lines and the bookmark.

**"Never" in D4133, as read.** The two lines are not NEW for as long as the pair stands as he described it. If Hex
later presses Redo, the change stands again and is a plain unseen change (the row above; R25).

**An input's line that has followed its input (D4079; his rule since D4150 — it was R20).** L is judged on the day it is on now
(§3.1). Its events are every Undo or Redo line that names L's step, whatever dates those lines carry — they go with L.
Hex adds a remark on Tuesday, Saber moves the meeting to Thursday, Hex presses Undo on his remark, none of it seen by
her before: Thursday shows nothing (a change and its Undo she saw neither of — and by D4133 neither line is NEW).
Had she marked the remark seen first: Thursday 1. **Since D4141 both lines are listed on Thursday and not on
Tuesday:** an Undo's or a Redo's own line is listed on every day a line of its step is listed (§6.3; R39).

A line that counts goes into E and is filed, paired, folded and joined like any other. So a seen step with two details,
then undone, reads 2.

**Each line is judged by itself, not the step as a whole** (Astra 1). Hex moves Pike from a Tuesday–Wednesday meeting
into another Tuesday meeting. Saber marks Wednesday's window: that marks Pike's leaving (it is on Wednesday too), not
his arriving. Hex presses Undo. On Tuesday: the leaving line was seen and the Undo is not — it counts; the arriving
line was never seen and is undone — it does not. Tuesday reads "1 new". The first design read nothing.

**A publish that was undone — his rule since D4139 (16 Dec 26; it was Fable's reading R6): undoing a publish gives
"1 new" for the Undo, marked NEW, with its signatures still out of the count; a Redo adds nothing.** A publish that
stands counts nothing (§3.7). D4076 rules the Unpublish button: the day is a draft again, "1 new". A publish taken
back with Undo reads the same, under the same address `ver` a withdrawal has, so the two are never counted twice.
This is the one change whose Undo, both unseen, still counts — D4133's "a change and its Undo before you look add
nothing" is for every other change (§13 says this to the host as a point to confirm).
Reason: undoing a publish empties the four sign-off boxes of every saved plan
of the day and writes no line for them, as the Unpublish button does **(checked:** the comment at
`state/sched-commit.ts schedPostRestore`**)** — so the day is not as you knew it.
- It counts while its Undo's line is unseen. The publish line itself is never new to anyone (D4077, §3.7), so it is
  read as a line you have seen: this is the second case above — a seen change, an unseen Undo — and it is why this one
  step does not cancel with its own Undo. The Undo's line is an ordinary line: it wears NEW, "New to you" lists it,
  and "Mark all as seen" clears the count (§7.2).
- A Redo puts the publish back: it stands, and counts nothing again — also when you saw neither the Undo nor the Redo
  (where D4136 gives every other change "1 new"; D4139). **The Undo's and the Redo's own lines are then not NEW and
  sit only under "All changes" — his D4133** (it replaces reading R8, which kept them NEW).
- The signatures that publish used stay out of the count, as they do after an Unpublish (D4076: Unpublish **alone**
  gives "1 new"; D4139) — and they stay never NEW (D4077 as read; R7 of §13).
Cases: Hex signs four, publishes and presses Undo, none of it seen → 1; "New to you" lists one line, the Undo. Saber
saw four signatures; Hex publishes and presses Undo → 1, the same one line. Hex then presses Redo before she looks →
nothing; "New to you" lists nothing.

A withdrawal and its Undo cancel as any step does — its Undo is said to give the published day back **(not checked;**
the plan has a test confirm it, T-U8, and if the day does not come back as it was, the withdrawal's Undo counts as
the withdrawal does**)**. See §7.3 for what these cost.

**An Undo or Redo line with no change line under it.** If none of the steps an Undo or Redo line names has a line on D
that is loaded (the 2,000 limit; a change that wrote no line), these lines are grouped by their step. The group counts
once, as its own detail, while it holds an unseen line later than the latest one you saw. This can read one high (§7.3);
it can never hide a change.

**The Undo's line must reach every day its step's lines are on.** Today the Undo writer takes the step's records and
each of its lines' `date` to `end` **(checked:** `changelines.ts logReversed`**)**; it does not take a line's other span
(`wdate`, `wend`, `days`, `wdays`). The build adds them (§5.4), so an Undo can never be missing from a day its change
is listed on (Opus 4). If it ever were, the rule above simply sees no event on that day.

An Undo touching two days that are not neighbours writes one Undo line for each. **Each day is judged by its own
lines — his D4137 (16 Dec 26; his page's P3, this design's Q5 "A"; it was reading 3).** Hex moves a meeting from
Tuesday to Thursday, Saber marks it seen, Hex presses Undo: both days show "1 new". She presses "Mark all as seen" on
Tuesday; Thursday still shows "1 new" until she clears it from Thursday or the week. Two neighbouring days share one
Undo line, so had the move been Monday to Tuesday one press clears both.

### 3.6 Your own later change — dropped (D4074)

The first design's §3.6 is gone whole. Nothing you do yourself removes a line from E. Your own lines are never in E.
(One exception since, and it is his ruling: your own publish stops the signatures it used counting — D4076, §3.7.)

What that means on screen: Hex moves Tally from SODB to MASS BRIEF; before marking seen, Saber puts Viper into MASS
BRIEF herself. Both places still count, the move once: "1 new", until she presses "Mark all as seen". Hex changes a
start; Saber types her own start over it: still "1 new". Hex takes Bane off a crowd; Saber puts Bane back herself:
still "1 new" (D3466 as D4074 narrowed it: your own put-back adds nothing new; their change still counts unless you had
marked it seen).

### 3.7 Signatures and a publish (gap 6) — settled by his D4076

**His ruling (15 Dec 26, "Q2 D").** The white ORIG tag shows the day is out. So a publish adds nothing to "N new", and
the signatures it used stop counting — even when you publish the day yourself. Other unseen changes still count. If
someone publishes and then presses Unpublish before you look, the day is a draft again and reads "1 new". The day's
history still lists the publish and the signatures. This replaces D3957 (an unseen publish read "1 new") and narrows
D4049 (a signature stays new until marked seen **or used to publish**) and D4074 (your own publish is the one thing
you do that stops someone else's lines counting). It answers D4073's open total: four signatures and a publish read
nothing, not 5 and not 1.

**How the count does it — one step, after E is made (§3.1) and before grouping. Lines only; nothing saved; no sign-off
box is read.**

1. Find the publish lines on day D (`ver:pub`, §5.4) — **anyone's, yours included, seen or not.** They are read as
   markers only; your own lines are still never in E.
2. **A publish line that stands is taken out of E.** It has no address and counts nothing. (One that was undone:
   §3.5.)
3. **A signature line is "used", and taken out of E,** when it is a line on one of the four boxes (`sign:<role>` —
   signed or cleared), on day D, earlier in the history's order than a publish line on D, with no saved-plan line
   (`whole:plan`) on D between the two. Once used it stays out, whatever happens to that publish afterwards —
   unpublished or undone. **A "Sign-offs cleared" line (`clr:signs`, §2 row 5b) is used by the same test — his
   D4132 (16 Dec 26, K3 "B"):** clearing the boxes was part of signing the day again.
4. A withdrawal line (`ver:wd`) is its own detail `ver`. It counts once, under the ordinary rules — **and a later
   publish does not take it out: his D4131 (16 Dec 26, K2 "A").**

What that reads:
- Hex signs four boxes and publishes → **nothing**. The heading shows ORIG and, with nothing else to show, the History
  button. The window lists all five lines under "All changes"; "New to you" is empty (D4077, below).
- …and Hex also made two other changes Saber has not seen → **2**.
- Hex signs four, publishes, then presses Unpublish → **1** — the Unpublish alone.
- Hex signs four; Saber, who has not pressed "Mark all as seen", publishes the day herself → **nothing** (his page's
  P4; this design's Q6).
- Hex signs four and nobody publishes → 4, as before (D4049).
- Hex signs four, publishes, presses Unpublish; then Pike signs CUR CK again → 2: the Unpublish, and a signature no
  publish has used.
- Hex changes a start after the day went out → it counts as any change does (and reads "pending" on that day too).
- **Hex publishes Monday, presses Unpublish, changes the SODB start 07:45 → 07:40, signs and publishes again, all
  while Saber is away → 2: "The Original withdrawn" and the changed start, both NEW (D4131).** Seeing the withdrawal
  tells her to check for copies showing 07:45. Both publishes and both rounds of signatures count nothing.
- **Hex signs four, presses Clear, signs all four again and publishes; nothing on the schedule changed → nothing
  (D4132).** All ten lines are under "All changes", none NEW.
- **Saber had marked the four signatures seen; Hex publishes and presses Unpublish → 1, and only "The Original
  withdrawn" is NEW (D4139).**

**Spent lines — never new to anyone (his D4077, 15 Dec 26, "K1 B"; D4132 and D4139, 16 Dec 26).** The lines this
step takes out of the count are never shown as new either. Call them the day's **spent lines**: every publish line
(`ver:pub`) — the Original's or an amendment's (D4139) — every signature line a publish used, and every "Sign-offs
cleared" line a publish used (step 3; D4132). A spent line is treated as already seen by everyone, on every surface:
- it never wears NEW in the changes window and is never listed under "New to you" — the day's window or the week's;
- "All changes" lists it, as before (D4076: the day's history still lists the publish and the signatures);
- "Mark all as seen" has nothing to do for it. A day whose only unseen lines are spent shows "New to you 0", the
  window's own "Nothing new to you on Monday.", and the button greyed **(checked:** that is how the window already
  shows an empty tab**)**;
- it lights no gold dot and no History bubble shows it as new (§6.1);
- it never holds the bookmark back (§9).

Your own publish does the same for the signatures it used: Hex's four lines stop being NEW for Saber the moment she
publishes, and for everyone else. A signature no publish has used is an ordinary line — NEW, counted, cleared by the
button (D4049). So a line can stop being NEW with no press of the button: Saber sees "4 new" on Monday evening and
does not press; on Tuesday someone publishes; the day shows no count and the four lines are no longer NEW.

His reason, in his words: why would anyone need to see who signed, when the published day's four sign-off boxes
already show it — and "New to you 0" above five lines marked NEW is weird. It narrows D170 and D4047: someone else's
change stays new to you until "Mark all as seen" — not these lines.

How it is done: one set of line ids, made from the lines alone by the same pass that finds the used signatures, and
**one test — "new to me, and not spent" — asked inside the count** (`build-plan.md` step 2.1 item 7). **Since
D4133 the window, the button and the week's window ask one step further — "does the count rest on this line, on
this day" (§3.5 "Which lines wear NEW"; step 2.1 item 9) — which a spent line never passes.** Nothing is saved, and
no bookmark is written for a spent line.

**The readings this step was built on — his rule since 16 Dec 26, each by its ruling:**
- **Which signatures a publish "used" — D4139 (it was R1).** Every line on the four boxes before that publish, back to
  the day's last saved-plan line. Each saved plan has its own four boxes **(checked earlier:** the comment at the plan
  switch in `board.ts`; the boxes' own store not opened**)**, and a signature line does not say which plan it was
  made on (Astra 5). His words: signatures on another saved plan count separately; unseen signatures from before a
  plan switch and back stay NEW and count.
- **The whole box goes, not only its last signature — D4139 (it was R2).** A box signed, cleared and signed again
  stops counting, all three lines, when the day is published.
- **"Sign-offs cleared" — all four at once — goes with the publish — D4132 (R3 read the other way and is
  replaced).** Step 3 above.
- **An amendment going out is a publish too — D4139 (it was R4, and R9 for the window).** When AL1 goes out it counts
  nothing; neither its publish nor the signatures it used is NEW; a changed start you missed still counts. "AL1
  withdrawn" is NEW and adds "1 new", though the day stays published.
- **R5 — replaced by his D4077.** It read: the lines stay listed as new. He ruled the other way — "Spent lines",
  above.

**His rule since D4150, inside this step (they were R7 and R28 of §13):** a used line stays spent after its publish is unpublished or undone (R7 —
D4139 names only the case where you had marked the signatures seen); and "Sign-offs cleared" follows the signatures'
own limit — one made before the day was switched to another saved plan is not used by that plan's publish (R28).

Not a question:
- signed, then that box cleared, unseen, no publish → 1 (one detail, D4049);
- four signed, then "Sign-offs cleared", no publish → 5 (four details and one line that names no detail);
- a box emptied by the app itself (a change to the day's content moves out from under a signature; a publish spends
  them; an Unpublish or an undone publish empties them) writes no line and adds nothing: the change that caused it is
  what counts — where that change wrote a line on the day. **One cause wrote none — a change to an OIL setting on the
  Logic page. By his D4134 it now writes its own line on each day whose signatures it clears (§8.4).**

---

## 4. What stays, what goes

| Thing on this branch | Decision | Why |
|---|---|---|
| The bookmark — `state/changes.ts` (`upto` + `extra`, per squadron) | **Stays.** One reader is added: a function that builds the "marked one by one" list as a set once, for a whole pass (§9) | It is the "Mark all as seen" record D4047 and D4073 rest on. |
| `pl` on a history line | **Stays** | It is the detail's address. New values: `flag`, `info`, `pub`, `order:…`, `whole:…`, `ver:pub`, `ver:wd`, `role:…`, `clr:signs` (D4132), `clr:oil` (D4134), `calnote:…` (D4146). |
| `pv` on a history line | **Stays as written; the count reads it in one place** — a people line's membership before and after, to tell "added" from "taken out" (§2 row 12) | Nothing new is saved. The first design's new `pv` on the times line is **not built**: it served only settling. |
| `boxes` on a history line — the saved copy of the sign-off boxes | **Goes**, in the step that deletes the old count, not before | D4073: "never … a saved copy of the sign-off boxes". The old count reads it until then. |
| `step`, `rv`, `steps` | **Stay** | §3.5 reads them. |
| The whole old count in `changesmodel.ts`: `netRows`, `netAll`, `undoneSteps`, `signLine`, `publishVer`, `withdrawVer`, `isPubSwitch`, and the block "what you last knew against what stands now" (`Place`, `Op`, `newPlaces`, `liveCell`, `owners`, `membership`, `unitsOf`, `freshOf`, the `shownBoxes` / `storedBoxes` memo) | **Goes** | D4073 replaces the count; no fifth fix round. The new count reads no live cell, no warning list, no sign-off box. |
| The plain net count (`dayCounts().all`, `chgDayCounts().all`) | **Goes with it.** Nothing on screen reads it **(checked:** the only callers outside tests are `chgDayNew`, `chgDayHasLines`, `weekNew`, `dayFresh` and the tag**)** | No heading shows a plain count since D3501. Left in, it is a second count nobody sees, and it needs the old machinery kept alive. The host may hold this; the plan says how. |
| `elogInputDays`, `inputDetail`, `elogRowsForDates`' rule "an input's detail lines show on the days it covers now", `chgDayHasLines` | **Change for D4141 — they stop deciding the day of an input's line.** The window's list, and `chgDayHasLines` with it, ask §3.1's one test for an input's line; for every other line they are as built. The change is made where the window builds its list, beside these helpers (§6.3); the builder reports what still calls `elogInputDays` afterwards | Until D4141 this row read "stay, unchanged": D4073 changes the heading's count alone, and the list was widened, never cut. **His D4141 cuts it for an input's line** — listed on the day the input is on now, not on a day it left. Today's rule would keep listing it there: `elogRowsForDates` takes any line whose own dates touch the day **(checked)**. The tests that keep two squadrons' inputs apart through these helpers (Astra 9) must still pass, re-pointed if need be — a line is filed in its own squadron's history, so the lines-only test keeps them apart (**not checked;** the plan has the builder prove it). |
| The History bubble's and the gold dot's day test for an input's row (`histbubble.ts storyOf`, `seatInputLines`, `refreshHistDots` — "the line's own dates touch the row's day", found by the input's present id) | **Changes** — they ask §3.1's one test, and find an input's lines by all the ids a Leave War move joined. **And the bubble draws the "where it was" note under each line that has followed its input (D4148)** | D4079: the heading, the window, the dot and the bubble must agree. Today the meeting's Thursday row would not show Hex's Tuesday remark. D4148: the bubble shows the whole history with the same note as the window. |
| A calendar note's lines (`changelines.ts noteLines`) | **Gain a mark** — the note's own id; no words change (§5.4). The count, the list and the note follow the calendar note by it (§3.1) | D4146. Until now a note's line named no note, so nothing could follow it. |
| The window's paired-move line (`linesOf`), items, groups, "Group by: Item / Who", the gold dots | **Stay, unchanged** | The same. The count has its own pairing (§3.2), so nothing is shared and nothing imports in a circle (Opus 5, Fable 2). |
| D4048's reading "the built test of one Undo over two days becomes one acknowledgement (D338 (5))" | **Dropped, by name** | See §10, reading 3. The built tests already expect each day cleared by its own window **(checked:** `changes-fresh.test.ts`, "C01"**)**. |
| D3955 and every test and comment that holds it | **Rewritten** — `build-plan.md` step 3 names each | Replaced by D4074. |

---

## 5. Changes that leave no history line (gap 5) — each gets one

| # | Change | Where | State |
|---|---|---|---|
| W1 | Red box on/off on a flying line's jet | `ui/board.ts` `ds.lflag` | **checked** — `markEdit(key)` with no values writes no line |
| W2 | Red box on/off on a programme item | `ds.pflag` | **checked** |
| W3 | "Info only" on/off on a programme item | `ds.pinfo` | **checked** |
| W4 | Red box on a duty row | `ds.drflag` | **checked** |
| W5 | Red box on a sim row | `ds.srflag` | same shape, not opened |
| W6 | Red box on a typed ground row (a row from an input already writes the input's "red box" line) | `ds.grflag` | **checked** |
| W7 | "Info only" on a typed ground row | `ds.grinfo` | **checked** |
| W8 | A row moved one place by ▲ / ▼ | `ds.mvup` / `ds.mvdn` → `engine/reorder.ts applyMove` | **checked** — no call to any writer |
| W9 | A row, a line, a jet, a note or a wave dragged to a new place | `ui/rowdrag.ts` → `applyMove` | **checked.** **Not** a wave's in-time lines: that drag already writes the box's own line, old order → new order (`reorder.ts moveInTime`) — it gets no second line (Astra 8) |
| W10 | A section's ⇅ Auto sort (only "Sort all" writes a line) | `ds.sortsec` | **checked.** A wave's sort also orders its in-time lines, with no line |
| W11 | A calendar note moved to another day: its line is dated the day it reached only, so the day it left shows nothing | `state/changelines.ts noteLines` | **checked** — the line carries no `wdate` |
| W12 | On Edit Schedule's week, a man dragged from one day to a place on another: only his leaving is written; the day he reaches gets no line | the week's drag | **not checked by me** — chat 379's walk found it ([DRAFT-COUNT-PREEXISTING] (5)) |
| W13 | A saved plan renamed in Manage plans | `ui/DraftsModal.tsx` → `draftRename` | **checked** — no line (Astra 6) |
| W14 | A saved plan deleted in Manage plans | `ui/DraftsModal.tsx` → `draftDelete` | **checked** — no line (Astra 6) |
| W15 | A day's remark on the Inputs calendar set, changed or cleared | `ui/InputsCal.tsx` → `state/plan.ts setDayRemark`; saved as the day's own record | **checked** — the line writer handles calendar notes only, never a day's remark (`changeLinesFor`) |
| W16 | The people on a calendar note put in another order, nobody added or taken off | `InputsCal.tsx` → `movePuckPerson` | **checked** — `noteLines` compares who is on the note as a set, so a new order writes nothing |
| W17 | A day's calendar notes dragged into another order | `InputsCal.tsx` → `movePlanSection` | **checked** — each note keeps its words, day and people; only its place in the list changes, which `noteLines` does not compare |
| W18 | **An OIL setting changed on the Logic page, so a day's signed boxes show empty (his D4134)** | the Logic page's save | **checked in part** — no history line is written from the Logic page's files; the box shows empty because what it was signed for no longer matches (`publish.ts signShown`). How the save is recorded: **not checked** |

Not a missing line: dragging a whole section to a new place changes only how the day is shown, not the day. On Quals, a
SANS tick whose Undo does nothing ([DRAFT-COUNT-PREEXISTING] (3)) is a fault of that Undo; the tick's own line counts
correctly.

### 5.1 The lines to write — names and what each records; the words are not settled here

Every line below is new on screen (it shows in the changes window; the keyed ones also light a gold dot and lead a
History bubble). **Each needs his look first** (D1625). The words in quotes are **placeholders**: the host drafts the
words, a fresh reviewer checks them (D2441), and only then does he see them.

**Since 16 Dec 26 the words of nine of them are his:** `words/final.md` L1–L3 and L5–L9 (his D4135, look only) and L4
(his D4078, "‹list› · Auto sorted"). The placeholders in the table stand only for the note-moved and arrival lines
(which use words already built) and for **the one line still without words — the OIL-setting line, last row (D4134):
its proposed words go to him before it is added.**

| Line | Written for | What it records | Placeholder |
|---|---|---|---|
| **Red box line** | W1, W2, W4, W5, W6 | which row (its key, the cell `markEdit` already marks), off → on or on → off; mark `pl: 'flag'` | "‹the row's name› · ‹red box — words to be drafted›" |
| **Info-only line** | W3, W7 | which row, no → yes or yes → no; mark `pl: 'info'` | "‹the row's name› · ‹information only — words to be drafted›" |
| **Row-order line** | W8, W9 | which list had a row moved (the wave, the duty block, or the day's section); mark `pl: 'order:<list>'`. No before and after | "‹the section or wave› · ‹order changed — words to be drafted›" |
| **Section-sorted line** | W10 | which list was sorted; the same mark `pl: 'order:<list>'`, so a sort and a drag in one list are one detail | "‹the section or wave› ‹sorted — words to be drafted›" |
| **Note-moved line** (exists; gains a day) | W11 | the day the note left, as `wdate` — so the line shows on both days, as a moved input's does | no new words; it is newly listed on the day the note left |
| **Arrival line across days** | W12 | the man put on the place he reached, on that day — the ordinary "put on" line every other drop writes | the existing "put on …" words |
| **Plan-renamed line** | W13 | the day, the plan's old and new name | "‹plan renamed — words to be drafted›" |
| **Plan-deleted line** | W14 | the day, the name of the plan that went | "‹plan deleted — words to be drafted›" |
| **Day-remark line** | W15 | the day, the remark's words before → after (set, changed or cleared); mark `pl: 'dayrmk'`, so a remark set and cleared is one detail | "‹day remark — words to be drafted›" |
| **Note-people-order line** | W16 | the day, which calendar note; mark `pl: 'order:calnote:<the note's id>'`. No before and after | "‹the note› · ‹people reordered — words to be drafted›" |
| **Calendar-notes-order line** | W17 | the day whose notes were reordered; mark `pl: 'order:calnotes'` — one line a drag, not one a note | "‹calendar notes reordered — words to be drafted›" |
| **OIL-setting line (D4134)** | W18 | **one line on each day whose signatures the change cleared:** the day; who changed the setting; which setting, its value before → after; that the day's sign-off boxes cleared because of it. Mark `pl: 'clr:oil'`. Filed under "The day", no key — it lights no dot on a box. The writer and when it writes: §8.4 | "‹who› changed ‹the OIL setting› ‹before → after› — sign-offs cleared — **words not settled; they go to him first (D4134)**›" |

Choices made here, each the agent's:
- **The red box and info-only lines are keyed to the row** (the cell the app already marks for them: a programme
  item's name box, a jet's remarks box). So the window files them under their item and a tap goes to the row. The cost,
  to be shown in his look: that box gains a gold dot while History is on, and its bubble leads with the red box line
  (Fable 10). The other way — a line with no key, filed under "The day" — shows nothing on the box; the host may put
  both to him.
- **A typed ground row only.** A row that came from an input already writes the input's own "red box" / "information
  only" line **(checked:** `inputLines`**)** — it must not get a second.
- **The plan lines name no detail** (row 21): each counts once.
- **The three calendar lines (W15–W17) are filed under "The day"**, as a calendar note's lines are, on the note's or
  remark's own day. The two order lines are read by §2 row 7 (one order detail a list); the day-remark line by its
  own mark (§2 row 7, beside it: `pl` is exactly `dayrmk` → address `dayrmk`).
- Written before the change is saved, as `logRow` is, so the line rides the edit's own command and its Undo names it.

#### One more piece of new on-screen words — the "where it was" note (his D4141; its words his D4144; in the bubble too, D4148; for a calendar note, D4146)

Not a history line: nothing is written or saved for it. It is a second, quieter line the changes window and the History bubble draw
**under** a line of an input or of a calendar note, worked out each time from the lines (§3.1, rule 8).

| | |
|---|---|
| **What it says** | where the input was when that change was made: `‹name› was on ‹days›`. **His words since D4144 (16 Dec 26, round 10, his card N "A"; look only) — the words a fresh Fable reviewed, `words/note-review.md`.** **‹name› is the input's own name exactly as its history line already writes it** (`inpLabel`, `engine/inputs.ts`): its **title if it has one, else its kind** as the app writes it. "Planning" is NOT a kind — it is the title someone typed on a Meeting input in his example. So: a Meeting titled "Planning" → "Planning was on Tue 14 Jul"; an untitled Meeting → "Meeting was on Tue 14 Jul"; untitled leave → "LL was on Thu 16 Jul"; an untitled appointment → "Appointment was on …"; an Attach → "Attach was on …" (its name **without** the "· 145 Sqn" part). **‹days›** in the history lines' own date style (`dayWord` / `spanWords`, `state/changelines.ts`), weekday kept: "Tue 14 Jul"; several days "Tue 14 Jul–Thu 16 Jul" (unspaced en dash); days not in one run "Tue 14 Jul, Thu 16 Jul". Never "14/7" (it reads as the timestamp on the right; his N "B", not taken); never a plain kind word in place of a title (his N "C", not taken). The line's own "14 Jul" stays beside it. **A calendar note (D4146): "Note was on Mon 13 Jul" — the plain word "Note", never the note's quoted words, which the line above already gives (R43).** The older placeholder "Meeting was on Tue 14/7" elsewhere in this design is superseded by this row |
| **Why these words and not "made on Tuesday"** | told to him with Astra's view: Hex may have written the remark on Monday, for Tuesday's meeting. The note is about where the meeting stood, not when the remark was typed |
| **When it shows** | only when the input no longer covers the days the line was written for: a one-day meeting — its present day differs from the line's; an input of several days — it now covers **none** of the days the line was written for (his rule since D4150 — it was R37); a calendar note — its present day differs from the line's (D4146). Never on a line still listed on a day it was written for |
| **Which lines** | **every line of the input — his D4143: the whole history goes with the meeting, the filing ("Planning filed") and the remark each with the note.** So also its times, its title, a man added or taken off, "whose". **Whoever made it, and whoever looks, seen or not — his D4142: one record, the same lists for everyone.** Never on the move's own line: its words already say from where to where (his rule since D4150 — it was R36). **And every line of a calendar note that has moved, its move line apart (D4146)** |
| **Which day it names** | the days the line was written for, not the input's last stop: after Tuesday → Thursday → Friday the remark's note still says Tuesday (R36; his rule since D4150) |
| **How long** | as long as the test holds. **It stays after NEW goes (D4141)** — "Mark all as seen" does not touch it. It goes if the move is undone and the meeting is back on Tuesday, and returns on a Redo |
| **Where** | in the changes window, under the line, in quieter text — on "New to you" and "All changes", the day's window and the week's, "Group by: Item" and "Who". **And in the History bubble on the input's own row, under each line the bubble tells — his D4148 (R38, the window only, is not taken): the bubble shows the meeting's whole history — the filing, Hex's remark and Saber's move — with the same note under the filing and the remark; the gold dot as before.** A calendar note has no box with a bubble — its lines carry no key **(checked:** `noteLines`**)** — so its note shows in the window only |
| **The words** | **settled — his D4144.** Opus drafted, a fresh Fable reviewed and adjusted (D2441), and he saw them pictured under Hex's "Room 2" line on Thursday at desktop and phone width (D1625, D853) and chose A. **The note is drawn in this build**, in the window and in the bubble, from one function that turns a line into the note's words (`build-plan.md`, step 3c; T-D27 holds a titled input, an untitled one and a calendar note) |

**Settled with D4144 — "the line's own '14 Jul' kept beside it".** As it was written: the followed line's own words were written while the meeting stood on Tuesday and may
already name that date (§13, "The line's own words are not changed"). The picture must show the line and the note
together, so he can judge whether the two repeat each other.

### 5.2 Finding the ones nobody has named — a check on every command, not a list of buttons

The first design drove a list of controls and asked only "did a line appear". That passes W11's kind of hole — a line
that exists but misses a day — and it covers only the board and the week (Opus 8, Fable 7).

The build adds one checker instead, used only by tests:

> After every command a person makes, work out the days that command changed — from its own record of changes.
> **Each of those days must have a line of that command's step on it** (`rowTouches`).

The checker has **its own** way of finding the days, wider than the Undo line's. The Undo's writer gives no day for a
change to a day's book — its sign-off boxes, its saved plans, which plan is live — or to a day's title **(checked:**
`logReversed`'s loop names neither `sched.book` nor a `plan` record other than a calendar note**)**. Lifted from there,
the checker would never have seen a plan renamed or deleted (W13, W14), nor a future sign-off that forgot its line. The
Undo's writer itself is left as it is.

It checks **after the turn's lines are kept**, not at the moment the command lands: several lines are written just
after their command and kept a moment later (a day template, a plan switch, the OIL switches, a cancel's reason)
**(checked:** `editlog.ts hold`, and the note on a turn's step in `changelines.ts`**)**.

**What it cannot see:** a change that names no day at all — a setting. The one setting known to change what a day
shows — an OIL value clearing its signatures — has its own writer and its own tests since D4134 (§8.4); the checker
still does not look at settings.

It runs in two places: (1) in the audit test, which presses each control of §5's table and the rest of the board, the
week, an input's window, the request door, the Leave War, the OIL switches, Quals and Admin through their real
handlers; (2) switched on for the whole existing test suite, where every test that makes a change becomes a probe. A
command that fails is a finding; it gets a line in the same build or goes to the host with its reason.

### 5.3 The input's "times" line — not built (D4074)

The first design added the start and end to the times line so settling could tell them apart. Nothing settles now. The
input is one detail whichever of its times changed. No change to that line.

### 5.4 Marks on lines the app already writes

No words change. Each mark is a value of `pl` on the line; none is a new record.

| Mark | On which line | Read by |
|---|---|---|
| `whole:plan` | "Plan … created"; the plan switch | §3.3's fold. Matching these by their words is what broke in v5 |
| `whole:tpl` | "Day template … applied" | the same |
| `whole:ver` | a version loaded onto the working copy | the same |
| `ver:pub`, `ver:wd` | "Published — …"; "… withdrawn" (`boundaryLines`) | §2 row 6; §3.7's step — which signatures a publish used, and the publish itself counting nothing (D4076); §3.5 — a publish undone. The first design told these by their words (Fable 8) |
| `clr:signs` | "Sign-offs cleared" (`ui/interactions.ts` ~1935 — **checked:** written today with no mark) | §2 row 5b; §3.7 step 3 — a publish uses it (D4132) |
| `pub` | a note made public or scheduler-only | §2 row 19, so it is never read as the note's words (Astra 4) |
| `role:<wave id>.<formation id>` | a Blue/Red answer, where the writer finds the formation on the loaded week | §2 row 11's chain (Astra 8). Not found: the line is written as today |
| `calnote:<the note's id>`; `calnote:<the note's id>:moved` on its moved line | every line of a calendar note (`changelines.ts noteLines`) — **D4146** | §2 row 15b; §3.1 — which note a line belongs to, and which line is its move. Not an address (R40) |

And one writer change that is not a mark: **the Undo's and Redo's line takes every day its step's lines touch** — each
line's `wdate`–`wend`, `days` and `wdays` as well as `date`–`end` (§3.5; Opus 4).

**Reading (the agent's):** making a line's own address more exact is not "saving something extra" in D4073's sense — no
new record, no copy of the day.

**These marks go in with the switch to the new count, not before** (`build-plan.md` step 3). The old count reads any
`pl` on a keyless line as a place **(checked:** `changesmodel.ts` ~725**)**, so a mark added early would change what it
counts.

---

## 6. What each surface shows

### 6.1 The day heading (and the ⓘ panel, the picker's gold dots, the admin's clock)

- A day not yet published: "N new" from this count; with nothing to count, the History button (D3501).
- A published day: "N pending" when something waits, its gold dot lit when this count is above nothing; with nothing
  waiting, "N new" from this count. **His rule since D4139:** on a published day's working copy "N pending" comes
  first, and schedule changes count as on a draft — one count is used for both, so the two can never disagree and
  nothing of the old count is kept alive. A day that has just gone
  out, with nothing else unseen on it, shows no count at all: the publish and the signatures it used add nothing
  (D4076), and its window's "New to you" is empty (D4077). Changes made before it went out that you have not seen
  still count there ("2 new" beside ORIG).
- The ⓘ Day details panel reads the same function (D3960).
- The window's day picker dots: each day's own number — so a day whose only unseen lines are spent shows no dot.
- **Gold dots and the History bubble (D4077).** No gold dot is lit by a spent line, and no bubble shows one as new.
  As the app is built this follows from the one test of §3.7 and needs nothing more: the heading's dot, the picker's
  dots and the clock all go by this count, which a spent line never enters; a signature's line and the publish line
  carry no key **(checked:** `oilsign.ts` 61, `changelines.ts` 628**)**, so no box of the day gets a dot or a bubble
  from them; and the bubble asks of no line whether it is new **(checked:** `histbubble.ts` has no such test**)**. Any
  surface that later asks "is this line new" asks the one test, never the bookmark by itself.
- **An input's own row — its gold dot and its bubble — follows the input (D4079).** Today the row of a meeting shows,
  and is dotted by, only the lines whose own dates touch the row's day **(checked:** `histbubble.ts storyOf`,
  `refreshHistDots`, `seatInputLines`**)**. So after P2's move the meeting's Thursday row would not tell Hex's remark,
  while Thursday's heading counts it and the window's tap lands on that row. The build makes the three ask §3.1's one
  test: a line of the input is told on the row's day when it is on that day **now**. The meeting's Thursday row is
  dotted, and its bubble tells Hex's remark and Saber's move; a man Hex put into the meeting has his line on his puck
  there. Nothing on Tuesday can show it — the meeting has no row there any more, and since D4141 Tuesday's window
  does not list it either. The lines are found by every id a
  Leave War move joined (§3.1, rule 7), so a re-filed leave keeps its story. **His rule since D4148 (it was R22):** with
  History on, Saber points to the gold dot on Thursday's row in Personal Inputs, and the bubble shows the meeting's
  whole history — the filing, Hex's remark and Saber's move — **with the same "‹name› was on ‹days›" note under the
  filing and the remark as in the changes window** (§5.1). The gold dot is as before. R38 — the note in the window
  only — is not taken.
- **The admin's clock on Edit Schedule:** the lines that count on any day of the loaded week, taken together and
  grouped once — a line or an input covering several days counts once there. It is worked out from the days' own
  answers, never by running §3.5 again over the week as if it were one long day (Astra 1's second case: a move seen,
  undone, one day marked, redone — the day reads 1 and so does the week).
- The "OG" tag on a puck (D172): worn where a counted line put that man on that place — a fixed seat by its key, a
  list by `<list>|<man>`. For a man someone put into an input, the tag follows the input with the count: Hex puts Pike
  into Ranger's Tuesday meeting, Saber moves it to Thursday — Pike's puck on the Thursday row wears it (D4079 as
  read — his rule since D4150, it was R23). As today, whether the puck still holds that man is checked as the puck is drawn. Your own
  change does not take the tag off a puck someone else changed (D4074's reading): Tally's puck in MASS BRIEF keeps its
  tag after Saber adds Viper beside him. **His D4139:** the OG tag leaving a puck changes no count. **Reading (the
  agent's):** the check as the puck is drawn is not "reading the live schedule to work out the count", which reads
  nothing live.

### 6.2 The window's "New to you" tab and "All changes"

**The tab's number — his D4130 (16 Dec 26, Q1 "A"; it replaces D3958, which let the tab count its lines).**

- **How it is worked out.** The number on "New to you" is the count itself — for a day's window that day's "N new"
  (the very function the heading reads, §6.1), for the week's window the week's number, the one on the admin's clock
  (his rule since D4150 — it was R27). **It is never a count of the lines the tab lists.** On a
  published day whose heading shows "N pending", the tab shows what "N new" would read there — the same count,
  whose gold dot the heading lights.
- **What the tab lists.** The lines that wear NEW on that day (§3.5 "Which lines wear NEW") — every one, grouped by
  item as built. The list does not change with the number.
- **The number can be lower than the lines listed, or higher.** Hex adds PLANNING to Tuesday and fills in its name,
  start, end and remarks: Saber presses "1 new" and sees five entries, with 1 on the tab (his own example). One Undo
  of a start and an end she had seen: "2 new", 2 on the tab, over one listed line — the Undo (told to him with Q1).
- **0 and an empty list go together — always.** The count is nothing exactly when no line wears NEW: every counted
  detail rests on at least one NEW line (§7.2), and a line is NEW only where the count rests on it (§3.5). So "New to
  you 0" is always over the window's own "Nothing new to you on ‹day›." with the button greyed, and a tab above 0
  always lists at least one line. A day only signed and published shows no count in either place (his example).
- **Where R10's two cases land.** (a) Several lines on one detail — "1 new" on the heading, 1 on the tab, five lines
  listed (D4130). (b) A change and its Undo, neither seen — no count, 0 on the tab, nothing listed; both lines are
  under "All changes" without NEW (D4133). The picture he called weird — a tab reading nothing above lines marked
  NEW — cannot be drawn any more.

**The lists.**

- "All changes" lists every line, as built; nothing is hidden, a change and its Undo included (D338, D3462).
  **Which day's list holds an input's line is his D4141:** the day the input is on now, with the "where it was" note
  under it when that is not a day it was written for; the day the input left lists the move away and not that line
  (§6.3). No line is dropped from the history — it is listed in one place instead of two (§7.1).
- **"New to you" no longer lists a line the count does not rest on (D4133, narrowing D3462, D170 and D4047):**
  someone else's change and its Undo, both before you look — neither is listed, neither is marked NEW (his K4: Saber
  puts Ranger on Tuesday's SODB; Hex moves him to Wednesday's and presses Undo; she sees no count, no gold dot and
  nothing under "New to you"); a publish undone and redone before you look — neither the Undo nor the Redo; the
  change whose Undo alone you marked (D4138).
- **A publish and the signatures it used are listed under "All changes" only — his D4077 (K1, "B").** D4076 keeps
  them in the day's history; D4077 says they are never marked NEW and never sit in "New to you". They are the spent
  lines of §3.7 — with "Sign-offs cleared" before the publish (D4132) and an amendment's publish and signatures
  (D4139). On a day that went out with nothing else unseen: the heading shows no count, "New to you" reads 0 over
  "Nothing new to you on ‹day›.", the button is greyed, and "All changes" lists the five lines without NEW. The
  week's window is the same. Your own publish does the same for the signatures it used. This replaces reading R5.
- "Mark all as seen" marks every line the tab lists as new, for that day or week, for you alone (D4047). **It is
  enabled exactly when the tab's number is above 0.** It never marks a spent line and never needs to. (What the same
  press does, unseen, for quiet lines so they stop holding the bookmark: §9.)
- **How the window is reached when nothing is new.** A day with no count shows the History button, and that button
  opens the window on "All changes" **(checked:** `ui/html.ts` ~1972, `data-chgtab="all"`; the count opens it on "New
  to you", ~1955**)**. So the lines D4133 and D4077 keep out of "New to you" are what she sees first. This answers
  what R11 left unchecked; nothing is built for it.

### 6.3 Gap 11 — the heading and the window agree on the day of a new line (rewritten for D4079)

His D4049 ruled the day a change shows **as new**: the day it was made for, read then as the dates on its own line.
**His D4079 replaces that for an input:** the change is new on the day the input is on **now**. For every other line
the line's own dates still say the day.

**The NEW mark asks §3.1's one test.** A line wears NEW in a day's window only when it is unseen, **is on that day by
§3.1** — its own dates, or for an input's line the days the input is on now — **is not a spent line (D4077, §3.7),
and the day's count rests on it (D4133; §3.5 "Which lines wear NEW")**. The "New to you" tab lists the lines that
wear NEW. The heading counts by the same test, so the two cannot disagree on the day — and since D4130 the tab
shows the heading's number.

**Which day's list holds a line — his D4141 for an input's line (it replaces "the list stays as built, with one
widening", and reading R21).** Until D4141 a day's list held every line whose own dates touch the day, an input's
detail lines on the days the live input covers now, and any line §3.1 put there — so Hex's remark was listed on
Thursday as NEW and again on Tuesday without NEW. He ruled that out: on Tuesday it sits "silently", a copy on both
days lists it twice in the week, and it could look dealt with on Tuesday while still NEW on Thursday. The rule now:

1. **A line that is neither an input's nor a calendar note's** is listed as built — on every day its own dates touch.
2. **An input's line** (§2 rows 10 and 12 to 15) **is listed on day D exactly when §3.1 puts it on D** — the day the
   input is on now. It is **not** listed on a day the input has left, whatever dates the line carries, and the live
   input is not asked. So the list, NEW, the count, the dot and the bubble all go by the one test.
   - **For everyone — his D4142.** The test reads the lines and nobody's bookmark, so every person sees the same
     list on every day. Saber had seen Hex's remark before she moved the meeting; Viper, a scheduler, later opens
     Tuesday's history: he sees only the move, and finds the remark on Thursday with its note. Only NEW differs
     from person to person.
   - **The whole history — his D4143.** Every line of the input goes, old or new, seen or not: Tuesday's history
     held "Planning filed" (Saber's, seen long ago) and Hex's remark; after the move Thursday lists both, each with
     the note, and Tuesday shows only the move away. The meeting's history is in one place, the day it is on now.
   - **A calendar note's line the same — his D4146.** Its lines (§2 row 15b, and its people-order line) are listed
     on the day the note is on now, each earlier line with "Note was on Mon 13 Jul" under it; the day the note left
     lists only the move away.
3. **The move's own line stays on both days** (D4141: "Tuesday keeps only the move line"). It is listed on the days it
   left, which never follow anything, and on the days it reached (§3.1, rule 4). A tap on it from the day it left
   goes to the meeting where it is now. After a second move the first move's reached half has followed the meeting
   on, so the middle day lists only the move away from it (his rule since D4150 — it was R34).
4. **An Undo's or a Redo's own line is listed on every day a line of its step is listed** (R39; his rule since D4150). For a step with no
   input's line this is the built list. For Hex's Undo of his remark after the move, it is Thursday, beside the
   remark, and not Tuesday.
5. **The week's window** lists a line once if rule 1 to 4 puts it on any day of the week — never twice (the built
   list is by the line itself, not by day).
6. **`chgDayHasLines` — whether a day shows the History button — asks the same list:** true exactly when the day's
   list holds a line. A day an input left always keeps one, the move away (rule 3), so the button stays; without
   this the button could open an empty window, or a day could hide a line behind no button.

**The "where it was" note (D4141; §5.1).** Under a followed line the window — and, on an input's row, the History bubble (D4148) — draws one quieter line saying where the
input was, when the input no longer covers the days that line was written for. It shows with or without NEW and is
not a line of its own: it is not counted, not marked by "Mark all as seen", and a tap on it is a tap on its line.

His case, on each surface:
- **Thursday:** "1 new". Its window lists Hex's remark as NEW, **with the note under it ("Planning was on Tue 14 Jul" —
  D4144)**, and Saber's move; "New to you" lists the remark, with the note. Pressing "Mark all as seen" there
  clears the count; the remark stays under "All changes" without NEW, **the note still under it**. A tap on the
  remark goes to the meeting's row, which is dotted and whose bubble tells the meeting's whole history, the filing and the remark each with the same
  note (§6.1, D4148).
- **Tuesday:** nothing new. **Its "All changes" lists Saber's move away and nothing else of the meeting — not Hex's
  remark.** A tap on the move goes to the meeting on Thursday. "New to you" is empty and its button greyed.
- **The week's window** lists the remark once, NEW, with the note, under the meeting; and the move once.
- **Tuesday's History button stays** — the move is a line of that day.

His J2 case (D4146) — Hex rewords Monday's calendar note, Saber drags it to Wednesday before checking:
- **Wednesday:** "1 new". Its window lists Hex's "words" line as NEW, with "Note was on Mon 13 Jul" under it, and
  Saber's move; the note's own "added" line is there too, with the same note under it.
- **Monday:** nothing new. Its "All changes" lists Saber's move away and nothing else of the note.
- **The week's window** lists each of those lines once.

Where each line is listed in the harder cases is proved in §7.1, "A followed line is always listed on some day".

Q4 of §12 is answered by D4079, J1 of §13 by D4141 and J2 by D4146; all three are kept there for the record.

---

## 7. Proofs, in words

### 7.1 No change is hidden

Claim: if the day's heading shows nothing new, every detail of the day is as it stood when you last pressed "Mark all as
seen", except for what you changed yourself — with the stated limits below.

1. **Every change made to a day's own records writes at least one line on that day.** §5 closes the known holes.
   §5.2's checker asks this of every command that changes a day's content, its book, its title, its inputs, its notes
   or its hidden warnings, on every day it changed, across the whole test suite, and stays in the suite. It does not
   cover a change that names no day — the first limit below.
   **Would it have caught W15–W17 without their being named?** Yes for all three, as the checker now stands: a day's
   remark is the day's own record (`dm:<iso>`), and a calendar note's order and its people's order are saved on the
   note's own record (`pp:<id>`, which carries its day and its place in the list — **checked:** `state/persist.ts`).
   The finder maps both kinds to their day, so any test that sets a remark or reorders notes fails until a line is
   written. Before the blind read added the day's title to the finder, W15 would have been missed; and no test drove
   these three doors, which is why they are now in the audit's list by name as well.
2. **Every unseen line of someone else's on the day is in E**, with one exception: the step is undone now, and you never saw
   it standing — you saw nothing of it, or only its Undo (his D4138). Then the Undo has put back the step's own snapshot, so the day is as you knew it. The one case
   where an Undo leaves more behind — a publish, which empties the sign-off boxes — never cancels.
   **And one exception that is his ruling (D4076, D4132):** a publish that stands, and the signature lines and
   "Sign-offs cleared" lines a publish used, are not in E. The day did change — it went out, and its four boxes are spent — and the ORIG tag is what says so.
   By D4077 these same lines are never listed as new either: the tag, and the four boxes on the day and on its
   print, are what show them, and "All changes" keeps them.
3. **Every seen line whose step has since been undone or redone without your seeing it is in E** (§3.5).
4. **Every line in E counts, in exactly one detail**: its own address, the item or input or wholesale change it folds
   into, the move it is a leg of, or itself when it names none (the last branch).
5. **Pairing, folding and joining only merge.** A group is counted while it holds one line. No step takes a line out
   of E — save §3.7's one step, a publish and the signatures it used (D4076). In particular nothing you do yourself
   does (D4074), save your own publish, and that only for those signatures — the whole class of holes the three reads found in the
   first design (a Monday box settled by signing Tuesday's; a start settled by changing the end; a wave's kind settled
   by retyping its name; a date range; a note made public; an Undo after your own change) has no rule left to live in.

So a zero means: no unseen line, and no unseen Undo or Redo over a line you had seen — or only changes cancelled by
their own Undo that you never saw — or the day went out, with the signatures that took it out, which the ORIG tag
says (D4076).

**The limits, each stated to him rather than hidden:**
- **a change to an OIL setting that clears a day's signatures now writes a line on that day (his D4134, §8.4) — it
  was the one known way a day could differ with nothing new shown. What is left of it: for a week nobody has open,
  the line is written when the week is next opened, which is before anyone can look at it; and whether any other
  Logic setting can empty a box was not checked (R29 of §13);**
- the 2,000-line limit (§8.1);
- a Quals change shows on the day it was made, not on the days whose pucks it changes (§8.3);
- **only an input and a calendar note follow their own moves (D4079, D4146).** A planning request, a typed row and
  a man dragged across days stay on the day written on their own line (his rule since D4150 — it was R24); so does
  a calendar note's line written before its mark existed (R42). Each is still counted, on that day;
- **a change of an input's days that wrote no dates line** would leave its earlier lines on the old day — counted, on
  the wrong day, and since D4141 listed there too, on a day the input no longer stands. Still listed, still
  counted, never on no day. None is known; §5.2's checker asks a line of every command on every day it changed,
  which covers a move's two days;
- a change made on another saved plan of the same day is listed and counted on that day, but the line does not say
  which plan (it never hides; it may puzzle);
- two devices' clocks, at the database step (§8.2).

#### A followed line is always listed on some day (his D4141)

D4141 takes an input's line off the list of a day the input has left. The claim to hold: **no line of an input is
ever on no day's list — it is listed on every day §3.1 puts it on, and §3.1 always puts it on at least one.** Below,
"the remark" is Hex's line; the same holds for any line of the input — its filing too (D4143) — and for whoever
looks (D4142): the proof never asks who is reading or what they have seen. **It holds word for word for
a calendar note's line (D4146):** its set starts from one day, and every move of a note leaves one day and reaches
one.

1. **The set of days is never empty.** §3.1 rule 3 starts from the line's own days — at least one — and each move
   takes away the days it left and adds the days it reached, at least one. A delete, an approval taken back and an
   Undo are not moves and take nothing away. So the walk always ends on at least one day.
2. **The list asks that same set** (§6.3, rule 2) — not the live input, which a deleted input no longer has. So the
   line is listed on each of those days. If the day is in another week, it is in that week's windows.
3. **Nothing else takes a line off a list.** "New to you" may leave it out (seen, spent, quiet); "All changes" never
   does.

Case by case, where each line is listed:

| What happened after Hex's remark on Ranger's Tuesday meeting | The remark is listed on | The note | The other lines |
|---|---|---|---|
| Saber moves it to Thursday (his case) | Thursday only | yes — it was on Tuesday | the move: Tuesday and Thursday |
| …then moves it on to Friday | Friday only | yes — Tuesday, the day it was written for | the first move: Tuesday and Friday; the second: Thursday and Friday (R34) |
| …then **deletes** the meeting on Thursday (R17) | Thursday only — the day it was last on, though no meeting is there now | yes — Tuesday | the move: Tuesday and Thursday; the delete: Thursday |
| Saber moves it to **next week's** Monday (R19) | next week's Monday only. **This week lists it on no day** — the week it left no longer lists it either, in the day windows or the week's | yes | the move: this week's Tuesday, and next Monday. So this week's Tuesday keeps a line, and a tap on it goes to next week |
| Saber moves it to Thursday and presses **Undo** (R15) | Tuesday only — the move does not stand | no | the move and its Undo: each on Tuesday and Thursday (the move line's own two halves; nothing follows an undone move) |
| …then presses **Redo** | Thursday only | yes, again | the move, its Undo and its Redo: Tuesday and Thursday |
| Hex presses Undo on his own remark after Saber's move (R20) | Thursday only, with its Undo beside it (R39) | yes, on the remark | the move: Tuesday and Thursday |
| The meeting ran Tuesday to Thursday and Saber makes it Tuesday to Friday (R16) | Tuesday, Wednesday, Thursday and Friday — once in the week | no — it still covers the days it was written for | the dates line: the same days |

**Part of a leave moved on the Leave War — his D4149 (it was R18, then R35).** Hex changes a remark on Ranger's leave of
Monday to Thursday. On the Leave War Saber moves the Thursday to Friday; Monday to Wednesday stay.
- **The remark:** Monday − Thursday is where it was written; the move left Thursday and reached Friday; so it is on
  **Monday, Tuesday, Wednesday and Friday**. It is listed on each of those four days, counts 1 on each and once in
  the week, and the row of the leave on each of those days tells it in its bubble. **It is not listed on Thursday.**
- **The note:** none — the leave still covers days the remark was written for (R37).
- **The war's "moved" line:** Thursday (the day left) and Friday (the day reached). It is not listed on Monday to
  Wednesday: nothing moved there.
- **The days left behind — Monday, Tuesday, Wednesday — keep the remark.** This is the hole Astra's view named ("the
  days left behind could lose their remark"). Under the fifth revision's rule — "the ids are one input on the days
  the line reached" — the remark would now be listed on Friday alone, and three days on which the leave stands
  untouched, carrying that remark, would say nothing of it. Rule 3's walk closes it.
- **What is not checked, and the builder proves:** that the war's line for such a move carries exactly the day left
  and the day reached (read in `warInputLines`, not run); and what the piece that landed on Friday holds — the
  design assumes it carries the leave's remark, as a moved leave does. If the new piece starts blank, Friday would
  list a remark that record does not hold; the builder reports it, and does not settle it.

**The week's window lists it once.** The week's list is made of lines, not of days: a line §3.1 puts on one or more
days of the week is one entry (§6.3, rule 5). The remark is never there twice — the thing a copy on both days would
have done — and never there while its input is in another week.

**"Mark all as seen" and the note.** The press marks the remark on Thursday; the note stays (it is not a mark of
newness). Nothing on Tuesday was ever offered to be marked, so Tuesday cannot look dealt with while Thursday is new.

### 7.2 "Mark all as seen" always clears

1. The heading's count for a day rests only on lines that are on that day by §3.1's test — a line's own dates, or
   for an input's line the days the input is on now (D4079). The window's "New to you" tab for that day lists exactly
   the lines that wear NEW on it — unseen, on the day by the same function, not spent (D4077), and with the day's
   count resting on them (D4133; §3.5 "Which lines wear NEW") — every one, because the
   window's list holds every line that is not an input's whose dates touch the day, and every input's line §3.1 puts
   on it (§6.3, rules 1 and 2 — D4141; for an input's line the list and the count now ask the very same test, so the
   list cannot miss a counted line and cannot hold one the count puts elsewhere). "Unseen" below means
   unseen and not spent: a spent line is read as seen by everyone (§3.7).
2. Every counted detail rests on at least one line that **wears NEW** on that day:
   - a line in E that is itself unseen is that line — it is in E, so it is NEW;
   - a seen line is in E only while an Undo or Redo line of its step, on that day, later than the latest event you
     saw, is unseen (§3.5) — that line is an event of a line in E, so it is NEW. For an input's line that has followed
     its input, the Undo or Redo line goes with it, and
     the window lists it on that day with the line it plays — §6.3's rule 4, an Undo's or a Redo's line is listed
     on every day a line of its step is listed (the built list already takes an Undo's line with the input's detail
     it plays; the plan's T-D12 proves it for a moved input);
   - an Undo or Redo group with no change line counts only while it holds an unseen line on that day, and that line
     is NEW by the third branch of the test.
3. The button marks every line the tab lists, by the line's own identity. A line arriving between the drawing
   and the press is not marked and shows as new afterwards — correct.
4. After the press no line of the day that was NEW is unseen. Take any line L that was in E. Every unseen event of L
   on the day was NEW — L itself if unseen, and each unseen Undo or Redo line of its step, being an event of a line
   in E — so all are marked. In §3.5's words: every event is now seen, the latest seen event is the last one, and
   nothing comes after it; L leaves E. **A quiet line is not marked, and cannot start counting because of the
   press:** it was unseen and outside E; the press marks only events of lines that were in E. If one of those is an
   Undo line a quiet change shares — one step, two lines, one of them seen before the Undo — the quiet change now
   has "only its Undo seen", which counts nothing (D4138). So nothing counts.
5. **The tab's number is the count (D4130), so it reads 0 after the press, over an empty list.**

D4076's step (§3.7) only takes lines out of E and adds no detail, so every step above stands. **D4077 takes the same
lines out of "New to you", so the proof needs every counted detail to rest on an unseen line that is not spent — and
it does.** A spent line is never in E by itself: a used signature is out for good, and a publish that stands is out.
The one counted thing a publish line carries is a publish that was undone (§3.5), and that counts only while its
Undo's line is unseen — an ordinary line, listed as new, which the press marks. So the press clears it too.

Nothing in this proof rests on settling; there is none. The same holds for the week's window and the clock's number:
the week's count is made of the days' own counted lines, and the week's press marks every unseen line of the week.

### 7.3 What reads one high or one low — never nothing

**High** (the heading says more than a person might expect):

| Case | Reads | Rests on |
|---|---|---|
| A detail changed and put back by hand, unseen | 1 (pending: nothing) | Ruled, D4073. |
| A row added then deleted, unseen | 1 | The same ruling. |
| Someone changes a detail and you then set it yourself, or put it back yourself | 1 until you mark it seen | Ruled, D4074. |
| Hex changes a remark on a row; you then delete the row yourself | 1, on a thing you removed | D4074 — your own change settles nothing. (Fable 11 asked for your own removal to settle it; not taken.) |
| A change you saw, then its Undo and its Redo, neither seen | 1, though it stands as you knew it | **Ruled, D4136** (it was Q3): both entries stay and the move counts once. |
| A publish and its Undo, neither seen | 1, where D4133 gives every other change and its Undo nothing | **Ruled, D4139:** undoing a publish gives "1 new" for the Undo — the day is a draft again and its boxes are empty. |
| An Undo of a change that wrote no line, or whose line has left the 2,000 | 1 | §3.5's last rule; safe side. |
| An OIL switch off and on again | 2 | Two lines that name no detail (D4073: each counts once). |
| Four boxes signed, then "Sign-offs cleared" | 5 | Four details (D4049) and one line naming none (D4073). |
| Signatures made before the day was switched to another saved plan, and the day then published | they still count | **Ruled, D4139** (it was R1): signatures on another saved plan count separately; those from before a switch and back stay NEW and count. |
| Published, unpublished, signed again and published again, all unseen | 1 — "The Original withdrawn" — on a day that is out; 2 with a start changed in between | **Ruled, D4131** (it was K2): the withdrawal stays NEW, so she checks for copies of the first issue. |
| "Sign-offs cleared" on Plan A, the day switched to Plan B, B signed and published | 1 for that line (and 1 for the switch) | His rule since D4150 (it was R28): it follows the signatures' own limit (D4139) — a line does not say which plan it was made on. |
| An OIL setting changed and changed back, the boxes showing their names again | 1 — the first change's line | D4134; put back counts (D4073). His rule since D4150 (it was R31). |
| A man swapped for another by dropping on his puck in a crowd | 2 (in a fixed seat: 1) | Each man in a list is one (D113, D736); **ruled, D4139.** |
| A typed Ground row's time and remark | 2, where an input's time and remark is 1 | As pending counts them (D3956); uneven, and so is pending. |
| Two Leave War corrections to one award | 2 | The lines carry no record id (D4073: counts once each). |
| A seen step with two details, then undone | 2, and 2 on the tab, over one listed line (the Undo) | Two details went back. Told to him with Q1; the tab shows the count (D4130). |
| A man put on a seat, then moved on, then taken off that second seat by hand | 1 or 2 by the order of the lines | Pairing is by the man's lines in order (§3.2). Never nothing. |
| A Blue/Red answer made on a week not on screen, then its wave removed | 2 | The writer could not find the wave to mark it (§5.4). |
| Hex extends a Tue–Thu meeting back to Monday; Saber then extends it to Friday | 1 on Friday too, a day Hex's change never reached | D4079 as read (R16): the change is on every day the meeting covers now. |
| Hex changes a meeting's remark; Saber moves it to Thursday and then deletes it | 1 on Thursday, on a thing she removed | D4074, and D4079 as read (R17): the day it was last on. |

**Low** (the heading says less — never nothing):

| Case | Reads | Rests on |
|---|---|---|
| A wave's in-time lines: two lines changed | 1 | They are one box. |
| One jet's stores, several changed | 1 | One box. |
| A wave renamed and made a night wave | 1 | **Ruled, D4139.** One mark on the label box (§2). |
| A new wave built line by line | 1 | **Ruled, D4139:** a new wave counts once however many lines it has. |
| A day template that copies Blue/Red answers; a plan switch that puts an input back | 1 | **Ruled, D4139:** a plan switch, a template or a version loaded counts once — with its own step's lines (§3.3). |
| A man taken off one place and, later the same day, put on another by a separate act | 1 | Paired as a move, as pending reads it (D109). |
| A row moved three times, or moved and then sorted, in one list | 1 | One order detail a list. |
| Bane put on seat 1, moved to seat 2, then Ace put on seat 1 | 1 (pending: 2) | The seat is one detail, and Bane's put-on ties it to his move (§3.2). Kept simple on the blind read's advice. |
| You marked the Undo of a move and missed the change itself on the other day | nothing — and nothing differs; neither line NEW | **Ruled, D4138** (it was Q8). |
| A box signed, cleared and signed again, then the day published | nothing for that box | **Ruled, D4139** (it was R2): all three lines stop counting on publication. |
| A publish, then its Undo and its Redo, neither seen | nothing, where D4136 gives any other change 1; neither line NEW | **Ruled, D4139 and D4133** (it was R6, R8): a Redo adds nothing. |
| Two OIL setting changes that each clear the same day's boxes | 1 | One detail a day (§2 row 5c). His rule since D4150 (it was R31). |
| Hex changes a meeting's remark; the meeting is moved to another week | nothing in the week on screen; 1 in the week it is in now | D4079: the count follows the meeting (R19). The clock on this week does not show it; **since D4141 this week's windows do not list the remark either — only the move away, whose tap goes to the other week.** |

**No longer a low (revised for D4141):** a leave of Monday to Thursday whose Thursday is moved to Friday on the Leave
War read "1 on Friday only" for an earlier remark. It now reads 1 on Monday, Tuesday, Wednesday and Friday, once in
the week — §3.1 rule 3's walk keeps the days that stayed (his D4149 — it was R35).

**Nothing, by his ruling — not a limit:** four boxes signed and the day published (D4076). The first two revisions of
this design read 5 here, and Q2's first recommendation read 1. By D4077 the window shows nothing new there either.
The same since 16 Dec 26 for: four signed, "Sign-offs cleared", four signed again and published (D4132 — the fifth
revision read 1); and someone else's change and its Undo before you look, which read nothing before and now also
list nothing as new (D4133).

---

## 8. The three notes the brief asks for

### 8.1 The 2,000-line limit (gap 8)

The history in the browser keeps the newest 2,000 lines. An unseen line older than that is gone from the count **and**
from the window — today's build and every design share this. This design does not hide it further, and does not fix it:
- now: nothing is built; it is written in `ui-contracts.md` as a known limit, and a test pins it by name;
- at the database step: the count's input becomes "every line after this person's bookmark on the loaded week's days",
  asked of the store, not "the newest 2,000". The counting function takes a list of lines and a way to ask "is this
  line new to me", and does not care where they came from. Filed for [DB-ONE-MASTER-FIXES] in the plan's document step.

### 8.2 Two devices' clocks (gap 9)

The bookmark is a position by (wall clock, line id). Today there is one browser per store, so one clock. At the
database step a line from a device with a slow clock could sort behind a bookmark and never be new. The cure belongs to
that step: order by the store's own running number (`EditLog.seq`, which `data-model.md` already plans), and keep the
bookmark as that number. Noted in the same place.

### 8.3 Quals (gap 10)

A Quals change (CAT, seat) is a line dated the day it was made, counted on that day — **that is right as ruled**
(D338 (7)). The days whose pucks it changes show nothing. To count it there the count would have to read the schedule
as it stands, which D4073 forbids. On a published day the change already reads pending (D186). No question for him;
said here so nobody "fixes" it into a live read.

### 8.4 An OIL setting change that clears a day's signatures — "1 new", by one line of its own (his D4134)

**His ruling (16 Dec 26; his page's Q3, this design's Q7, "B").** After Saber marks Saturday seen, Hex lowers "Full
day of OIL" on the Logic page from 6h 01m to 4h. Ranger's five hours now earn a full day, and all four boxes need
signing again. **Saturday shows "1 new", and gets one history line saying who changed the setting and why the boxes
cleared.** If nobody has the week open when it changes, the line appears when someone next opens it. The proposed
words go to him before the line is added. This replaces the limit this section named until now.

**Why a writer is needed.** A signature stands only while the day it was signed for would still earn everyone the
same OIL under today's values **(checked in part:** the comment in `publish.ts currentBindNow` names the OIL part
of what a signature promises; `signShown` shows a box empty while that no longer matches**)**. Nothing is written
on the day when a setting changes **(checked:** no line is written from the Logic page's files, and
`logReversed`'s own comment says settings records write none**)**. So the count, which reads only lines, could not
know.

**The line** — §5.1's last row, §2 row 5c: `pl: 'clr:oil'`, on the day, filed under "The day", no key. One line a
day for one change of a setting, whichever and however many of its boxes cleared. The count needs nothing else: it
is an ordinary unseen line with an address, counted once, listed NEW, cleared by the button.

**The writer — it is not the count.** D4073's "never the live schedule, never a copy of the sign-off boxes" binds
the count. A writer of history lines reads the app as every other writer does. Two moments:

1. **At the save of an OIL setting on the Logic page,** inside that save's own command: for each day of the loaded
   week, read the four boxes as shown just before and just after the value changes. **A day on which a box that
   showed a name shows empty afterwards gets the line** — by the person who changed the setting. A day none of whose
   boxes cleared gets nothing: not a day nobody had signed, not a published day that keeps the settings it went out
   with.
2. **When a week is opened** (and so for every week nobody had open at the save): for each day, if a signature is
   held but its box shows empty, the reason is the OIL part of what it was signed for, and the day's history holds
   no `clr:oil` line later than that box's latest signature line — the line is written then, once. **It still says
   who changed the setting, not who opened the week**, is still that person's line (never new to him, new to
   everyone else, the one who opened the week included), and is placed in the history at the moment it is written,
   so it falls after every bookmark and is new.

**What moment 2 needs, and may not have yet (not checked):** the app must be able to say who last changed that OIL
setting and when, after the fact. If the Logic values' saved record does not carry it, the save has to keep it
beside the value — one stored fact, for the line's words, not for the count (`data-schema.md` and
`data-model.md` in the same change, D473). The builder reports what the record holds before building moment 2.

**The readings here — each his rule since D4150 (they were R29 to R32 of §13):**
- **R29 — which days are "affected".** A day where at least one box that showed a name shows empty because of the
  change. The writer goes by that effect, so any Logic setting that can empty a box gets the line; D4134's words are
  "an OIL setting", and whether any other setting can do it was **not checked**.
- **R30 — the line written later belongs to the person who changed the setting** (moment 2).
- **R31 — one detail a day. — HIS RULE since D4150.** Two changes that each clear the day's boxes are two lines and "1 new". A change put
  back, so the names show again, writes no second line; the first still counts until marked (D4073: put back
  counts).
- **R32 — a later publish does not take the line out.** The day is signed again and published: the line still counts
  and is NEW until marked. D4132 names "Sign-offs cleared" — a scheduler's own press — and this line tells of a rule
  change she did not make.

**Not built ahead of his look:** the line's words. The writer and its tests are built with a placeholder; the pull
request does not go to his look until the host has the words drafted, reviewed (D2441) and approved by him (D4134,
D1625).

**At the database step** two people can open the same week at once; "once" is then the store's to keep (one line
for a day and a setting change). Noted for [DB-ONE-MASTER-FIXES] with §8.1 and §8.2.

---

## 9. Speed, and nothing saved

- **Nothing saved for the count.** No new record. One field (`boxes`) stops being written. The bookmark is as it was.
  (D4134's line is a history line like any other; what its late writer may need kept — who last changed an OIL
  setting — is for that line's words, §8.4.)
- **One pass.** Addresses are string work on each line's own fields; `rowIdsOfKey` and `placeOf` split a key — no walk
  of the week, no `posKey`, no `itemOf`. No per-line cache: a line's key can be renumbered in place (`elogRemap`), and
  the whole answer is kept anyway.
- **Kept between draws** on the history's change number, its next number and length, the bookmark's version, the week,
  the squadron and the person. Two things are added to the first design's key (Fable 9): **the squadron** — at the
  2,000 limit two squadrons' histories look the same by number and length, so a switch could show the other's counts;
  and **a change number** that goes up whenever the loaded history is renumbered, reloaded, swept or cleared. The old
  key's look at the sign-off boxes, the store's version and the warning list all go, with the cost they carried.
- **The bookmark's cost** (Astra 10). "Is this line new to me" today searches the list of lines marked one by one for
  every line. With the oldest change unseen and 1,999 later ones marked, that is some four million comparisons a pass,
  for the count **and for the window's list**. The build makes one set of that list per pass and asks the set. The cost
  test measures this case as well as an empty bookmark.
- **Spent lines and the bookmark (D4077).** The spent set is made in the same pass, from the lines, and kept on the
  same key. One thing has to be built for it. "Mark all as seen" moves the bookmark forward over the history until it
  meets a line of someone else's that is not marked **(checked:** `state/changes.ts markSeen`**)**. A spent line is
  never marked. Left alone, it would stop the bookmark at the oldest publish in the history for good, and every line
  marked after it would be kept one by one — up to 2,000 ids saved for each person, and the cost of the bullet above
  on every pass. So the bookmark steps over a spent line as it already steps over your own lines. That is safe
  because spent is for good: a publish line is always spent, and a used signature stays used (§3.7). Nothing is saved
  for a spent line, and nothing extra for the count.
- **Quiet lines and the bookmark (D4133; the way it is done is his rule since D4150 — it was R33).** A quiet line — unseen,
  never shown as new — is never marked by being listed. Left alone it would hold the bookmark as a spent line would,
  and far more often: every time someone undoes a change while you are away. It cannot simply be stepped over as a
  spent line is: a change marked seen while its Undo is not **counts** (D3466), so marking one line of a step
  without the rest can make a count appear from nowhere. So it is done by the whole step:
  - a **quiet step**, for you, is a step of someone else's that has at least one unseen line that is not spent, and
    **nothing of which counts or wears NEW on any day its lines are on** (the day test of §3.5, asked for each of
    those days — the loaded history holds every week's lines). Only a step that has an Undo or Redo line can be one;
  - **whenever you press "Mark all as seen" — in any window — every line of every quiet step in the loaded history
    is marked seen with it, the whole step at once, never a part of one;**
  - this changes nothing you can see. Before: nothing of the step counted or was NEW. After: every event of every
    line of it is seen, so nothing of it counts (§3.5). If its maker later presses Redo or Undo again, that one
    line is unseen over seen ones and counts 1 — the same number as it would have read unmarked;
  - with nothing new anywhere the button is greyed and no press comes; then nothing is being marked one by one
    either, so nothing piles up. The bookmark is held only between presses.
  Nothing is saved beyond the bookmark itself.
- **Following an input (D4079) — and a calendar note (D4146), in the same map, by the note's mark.** One more map made in the same pass, from the lines: for each input, its standing
  move lines in order, with the ids a Leave War move joined. Placing a line is a short walk — the standing moves
  after it, a few set operations each (§3.1 rule 3; it was one look-up before D4141); an input is rarely moved more
  than a handful of times, and the placing is kept per line for the pass. No input is read from the store, so the
  count's key needs nothing new: a move writes a line, and a line changes the history's numbers. The bubble and the
  dots ask the same map — **and since D4141 so do the window's list, the "where it was" note and
  `chgDayHasLines`.** The bubble draws the note from it as well (D4148). The note saves nothing: it compares a line's own days with where the walk puts it.
- **Size.** 2,000 lines, a handful of map and set operations each. Earlier estimates (well under a few milliseconds)
  were not phone measurements. The plan's cost test gates on **work done** — how many lines were filed, and that a
  second read files none — not on a stopwatch, which wobbles on GitHub's machines (Opus 11); it prints the time, and
  the host's walk times it on the phone profile.
- **`chgDayHasLines` asks the day's list (D4141; §6.3, rule 6).** It decides whether the History button shows.
  Until D4141 it read the live inputs and kept the store's version in its own memo. It now goes by the lines, as the
  list does, so the button and the window cannot disagree. Its memo may keep the store's version — harmless — or
  share the count's key; the builder's choice, reported. What it rests on is the same as the count: every move of
  an input writes a line (true today — the blind read's note; §5.2's checker holds it).
- **The database step:** §8.1 and §8.2. The count is a function of (lines, "is it new to me", me); it moves unchanged.

---

## 10. Rulings each choice rests on — and the readings that are mine

| Choice | Rests on |
|---|---|
| Count details others touched since the bookmark, from the lines only, nothing saved, no live read | D4073 |
| Put back by hand counts | D4073 (narrowing D3461, D3462, D3466, D118) |
| A new or deleted item once | D4073 |
| A move once, a swap twice; a replacement in a seat once; each man in a crowd once | D109, D113, D736 |
| One input once, each man once more | D3956, D736, D4073 |
| Each sign-off box once, until marked or used by a publish, though later cleared | D4049, as D4076 narrowed it |
| Change + own Undo: nothing only if you saw neither; an Undo or Redo of a seen change counts | D4073, D3466, D3462 |
| A move you marked seen, then its Undo and its Redo before you look again: both entries stay, "1 new" | **D4136** (16 Dec 26, his P1) |
| One Undo over two days that are not neighbours: each day its own Undo line, cleared from that day or the week; neighbours share one | **D4137** (his P3) |
| The Undo marked, the change on the other day missed: no count there, neither line NEW | **D4138** (his P5), with D4133 |
| A line is NEW only where the count rests on it: someone else's change and its Undo before you look, and a publish's Undo and Redo before you look, sit under "All changes" only | **D4133** (K4 "B"; narrowing D3462, D170, D4047) |
| Your own later change settles nothing; only "Mark all as seen" does — save your own publish, for the signatures it used | **D4074** (replacing D3955; narrowing D4049, D4073, D3466), as D4076 narrowed it |
| Your own change someone else puts back: 1 | D3954, D3466 |
| A change to an input shows as new on the day the input is on now — it follows the input through later moves | **D4079** (16 Dec 26, his P2 "B"; replacing the "day it was made for" part of D4049, whose signature part stands) |
| "Where the input is now" is read from the history's own move lines, never from the schedule | D4073 (lines only); how — **D4150** (it was R12, R13, R15 to R19) and **D4147** (R14) |
| Any other change shows on the dates stored on its own line | **the agent's reading** of D4049, recorded as such in its row — reading 16 below, now for lines that are not an input's |
| Opening marks nothing; the button marks what the window lists as new, for you alone | D4047, as D4077 narrowed it (a spent line is never listed as new) |
| The publish and the signatures it used are never NEW and never in "New to you"; "All changes" lists them; your own publish does the same for the signatures it used | **D4077** (narrowing D170 and D4047; answering K1; replacing reading R5) |
| A publish counts nothing; the signatures it used stop counting, your own publish included; other unseen changes still count; an Unpublish before you look reads 1 | **D4076** (replacing D3957; narrowing D4049 and D4074; answering D4073's open total) |
| Four signatures and a publish: nothing | **D4076** — his answer to Q2 |
| Published, unpublished, changed and published again before you look: the withdrawal and the change both count and stay NEW | **D4131** (K2 "A") |
| "Sign-offs cleared" before a publish counts nothing and is never NEW | **D4132** (K3 "B"; narrowing D170, D4047) |
| An OIL setting change that clears signatures: one history line on each such day, "1 new"; written at the next opening of a week nobody had open; its words to him first | **D4134** (Q7 "B") |
| An amendment going out is a publish; "AL n withdrawn" counts once and is NEW; the whole box goes with a publish; signatures on another saved plan count separately; a publish undone reads 1 for its Undo, a Redo nothing; "N pending" first on a published day's working copy; a new wave once; a drop onto another in a row of several twice; a plan switch, template or version load once; a move between two items once; a wave renamed and made a night wave once; a row you add that someone fills, one a detail | **D4139** (the smaller points) |
| The words of the new history lines L1–L3, L5–L9; L4 | D4135 (look only); D4078 |
| The "New to you" tab shows the day's "N new" — never a count of its lines | **D4130** (Q1 "A"; replacing D3958) |
| An input's line is listed on the day the input is on now, with a quiet note under it saying where the input was; the day it left lists only the move away; the note stays after NEW goes | **D4141** (16 Dec 26, his own answer to J1; replacing reading R21). The note's words: **D4144** |
| That line moves for everyone, seen or not — one record, the same lists for everyone; NEW only for those who have not seen it | **D4142** (16 Dec 26, J1a "A") |
| The input's whole history moves with it — the filing and the remark, each with the note; the day it left shows only the move away | **D4143** (16 Dec 26, J1b "A") |
| When someone else moves the input himself, the move's line is listed and counts on both days; his remark and his move count once on the day it reached | **D4147** (16 Dec 26, round 10 — R14; told to him first with D4143). And if the input is then moved on, his move counts on the day it left and the day the input is on now |
| Every other line is listed as built; a day's list holds every line the count puts on that day | D4073 ("changes the heading's count alone") and D3501 ("every line of the window stays") for those lines; D4047 (the button must be able to clear what the heading counts). D4130 changes the tab's number, not its list. **How D4141 sits beside D3501 and D4073 is the rule writer's and its reader's to check (D4141's row): the line is not dropped, it is listed on the day the input is on now — §7.1** |
| A leave moved in part: its earlier lines stay on the days that stayed and appear on the day reached; the day left lists only the move away; once for the week | **D4149** (it was R35) |
| Which day the note names, and none on the move's own line; the in-between case of a several-day input; the middle day after two moves; where the Undo's line is listed | **D4150** (they were R36, R37, R34, R39) |
| The History bubble on a moved input's row shows its whole history, with the same note under the filing and the remark; the gold dot as before | **D4148** (it was R22; R38 — the window only — not taken) |
| The note's words: `‹name› was on ‹days›` — the input's own name, the lines' own date style | **D4144** (look only; his card N "A") |
| A calendar note's change follows the note; its whole history goes with it, each earlier line with "Note was on …" under it; the day it left lists only the move away; a note's lines carry the note's own id | **D4146** (J2 "B"; narrowing R24) |
| Every smaller reading as worded on his page: R7, R12, R13, R15–R20, R23–R34, R36, R37, R39 | **D4150** |
| A calendar note's mark is no address; which of a note's lines follow; a note's line written before the mark; the plain word "Note"; the note in every state of the bubble; a note's Undo, other week and removal read as an input's; the name of an input that is gone | **Fable's readings**, R40 to R46 of §13 |
| An input's row — its dot, its bubble, the OG tag — goes by the same day test as the count | D4079; **D4148** (the bubble — it was R22); **D4150** (the tag — it was R23) |
| The OG tag stands, and your own change does not take it off someone else's puck | D172; D4074's recorded reading |
| Members count too, each their own | D3466, D170 |
| A line naming no detail once; every omission gets a line | D4073 |
| Quals on the day it was made | D338 (7) |
| An Undo reverses only its maker's change | D148 |

**Readings — the agent's (none is his rule until he says so).** Those the reads said he must be told were questions in
§12; the rest are told to him with the design, for him to strike. **On 16 Dec 26 he answered "all as recommended":
each reading below that a ruling now covers says so and is no longer a reading.**

1. **His rule since D4136 — no longer a reading.** A change you saw, then an Undo and a Redo you saw neither of,
   counts 1 — it was Q3. (The first design read nothing; Opus 2.)
2. **His rule since D4139 — no longer a reading.** A publish that was undone reads 1, as an Unpublish does, and does
   not cancel with its Undo (§3.5); R6 of §13 went with it.
3. **His rule since D4137 — no longer a reading.** **Each day is judged by its own lines** — it was Q5. One Undo over two days that are not neighbours is two lines, one a
   day; each day's window clears its own. This drops D4048's carried reading ("one acknowledgement, D338 (5)"): D4047
   has the button mark what the window **lists**, and one day's window does not list the other day's Undo line. D338
   (5) itself is untouched — a single line covering several days is cleared everywhere by one press, and so is an Undo
   over **neighbouring** days, which is one line (Fable 11).
4. **His rule since D4139.** A new wave and the lines added to it, all unseen, are one new item (§3.3).
5. **His rule since D4139.** A replacement by a drop on a puck in a crowd is two (§2 row 18).
6. **His rule since D4139.** A published day's working copy uses this same count, "N pending" first (§6.1).
7. A mark on a line already written is not "saving something extra" (§5.4). Told. Still the agent's.
8. The OG tag checking the puck it is drawn on is not a live read by the count (§6.1). Told. Still the agent's;
   D4139 adds his own point beside it — the tag leaving a puck changes no count.
9. **Changed by D4079.** It read: the window's list stays as built and only NEW follows the line's own day — Q4
   (Fable 6, Opus 10). He answered P2 with "B": NEW follows the input. What was left of it was R21 (§13): the day the
   input left still lists the line, without NEW — J1. **Replaced by his D4141 — no longer a reading:** the line is
   listed on the day the input is on now, with a note, and not on the day it left (§6.3).
10. **Settled by D4076 — no longer a reading.** You publish a day Hex signed: his four signatures stop counting
    (§3.7). This was Q6, and the design's own answer had been "4 new".
11. **His rule since D4139.** A wholesale change — a plan switched in, a template, a version loaded — counts once,
    with the other lines of its own step (§3.3).
12. **His rule since D4139 for a move:** one person moved between two items on the same day counts once. Still the
    agent's: that a man taken off one place and put on another by a separate act, however far apart, is read as
    that same move (§3.2), as pending reads it. Told.
13. **His rule since D4139.** A wave's label and its kind are one detail (§2).
14. The red box and info-only lines are keyed to the row's own box, which then shows a gold dot and a bubble (§5.1).
    Shown in his look of the new lines.
15. **Settled by D4076 — no longer a reading.** Four signatures then a publish count nothing. This was Q2; the
    build's default had been 5.
16. "The day a change was made for" is the dates stored on the change's own line (§3.1). Already recorded as the
    agent's reading in D4049's row, and told to him then. **Narrowed by his D4079:** it no longer holds for an
    input's line, which is on the day the input is on now. It stands for every other line.
17. **His rule since D4138 — no longer a reading.** A change and its Undo, where you saw only the Undo, show nothing
    (§3.5), and neither line is NEW — it was Q8.
18. **His rule since D4139.** A row you added yourself, then filled in by someone else, counts one for each detail
    they typed, not once as a new item (§3.3).
19. **Answered by D4134 — no longer a reading or a limit.** An OIL setting change that clears a day's signatures
    writes a line on that day and reads "1 new" (§8.4) — it was Q7. What that brings is R29 to R32.
20. to 25. **The six readings D4076 brought — R1 to R6 of §13** (which signatures a publish used; the whole box; "Sign-offs
    cleared"; an amendment going out; the lines staying listed as new; a publish undone, or undone and redone).
    **R5 is replaced by his D4077 — no longer a reading:** the lines are never NEW. **R1, R2, R4 and R6 are his rule
    since D4139; R3 is replaced by D4132, which ruled the other way (K3 "B").** K2 is answered by D4131.
26. to 30. **The five readings D4077 brings — R7 to R11 of §13** (a used signature stays seen after an Unpublish or
    an Undo; a publish's own Undo and Redo lines are ordinary lines; an amendment's lines go the same way; where the
    tab and the heading still differ; the window opening on an empty tab). **R8 is replaced by D4133; R9 is his rule
    since D4139; R10 is settled by D4130 and D4133; R11 is answered by the app as built (§6.2). R7 is his rule since D4150.**
31. to 43. **The thirteen readings D4079 brings — R12 to R24 of §13** (which lines show a move; every line of the
    input follows; a move line's two halves; an undone move; a meeting made longer or shorter; the input deleted
    afterwards; a Leave War move under a new id, and a split leave; another week; a followed line's own Undo; the day
    the input left still lists the line; the row's dot and bubble; the OG tag; only inputs follow). Each is Fable's.
    Two went to him as questions: **J1** (R21) and **J2** (R24). **R21 is replaced by his D4141, which answers J1;
    the second half of R18 (a leave moved in part reads low) is replaced by Fable's R35. Since round 10 (16 Dec
    26): R12, R13, R15 to R20, R23 and R24 are his rule (D4150); R14 is his D4147; R22 is his D4148; the first half
    of R18 is D4150 and R35 is his D4149; J2 is answered by D4146, which narrows R24 — a calendar note follows.**
44. to 52. **The nine readings D4130 to D4139 bring — R25 to R33 of §13** (a Redo after an unseen change and Undo;
    a publish's Redo after an Undo you had marked; the week's tab; "Sign-offs cleared" and the saved plans; which
    days an OIL setting change touches; whose line it is when written later; one detail a day; a later publish
    leaves it counting; quiet steps and the bookmark). **Each is his rule since D4150.**
53. to 58. **The six readings D4141 brings — R34 to R39 of §13** (the list asks the count's one test, so the middle
    day after two moves lists only the move away, and the History button follows the list; a leave moved in part
    keeps its lines on the days that stayed; which day the note names, and none on the move's own line; a
    several-day input that still covers some of the days; the note in the window only, not the bubble; an Undo's
    line listed with the line it plays). **Since round 10: R34, R36, R37 and R39 are his rule (D4150); R35 is his
    D4149; R38 is not taken — D4148 puts the note in the bubble.** **Settled the same day and dropped from them:** that every
    line of the input carries the note, anyone's, seen or not — his D4142 and D4143. R13's listing and R14 are
    covered by D4143 and what he was told with it.
59. to 65. **The seven readings round 10 brings — R40 to R46 of §13** (a calendar note's mark is no address; which
    of a note's lines follow; a note's line written before the mark; the plain word "Note"; the note in every state
    of the bubble; a note's Undo, other week and removal read as an input's; the name of an input that is gone).
    Each is Fable's.

---

## 11. The cases

Saber is the one looking; Hex made the changes while she was away, unless it says otherwise. "Pending" is what the same
steps read on a published day: **measured** = chat 406 measured it in the app; **ruled** = by the ruling named; "—" =
not a published-day case. "New to you" and "All changes" are the number of lines each tab lists. **The number printed
on the "New to you" tab is the "N new" column, not the number of lines (D4130).** **Bold** rows are the ones D4074 or this revision changed.

| # | Steps | Pending | "N new" | New to you | All changes |
|---|---|---|---|---|---|
| 1 | Hex adds a programme line and types start, end, one pilot, a remark | 1 (measured) | 1 | 5 lines, the tab reading 1 (D4130) | 5 |
| 2 | Hex changes an existing line's start, adds one pilot, types a remark | 3 (measured) | 3 | 3 | 3 |
| 3 | Hex changes a start 09:00 → 10:00, then types 09:00 back | nothing (measured) | 1 | 2 | 2 |
| 4 | Hex moves Bane from MET to SODB | 1 (D109) | 1 | 1 (listed under both items) | 1 |
| 5 | …then drags him back by hand | nothing (ruled) | 1 | 2 | 2 |
| 6 | Hex moves Bane MET → SODB, then presses Undo; Saber saw neither | nothing | nothing (History button) | **0 — neither line is NEW; the button greyed (D4133; was 2, both NEW)** | 2 |
| 7 | Saber marked Hex's move seen; Hex then presses Undo | nothing | 1 | 1 (the Undo) | 2 |
| 8 | Saber marked the move and its Undo seen; Hex presses Redo | 1 | 1 | 1 (the Redo) | 3 |
| **9** | **Saber saw the move; Hex presses Undo, then Redo, both unseen** | 1 | **1** (D4136; was nothing) | 2 — the Undo and the Redo, "both entries stay" | 3 |
| 10 | Hex swaps Rune and Tally across two cockpit seats | 2 (D109) | 2 | 2 | 2 |
| 11 | Hex takes Rune off a cockpit seat, then puts Tally on it | 1 (D113) | 1 | 2 | 2 |
| 12 | Hex takes Bane off MET's crowd, then Ace, who had moved up into Bane's place | 2 (D113) | 2 | 2 | 2 |
| **13** | **Hex takes Bane off a crowd (place 2); Saber then adds Viper, who lands on place 2** | — | 1 (by the man, and by D4074) | 1 | 2 |
| 14 | Hex re-times Ranger's meeting and edits its remark, one save | 1 (measured; D3956) | 1 | 2 | 2 |
| 15 | Hex re-times the meeting and adds one man | 2 (D736) | 2 | 2 | 2 |
| 16 | Hex files a meeting for four people | 1 (D736) | 1 | 1 | 1 |
| **17** | **Hex changes the meeting's start; Saber, not having looked, changes only its end** | — | 1 (D4074; no start-and-end split needed) | 1 | 2 |
| **18** | **Hex changes a line's start; Saber, not having looked, types her own start there** | — | **1** (was nothing; D4074) | 1, NEW | 2 |
| **19** | **Hex adds a remark to Ranger's Tuesday meeting; Saber moves it to Thursday (his P2)** | — | **Thu 1, Tue nothing (D4079; was Tue 1, Thu nothing — D4049)** | **Thu 1, the remark with its note; Tue 0** | Thu 2; **Tue 1 — the move away only; the remark is not listed there (D4141; was Tue 2, the remark without NEW — R21)** |
| 20 | Hex signs all four boxes | counted in neither | 4 | 4 | 4 |
| 21 | Hex signs CUR CK, then clears it | — | 1 (D4049) | 2 | 2 |
| **22** | **Hex signs four boxes and publishes** | — | **nothing — the heading shows ORIG and the History button (D4076; the earlier revisions read 5)** | **0 — "Nothing new to you on Monday.", the button greyed (D4077; the third revision read 5)** | 5, none NEW |
| **23** | **Saber saw the four signatures; Hex publishes, then presses Undo** | — | 1 (D4139: as an Unpublish reads) | **1 — the Undo; the publish is never NEW (D4077; was 2)** | 6 |
| 24 | Hex switches the day to a saved plan | — | 1 | 1 | 1 |
| 25 | Hex puts a red box on a programme item (today: no line at all) | 1 (not measured) | 1 | 1 | 1 |
| 26 | Hex drags a programme row to a new place twice (today: no line) | 1 (not measured) | 1 | 2 | 2 |
| **27** | **Hex moves Tally from SODB to MASS BRIEF; before marking seen, Saber puts Viper into MASS BRIEF herself** | — | **1 — the move, once; both places still count; Tally's puck keeps its OG tag** (D4074) | 1 | 2 |
| **28** | **…Saber presses "Mark all as seen"** | — | nothing | 0 | 2 |
| **29** | **Hex takes Bane off a crowd; Saber, not having looked, puts Bane back herself** | — | **1** (was nothing; D3466 as D4074 narrowed it) | 1 | 2 |
| **30** | **Saber marked Hex's taking-off seen, then puts Bane back herself** | — | nothing (her own put-back adds nothing) | 0 | 2 |
| **31** | **Hex moves a man X → Y; Saber, not having looked, moves him on herself, Y → Z** | — | **1** — Hex's move; the man's puck on Z wears no tag (Hex did not put him there) | 1 | 2 |
| **32** | **Hex renames WAVE 1 and makes it a night wave on the Board; Saber types "WAVE 1" back on the week** | — | **1** (the first design: nothing) | 1 | 2 |
| **33** | **Hex makes the programme notes public; Saber edits their words** | — | **1** (the first design: nothing) | 1 | 2 |
| **34** | **Hex clears Monday's CUR CK; Saber signs Tuesday's CUR CK** | — | **Monday 1** (the first design: nothing) | Mon 1 | Mon 1, Tue 1 |
| **35** | **Hex extends a Tue–Thu meeting back to Monday; Saber extends its end to Friday** | — | **Mon to Fri 1 each — Friday too, where the meeting now is (D4079 as read, R16; was Mon 1, Tue–Thu 1 each)** | by day | by day |
| **36** | **Hex's one step changes a start and a remark; Saber marks seen, types her own start; Hex presses Undo** | — | **2** — both details went back (if D148 lets the Undo through) | 1 line (the Undo), the tab reading 2 (D4130) | 4 |
| **37** | **Hex drags Pike from one Tuesday meeting to another** | 1 (D109) | **1** (the first design: 2) | 2 | 2 |
| **38** | **Hex swaps Bane and Viper between two programme crowds** | 2 (D109) | **2** (the first design: 4) | as many lines as the swap writes — not checked | the same |
| **39** | **Hex moves Pike from a Tue–Wed meeting into another Tuesday meeting; Saber marks Wednesday seen; Hex presses Undo** | — | **Tuesday 1** (the first design: nothing) | Tue 2 | Tue 3 |
| **40** | **Hex moves a meeting Tue → Thu; Saber marks it seen; Hex undoes; Saber marks Tuesday alone; Hex redoes** | — | **Tue 1, Thu 1, the week 1** | by day | by day |
| **41** | **Hex puts Bane on seat 1, moves him to seat 2, puts Ace on seat 1** | 2 | **1** — one low, never nothing (§7.3) | 3 | 3 |
| **46** | **Saber marked Monday seen with four boxes signed; Hex changes an OIL value on the Logic page; Monday's boxes show empty** | — | **1 — the OIL-setting line (D4134, §8.4; was nothing, the named limit)** | **1 — that line, naming Hex** | one more |
| **47** | **Hex's step changes Tuesday only; his Undo's line covers Monday and Tuesday; Saber marks Monday's window** | — | Tuesday nothing (D4138) | **Tue 0 — the change is not NEW (D4138, D4133; was 1)** | Tue 2 |
| **48** | **Hex moves a man from Tuesday's SODB to a Thursday place** | 1 on each day | Tue 1, Thu 1, **the week 2** | by day | by day |
| **42** | **Hex answers Blue/Red on a line, then removes its wave** | 1 | **1** (the first design: 2) | 2 | 2 |
| **43** | **Hex applies a day template that copies three Blue/Red answers** | — | **1** (the first design: 4) | 4 | 4 |
| **44** | **Hex renames a saved plan, or deletes one (today: no line)** | — | 1 each | 1 | 1 |
| **45** | **Hex drags two of a wave's in-time lines into the other order** | 1 | 1 — the box's own line, no second "order" line | 1 | 1 |
| **49** | **Hex makes two changes, signs four boxes and publishes; Saber has seen none of it** | — | **2 — the two changes; the signatures and the publish nothing (D4076)** | **2 — the two changes (D4077; was 7)** | 7 |
| **50** | **Hex signs four, publishes, then presses Unpublish before Saber looks** | — | **1 — the Unpublish alone (D4076)** | **1 — the Unpublish (D4077, R7; was 6)** | 6 |
| **51** | **Hex signs four; Saber, who has not pressed "Mark all as seen", publishes the day herself** | — | **nothing (D4076; the earlier revisions read 4 — Q6)** | **0 — Hex's four lines stop being NEW when she publishes (D4077; was 4)** | 5 |
| **52** | **Hex gets Plan A signed, switches the day to Plan B, gets B signed and publishes** | — | **5 — A's four signatures and the plan switch; B's four and the publish nothing (D4139)** | **5 — the same five lines (D4077; was 10)** | 10 |
| **53** | **Hex publishes, presses Unpublish, gets the day signed again and publishes again** | — | **1 — "The Original withdrawn", on a day that is out (D4131)** | **1 — that line (D4077, D4131)** | all of them |
| **54** | **Hex signs four, publishes and presses Undo; Saber saw none of it** | — | **1 (D4139)** | **1 — the Undo (D4077, D4139; was 6)** | 6 |
| **55** | **Hex signs four, presses "Sign-offs cleared", gets four signed again and publishes** | — | **nothing (D4132; was 1)** | **0 — "Sign-offs cleared" goes with the publish, never NEW (D4132; was 1)** | 10, none NEW |
| **56** | **Hex signs four on Monday evening; Saber sees "4 new" and does not press the button; on Tuesday Hex publishes** | — | **4, then nothing (D4049, D4076)** | **4, then 0 — the four lines stop being NEW with no press (D4077)** | 4, then 5 |
| **57** | **On a published day Hex changes a start, gets the amendment signed and publishes it (AL1)** | — | **1 — the changed start (D4139)** | **1 — the changed start; the amendment's publish and its signatures never NEW (D4139)** | 6 |
| **58** | **Hex signs four, publishes, presses Undo, then Redo; Saber saw none of it** | — | **nothing — the publish stands (D4139)** | **0 — neither the Undo nor the Redo is NEW; the button greyed (D4133; was 2)** | 7 |
| **59** | **Case 19, then Saber moves the meeting on, Thursday → Friday** | — | **Fri 1; Tue and Thu nothing (D4079)** | Fri 1; Tue 0; Thu 0 | **Fri 3 — the remark (its note says Tuesday) and both moves; Thu 1 — the second move away; Tue 1 — the first move away (D4141, R34; was Thu 2, Tue 2)** |
| **60** | **Hex adds a remark to Ranger's Friday meeting; Saber moves it to next Monday** | — | **this week nothing for it, the clock too; next week's Monday 1 (D4079, R19)** | this week 0; next Monday 1 | **Fri 1 — the move away; this week's windows do not list the remark (D4141; was Fri 2)**; next Monday 2, the remark with its note |
| **61** | **Case 19, then Saber deletes the meeting** | — | **Thu 1 — the day it was last on (R17; D4074); Tue nothing** | Thu 1 | Thu 3 — the remark with its note, the move, the delete (§6.3 rule 2: the list asks the lines, not the live input); **Tue 1 — the move away (D4141; was Tue 2)** |
| **62** | **Hex adds the remark and moves the meeting to Thursday himself** | — | **Thu 1 (the meeting, once), Tue 1 (it left), the week 1 (D4147 — it was R14)** | Thu 2; Tue 1 (the move) | Thu 2, the remark with its note; **Tue 1 — the move (D4141; was 2)** |
| **63** | **Case 19, then Saber presses Undo on her move** | — | **Tue 1, Thu nothing — the meeting is back (R15)** | Tue 1, the remark with no note; Thu 0 | **Tue 3 — the remark, the move, its Undo; Thu 2 — the move and its Undo, not the remark (D4141)** |
| **64** | **Saber marks Hex's remark seen on Tuesday, then moves the meeting to Thursday** | — | nothing anywhere — seen stays seen | 0 | Thu 2 — the remark without NEW, **with its note (D4141); it moved though she had seen it — for everyone (D4142)**; **Tue 1 (was 2)** |
| **65** | **Hex puts Pike into Ranger's Tuesday meeting; Saber moves it to Thursday** | — | **Thu 1; Pike's puck on the Thursday row wears the OG tag (R23); Tue nothing** | Thu 1 | Thu 2, Pike's line with its note; **Tue 1 (D4141; was 2)** |
| **66** | **Hex files a new meeting on Tuesday; Saber, not having looked, moves it to Thursday** | — | **Thu 1 — the new meeting (R13); Tue nothing** | Thu 1 | Thu 2, the filing line with its note **(D4143 — the filing goes too)**; **Tue 1 (D4141; was 2)** |
| **67** | **Hex changes a remark on Ranger's Tuesday leave; on the Leave War Saber moves the leave to Thursday (a new record)** | — | **Thu 1 — the ids the moved line names are one input (R18); Tue nothing** | Thu 1 | Thu 2, the remark with its note; **Tue 1 — the war's "moved" line (D4141)** |
| **68** | **Hex publishes Monday, presses Unpublish, changes the SODB start 07:45 → 07:40, signs and publishes again (his K2)** | — | **2 (D4131)** | **2 — "The Original withdrawn" and the changed start** | all of them |
| **69** | **Saber puts Ranger on Tuesday's SODB; Hex moves him to Wednesday's, then presses Undo (his K4)** | nothing | **Tue nothing, Wed nothing, no gold dot (D3462)** | **0 on both days — neither line NEW (D4133)** | by day, none NEW |
| **70** | **Hex moves a meeting Tue → Thu; Saber marks it seen; Hex presses Undo; Saber presses "Mark all as seen" on Tuesday (his P3)** | — | **Tue 1 and Thu 1, then Tue nothing and Thu still 1 (D4137). Had the move been Mon → Tue: one press clears both** | Thu 1 — its own Undo line | by day |
| **71** | **Hex moves Ranger from Tuesday's SODB to Monday's; Saber marks Monday's half seen; Hex presses Undo; Saber presses "Mark all as seen" in Monday's window only (his P5)** | — | **Mon 1, then nothing; Tue nothing throughout (D4138)** | **Tue 0 — neither line NEW (D4138, D4133)** | by day |
| **72** | **The same move and Undo, Saber having seen none of it** | — | **Mon nothing, Tue nothing (D3462)** | **0 on both; Monday's button greyed — there is nothing to mark (D4133)** | by day, none NEW |
| **73** | **Case 46, with nobody having that week open when Hex changes the setting; Saber opens the week next** | — | **Sat 1 — the line is written as the week opens (D4134)** | **1 — the line, naming Hex, not Saber (R30)** | one more |
| **74** | **On a published day AL1 goes out; Hex then withdraws it** | — | **1 — "AL1 withdrawn", though the day stays published (D4139)** | **1 — that line; AL1's publish and signatures never NEW** | all of them |
| **75** | **Saber marked the four signatures seen; Hex publishes and presses Unpublish** | — | **1 (D4139)** | **1 — only "The Original withdrawn"** | 6 |
| **76** | **Saber adds a row; Hex fills in its start and end** | — | **2 (D4139)** | 2 | 3 |
| **77** | **Hex moves Bane MET → SODB, presses Undo, then Redo; Saber saw none of it** | 1 | **1 — the move stands** | **3 lines, the tab reading 1 (D4150 — it was R25)** | 3 |
| **78** | **Hex publishes and presses Undo; Saber presses "Mark all as seen"; Hex presses Redo** | — | **nothing — the publish stands (D4139)** | **0 — the Redo is not NEW (D4150 — it was R26)** | all of them |
| **79** | **Case 19, then Saber presses "Mark all as seen" on Thursday (his D4141)** | — | nothing | 0 | **Thu 2 — the remark without NEW, its note still under it; Tue 1** |
| **80** | **Case 19, the week's window** | — | the week 1 | **1 — the remark once, NEW, with its note** | **the remark once and the move once — never the remark twice (D4141)** |
| **81** | **Hex changes a remark on Ranger's leave of Mon–Thu; on the Leave War Saber moves the Thursday to Friday, the rest stays** | — | **Mon, Tue, Wed and Fri 1 each; Thu nothing; the week 1 (D4149 — it was R35; was Fri 1 only)** | Mon, Tue, Wed, Fri 1 each — the same one line, no note (R37) | **Mon, Tue, Wed 1 each — the remark; Thu 1 — the "moved" line; Fri 2 — the remark and the "moved" line (D4141, R35)** |
| **82** | **Case 63, then Saber presses Redo** | — | Thu 1, Tue nothing | Thu 1, the remark with its note again | Thu 4 — the remark, the move, its Undo and its Redo; Tue 3 — the move, its Undo and its Redo |
| **83** | **Case 19, then Hex presses Undo on his remark; Saber saw none of it** | — | nothing (D4133) | 0 on both days | **Thu 3 — the remark with its note, its Undo, the move, none NEW; Tue 1 — the move (D4141, R39)** |
| **84** | **Hex adds a remark to a Tue–Thu meeting; Saber moves it to Wed–Fri** | — | Wed, Thu, Fri 1 each; Tue nothing; the week 1 | the one line on Wed, Thu and Fri — **no note: it still covers days it was written for (R37)** | Tue 1 — the dates line; Wed to Fri 2 each |
| **85** | **Hex adds a remark to a Tue–Thu meeting; Saber moves it to next week's Mon–Wed** | — | this week nothing; next week Mon to Wed 1 each | next week: the line **with its note — "‹name› was on Tue 14 Jul–Thu 16 Jul" (D4144)** | this week Tue to Thu 1 each — the dates line; next week Mon to Wed 2 each |
| **86** | **Saber adds her own remark to Ranger's Tuesday meeting, then moves it to Thursday** | — | nothing — her own | 0 | **Thu 2 — her remark, with its note (D4142, D4143), and her move; Tue 1 — the move** |
| **87** | **Saber filed PLANNING for Tuesday long ago; Hex adds the remark "Room 2"; Saber, who has seen both, moves it to Thursday; later Viper, a scheduler who has seen neither the remark nor the move, opens Tuesday's history, then Thursday's (his D4142, D4143)** | — | Saber: nothing anywhere. Viper: Thu 1 — the meeting, once (Hex's remark and Saber's move reaching it); Tue 1 — Saber's move away | Viper — Thu: the remark and the move, NEW; Tue: the move. Saber — 0 | **the same for both: Thu 3 — "Planning filed" and the remark, each with the note, and the move; Tue 1 — the move away, neither the filing nor the remark** |
| **88** | **Hex adds a remark to Ranger's Tuesday meeting and moves it to Thursday himself (told with D4143; case 62 again, with its lists)** | — | **Tue 1 — the move away; Thu 1 — the remark and the move, one input, once; the week 1** | Tue 1 — the move; Thu 2 — the remark, with its note, and the move | Tue 1; Thu 2 |
| **89** | **Hex changes Monday's calendar note from "Meet in Room 1" to "Meet in Room 2"; Saber drags it to Wednesday before checking (his J2 — D4146)** | — | **Wed 1; Mon nothing; the week 1** | Wed 1 — the "words" line, with "Note was on Mon 13 Jul" under it; Mon 0 | **Wed — the note's earlier lines, each with the note under it, and the move; Mon 1 — the move away only** |
| **90** | **Case 89, with Hex dragging the note to Wednesday himself** | — | **Wed 2 — the new wording and the move, each a line that counts once (Fable's reading, R40); Mon 1 — the move away** | Wed 2; Mon 1 | as case 89 |
| **91** | **Case 88, then Saber moves the meeting on, Thursday → Friday (D4147)** | — | **Fri 1 — Hex's remark and his move, one input, once; Tue 1 — his move away; Thu nothing** | Fri 2 — the remark, with its note, and Hex's move; Tue 1; Thu 0 | Fri 3; Thu 1 — Saber's move away; Tue 1 |
| **92** | **Saber filed PLANNING for Tuesday; Hex adds "Room 2"; Saber moves it to Thursday; with History on she points to the gold dot on Thursday's row in Personal Inputs (his R22 case — D4148)** | — | Thu 1 | Thu 1 | **the bubble: "Planning filed" and the remark, each with "Planning was on Tue 14 Jul" under it, and Saber's move with none; the gold dot as before** |
| **93** | **Case 89, then Saber presses Undo on her drag** | — | Mon 1; Wed nothing (Fable's reading, R45) | Mon 1 — the "words" line, no note | Mon — the note's lines, the move and its Undo; Wed — the move and its Undo |

More, for the tests: a row added then deleted (1); a new wave with three lines added (1); an existing line cancelled
then restored (1); an OIL item switched off and on (2); "Sign-offs cleared" after four signatures (5); Hex's change on
Plan B, Saber's on Plan A, back to B (1); Saber's own change, then Hex puts it back (1, D3954); Hex changes a remark on
a row, Saber deletes the row (1, D4074); a calendar note moved Monday → Wednesday (1 on each day); a member looking, not
an admin (the same numbers, his own bookmark).

---

## 12. Questions for him

Eight were written. **All eight are answered.** Q2 and Q6 by his D4076 (15 Dec 26); Q4's case by his D4079 (16 Dec
26, P2 "B"); **and on 16 Dec 26, "all as recommended": Q1 by D4130, Q3 by D4136 (his page's P1), Q5 by D4137 (P3),
Q7 by D4134 (his page's Q3) and Q8 by D4138 (P5).** Each is kept below, marked, for the record. The words of the new
history lines (§5.1) are his too — D4135 and D4078 — save the OIL-setting line's, which go to him before it is
added (D4134). Of the three that D4076 brought (K1–K3 in §13), K1 is answered by D4077, **K2 by D4131 and K3 by
D4132**; the host's K4 (from R8 and R10) is answered by D4133. **J1 of §13 is answered by his D4141 (his own idea).
And on 16 Dec 26, round 10, "all as recommended": J2 by D4146, the note's words by D4144, R14 by D4147, R22 by D4148,
R35 by D4149 and every other folded reading by D4150 (R38 not taken). Still open: only Fable's new readings R40 to
R46 (§13), and the OIL-setting line's words (D4134).** Each open question is one decision, has a worked example, and does not depend
on another. Astra rewords them before they reach him (D4038); each needs its picture on the real app (D853) — the
host's step.

**Q1 — the number on the window's "New to you" tab. — ANSWERED 16 Dec 26 by D4130 ("A"): the tab shows the day's
"N new".**
*His answer:* A. Hex adds PLANNING to Tuesday and fills in its name, start, end and remarks; Saber presses "1 new" and
sees five entries, with 1 on the tab. The tab no longer tells her how many lines to read. Told before he answered: a
day only signed and published reads nothing in both places; one Undo of a start and an end she had seen reads "2
new", 2 on the tab. It replaces D3958 (12 Dec 26), which let the tab read higher than the heading. Built as §6.2. The
question as it was written here, for the record:
*When it happens:* every time a scheduler taking over a day opens the changes window from its heading — many times a
week.
*Example:* Hex (scheduler) adds a programme line to Tuesday and fills in four boxes. Saber (scheduler) opens Tuesday.
The heading says "1 new". The tab says "New to you 5", and lists the five lines under one item.
*The decision:* should the tab's number be the heading's number?
- **A (recommended): yes — the tab shows the heading's number ("1"); the list under it is unchanged, every line still
  there, grouped by item.** One number means one thing on both. Cost: the number is no longer how many lines are
  listed.
- B: leave it counting lines ("5"), as ruled on 12 Dec (D3958). Cost: two numbers for the same thing; in a rare case
  the heading is the higher one (an Undo of a two-box change you had seen reads "2 new" over one listed line).

He leaned to a grouped tab when choosing D4073.

**Fable's note of the fourth revision, settled since:** under A one case was left where the tab would read nothing
above lines marked NEW — a change and its Undo that cancel (case 6). The host put it to him beside Q1 as K4; **he
answered "B" (D4133): the two lines are never NEW.** So the tab reads 0 exactly when it lists nothing (§6.2).

**Q2 — a day someone signed and published while you were away. — ANSWERED 15 Dec 26 by D4076 ("Q2 D"): no count.**
*His answer:* on his questions page the choices had grown to four; he chose D. Monday shows Saber no count for the
publish or for the four signatures it used — the white ORIG tag says the day is out, and the day's history still lists
all five. Other changes she has not seen still count. If Hex presses Unpublish before she looks, Monday reads "1 new".
Built as §3.7. The question as it was first written here, for the record:
*When it happens:* whenever a day goes out and another scheduler or a member next looks at it — every published day,
for everyone who was not there.
*Example:* Hex (scheduler) gets Monday's four sign-off boxes signed and publishes it. Saber (scheduler) was off.
*The decision:* what does Monday's heading show her?
- **A (recommended): "1 new" — Monday went out.** The four signatures that publish used are part of that. The window
  lists all five lines. Two limits: signatures made on another saved plan of that day still count by themselves; and if
  Saber published it herself, Hex's four signatures still read "4 new" until she marks them seen (Q6).
- B: "5 new" — the four boxes and the publish, each counted. Cost: every published day reads at least 5 to everyone
  who was away, so the number stops telling a quiet publish from a busy day.

Neither A nor B is built: D4076 gives nothing, not 1 and not 5.

**Q3 — someone undoes a change you had seen, then redoes it, before you look again. — ANSWERED 16 Dec 26 by D4136
(his page's P1, as recommended — A below): "1 new".**
*His answer:* Hex moves Ranger to SODB; Saber marks it seen; Hex presses Undo, then Redo before she looks again.
Friday shows "1 new" — both entries stay, the move counting once, as if Hex had dragged Ranger away and back. Built
as §3.5. The question as it was written here, for the record:
*When it happens:* rarely — a scheduler presses Undo by mistake and Redo straight after.
*Example:* Hex moves Bane from MET to SODB. Saber sees it and presses "Mark all as seen". Later Hex presses Undo, then
Redo. Bane is on SODB, exactly as Saber last saw.
*The decision:* what does the day's heading show Saber?
- **A (recommended, and what the build does): "1 new".** Your ruling says someone else's Undo or Redo of a change you
  saw counts; and the same thing done by hand — dragged away and dragged back — reads "1 new" too. The window lists
  both lines.
- B: nothing — the day is as she last saw it.

**Q4 — an input moved to another day: what the window on its new day lists. — ITS CASE ANSWERED 16 Dec 26 by D4079
(his page's P2, "B"): the new count follows the meeting.**
*His answer:* on his questions page this case came back as P2, asked of the count itself. He asked whether Thursday
should also get a "new" — "Cus its a new input" — and who is looking, on which page (Saber, on Edit Schedule; the same
count on the Scheduler Board and on View-only's working copy). The choices: A, as he ruled on 15 Dec (D4049) —
Tuesday "1 new", Thursday nothing; **B (recommended) — Thursday "1 new", Tuesday nothing**; C — both days. He chose B.
Told before he answered: the count follows the input through later moves, still worked out from the history lines
alone; the move itself is not new to Saber, being her own; had Hex moved it, Thursday already shows new for her.
Built as §3.1 "Where an input is now" and §6.3. So the question below no longer stands as written: Thursday's window
lists Hex's remark **as NEW**. What was left of it was the mirror, on the day the meeting left — J1 in §13,
**answered 16 Dec 26 by his D4141: Tuesday lists only the move away; Thursday's remark carries a note.** The
question as it was first written here, for the record:
*When it happens:* whenever a meeting or leave is moved after someone else changed it — a few times a week.
*Example:* Hex adds a remark to Ranger's Tuesday meeting. Saber, not having looked, moves the meeting to Thursday.
Tuesday reads "1 new" and Thursday nothing, as you ruled (D4049).
*The decision:* does Thursday's "All changes" still list Hex's remark?
- **A (recommended, and what the build does): yes, as today — listed on Thursday without the NEW mark.** The meeting's
  whole history stays readable on the day it stands; only Tuesday shows it as new, and only Tuesday's "Mark all as
  seen" clears it.
- B: no — Thursday lists only what was done to the meeting on or after its move; the remark is listed on Tuesday alone.

**Q5 — one Undo that touched two days. — ANSWERED 16 Dec 26 by D4137 (his page's P3, as recommended — A below):
Thursday still shows "1 new".**
*His answer:* marking Tuesday leaves Thursday's separate Undo line new until she clears it from Thursday or the week;
days next to each other share one Undo line, so one press clears both. Built as §3.5. The question as it was written
here, for the record:
*When it happens:* rarely — an Undo of a change that reached two days, such as a meeting moved from Tuesday to Thursday.
*Example:* Hex moves a meeting from Tuesday to Thursday; Saber marks it seen. Hex presses Undo. Tuesday and Thursday
each read "1 new". Saber opens Tuesday's window and presses "Mark all as seen".
*The decision:* what does Thursday show now?
- **A (recommended, and how the app already behaves): still "1 new", until she marks it from Thursday's window or
  from the week's.** The button marks what that window lists (D4047), and Tuesday's window does not list Thursday's
  line. Two days next to each other (Monday and Tuesday) are one line, so one press clears both.
- B: nothing — marking either day clears the Undo on both.

**Q6 — you publish a day someone else signed. — ANSWERED 15 Dec 26 by D4076: nothing (B below).**
*His answer:* if you publish a day someone else signed, the signatures you used stop counting too (his page's P4).
Built as §3.7. The question as it was first written here, for the record — its recommendation, A, is **not** what he
ruled:
*When it happens:* whenever one scheduler collects the signatures and another presses Publish — common.
*Example:* Hex signs Monday's four boxes. Saber, who has not pressed "Mark all as seen", publishes Monday herself.
*The decision:* what does Monday's heading show Saber afterwards?
- **A (recommended, and as your rulings stand): "4 new" — the four signatures, until she marks them seen.** A signature
  stays new until marked seen (D4049), and nothing you do yourself clears someone else's change (D4074).
- B: nothing — publishing the day counts as having seen its signatures.

**Q7 — a Logic-page change that empties a day's sign-off boxes. — ANSWERED 16 Dec 26 by D4134 (his page's Q3, "B"):
"1 new", by one history line on each affected day.**
*His answer:* B. The line says who changed the setting and why the boxes cleared; if nobody has that week open when
it changes, it appears the next time someone opens the week; its proposed words are put to him before it is added.
Built as §8.4; what the answer leaves open is R29 to R32 of §13. The question as it was written here, for the record
— its A is what the build did until now:
*When it happens:* rarely — an admin changes an OIL value on the Logic page while a day that earns OIL is signed and
not yet published.
*Example:* Monday, a holiday, has all four boxes signed. Saber presses "Mark all as seen". Hex then changes "Full day
of OIL" on the Logic page. Monday's four boxes now show empty, to be signed again — the day would earn people
different OIL than what was signed for. The Logic page writes nothing in any day's history.
*The decision:* what does Monday's heading show Saber?
- **A — nothing new; a known limit.** The boxes show empty, but nothing says who caused it or when. It is written
  down as a limit and filed with the job that gives the Logic page its own place in the history ([HIST-PER-PAGE]).
  Cost: this is the one known way a day can differ from what you last saw with nothing new shown — against "no change
  is hidden". Nothing to build. **This is what the build does until he answers.**
- **B (recommended) — the Logic change writes one line on each day whose signatures it empties:** Monday reads
  "1 new", and its window lists a line saying the Logic change emptied the sign-off boxes, and who made it. Cost: a new
  history line (its words drafted, reviewed and shown to him first); the save of a Logic value has to work out which
  loaded days it un-signs; days of a week not on screen get no line until that week is opened — said to him plainly,
  and the same limit as A for those days.

I recommended B: it was the only case found where his own rule "no change is hidden" did not hold, and a scheduler
finding four empty boxes will ask who did it.

**Q8 — you saw only the Undo of a change, never the change. — ANSWERED 16 Dec 26 by D4138 (his page's P5, as
recommended — A below): no count; and by D4133 neither line is NEW.**
*His answer:* Hex moves Ranger from Tuesday's SODB to Monday's, then presses Undo; Saber presses "Mark all as seen"
in Monday's window only. Tuesday shows no count — Ranger is back where he started — and neither line is NEW. Built
as §3.5. **One word of A below no longer holds:** "Tuesday's window still lists Hex's change as NEW" — by D4133 it
does not. The question as it was written here, for the record:
*When it happens:* very rarely — it needs a change on one day whose Undo is listed on the day next to it as well.
*Example:* Hex changes something on Tuesday, then presses Undo. The Undo's line is listed on Monday and Tuesday. Saber
opens Monday's window and presses "Mark all as seen", which marks that Undo line. She never looked at Tuesday.
*The decision:* what does Tuesday's heading show her?
- **A (recommended, and what the build does): nothing.** The change is undone; Tuesday is exactly as she last knew
  it. Tuesday's window still lists Hex's change as NEW.
- B: "1 new" — by the letter of your ruling, a change and its Undo cancel only if you saw **neither**, and she saw
  one of them.

**Not questions — told to him with the design, for him to strike:** readings 7, 8, 12 (its second half) and 16 of
§10, and R40–R46 of §13. (R7, R12–R20 and R22–R39 were told this way; since round 10 each is his rule, replaced or
not taken — §13.) Accepted on 16 Dec 26 and no longer
readings: 2, 4–6, 11, 12 (a move), 13 and 18 of §10, and R1, R2, R4, R6 and R9 (D4139). Replaced by his rulings: R3
(D4132), R5 (D4077), R8 (D4133), **R21 (D4141 — J1 answered)**; settled: R10 (D4130, D4133), R11 (the app as built).
**For his look before it is built:** the words of the OIL-setting line (D4134) **The "where it was" note is no longer among them: its
words are his (D4144) and it is built, in the window and in the bubble (D4148).** The other new history lines' words are his (D4135, D4078); the
gold dot and bubble the red box and info-only lines bring still go in his look of the build.

---

## 13. What D4076, D4077, D4079, D4130–D4139, D4141 and round 10 (D4144, D4146–D4150) leave open — Fable's readings, and the questions (K1–K4, J1 and J2 answered)

**Where this section stands since 16 Dec 26 ("all as recommended", then D4141):** R1, R2, R4, R6 and R9 are his rule
(D4139); R3, R5 and R8 are replaced by his rulings (D4132, D4077, D4133); R10 and R11 are settled; K2, K3 and the
host's K4 are answered (D4131, D4132, D4133). **J1 is answered by his D4141, which replaces R21.** **Round 10, 16 Dec 26, "all as
recommended": J2 is answered by D4146; R14 is his D4147; R22 is his D4148, and R38 is not taken; R35 is his D4149;
and R7, R12, R13, R15 to R20, R23 to R34, R36, R37 and R39 are his rule as worded on his page (D4150). Still open,
and not his rule: only R40 to R46, which round 10 brings, at the end of this section.** Each open reading is what the build does until he says
otherwise; each is one small change if he
strikes it. Astra rewords the questions before they reach him (D4038); each needs its picture on the real app (D853).

**Readings (R) — told to him with the design**

- **R1 — which signatures a publish "used". — HIS RULE since 16 Dec 26 (D4139): signatures on another saved plan count
  separately; unseen signatures from before a plan switch and back stay NEW and count.** Every line on the four boxes before that publish, back to the day's last
  saved-plan line (§3.7). Signatures made on another saved plan still count. Cost: a day switched to another plan and
  back before it went out reads one high for each box signed before the switch. Never nothing.
- **R2 — the whole box goes with the publish. — HIS RULE since 16 Dec 26 (D4139): all three lines stop counting on
  publication.** A box signed, cleared and signed again before the day went out counts
  nothing — not "1 new" for the signature that was cleared.
- **R3 — replaced by his D4132 (16 Dec 26, K3 "B"); no longer a reading.** It read: "Sign-offs cleared" (all four at
  once) is not a signature and still counts once when a publish follows. He ruled the other way: it goes with the
  publish — no count, under "All changes" only, never NEW (§3.7 step 3).
- **R4 — an amendment going out is a publish too. — HIS RULE since 16 Dec 26 (D4139): AL1 going out counts nothing,
  neither its publish nor its used signatures is NEW, a changed start you missed still counts, and "AL1 withdrawn" is
  NEW and adds "1 new" though the day stays published.** It counts nothing, and neither do the signatures it used; the
  tag then shows the amendment's number. Changes that went out in it and that you had not seen still count, as "other
  unseen changes" do. "AL n withdrawn" counts once, as an Unpublish does, though the day stays out. D4076's own words
  are about the white ORIG tag and a day going out for the first time. **With D4077:** the amendment's "Published — …"
  line and the signatures it used are never NEW either, and "AL n withdrawn" is an ordinary line, NEW until marked
  (R9).
- **R5 — replaced by his D4077 (15 Dec 26); no longer a reading.** It read: the publish and its signatures stay listed
  as new until "Mark all as seen" is pressed, so a day could show no count while "New to you" listed five lines. He
  ruled the other way (K1, "B"): they are never NEW and never in "New to you"; "All changes" lists them (§3.7 "Spent
  lines", §6.2).
- **R6 — a publish taken back with Undo, not with the Unpublish button. — HIS RULE since 16 Dec 26 (D4139): undoing a
  publish gives "1 new" for the Undo, marked NEW, its signatures still out of the count; a Redo adds nothing. And by
  D4133, after a Redo you saw neither of, the Undo's and the Redo's lines are not NEW (R8 is replaced).** Read as an Unpublish: "1 new", the
  signatures it used still not counting (§3.5). And a publish undone and then redone stands again and counts nothing,
  even if you had seen it before — where Q3's rule gives every other change "1 new". **With D4077:** the publish line
  is never NEW, undone or not. What shows as new, and what the button clears, is the Undo's own line — as the
  Unpublish line is after an Unpublish. The signatures it used stay never NEW (R7). After a Redo the day is out and
  shows no count; the Undo's and the Redo's own lines were then read as ordinary lines (R8) — by D4133 they are
  not NEW.

**What D4076 does not change, checked against it**

- **A day signed but not published:** each signed box still counts until marked seen (D4049). Hex signs all four and
  goes home: "4 new". The day after, anyone publishes: nothing.
- **Your own publish, then your own Unpublish:** your lines never count; Hex's signatures were used and stay out;
  the day reads nothing, with four empty boxes. Fable's reading of "stop counting" — it does not start again.
- **The face members see:** View-only Sched's issued face of a published day shows the History button and no count
  (D3501, D3964), so nothing there counted the publish before, and nothing does now. A member looking at a day not yet
  published has his own bookmark and the same numbers; a publish he did not see reads nothing for him too.
- **A publish followed by changes (the next amendment being prepared):** those changes are ordinary unseen changes.
  They count in "N new" and light the gold dot on "N pending" (§6.1).
- **"No change is hidden" (D4073):** it now has one ruled exception. A day that went out, and its four spent boxes,
  differ from what you last saw and show no count. The ORIG tag is what tells you. §7.1 says so, and the build's
  random test (T-K2) leaves the tag and the boxes out of its comparison for a day that has since gone out.

**New questions (K) — each one decision**

**K1 — do the publish and its signatures still show as new in the window? — ANSWERED 15 Dec 26 by D4077 ("K1 B"):
never NEW, never in "New to you"; under "All changes" only.**
*His answer:* B. Before answering he asked why anyone would need to see who signed or checked the schedule, when the
published schedule shows it, and said that "New to you 0" above five lines is weird. The host had recommended A and
changed to B after his question. Built as §3.7 "Spent lines" and §6.2. The question as it was written here, for the
record — its A, which the build did until now, is **not** what he ruled:
*When it happens:* every day that goes out while another scheduler is away.
*Example:* Hex gets Monday signed and publishes it. Saber opens Monday. The heading shows ORIG and no count. She opens
the changes window from the History button.
*The decision:* what does "New to you" show her?
- **A (what the build does): the five lines, each marked NEW, until she presses "Mark all as seen".** They are new to
  her; they just do not count. Cost: no count on the heading, five lines in "New to you" — and if he answers Q1 with
  "the tab shows the heading's number", a tab reading nothing over five listed lines.
- B: nothing — a publish and its signatures are never marked NEW; they are listed under "All changes" only. Cost: a
  second rule for what NEW means, and a scheduler who wants to see who signed must look under "All changes".

**K2 — published, taken back, and published again before you look. — ANSWERED 16 Dec 26 by D4131 ("A"): "2 new".**
*His answer:* A. While Saber is away Hex publishes Monday, presses Unpublish, changes the SODB start 07:45 → 07:40,
signs and publishes again. "The Original withdrawn" and the changed start both stay NEW, so she knows to check for
copies with the 07:45 start. Built as §3.7 step 4 — what the build already did. The question as it was written here,
for the record:
*When it happens:* rarely — a day goes out with a mistake, is unpublished, fixed and sent out again the same shift.
Two schedulers doing it between them is the same case.
*Example:* Hex publishes Monday, presses Unpublish, corrects a start time, gets it signed again and publishes again.
Saber was off for all of it.
*The decision:* what does Monday's heading show Saber?
- **A (what the build does): "2 new" — the Unpublish and the changed start.** By your ruling's own words an Unpublish
  counts once; she learns the day was taken back in between.
- B: "1 new" — only the changed start. The day is out, the ORIG tag says so, and an Unpublish that a later publish has
  overtaken counts nothing.

*As answered:* the Unpublish line is an ordinary line — NEW, counted, cleared by the button — and the tab and the
heading agree (cases 53, 68).

**K3 — "Sign-offs cleared" on a day that then went out. — ANSWERED 16 Dec 26 by D4132 ("B"): no count.**
*His answer:* B. Hex signs Monday's four boxes, presses Clear, signs all four again and publishes; nothing on the
schedule changed. Monday shows no count — clearing the boxes was part of signing Monday again — and "Sign-offs
cleared" sits only under "All changes", without NEW, as the signatures a publish used do. It narrows D170 and D4047.
Built as §3.7 step 3 — **not** what the build did until now (A below). The question as it was written here, for the
record:
*When it happens:* rarely — a scheduler clears all four boxes to have the day signed afresh, then publishes.
*Example:* Hex gets Monday's four boxes signed, presses "Sign-offs cleared", gets them signed again and publishes.
*The decision:* what does Monday's heading show Saber?
- A (what the build does): "1 new" — the "Sign-offs cleared" line. It is not a signature, and a line that names no
  detail counts once (D4073).
- **B (recommended): nothing — clearing the boxes is part of the signing that the publish used.** Cost: one more kind
  of line in §3.7's step.

*As answered:* that line is one of the lines the publish used, so it is a spent line too: never NEW, never in "New
to you", under "All changes" only (case 55). One line of §3.7's step 3 does both.

**K4 — a change undone before you look: are both lines marked NEW? — ANSWERED 16 Dec 26 by D4133 ("B"): no.**
The host put this to him from R8 and R10 (b). *His case:* Saber puts Ranger on Tuesday's SODB; while she is away Hex
moves him to Wednesday's, then presses Undo; the heading shows no count and no gold dot (D3462). *His answer:* B —
like a publish in K1 (D4077), the two lines are never marked NEW and sit only under "All changes"; "New to you" is
empty. Told with it: the same answer settles a publish undone and redone before you look (no count; the Undo and
Redo lines not NEW) and P5's case (Tuesday no count, nothing NEW). It narrows D3462, D170 and D4047. Built as §3.5
"Which lines wear NEW" and §6.2.

**What D4077 left open — Fable's readings R7 to R11; none is open — R7 is his rule since D4150**

D4077 names the publish and the signatures it used. R7 is what the build does until he says otherwise; R8 to R11
are marked with what settled each.

- **R7 — once used, seen for good. — HIS RULE since 16 Dec 26, round 10 (D4150): a publish taken back before you
  look — only the withdrawal or the Undo is NEW; the signatures and "Sign-offs cleared" stay under "All changes".
  Before that, D4139 accepted one case of it only: Unpublish after you
  had marked the signatures seen gives "1 new", only "The Original withdrawn" NEW. The case below — signatures you
  had not marked — is not named by any ruling. By D4132 the same reading now also covers a "Sign-offs cleared" line
  a publish used.** A signature a publish used stays never NEW after that publish is unpublished or
  undone, as it stays out of the count (D4076: Unpublish alone gives "1 new"). His reason — the four boxes already
  show who signed — does not hold then: the boxes are empty again. "All changes" still lists who had signed, and the
  Unpublish (or the Undo) is the one line that shows as new. The other way — they turn NEW again when the day comes
  back to draft — would read "1 new" above five lines marked NEW, the thing he called weird (cases 50, 54).
- **R8 — replaced by his D4133 (16 Dec 26); no longer a reading.** It read: publish, Undo, Redo, none of it seen —
  "New to you" lists the Undo and the Redo, and the button is enabled, as for any change and its Undo that cancel.
  He ruled the other way for both: neither pair is NEW (cases 58 and 6).
- **R9 — an amendment going out goes the same way. — HIS RULE since 16 Dec 26 (D4139).** R4 reads an amendment's publish as a publish; so its line and the
  signatures it used are never NEW (case 57). D4077's own words, like D4076's, are about the day going out and its
  four boxes.
- **R10 — settled 16 Dec 26.** (a) is D4130: the tab shows the heading's number — "1 new", 1 on the tab, five lines
  listed. (b) is D4133: the two lines are not NEW — no count, 0 on the tab, nothing listed. As it was written: On a day that went out they now agree whichever way Q1
  goes. Two cases are left, neither decided by D4077: (a) several lines on one detail — "1 new" over "New to you 5"
  (case 1) — which is Q1 itself; (b) a change and its Undo that cancel, neither seen — no count over "New to you 2",
  both NEW (case 6), which D3462 and D338 keep listed. If he answers Q1 with A, (b) becomes a tab reading nothing above
  two lines marked NEW — his own word for that picture was "weird". Not built either way; for the host to put to him
  with Q1 or after it.
- **R11 — answered by the app as built; nothing to rule.** A day with no count shows the History button, and that
  button opens the window on "All changes" (**checked 16 Dec 26:** `ui/html.ts` ~1972; the built test
  `draft-heading-count.test.tsx` holds it). So the five lines are what she sees first. As it was written: Opened from the History button, it shows "New to you 0" and
  "Nothing new to you on Monday."; the five lines are one tap away under "All changes". Which tab the window opens on
  is as built (**not checked**). D4077 makes this the everyday view of a day that went out while you were away;
  whether the window should open on "All changes" when nothing is new is a look for him, not built.

**What follows from D4077 without a reading**

- **A line can stop being NEW with no press.** Four signatures read "4 new" and wear NEW; once a publish uses them
  they are seen for everyone (case 56).
- **Your own publish:** Hex's signatures stop being NEW for you and for everyone else (case 51).
- **A member, the week's window, the clock:** the same one test everywhere; a member's bookmark is his own, and a
  spent line is new to no member either.
- **"All changes" is unchanged:** every line, a spent one included, without NEW. "Group by: Item / Who" still shows
  who signed.
- **The bookmark:** steps over spent lines (§9) — built, nothing saved.

**What D4079 left open — the readings R12 to R24 and two questions (J1, J2). All settled: J1 by D4141, which
replaces R21; J2 by D4146; R14 by D4147; R22 by D4148; the rest his rule by D4150**

D4079's own case is one remark, one move, made by the person looking: Thursday "1 new", Tuesday nothing. He was told
the count then follows the input through later moves, from the history lines alone. Everything below was what the
build did until he said otherwise; each is now marked with the ruling that settled it.

*How the input is followed (§3.1)*

- **R12 — which lines show a move. — HIS RULE since D4150 (a move is followed only from an input's dates line or
  the Leave War's moved line).** Two kinds only: the input's own "dates" line, and the Leave War's "moved" line.
  Whoever made them, the person looking included, seen or not. A change of an input's days that wrote neither would
  not be followed; none is known (**not checked** for every door — the build's checker of §5.2 asks it).
- **R13 — every line of the input follows, not only a remark. — For where the lines are LISTED this is his rule
  since 16 Dec 26 (D4143): the meeting's whole history moves with it, the filing included. For the count it is his rule
  since D4150 (a meeting Hex filed and you moved before looking counts only on the day it is on now; its times,
  title, remarks and people follow too).** Its times, title, a man added or taken off, "whose",
  and its own "added" line. So a meeting Hex filed on Tuesday, which Saber moved to Thursday before looking, reads
  "1 new" on Thursday — the new meeting — and nothing on Tuesday (case 66).
- **R14 — a move made by someone else still counts on the day it left. — HIS RULE since D4147 (16 Dec 26, round 10): Saber
  sees "1 new" on each day; Tuesday counts only the move away; even if Hex adds "Room 2" first, Thursday counts the
  remark and the move together, once, because they are about one meeting; if Saber moves it on to Friday, Hex's
  move counts on Tuesday and Friday (cases 88, 91). First told to him 16 Dec 26 with D4143 and
  recorded in its row: when Hex himself moves the meeting, the move's line is listed and counts on both days —
  Tuesday "1 new" for the move away, Thursday "1 new"; a remark and a move by Hex count once on Thursday (one
  input). Case 88.** As it was written: His words for B were "Tuesday nothing" — in
  his case the move was Saber's own, which never counts for her. When Hex moves the meeting, Tuesday reads "1 new"
  (the meeting left) and Thursday "1 new", as before D4079 (cases 40, 62). If the meeting is then moved on to Friday,
  Hex's move reads on Tuesday and on Friday — the day it reached follows the meeting, the day it left stays.
- **R15 — a move that was undone is not followed. — HIS RULE since D4150 (Undo of the move sends the count back;
  Redo forward).** Saber moves the meeting to Thursday and presses Undo: the remark
  is back on Tuesday (case 63). Redo sends it to Thursday again.
- **R16 — a meeting made longer or shorter is followed the same way. — HIS RULE since D4150.** The change counts on every day the meeting
  covers now and on no day it has stopped covering. Hex's change to a Tuesday-to-Thursday meeting that Saber then
  stretches to Friday reads on Friday too (case 35 — one more day than before). Shortened to Tuesday and Wednesday,
  Thursday shows nothing for it.
- **R17 — the input deleted after the change. — HIS RULE since D4150 (moved then deleted: the day it was last
  on).** It is nowhere now. The change counts on **the day it was last on** —
  Thursday in P2's case, if Saber then deletes the meeting (case 61) — where her own delete is listed. The other way,
  back on the day it was made for (Tuesday), would send the count away from the last thing she did to it.
- **R18 — a Leave War move files the leave under a new record. — HIS RULE since D4150 (a whole leave moved in the
  Leave War is the same leave); a leave moved in part is his D4149.** The ids its line names are read as one input from
  then on, on the days it reached (case 67). **Its second half is replaced by R35 (revised for D4141).** It read:
  "a known low — when only part of a leave is moved and the rest stays, an earlier unseen change counts on the days
  that part reached and not on the days that stayed". With the list now cut to the count's test (D4141) that would
  have taken the line out of the history of the days that stayed; R35 keeps it there (case 81).
- **R19 — another week. — HIS RULE since D4150 (the old week lists only the move away).** The change counts in the week the input is in now, and shows nothing — on the day or on the
  admin's clock — in the week it left (case 60). Saber sees it when she opens that week.
- **R20 — a followed line's own Undo goes with it — HIS RULE since D4150** (§3.5). Hex's Undo of his remark, after the move, is judged on
  Thursday with the remark.

*What each surface shows*

- **R21 — REPLACED 16 Dec 26 by his D4141; no longer a reading.** He ruled a third way, his own: the remark is
  listed on Thursday, NEW, with a quiet note under it saying where the meeting was; Tuesday lists only the move away
  (§6.3). As it was written: **the day the input left still lists the line, without NEW.** Tuesday's "All changes" keeps Hex's remark and
  the move; "New to you" there lists neither; a tap goes to the meeting on Thursday. Thursday lists the remark as
  NEW. Reason: the list is as built (D4073 changes the count alone), Tuesday's history still says what happened to
  the meeting while it stood there, and nothing is taken off a list. Cost: the same line is listed on two days, and on
  Tuesday it reads as old news about a meeting that is no longer there. **Goes to him as J1.**
- **R22 — the meeting's row: its gold dot and its History bubble go by the same test — HIS RULE since D4148 (16
  Dec 26, round 10): Hex adds "Room 2"; Saber moves the meeting to Thursday; with History on she points to the gold
  dot on Thursday's row in Personal Inputs. The bubble shows the meeting's whole history — the filing, Hex's remark
  and Saber's move — with the same "‹name› was on ‹days›" note under the filing and the remark as in the changes
  window; the gold dot as before. Not R38, which was offered as the alternative** (§6.1; case 92). The Thursday row is
  dotted and its bubble tells Hex's remark. Today it would not — a change to what the bubble shows, so the host shows
  it in his look.
- **R23 — the OG tag follows too. — HIS RULE since D4150.** A man Hex put into the meeting wears the tag on the meeting's row on Thursday
  (case 65).
- **"The window's list is widened, never cut" — ended by his D4141.** It read: a day's list also holds any line the
  count puts on that day, and nothing is ever taken off a list. Since D4141 an input's line is listed by the count's
  own test and by nothing else (§6.3): still every line the count puts on a day — "Mark all as seen" can never miss
  a counted line (D4047) — and no longer on a day the input left.
- **The line's own words are not changed.** Hex's remark line was written when the meeting was on Tuesday, and its
  words still say that date. Under Thursday it reads, in placeholder words, "Ranger · Meeting ‹Tuesday's date› ·
  remarks", marked NEW. The item it is filed under carries the meeting's present day. For the host to show him; no
  words are built. **Since D4141 the note sits under it; the same picture shows both (§5.1).**
- **"Mark all as seen"** on Thursday, or on the week, clears it; on Tuesday there is nothing of it to mark (D4141). If Saber had marked the
  remark seen on Tuesday before moving the meeting, it stays seen (case 64).

*What does not follow*

- **R24 — only an input follows its moves. — HIS RULE since D4150 for a planning request, a typed row and a man
  dragged across days, which stay on their own day; NARROWED the same day by D4146 for a calendar note, which
  follows (J2 "B").** D4079 speaks of a meeting — an input. A change to a **calendar note**
  that is then moved to another day, a planning-calendar request, a man dragged from one day to another (D109: one on
  each day), and every typed row of the schedule stay on the day written on their own line — reading 16 of §10, which
  stands for them. A calendar note's lines carry no detail of their own (§2 row 21), so following one would need its
  id on its lines first. **Went to him as J2 — answered by D4146.**
- **Signatures and a publish** are not an input's lines; D4049's signature part stands as D4076 and D4077 left it.
- **"N pending" on a published day** is worked out apart from this count and is unchanged. If the meeting lands on a
  published day, that day reads "pending" for the move, and its gold dot is lit while this count is above nothing.
- **Q5 and Q8** are unchanged: an Undo of someone else's move still writes its line on the day left and the day
  reached.

**New questions (J) — each one decision. Astra rewords them (D4038); each needs its picture on the real app (D853).**

**J1 — the day a meeting was moved away from: does its history still list the change? — ANSWERED 16 Dec 26 by
D4141: his own idea, neither A nor B.**
*His answer:* "if the input was moved and the change was made on another day … the input on Thursday should show
something new and also flag out that the input was made on Tuesday with the remarks there, instead of showing it on
Tuesday silently." Thursday lists the remark, NEW, with a quiet note under it saying where the meeting was; Tuesday's
history lists only the move away, which taps through to Thursday. He then asked whether Tuesday should still list the
remark as a copy, and was told no: a copy would list it twice in the week's window and could look dealt with on
Tuesday while still NEW on Thursday. Astra, asked blind at his request, chose his idea over A and B, and gave the
wording point he was told: the note says where the meeting **was** ("Meeting was on Tue 14/7"), not "made on
Tuesday" — Hex may have written the remark on Monday for Tuesday's meeting; it sits under the remark in quieter
text and stays after NEW goes. **Not settled: the note's exact words** — drafted, reviewed and shown to him as a
picture before they are built. **Two follow-ups, answered "A A" the same day:** J1a — does the remark move for
everyone, or only for someone who has not seen it? **For everyone (D4142):** one record for the squadron, the same
lists for all, NEW only for those who have not seen it. J1b — does the meeting's whole history move, or only the new
remark? **The whole history (D4143):** Thursday lists the filing and the remark, each with the note; Tuesday shows
only the move away. Built as §6.3, §5.1 and §7.1; what it leaves open is R34 to R39 below. The question as
it was written here, for the record — its A is what the build did until now, and its B is **not** what he ruled
either (B had no note):
*When it happens:* whenever a meeting or leave is moved after someone else changed it — a few times a week.
*Example:* Hex (scheduler) adds a remark to Ranger's Tuesday meeting. Saber (scheduler), before seeing it, moves the
meeting to Thursday. Thursday reads "1 new" and its window lists the remark as new, as you ruled. Saber opens
Tuesday's window.
*The decision:* does Tuesday's "All changes" still list Hex's remark?
- **A (recommended, and what the build does): yes — listed on Tuesday without the NEW mark, beside the move.**
  Tuesday's history still says what was done to the meeting while it stood there. Cost: the remark is listed on two
  days.
- B: no — the remark is listed on Thursday alone; Tuesday lists only the move away. Cost: a line leaves a day's
  history when its meeting moves, and comes back if the move is undone.

**J2 — a calendar note changed, then moved to another day. — ANSWERED 16 Dec 26 by D4146 ("B"): Wednesday, where
the note is now.**
*His answer:* B. Hex changes Monday's calendar note from "Meet in Room 1" to "Meet in Room 2"; Saber drags it to
Wednesday before checking. Wednesday shows "1 new"; the note's whole history goes with it, as for a meeting
(D4141–D4143); under each earlier line, "Note was on Mon 13 Jul"; Monday lists only the move away. Told with it: it
takes extra work to link each line to its note — a note's lines must first carry the note's own id, a mark on lines
already written, no new words. Built as §3.1 "A calendar note follows its moves", §2 row 15b, §5.4 and §6.3; what it
leaves open is R40 to R43 and R45 below. The question as it was written here, for the record — its A is what the
build did until now:
*When it happens:* rarely — a note on the Inputs calendar is reworded by one scheduler and moved by another before
looking.
*Example:* Hex changes the words of Monday's calendar note. Saber, before seeing it, moves the note to Wednesday.
*The decision:* where does Saber see "1 new"?
- A (what the build does): on Monday, the day the change was made for — as every change read before your P2 answer.
- **B (recommended): on Wednesday, where the note now is — the same as a meeting.** Cost: a note's history lines
  must first carry the note's own id (a mark on lines already written, no new words), so it is a little more to
  build.

**What D4130 to D4139 left open — the readings R25 to R33; each is his rule since D4150 (16 Dec 26, round 10)**

His ten answers of 16 Dec 26 are built as written. Each reading below is where an answer stops short of a case the
build has to do something about; it is what the build does until he says otherwise.

*What is NEW (D4133, D4130)*

- **R25 — a change and its Undo you saw neither of, and then a Redo. — HIS RULE since D4150.** D4133 speaks of the change and its Undo.
  When a Redo follows, the change stands: it counts "1 new", and the three lines are listed as new under a tab
  reading 1. *Example:* while Saber is away Hex moves Bane from MET to SODB, presses Undo, then Redo — Bane is on
  SODB, and she is shown it (case 77). The other way — the first two lines stay out for good and only the Redo is
  listed — reads the same number.
- **R26 — a publish's Redo, after an Undo you had marked. — HIS RULE since D4150.** D4139 says a Redo after an undone publish adds nothing;
  the Redo's line is then not NEW either, so the tab reads 0 over an empty list. *Example:* Hex publishes and
  presses Undo; Saber sees "1 new" and marks it; Hex presses Redo — Monday is out, no count, nothing listed as new
  (case 78).
- **R27 — the week's window. — HIS RULE since D4150.** D4130 names the day's count. The window opened from the admin's clock shows the
  week: its tab shows the clock's number. *Example:* Hex adds one programme line with four boxes filled on Tuesday
  and nothing else all week — the clock reads 1, and so does the tab, over five lines.
- **R33 — quiet lines and the bookmark (nothing he can see). — HIS RULE since D4150.** Whenever "Mark all as seen" is pressed, every step
  of someone else's that counts nothing and shows nothing new for you is marked seen whole (§9). *Example:* Hex
  moves Ranger and presses Undo while Saber is away; the next time she presses the button anywhere, those two lines
  are marked with it. Without it her saved bookmark would stop at the first such pair.

*"Sign-offs cleared" (D4132)*

- **R28 — it follows the signatures' own limits. — HIS RULE since D4150.** A "Sign-offs cleared" made before the day was switched to
  another saved plan is not used by that plan's publish, as a signature is not (D4139); and once used it stays out
  after an Unpublish or an Undo, as a signature does (R7). *Example:* Saber had seen Plan A's four signatures. Hex
  clears them, switches Monday to Plan B, gets B signed and publishes — Monday reads "2 new": the clearing on A and
  the switch.

*The OIL setting's line (D4134)*

- **R29 — which days it is written on. — HIS RULE since D4150.** Every day on which a box that showed a name shows empty because of the
  change — a day not yet published, or a published day whose next amendment was being signed. A day nobody had
  signed gets none. The writer goes by that effect, so if a Logic setting other than an OIL one can empty a box
  (**not checked**) it gets the line too. *Example:* Hex lowers "Full day of OIL"; Saturday was signed and earns
  Ranger OIL — it gets the line; Friday was not signed — nothing.
- **R30 — written later, it is still the changer's line. — HIS RULE since D4150.** When nobody had the week open, the line written at its
  next opening names the person who changed the setting, is never new to him, and is new to everyone else, the
  person who opened the week included. *Example:* Hex changes the setting on Monday; Saber opens last week on
  Wednesday — Saturday reads "1 new" for her, saying Hex changed it (case 73). This needs the app to keep who last
  changed an OIL setting, and when (**not checked** whether it does — §8.4).
- **R31 — one detail a day. — HIS RULE since D4150.** Two changes that each clear a day's boxes are two lines and "1 new". A change put
  back, so the names show again, writes no line, and the first line still counts until marked. *Example:* Hex
  lowers the value, then sets it back to 6h 01m — the four names show again, and Saturday still reads "1 new".
- **R32 — a later publish leaves it counting. — HIS RULE since D4150.** D4132 takes "Sign-offs cleared" out when the day goes out; this
  line is not that press, and it tells of a setting she did not change. *Example:* Hex changes the setting, the day
  is signed again and published while Saber is away — Monday reads "1 new", the OIL-setting line.

**What D4141 left open — the readings R34 to R39. All settled in round 10: R34, R36, R37 and R39 his rule (D4150);
R35 his D4149; R38 not taken (D4148)**

His case is one remark on a one-day meeting, moved once by the person looking; D4142 adds "for everyone" and D4143
"the whole history". Each reading below is where his answers stop short of a case the build has to do something
about; it is what the build does until he says otherwise.

- **R34 — the list asks the count's one test, for an input's line and for a move's own line. — HIS RULE since
  D4150 (after two moves each day lists only its own move; the History button follows the list).** So after two moves
  the middle day lists only the move away from it, and a day's History button shows exactly when its list holds a
  line. *Example:* Saber moves Ranger's meeting Tuesday → Thursday, then Thursday → Friday. Tuesday lists the first
  move; Thursday lists only "moved to Friday"; Friday lists Hex's remark and both moves. The other way — Thursday
  also keeps "moved from Tuesday" — lists a line on a day where it can never be marked seen.
- **R35 — a leave moved in part keeps its lines on the days that stayed (it replaces the second half of R18). — HIS
  RULE since D4149 (16 Dec 26, round 10): the remark stays in the history for Monday to Wednesday and appears on
  Friday too; Thursday lists only the move away; the remark counts once for the week.**
  Where a line is now is its own days, less the days each later move left, plus the days each reached. *Example:*
  Hex changes the remark on Ranger's leave of Monday to Thursday; on the Leave War Saber moves the Thursday to
  Friday. The remark is listed, and counts, on Monday, Tuesday, Wednesday and Friday — once in the week — and not on
  Thursday, which lists the move. This changes a number D4079's design gave (it read Friday only).
- **R36 — the note names the day the line was written for, and the move's own line carries none. — HIS RULE since
  D4150.** (Its first half
  — every line of the input carries the note, anyone's, yours too, seen or not — is **settled by his D4142 and
  D4143** and is no longer a reading.) *Example:* Hex's remark was made while the meeting stood on Tuesday; Saber
  moves it to Thursday and on to Friday — under Friday the remark reads, in his words (D4144), "Planning was on Tue
  14 Jul": Tuesday, not Thursday. The two move lines carry no note.
- **R37 — an input of several days gets the note only when it covers none of the days the line was written for. —
  HIS RULE since D4150.**
  *Example:* Hex's remark on a Tuesday-to-Thursday course; Saber moves it to Wednesday-to-Friday — no note, it is
  still on days the remark was written for; she moves it to next week — the note shows, naming Tuesday to Thursday.
  The other way — a note whenever the days differ at all — would put a note on a meeting merely made one day longer.
- **R38 — the note is drawn in the changes window only. — NOT TAKEN: on 16 Dec 26, round 10, he chose R22's
  version (D4148) — the bubble shows the same note. As it was written:** The History bubble on the meeting's Thursday row tells the
  remark as it tells any line, without the note, until he has seen the note in a picture and says where else it
  goes. *Example:* with History on, Saber taps the meeting's gold dot on Thursday — the bubble shows Hex's remark;
  the window beside it shows the same remark with the note under it.
- **R39 — an Undo's or a Redo's own line is listed with the line it plays. — HIS RULE since D4150.** *Example:* after Saber's move Hex
  presses Undo on his remark — the remark and its Undo are both listed on Thursday, neither on Tuesday.

**What round 10 (D4144, D4146 to D4150) leaves open — Fable's readings (R40 to R46); none is his rule**

His answers are built as written. Each reading below is where an answer stops short of a case the build has to do
something about; it is what the build does until he says otherwise.

- **R40 — a calendar note's mark says which note a line belongs to; it is not an address.** Each line of a note
  still counts once by itself, as before D4146. *Example:* Hex rewords Monday's note and adds Pike to it; Saber
  drags it to Wednesday — Wednesday "2 new". And when Hex rewords it and drags it himself: Wednesday "2 new" — the
  wording and the move — and Monday "1 new" (case 90). The other way — one note, one detail, as a meeting is
  (D4147) — would change numbers D4146 was not asked about.
- **R41 — which of a note's lines follow it.** Its being added or taken away, its words, its move, a man added or
  taken off, and its people put in another order. *Example:* Hex puts the people on Monday's note in another order;
  Saber drags the note to Wednesday — that line is Wednesday's. A day's notes put in another order, and a day's
  remark, are about the day and stay on it.
- **R42 — a note's line written before this build carries no mark and is not followed** (demo data, D56). "A mark on
  lines already written" is read as: the lines the app already writes carry the mark from now on — not: the stored
  history is gone over and marked. *Example:* a note reworded last week and dragged today — last week's line stays
  on its old day, with no note under it.
- **R43 — under a calendar note's line the note says the plain word "Note".** "Note was on Mon 13 Jul" — also for a
  note of people, and never the note's own quoted words, which the line above already gives.
- **R44 — the note in every state of the History bubble.** It sits under each line the bubble tells that has
  followed its input: in the phone's short bubble (its last three lines) and in the full one; on one man's row of
  an input of several; never under the move's own line. The bubble's heading and the gold dot do not change.
  *Example:* on a phone the short bubble on Thursday's row shows the filing, the remark and the move — the first
  two each with "Planning was on Tue 14 Jul" under it.
- **R45 — a calendar note's Undo, another week and its removal are read as an input's** (R15, R17, R19, R20, R34
  and R39, each his rule for an input by D4150). *Example:* Saber presses Undo on her drag — the "words" line is
  back on Monday, "1 new" there, with no note (case 93).
- **R46 — the name in the note when the input is gone.** A meeting moved and then deleted has no live name to ask
  for; the note uses the name its own lines were written with. *Example:* case 61 — under Hex's remark on Thursday,
  "Planning was on Tue 14 Jul", though PLANNING is deleted. **Not checked** how a line keeps that name apart from
  its words; the builder reports it, and does not settle it.

**For the host to confirm with him — said, not settled**

- **D4146's "as for a meeting", beside R40.** A meeting's remark and move by Hex count once on Thursday (D4147),
  because a meeting is one detail. A calendar note has never been one detail — each of its lines counts by itself
  (D4073) — so the same two acts on a note read "2 new" on Wednesday. D4146's own case is one rewording and
  Saber's drag, which reads "1 new" either way. Not settled here.
- **D4148 and a picture of the bubble (D1625).** D4148's row describes the bubble in words — "with the same note
  … as in the changes window". D4144's pictures were of the window. Whether he has seen the note drawn in the
  bubble, at his phone's width, is the host's to check before the build goes to his look; the bubble grows taller
  by a line for each note.
- **"A mark on lines already written" (D4146's row).** Read as R42. If he meant the lines already in the history,
  those are demo data (D56) and would need a pass over the stored history — not built.
- **D4150 and R18.** D4150 accepts "a whole leave moved in the Leave War is the same leave"; the part-moved leave
  is D4149. R18's first half is marked his rule on that footing.
- **D4144 is look only.** Its home is §5.1's "What it says" row and the backlog item; it is named in the build
  plan's word test (T-D27) and stated on no rulings page — as its row says.
- **No row D4145 was found** in the full rows on this branch on 16 Dec 26; nothing here rests on it.

- **D4141 beside D3501 and D4073.** D3501 says "every line of the window stays"; D4073 says the new count "changes
  the heading's count alone". D4141 moves a line from one day's list to another's. The design reads it as D4141's
  own row does — the line is not dropped, it is listed on the day the input is on now (§7.1) — and leaves whether
  either older ruling is narrowed to the rule writer and its reader, as that row asks.
- **The words on the followed line itself.** The line was written while the meeting stood on Tuesday and its own
  words may already say Tuesday's date. He has not seen that line and the note together (§5.1).
- **D4141's first words, "the input was made on Tuesday".** He was told the note reads where the meeting was, not
  when the remark was made, and answered "yes record it as J1". The design builds "where the meeting was".
- **"The count already follows the meeting — little extra risk", as he was told.** True of his case. R35 is more
  than that: it changes how a leave moved in part is followed, which changes a count as well as a list.

- **D4133 beside D4139, for a publish and its Undo.** D4133's rule sentence says someone else's change and its
  Undo before you look add nothing. D4139 says undoing a publish gives "1 new" for the Undo. The design takes D4139
  for a publish — he was told that line in the same round — and D4133 for every other change (§3.5).
- **D4138's own example, under D4133.** In P5 Saber "presses 'Mark all as seen' in Monday's window only". By D4133,
  when she had seen nothing of the move, Monday's window lists nothing new and that button is greyed: there is no
  press to make. Tuesday shows no count and nothing NEW either way, so the ruling's result holds (cases 71, 72).
- **R7 is not among the points D4139 accepted** (above).
